/* Reads the current article aloud with the voices of the device, which also work offline. */
import { $$, icon, toast } from "./ui.js";

let button = null;

function paint(on) {
  button.innerHTML = on ? `${icon("stop")} Parar` : `${icon("play")} Escuchar`;
}
const unmark = () => $$(".saying").forEach((el) => el.classList.remove("saying"));

export function stopSpeech() {
  if (!button) return;
  paint(false);
  button = null; // cleared first: cancel() fires "end" and must not start the next paragraph
  speechSynthesis.cancel();
  unmark();
}
function readable() {
  const isHidden = (n) => n.closest("details:not([open])");
  const isNested = (n) => n.tagName === "P" && n.closest("li");
  return $$("#prose :is(h2,h3,p,li,.rule)").filter((n) => !isHidden(n) && !isNested(n));
}
export function toggleSpeech(el) {
  if (button) { stopSpeech(); return; }
  const queue = readable();
  if (!queue.length) { toast("Aquí no hay texto que leer."); return; }
  button = el;
  paint(true);
  const { lang } = el.dataset;
  const voice = speechSynthesis.getVoices().find((v) => v.lang.startsWith(lang.slice(0, 2)) && v.localService);
  const next = () => {
    unmark();
    const node = queue.shift();
    if (!button || !node) { stopSpeech(); return; }
    const say = new SpeechSynthesisUtterance(node.textContent);
    say.lang = lang;
    if (voice) say.voice = voice;
    say.onend = next;
    node.classList.add("saying");
    node.scrollIntoView({ block: "center", behavior: "smooth" });
    speechSynthesis.speak(say);
  };
  next();
}
