// ================= Automation builder 2: our own flow designer =================
// vertical auto-layout, + inserts, branches + parallel lanes, sticky notes, undo/redo, zoom, run log, AI + case + integration steps
(function(){
const GC={Trigger:"#ffd166","Look up":"#5fd9d0",Decide:"#b69cf5",Act:"#ff7a8a","AI agents":"#9a6cf0",Flow:"#58d68d",Cases:"#7aa2ff",Integrations:"#4cc3ff",Utilities:"#c9c9d9",End:"#8a8aa0"};
const NEW=[["ai_triage","AI triage agent","Reads the case and gives a verdict","✦","AI agents",{goal:"Decide if this is a real compromise"}],["ai_summary","AI case summary","Writes the plain-English story","✎","AI agents",{}],
 ["parallel","Run in parallel","Do several things at once","⫴","Flow",{}],["wait","Wait","Pause for a while","⏱","Flow",{mins:"5"}],["loop","For each","Repeat for every IP or user","↻","Flow",{over:"each IP"}],
 ["case_open","Open a case","Create it in Gravwell Cases","▣","Cases",{sev:"Critical"}],["case_note","Add a case note","Write to the timeline","✎","Cases",{note:"Automation ran: {user} from {ip}"}],["case_assign","Assign the case","Give it to a person","☺","Cases",{who:"On-call analyst"}],
 ["okta","Okta: suspend user","Suspend the identity","⊘","Integrations",{}],["edr","EDR: isolate host","Cut the host off the network","▦","Integrations",{host:"app-prod"}],["http","Call an API","Any HTTP endpoint","⇄","Integrations",{url:"https://api.example.com/hook"}],
 ["setvar","Set a variable","Name a value for later","{x}","Utilities",{name:"verdict",value:"compromise"}]];
NEW.forEach(([k,t,d,ic,g,def])=>{KIND[k]={t,d,ic,g};DEF[k]=def});DESTR.add("okta");DESTR.add("edr");
FIELDS.ai_triage=[["goal","Ask the agent to","input"]];FIELDS.wait=[["mins","Minutes","input"]];FIELDS.loop=[["over","Repeat over","input"]];FIELDS.case_open=[["sev","Severity","input"]];FIELDS.case_note=[["note","Note","textarea"]];FIELDS.case_assign=[["who","Assign to","input"]];FIELDS.edr=[["host","Host","input"]];FIELDS.http=[["url","URL","input"]];FIELDS.setvar=[["name","Name","input"],["value","Value","input"]];
const LIB=[["Triggers",["trigger"]],["Look up",["enrich","query","intel"]],["Decide",["cond","approve"]],["Act",["disable","block","reset","slack","ticket"]],["AI agents",["ai_triage","ai_summary"]],["Flow",["parallel","wait","loop","end"]],["Cases",["case_open","case_note","case_assign"]],["Integrations",["okta","edr","http"]],["Utilities",["setvar"]],["Hypersteps",["hs_contain","hs_enrich"]]];
const HS={hs_contain:{t:"Contain an account",d:"Ask, disable, block, tell",ic:"⛨",kinds:["approve","disable","block","slack"]},hs_enrich:{t:"Enrich an IP",d:"Geo, history, reputation",ic:"⌖",kinds:["enrich","query","intel"]}};
Object.entries(HS).forEach(([k,h])=>KIND[k]={t:h.t,d:h.d,ic:h.ic,g:"Hypersteps"});
const _expl=expl;expl=function(n){const c=n.cfg||{},m={ai_triage:`An AI agent reads the case and answers: "${c.goal}". It never acts on its own; it hands a verdict to the next step.`,ai_summary:"An AI agent writes the whole story of this case in plain English and attaches it.",parallel:"Everything below runs at the same time, one lane per branch.",wait:`Pauses the run for ${c.mins} minutes before the next step.`,loop:`Repeats the steps below ${c.over}.`,case_open:`Opens a ${c.sev} case in Gravwell Cases with the evidence attached.`,case_note:`Writes this to the case timeline: "${c.note}"`,case_assign:`Assigns the case to ${c.who}.`,okta:"Suspends the user's identity in Okta. Undo: reactivate the user.",edr:`Isolates ${c.host} from the network in your EDR. Undo: release the host.`,http:`Calls ${c.url} with the case data.`,setvar:`Sets {${c.name}} to "${c.value}" for every step after this.`};return m[n.k]||_expl(n)};
const _exec1=exec1;exec1=async function(n,x){const c=n.cfg;switch(n.k){
 case"ai_triage":{const ko=userKeyOnly(x.user,x.ip)&&x.method==="password"&&x.result==="Accepted";x.verdict=ko?"compromise":x.result==="Failed"?"noise":"review";return{text:ko?`<b style="color:#ff7a8a">Likely compromise, 94% sure.</b> ${x.user} only ever uses a key, and this password login came from ${x.country||"abroad"} right after password guessing.`:x.result==="Failed"?`<b style="color:#58d68d">Noise, 97% sure.</b> Repeated failures that never succeeded.`:`Needs a human look. Nothing here is conclusive.`}}
 case"ai_summary":return{text:`Wrote a 4 line summary and attached it to ${x.case}. "${x.user} was targeted from ${x.ip}${x.verdict==="compromise"?" and got in by password":""}."`};
 case"parallel":return{text:"Fanning out. Each lane runs next."};case"wait":return{text:`(dry run) Waited ${c.mins} minutes.`};case"loop":return{text:`Looping ${c.over}. Showing 1 pass in this dry run.`};
 case"case_open":return{text:`(dry run) Opened a ${c.sev} case for ${x.user}.`};case"case_note":return{text:`(dry run) Note added: "${esc(fmt(c.note,x))}"`};case"case_assign":return{text:`(dry run) Assigned to ${esc(c.who)}.`};
 case"okta":return{text:`(dry run) Suspended <b>${x.user}</b> in Okta. Undo: reactivate.`};case"edr":return{text:`(dry run) Isolated <b>${esc(c.host)}</b>. Undo: release host.`};case"http":return{text:`(dry run) POST ${esc(c.url)} with the case.`};case"setvar":x[c.name]=c.value;return{text:`Set {${c.name}} = "${esc(c.value)}".`}}
 return _exec1(n,x)};
// ---------- markup
const sec=$("#v-auto");sec.style.padding="0";
sec.innerHTML=`<div class="a2"><div class="a2t"><div class="a2n"><span class="crumb">Autopilot /</span><input id="fname" value="Contain a compromised account" spellcheck="false" aria-label="Automation name"><span class="pill p-med" id="fstate">Pre-launch</span></div>
<div class="seg" id="a2seg"><button data-v="design" class="on">Flight Deck</button><button data-v="runs">Flight Log</button></div>
<div class="a2d"><span>Tell the ship</span><input id="gen" placeholder="When a key-only user logs in by password, ask me, disable the account, block the IP and tell #soc" spellcheck="false"></div>
<div class="a2a"><select id="tcase" aria-label="Test on"></select><button class="btn" id="bt-run">Simulate</button><button class="btn" id="bt-back">Replay</button><button class="btn" id="a2exp">Transmit</button><button class="btn pri" id="bt-pub">Launch</button></div></div>
<div class="a2m"><aside class="a2l" id="pal"><input id="psearch" placeholder="Search for a step" spellcheck="false"><div class="chips2" id="pchips"></div><div id="plist"></div></aside>
<div class="a2c" id="cvs"><div id="cin"><svg id="edges"></svg></div><div class="a2tb" id="a2tb"><button data-a="zo" title="Zoom out">−</button><span id="zlab">100%</span><button data-a="zi" title="Zoom in">+</button><i></i><button data-a="fit" title="Fit to screen">⤢</button><button data-a="undo" title="Undo (Ctrl Z)">↶</button><button data-a="redo" title="Redo (Ctrl Y)">↷</button><i></i><button data-a="note" title="Add a sticky note">✎ Note</button><button data-a="tidy" title="Re-tidy the layout">⌗</button></div><div id="pick" hidden></div></div>
<div class="a2r" id="a2runs" hidden></div></div>
<div class="a2log" id="runlog"><div class="mono" style="color:var(--paper3)">Flight log. Press Simulate to run this flow against the selected case. Everything is a dry run, nothing leaves this page.</div></div></div>`;
// palette lives in the right column, next to the inspector
const ua=$("#u-auto"),ut=document.createElement("div");ut.className="seg a2ut";ut.innerHTML='<button data-u="add" class="on">Add steps</button><button data-u="insp">Inspector</button>';ua.insertBefore(ut,ua.firstChild);ua.appendChild($("#pal"));ua.dataset.ut="add";
const setUT=w=>{ua.dataset.ut=w;$$("#u-auto .a2ut button").forEach(b=>b.classList.toggle("on",b.dataset.u===w))};ut.onclick=e=>{const b=e.target.closest("[data-u]");if(b)setUT(b.dataset.u)};
// ---------- state
const W=350,H=116,GX=44,GY=66;let CATF="All",view={z:1,x:0,y:0},TAB="design";FL.notes=FL.notes||[];
const hist={s:[],i:-1};
const getS=()=>JSON.stringify({n:FL.nodes.map(({state,out,inp,_w,_ks,...r})=>r),e:FL.edges,no:FL.notes||[],u:FL.uid,s:FL.sel});
const setS=t=>{const o=JSON.parse(t);FL.nodes=o.n;FL.edges=o.e;FL.notes=o.no;FL.uid=o.u;FL.sel=o.s;draw();drawInsp()};
function snap(){const t=getS();if(hist.s[hist.i]===t)return;hist.s=hist.s.slice(0,hist.i+1);hist.s.push(t);if(hist.s.length>60)hist.s.shift();hist.i=hist.s.length-1}
const undo=()=>{if(hist.i>0){hist.i--;setS(hist.s[hist.i])}},redo=()=>{if(hist.i<hist.s.length-1){hist.i++;setS(hist.s[hist.i])}};
// ---------- layout
function layout(){const root=FL.nodes.find(n=>n.k==="trigger")||FL.nodes[0];if(!root)return;const kids=id=>FL.edges.filter(e=>e.a===id).sort((p,q)=>(p.l==="yes"?0:p.l==="no"?2:1)-(q.l==="yes"?0:q.l==="no"?2:1)).map(e=>nodeById(e.b)).filter(Boolean);const seen=new Set;
 const meas=n=>{if(seen.has(n.id))return n._w=W;seen.add(n.id);const ks=kids(n.id);let w=0;ks.forEach(k=>w+=meas(k));w+=Math.max(0,ks.length-1)*GX;n._ks=ks;return n._w=Math.max(W,w)};meas(root);
 const placed=new Set,place=(n,x0,d)=>{if(placed.has(n.id))return;placed.add(n.id);const ln=x0+(n._w-W)/2-(root._w-W)/2;n.x=d*420-ln*.5;n.y=d*160+ln*.7;let cx=x0;(n._ks||[]).forEach(k=>{place(k,cx,d+1);cx+=k._w+GX})};place(root,0,0);
 let ox=0,oy=Math.max(0,...FL.nodes.filter(n=>placed.has(n.id)).map(n=>n.y))+160;FL.nodes.filter(n=>!placed.has(n.id)).forEach(n=>{n.x=ox;n.y=oy;oy+=H+30})}
// ---------- draw
const esc2=s=>esc(s);
function draw(){layout();const cin=$("#cin");cin.querySelectorAll(".nd,.plus,.elab,.note,.lane").forEach(n=>n.remove());
 FL.nodes.forEach(n=>{const K=KIND[n.k]||{t:n.k,g:"Utilities",ic:"?"},d=document.createElement("div");d.className="nd "+(n.k==="trigger"?"t ":"")+(FL.sel===n.id?"sel ":"")+(n.state||"")+(DESTR.has(n.k)?" dz":"");d.dataset.id=n.id;d.style.cssText=`left:${n.x}px;top:${n.y}px;width:${W}px;height:${H}px;--g:${GC[K.g]||"#ccc"}`;
  const txt=expl(n)||"";d.innerHTML=`<i class="ic">${K.ic}</i><div class="tx"><small>${esc(K.g)}</small><b>${esc(K.t)}</b><p>${esc(txt.slice(0,80))}${txt.length>80?"…":""}</p></div><span class="ring"></span>`;cin.appendChild(d)});
 const mid=(a,b)=>[(a.x+W+b.x)/2,(a.y+b.y)/2+H/2];let paths="";
 FL.edges.forEach(e=>{const a=nodeById(e.a),b=nodeById(e.b);if(!a||!b)return;const x1=a.x+W,y1=a.y+H/2,x2=b.x,y2=b.y+H/2,dy=Math.max(40,Math.abs(x2-x1)/2),on=a.state==="ok"&&(b.state==="ok"||b.state==="run");paths+=`<path d="M${x1},${y1} C${x1+dy},${y1} ${x2-dy},${y2} ${x2},${y2}" fill="none" stroke="${on?"#ffd166":"rgba(226,220,244,.45)"}" stroke-width="${on?2.6:1.6}"/>`;const [mx,my]=mid(a,b);
  const p=document.createElement("button");p.className="plus";p.dataset.a=e.a;p.dataset.b=e.b;p.style.cssText=`left:${mx}px;top:${my}px`;p.textContent="+";p.title="Insert a step here";cin.appendChild(p);
  const lab=e.l||(a.k==="parallel"?"lane":"");if(lab){const l=document.createElement("span");l.className="elab "+(e.l||"");l.style.cssText=`left:${x2-26}px;top:${y2-22}px`;l.textContent=lab;cin.appendChild(l)}});
 FL.nodes.filter(n=>!FL.edges.some(e=>e.a===n.id)&&n.k!=="end").forEach(n=>{const p=document.createElement("button");p.className="plus leaf";p.dataset.leaf=n.id;p.style.cssText=`left:${n.x+W+36}px;top:${n.y+H/2}px`;p.textContent="+";p.title="Add the next step";cin.appendChild(p);paths+=`<path d="M${n.x+W},${n.y+H/2} L${n.x+W+36},${n.y+H/2}" stroke="rgba(226,220,244,.3)" stroke-width="1.4" stroke-dasharray="3 4"/>`});
 $("#edges").innerHTML=paths;(FL.notes||[]).forEach(nt=>{const d=document.createElement("div");d.className="note";d.dataset.nid=nt.id;d.style.cssText=`left:${nt.x}px;top:${nt.y}px;width:${nt.w||230}px`;d.innerHTML=`<div class="nh"><span>Note</span><button data-nx="${nt.id}">×</button></div><div class="nb" contenteditable="true" spellcheck="false">${esc(nt.t||"")}</div>`;cin.appendChild(d)});
 applyView()}
drawFlow=draw;drawEdges=()=>{};
function applyView(){$("#cin").style.transform=`translate(${view.x}px,${view.y}px) scale(${view.z})`;$("#cin").style.setProperty("--iz",(1/view.z).toFixed(3));$("#cin").classList.toggle("lod",view.z<.8);$("#zlab").textContent=Math.round(view.z*100)+"%"}
function fit(){layout();const c=$("#cvs").getBoundingClientRect();if(!FL.nodes.length||!c.width)return;const xs=FL.nodes.map(n=>n.x).concat((FL.notes||[]).map(q=>q.x)),ys=FL.nodes.map(n=>n.y),minx=Math.min(...xs),maxx=Math.max(...FL.nodes.map(n=>n.x))+W,miny=Math.min(...ys),maxy=Math.max(...ys)+H+80,pad=40;const z=Math.min(1.1,(c.width-pad*2)/(maxx-minx),(c.height-pad*2-50)/(maxy-miny));view.z=Math.max(.3,z);const cw=(maxx-minx)*view.z,ch=(maxy-miny)*view.z;view.x=cw<=c.width-pad*2?(c.width-cw)/2-minx*view.z:pad-minx*view.z;view.y=ch<=c.height-pad*2-50?(c.height-ch)/2-miny*view.z:pad-miny*view.z;applyView()}
// ---------- library
function drawLib(){const q=($("#psearch").value||"").toLowerCase();$("#pchips").innerHTML=["All",...LIB.map(g=>g[0])].map(c=>`<button data-cat="${c}" class="${CATF===c?"on":""}">${c}</button>`).join("");
 $("#plist").innerHTML=LIB.filter(g=>CATF==="All"||g[0]===CATF).map(([g,ks])=>{const f=ks.filter(k=>!q||((KIND[k].t+KIND[k].d).toLowerCase().includes(q)));return f.length?`<h5>${g}</h5><div class="grid2">`+f.map(k=>`<button data-add="${k}" style="--g:${GC[KIND[k].g]||"#9a6cf0"}"><i>${KIND[k].ic}</i><span>${esc(KIND[k].t)}</span><small>${esc(KIND[k].d)}</small></button>`).join("")+"</div>":""}).join("")||'<p class="empty2">No step matches.</p>'}
drawPal=drawLib;
// ---------- mutations
function addNode(k,where){if(k==="trigger"&&FL.nodes.some(n=>n.k==="trigger"))return toast("One trigger per automation");
 if(HS[k]){let at=where;HS[k].kinds.forEach(kk=>{at=addNode(kk,at)||at});return at}
 const n=mk(k,0,0);const lab=a=>{const used=FL.edges.filter(e=>e.a===a.id).map(e=>e.l);return a.k==="cond"?(used.includes("yes")?"no":"yes"):""};
 if(where&&where.edge){const{a,b}=where.edge,e=FL.edges.find(q=>q.a===a&&q.b===b);if(e){const l=e.l;e.b=n.id;connect(n,nodeById(b))}else connect(nodeById(a),n)}
 else{const tgt=where&&where.leaf?nodeById(where.leaf):(nodeById(FL.sel)||FL.nodes[FL.nodes.length-2]);if(tgt&&tgt.id!==n.id&&tgt.k!=="end")connect(tgt,n,lab(tgt))}
 FL.sel=n.id;return n}
window.__addNode=addNode;window.__snap=()=>snap();
function after(){draw();drawInsp();snap()}
const pick=$("#pick");let pickT=null;
function openPick(t,x,y){pickT=t;pick.hidden=false;pick.style.left=Math.min(x,$("#cvs").clientWidth-300)+"px";pick.style.top=Math.max(8,Math.min(y,$("#cvs").clientHeight-360))+"px";pick.innerHTML=`<input id="pks" placeholder="Search for a step" spellcheck="false"><div id="pkl"></div>`;const fill=q=>{$("#pkl").innerHTML=LIB.map(([g,ks])=>{const f=ks.filter(k=>k!=="trigger"&&(!q||(KIND[k].t+KIND[k].d).toLowerCase().includes(q)));return f.length?`<h5>${g}</h5>`+f.map(k=>`<button data-pk="${k}"><i style="--g:${GC[KIND[k].g]||"#9a6cf0"}">${KIND[k].ic}</i>${esc(KIND[k].t)}</button>`).join(""):""}).join("")};fill("");$("#pks").oninput=e=>fill(e.target.value.toLowerCase());$("#pks").focus()}
pick.addEventListener("click",e=>{e.stopPropagation();const b=e.target.closest("[data-pk]");if(!b)return;addNode(b.dataset.pk,pickT);pick.hidden=true;after()});
addEventListener("click",e=>{if(!e.target.closest("#pick,.plus"))pick.hidden=true});
$("#pal").addEventListener("input",e=>{if(e.target.id==="psearch")drawLib()});
$("#pal").addEventListener("click",e=>{const c=e.target.closest("[data-cat]");if(c){CATF=c.dataset.cat;drawLib();return}const b=e.target.closest("[data-add]");if(!b)return;const n=addNode(b.dataset.add);if(n||HS[b.dataset.add])after()});
// canvas interactions
const cvs=$("#cvs");let pan=null,dragN=null;
cvs.addEventListener("pointerdown",e=>{if(e.target.closest("#a2tb,#pick,.plus"))return;const nb=e.target.closest(".note .nh");if(nb){const nt=FL.notes.find(q=>q.id===nb.parentElement.dataset.nid);dragN={nt,ox:e.clientX/view.z-nt.x,oy:e.clientY/view.z-nt.y,el:nb.parentElement};cvs.setPointerCapture(e.pointerId);return}
 if(e.target.closest(".note"))return;const d=e.target.closest(".nd");if(d){setUT("insp");FL.sel=d.dataset.id;$$("#cin .nd").forEach(x=>x.classList.toggle("sel",x===d));drawInsp();return}
 pan={x:e.clientX-view.x,y:e.clientY-view.y};cvs.setPointerCapture(e.pointerId);cvs.classList.add("pan")});
cvs.addEventListener("pointermove",e=>{if(dragN){dragN.nt.x=e.clientX/view.z-dragN.ox;dragN.nt.y=e.clientY/view.z-dragN.oy;dragN.el.style.left=dragN.nt.x+"px";dragN.el.style.top=dragN.nt.y+"px";return}if(pan){view.x=e.clientX-pan.x;view.y=e.clientY-pan.y;applyView()}});
cvs.addEventListener("pointerup",()=>{if(dragN)snap();dragN=null;pan=null;cvs.classList.remove("pan")});
cvs.addEventListener("wheel",e=>{e.preventDefault();const r=cvs.getBoundingClientRect(),mx=e.clientX-r.left,my=e.clientY-r.top,nz=Math.max(.3,Math.min(2,view.z*(e.deltaY<0?1.1:.9)));view.x=mx-(mx-view.x)*nz/view.z;view.y=my-(my-view.y)*nz/view.z;view.z=nz;applyView()},{passive:false});
$("#cin").addEventListener("click",e=>{const p=e.target.closest(".plus");if(p){e.stopPropagation();const r=cvs.getBoundingClientRect(),b=p.getBoundingClientRect();openPick(p.dataset.leaf?{leaf:p.dataset.leaf}:{edge:{a:p.dataset.a,b:p.dataset.b}},b.left-r.left+24,b.top-r.top-20);return}const x=e.target.closest("[data-nx]");if(x){FL.notes=FL.notes.filter(q=>q.id!==x.dataset.nx);draw();snap()}});
$("#cin").addEventListener("focusout",e=>{const nb=e.target.closest(".nb");if(nb){const nt=FL.notes.find(q=>q.id===nb.parentElement.dataset.nid);if(nt&&nt.t!==nb.innerText){nt.t=nb.innerText;snap()}}});
$("#a2tb").addEventListener("click",e=>{const b=e.target.closest("[data-a]");if(!b)return;const a=b.dataset.a;if(a==="zi"){view.z=Math.min(2,view.z*1.2);applyView()}if(a==="zo"){view.z=Math.max(.3,view.z/1.2);applyView()}if(a==="fit")fit();if(a==="undo")undo();if(a==="redo")redo();if(a==="tidy"){fit();toast("Tidied")}
 if(a==="note"){const r=cvs.getBoundingClientRect();FL.notes.push({id:"t"+Date.now(),x:(r.width*.78-view.x)/view.z,y:(80-view.y)/view.z,w:230,t:"Why this step exists, who owns it, what to check."});draw();snap()}});
addEventListener("keydown",e=>{if(rk()!=="auto"||/INPUT|TEXTAREA|SELECT/.test(e.target.tagName)||e.target.isContentEditable)return;if((e.ctrlKey||e.metaKey)&&e.key==="z"){e.preventDefault();undo()}if((e.ctrlKey||e.metaKey)&&(e.key==="y"||(e.shiftKey&&e.key==="Z"))){e.preventDefault();redo()}
 if((e.key==="Delete"||e.key==="Backspace")&&FL.sel){const n=nodeById(FL.sel);if(!n||n.k==="trigger")return;e.preventDefault();const ins=FL.edges.filter(q=>q.b===n.id),outs=FL.edges.filter(q=>q.a===n.id);FL.edges=FL.edges.filter(q=>q.a!==n.id&&q.b!==n.id);ins.forEach(i=>outs.forEach(o=>FL.edges.push({a:i.a,b:o.b,l:i.l})));FL.nodes=FL.nodes.filter(q=>q.id!==n.id);FL.sel=null;after()}});
// the old inspector handlers mutate the graph: snapshot + redraw after them
$("#insp").addEventListener("click",()=>setTimeout(()=>{draw();snap()},0));
// ---------- top bar
$("#gen").addEventListener("keydown",e=>{if(e.key==="Enter"&&e.target.value.trim()){gen(e.target.value);FL.notes=[];draw();fit();drawInsp();snap();toast("Built "+FL.nodes.length+" steps from your sentence")}});
$("#a2exp").onclick=()=>{const o={name:$("#fname").value,steps:FL.nodes.map(n=>({id:n.id,kind:n.k,config:n.cfg})),edges:FL.edges.map(e=>({from:e.a,to:e.b,label:e.l||undefined}))};const t=JSON.stringify(o,null,2);try{navigator.clipboard.writeText(t);toast("Flow copied as JSON")}catch(_){toast("Copy is blocked in this browser")}};
$("#a2seg").addEventListener("click",e=>{const b=e.target.closest("[data-v]");if(!b)return;TAB=b.dataset.v;$$("#a2seg button").forEach(x=>x.classList.toggle("on",x===b));$("#cvs").hidden=$("#pal").hidden=TAB==="runs";$("#a2runs").hidden=TAB!=="runs";if(TAB==="runs")drawRuns();else{fit()}});
// ---------- runs
const RUNS=JSON.parse(localStorage.getItem("gusgw3runs")||"[]");
function drawRuns(){$("#a2runs").innerHTML=RUNS.length?RUNS.slice().reverse().map(r=>`<div class="rn"><div class="rh2"><b>${esc(r.name)}</b><span class="pill ${r.bad?"p-crit":"p-high"}">${r.bad?"Stopped":"Succeeded"}</span><small>${esc(r.at)} · ${esc(r.case)} · ${r.steps} steps · ${r.ms} ms · dry run</small></div>${r.rows.map(x=>`<div class="rr"><span>${esc(x[0])}</span><b>${esc(x[1])}</b><em>${x[2]}</em></div>`).join("")}</div>`).join(""):'<p class="empty2" style="padding:30px">No runs yet. Press Simulate in the Designer.</p>'}
$("#bt-back").onclick=()=>{INS="review";drawInsp();toast("Review is in the right panel")};
$("#bt-pub").onclick=()=>{const gd=guard();if(gd.length){INS="review";drawInsp();toast("Fix the guardrails first");return}const v=LS.versions.length+1;LS.versions.push({v,at:new Date().toTimeString().slice(0,5),n:FL.nodes.length});save();$("#fstate").textContent="In orbit v"+v;$("#fstate").className="pill p-high";INS="review";drawInsp();toast("Launched v"+v+". Dry run only: no integrations connected.")};
$("#fname").oninput=()=>{$("#fstate").textContent="Pre-launch";$("#fstate").className="pill p-med"};
$("#bt-run").onclick=async()=>{if(RUNNING)return;const tr=FL.nodes.find(n=>n.k==="trigger");if(!tr)return toast("Add a trigger first");RUNNING=true;FL.nodes.forEach(n=>{n.state="";n.out="";n.inp=""});$("#runlog").innerHTML="";draw();$("#a2seg").querySelector('[data-v="design"]').click();
 const x=ctxFor(+$("#tcase").value),T=performance.now(),rows=[];let steps=0,denied=false;const q=[tr],seen=new Set;
 const lg=(t,title,text,ms)=>{const r=logRow(t,title,text,ms);return r};
 while(q.length&&!denied){const cur=q.shift();if(seen.has(cur.id))continue;seen.add(cur.id);cur.state="run";cur.inp=JSON.stringify(x);draw();await sleep(520);const t0=performance.now();const r=await exec1(cur,x);const K=KIND[cur.k];
  if(r.approve){const row=logRow(new Date().toTimeString().slice(0,8),K.t,r.text+` <span class="apr"><button class="btn sm pri" data-ap="1">Approve</button><button class="btn sm" data-ap="0">Deny</button></span>`,"…");const ok=await new Promise(res=>{row.querySelector(".apr").onclick=e=>{const b=e.target.closest("[data-ap]");if(b)res(b.dataset.ap==="1")}});row.children[2].innerHTML=ok?"Approved by you (simulated approver).":"Denied. Run stopped.";row.children[3].textContent=Math.round(performance.now()-t0)+"ms";rows.push([K.t,K.t,row.children[2].innerHTML]);cur.out=row.children[2].textContent;if(!ok){cur.state="stop";denied=true;draw();break}}
  else{logRow(new Date().toTimeString().slice(0,8),K.t,r.text,Math.round(performance.now()-t0)+" ms");rows.push([K.t,K.t,r.text]);cur.out=r.text.replace(/<[^>]+>/g,"")}
  cur.state="ok";steps++;draw();const outs=FL.edges.filter(e=>e.a===cur.id);(r.branch?outs.filter(e=>e.l===r.branch):outs).forEach(e=>{const nx=nodeById(e.b);if(nx)q.push(nx)})}
 FL.nodes.forEach(n=>{if(!n.state)n.state="skip"});draw();const ms=Math.round(performance.now()-T);logRow("DONE","Summary",denied?"Stopped by approver. 0 changes.":`${steps} steps in ${ms} ms. <b>0 real changes</b>: this is a dry run, nothing left this page.`,"");
 RUNS.push({name:$("#fname").value,at:new Date().toTimeString().slice(0,8),case:CASES[+$("#tcase").value].id,steps,ms,bad:denied,rows:rows.map(r=>[r[0],r[1],r[2]])});if(RUNS.length>20)RUNS.shift();localStorage.setItem("gusgw3runs",JSON.stringify(RUNS));drawInsp();RUNNING=false;setTimeout(()=>{FL.nodes.forEach(n=>n.state="");draw()},6000)};
// ---------- entry
renderAuto=function(){if(!renderAuto.init){renderAuto.init=1;$("#tcase").innerHTML=CASES.map((c,i)=>`<option value="${i}">${c.id} · ${c.title}</option>`).join("");gen("When a key-only user logs in by password, check where from, ask me, then disable the account, block the IP and tell #soc");FL.notes=[{id:"t1",x:-330,y:20,w:240,t:"Why: password logins on key-only accounts are always suspicious. Reviewed by SOC lead."}];drawLib();draw();snap();requestAnimationFrame(()=>requestAnimationFrame(fit))}
 if(S.tc!=null){$("#tcase").value=S.tc;S.tc=null}draw();drawInsp();if(!renderAuto.fit){renderAuto.fit=1;requestAnimationFrame(fit)}};
addEventListener("resize",()=>{if(rk()==="auto"&&TAB==="design")fit()});
try{let lw=0;new ResizeObserver(()=>{const w=cvs.clientWidth;if(w&&Math.abs(w-lw)>4&&TAB==="design"){lw=w;fit()}}).observe(cvs)}catch(_){}
if(rk()==="auto")renderAuto();
})();
