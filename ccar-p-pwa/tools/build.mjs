/* Builds the installable PWA into dist/ from the study portal (../ccar-p-portal).
   Usage: node tools/build.mjs [--portal <path>] [--no-media]
          node tools/build.mjs --shell   only src/ changed: keeps the generated content in dist/

   dist/            app shell, precached by the service worker on install
   dist/core/       lessons, question bank, guides (JSON) and the search index, precached too
   dist/packs/      official docs, split into gzip shards (downloaded in the background)
                    and the offline translator (packs/es-*)
   dist/media|pdf/  images, videos and PDFs (downloaded in the background) */
import { createHash } from "node:crypto";
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { gzipSync } from "node:zlib";
import { fileURLToPath } from "node:url";
import { translatorFiles } from "./translator.mjs";
import { buildIndexBuffer } from "./index-docs.mjs";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const args = process.argv.slice(2);
const argOf = (name, fallback) => (args.includes(name) ? args[args.indexOf(name) + 1] : fallback);
const PORTAL = path.resolve(ROOT, argOf("--portal", "../ccar-p-portal"));
const DIST = path.join(ROOT, "dist");
const CACHE = path.join(ROOT, ".cache");
const SHARD_BYTES = 1_800_000;
const DATA_FILES = [
  "content", "l-d1", "l-d2", "l-d3a", "l-d3b", "l-d4", "l-d5", "l-d6d7", "l-ref", "master",
  "q-d1", "q-d2", "q-d3", "q-d3b", "q-d4", "q-d5", "q-d6", "q-d7",
];

const portalFile = (...p) => path.join(PORTAL, ...p);
const readPortal = (...p) => fs.readFileSync(portalFile(...p), "utf8");
const hashOf = (data) => createHash("sha256").update(data).digest("hex").slice(0, 10);

function write(rel, data) {
  const target = path.join(DIST, rel);
  fs.mkdirSync(path.dirname(target), { recursive: true });
  fs.writeFileSync(target, data);
  return { path: rel, size: Buffer.byteLength(data) };
}

function walk(dir) {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
    const full = path.join(dir, e.name);
    return e.isDirectory() ? walk(full) : [full];
  });
}

// ------------------------------------------------------------------ study data
function sandbox() {
  const ctx = {};
  ctx.window = ctx;
  return vm.createContext(ctx);
}

function loadPortalData() {
  const ctx = sandbox();
  for (const f of DATA_FILES) vm.runInContext(readPortal("data", `${f}.js`), ctx, { filename: f });
  return ctx;
}

/* The two Spanish guides keep their data as top-level constants inside an inline <script>. */
function guideConstants(file, names) {
  const html = readPortal(file);
  const script = html.slice(html.lastIndexOf("<script>") + 8, html.lastIndexOf("</script>"));
  const pick = (name) => {
    const at = script.search(new RegExp(`^const ${name} = `, "m"));
    if (at < 0) throw new Error(`${name} not found in ${file}`);
    const end = script.slice(at).search(/^[\]}];/m);
    return script.slice(at, at + end + 2);
  };
  const ctx = sandbox();
  vm.runInContext(`${names.map(pick).join("\n")}\nwindow.out={${names.join(",")}};`, ctx);
  return ctx.out;
}

function lineShortNames(trucos) {
  const short = {};
  for (const d of trucos.D) for (const [name, skill] of d.s) short[skill.replace("vs.", "vs")] = name;
  return short;
}

function buildStudy() {
  const w = loadPortalData();
  const trucos = guideConstants("guia-trucos.html", ["D", "TR", "QA", "QB", "SIG", "VOC", "EX"]);
  const { P } = guideConstants("primera-lectura.html", ["P"]);
  const modules = fs.readdirSync(portalFile("guia-skilljar", "md")).sort().map((f) => {
    const md = readPortal("guia-skilljar", "md", f);
    return { id: f.replace(/\.md$/, "").split("-")[0], file: f, title: /^#\s+(.*)$/m.exec(md)[1], md };
  });
  const { domains, official, ...rest } = w.C;
  const short = lineShortNames(trucos);
  const byName = (name) => short[name] ?? Object.entries(short).find(([k]) => norm(k) === norm(name))?.[1];
  const named = domains.map((d) => ({
    ...d, skills: d.skills.map((s) => ({ ...s, short: byName(s.name) ?? s.name })),
  }));
  const missing = named.flatMap((d) => d.skills).filter((s) => s.short === s.name);
  if (missing.length) console.warn("No short name for:", missing.map((s) => s.name).join(" | "));
  const questions = [...w.QB, ...official];
  write("core/study.json", JSON.stringify({
    ...rest, domains: named, lessons: w.LS, overviews: w.LSD, reference: w.LREF, master: w.MASTER,
  }));
  write("core/bank.json", JSON.stringify(questions));
  write("core/guides.json", JSON.stringify({ trucos, primera: P, modules, resumen: readPortal("temario-resumen", "resumen.md") }));
  return { questions: questions.length, lessons: Object.keys(w.LS).length, modules: modules.length };
}
const norm = (s) => s.toLowerCase().replace(/[^a-z]/g, "");

// ------------------------------------------------------------------ official docs
function loadNav() {
  const ctx = sandbox();
  vm.runInContext(readPortal("temario-oficial", "nav.js"), ctx);
  return ctx.TEMARIO_NAV;
}

function readPage(id) {
  let page = null;
  const ctx = vm.createContext({ TEMARIO: { page: (p) => { page = p; } } });
  vm.runInContext(readPortal("temario-oficial", "content", `${id}.js`), ctx);
  return page;
}

const remapMedia = (md, map) => md.replace(/(\]\(|src="|poster=")img\/([^)"\s]+)/g,
  (_, pre, name) => `${pre}media/${map[name] ?? name}`);

function buildDocs(mediaMap) {
  const nav = loadNav();
  const shards = [];
  let current = null;
  const flush = () => {
    if (!current) return;
    const raw = JSON.stringify(current.pages);
    // ".bin" keeps static hosts from adding Content-Encoding: the app inflates the shard itself.
    const rel = `packs/${current.src}-${String(shards.length).padStart(2, "0")}.${hashOf(raw)}.bin`;
    shards.push(write(rel, gzipSync(raw, { level: 9 })));
    current = null;
  };
  const pages = nav.pages.map((p) => {
    const md = remapMedia(readPage(p.id).md, mediaMap);
    if (current && (current.src !== p.src || current.bytes + md.length > SHARD_BYTES)) flush();
    current ??= { src: p.src, bytes: 0, pages: {} };
    current.pages[p.id] = md;
    current.bytes += md.length;
    return { ...p, h: p.h.filter((h) => !h.startsWith("- [")), k: shards.length };
  });
  flush();
  const index = JSON.stringify({ ...nav, pages, shards: shards.map((s) => s.path) });
  write("core/docs.bin", gzipSync(index, { level: 9 }));
  return { shards, count: pages.length, pages, pdfs: nav.pdfs };
}

/** The precomputed search index (tools/index-docs.mjs). It needs the portal markdown; without
    it the build goes on and the app keeps searching with the plain shard scan. */
function buildSearchIndex() {
  const mdDir = portalFile("temario-oficial", "md");
  if (!fs.existsSync(mdDir)) {
    console.warn("Search index: skipped, no markdown source in the portal");
    return;
  }
  const built = buildIndexBuffer(mdDir);
  if (!built) {
    console.warn("Search index: skipped, no markdown pages to index");
    return;
  }
  const bin = gzipSync(built.bin, { level: 9 });
  const file = write(`core/index.${hashOf(bin)}.bin`, bin);
  write("core/search.json", JSON.stringify({ v: 1, index: file.path, bytes: file.size, terms: built.terms, pages: built.pages }));
  console.log(`Search index: ${built.terms} terms over ${built.pages} pages, ${(file.size / 1048576).toFixed(2)} MB gzipped`);
}

// ------------------------------------------------------------------ media
function buildMedia() {
  const out = path.join(CACHE, "media");
  const mapFile = path.join(CACHE, "media-map.json");
  if (!args.includes("--no-media") || !fs.existsSync(mapFile)) {
    const run = spawnSync("python", [path.join(ROOT, "tools", "media.py"), portalFile("temario-oficial", "img"), out, mapFile], { stdio: "inherit" });
    if (run.status !== 0) throw new Error("media.py failed");
  }
  const map = JSON.parse(fs.readFileSync(mapFile, "utf8"));
  const files = [...new Set(Object.values(map))].map((name) => write(`media/${name}`, fs.readFileSync(path.join(out, name))));
  const isVideo = (f) => /\.(mp4|webm)$/.test(f.path);
  return { map, images: files.filter((f) => !isVideo(f)), videos: files.filter(isVideo) };
}

function buildPdfs(pdfs) {
  return pdfs.map((p) => write(p.file, fs.readFileSync(portalFile("temario-oficial", p.file))));
}

// ------------------------------------------------------------------ translator
/** The engine glue is small and goes with the shell. Engine, model and dictionaries are a background pack. */
async function buildTranslator() {
  const { glue, ...parts } = await translatorFiles(CACHE);
  write("vendor/bergamot.js", glue);
  return Object.entries(parts).map(([name, data]) => write(`packs/es-${name}.${hashOf(data)}.bin`, gzipSync(data, { level: 9 })));
}

// ------------------------------------------------------------------ shell
function copyShell() {
  for (const file of walk(path.join(ROOT, "src"))) {
    const rel = path.relative(path.join(ROOT, "src"), file).replaceAll("\\", "/");
    if (rel !== "sw.js") write(rel, fs.readFileSync(file));
  }
}

function buildServiceWorker() {
  const isBackground = (rel) => /^(packs|media|pdf)\//.test(rel);
  const files = walk(DIST)
    .map((f) => path.relative(DIST, f).replaceAll("\\", "/"))
    .filter((rel) => !isBackground(rel) && rel !== "sw.js" && !rel.startsWith("icons/shot-"))
    .sort();
  const version = hashOf(files.map((rel) => rel + hashOf(fs.readFileSync(path.join(DIST, rel)))).join("|"));
  const source = fs.readFileSync(path.join(ROOT, "src", "sw.js"), "utf8")
    .replace("__VERSION__", version)
    .replace('["__CORE__"]', JSON.stringify(["./", ...files.filter((f) => f !== "index.html")]));
  write("sw.js", source);
  const bytes = files.reduce((a, rel) => a + fs.statSync(path.join(DIST, rel)).size, 0);
  return { version, files: files.length, bytes };
}

const mb = (n) => `${(n / 1048576).toFixed(1)} MB`;
const reportCore = (sw) => console.log(`Core ${sw.version}: ${sw.files} files, ${mb(sw.bytes)}`);

/** Refreshes the files that come from src/ and the service worker. Lessons, docs and media stay as they are. */
function rebuildShell() {
  if (!fs.existsSync(path.join(DIST, "core", "packs.json"))) throw new Error("dist/ is incomplete: run a full build first");
  for (const dir of ["css", "fonts", "icons", "js"]) fs.rmSync(path.join(DIST, dir), { recursive: true, force: true });
  copyShell();
  reportCore(buildServiceWorker());
}

// ------------------------------------------------------------------ main
if (args.includes("--shell")) {
  rebuildShell();
  process.exit(0);
}
fs.rmSync(DIST, { recursive: true, force: true });
const study = buildStudy();
const media = buildMedia();
const docs = buildDocs(media.map);
buildSearchIndex();
const pdfs = buildPdfs(docs.pdfs);
const translator = await buildTranslator();
const groups = [
  { id: "docs", title: "Documentación oficial", files: docs.shards },
  { id: "es", title: "Traductor al castellano", files: translator },
  { id: "pdf", title: "PDF oficiales", files: pdfs },
  { id: "img", title: "Imágenes y diagramas", files: media.images },
  { id: "video", title: "Vídeos", files: media.videos },
];
write("core/packs.json", JSON.stringify(groups.map((g) => ({ ...g, files: g.files.map((f) => [f.path, f.size]) }))));
copyShell();
const sw = buildServiceWorker();

console.log(`Study: ${study.lessons} lessons, ${study.questions} questions, ${study.modules} course files`);
console.log(`Docs: ${docs.count} pages in ${docs.shards.length} shards`);
for (const g of groups) console.log(`  ${g.id.padEnd(6)} ${g.files.length} files, ${mb(g.files.reduce((a, f) => a + f.size, 0))}`);
reportCore(sw);
