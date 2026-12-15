/* Settings ("Taquilla"): offline luggage, installation, reading options and backup. */
import { bag, complete, download, empty, onBag, pause, supported } from "./offline.js";
import { dayKey, eraseProgress, exportText, importText, save, store } from "./store.js";
import { $, ask, each, esc, icon, megas, pct, toast, when } from "./ui.js";

export const install = { prompt: null };
const standalone = () => matchMedia("(display-mode: standalone)").matches || navigator.standalone;
const THEMES = { auto: "Automático", light: "Andén (claro)", dark: "Túnel (oscuro)" };
const SIZES = [[0.92, "A−"], [1, "A"], [1.12, "A+"], [1.25, "A++"]];

function bagButton() {
  if (complete()) return "";
  if (bag.running) return `<button class="btn" data-act="pause">${icon("stop")} Pausar</button>`;
  return `<button class="btn pri" data-act="download">${icon("bag")} ${bag.done ? "Seguir descargando" : "Descargar todo"}</button>`;
}
function bagHtml() {
  if (!supported()) return `<p>Este navegador no deja guardar contenido aquí. Abre la app con HTTPS o desde <code>localhost</code>.</p>`;
  if (!bag.ready) return `<p class="muted">Revisando lo descargado…</p>`;
  const row = (g) => `<li><span>${esc(g.title)}</span><span class="bar"><i style="width:${pct(g.done, g.total)}%"></i></span><small>${megas(g.total)}</small></li>`;
  const state = complete() ? "Todo descargado. Ya puedes quedarte sin conexión." : `${megas(bag.done)} de ${megas(bag.total)}`;
  return `<p role="status"><b>${state}</b></p><ul class="bars wide" style="--c:var(--l4)"><li><span>Lecciones, exámenes y guías</span><span class="bar"><i style="width:100%"></i></span><small>incluido</small></li>${each(bag.groups, row)}</ul>
    ${when(bag.error, `<p class="warn">${esc(bag.error)}</p>`)}<div class="row">${bagButton()}${when(bag.done, `<button class="btn" data-act="empty">Borrar descargas</button>`)}</div>`;
}
function installHtml() {
  if (standalone()) return `<p>La app ya está instalada en este dispositivo.</p>`;
  if (install.prompt) return `<p>Metro y Portal en un solo icono. Se abre en su propia ventana y funciona sin conexión.</p><button class="btn pri" data-act="install">Instalar</button>`;
  return `<p>En iPhone o iPad: botón Compartir y "Añadir a pantalla de inicio". En Android o en el ordenador: menú del navegador, "Instalar app".</p>`;
}
function saveFile(name, text) {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([text], { type: "application/json" }));
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 5000);
}

export function applyLook() {
  const { theme, size } = store.s.set;
  const system = matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
  const value = theme === "auto" ? system : theme;
  document.documentElement.dataset.theme = value;
  document.documentElement.style.setProperty("--zoom", size);
}
function setOption(name, value) {
  store.s.set[name] = value;
  save();
  applyLook();
  return "refresh";
}
async function restore(el) {
  const [file] = el.files;
  if (!file || !await ask({ title: "¿Restaurar esta copia?", text: "Sustituye todo el progreso de este dispositivo.", ok: "Restaurar" })) return "refresh";
  try {
    importText(await file.text());
    toast("Progreso restaurado.");
  } catch { toast("Ese fichero no es una copia de esta app."); }
  applyLook();
  return "refresh";
}
const actions = {
  download() {
    store.s.set.auto = true;
    save();
    download();
  },
  pause,
  async empty() {
    const text = "Se borran la documentación, las imágenes y los vídeos. Tu progreso, las lecciones y los exámenes se quedan.";
    if (await ask({ title: "¿Borrar las descargas?", text, ok: "Borrar" })) await empty();
  },
  async install() {
    install.prompt.prompt();
    const { outcome } = await install.prompt.userChoice;
    if (outcome === "accepted") install.prompt = null;
    return "refresh";
  },
  theme: (el) => setOption("theme", el.dataset.v),
  size: (el) => setOption("size", Number(el.dataset.v)),
  export() { saveFile(`ccar-p-progreso-${dayKey()}.json`, exportText()); },
  import: restore,
  async erase() {
    const text = "Lecciones, respuestas, tarjetas e historial. No se puede deshacer: guarda antes una copia si dudas.";
    if (!await ask({ title: "¿Borrar todo el progreso?", text, ok: "Borrar todo" })) return null;
    eraseProgress();
    toast("Progreso borrado.");
    return "refresh";
  },
};

export function settings() {
  const { theme, size } = store.s.set;
  const themeButton = ([k, t]) => `<button data-act="theme" data-v="${k}" aria-pressed="${theme === k}">${t}</button>`;
  const sizeButton = ([v, t]) => `<button data-act="size" data-v="${v}" aria-pressed="${size === v}">${t}</button>`;
  return {
    title: "Taquilla", tab: "settings", actions,
    html: `<header class="head"><h1>Taquilla</h1></header><div class="sets">
      <section class="wide"><h2>Modo túnel</h2><p>Guarda todo el contenido en el dispositivo para estudiar sin conexión.</p><div id="bag">${bagHtml()}</div></section>
      <section><h2>Instalar</h2>${installHtml()}</section>
      <section><h2>Cambiar de app</h2><p>Portal tiene las mismas lecciones y preguntas, en inglés. Cada app guarda su propio progreso.</p><div class="row"><a class="btn" href="../index.html">Cambiar de app</a></div></section>
      <section><h2>Lectura</h2><div class="seg" role="group" aria-label="Tema">${each(Object.entries(THEMES), themeButton)}</div>
        <div class="seg" role="group" aria-label="Tamaño del texto">${each(SIZES, sizeButton)}</div></section>
      <section><h2>Material propio</h2><p>Importa tus apuntes y preguntas, y mira cuánta práctica queda anclada en ellos. Viven solo en este dispositivo.</p><div class="row"><a class="btn" href="#/material">Abrir material</a></div></section>
      <section><h2>Tu progreso</h2><p>Se guarda solo en este dispositivo. Para llevarlo a otro, guarda una copia y restáurala allí.</p><div class="row"><button class="btn" data-act="export">Guardar copia</button><label class="btn">Restaurar copia<input class="sr" type="file" accept="application/json,.json" data-change="import"></label><button class="btn" data-act="erase">Borrar progreso</button></div></section>
      <section><h2>Acerca de</h2><p>Material de estudio propio basado en la guía oficial CCAR-P v1.1, con una copia de la documentación pública de Anthropic. No es una app oficial de Anthropic. Las preguntas no salen del examen real, salvo las 3 muestras publicadas.</p><p class="muted">Tipografías Hammersmith One y Overpass, licencia SIL Open Font.</p></section></div>`,
    mount: () => onBag(() => { $("#bag").innerHTML = bagHtml(); }),
  };
}
