// ================= Case workspace in the right column (Torq-style: details, assign, notes, observables, events, runbook) =================
(function(){
const KEY="gusgw3c",ST=()=>JSON.parse(localStorage.getItem(KEY)||"{}"),save=s=>localStorage.setItem(KEY,JSON.stringify(s));
const SEV={crit:"Critical",high:"High",med:"Medium",low:"Low"},STAT=["Open","In progress","Resolved"];
const RB=["Check all open cases for the same user or address","Enrich the source IP (GeoIP and threat intel)","Confirm the user normally signs in with a key","Block the confirmed malicious IP","Ask the user if they were aware","Close it as a false positive, or escalate and tag it"];
const pred=[e=>e.ip===MOS||(e.user==="bob.johnson"&&e.result==="Accepted"),e=>e.ip===CN,e=>e.user==="frank.smith"];
const now=()=>new Date().toISOString().slice(11,16)+"Z";
let tab="overview",moved=false;
const U=$("#u-case");U.innerHTML=`<div id="cw"><div id="cwh"></div><div class="cwt" id="cwt"></div><div id="cwb"></div></div><div class="panel br" id="casemeta" style="display:none"><i></i><b></b></div>`;
$("#casemeta").style.display="none";
function cs(){const s=ST(),id=CASES[S.c].id;s[id]=s[id]||{owner:"",status:"Open",sev:CASES[S.c].sev,notes:[],log:[{t:"Case opened",w:"System",at:"11:37Z"}],rb:[],tags:S.c===0?["identity","ssh","moscow"]:S.c===1?["noise","ssh"]:["ssh","moscow"],att:[]};save(s);return[s,s[id]]}
const upd=f=>{const[s,c]=cs();f(c);save(s);draw()};
const lg=(c,t)=>c.log.unshift({t,w:"admin",at:now()});
function head(){const c=CASES[S.c],[, d]=cs();$("#cwh").innerHTML=`<div class="ct">${esc(c.id)} · ${esc(c.title)}</div><div class="cm">Opened Apr 2, 2026 11:37Z · Edited today ${now()}</div>
 <div class="cr"><label>Severity<select id="cwsev">${Object.entries(SEV).map(([k,v])=>`<option value="${k}" ${d.sev===k?"selected":""}>${v}</option>`).join("")}</select></label><label>Status<select id="cwst">${STAT.map(x=>`<option ${d.status===x?"selected":""}>${x}</option>`).join("")}</select></label></div>
 <div class="cr"><div class="own"><span>Assigned to</span><b>${d.owner?esc(d.owner):"Unassigned"}</b></div><button class="btn sm ${d.owner?"":"pri"}" id="cwme">${d.owner?"Unassign":"Assign to me"}</button><button class="btn sm" id="cwesc">Escalate</button><button class="btn sm" id="cwres">Resolve</button></div>
 <div class="tg2">${d.tags.map(t=>`<span class="tag">${esc(t)}<i data-rt="${esc(t)}">×</i></span>`).join("")}<input id="cwtag" placeholder="+ tag"></div>`;
 $("#cwsev").onchange=e=>upd(c=>{c.sev=e.target.value;lg(c,"Severity set to "+SEV[c.sev])});$("#cwst").onchange=e=>upd(c=>{c.status=e.target.value;lg(c,"Status set to "+c.status)});
 $("#cwme").onclick=()=>upd(c=>{if(c.owner){c.owner="";lg(c,"Unassigned")}else{c.owner="admin (you)";if(c.status==="Open")c.status="In progress";lg(c,"Assigned to admin")}});
 $("#cwesc").onclick=()=>upd(c=>{c.sev="crit";if(!c.tags.includes("escalated"))c.tags.push("escalated");lg(c,"Escalated");toast("Escalated. Tagged and set to Critical.")});
 $("#cwres").onclick=()=>upd(c=>{c.status="Resolved";lg(c,"Resolved");toast("Case resolved")});
 $("#cwtag").onkeydown=e=>{if(e.key==="Enter"&&e.target.value.trim()){const v=e.target.value.trim();upd(c=>{c.tags.push(v);lg(c,"Tag added: "+v)})}};
 $("#cwh").querySelectorAll("[data-rt]").forEach(b=>b.onclick=()=>upd(c=>{c.tags=c.tags.filter(x=>x!==b.dataset.rt)}))}
function tabs(){const[, d]=cs(),T=[["overview","Overview"],["obs","Observables"],["notes","Notes ("+d.notes.length+")"],["events","Events ("+d.log.length+")"],["rb","Runbook"],["linked","Linked"]];$("#cwt").innerHTML=T.map(t=>`<button data-t="${t[0]}" class="${tab===t[0]?"on":""}">${t[1]}</button>`).join("");$("#cwt").onclick=e=>{const b=e.target.closest("[data-t]");if(b){tab=b.dataset.t;draw()}}}
function body(){const c=CASES[S.c],[, d]=cs(),B=$("#cwb");let H=$("#cwhold");if(!H){H=document.createElement("div");H.id="cwhold";H.hidden=true;document.body.appendChild(H)}[$("#cwsteps"),$("#card3")].forEach(x=>x&&H.appendChild(x));
 if(tab==="overview"){B.innerHTML=`<p class="sum">${esc(c.p)}</p><div id="cwpath"></div>`;const p=$("#cwpath");p.appendChild($("#cwsteps"));p.appendChild($("#card3"));return}
 if(tab==="obs"){const ev=EV.filter(pred[S.c]||(()=>true)),ips={},us={};ev.forEach(e=>{ips[e.ip]=ips[e.ip]||{n:0,c:e.country};ips[e.ip].n++;us[e.user]=(us[e.user]||0)+1});
  B.innerHTML=`<h5>IP addresses</h5>${Object.entries(ips).sort((a,b)=>b[1].n-a[1].n).map(([ip,v])=>`<div class="ob" data-ip="${ip}"><b>${ip}</b><span>${esc(v.c)} · ${v.n} events</span><i>Search</i></div>`).join("")}<h5>Accounts</h5>${Object.entries(us).sort((a,b)=>b[1]-a[1]).map(([u,n])=>`<div class="ob" data-u="${esc(u)}"><b>${esc(u)}</b><span>${n} events</span><i>Search</i></div>`).join("")}`;
  B.onclick=e=>{const o=e.target.closest(".ob");if(!o)return;const v=o.dataset.ip||o.dataset.u,q=$("#lpe");if(q){q.value=q.value.replace(/grep "[^"]*"/,'grep "'+v+'"');$("#lpr").click()}};return}
 if(tab==="notes"){B.onclick=null;B.innerHTML=`<textarea id="cwn" rows="3" placeholder="Add a note. What did you find, what did you do?"></textarea><button class="btn pri sm" id="cwna">Add note</button><div class="notes">${d.notes.map(n=>`<div class="nt"><small>${esc(n.w)} · ${esc(n.at)}</small>${esc(n.t)}</div>`).join("")||'<div class="empty2">No notes yet.</div>'}</div>`;
  $("#cwna").onclick=()=>{const v=$("#cwn").value.trim();if(v)upd(c=>{c.notes.unshift({t:v,w:"admin",at:now()});lg(c,"Note added")})};return}
 if(tab==="events"){B.onclick=null;B.innerHTML=d.log.map(l=>`<div class="ev2"><i></i><div><b>${esc(l.t)}</b><small>${esc(l.w)} · ${esc(l.at)}</small></div></div>`).join("");return}
 if(tab==="rb"){B.innerHTML=`<p class="sum">Steps to work this case. Tick them off as you go.</p>${RB.map((r,i)=>`<label class="rbi"><input type="checkbox" data-i="${i}" ${d.rb.includes(i)?"checked":""}><span>${esc(r)}</span></label>`).join("")}<button class="btn pri sm" data-go="auto" style="margin-top:12px">Automate this in Alerts</button>`;
  B.onclick=e=>{const k=e.target.closest("[data-i]");if(k){const i=+k.dataset.i;upd(c=>{c.rb=k.checked?[...new Set([...c.rb,i])]:c.rb.filter(x=>x!==i);lg(c,(k.checked?"Done: ":"Reopened: ")+RB[i])})}const g=e.target.closest("[data-go]");if(g)location.hash="#/"+g.dataset.go};return}
 if(tab==="linked"){B.onclick=e=>{const l=e.target.closest("[data-c]");if(l){S.c=+l.dataset.c;draw()}};B.innerHTML=CASES.map((x,i)=>i===S.c?"":`<div class="ob" data-c="${i}"><b>${esc(x.id)}</b><span>${esc(x.title)}</span><i>Open</i></div>`).join("")+`<p class="sum" style="margin-top:12px">C-0001 and C-0003 share the same Moscow address, 37.204.31.33.</p>`}}
function draw(){head();tabs();body()}
// move the old left-hand path + card into the workspace
const steps=$("#steps4").parentElement;steps.id="cwsteps";steps.removeAttribute("style");steps.classList.remove("abs");
draw();let last=-1;setInterval(()=>{if(S.c!==last){last=S.c;draw()}document.body.classList.toggle("oncase",rk()==="case")},400);addEventListener("hashchange",()=>document.body.classList.toggle("oncase",rk()==="case"));
})();
