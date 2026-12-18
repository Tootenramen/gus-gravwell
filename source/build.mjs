import fs from "node:fs";
const v2 = fs.readFileSync("../v2/template.html", "utf8");
const v2i = fs.readFileSync("../v2/index.html", "utf8");
const old = fs.readFileSync("../template.html", "utf8");
const R = (f) => fs.readFileSync(f, "utf8");

// ---- css
let css = v2i.match(/<style>([\s\S]*?)<\/style>/)[1] + "\n" + R("extra.css");
css = css.replace("grid-template-columns:236px minmax(0,1fr) 340px;", "grid-template-columns:236px minmax(0,1fr);").replace(".atop{grid-column:1/4;", ".atop{grid-column:1/3;").replace(".runlog{grid-column:1/4;", ".runlog{grid-column:1/3;");
css += "\n" + R("certs.css") + "\n" + R("skin.css") + "\n" + R("layout.css") + "\nbody.noblur #glass{backdrop-filter:none;-webkit-backdrop-filter:none}";

// ---- body
const boot = v2i.slice(v2i.indexOf('<div class="boot" id="boot"'), v2i.indexOf('<canvas id="stage">'));
const body = R("body.html").replace("/*BOOT*/", () => boot);

// ---- engine + data
const engine = old.slice(old.indexOf("// ---------- query engine"), old.indexOf("// ---------- views"));
const raw = JSON.parse(R("C:/Users/gusta/Desktop/Gravwell_CTF/gravwell_query_results.json")).raw.result.Rows;
const base = v2.slice(v2.indexOf("const DATA="), v2.indexOf("/*ENGINE*/")).replace("/*DATA*/", () => JSON.stringify({ raw }));

// ---- ui assembly + patches
let ui = R("ui.js").replace(/route\(\);\s*$/, "");
const patch = (a, b) => { if (!ui.includes(a)) throw new Error("patch miss: " + a.slice(0, 50)); ui = ui.replace(a, () => b); };
patch('const h=(location.hash||"#/home").slice(2).split("?")[0];', 'const h=(location.hash||"#/home").slice(2).split("?")[0];if(h.startsWith("p/")){showPage(h.slice(2));onRoute();return}');
patch('search:{yaw:0,pitch:.03,d:16,cx:.7,cy:.55}}', 'search:{yaw:0,pitch:.03,d:16,cx:.7,cy:.55},page:{yaw:0,pitch:.03,d:16,cx:.7,cy:.55}}');
patch('search:sceneSearch})[cur](t)', 'search:sceneSearch,page:()=>{}})[cur](t)');
patch('g.clearRect(0,0,W,H);g.drawImage(stars', 'g.clearRect(0,0,W,H);lava(t);g.drawImage(stars');
patch('$$("#rnav a").forEach((a,j)=>a.classList.toggle("on",j===i));', '');
patch('if(cur!=="cases")$("#tcur").style.display="none"}', 'if(cur!=="cases")$("#tcur").style.display="none";onRoute()}');
patch('tg=CAMS[cur];', 'tg=mapCam(CAMS[cur]);');
patch('const s=1.25*H/(Z+C.d)', 'const s=1.25*H*SC/(Z+C.d)');
patch('const cx=W*.5,cy=H*.48,R=Math.min(W,H)*.4;', 'const _r=stageRect(),cx=W*(_r.left+_r.width/2)/innerWidth,cy=H*(_r.top+_r.height*.48)/innerHeight,R=Math.min(_r.width,_r.height)*dpr*.4;');
const certs = ["analyst", "captain"].map((n) => { try { return JSON.parse(R("certifications/data/" + n + ".json")); } catch { return null; } }).filter(Boolean);
ui += "\nconst CERTS=" + JSON.stringify(certs) + ";\n" + R("cert.js") + "\nconst REAL=" + R("real.json") + ";\n" + R("nav.js").replace(/route\(\);\s*$/, "") + "\n" + R("stage.js") + "\n" + R("auto2.js") + "\n" + R("ai2.js") + "\n" + R("home.js") + "\n" + R("live.js") + "\n" + R("ana.js") + "\n" + R("logs.js") + "\n" + R("case.js");

const rep = (h) => h.replaceAll("#ffb814", "#ffd166").replaceAll("rgba(255,184,20", "rgba(255,209,102").replaceAll("#8fb4ff", "#b69cf5").replaceAll("rgba(143,180,255", "rgba(182,156,245").replaceAll("#05070d", "#1a0f2b").replaceAll("#0d1428", "#3b2362").replaceAll("#ff4d63", "#ff7a8a").replaceAll("rgba(255,77,99", "rgba(255,122,138");
const html = rep(`<!DOCTYPE html><html lang="en" class="booting"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Gravwell, redesigned</title><style>${css}</style></head><body>${body}<script>${base}\n${engine}</script><script>${ui}</script></body></html>`);
fs.writeFileSync("index.html", html);
[...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].forEach((m, i) => fs.writeFileSync(process.env.TEMP + `/v3_${i}.js`, m[1]));
console.log("bytes", html.length);
