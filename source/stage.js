// ================= app shell: windows rail, utilities, topbar, dock =================
let SC=1;
function stageRect(){return $("#v-home").getBoundingClientRect()}
function mapCam(tg){const r=stageRect(),iw=innerWidth,ih=innerHeight;SC=Math.max(.3,Math.min(r.height/ih,r.width/iw*1.15));return{...tg,cx:(r.left+tg.cx*r.width)/iw,cy:(r.top+tg.cy*r.height)/ih}}
const rk=()=>((location.hash||"#/home").slice(2).split("?")[0])||"home";
const WM={wins:JSON.parse(localStorage.getItem("gusgw3w")||"null")||["cases","case","auto"]};
const saveW=()=>localStorage.setItem("gusgw3w",JSON.stringify(WM.wins));
const ICO={menu:"M5 5h5v5H5zM14 5h5v5h-5zM5 14h5v5H5zM14 14h5v5h-5z",home:"M4 11l8-7 8 7v9h-5v-6H9v6H4z",cases:"M4 4h7v7H4zM13 4h7v4h-7zM13 10h7v10h-7zM4 13h7v7H4z",case:"M3 8h18v11H3zM9 8V5h6v3",evid:"M4 5h16M4 10h16M4 15h10M4 20h7",auto:"M12 3v9M6.5 6.5a8 8 0 1 0 11 0",search:"M10.5 4a6.5 6.5 0 1 0 0 13 6.5 6.5 0 0 0 0-13zM15.5 15.5L21 21",lib:"M5 4h4v16H5zM11 4h4v16h-4zM17 6l3 .8-3.5 13-3-.8z",kits:"M3 9h18v10H3zM8 9V6h8v3"};
const DOCK=[["menu","Star Map","#ffffff2a","menu"],["home","Bridge","#8a55e0","home"],["cases","Observatory","#e6a912","cases"],["case","Missions","#2fb7ad","case"],["evid","Flight Recorder","#4a6fe0","evid"],["auto","Autopilot","#d9323b","auto"],["search","Telescope","#6b2fd0","search"],["p/library","Star Charts","#7a3fe0","lib"],["p/kits","Cargo Bay","#1f9d95","kits"]];
(function buildDock(){const old=$("#rnav"),nw=old.cloneNode(false);old.replaceWith(nw);nw.innerHTML=DOCK.map(d=>`<a href="${d[0]==="menu"?"javascript:void 0":"#/"+d[0]}" data-r="${d[0]}"><i style="background:${d[2]}"><svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="${ICO[d[3]]}"/></svg></i><em>${d[1]}</em></a>`).join("");nw.querySelector('[data-r="menu"]').onclick=openLaunch})();
// ---- window metadata
const WCOL={cases:"#ffc83d",case:"#5fd9d0",evid:"#7aa2ff",auto:"#ee4a50",search:"#7a3fe0"};
function itemFor(r){return ALLITEMS.find(i=>i.r===r)}
function spark(r){const w=120,h=30;if(r==="cases"){const mx=Math.max(...TB.map(b=>b.cn+b.ru+b.ok));return`<svg viewBox="0 0 ${w} ${h}" preserveAspectRatio="none">${TB.map((b,i)=>{const hh=(b.cn+b.ru+b.ok)/mx*h;return`<rect x="${i*w/TB.length}" y="${h-hh}" width="${w/TB.length*.7}" height="${hh}" fill="${b.ru?"#ffd166":"#ffffffaa"}"/>`}).join("")}</svg>`}
 if(r==="case"){const n=CASES[S.c].steps.length;return`<svg viewBox="0 0 ${w} ${h}">${CASES[S.c].steps.map((s,i)=>`<circle cx="${12+i*(w-24)/Math.max(1,n-1)}" cy="15" r="${i===S.step?7:4.5}" fill="${i===S.step?"#ffd166":"#ffffff66"}"/>`).join("")}<path d="M12 15H${w-12}" stroke="#ffffff33"/></svg>`}
 if(r==="evid"){return`<svg viewBox="0 0 ${w} ${h}">${[0,1,2,3].map(i=>`<rect x="${6+i*4}" y="${3+i*7}" width="${100-i*6}" height="5" rx="2" fill="${i===1?"#ffd166":"#ffffff44"}"/>`).join("")}</svg>`}
 if(r==="auto"){const n=Math.min(7,FL.nodes.length||8);return`<svg viewBox="0 0 ${w} ${h}">${[...Array(n)].map((_,i)=>`<rect x="${4+i*16}" y="9" width="12" height="12" rx="3" fill="${FL.nodes[i]&&FL.nodes[i].state==="ok"?"#58d68d":"#ffffff66"}"/>`).join("")}</svg>`}
 return""}
function winMeta(r){if(r==="cases")return{t:"Observatory",c:WCOL.cases,s:`${CASES.length} cases · ${CASES.filter(c=>c.sev==="crit").length} critical`,p:spark(r)};
 if(r==="case"){const c=CASES[S.c];return{t:"Missions",c:WCOL.case,s:`${c.id} · step ${S.step+1} of ${c.steps.length}`,p:spark(r)}}
 if(r==="evid"){return{t:"Flight Recorder",c:WCOL.evid,s:`Line ${(EVL[S.pos]||0)+1} of ${EV.length}`,p:spark(r)}}
 if(r==="auto"){return{t:"Autopilot",c:WCOL.auto,s:`${FL.nodes.length||8} steps · ${$("#fstate").textContent}`,p:spark(r)}}
 if(r==="search"){return{t:"Telescope",c:WCOL.search,s:($("#ask").value||"Ready for a question").slice(0,40),p:""}}
 const k=r.replace(/^p\//,""),it=itemFor(r),pg=PG[k];return{t:(pg&&pg.t)||k,c:it?it.c:"#9c9cb4",s:COUNT[r]!=null?COUNT[r]+" in your instance":((pg&&pg.s)||"").slice(0,44),p:""}}
function ensureWin(r){if(r==="home")return;if(!WM.wins.includes(r)){WM.wins.push(r);saveW()}}
function closeWin(r){const i=WM.wins.indexOf(r);if(i<0)return;WM.wins.splice(i,1);saveW();if(rk()===r)location.hash="#/"+(WM.wins[Math.max(0,i-1)]||"home");else{renderRail();renderHome()}}
function renderRail(){const a=rk();$("#wins").innerHTML=WM.wins.map(r=>{const m=winMeta(r);return`<div class="win ${r===a?"on":""}" data-r="${r}" style="--c:${m.c}"><div class="wb"><i></i><b>${esc(m.t)}</b><button data-x="${r}" aria-label="Close window">×</button></div><small>${esc(m.s)}</small><div class="wprev">${m.p}</div></div>`}).join("")+`<button class="win add" id="wadd">+ Open window</button>`}
$("#wins").addEventListener("click",e=>{const x=e.target.closest("[data-x]");if(x){e.stopPropagation();closeWin(x.dataset.x);return}if(e.target.closest("#wadd")){openLaunch();return}const w=e.target.closest(".win[data-r]");if(w)location.hash="#/"+w.dataset.r});
// ---- overview (home): what's open
function renderHome(){const hv=$("#v-home");hv.innerHTML=`<div class="ov"><h1>Welcome back, admin</h1><p class="lead">Everything you have open is on the left. Click one to bring it forward.</p><div class="ostat"><div><b>${EV.length}</b><span>events in linux-auth</span></div><div><b>${EV.filter(e=>e.result==="Accepted").length}</b><span>logins accepted</span></div><div><b>1</b><span>critical case</span></div><div><b>${WM.wins.length}</b><span>windows open</span></div></div></div><div class="ovg">${WM.wins.map(r=>{const m=winMeta(r);return`<div class="ovc" data-r="${r}" style="--c:${m.c}"><b>${esc(m.t)}</b><small>${esc(m.s)}</small><div class="wprev">${m.p}</div></div>`}).join("")||""}<div class="ovc empty" id="ovadd">+ Open something</div></div>`}
$("#v-home").addEventListener("click",e=>{if(e.target.closest("#ovadd")){openLaunch();return}const c=e.target.closest(".ovc[data-r]");if(c)location.hash="#/"+c.dataset.r});
// ---- utilities panel (context aware)
const UGO=(r,t,s,c)=>`<button class="ub" data-go="${r}"><i style="background:${c}">${t[0]}</i><div>${t}<small>${s}</small></div></button>`;
function setUtil(r){const k=r.startsWith("p/")?"page":r;["case","evid","auto"].forEach(x=>$("#u-"+x).hidden=k!==x);const misc=$("#u-misc");misc.hidden=["case","evid","auto"].includes(k);
 const H={home:"Quick actions",cases:"Dashboard tools",case:"Case tools · "+CASES[S.c].id,evid:"Flight recorder tools",auto:"Automation inspector",search:"Saved queries",page:"About this page"};$("#uh").textContent=H[k]||"Tools";
 if(misc.hidden)return;
 if(k==="home")misc.innerHTML=`<p class="ubs">Jump straight into the work.</p>`+UGO("case","Open the incident case","bob.johnson, Moscow login","#2fb7ad")+UGO("auto","Build the response","Describe it, test it, publish","#d9323b")+UGO("search","Search the log","Plain words or a query","#6b2fd0")+UGO("evid","Read the evidence","Every log line, in order","#4a6fe0");
 if(k==="cases"){const c=CASES[S.c];misc.innerHTML=`<p class="ubs"><b style="color:#fff">${c.id}</b> · ${c.title}</p><p class="ubs">${c.p}</p>`+UGO("case","Open this case","See the attack path","#2fb7ad")+UGO("auto","Build the response","Contain it automatically","#d9323b")+`<p class="ubs" style="margin-top:14px">White bars are China noise. Gold is Moscow. Blue is accepted logins. Move your mouse over the timeline for minute-by-minute counts.</p>`}
 if(k==="search")misc.innerHTML=`<p class="ubs">From your Query Library. Click one to load it.</p>`+REAL.library.map((x,i)=>`<button class="ub" data-lq="${i}"><div>${esc(x.n.replace(/^CTF /,""))}<small>${esc(x.d)}</small></div></button>`).join("");
 if(k==="page"){const kk=r.slice(2),pg=PG[kk]||{};misc.innerHTML=`<p class="ubs">${pg.s||""}</p>`+UGO("home","Back to the Bridge","See what's open","#8a55e0")+`<button class="ub" data-launch="1"><div>Browse all of Gravwell<small>Ctrl K</small></div></button>`}}
$("#util").addEventListener("click",e=>{const g=e.target.closest("[data-go]");if(g){location.hash="#/"+g.dataset.go;return}if(e.target.closest("[data-launch]")){openLaunch();return}const q=e.target.closest("[data-lq]");if(q){const x=REAL.library[+q.dataset.lq];$("#q").value=x.q;$("#why").innerHTML='<span class="mono">Loaded</span>'+esc(x.n)+". Press Ctrl+Enter to run."}});
// ---- topbar + popovers
$("#gs").onclick=openLaunch;
const POPS={notif:()=>`<h4>Notifications</h4><div class="it"><b>Alert matched</b>CTF Alert - Password login for key-only account caught bob.johnson at 13:07:55Z.<br><small>just now</small></div><div class="it"><b>Case opened</b>C-0001 bob.johnson account compromised.<br><small>2 min ago</small></div><div class="it"><b>Kit ready</b>Network enrichment is installed.<br><small>yesterday</small></div>`,
 inbox:()=>`<h4>Inbox</h4><div class="it"><b>Approval needed</b>Disable bob.johnson on app-prod?<br><small>from Autopilot</small></div><div class="it"><b>Assigned to you</b>C-0001 by the on-call lead.<br><small>from Cases</small></div>`,
 set:()=>`<h4>Settings</h4><div class="sw2"><span>Motion</span><button class="tg ${motion?"on":""}" id="tgm"></button></div><div class="sw2"><span>Glass blur on home</span><button class="tg ${document.body.classList.contains("noblur")?"":"on"}" id="tgb"></button></div><div class="it"><b>Data source</b>Snapshot of 172.29.10.10 · Gravwell ${REAL.version}</div>`,
 user:()=>`<h4>admin</h4><div class="it"><b>admin@admin.admin</b>Administrator<br><small>Last signed in today</small></div><button class="ub" data-t="Account is a concept screen">Account</button><button class="ub" data-t="Concept: signing out is disabled in this demo">Sign out</button>`};
const pop=$("#pop");let popK=null;
$("#tools").addEventListener("click",e=>{const b=e.target.closest("[data-p]");if(!b)return;e.stopPropagation();const k=b.dataset.p;if(popK===k){pop.hidden=true;popK=null;return}popK=k;pop.innerHTML=POPS[k]();pop.hidden=false});
pop.addEventListener("click",e=>{e.stopPropagation();if(e.target.id==="tgm"){motion=!motion;mo.setAttribute("aria-checked",motion);e.target.classList.toggle("on",motion)}if(e.target.id==="tgb"){document.body.classList.toggle("noblur");e.target.classList.toggle("on")}const t=e.target.closest("[data-t]");if(t)toast(t.dataset.t)});
addEventListener("click",()=>{pop.hidden=true;popK=null});
// ---- route hook + live refresh
function dockActive(){const r=rk();$$("#rnav a").forEach(a=>a.classList.toggle("on",a.dataset.r===r))}
function onRoute(){const r=rk();ensureWin(r);renderRail();dockActive();setUtil(r);if(r==="home")renderHome();$("#v-page").style.overflow="auto"}
let sig1="",sig2="";setInterval(()=>{const r=rk(),s1=JSON.stringify(WM.wins.map(winMeta))+r,s2=r+S.c+S.step;if(s1!==sig1){sig1=s1;renderRail();if(r==="home")renderHome()}if(s2!==sig2){sig2=s2;setUtil(r)}},500);
$("#caselist").addEventListener("click",()=>setTimeout(()=>setUtil(rk()),0));
route();
