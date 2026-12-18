// ================= real Gravwell nav, lava backdrop, launcher, pages =================
const GRP=[
 ["Search",[["Query Studio","search","#7a3fe0","Q","Ask in plain words or write a query"],["Star Charts","p/library","#7a3fe0","L","Saved searches you can reuse"],["History","p/history","#7a3fe0","H","Everything you've searched"],["Persistent Searches","p/searches","#7a3fe0","P","Searches that keep running"]]],
 ["Data",[["Tags","p/tags","#5fd9d0","T","Buckets your data lands in"],["Data Ingester","p/ingest","#5fd9d0","I","Bring a new source in"],["Extractors","p/extractors","#5fd9d0","E","Teach Gravwell to read a format"],["Macros","p/macros","#5fd9d0","M","Shortcuts for long query pieces"],["Resources","p/resources","#5fd9d0","R","Lookup tables like GeoIP"],["Files","p/files","#5fd9d0","F","Uploads used by dashboards"],["Templates","p/templates","#5fd9d0","T","Reusable search shapes"],["Secrets","p/secrets","#5fd9d0","S","Credentials flows can use"]]],
 ["Observe",[["Dashboards","cases","#ffc83d","D","See the whole incident at a glance"],["Missions","case","#ffc83d","C","The story of one incident"],["Flight Recorder","evid","#ffc83d","E","Every log line, in order"],["Playbooks","p/playbooks","#ffc83d","P","Step-by-step guides for responders"]]],
 ["Automate",[["Alerts","auto","#ee4a50","A","Searches that trigger a response"],["Flows","auto","#ee4a50","F","The response itself, drawn as steps"],["Cargo Bay","p/kits","#ee4a50","K","Ready-made bundles to install"],["Scheduled Searches","p/scheduler","#ee4a50","S","Searches on a timer"],["Scripts","p/scripts","#ee4a50","S","Code that runs on a schedule"],["Actionables","p/actionables","#ee4a50","A","Click-to-act menus on results"],["Tokens","p/tokens","#ee4a50","T","API keys for other tools"]]],
 ["Systems",[["Indexers & Wells","p/indexers","#8a7ee8","I","Where data is stored"],["Ingesters","p/ingesters","#8a7ee8","I","Who is sending data"],["Hardware","p/hardware","#8a7ee8","H","CPU, memory, load"],["Disks","p/disks","#8a7ee8","D","Space left"],["Topology","p/topology","#8a7ee8","T","How the pieces connect"]]],
 ["Learn",[["Certifications","p/certifications","#5fd9d0","C","Prove what you can do"],["Certified Analyst","p/certified-analyst","#5fd9d0","A","Level 1"],["Certified Captain","p/certified-captain","#5fd9d0","C","Level 2"],["Community","p/community","#b69cf5","C","Learn together"]]],
 ["Admin",[["Users","p/users","#9c9cb4","U","Who can sign in"],["Groups","p/groups","#9c9cb4","G","Share things with teams"],["Backup / Restore","p/backup","#9c9cb4","B","Save and recover"],["License","p/license","#9c9cb4","L","Your plan"]]]];
const COUNT={"p/library":REAL.library.length,"p/tags":REAL.tags.length,"p/resources":REAL.resources.length,"p/files":REAL.files.length,"p/kits":REAL.kits.length,"p/playbooks":REAL.playbooks.length,"p/scheduler":REAL.scheduled.length,"p/users":REAL.users.length,"cases":REAL.dashboards.length,"p/extractors":0,"p/macros":0,"p/templates":0};
const ALLITEMS=GRP.flatMap(g=>g[1].map(i=>({g:g[0],n:i[0],r:i[1],c:i[2],l:i[3],d:i[4]})));
function launchHTML(q){q=(q||"").toLowerCase();return GRP.map(g=>{const it=g[1].filter(i=>!q||(i[0]+i[4]+g[0]).toLowerCase().includes(q));return it.length?`<div class="lg"><h5>${g[0]}</h5><div class="lgrid">${it.map(i=>`<div class="li ${COUNT[i[1]]===0?"dim":""}" data-r="${i[1]}"><i style="background:${i[2]}">${i[3]}</i><div><b>${i[0]}</b><small>${i[4]}</small></div>${COUNT[i[1]]!=null?`<em>${COUNT[i[1]]}</em>`:""}</div>`).join("")}</div></div>`:""}).join("")||'<div class="lg"><p style="text-align:center;color:var(--paper3)">Nothing matches. Try a plain-words question in Query Studio.</p></div>'}
function openLaunch(){const L=$("#launch");L.classList.add("on");$("#lsb").value="";$("#lbody").innerHTML=launchHTML("");setTimeout(()=>$("#lsb").focus(),50)}
function closeLaunch(){$("#launch").classList.remove("on")}
$("#lsb").addEventListener("input",e=>{$("#lbody").innerHTML=launchHTML(e.target.value)});
$("#lsb").addEventListener("keydown",e=>{if(e.key==="Enter"){const v=$("#lsb").value.trim(),f=$(".li");if(f&&v.length<30&&!/[?]/.test(v)){f.click()}else if(v){closeLaunch();location.hash="#/search";setTimeout(()=>{$("#ask").value=v;ask(v)},120)}}});
$("#launch").addEventListener("click",e=>{const li=e.target.closest(".li");if(li){closeLaunch();location.hash="#/"+li.dataset.r;return}if(e.target.id==="launch")closeLaunch()});
addEventListener("keydown",e=>{if((e.metaKey||e.ctrlKey)&&e.key.toLowerCase()==="k"){e.preventDefault();openLaunch()}if(e.key==="Escape")closeLaunch()});
$("#rnav").insertAdjacentHTML("afterbegin",`<a href="javascript:void 0" id="menuBtn" style="background:linear-gradient(160deg,#ffffff33,#ffffff12)"><svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="1.9" stroke-linecap="round"><rect x="4" y="4" width="6" height="6" rx="1.5"/><rect x="14" y="4" width="6" height="6" rx="1.5"/><rect x="4" y="14" width="6" height="6" rx="1.5"/><rect x="14" y="14" width="6" height="6" rx="1.5"/></svg><span>All of Gravwell · ⌘K</span></a>`);
$("#menuBtn").onclick=openLaunch;
// ---- lava backdrop
function lava(t){const B=[[.2,.25,.55,"123,75,209",.55,.05,.07],[.8,.3,.5,"255,209,102",.2,.04,.06],[.55,.85,.6,"192,76,208",.35,.06,.04],[.1,.9,.4,"90,50,170",.45,.05,.05]];g.globalCompositeOperation="lighter";B.forEach(([x,y,r,c,a,sx,sy],i)=>{const X=(x+Math.sin(t*sx*2+i*2)*.12)*W,Y=(y+Math.cos(t*sy*2+i)*.1)*H,R=r*Math.max(W,H)*.6,gr=g.createRadialGradient(X,Y,0,X,Y,R);gr.addColorStop(0,`rgba(${c},${a*.55})`);gr.addColorStop(1,`rgba(${c},0)`);g.fillStyle=gr;g.fillRect(0,0,W,H)});g.globalCompositeOperation="source-over"}
// ---- generic pages
const PG={
 library:{t:"Query Library",s:"Your saved searches. Pick one and it opens ready to run.",rows:()=>REAL.library.map(x=>({n:x.n,d:x.d,q:x.q}))},
 scheduler:{t:"Scheduled Searches",s:"Searches that run on a timer and tell you when something matches. This is where your alert lives today.",rows:()=>REAL.scheduled.map(x=>({n:x.n,d:x.d+"  Runs "+x.s+".",q:x.q})),next:"Turn this into a full alert with a response flow",go:"auto"},
 tags:{t:"Tags",s:"Where your data lands. Each source gets a tag, and a search starts by naming one.",rows:()=>REAL.tags.map(x=>({n:x,d:x==="linux-auth"?"Your SSH auth.log. 424 events.":"",q:""}))},
 resources:{t:"Resources",s:"Lookup tables Gravwell uses to enrich results, like where an IP is in the world.",rows:()=>REAL.resources.map(x=>({n:x,d:""}))},
 files:{t:"Files",s:"Uploads that dashboards and playbooks can show.",rows:()=>REAL.files.map(x=>({n:x,d:""}))},
 kits:{t:"Kits",s:"Ready-made bundles of dashboards, searches and flows you install in a click.",rows:()=>REAL.kits.map(x=>({n:x,d:"Installed. Adds IP enrichment like geolocation."}))},
 playbooks:{t:"Playbooks",s:"Step-by-step guides your responders follow.",rows:()=>REAL.playbooks.map(x=>({n:x,d:"From the Network enrichment kit."}))},
 users:{t:"Users",s:"Who can sign in.",rows:()=>REAL.users.map(x=>({n:x,d:"Administrator"}))},
 license:{t:"License",s:"Your plan and what it includes.",rows:()=>[{n:"Gravwell "+REAL.version+" · "+REAL.codename,d:"Community edition. AI features enabled."}]},
 community:{t:"Community",s:"Learn together.",empty:"Nothing here yet",next:"Coming soon"},
 extractors:{t:"Extractors",s:"Teach Gravwell how to read a data format so fields appear on their own.",empty:"None yet",next:"Describe a format in plain words and Nex writes the extractor"},
 macros:{t:"Macros",s:"Name a long piece of query once and reuse it everywhere.",empty:"None yet",next:"Save your key-only-user check as a macro"},
 templates:{t:"Templates",s:"Reusable search shapes with blanks you fill in.",empty:"None yet",next:"Make one from your Moscow pivot query"},
 ingest:{t:"Data Ingester",s:"Bring a new source in.",empty:"Pick a source",next:"Start with a file follower or syslog"},
 history:{t:"History",s:"Everything you've searched, newest first.",empty:"Nothing yet",next:"Ask a question in Query Studio",go:"search"},
 searches:{t:"Persistent Searches",s:"Searches that stay running in the background.",empty:"Nothing running",next:"Keep a search alive from Query Studio",go:"search"},
 secrets:{t:"Secrets",s:"Credentials that flows can use without anyone seeing them.",empty:"None yet",next:"Add the key your response flow needs"},
 scripts:{t:"Scripts",s:"Code that runs on a schedule.",empty:"None yet",next:"Most people use Flows instead. Start there",go:"auto"},
 actionables:{t:"Actionables",s:"Right-click menus on results, like 'look this IP up'.",empty:"None yet",next:"Add 'block this IP' to every IP you see"},
 tokens:{t:"Tokens",s:"Keys for other tools to talk to Gravwell.",empty:"None yet",next:"Create one when you connect a tool"},
 indexers:{t:"Indexers & Wells",s:"Where your data is stored.",empty:"1 indexer, healthy",next:"Add a well to keep SSH logs for a year"},
 ingesters:{t:"Ingesters & Federators",s:"The collectors sending data in.",empty:"Healthy",next:"See what each one is sending"},
 hardware:{t:"Hardware",s:"CPU, memory and load.",empty:"Looks fine",next:"Nothing to do"},
 disks:{t:"Disks",s:"How much space is left.",empty:"Plenty",next:"Nothing to do"},
 topology:{t:"Topology",s:"How the pieces connect.",empty:"One node",next:"Add an indexer to see it grow"},
 groups:{t:"Groups",s:"Share dashboards and searches with a team.",empty:"None yet",next:"Make a SOC group"},
 backup:{t:"Backup / Restore",s:"Save everything and bring it back.",empty:"No backup yet",next:"Take one before you change anything"}};
function showPage(k){if(k==="certifications"||k==="certified-analyst"||k==="certified-captain")return renderCertPage(k);const p=PG[k]||{t:k,s:"",empty:"Nothing here"};cur="page";$$(".v").forEach(v=>v.classList.toggle("on",v.id==="v-page"));$$("#rnav a").forEach(a=>a.classList.remove("on"));
 const rows=p.rows?p.rows():[],real=rows.length>0;
 $("#v-page").innerHTML=`<div class="pg"><h1>${p.t}</h1><p class="sub">${p.s}</p>${real?`<div style="display:flex;align-items:baseline;margin:6px 0 18px"><span class="big">${rows.length}</span><span style="color:var(--paper2)">${p.count||"in your instance, live from the real data"}</span></div><div class="gl">${rows.map((r,i)=>`<div class="row"><div><b>${esc(r.n)}</b>${r.d?`<small>${esc(r.d)}</small>`:""}${r.q?`<code>${esc(r.q)}</code>`:""}</div>${r.q?`<button class="btn sm" data-q="${i}">Open in Query Studio</button>`:""}</div>`).join("")}</div>${p.next?`<p style="margin-top:20px"><a class="btn pri" href="#/${p.go||"auto"}">${p.next}</a></p>`:""}`:`<div class="gl"><div class="empty"><b>${p.empty}</b><p>${p.next}</p><a class="btn pri" href="#/${p.go||"search"}" ${p.go?"":'data-soon="1"'}>${p.go?"Take me there":"Set it up"}</a></div></div>`}</div>`;
 $("#v-page").onclick=e=>{const b=e.target.closest("[data-q]");if(b){const q=rows[+b.dataset.q].q;location.hash="#/search";setTimeout(()=>{$("#q").value=q;$("#why").innerHTML='<span class="mono">Opened</span>From your Query Library. Press Ctrl+Enter to run.'},120)}const s=e.target.closest("[data-soon]");if(s){e.preventDefault();toast("Concept: Nex would walk you through this")}};
 $("#cdash").innerHTML=""}
// ---- home describe-it
route();
