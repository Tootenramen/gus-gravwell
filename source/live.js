// ================= LIVE MODE: talks to the real Gravwell instance through the local proxy =================
const GW={live:false,tok:localStorage.getItem("gwtok")||"",win:["2026-04-01T00:00:00Z","2026-04-03T00:00:00Z"]};
const gwApi=(p,o={})=>fetch(p,{...o,headers:{...(o.headers||{}),Authorization:"Bearer "+GW.tok}});
function liveBadge(on,txt){let b=$("#livebadge");if(!b){b=document.createElement("div");b.id="livebadge";document.body.appendChild(b)}b.className=on?"on":"";b.textContent=txt;b.style.display=txt?"":"none"}
function loginUI(msg){let o=$("#gwlogin");if(!o){o=document.createElement("div");o.id="gwlogin";o.innerHTML=`<form><h3>Connect to your Gravwell</h3><p>Sign in to <b id="gwhost"></b>. Your password goes straight to your own instance through this page's local proxy and is never stored. Only the session token stays in this browser.</p><input id="gwu" placeholder="Username" autocomplete="username"><input id="gwp" type="password" placeholder="Password" autocomplete="current-password"><div class="err" id="gwe"></div><button class="btn pri" type="submit">Connect</button><button type="button" class="btn" id="gwskip">Use the demo snapshot</button></form>`;document.body.appendChild(o);$("#gwhost").textContent=location.host;$("#gwskip").onclick=()=>o.remove();
 o.querySelector("form").onsubmit=async e=>{e.preventDefault();$("#gwe").textContent="";try{const r=await fetch("/api/login",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({User:$("#gwu").value,Pass:$("#gwp").value})});const j=await r.json();if(!r.ok||!j.JWT)throw new Error(j.Reason||j.Error||"Sign in failed");GW.tok=j.JWT;localStorage.setItem("gwtok",j.JWT);o.remove();goLive()}catch(x){$("#gwe").textContent=x.message}}}
 if(msg)$("#gwe").textContent=msg}
// --- real search over the websocket
function gwSearch(q,start,end){return new Promise((res,rej)=>{const ws=new WebSocket((location.protocol==="https:"?"wss://":"ws://")+location.host+"/api/ws/search",[GW.tok]);let sid=null,sent=false,fin=false;
 const grab=async()=>{let prev=-1,last=null,err=null;for(let i=0;i<24;i++){await new Promise(r=>setTimeout(r,i?700:900));try{const r=await gwApi("/api/searchctrl/"+sid+"/download/json"),t=await r.text();if(!r.ok){err=(JSON.parse(t).Error)||t;continue}const j=JSON.parse(t);last=j;const n=(j.Rows||[]).length;if(n===prev)break;prev=n}catch(e){err=e.message}}try{ws.close()}catch(_){}last?res({...last,sid}):rej(new Error(err||"No result returned"))};
 ws.onerror=()=>rej(new Error("Could not reach the search socket"));
 ws.onopen=()=>ws.send(JSON.stringify({Subs:["PONG","parse","search","attach"]}));
 ws.onmessage=e=>{let j;try{j=JSON.parse(e.data)}catch(_){return}if(j.Resp==="ACK"&&!sent){sent=true;ws.send(JSON.stringify({type:"search",data:{SearchString:q,SearchStart:start,SearchEnd:end,Background:false,Preview:false}}));return}
  if(j.type==="search"&&j.data){if(j.data.SearchID&&!fin){fin=true;sid=j.data.SearchID;grab()}else if(j.data.Error&&!sid)rej(new Error(j.data.Error))}}})}
const _exec0=exec;
exec=async function(){if(!GW.live)return _exec0();const q=$("#q").value.trim(),el=$("#res");if(!q){el.innerHTML="";return}
 el.innerHTML='<div class="mono" style="color:var(--acid)">Running on your Gravwell…</div>';const t0=performance.now();
 try{const r=await gwSearch(q,GW.win[0],GW.win[1]);const cols=r.Columns||[],rows=r.Rows||[];
  el.innerHTML=`<div class="mono" style="color:var(--paper3);margin-bottom:12px">${rows.length} row${rows.length==1?"":"s"} · live from ${esc(location.host)} · ${((performance.now()-t0)/1000).toFixed(1)} s · ${esc(GW.win[0].slice(0,10))} to ${esc(GW.win[1].slice(0,10))}</div>`+(rows.length?`<div class="scroll"><table class="tbl"><thead><tr>${cols.map(c=>`<th>${esc(c)}</th>`).join("")}</tr></thead><tbody>${rows.slice(0,500).map(x=>`<tr>${x.map(c=>`<td>${esc(c??"")}</td>`).join("")}</tr>`).join("")}</tbody></table></div>`:`<div class="err"><b>No rows.</b><p>Gravwell ran it and found nothing in this time range.</p></div>`)}
 catch(e){el.innerHTML=`<div class="err"><b>${esc(e.message)}</b><p>This message is straight from Gravwell.</p></div>`}};
// --- real data into the pages
async function pull(p,f){try{const r=await gwApi(p);if(!r.ok)return null;return f(await r.json())}catch(_){return null}}
async function refreshReal(){
 const lib=await pull("/api/library?admin=true",a=>a.map(x=>({n:x.Name||x.name,d:x.Description||"",q:x.Query||""})));if(lib&&lib.length)REAL.library=lib;
 const tg=await pull("/api/tags",a=>Array.isArray(a)?a:Object.keys(a));if(tg&&tg.length)REAL.tags=tg;
 const ss=await pull("/api/scheduledsearches?admin=true",a=>a.map(x=>({n:x.Name,d:x.Description||"",s:x.Schedule||"",q:x.SearchString||""})));if(ss)REAL.scheduled=ss;
 const db=await pull("/api/dashboards?admin=true",a=>a.map(x=>({n:x.Name,d:x.Description||""})));if(db)REAL.dashboards=db;
 const ks=await pull("/api/kits",a=>a.map(x=>x.Name||x.ID||"kit"));if(ks)REAL.kits=ks;
 const us=await pull("/api/users",a=>a.map(x=>x.User||x.Name));if(us)REAL.users=us;
 const wi=await pull("/api/info/whoami",a=>a);if(wi&&wi.User)GW.user=wi.User;
 const vs=await pull("/api/version",a=>a);if(vs&&(vs.BuildID||vs.Version))REAL.version=vs.Version||REAL.version;
 COUNT["p/library"]=REAL.library.length;COUNT["p/tags"]=REAL.tags.length;COUNT["p/kits"]=REAL.kits.length;}
async function goLive(){GW.live=true;liveBadge(true,"LIVE · "+location.host);await refreshReal();onRoute();setUtil(rk());if(rk().startsWith("p/"))showPage(rk().slice(2));toast("Connected to your Gravwell")}
(async()=>{if(location.protocol==="file:")return;try{const p=await fetch("/__gw");if(!p.ok)return}catch(_){return}
 if(GW.tok){const r=await gwApi("/api/info/whoami");if(r.ok)return goLive();GW.tok="";localStorage.removeItem("gwtok")}
 setTimeout(()=>loginUI(),400)})();
