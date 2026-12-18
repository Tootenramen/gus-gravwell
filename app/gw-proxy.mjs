// GUS Gravwell redesign: local bridge.
// Serves the UI and forwards /api (including websockets) to YOUR Gravwell instance.
// Nothing leaves your machine except the calls you make to your own Gravwell.
//   node app/gw-proxy.mjs [target] [port]
//   target: host, host:port, http://host:port or https://host   (default: 127.0.0.1:80 or $GW_TARGET)
//   port:   local port for this UI (default 8480 or $GW_PORT)
import http from "node:http";
import https from "node:https";
import net from "node:net";
import tls from "node:tls";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.join(here, "..");
const parse = (s) => {
  s = String(s || "").trim();
  if (!s) return null;
  const m = s.match(/^(?:(https?):\/\/)?([A-Za-z0-9._-]+|\[[0-9a-fA-F:]+\])(?::(\d+))?\/?$/);
  if (!m) return null;
  const tlsOn = m[1] === "https" || m[3] === "443";
  return { host: m[2], port: +(m[3] || (tlsOn ? 443 : 80)), tls: tlsOn };
};
let T = parse(process.argv[2] || process.env.GW_TARGET) || { host: "127.0.0.1", port: 80, tls: false };
const PORT = +(process.argv[3] || process.env.GW_PORT || 8480);
const label = () => `${T.tls ? "https" : "http"}://${T.host}:${T.port}`;
const reqMod = () => (T.tls ? https : http);
const json = (s, code, o) => { s.writeHead(code, { "content-type": "application/json", "cache-control": "no-store" }); s.end(JSON.stringify(o)); };
const file = (s, p) => { s.writeHead(200, { "content-type": "text/html; charset=utf-8", "cache-control": "no-store" }); s.end(fs.readFileSync(p)); };

function probe(t, cb0) {
  let done = false; const cb = (r) => { if (!done) { done = true; cb0(r); } };
  const mod = t.tls ? https : http;
  const r = mod.request({ host: t.host, port: t.port, path: "/api/version", method: "GET", timeout: 4000, rejectUnauthorized: false }, (res) => {
    let b = ""; res.on("data", (d) => (b += d)); res.on("end", () => {
      let v = null; try { v = JSON.parse(b); } catch {}
      cb({ ok: res.statusCode === 200 && !!v, status: res.statusCode, version: v });
    });
  });
  r.on("timeout", () => { r.destroy(); cb({ ok: false, error: "No answer in 4 seconds. Is the address right and is Gravwell running?" }); });
  r.on("error", (e) => cb({ ok: false, error: e.code === "ECONNREFUSED" ? "Connection refused. Gravwell is not listening on that address and port." : e.message }));
  r.end();
}

const srv = http.createServer((q, s) => {
  const u = new URL(q.url, "http://x");
  if (u.pathname === "/__gw") return json(s, 200, { target: label(), host: T.host });
  if (u.pathname === "/__test") {
    const t = parse(u.searchParams.get("target"));
    if (!t) return json(s, 200, { ok: false, error: "That does not look like an address. Try 192.168.1.20 or https://gravwell.example.com" });
    return probe(t, (r) => json(s, 200, { ...r, target: `${t.tls ? "https" : "http"}://${t.host}:${t.port}` }));
  }
  if (u.pathname === "/__set") {
    const t = parse(u.searchParams.get("target"));
    if (!t) return json(s, 400, { ok: false, error: "Bad address" });
    T = t; return json(s, 200, { ok: true, target: label() });
  }
  if (u.pathname === "/setup" || u.pathname === "/setup/") return file(s, path.join(root, "setup", "index.html"));
  if (u.pathname.startsWith("/api/")) {
    const h = { ...q.headers, host: T.host }; delete h.origin; delete h.referer;
    const p = reqMod().request({ host: T.host, port: T.port, path: q.url, method: q.method, headers: h, rejectUnauthorized: false }, (r) => { s.writeHead(r.statusCode, r.headers); r.pipe(s); });
    p.on("error", (e) => json(s, 502, { Error: "Gravwell unreachable at " + label() + ": " + e.message }));
    return q.pipe(p);
  }
  file(s, path.join(root, "app", "index.html"));
});
srv.on("upgrade", (q, sock, head) => {
  const onOpen = (up) => {
    const h = { ...q.headers, host: T.host, origin: (T.tls ? "https://" : "http://") + T.host };
    up.write(`${q.method} ${q.url} HTTP/1.1\r\n` + Object.entries(h).map(([k, v]) => `${k}: ${v}`).join("\r\n") + "\r\n\r\n");
    if (head && head.length) up.write(head);
    up.pipe(sock); sock.pipe(up);
    up.on("error", () => sock.destroy()); sock.on("error", () => up.destroy());
  };
  const up = T.tls ? tls.connect({ host: T.host, port: T.port, servername: T.host, rejectUnauthorized: false }, () => onOpen(up)) : net.connect(T.port, T.host, () => onOpen(up));
  up.on("error", () => sock.destroy());
});
srv.listen(PORT, "127.0.0.1", () => console.log(`GUS Gravwell on http://127.0.0.1:${PORT}   (setup guide: /setup)\n  talking to your Gravwell at ${label()}`));
