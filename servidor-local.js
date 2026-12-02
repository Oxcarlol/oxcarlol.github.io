// Servidor local só para ver o site no navegador antes de publicar.
// Uso: node servidor-local.js   → http://localhost:5173
const http = require("http");
const fs = require("fs");
const path = require("path");
const raiz = __dirname;
const tipos = { ".html": "text/html; charset=utf-8", ".css": "text/css", ".js": "text/javascript", ".png": "image/png", ".jpg": "image/jpeg", ".svg": "image/svg+xml", ".pdf": "application/pdf" };
http.createServer((req, res) => {
  let p = decodeURIComponent(req.url.split("?")[0]);
  if (p.endsWith("/")) p += "index.html";
  const arq = path.join(raiz, p);
  if (!arq.startsWith(raiz)) { res.writeHead(403); return res.end(); }
  fs.readFile(arq, (err, dados) => {
    if (err) { res.writeHead(404); return res.end("404"); }
    res.writeHead(200, { "Content-Type": tipos[path.extname(arq)] || "application/octet-stream" });
    res.end(dados);
  });
}).listen(5173, () => console.log("Site em http://localhost:5173"));
