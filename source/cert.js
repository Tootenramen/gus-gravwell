// ================= certifications: lessons, timed exam, capstone, certificate =================
// Proposed program, not offered by Gravwell. Progress stays in this browser (localStorage). Nothing is sent anywhere.
const CKEY = "gw.certs.v1";
const cload = () => { try { return JSON.parse(localStorage.getItem(CKEY) || "{}"); } catch { return {}; } };
const csave = (s) => { try { localStorage.setItem(CKEY, JSON.stringify(s)); } catch {} };
const cget = (id) => { const s = cload(); return s[id] || (s[id] = { read: {}, attempts: [], capstone: null, name: "" }); };
const cput = (id, fn) => { const s = cload(); s[id] = s[id] || { read: {}, attempts: [], capstone: null, name: "" }; fn(s[id]); csave(s); };
const CNOTE = "Proposed program, not offered by Gravwell. Drafted from public Gravwell docs, videos, webinars and the training repository.";
const CO = { analyst: "analyst", captain: "captain" };
let CS = { id: "", mode: "home", i: 0, exam: null, timer: null };

const cdom = (c, id) => (c.domains.find((d) => d.id === id) || { name: id }).name;
const cpassed = (id) => cget(id).attempts.some((a) => a.pass);
const cbest = (id) => cget(id).attempts.reduce((m, a) => Math.max(m, a.pct), 0);
const cready = (c) => c.lessons.every((l) => cget(c.id).read[l.id]);
const cdone = (c) => cpassed(c.id) && cget(c.id).capstone && cget(c.id).capstone.pass;
const certId = (c) => (c.id === "analyst" ? "GWA" : "GWC") + "-" + (cget(c.id).passedAt ? new Date(cget(c.id).passedAt).toISOString().slice(2, 10).replace(/-/g, "") : "000000") + "-" + (cbest(c.id) | 0);

function cblocks(b) {
  return b.map((x) => x.h ? `<h3 class="chd">${esc(x.h)}</h3>` : x.p ? `<p class="cp">${esc(x.p)}</p>` : x.list ? `<ul class="cl">${x.list.map((i) => `<li>${esc(i)}</li>`).join("")}</ul>` : x.code ? `<pre class="cc">${esc(x.code)}</pre>` : "").join("");
}
function copenQ(q) { location.hash = "#/search"; setTimeout(() => { const e = $("#q"); if (e) e.value = q; const w = $("#why"); if (w) w.innerHTML = '<span class="mono">Opened</span>From a certification lesson. Press Ctrl+Enter to run.'; }, 150); }

function renderCertPage(k) {
  cur = "page"; $$(".v").forEach((v) => v.classList.toggle("on", v.id === "v-page")); $$("#rnav a").forEach((a) => a.classList.remove("on"));
  clearInterval(CS.timer);
  const id = k === "certified-analyst" ? "analyst" : k === "certified-captain" ? "captain" : "";
  if (!id) { CS = { id: "", mode: "hub", i: 0, exam: null, timer: null }; return cHub(); }
  if (CS.id !== id || CS.mode === "hub") CS = { id, mode: "home", i: 0, exam: null, timer: null };
  cRender(); $("#cdash").innerHTML = "";
}
function cShell(inner) {
  $("#v-page").innerHTML = `<div class="pg certs">${inner}</div>`;
  $("#v-page").onclick = cClick; $("#v-page").oninput = cInput;
  $("#v-page").scrollTop = 0;
}
function cHub() {
  const rows = CERTS.map((c) => {
    const locked = c.requires && !cpassed(c.requires), st = cget(c.id), n = c.lessons.filter((l) => st.read[l.id]).length;
    const badge = cdone(c) ? "Certified" : cpassed(c.id) ? "Exam passed, capstone to go" : n ? n + " of " + c.lessons.length + " lessons read" : "Not started";
    return `<div class="row"><div><b>Gravwell ${esc(c.title.replace("Gravwell ", ""))}</b><small>${esc(c.intro)}</small><small class="mono">Level ${c.level} · ${c.lessons.length} lessons · ${c.examLength}-question timed exam (${c.minutes} min) · pass at ${c.passMark}% · practical capstone</small><small class="mono" style="color:var(--acid)">${locked ? "Locked until you pass the " + esc(c.requires) + " exam" : esc(badge)}</small></div><button class="btn sm ${locked ? "" : "pri"}" data-open="${c.id}" ${locked ? "disabled" : ""}>${n || cpassed(c.id) ? "Continue" : "Start"}</button></div>`;
  }).join("");
  cShell(`<h1>Gravwell Certifications</h1><p class="sub">${CNOTE}</p><div class="gl">${rows}<div class="row"><div><b>How it works</b><small>Read every lesson, then sit the timed exam. Each exam draws a fresh random set from a larger bank, weighted by domain. Pass at ${CERTS[0].passMark}% to unlock the capstone, a practical on the April 2 incident. Finish both for the certificate. Progress is saved in this browser only.</small></div></div></div>`);
}
function cRender() {
  const c = CERTS.find((x) => x.id === CS.id); if (!c) return cHub();
  ({ home: cHome, lesson: cLesson, exam: cExam, result: cResult, capstone: cCap, cert: cCert }[CS.mode] || cHome)(c);
}
function cHome(c) {
  const st = cget(c.id), n = c.lessons.filter((l) => st.read[l.id]).length, pct = Math.round(n / c.lessons.length * 100), ready = cready(c), pass = cpassed(c.id);
  const byDom = c.domains.map((d) => {
    const ls = c.lessons.map((l, i) => ({ l, i })).filter((x) => x.l.domain === d.id);
    return `<div class="cdom"><h4>${esc(d.name)} <small class="mono">${d.weight}% of the exam</small></h4>${ls.map((x) => `<a class="clesson ${st.read[x.l.id] ? "done" : ""}" data-lesson="${x.i}"><i>${st.read[x.l.id] ? "✓" : x.i + 1}</i><span>${esc(x.l.title)}</span><small>${x.l.minutes} min</small></a>`).join("")}</div>`;
  }).join("");
  const next = c.lessons.findIndex((l) => !st.read[l.id]);
  const att = st.attempts.slice(-3).reverse().map((a) => `<small class="mono">${new Date(a.at).toLocaleString()} · ${a.pct}% · ${a.pass ? "passed" : "not passed"}</small>`).join("");
  cShell(`<a class="cback" data-hub="1">← All certifications</a><h1>Gravwell ${esc(c.title.replace("Gravwell ", ""))}</h1><p class="sub">${CNOTE}</p>
  <p class="cp">${esc(c.intro)}</p><p class="cp"><b>Who it is for.</b> ${esc(c.audience)}</p>
  <div class="cstats"><div><b>${c.lessons.length}</b><span>lessons</span></div><div><b>${c.examLength}</b><span>exam questions from a bank of ${c.questions.length}</span></div><div><b>${c.minutes}</b><span>minutes</span></div><div><b>${c.passMark}%</b><span>to pass</span></div></div>
  <div class="cbar"><i style="width:${pct}%"></i></div><p class="cp"><span class="mono">${n} of ${c.lessons.length} lessons read</span></p>
  <div class="cact">${next >= 0 ? `<button class="btn pri" data-lesson="${next}">${n ? "Continue learning" : "Start learning"}</button>` : ""}
  <button class="btn ${ready && !pass ? "pri" : ""}" data-exam="1" ${ready ? "" : "disabled"}>${pass ? "Retake the exam" : "Take the exam"}</button>
  <button class="btn ${pass && !(st.capstone && st.capstone.pass) ? "pri" : ""}" data-cap="1" ${pass ? "" : "disabled"}>Capstone</button>
  ${cdone(c) ? '<button class="btn pri" data-cert="1">View certificate</button>' : ""}</div>
  ${ready ? "" : '<p class="cp" style="color:var(--paper3)">The exam unlocks when every lesson is marked as read.</p>'}
  ${att ? `<div class="cat"><b>Exam attempts</b>${att}</div>` : ""}
  <div class="gl cdoms">${byDom}</div>`);
}
function cLesson(c) {
  const l = c.lessons[CS.i], st = cget(c.id), last = CS.i === c.lessons.length - 1;
  cShell(`<a class="cback" data-home="1">← ${esc(c.title)}</a><div class="mono ck">${esc(cdom(c, l.domain))} · lesson ${CS.i + 1} of ${c.lessons.length} · ${l.minutes} min</div><h1>${esc(l.title)}</h1>${cblocks(l.body)}
  ${l.try ? `<div class="ctry"><b>Try it on the April 2 data</b><pre class="cc">${esc(l.try.query)}</pre><p class="cp">${esc(l.try.explain)}</p><button class="btn sm" data-q="${esc(l.try.query).replace(/"/g, "&quot;")}">Open in Query Studio</button></div>` : ""}
  <div class="ctake"><b>Remember</b><ul class="cl">${l.takeaways.map((t) => `<li>${esc(t)}</li>`).join("")}</ul></div>
  <div class="cact"><button class="btn" data-prev="1" ${CS.i ? "" : "disabled"}>← Previous</button><button class="btn pri" data-markread="1">${st.read[l.id] ? "Next" : last ? "Mark as read and finish" : "Mark as read and continue"} →</button></div>`);
}
function cPick(c) {
  const q = c.questions, per = c.domains.map((d) => ({ d, n: Math.round(c.examLength * d.weight / 100) }));
  let tot = per.reduce((a, x) => a + x.n, 0); while (tot < c.examLength) { per[0].n++; tot++; } while (tot > c.examLength) { const m = per.find((x) => x.n > 1); m.n--; tot--; }
  const sh = (a) => a.map((v) => [Math.random(), v]).sort((x, y) => x[0] - y[0]).map((x) => x[1]);
  let out = [];
  per.forEach((p) => { out = out.concat(sh(q.filter((x) => x.domain === p.d.id)).slice(0, p.n)); });
  if (out.length < c.examLength) out = out.concat(sh(q.filter((x) => !out.includes(x))).slice(0, c.examLength - out.length));
  return sh(out).map((x) => { const idx = sh(x.options.map((_, i) => i)); return { q: x, order: idx, pick: null, flag: false }; });
}
function cStartExam(c) {
  CS.exam = { items: cPick(c), end: Date.now() + c.minutes * 60000, i: 0 }; CS.mode = "exam"; CS.i = 0;
  clearInterval(CS.timer); CS.timer = setInterval(() => { if (CS.mode !== "exam") return clearInterval(CS.timer); const left = CS.exam.end - Date.now(), t = $("#ctime"); if (left <= 0) return cSubmit(c, true); if (t) t.textContent = cfmt(left); }, 1000);
  cRender();
}
const cfmt = (ms) => { const s = Math.max(0, Math.round(ms / 1000)); return String(Math.floor(s / 60)).padStart(2, "0") + ":" + String(s % 60).padStart(2, "0"); };
function cExam(c) {
  const E = CS.exam, it = E.items[E.i], answered = E.items.filter((x) => x.pick !== null).length;
  const nav = E.items.map((x, i) => `<a class="cn ${i === E.i ? "on" : ""} ${x.pick !== null ? "ans" : ""} ${x.flag ? "flag" : ""}" data-go="${i}">${i + 1}</a>`).join("");
  cShell(`<div class="cexh"><span class="mono">${esc(c.title)} · exam</span><span class="mono ctimer">Time left <b id="ctime">${cfmt(E.end - Date.now())}</b></span></div>
  <div class="mono ck">Question ${E.i + 1} of ${E.items.length} · ${esc(cdom(c, it.q.domain))} · ${answered} answered</div>
  <h2 class="cq">${esc(it.q.q)}</h2>
  <div class="copts">${it.order.map((oi, k) => `<label class="copt ${it.pick === oi ? "on" : ""}"><input type="radio" name="o" value="${oi}" ${it.pick === oi ? "checked" : ""}><i>${"ABCD"[k]}</i><span>${esc(it.q.options[oi])}</span></label>`).join("")}</div>
  <div class="cact"><button class="btn" data-eprev="1" ${E.i ? "" : "disabled"}>← Back</button><button class="btn" data-eflag="1">${it.flag ? "Unflag" : "Flag for review"}</button>${E.i < E.items.length - 1 ? '<button class="btn pri" data-enext="1">Next →</button>' : '<button class="btn pri" data-esubmit="1">Submit exam</button>'}</div>
  <div class="cnav">${nav}</div><p class="cp" style="color:var(--paper3)">No answers are shown until you submit. Leaving this page abandons the attempt. The clock keeps running.</p>`);
}
function cSubmit(c, timeout) {
  clearInterval(CS.timer);
  const E = CS.exam, un = E.items.filter((x) => x.pick === null).length;
  if (!timeout && un && !confirm(un + " question(s) are unanswered and will count as wrong. Submit anyway?")) { CS.timer = setInterval(() => { const left = CS.exam.end - Date.now(), t = $("#ctime"); if (left <= 0) return cSubmit(c, true); if (t) t.textContent = cfmt(left); }, 1000); return; }
  let right = 0; const dom = {}; c.domains.forEach((d) => (dom[d.id] = { r: 0, n: 0 }));
  E.items.forEach((x) => { const ok = x.pick !== null && x.q.answer.includes(x.pick); x.ok = ok; dom[x.q.domain].n++; if (ok) { right++; dom[x.q.domain].r++; } });
  const pct = Math.round(right / E.items.length * 100), pass = pct >= c.passMark;
  cput(c.id, (s) => { s.attempts.push({ at: Date.now(), pct, pass, right, n: E.items.length, dom }); if (pass && !s.passedAt) s.passedAt = Date.now(); });
  E.result = { pct, pass, right, dom, timeout }; CS.mode = "result"; cRender();
}
function cResult(c) {
  const R = CS.exam.result, E = CS.exam;
  const doms = c.domains.map((d) => { const x = R.dom[d.id], p = x.n ? Math.round(x.r / x.n * 100) : 0; return `<div class="cdr"><span>${esc(d.name)}</span><div class="cbar"><i style="width:${p}%;background:${p >= c.passMark ? "#5fd9d0" : "#ff7a8a"}"></i></div><b class="mono">${x.r}/${x.n}</b></div>`; }).join("");
  const weak = c.domains.filter((d) => { const x = R.dom[d.id]; return x.n && x.r / x.n * 100 < c.passMark; });
  const missed = E.items.map((x, i) => ({ x, i })).filter((o) => !o.x.ok).map((o) => `<div class="cmiss"><b>${o.i + 1}. ${esc(o.x.q.q)}</b><small>Your answer: ${o.x.pick === null ? "no answer" : esc(o.x.q.options[o.x.pick])}</small><small style="color:#5fd9d0">Correct: ${esc(o.x.q.answer.map((a) => o.x.q.options[a]).join(" / "))}</small><small>${esc(o.x.q.why)}</small></div>`).join("");
  cShell(`<a class="cback" data-home="1">← ${esc(c.title)}</a><h1>${R.pass ? "Passed" : "Not passed yet"}</h1><p class="sub">${R.timeout ? "Time ran out. " : ""}You scored ${R.right} of ${E.items.length} (${R.pct}%). The pass mark is ${c.passMark}%.</p>
  <div class="gl">${doms}</div>${weak.length ? `<p class="cp"><b>Revisit:</b> ${weak.map((d) => esc(d.name)).join(", ")}.</p>` : ""}
  <div class="cact">${R.pass ? '<button class="btn pri" data-cap="1">On to the capstone</button>' : '<button class="btn pri" data-exam="1">Retake with a new question set</button>'}<button class="btn" data-home="1">Back to lessons</button></div>
  ${missed ? `<h3 class="chd">Questions you missed</h3>${missed}` : '<p class="cp">A perfect score. Nothing to review.</p>'}`);
}
function cCap(c) {
  const st = cget(c.id), cp = c.capstone, prev = st.capstone, ans = (prev && prev.ans) || {};
  const tasks = cp.tasks.map((t, i) => { const res = prev && prev.res && prev.res[t.id]; return `<div class="ctask"><b>${i + 1}. ${esc(t.prompt)}</b>${t.hint ? `<small class="mono">Hint: ${esc(t.hint)}</small>` : ""}<textarea data-task="${t.id}" rows="3" ${prev && prev.done ? "readonly" : ""} placeholder="Your answer, in your own words">${esc(ans[t.id] || "")}</textarea>${prev && prev.done ? `<small style="color:${res ? "#5fd9d0" : "#ff7a8a"}">${res ? "Accepted" : "Not accepted"}</small><small>Model answer: ${esc(t.answer)}</small>` : ""}</div>`; }).join("");
  cShell(`<a class="cback" data-home="1">← ${esc(c.title)}</a><h1>Capstone</h1><p class="sub">Practical, on the April 2 incident. Run the searches in Query Studio, then answer in your own words.</p><p class="cp">${esc(cp.brief)}</p>${tasks}
  ${prev && prev.done ? `<p class="cp"><b>${prev.pass ? "Capstone passed" : "Capstone not passed"}</b>: ${prev.score} of ${cp.tasks.length} accepted (need ${Math.ceil(cp.tasks.length * .75)}). Answers are checked for the key facts, not exact wording.</p><div class="cact">${prev.pass ? '<button class="btn pri" data-cert="1">View certificate</button>' : '<button class="btn pri" data-capreset="1">Try again</button>'}</div>` : `<div class="cact"><button class="btn pri" data-capsubmit="1">Submit capstone</button></div>`}`);
}
function cGrade(c) {
  const ans = {}; $$("#v-page textarea[data-task]").forEach((t) => (ans[t.dataset.task] = t.value));
  const res = {}; let score = 0;
  c.capstone.tasks.forEach((t) => { const a = ans[t.id] || ""; const ok = (t.accept || []).every((re) => { try { return new RegExp(re, "i").test(a); } catch { return false; } }); res[t.id] = ok; if (ok) score++; });
  const pass = score >= Math.ceil(c.capstone.tasks.length * .75);
  cput(c.id, (s) => { s.capstone = { ans, res, score, pass, done: true, at: Date.now() }; });
  cRender();
}
function cCert(c) {
  const st = cget(c.id), name = st.name || "";
  cShell(`<a class="cback" data-home="1">← ${esc(c.title)}</a><h1>Certificate</h1><p class="sub">${CNOTE}</p>
  <div class="cert"><div class="cert-in"><span class="mono">Proposed program · unofficial</span><h2>Gravwell ${esc(c.title.replace("Gravwell ", ""))}</h2><p>awarded to</p><input id="cname" class="cname" placeholder="Type your name" value="${esc(name)}"><p>Exam ${cbest(c.id)}% · Capstone ${st.capstone.score} of ${c.capstone.tasks.length} · ${new Date(st.passedAt || Date.now()).toLocaleDateString()}</p><span class="mono">ID ${certId(c)}</span></div></div>
  <div class="cact"><button class="btn pri" data-print="1">Print or save as PDF</button></div>`);
}
function cInput(e) { if (e.target.id === "cname") cput(CS.id, (s) => (s.name = e.target.value)); }
function cClick(e) {
  const c = CERTS.find((x) => x.id === CS.id), t = e.target.closest("button,a,label,[data-q]"); if (!t) return;
  const d = t.dataset;
  if (d.hub) { location.hash = "#/p/certifications"; return; }
  if (d.open) { location.hash = "#/p/certified-" + d.open; return; }
  if (!c) return;
  if (d.home) { CS.mode = "home"; clearInterval(CS.timer); return cRender(); }
  if (d.lesson !== undefined) { CS.mode = "lesson"; CS.i = +d.lesson; return cRender(); }
  if (d.prev) { CS.i = Math.max(0, CS.i - 1); return cRender(); }
  if (d.q) { return copenQ(d.q); }
  if (d.markread) { const l = c.lessons[CS.i]; cput(c.id, (s) => (s.read[l.id] = true)); if (CS.i < c.lessons.length - 1) CS.i++; else CS.mode = "home"; return cRender(); }
  if (d.exam) { if (!cready(c)) return; return cStartExam(c); }
  if (d.cap) { CS.mode = "capstone"; return cRender(); }
  if (d.cert) { CS.mode = "cert"; return cRender(); }
  if (d.print) { return window.print(); }
  if (d.capsubmit) { return cGrade(c); }
  if (d.capreset) { cput(c.id, (s) => (s.capstone = null)); return cRender(); }
  if (CS.mode === "exam") {
    const E = CS.exam;
    if (t.matches("label.copt")) { const v = t.querySelector("input"); if (v) { E.items[E.i].pick = +v.value; cRender(); } return; }
    if (d.go !== undefined) { E.i = +d.go; return cRender(); }
    if (d.eprev) { E.i--; return cRender(); }
    if (d.enext) { E.i++; return cRender(); }
    if (d.eflag) { E.items[E.i].flag = !E.items[E.i].flag; return cRender(); }
    if (d.esubmit) { return cSubmit(c, false); }
  }
}
