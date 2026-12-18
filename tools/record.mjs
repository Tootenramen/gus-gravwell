// Records scripted walkthroughs of the app (offline demo mode) with headless Chrome over CDP, then makes GIFs with ffmpeg.
// usage: node tools/record.mjs   (needs Chrome and ffmpeg on PATH or in the usual places)
import { spawn, execFileSync } from "node:child_process";
import fs from "node:fs"; import path from "node:path"; import os from "node:os"; import { fileURLToPath } from "node:url";
const here = path.dirname(fileURLToPath(import.meta.url)), root = path.join(here, "..");
const CHROME = process.env.CHROME || "C:/Program Files/Google/Chrome/Application/chrome.exe";
const FFMPEG = process.env.FFMPEG || "ffmpeg";
const APP = "file:///" + path.join(root, "app", "index.html").replace(/\\/g, "/");
const OUT = path.join(root, "docs", "gifs"); fs.mkdirSync(OUT, { recursive: true });
const W = 1280, H = 720, PORT = 9333;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const prof = fs.mkdtempSync(path.join(os.tmpdir(), "gusrec-"));
const ch = spawn(CHROME, ["--headless=new", "--hide-scrollbars", "--enable-gpu-rasterization", "--ignore-gpu-blocklist", `--remote-debugging-port=${PORT}`, `--user-data-dir=${prof}`, `--window-size=${W},${H}`, "--mute-audio", "about:blank"], { stdio: "ignore" });
let mark = () => {}; let ws, id = 0; let onFrame = () => {}; const pend = new Map();
async function connect() {
  for (let i = 0; i < 50; i++) { try { const l = await (await fetch(`http://127.0.0.1:${PORT}/json`)).json(); const p = l.find((x) => x.type === "page"); if (p) { ws = new WebSocket(p.webSocketDebuggerUrl); await new Promise((r, j) => { ws.onopen = r; ws.onerror = j; }); ws.onmessage = (m) => { const d = JSON.parse(m.data); if (d.id && pend.has(d.id)) { pend.get(d.id)(d); pend.delete(d.id); } else if (d.method === "Page.screencastFrame") { onFrame(d.params); cdp("Page.screencastFrameAck", { sessionId: d.params.sessionId }); } }; return; } } catch {} await sleep(200); }
  throw new Error("chrome did not start");
}
const cdp = (method, params = {}) => new Promise((res) => { const i = ++id; pend.set(i, res); ws.send(JSON.stringify({ id: i, method, params })); setTimeout(() => { if (pend.has(i)) { pend.delete(i); console.log("cdp timeout", method); res({}); } }, 15000); });
const js = async (expr) => { const r = await cdp("Runtime.evaluate", { expression: expr, awaitPromise: true, returnByValue: true }); return r.result?.result?.value; };
const nav = async (hash, wait = 6000) => { console.log("nav", hash); await cdp("Page.navigate", { url: APP + "?r=" + Date.now() + hash }); await sleep(wait); };
const click = (sel) => js(`(()=>{const e=document.querySelector(${JSON.stringify(sel)});if(e){e.click();return true}return false})()`);
const typeInto = async (sel, text, ms = 45, submit) => { for (let i = 1; i <= text.length; i++) { await js(`(()=>{const e=document.querySelector(${JSON.stringify(sel)});e.focus();e.value=${JSON.stringify(text.slice(0, i))};e.dispatchEvent(new Event("input",{bubbles:true}))})()`); await sleep(ms); } if (submit) await js(submit); };
async function rec(name, fn, { fps = 8, scale = 880 } = {}) {
  const dir = path.join(prof, name); fs.mkdirSync(dir, { recursive: true });
  let frames = [], t0 = Date.now(), n = 0; mark = () => { frames = []; t0 = Date.now(); };
  onFrame = (p) => { const f = path.join(dir, String(n++).padStart(5, ".") .replace(/\./g, "0") + ".jpg"); fs.writeFileSync(f, Buffer.from(p.data, "base64")); frames.push([f, Date.now() - t0]); };
  await cdp("Page.startScreencast", { format: "jpeg", quality: 82, maxWidth: W, maxHeight: H, everyNthFrame: 1 });
  await fn(); await sleep(400); await cdp("Page.stopScreencast"); onFrame = () => {};
  const list = path.join(dir, "list.txt"); let txt = "";
  frames.forEach(([f, t], i) => { const d = i < frames.length - 1 ? (frames[i + 1][1] - t) / 1000 : 0.8; txt += `file '${f.replace(/\\/g, "/")}'\nduration ${Math.max(0.02, d).toFixed(3)}\n`; });
  txt += `file '${frames[frames.length - 1][0].replace(/\\/g, "/")}'\n`; fs.writeFileSync(list, txt);
  const gif = path.join(OUT, name + ".gif"), mp4 = path.join(OUT, name + ".mp4");
  execFileSync(FFMPEG, ["-y", "-loglevel", "error", "-f", "concat", "-safe", "0", "-i", list, "-vf", `fps=${fps},scale=${scale}:-1:flags=lanczos,split[a][b];[a]palettegen=max_colors=160[p];[b][p]paletteuse=dither=bayer:bayer_scale=4`, "-loop", "0", gif]);
  execFileSync(FFMPEG, ["-y", "-loglevel", "error", "-f", "concat", "-safe", "0", "-i", list, "-vf", `fps=30,scale=${W}:${H}`, "-c:v", "libx264", "-pix_fmt", "yuv420p", "-crf", "20", mp4]);
  console.log(name, frames.length, "frames over", (Date.now()-t0)/1000, "s", Math.round(fs.statSync(gif).size / 1024), "KB gif");
}
await connect(); await cdp("Page.enable"); await cdp("Emulation.setDeviceMetricsOverride", { width: W, height: H, deviceScaleFactor: 1, mobile: false });
const which = process.argv.slice(2);
const T = {
  async "1-mission"() { await nav("#/case", 8000); mark(); await click("#lpr"); await sleep(1800); await js(`[...document.querySelectorAll("#u-case button")].find(b=>/Assign to me/.test(b.textContent))?.click()`); await sleep(1500); await js(`[...document.querySelectorAll("#u-case button")].find(b=>/^Notes/.test(b.textContent))?.click()`); await sleep(900); await typeInto("#u-case textarea", "Moscow login at 13:07:55 is the real one. Containing now.", 40); await sleep(700); await js(`[...document.querySelectorAll("#u-case button")].find(b=>/Add note/.test(b.textContent))?.click()`); await sleep(2200); },
  async "2-autopilot"() { await nav("#/auto", 8000); mark(); await sleep(800); await typeInto("#gen", "When someone logs in from a new country, ask me, disable the account and tell #soc", 38, `document.querySelector("#gen").dispatchEvent(new KeyboardEvent("keydown",{key:"Enter",bubbles:true}))`); await sleep(2500); await click("#bt-run"); for (let i = 0; i < 40; i++) { await sleep(400); if (await click('#runlog [data-ap="1"]')) break; } await sleep(4500); },
  async "3-ask-ai"() { await nav("#/auto", 8000); mark(); await click('.a2ut [data-u="ai"]'); await sleep(900); for (const t of ["add a wait of 10 minutes before disabling", "add an AI triage agent after the condition", "explain this flow"]) { await typeInto("#aii", t, 36, `document.querySelector("#aif").requestSubmit()`); await sleep(2200); } },
  async "4-bridge"() { await nav("#/home", 8000); mark(); await sleep(800); await js(`document.querySelectorAll("#v-home .kp, #v-home [data-d]")[1]?.click()`); await sleep(2500); await js(`[...document.querySelectorAll("#v-home button")].find(b=>/Back/.test(b.textContent))?.click()`); await sleep(1500); await js(`document.querySelector("#ain").focus()`); await typeInto("#ain", "who got in?", 60, `document.querySelector("#aform").requestSubmit()`); await sleep(4500); },
  async "5-observatory"() { await nav("#/cases", 8000); mark(); await sleep(4500); await js('document.querySelector("#v-cases tr, #v-cases .row, #v-cases [data-c], #v-cases li")?.click()'); await sleep(5500); },
  async "6-recorder"() { await nav("#/evid", 8000); mark(); await sleep(4500); await js('document.querySelector("#v-evid tr, #v-evid .row, #v-evid li")?.click()'); await sleep(6000); },
  async "7-telescope"() { await nav("#/search", 8000); mark(); await sleep(2500); await js('var e=document.querySelector("#v-search input, #v-search textarea");if(e)e.focus()'); await typeInto("#v-search input, #v-search textarea", "who logged in from Russia?", 55, 'document.querySelector("#v-search button")?.click()'); await sleep(6500); },
  async "8-charts"() { await nav("#/p/library", 8000); mark(); await sleep(4500); await js('document.querySelector("#v-page tr, #v-page .row, #v-page li, #v-page .card")?.click()'); await sleep(5500); },
};
for (const k of Object.keys(T)) if (!which.length || which.includes(k)) await rec(k, T[k]);
ws.close(); ch.kill();
