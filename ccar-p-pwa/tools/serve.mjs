/* Static server for dist/, only reachable from this computer.
   Usage: node tools/serve.mjs [port] */
import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import { fileURLToPath } from "node:url";

const DIST = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "dist");
const PORT = Number(process.argv[2] ?? 4173);
const TYPES = {
  ".html": "text/html; charset=utf-8", ".js": "text/javascript; charset=utf-8", ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8", ".webmanifest": "application/manifest+json", ".svg": "image/svg+xml",
  ".png": "image/png", ".jpg": "image/jpeg", ".webp": "image/webp", ".gif": "image/gif", ".woff2": "font/woff2",
  ".mp4": "video/mp4", ".webm": "video/webm", ".pdf": "application/pdf", ".bin": "application/octet-stream",
};

function resolve(url) {
  const { pathname } = new URL(url, "http://localhost");
  const file = path.join(DIST, decodeURIComponent(pathname));
  if (file !== DIST && !file.startsWith(DIST + path.sep)) return null;
  const target = pathname.endsWith("/") ? path.join(file, "index.html") : file;
  return fs.existsSync(target) && fs.statSync(target).isFile() ? target : null;
}

const server = http.createServer((req, res) => {
  const file = resolve(req.url);
  if (!file) {
    res.writeHead(404).end("Not found");
    return;
  }
  res.writeHead(200, {
    "Content-Type": TYPES[path.extname(file)] ?? "application/octet-stream",
    "Content-Length": fs.statSync(file).size,
    "Cache-Control": "no-cache",
  });
  fs.createReadStream(file).pipe(res);
});
server.listen(PORT, "127.0.0.1", () => console.log(`Metro CCAR-P: http://localhost:${PORT}/  (Ctrl+C to stop)`));
