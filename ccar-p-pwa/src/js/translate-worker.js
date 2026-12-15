/* Translation engine, off the main thread: Bergamot (WebAssembly) with the Firefox English to Spanish model.
   Classic worker on purpose: the engine glue needs importScripts and a global Module. */
"use strict";

/* Names the binary expects and the fallbacks it ships for them. */
const GEMM = {
  int8_prepare_a: "int8PrepareAFallback",
  int8_prepare_b: "int8PrepareBFallback",
  int8_prepare_b_from_transposed: "int8PrepareBFromTransposedFallback",
  int8_prepare_b_from_quantized_transposed: "int8PrepareBFromQuantizedTransposedFallback",
  int8_prepare_bias: "int8PrepareBiasFallback",
  int8_multiply_and_add_bias: "int8MultiplyAndAddBiasFallback",
  int8_select_columns_of_b: "int8SelectColumnsOfBFallback",
};
const CONFIG = [
  "beam-size: 1", "normalize: 1.0", "word-penalty: 0", "cpu-threads: 0", "gemm-precision: int8shiftAlphaAll", "skip-cost: true",
  "alignment: soft", "quiet: true", "quiet-translation: true", "max-length-break: 128", "mini-batch-words: 1024", "workspace: 128",
  "max-length-factor: 2.0", "",
].join("\n");

let engine = null;

// ------------------------------------------------------------------ loading
async function readAll(response, onBytes) {
  const reader = response.body.getReader();
  const parts = [];
  for (let step = await reader.read(); !step.done; step = await reader.read()) {
    parts.push(step.value);
    onBytes(step.value.length);
  }
  return new Blob(parts);
}
/** Downloads (or reads from the offline cache) one gzip file and inflates it. */
async function load(url, onBytes) {
  const response = await fetch(url);
  if (!response.ok) throw new Error(`${url}: ${response.status}`);
  const blob = await readAll(response, onBytes);
  const magic = new Uint8Array(await blob.slice(0, 2).arrayBuffer());
  const zipped = magic[0] === 0x1f && magic[1] === 0x8b;
  return new Response(zipped ? blob.stream().pipeThrough(new DecompressionStream("gzip")) : blob).arrayBuffer();
}
function startModule(wasm) {
  return new Promise((resolve, reject) => {
    self.Module = {
      instantiateWasm(info, accept) {
        const gemm = Object.fromEntries(Object.entries(GEMM).map(([name, fallback]) => [name, (...args) => self.Module.asm[fallback](...args)]));
        WebAssembly.instantiate(wasm, { ...info, wasm_gemm: gemm }).then(({ instance }) => accept(instance)).catch(reject);
        return {};
      },
      onRuntimeInitialized: () => resolve(self.Module),
      onAbort: (what) => reject(new Error(String(what))),
    };
    importScripts("../vendor/bergamot.js");
  });
}
function aligned(module, buffer, alignment) {
  const memory = new module.AlignedMemory(buffer.byteLength, alignment);
  memory.getByteArrayView().set(new Int8Array(buffer));
  return memory;
}
async function start(files) {
  let done = 0;
  const total = Object.values(files).reduce((a, f) => a + f.size, 0);
  const onBytes = (n) => {
    done += n;
    self.postMessage({ progress: Math.min(1, done / total) });
  };
  const names = ["wasm", "model", "lex", "vocab"];
  const [wasm, model, lex, vocab] = await Promise.all(names.map((n) => load(files[n].url, onBytes)));
  const module = await startModule(wasm);
  const vocabs = new module.AlignedMemoryList();
  vocabs.push_back(aligned(module, vocab, 64));
  engine = {
    module,
    service: new module.BlockingService({ cacheSize: 0 }),
    model: new module.TranslationModel(CONFIG, aligned(module, model, 256), aligned(module, lex, 64), vocabs, null),
  };
}

// ------------------------------------------------------------------ translating
function translate(texts) {
  const { module, service, model } = engine;
  const input = new module.VectorString();
  const options = new module.VectorResponseOptions();
  for (const text of texts) {
    input.push_back(text);
    options.push_back({ qualityScores: false, alignment: false, html: true });
  }
  const responses = service.translate(model, input, options);
  const out = texts.map((_, i) => responses.get(i).getTranslatedText());
  [input, options, responses].forEach((o) => o.delete());
  return out;
}

self.onmessage = async ({ data }) => {
  const { id, files, texts } = data;
  try {
    if (files) await start(files);
    self.postMessage({ id, out: texts ? translate(texts) : null });
  } catch (e) {
    self.postMessage({ id, error: String(e?.message ?? e) });
  }
};
