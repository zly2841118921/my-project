import { createReadStream, existsSync, statSync } from "node:fs";
import { createServer } from "node:http";
import { extname, join, normalize } from "node:path";

const root = new URL(".", import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, "$1");
const port = Number(process.env.PORT || 8080);
const host = process.env.HOST || "0.0.0.0";

const types = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".mjs": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".svg": "image/svg+xml"
};

function resolvePath(urlPath) {
  const cleanPath = decodeURIComponent(urlPath.split("?")[0]);
  const normalized = normalize(cleanPath === "/" ? "/index.html" : cleanPath);
  const filePath = join(root, normalized);
  return filePath.startsWith(root) ? filePath : join(root, "index.html");
}

const server = createServer((req, res) => {
  const filePath = resolvePath(req.url || "/");
  const target = existsSync(filePath) && statSync(filePath).isFile()
    ? filePath
    : join(root, "index.html");
  res.setHeader("Content-Type", types[extname(target)] || "application/octet-stream");
  createReadStream(target).pipe(res);
});

server.listen(port, host, () => {
  console.log(`Cat site running at http://${host}:${port}`);
});
