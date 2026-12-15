/* Fetches the offline translator once and keeps it in .cache/translator/.
   Engine: bergamot-translator 0.4.9 (MPL 2.0). Model: Mozilla Firefox Translations, English to Spanish 2.1 (MPL 2.0).
   Versions are pinned: a file whose hash does not match is rejected. */
import { createHash } from "node:crypto";
import fs from "node:fs";
import path from "node:path";

const ENGINE = "https://cdn.jsdelivr.net/npm/@browsermt/bergamot-translator@0.4.9/worker";
const MODELS = "https://firefox-settings-attachments.cdn.mozilla.net/main-workspace/translations-models";
const FILES = {
  glue: [`${ENGINE}/bergamot-translator-worker.js`, "748b2418418a2ffc6e70721aeb10098d8e6fb589ea156b91f4ae8bc3490d8f7a"],
  wasm: [`${ENGINE}/bergamot-translator-worker.wasm`, "95a2b58dd6773bf1b3f345d71f9149928b9f75f4ec9c9064c0b3e42c298671b2"],
  model: [`${MODELS}/a4ba0e94-16de-4058-9a44-5bbbbb3c8640.bin`, "3b1c399511c01c84c36fae5c0524df44096288efdc8236e182b5c97d7ad2244c"],
  lex: [`${MODELS}/1834a61e-0331-4c4a-bbc0-dda02afa8188.bin`, "7d51237c0a07027dcd61643cfbbb0f8c48597d19907ef53d2cae9d6bec2cf25c"],
  vocab: [`${MODELS}/170634fd-511a-4a28-b723-0a1025c67feb.spm`, "5ae254fa9b15aa182e70fd2a6186b1333c63a29a48043a9224c6aa4fcac058ad"],
};
const sha256 = (data) => createHash("sha256").update(data).digest("hex");

async function obtain(dir, name) {
  const [url, hash] = FILES[name];
  const file = path.join(dir, `${name}.${hash.slice(0, 10)}`);
  if (fs.existsSync(file)) {
    const stored = fs.readFileSync(file);
    if (sha256(stored) === hash) return stored;
  }
  console.log(`Translator: downloading ${name}`);
  const response = await fetch(url);
  if (!response.ok) throw new Error(`${url}: HTTP ${response.status}`);
  const data = Buffer.from(await response.arrayBuffer());
  if (sha256(data) !== hash) throw new Error(`${url}: unexpected content`);
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(file, data);
  return data;
}

/** Returns { glue, wasm, model, lex, vocab } as buffers. */
export async function translatorFiles(cacheDir) {
  const dir = path.join(cacheDir, "translator");
  const names = Object.keys(FILES);
  const data = await Promise.all(names.map((name) => obtain(dir, name)));
  return Object.fromEntries(names.map((name, i) => [name, data[i]]));
}
