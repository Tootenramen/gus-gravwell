// Serves the redesigned UI and forwards /api (including websockets) to a real Gravwell instance.
// usage: node gw-proxy.mjs [targetHost=172.29.10.10] [port=8480]
import http from "node:http";
import net from "node:net";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
const here = path.dirname(fileURLToPath(import.meta.url));
const T = process.argv[2] || "172.29.10.10", PORT = +(process.argv[3] || 8480);
const srv = http.createServer((q, s) => {
  if (q.url === "/__gw") { s.writeHead(200, { "content-type": "application/json" }); return s.end(JSON.stringify({ target: T })); }
  const pth = q.url.split("?")[0].replace(/\/+$/, "");
  if (pth === "/community" || pth === "/certifications") { s.writeHead(302, { location: "/#/p/" + pth.slice(1) }); return s.end(); }
  if (q.url.startsWith("/api/")) {
    const h = { ...q.headers, host: T }; delete h.origin; delete h.referer;
    const p = http.request({ host: T, port: 80, path: q.url, method: q.method, headers: h }, (r) => { s.writeHead(r.statusCode, r.headers); r.pipe(s); });
    p.on("error", (e) => { s.writeHead(502); s.end(JSON.stringify({ Error: "Gravwell unreachable: " + e.message })); });
    return q.pipe(p);
  }
  s.writeHead(200, { "content-type": "text/html; charset=utf-8", "cache-control": "no-store" });
  s.end(fs.readFileSync(path.join(here, "index.html")));
});
srv.on("upgrade", (q, sock, head) => {
  const up = net.connect(80, T, () => {
    const h = { ...q.headers, host: T, origin: "http://" + T };
    up.write(`${q.method} ${q.url} HTTP/1.1\r\n` + Object.entries(h).map(([k, v]) => `${k}: ${v}`).join("\r\n") + "\r\n\r\n");
    if (head && head.length) up.write(head);
    up.pipe(sock); sock.pipe(up);
  });
  up.on("error", () => sock.destroy()); sock.on("error", () => up.destroy());
});
srv.listen(PORT, "127.0.0.1", () => console.log(`Gravwell UI on http://127.0.0.1:${PORT}  ->  ${T}`));
