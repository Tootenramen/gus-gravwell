// ================= Case log panel: the alert's real log lines + a query editor =================
(function(){
const host=$("#v-case"),p=document.createElement("div");p.id="lp";p.innerHTML=`<div class="lph"><b>Logs for this case</b><span id="lpn" class="mono"></span></div><div class="lpq"><textarea id="lpe" rows="2" spellcheck="false" aria-label="Query editor"></textarea><button class="btn pri" id="lpr">Run</button></div><div class="lpt" id="lpt"></div>`;host.appendChild(p);
const QR='regex "(?P<result>Failed|Accepted) (?P<method>\\S+) for (invalid user )?(?P<user>\\S+) from (?P<ip>\\S+)" | table TIMESTAMP result method user ip';
const DQ=[`tag=linux-auth grep "${MOS}" | ${QR}`,`tag=linux-auth grep "${CN}" | ${QR}`,`tag=linux-auth grep "frank.smith" | ${QR}`];
const pred=[e=>e.ip===MOS||(e.user==="bob.johnson"&&e.result==="Accepted"),e=>e.ip===CN,e=>e.user==="frank.smith"];
const tbl=(cols,rows)=>`<table class="tbl"><thead><tr>${cols.map(c=>`<th>${esc(c)}</th>`).join("")}</tr></thead><tbody>${rows.map(r=>{const hl=/password/.test(r.join(" "))&&/Accepted/.test(r.join(" "));return`<tr class="${hl?"hl":""}">${r.map(c=>`<td>${esc(c??"")}</td>`).join("")}</tr>`}).join("")}</tbody></table>`;
let cur=-1;
function showLocal(){const c=S.c,ev=EV.filter(pred[c]||(()=>true)).slice().reverse();$("#lpn").textContent=ev.length+" lines · newest first · from the alert's search";$("#lpt").innerHTML=tbl(["TIMESTAMP","result","method","user","ip"],ev.map(e=>[e.TIMESTAMP.replace("T"," ").replace("Z",""),e.result,e.method,e.user,e.ip]))}
function load(){cur=S.c;$("#lpe").value=DQ[S.c]||DQ[0];showLocal()}
async function runQ(){const q=$("#lpe").value.trim();if(!q)return;const b=$("#lpr"),t0=performance.now();b.disabled=true;b.textContent="Running…";$("#lpt").style.opacity=.35;$("#lpn").textContent="Running…";try{let cols,rows;if(GW.live){const x=await gwSearch(q,GW.win[0],GW.win[1]);cols=x.Columns||[];rows=x.Rows||[]}else{const x=run(q);cols=x.cols;rows=x.rows.map(o=>x.cols.map(c=>o[c]))}
 $("#lpn").textContent=rows.length+" rows · "+(GW.live?"live from your Gravwell":"from the demo data")+" · ran at "+new Date().toTimeString().slice(0,8)+" in "+Math.round(performance.now()-t0)+" ms";$("#lpt").innerHTML=rows.length?tbl(cols,rows.slice(0,1000)):'<div class="mono" style="padding:16px;color:var(--paper3)">No rows for that query.</div>'}
 catch(e){$("#lpn").textContent="Error";$("#lpt").innerHTML=`<div class="err" style="margin:12px"><b>${esc(e.message)}</b><p>${esc(e.fix||"")}</p></div>`}
 b.disabled=false;b.textContent="Run";$("#lpt").style.opacity=1}
$("#lpr").onclick=runQ;$("#lpe").addEventListener("keydown",e=>{if(e.key==="Enter"&&(e.ctrlKey||e.shiftKey)){e.preventDefault();runQ()}});
load();setInterval(()=>{if(S.c!==cur)load()},500);
})();
