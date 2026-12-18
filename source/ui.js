"use strict";
const VIEWS=[["home","The mission","Home"],["cases","The incident","Cases"],["case","The path","Case"],["evid","The log","Evidence"],["auto","The automation","Automations"],["search","Ask","Search"]];
const LS=JSON.parse(localStorage.getItem("gusgw3")||"{}");LS.status??={};LS.flag??={};LS.versions??=[];
const save=()=>localStorage.setItem("gusgw3",JSON.stringify(LS));
const toast=m=>{const t=$("#toast");t.textContent=m;t.classList.add("on");clearTimeout(toast.h);toast.h=setTimeout(()=>t.classList.remove("on"),2400)};
const sleep=ms=>new Promise(r=>setTimeout(r,motion?ms:Math.min(ms,30)));
const MOS="37.204.31.33",CN="1.30.221.198";
const moscow=EV.filter(e=>e.ip===MOS),china=EV.filter(e=>e.ip===CN);
const acc=moscow.find(e=>e.result==="Accepted"),mfail=moscow.filter(e=>e.result==="Failed");
const keyAfter=EV.find(e=>e.user==="bob.johnson"&&e.t>acc.t&&e.method==="publickey");
const lineNo=e=>EV.indexOf(e)+1;
const bursts=[];china.forEach(e=>{const b=bursts[bursts.length-1];if(b&&e.t-b.end<180000){b.end=e.t;b.n++;b.users[e.user]=(b.users[e.user]||0)+1}else bursts.push({start:e.t,end:e.t,n:1,users:{[e.user]:1}})});
// ================= cases =================
const topu=o=>Object.entries(o).sort((a,b)=>b[1]-a[1]).map(x=>x[0]).slice(0,4).join(", ");
const CASES=[
 {id:"C-0001",title:"bob.johnson account compromised",sev:"crit",sub:"Moscow password login at "+hm(acc.t)+"Z",
  p:"On April 2nd one host hammered our SSH server for nearly two hours, and one account was accessed from a country it has no business in. Four findings, from 424 log lines.",
  steps:[
   {l:"L1",tag:"Guess",title:"Brute force · China",label:"The noise",line:china.length+" failed passwords in "+bursts.length+" bursts at "+topu(Object.assign({},...[].concat(bursts.map(b=>b.users)).map(u=>u)))+". Never got in.",chips:[["Never succeeded","w"],["Noise",""]],idx:EV.indexOf(china[0]),nodes:[0,1,2]},
   {l:"L2",tag:"Switch",title:"Moscow · "+MOS,label:"The real attacker",line:mfail.length+" quiet guesses at susan.davis, frank.smith and bob.johnson.",chips:[[mfail.length+" failures","w"],["3 accounts",""]],idx:EV.indexOf(moscow[0]),nodes:[3,4]},
   {l:"L3",tag:"Login",title:"Password, bob.johnson",label:"First successful login from Moscow",line:"Bob only ever uses keys. This one used a password, from a country he had not signed in from.",chips:[["Password accepted","w"],["Key expected",""]],idx:EV.indexOf(acc),nodes:[5,7]},
   {l:"L4",tag:"Inside",title:"Session at "+hm(acc.t).slice(0,8),label:"Impossible travel",line:"Nine minutes before Bob signs in by key from a US address, Moscow had his session. Two places at once.",chips:[["Impossible travel","w"],["Session open",""]],idx:EV.indexOf(acc),nodes:[6]}]},
 {id:"C-0002",title:"Brute force from China",sev:"low",sub:china.length+" failures, never succeeded",
  p:china.length+" password guesses from one address in China across "+bursts.length+" bursts, against root, administrator, mysql and admin. Not one worked. Loud, harmless, and worth blocking.",
  steps:bursts.slice(0,4).map((b,i)=>({l:"L"+(i+1),tag:"Burst",title:"Burst "+(i+1)+" · "+b.n+" tries",label:hm(b.start).slice(0,5)+" to "+hm(b.end).slice(0,5),line:"Against "+topu(b.users)+". Every attempt refused.",chips:[["Refused","w"],[CN,""]],idx:EV.indexOf(china.find(e=>e.t>=b.start)),nodes:[i%3]}))},
 {id:"C-0003",title:"frank.smith guessed from Moscow",sev:"med",sub:"6 failed passwords, one safe key login",
  p:"Six failed passwords against frank.smith from the same Moscow address. Frank's own login at 12:00 used a key from the US. Ask Frank whether anything looked odd.",
  steps:[{l:"L1",tag:"Guess",title:"Moscow tries frank.smith",label:"Six failures",line:"Quiet guesses, interleaved with other accounts.",chips:[["6 failures","w"]],idx:EV.indexOf(moscow.find(e=>e.user==="frank.smith")),nodes:[3,4]},
         {l:"L2",tag:"Safe",title:"Frank's own login",label:"12:00:08 key login",line:"Routine key login from 66.172.33.168, the US. Not the breach.",chips:[["Key accepted","w"],["No password used",""]],idx:EV.findIndex(e=>e.user==="frank.smith"&&e.result==="Accepted"),nodes:[7]}]}];
const S={c:0,step:0,filter:"all",pos:0};
const st=c=>LS.status[c.id]||"Open";
// ================= boot =================
(function(){const b=$("#boot"),num=$("#bnum"),arc=$("#rarc"),barc=$("#barc"),clock=$("#bclock"),log=$$("#blog p"),t0=performance.now(),DUR=2000;let done=false;
 const fin=()=>{if(done)return;done=true;b.classList.add("out");document.documentElement.classList.remove("booting");setTimeout(()=>b.remove(),900)};
 b.addEventListener("click",fin);setTimeout(fin,DUR+500);
 (function tick(){const p=Math.min(1,(performance.now()-t0)/DUR),e=1-Math.pow(1-p,2.2);num.firstChild.nodeValue=String(Math.round(e*100)).padStart(3,"0");arc.setAttribute("stroke-dasharray",e+" 1");barc.setAttribute("stroke-dasharray",e+" 1");clock.textContent=((performance.now()-t0)/1000).toFixed(2).padStart(5,"0");
  [".12",".34",".56",".78",".96"].forEach((m,i)=>{if(e>+m){log[i].classList.add("ok");log[i].lastChild.textContent=["ok",EV.length+"","6","ready","go"][i]}});if(p<1&&!done)requestAnimationFrame(tick);else setTimeout(fin,200)})()})();
let motion=!matchMedia("(prefers-reduced-motion: reduce)").matches;
const mo=$("#motion");mo.onclick=()=>{motion=!motion;mo.setAttribute("aria-checked",motion);$("#mlab").textContent=motion?"Full":"Off"};
// ================= 3D stage =================
const cv=$("#stage"),g=cv.getContext("2d"),stars=document.createElement("canvas");let W,H,dpr=1;
const CAMS={home:{yaw:0,pitch:.03,d:14,cx:.5,cy:.6},cases:{yaw:0,pitch:.02,d:17,cx:.5,cy:.62},case:{yaw:0,pitch:.02,d:24,cx:.5,cy:.51},evid:{yaw:0,pitch:.03,d:15,cx:.4,cy:.62},auto:{yaw:0,pitch:.03,d:21,cx:.5,cy:.52},search:{yaw:0,pitch:.03,d:16,cx:.7,cy:.55}};
const C={...CAMS.home};let cur="home",mx=.5,my=.5,mpx=-1,mpy=-1;
addEventListener("mousemove",e=>{mx=e.clientX/innerWidth;my=e.clientY/innerHeight;mpx=e.clientX*dpr;mpy=e.clientY*dpr});
function P(x,y,z){const cy=Math.cos(C.yaw+(mx-.5)*.18),sy=Math.sin(C.yaw+(mx-.5)*.18),pt=C.pitch+(my-.5)*.08;let X=x*cy+z*sy,Z=-x*sy+z*cy;const Y=y*Math.cos(pt)-Z*Math.sin(pt);Z=y*Math.sin(pt)+Z*Math.cos(pt);const s=1.25*H/(Z+C.d);return[W*C.cx+X*s,H*C.cy-Y*s,Z,s]}
function size(){dpr=Math.min(devicePixelRatio||1,1.75);W=cv.width=Math.round(innerWidth*dpr);H=cv.height=Math.round(innerHeight*dpr);stars.width=W;stars.height=H;const s=stars.getContext("2d");let sd=1337;const r=()=>(sd=(sd*16807)%2147483647)/2147483647;
 for(let i=0,n=Math.round(W*H/6500);i<n;i++){const k=r(),R=(k<.06?1.6:k<.3?1:.6)*dpr;s.globalAlpha=.16+r()*.7;s.fillStyle=r()<.1?"#ffe3a0":r()<.2?"#b8ceff":"#fff";s.beginPath();s.arc(r()*W,r()*H,R,0,6.283);s.fill()}}
const poly=(pts,col,a,stroke)=>{g.globalAlpha=a;g.fillStyle=col;g.beginPath();pts.forEach((p,i)=>i?g.lineTo(p[0],p[1]):g.moveTo(p[0],p[1]));g.closePath();g.fill();if(stroke){g.globalAlpha=Math.min(1,a*1.8);g.strokeStyle=stroke;g.lineWidth=dpr;g.stroke()}g.globalAlpha=1};
const line3=(a,b,col,a1,w)=>{const p=P(...a),q=P(...b);g.globalAlpha=a1;g.strokeStyle=col;g.lineWidth=(w||1)*dpr;g.beginPath();g.moveTo(p[0],p[1]);g.lineTo(q[0],q[1]);g.stroke();g.globalAlpha=1};
const txt=(s,p,col,a,px,al)=>{g.globalAlpha=a;g.fillStyle=col;g.font=`500 ${(px||14)*dpr}px "Martian Mono Variable",monospace`;g.textAlign=al||"left";g.textBaseline="middle";g.fillText(s,p[0],p[1]);g.globalAlpha=1};
const SRC=(()=>{const m={};EV.forEach(e=>m[e.ip]=(m[e.ip]||0)+1);return Object.entries(m).map(([ip,n],i)=>({ip,n,orbit:i%3,ph:i*1.3,col:ip===MOS?"#ffb814":ip===CN?"#fff":"#8fb4ff"}))})();
// ---- home: dial + core
function sceneHome(t){const cx=W*.5,cy=H*.48,R=Math.min(W,H)*.4;g.save();g.translate(cx,cy);
 let gr=g.createRadialGradient(0,0,0,0,0,R*.62);gr.addColorStop(0,"rgba(255,226,160,.55)");gr.addColorStop(.18,"rgba(255,184,20,.16)");gr.addColorStop(1,"rgba(255,184,20,0)");g.fillStyle=gr;g.beginPath();g.arc(0,0,R*.62,0,6.283);g.fill();
 for(let i=0;i<180;i++){const a=i/180*6.283,m=i%15===0,r0=R*1.1,r1=r0+(m?R*.05:R*.022);g.strokeStyle=m?"rgba(226,232,244,.85)":"rgba(255,255,255,.34)";g.lineWidth=(m?1.6:1)*dpr;g.beginPath();g.moveTo(Math.cos(a)*r0,Math.sin(a)*r0);g.lineTo(Math.cos(a)*r1,Math.sin(a)*r1);g.stroke()}
 g.strokeStyle="rgba(255,255,255,.2)";g.lineWidth=dpr;g.beginPath();g.arc(0,0,R*1.04,0,6.283);g.stroke();
 g.strokeStyle="#ffb814";g.lineWidth=2.4*dpr;g.shadowColor="rgba(255,184,20,.8)";g.shadowBlur=14*dpr;g.beginPath();g.arc(0,0,R*1.04,-1.5708,-1.5708+6.283*(.1+.9*((t*.03)%1)));g.stroke();g.shadowBlur=0;
 const O=[[-38,.3,.018],[-4,.5,-.012],[31,.7,.008]];O.forEach(([d,sy,sp],i)=>{g.save();g.rotate(d*Math.PI/180+t*sp);g.scale(1,sy);g.strokeStyle=i===1?"rgba(143,180,255,.55)":"rgba(255,255,255,.42)";g.lineWidth=(i===0?1.8:1.2)*dpr;g.beginPath();g.arc(0,0,R*(.98-i*.08),0,6.283);g.stroke();g.restore()});
 SRC.forEach(s=>{const[d,sy,sp]=O[s.orbit],rr=R*(.98-s.orbit*.08),a=s.ph+t*(.18+s.orbit*.07),ca=d*Math.PI/180+t*sp,x=Math.cos(a)*rr,y=Math.sin(a)*rr*sy,X=x*Math.cos(ca)-y*Math.sin(ca),Y=x*Math.sin(ca)+y*Math.cos(ca),sz=(3+Math.sqrt(s.n)*.45)*dpr,pl=s.ip===MOS?1+.3*Math.sin(t*4):1;
  const h=g.createRadialGradient(X,Y,0,X,Y,sz*5*pl);h.addColorStop(0,s.col);h.addColorStop(1,"rgba(0,0,0,0)");g.globalAlpha=.55;g.fillStyle=h;g.beginPath();g.arc(X,Y,sz*5*pl,0,6.283);g.fill();g.globalAlpha=1;g.fillStyle=s.col;g.beginPath();g.arc(X,Y,sz,0,6.283);g.fill()});
 g.restore();cube(0,0,0,R*.17/ (H/ (14*1.25)) ,t)}
function cube(x,y,z,S,t,col){const a=t*.5,sa=Math.sin(a),co=Math.cos(a),sb=Math.sin(a*.6+.5),cb=Math.cos(a*.6+.5),V=[];const c0=P(x,y,z);
 for(let i=0;i<8;i++){let X=i&1?1:-1,Y=i&2?1:-1,Z=i&4?1:-1;const x1=X*co+Z*sa,z1=-X*sa+Z*co,y1=Y*cb-z1*sb,z2=Y*sb+z1*cb,f=1/(1+z2*.18),k=c0[3]*S;V.push([c0[0]+x1*k*f,c0[1]-y1*k*f])}
 const E=[[0,1],[2,3],[4,5],[6,7],[0,2],[1,3],[4,6],[5,7],[0,4],[1,5],[2,6],[3,7]];g.shadowColor="rgba(255,226,160,.9)";g.shadowBlur=18*dpr;g.strokeStyle=col||"rgba(255,255,255,.92)";g.lineWidth=1.4*dpr;E.forEach(([a,b])=>{g.beginPath();g.moveTo(...V[a]);g.lineTo(...V[b]);g.stroke()});g.shadowBlur=0;
 g.fillStyle="rgba(143,180,255,.1)";[[0,1,3,2],[4,5,7,6],[0,1,5,4],[2,3,7,6]].forEach(f=>{g.beginPath();f.forEach((v,i)=>i?g.lineTo(...V[v]):g.moveTo(...V[v]));g.closePath();g.fill()});g.fillStyle="#fff";g.beginPath();g.arc(c0[0],c0[1],3*dpr,0,6.283);g.fill()}
// ---- cases: 3D timeline
const BINS=Math.ceil((T1-T0)/60000)+1,TB=[...Array(BINS)].map(()=>({cn:0,ru:0,ok:0}));
EV.forEach(e=>{const b=TB[Math.floor((e.t-T0)/60000)];if(e.result==="Accepted")b.ok++;else if(e.ip===MOS)b.ru++;else b.cn++});
const TMAX=Math.max(...TB.map(b=>Math.max(b.cn,b.ru)));
const XW=13,BX=i=>-XW/2+XW*i/BINS,TX=t=>-XW/2+XW*(t-T0)/(T1-T0+60000);
function box(x,z,w,d,h,col,a){const A=P(x,0,z),B=P(x+w,0,z),D=P(x,0,z+d),B2=P(x+w,h,z),A2=P(x,h,z),C3=P(x+w,h,z+d),D3=P(x,h,z+d),C2=P(x+w,0,z+d);poly([A2,B2,C3,D3],col,a);poly([A,B,B2,A2],col,a*.55);poly([B,C2,C3,B2],col,a*.35);poly([D,C2,C3,D3],col,a*.4)}
let tcurData=null;
function sceneCases(t){
 line3([-XW/2-.5,0,0],[XW/2+.5,0,0],"#fff",.7,1.4);line3([-XW/2,0,-1.9],[XW/2,0,-1.9],"#fff",.2);line3([-XW/2,0,1.9],[XW/2,0,1.9],"#fff",.2);
 for(let m=0;m<=BINS;m+=5){const x=BX(m);line3([x,0,-1.9],[x,0,1.9],"#fff",m%15===0?.4:.16);if(m%15===0){txt(hm(T0+m*60000).slice(0,5),P(x,-.3,-2.6),"#e2e8f4",.8,11)}}
 const hl=S.c;
 TB.forEach((b,i)=>{const x=BX(i),w=XW/BINS*.74;
  if(b.cn)box(x,-1.35,w,.7,Math.max(.12,b.cn/TMAX*3.4),"#e2e8f4",hl===2?.12:hl===1?.8:.4);
  if(b.ru)box(x,-.35,w,.7,Math.max(.12,b.ru/TMAX*3.4),"#ffb814",hl===1?.2:.85);
  if(b.ok)box(x,.65,w,.7,.4,b.ok&&hm(T0+i*60000)===hm(acc.t).slice(0,5)+"" ?"#ffb814":"#8fb4ff",.7)});
 const poles=[[moscow[0].t,"MOSCOW GUESSES BEGIN",3.4,"#ffb814"],[acc.t,hm(acc.t)+" · ACCEPTED PASSWORD",6.2,"#ffb814"],[keyAfter.t,hm(keyAfter.t)+" · BOB SIGNS IN WITH A KEY",4.4,"#8fb4ff"]];
 bursts.forEach((b,i)=>poles.push([b.start,"BURST 0"+(i+1)+" · CHINA",2.6+i%2*.8,"#e2e8f4"]));
 poles.forEach(([tt,lab,h,col])=>{const x=TX(tt);line3([x,0,0],[x,h,0],col,.85,1.2);const p=P(x,h,0);g.fillStyle=col;g.beginPath();g.moveTo(p[0],p[1]-7*dpr);g.lineTo(p[0]+5*dpr,p[1]);g.lineTo(p[0]-5*dpr,p[1]);g.fill();txt(lab,[p[0]+8*dpr,p[1]-8*dpr],col,.95,10)});
 // cursor
 const cur=$("#tcur");if(mpx>0&&cur){let best=-1,bd=1e9;for(let i=0;i<BINS;i++){const p=P(BX(i)+XW/BINS/2,0,0);const d=Math.abs(p[0]-mpx);if(d<bd){bd=d;best=i}}
  const p0=P(BX(best)+XW/BINS/2,0,0);if(bd<40*dpr&&mpy>H*.3&&mpy<H*.88&&cur.offsetParent!==null){const b=TB[best];line3([BX(best)+XW/BINS/2,0,0],[BX(best)+XW/BINS/2,5,0],"#fff",.8,1);cur.style.display="block";cur.style.left=Math.min(innerWidth-260,p0[0]/dpr+16)+"px";cur.style.top=Math.max(110,p0[1]/dpr-150)+"px";$("#tc1").textContent=hm(T0+best*60000).slice(0,5)+"Z";$("#tc2").innerHTML=`China <b style="color:#fff">${b.cn}</b><br>Moscow <b style="color:var(--acid)">${b.ru}</b><br>Accepted <b style="color:var(--steel)">${b.ok}</b>`}else cur.style.display="none"}}
// ---- case: path room
const NODES=[[-5.2,3.6,-2.6,"GUESSING ROOT FROM "+CN,0],[-2.4,4.4,-3.4,"FIRST FAILED LOGIN: ADMINISTRATOR",0],[3.8,3.9,-2.9,"BURST 4: 100 MORE FAILURES",0],[-5.8,1.2,1.8,"GUESSING FRANK.SMITH FROM MOSCOW",1],[3.4,.9,3.1,mfail.length+" PASSWORD GUESSES FROM MOSCOW",1],[-4.1,2.2,3,"ACCEPTED PASSWORD FOR BOB.JOHNSON",2],[6.3,2.6,0,"THE ATTACK · "+hm(acc.t)+" · MOSCOW "+MOS,3],[5,1.3,1.2,"NORMAL KEY LOGIN: BOB.JOHNSON",2]];
function sceneCase(t){const X0=-7,X1=7,Y1=5,Z0=-4,Z1=4;
 for(let x=X0;x<=X1;x+=1)line3([x,0,Z0],[x,0,Z1],"#8fb4ff",.13);for(let z=Z0;z<=Z1;z+=1)line3([X0,0,z],[X1,0,z],"#8fb4ff",.13);
 for(let y=0;y<=Y1;y+=1)line3([X0,y,Z0],[X1,y,Z0],"#fff",.1);for(let x=X0;x<=X1;x+=1)line3([x,0,Z0],[x,Y1,Z0],"#fff",.1);
 const ed=[[[X0,0,Z0],[X0,Y1,Z0]],[[X1,0,Z0],[X1,Y1,Z0]],[[X0,Y1,Z0],[X1,Y1,Z0]],[[X1,Y1,Z0],[X1,Y1,Z1]],[[X1,0,Z0],[X1,0,Z1]],[[X1,0,Z1],[X1,Y1,Z1]],[[X0,Y1,Z0],[X0,Y1,Z1]]];ed.forEach(([a,b])=>line3(a,b,"#e2e8f4",.75,1.4));
 const core=[0,2.1,0],cs=CASES[S.c].steps[S.step],act=new Set(cs?cs.nodes:[]);
 NODES.forEach((n,i)=>{const on=act.has(i),col=on?"#ffb814":"#8a7a4a",al=on?1:.38,p=[n[0],n[1],n[2]];
  g.strokeStyle=col;g.globalAlpha=al*.9;g.lineWidth=(on?2:1)*dpr;g.beginPath();for(let k=0;k<=24;k++){const u=k/24,x=p[0]*(1-u)+core[0]*u,z=p[2]*(1-u)+core[2]*u,y=p[1]*(1-u)+core[1]*u+Math.sin(u*Math.PI)*2.2,q=P(x,y,z);k?g.lineTo(q[0],q[1]):g.moveTo(q[0],q[1])}g.stroke();g.globalAlpha=1;
  const q=P(...p),sz=(on?9:6)*dpr;g.fillStyle=col;g.globalAlpha=al;g.save();g.translate(q[0],q[1]);g.rotate(.785);g.fillRect(-sz/2,-sz/2,sz,sz);g.restore();g.globalAlpha=1;txt(n[3],[q[0]+12*dpr,q[1]],on?"#fff":"#c9d3e6",on?1:.5,9.5)});
 if(act.has(6)){const q=P(6.3,2.6,0);for(let r=1;r<4;r++){g.strokeStyle="#ffb814";g.globalAlpha=.5/r;g.lineWidth=(2+r)*dpr;g.beginPath();g.ellipse(q[0],q[1],(18+r*10+Math.sin(t*3)*3)*dpr,(34+r*14)*dpr,0,0,6.283);g.stroke();g.globalAlpha=1}}
 cube(core[0],core[1],core[2],.55,t)}
// ---- evidence: layered log planes
let EVL=[];function buildEVL(){const f=S.filter;EVL=EV.map((e,i)=>i).filter(i=>{const e=EV[i];return f==="all"||(f==="moscow"&&e.ip===MOS)||(f==="china"&&e.ip===CN)||(f==="accepted"&&e.result==="Accepted")||(f==="flagged"&&LS.flag[i])});if(!EVL.length)EVL=[0]}
const evMsg=e=>`${e.result} ${e.method.toUpperCase()} for ${e.user}`;
const evSel={cur:0};
function sceneEvid(t){buildEVL();const pos=Math.max(0,Math.min(EVL.length-1,S.pos)),sel=pos;evSel.cur+=(sel-evSel.cur)*(motion?.14:1);
 const bx=3.9;const b0=P(bx,7,0),b1=P(bx,-9,0),gr=g.createLinearGradient(0,b0[1],0,b1[1]);gr.addColorStop(0,"rgba(255,255,255,.95)");gr.addColorStop(.5,"rgba(143,180,255,.7)");gr.addColorStop(1,"rgba(255,184,20,.1)");g.strokeStyle=gr;g.lineWidth=3*dpr;g.shadowColor="rgba(255,226,160,.9)";g.shadowBlur=22*dpr;g.beginPath();g.moveTo(b0[0],b0[1]);g.lineTo(b1[0],b1[1]);g.stroke();g.shadowBlur=0;
 const idxs=[];for(let k=5;k>=-5;k--){const j=pos+k;if(j>=0&&j<EVL.length)idxs.push(k)}
 idxs.sort((a,b)=>b-a);const order=idxs.filter(k=>k!==0).concat(idxs.includes(0)?[0]:[]);
 order.forEach(k=>{const e=EV[EVL[pos+k]],rel=(pos+k)-evSel.cur,isSel=k===0;let y=-rel*1.45,cx0=isSel?-1.1:0,cz0=isSel?.9:0,w=isSel?4.2:4,d=isSel?1.05:.6;if(rel<0)y-=.2;
  const a=P(cx0-w,y,cz0-d),b=P(cx0+w,y,cz0-d),c=P(cx0-w,y,cz0+d),q=P(cx0+w,y,cz0+d),far=Math.abs(rel);const al=Math.max(.06,1-far*.17);
  const col=isSel?"#ffb814":"#e2e8f4";poly([a,b,q,c],col,isSel?.34:.1*al+.04,isSel?"#ffb814":"rgba(226,232,244,.9)");
  const ux=b[0]-a[0],uy=b[1]-a[1],vx=c[0]-a[0],vy=c[1]-a[1];g.save();g.setTransform(ux/900,uy/900,vx/130,vy/130,a[0],a[1]);g.globalAlpha=isSel?1:al*.8;g.fillStyle="#fff";g.textBaseline="alphabetic";g.textAlign="left";
  g.font='500 30px "Martian Mono Variable",monospace';g.fillText(hm(e.t),34,58);g.font='600 22px "Martian Mono Variable",monospace';g.fillStyle=e.ip===MOS?"#ffb814":"#e2e8f4";g.fillText((GEO[e.ip].city==="unknown"?GEO[e.ip].c:GEO[e.ip].city).toUpperCase(),300,58);
  g.fillStyle="#fff";g.font='400 24px "Martian Mono Variable",monospace';g.fillText(evMsg(e),34,106);if(LS.flag[EVL[pos+k]]){g.fillStyle="#ffb814";g.font='600 18px "Martian Mono Variable",monospace';g.fillText("FLAGGED",740,58)}g.restore();g.setTransform(1,0,0,1,0,0);
  const rp=P(bx,y,0);g.strokeStyle="#fff";g.globalAlpha=al;g.lineWidth=1.6*dpr;g.beginPath();g.ellipse(rp[0],rp[1],16*dpr,6*dpr,0,0,6.283);g.stroke();g.globalAlpha=1})}
// ---- automations backdrop: glyph cube
function sceneAuto(t){const chars="01{}[]<>/$#@%&*+=?!λ¥£€ΣΩ",L=6,cols=13,rows=9,a=t*.12,ca=Math.cos(a),sa=Math.sin(a);g.textAlign="center";g.textBaseline="middle";
 for(let l=0;l<L;l++){const y=l*.95-2.4;for(let r=0;r<rows;r++)for(let c=0;c<cols;c++){const x0=(c-cols/2)*.5,z0=(r-rows/2)*.5,x=x0*ca+z0*sa,z=-x0*sa+z0*ca,p=P(x,y,z),k=(l*131+r*17+c*7+Math.floor(t*1.5+(c*3+r)%5))%chars.length;g.globalAlpha=.1+.18*Math.max(0,Math.min(1,(8-p[2])/10));g.fillStyle=(l===1&&r===3)||(l===4&&r===5)?"#ffb814":"#e2e8f4";g.font=`${Math.max(8,p[3]*.17)}px "Martian Mono Variable",monospace`;g.fillText(chars[k],p[0],p[1])}}g.globalAlpha=1;
 for(let l=0;l<L;l++){const y=l*.95-2.4,K=[[-3.4,-2.4],[3.4,-2.4],[3.4,2.4],[-3.4,2.4]].map(([x0,z0])=>P(x0*ca+z0*sa,y,-x0*sa+z0*ca));poly(K,"#8fb4ff",.03,"rgba(226,232,244,.35)")}}
function sceneSearch(t){const R=Math.min(W,H)*.34,cx=W*.74,cy=H*.4;g.save();g.translate(cx,cy);g.globalAlpha=.55;for(let i=0;i<120;i++){const a=i/120*6.283,m=i%10===0;g.strokeStyle="rgba(255,255,255,.4)";g.lineWidth=dpr;g.beginPath();g.moveTo(Math.cos(a)*R,Math.sin(a)*R);g.lineTo(Math.cos(a)*(R*(m?1.07:1.03)),Math.sin(a)*(R*(m?1.07:1.03)));g.stroke()}
 [[-38,.3],[-4,.5],[31,.7]].forEach(([d,s],i)=>{g.save();g.rotate(d*Math.PI/180+t*.01);g.scale(1,s);g.strokeStyle="rgba(255,255,255,.4)";g.beginPath();g.arc(0,0,R*.95,0,6.283);g.stroke();g.restore()});g.restore();g.globalAlpha=1}
let T=0;
function frame(now){const t=motion?now/1000:0;T=t;const k=motion?.07:1,tg=CAMS[cur];for(const q in tg)C[q]+=(tg[q]-C[q])*k;
 g.setTransform(1,0,0,1,0,0);g.globalAlpha=1;g.clearRect(0,0,W,H);g.drawImage(stars,motion?Math.sin(t*.05)*3*dpr:0,0);
 ({home:sceneHome,cases:sceneCases,case:sceneCase,evid:sceneEvid,auto:sceneAuto,search:sceneSearch})[cur](t);requestAnimationFrame(frame)}
// ================= router =================
function route(){document.body.classList.toggle("nothome",(location.hash||"#/home")!=="#/home");const h=(location.hash||"#/home").slice(2).split("?")[0];const i=Math.max(0,VIEWS.findIndex(v=>v[0]===h));cur=VIEWS[i][0];
 $$(".v").forEach(v=>v.classList.toggle("on",v.id==="v-"+cur));$("#cn").textContent=String(i+1).padStart(2,"0");$("#cname").textContent=VIEWS[i][1];
 $("#cdash").innerHTML=VIEWS.map((_,j)=>`<i class="${j<=i?"on":""}"></i>`).join("");$$("#rnav a").forEach((a,j)=>a.classList.toggle("on",j===i));$("#rmark").style.left=`calc(${(i+.5)/6*100}% - 1px)`;
 if(cur==="cases")renderCases();if(cur==="case")renderCase();if(cur==="evid")renderEvid();if(cur==="auto")renderAuto();if(cur==="search")$("#ask").focus();if(cur!=="cases")$("#tcur").style.display="none"}
const DK={home:["Welcome","#8a55e0","#5b2bc0","M12 3l2.6 5.3 5.9.9-4.3 4.1 1 5.8L12 16.3 6.8 19.1l1-5.8L3.5 9.2l5.9-.9z"],cases:["Dashboards","#fdc23d","#f0a213","M4 4h7v7H4zM13 4h7v4h-7zM13 10h7v10h-7zM4 13h7v7H4z"],case:["Cases","#5fd9d0","#2fb7ad","M3 8h18v11H3zM9 8V5h6v3"],evid:["Evidence","#7aa2ff","#4a6fe0","M4 5h16M4 10h16M4 15h10M4 20h7"],auto:["Alerts","#f35b62","#d9323b","M12 3v9M6.5 6.5a8 8 0 1 0 11 0"],search:["Query Studio","#7a3fe0","#5a22b8","M10.5 4a6.5 6.5 0 1 0 0 13 6.5 6.5 0 0 0 0-13zM15.5 15.5L21 21"]};
$("#rnav").innerHTML=VIEWS.map(v=>{const d=DK[v[0]];return `<a href="#/${v[0]}" style="background:linear-gradient(160deg,${d[1]},${d[2]})"><svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="${d[3]}"/></svg><span>${d[0]}</span></a>`}).join("");
$("#rnav").addEventListener("mousemove",e=>{$("#rnav a").forEach(a=>{const r=a.getBoundingClientRect(),d=Math.abs(e.clientX-(r.left+r.width/2)),s=1+Math.max(0,1-d/110)*.7;a.style.transform="scale("+s+") translateY("+(-(s-1)*8)+"px)"})});
$("#rnav").addEventListener("mouseleave",()=>$("#rnav a").forEach(a=>a.style.transform=""));
addEventListener("hashchange",route);
// ================= views =================
function renderCases(){$("#caselist").innerHTML=CASES.map((c,i)=>`<div class="r ${i===S.c?"on":""}" data-c="${i}"><span class="mono" style="color:var(--paper3)">${c.id}</span><div><b>${c.title}</b><small>${c.sub} · ${st(c)}</small></div><span class="pill p-${c.sev}">${{crit:"Critical",med:"Medium",low:"Low"}[c.sev]}</span></div>`).join("");$("#cases-p").textContent=CASES[S.c].p}
$("#caselist").onclick=e=>{const r=e.target.closest(".r");if(r){S.c=+r.dataset.c;S.step=0;renderCases()}};
function renderCase(){const c=CASES[S.c];$("#casehead").textContent=c.id+" · The path, in "+c.steps.length+" steps";
 $("#steps4").innerHTML=c.steps.map((s,i)=>`<button class="s ${i===S.step?"on":""}" data-s="${i}"><span class="mono">${s.l} ${s.tag}</span><b>${s.title}</b></button>`).join("");
 const s=c.steps[S.step];$("#card3").innerHTML=`<span class="mono" style="color:var(--acid)">${s.label}</span><h3>${s.title}</h3><p>${s.line}</p><div class="cs">${s.chips.map(x=>`<span class="chip ${x[1]}">${x[0]}</span>`).join("")}</div><div style="margin-top:20px" class="nav2"><a class="btn sm" href="#/evid" data-ev="${s.idx}">See the log lines</a></div>`;
 $("#casemeta").innerHTML=`<i></i><b></b><span class="mono k">${c.id}</span><div style="font:800 28px/1 var(--disp);font-stretch:66%;text-transform:uppercase;margin:8px 0 10px">${c.title}</div><div class="nav2" style="margin-bottom:14px"><span class="pill p-${c.sev}">${{crit:"Critical",med:"Medium",low:"Low"}[c.sev]}</span><span class="pill p-high">${st(c)}</span></div><div class="kvr"><span class="mono">Owner</span><span>${LS.status[c.id+"o"]||"Unassigned"}</span></div><div class="kvr"><span class="mono">Opened</span><span>${hm(T0)}Z, Apr 2</span></div><div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:16px"><button class="btn sm" data-a="own">Assign to me</button><button class="btn sm" data-a="esc">Escalate</button><button class="btn sm" data-a="res">Resolve</button></div><div style="margin-top:14px"><a class="btn pri sm" href="#/auto" data-au="${S.c}">Build the response</a></div>`}
$("#steps4").onclick=e=>{const b=e.target.closest(".s");if(b){S.step=+b.dataset.s;renderCase()}};
$("#card3").onclick=e=>{const a=e.target.closest("[data-ev]");if(a){S.filter="all";S.pos=+a.dataset.ev}};
$("#casemeta").onclick=e=>{const b=e.target.closest("[data-a]"),a2=e.target.closest("[data-au]");const c=CASES[S.c];if(a2){S.tc=+a2.dataset.au;return}if(!b)return;const k=b.dataset.a;if(k==="own"){LS.status[c.id+"o"]="You";toast("Assigned to you")}if(k==="esc"){LS.status[c.id]="Escalated";toast("Escalated to the on-call lead (simulated)")}if(k==="res"){LS.status[c.id]="Resolved";toast("Resolved. Reopens if the signal fires again.")}save();renderCase()};
// ---- evidence
function evInfo(i){const e=EV[i],g0=GEO[e.ip],where=g0.city==="unknown"?g0.c:g0.city+", "+g0.c;let when=`${e.TIMESTAMP.slice(0,10)}, ${hm(e.t)}Z`,why="",evd="";
 if(e===acc){when+=`, ${Math.round((e.t-moscow[0].t)/1000)} seconds after the guessing began`;why="Every other login that day used a key. This one used a password, from a country bob had not signed in from.";evd=`${mfail.length} failures just before. Key logins at 12:52 and 13:17.`}
 else if(e.ip===CN){why="Part of a loud, automated guess run. It never succeeded, so it is noise to log, not to chase.";evd=`${china.length} failures from this address across ${bursts.length} bursts. Zero accepted.`}
 else if(e.ip===MOS){why="A quiet guess from the address that later got in. Taken alone it is small; together it is the attack.";evd=`${mfail.length} failures from this address on three accounts.`}
 else{why="A routine login: key-based, from a US address this user has used before.";evd="Matches the user's usual method and region."}
 return{act:evMsg(e).replace(/^(\w)/,m=>m)+" ",src:where+" · "+e.ip,when,why,evd,e,i}}
function renderEvid(){buildEVL();S.pos=Math.max(0,Math.min(EVL.length-1,S.pos));if(S.pos===0&&S.filter==="all"&&!renderEvid.init){S.pos=EV.indexOf(acc);renderEvid.init=1}
 $("#evfl").innerHTML=[["all","All"],["moscow","Moscow"],["china","China"],["accepted","Accepted"],["flagged","Flagged"]].map(f=>`<button class="${S.filter===f[0]?"on":""}" data-f="${f[0]}">${f[1]}</button>`).join("");
 if(Math.abs(evSel.cur-S.pos)>6)evSel.cur=S.pos;const i=EVL[S.pos],n=evInfo(i);$("#evpos").textContent=`  Line ${i+1} of ${EV.length}`;
 const after=EV.slice(i+1,i+3);$("#evp").innerHTML=`<i></i><b></b><span class="mono k" style="color:var(--acid);margin-bottom:10px">Line ${i+1} · ${n.e===acc?"The login that worked":n.e.result==="Failed"?"A failed attempt":"An accepted login"}</span><div class="kvr"><span class="mono">Action</span><span>${esc(n.act)}</span></div><div class="kvr"><span class="mono">Source</span><span>${esc(n.src)}</span></div><div class="kvr"><span class="mono">When</span><span>${n.when}</span></div><div class="kvr"><span class="mono">Why it matters</span><i>${n.why}</i></div><div class="kvr"><span class="mono">Evidence</span><span>${n.evd}</span></div><button class="btn ${LS.flag[i]?"pri":""}" style="margin:16px 0 4px;width:100%" data-flag="${i}">${LS.flag[i]?"Flagged. Click to remove":"Flag this login"}</button><span class="mono k" style="margin:16px 0 4px">And the events right after it</span>${after.map(e=>`<div class="kvr" style="grid-template-columns:80px 1fr;font-size:13.5px"><span class="mono" style="color:var(--acid)">${hm(e.t)}</span><span>${esc(e.user)}, ${e.method}, from ${e.ip}</span></div>`).join("")}`}
$("#evfl").onclick=e=>{const b=e.target.closest("[data-f]");if(b){S.filter=b.dataset.f;S.pos=0;renderEvid()}};
$("#evp").onclick=e=>{const b=e.target.closest("[data-flag]");if(b){const i=b.dataset.flag;LS.flag[i]?delete LS.flag[i]:LS.flag[i]=1;save();toast(LS.flag[i]?"Flagged and added to the case":"Flag removed");renderEvid()}};
const mv=d=>{S.pos=Math.max(0,Math.min(EVL.length-1,S.pos+d));renderEvid()};$("#evprev").onclick=()=>mv(-1);$("#evnext").onclick=()=>mv(1);
$("#v-evid").addEventListener("wheel",e=>{if(e.target.closest(".evp"))return;mv(e.deltaY>0?1:-1)},{passive:true});
addEventListener("keydown",e=>{if(cur==="evid"&&!/INPUT|TEXTAREA|SELECT/.test(e.target.tagName)){if(e.key==="ArrowDown")mv(1);if(e.key==="ArrowUp")mv(-1)}});
// ---- search
const CH=["Who got in?","Top attackers","Which accounts were targeted","Password logins","Everything about "+MOS,"tag=linux-auth cuont by ip"];
$("#chips").innerHTML=CH.map(t=>`<a class="lk" data-say="${esc(t)}" href="javascript:void 0">${esc(t)}</a>`).join("");
$("#chips").onclick=e=>{const a=e.target.closest("[data-say]");if(a){$("#ask").value=a.dataset.say;ask(a.dataset.say)}};
function ask(text){const r=interpret(text);$("#why").innerHTML=`<span class="mono">Understood</span>${esc(r.why)}`;$("#q").value=r.q;exec()}
function exec(){let r;try{r=run($("#q").value)}catch(e){$("#res").innerHTML=`<div class="err"><b>${esc(e.message)}</b><p>${esc(e.fix||"")}</p></div>`;return}
 const el=$("#res"),meta=`<div class="mono" style="color:var(--paper3);margin-bottom:12px">${r.rows.length} result${r.rows.length==1?"":"s"} · ${r.scanned} events in ${r.ms.toFixed(1)} ms</div>`;
 if(["pointmap","chart","stackgraph"].includes(r.render)){const c=r.cols,vc=c[c.length-1],mxv=Math.max(...r.rows.map(x=>+x[vc]||0),1);el.innerHTML=meta+r.rows.map(x=>`<div class="bar"><span>${c.slice(0,-1).map(k=>esc(x[k])).join(" · ")}</span><i style="width:${(x[vc]/mxv*100).toFixed(1)}%"></i><b>${x[vc]}</b></div>`).join("");return}
 el.innerHTML=meta+`<div class="scroll"><table class="tbl"><thead><tr>${r.cols.map(c=>`<th>${esc(c)}</th>`).join("")}</tr></thead><tbody>${r.rows.slice(0,300).map(x=>`<tr>${r.cols.map(c=>`<td>${esc(x[c]??"")}</td>`).join("")}</tr>`).join("")}</tbody></table></div>`}
$("#ask").addEventListener("keydown",e=>{if(e.key==="Enter"&&e.target.value.trim())ask(e.target.value)});$("#q").addEventListener("keydown",e=>{if(e.ctrlKey&&e.key==="Enter")exec()});
// ================= AUTOMATIONS (Torq-style, better) =================
const CAT=[["Trigger",[["trigger","Gravwell signal","A detection fires or a case opens","◎"]]],["Look up",[["enrich","GeoIP lookup","Where in the world is this IP","⌖"],["query","Search Gravwell","Count what this IP touched","⌕"],["intel","Threat-intel check","Is this address known bad","◈"]]],["Decide",[["cond","Condition","Branch yes or no","⑂"],["approve","Ask a human","Pause until someone approves","✓"]]],["Act",[["disable","Disable account","Lock the user on the host","⊘"],["block","Block IP","Drop it at the firewall","▦"],["reset","Force password reset","Next login sets a new one","↻"],["slack","Post to Slack","Tell a channel","✉"],["ticket","Open a ticket","Create it in your tracker","☰"]]]];
const KIND={};CAT.forEach(g=>g[1].forEach(x=>KIND[x[0]]={t:x[1],d:x[2],ic:x[3],g:g[0]}));KIND.end={t:"No action",d:"Nothing to protect, so stop",ic:"■",g:"End"};
const DESTR=new Set(["disable","block","reset"]);
var FIELDS={};let FL={nodes:[],edges:[],sel:null,uid:1},INS="step",RUNNING=false;
const mk=(k,x,y,cfg)=>{const n={id:"n"+FL.uid++,k,x,y,cfg:Object.assign({},DEF[k]||{},cfg||{})};FL.nodes.push(n);return n};
const DEF={trigger:{sig:"Success right after failures"},cond:{pred:"keyonly"},approve:{who:"On-call analyst"},slack:{chan:"#soc",msg:"{user} looks compromised. Contained from {ip}."},ticket:{sys:"Tracker"},disable:{host:"app-prod"},block:{where:"Edge firewall"},reset:{},enrich:{},query:{},intel:{}};
const PRED={keyonly:"This user normally logs in with a key, and this was a password",geo:"The login came from a country this user doesn't normally use",burst:"This address failed more than 10 times first"};
function nodeById(id){return FL.nodes.find(n=>n.id===id)}
function connect(a,b,l){FL.edges.push({a:a.id,b:b.id,l:l||""})}
function gen(text){const w=" "+text.toLowerCase()+" ";FL={nodes:[],edges:[],sel:null,uid:1};let x=30,y=90;const step=262;const add=(k,cfg)=>{const n=mk(k,x,y,cfg);x+=step;return n};
 const tr=add("trigger");let prev=tr,branch=null;const link=(n)=>{if(branch){connect(branch.n,n,branch.l);branch=null}else connect(prev,n);prev=n};
 if(/(where|geo|country|city|location)/.test(w)||true)link(add("enrich"));
 if(/(history|touched|count|search|how many)/.test(w))link(add("query"));
 if(/(intel|reputation|known bad)/.test(w))link(add("intel"));
 let cond=null;if(/( if | only | key|normally|usual|when a|whenever)/.test(w)){const pred=/country|geo|abroad/.test(w)?"geo":/burst|failures first|more than/.test(w)?"burst":"keyonly";cond=add("cond",{pred});link(cond);branch={n:cond,l:"yes"}}
 const acts=[];if(/(disable|lock|suspend)/.test(w))acts.push("disable");if(/(block|firewall|ban)/.test(w))acts.push("block");if(/(reset|password reset|rotate)/.test(w))acts.push("reset");if(/(slack|notify|tell|message|#soc|page)/.test(w))acts.push("slack");if(/(ticket|jira|case)/.test(w))acts.push("ticket");if(!acts.length)acts.push("disable","block","slack");
 if(acts.some(a=>DESTR.has(a))&&/(ask|approve|confirm|check with|me)/.test(w))link(add("approve"));
 acts.forEach(a=>link(add(a)));
 if(cond){const e=mk("end",cond.x+step,y+170);connect(cond,e,"no")}
 FL.sel=tr.id;INS="step"}
function upstream(n){const out=new Set,st=[n.id];while(st.length){const c=st.pop();FL.edges.filter(e=>e.b===c).forEach(e=>{if(!out.has(e.a)){out.add(e.a);st.push(e.a)}})}return[...out].map(nodeById)}
function expl(n){const c=Object.assign({where:"edge firewall",host:"",chan:"",msg:"",sys:"",who:"",pred:"keyonly",sig:""},n.cfg);const m={trigger:`Starts when the signal "${c.sig}" fires. The case, user and IP ride along into every step below.`,enrich:"Adds the country and city of the source address so the next steps can use them.",query:"Runs a Gravwell query to see which accounts this address touched.",intel:"Checks the address against a reputation feed (simulated in this demo).",cond:`Goes down "yes" only if: ${PRED[c.pred]}. Otherwise it stops with no action.`,approve:`Pauses the run and asks ${c.who} to approve. Nothing destructive happens before this.`,disable:`Locks the user's account on ${c.host}. Undo: re-enable the account.`,block:`Drops all traffic from the IP at the ${c.where.toLowerCase()}. Undo: remove the rule.`,reset:"Forces a new password at the next login. Undo: none needed, harmless.",slack:`Posts to ${c.chan}: "${c.msg}"`,ticket:`Opens a ticket in ${c.sys} with the case, evidence and timeline attached.`,end:"The flow ends here. Nothing was changed."};return m[n.k]}
function renderAuto(){
 if(!renderAuto.init){renderAuto.init=1;$("#tcase").innerHTML=CASES.map((c,i)=>`<option value="${i}">${c.id} · ${c.title}</option>`).join("");$("#pal").innerHTML=`<input id="psearch" placeholder="Search steps" spellcheck="false"><div id="plist"></div>`;gen("When a key-only user logs in by password, check where from, ask me, then disable the account, block the IP and tell #soc");drawPal("")}
 if(S.tc!=null){$("#tcase").value=S.tc;S.tc=null}
 drawFlow();drawInsp()}
function drawPal(q){q=q.toLowerCase();$("#plist").innerHTML=CAT.map(([g,items])=>{const f=items.filter(x=>!q||(x[1]+x[2]).toLowerCase().includes(q));return f.length?`<h5>${g}</h5>`+f.map(x=>`<button data-add="${x[0]}"><i>${x[3]}</i><span>${x[1]}<small>${x[2]}</small></span></button>`).join(""):""}).join("")}
$("#pal").addEventListener("input",e=>{if(e.target.id==="psearch")drawPal(e.target.value)});
$("#pal").addEventListener("click",e=>{const b=e.target.closest("[data-add]");if(!b)return;const k=b.dataset.add;if(k==="trigger"&&FL.nodes.some(n=>n.k==="trigger"))return toast("One trigger per automation");const sel=nodeById(FL.sel)||FL.nodes[FL.nodes.length-1];const n=mk(k,sel?sel.x+262:30,sel?sel.y+(FL.edges.some(e=>e.a===sel.id)?150:0):90);if(sel&&!sel.k.match(/end/)){const used=FL.edges.filter(e=>e.a===sel.id).map(e=>e.l);const l=sel.k==="cond"?(used.includes("yes")?"no":"yes"):"";if(sel.k==="cond"||!used.length)connect(sel,n,l)}FL.sel=n.id;drawFlow();drawInsp()});
function drawFlow(){const cin=$("#cin");cin.querySelectorAll(".nd").forEach(n=>n.remove());
 FL.nodes.forEach(n=>{const d=document.createElement("div");d.className="nd "+(n.k==="trigger"?"t ":"")+(FL.sel===n.id?"sel ":"")+(n.state||"");d.dataset.id=n.id;d.style.left=n.x+"px";d.style.top=n.y+"px";const K=KIND[n.k];d.innerHTML=`<div class="k mono"><span>${K.g}</span><em>${K.ic}</em></div><b>${K.t}</b><p>${esc(expl(n).slice(0,86))}${expl(n).length>86?"…":""}</p>`;cin.appendChild(d)});drawEdges()}
function drawEdges(){const s=$("#edges");s.innerHTML=FL.edges.map(e=>{const a=nodeById(e.a),b=nodeById(e.b);if(!a||!b)return"";const x1=a.x+224,y1=a.y+38,x2=b.x,y2=b.y+38,dx=Math.max(40,Math.abs(x2-x1)/2),on=a.state==="ok"&&(b.state==="ok"||b.state==="run");return`<path d="M${x1},${y1} C${x1+dx},${y1} ${x2-dx},${y2} ${x2},${y2}" fill="none" stroke="${on?"#ffb814":"rgba(226,232,244,.5)"}" stroke-width="${on?2.4:1.4}"/>${e.l?`<text x="${(x1+x2)/2}" y="${(y1+y2)/2-8}" fill="${e.l==="yes"?"#58d68d":"#ff4d63"}" font-family="Martian Mono Variable,monospace" font-size="10" letter-spacing="2" text-anchor="middle">${e.l.toUpperCase()}</text>`:""}`}).join("")}
// drag + select
let DR=null;$("#cin").addEventListener("pointerdown",e=>{const d=e.target.closest(".nd");if(!d)return;const n=nodeById(d.dataset.id);FL.sel=n.id;$$("#cin .nd").forEach(x=>x.classList.toggle("sel",x===d));drawInsp();DR={n,ox:e.clientX-n.x,oy:e.clientY-n.y,el:d};d.setPointerCapture(e.pointerId)});
$("#cin").addEventListener("pointermove",e=>{if(!DR)return;DR.n.x=Math.max(0,e.clientX-DR.ox);DR.n.y=Math.max(0,e.clientY-DR.oy);DR.el.style.left=DR.n.x+"px";DR.el.style.top=DR.n.y+"px";drawEdges()});
addEventListener("pointerup",()=>{DR=null});
// inspector
function userKeyOnly(u,ip){const o=EV.filter(e=>e.user===u&&e.result==="Accepted"&&e.ip!==ip);return o.length>0&&o.every(e=>e.method==="publickey")}
function guard(){const out=[];FL.nodes.forEach(n=>{if(DESTR.has(n.k)&&!upstream(n).some(u=>u.k==="approve"))out.push({n,msg:`"${KIND[n.k].t}" can run with nobody's approval.`})});if(!FL.nodes.some(n=>n.k==="trigger"))out.push({msg:"There is no trigger."});return out}
function backtest(){const m=EV.filter(e=>e.result==="Accepted"&&e.method==="password"&&userKeyOnly(e.user,e.ip));return{fires:m.length,users:[...new Set(m.map(e=>e.user))],ips:[...new Set(m.map(e=>e.ip))],events:m}}
function drawInsp(){const n=nodeById(FL.sel),el=$("#insp");const tabs=`<div class="tabs2 mono"><button data-t="step" class="${INS==="step"?"on":""}">Step</button><button data-t="data" class="${INS==="data"?"on":""}">Data</button><button data-t="review" class="${INS==="review"?"on":""}">Review</button></div>`;
 if(INS==="data"){const dn=nodeById(FL.sel);el.innerHTML=tabs+(dn?`<div class="mono" style="color:var(--acid)">${KIND[dn.k].t}</div><div class="mono" style="color:var(--paper3);margin:14px 0 6px">Input</div><pre class="dpre">${esc(dn.inp?JSON.stringify(JSON.parse(dn.inp),null,1):"Run a test to see what flowed in.")}</pre><div class="mono" style="color:var(--paper3);margin:14px 0 6px">Output</div><pre class="dpre">${esc(dn.out||"Run a test to see what this step produced.")}</pre>`:"<p style=\"color:var(--paper3)\">Select a step.</p>");return}
 if(INS==="review"){const gd=guard(),bt=backtest(),destr=FL.nodes.filter(x=>DESTR.has(x.k));
  el.innerHTML=tabs+`<div class="mono" style="color:var(--paper3)">Backtest on the real log</div><div class="stat3"><div><b>${bt.fires}</b><span class="mono">fires</span></div><div><b>${bt.users.length}</b><span class="mono">accounts</span></div><div><b>${bt.ips.length}</b><span class="mono">IPs</span></div></div><p style="color:var(--paper2);font-size:14px">${bt.fires?`This flow would have started ${bt.fires} time${bt.fires>1?"s":""} in these ${EV.length} events, at ${bt.events.map(e=>hm(e.t)).join(", ")}Z. It would touch ${bt.users.join(", ")} and ${bt.ips.join(", ")}. Nothing else.`:"It never fires on this data."}</p>
  <div class="mono" style="color:var(--paper3);margin-top:20px">Guardrails</div>${gd.length?gd.map(x=>`<div class="expl" style="border-color:var(--ember);background:rgba(255,77,99,.08)">${x.msg}${x.n?` <button class="btn sm" style="margin-top:8px" data-fix="${x.n.id}">Add an approval before it</button>`:""}</div>`).join(""):'<div class="expl">All destructive steps sit behind an approval. Safe to publish.</div>'}
  <div class="mono" style="color:var(--paper3);margin-top:20px">If it goes wrong, undo plan</div>${destr.length?destr.map(x=>`<div class="kvr" style="grid-template-columns:130px 1fr"><span class="mono">${KIND[x.k].t}</span><span>${{disable:"Re-enable the account",block:"Remove the firewall rule",reset:"Nothing to undo"}[x.k]}</span></div>`).join(""):'<p style="color:var(--paper3);font-size:14px">No destructive steps.</p>'}
  <div class="mono" style="color:var(--paper3);margin-top:20px">Versions</div>${LS.versions.length?LS.versions.slice().reverse().map(v=>`<div class="kvr" style="grid-template-columns:50px 1fr"><span class="mono" style="color:var(--acid)">v${v.v}</span><span>${v.at}, ${v.n} steps</span></div>`).join(""):'<p style="color:var(--paper3);font-size:14px">Nothing published yet.</p>'}`;return}
 if(!n){el.innerHTML=tabs+'<p style="color:var(--paper3)">Select a step.</p>';return}
 const K=KIND[n.k],c=n.cfg,f=(l,i)=>`<div class="fld"><label class="mono">${l}</label>${i}</div>`;let form="";
 if(n.k==="trigger")form=f("Signal",`<select data-c="sig">${detections().map(d=>`<option ${c.sig===d.title?"selected":""}>${d.title}</option>`).join("")}</select>`);
 if(n.k==="cond")form=f("Go down yes when",`<select data-c="pred">${Object.entries(PRED).map(([k,v])=>`<option value="${k}" ${c.pred===k?"selected":""}>${v}</option>`).join("")}</select>`);
 if(n.k==="approve")form=f("Who approves",`<input data-c="who" value="${esc(c.who)}">`);
 if(n.k==="slack")form=f("Channel",`<input data-c="chan" value="${esc(c.chan)}">`)+f("Message",`<textarea data-c="msg" rows="3">${esc(c.msg)}</textarea>`);
 if(n.k==="disable")form=f("Host",`<input data-c="host" value="${esc(c.host)}">`);
 if(n.k==="block")form=f("Where",`<input data-c="where" value="${esc(c.where)}">`);
 if(n.k==="ticket")form=f("System",`<input data-c="sys" value="${esc(c.sys)}">`);
 if(!form&&FIELDS[n.k])form=FIELDS[n.k].map(([k,l,t])=>f(l,t==="textarea"?`<textarea data-c="${k}" rows="3">${esc(c[k]||"")}</textarea>`:`<input data-c="${k}" value="${esc(c[k]||"")}">`)).join("");
 const warn=DESTR.has(n.k)&&!upstream(n).some(u=>u.k==="approve")?`<div class="expl" style="border-color:var(--ember);background:rgba(255,77,99,.08)">Destructive, and nothing asks a human first. <button class="btn sm" style="margin-top:8px" data-fix="${n.id}">Add an approval</button></div>`:"";
 el.innerHTML=tabs+`<div class="mono" style="color:var(--acid)">${K.g}</div><div style="font:800 26px/1 var(--disp);font-stretch:66%;text-transform:uppercase;margin:6px 0 4px">${K.t}</div><div class="expl">${expl(n)}</div>${warn}${form}${n.k!=="trigger"?`<button class="btn sm" data-del="${n.id}" style="margin-top:10px">Remove step</button>`:""}`}
$("#insp").addEventListener("click",e=>{const t=e.target.closest("[data-t]");if(t){INS=t.dataset.t;drawInsp();return}const x=e.target.closest("[data-del]");if(x){FL.nodes=FL.nodes.filter(n=>n.id!==x.dataset.del);FL.edges=FL.edges.filter(q=>q.a!==x.dataset.del&&q.b!==x.dataset.del);FL.sel=null;drawFlow();drawInsp();return}const fx=e.target.closest("[data-fix]");if(fx){const n=nodeById(fx.dataset.fix),inc=FL.edges.filter(q=>q.b===n.id),a=mk("approve",n.x-30,n.y-120);inc.forEach(q=>{q.b=a.id});connect(a,n);FL.sel=a.id;drawFlow();drawInsp();toast("Approval added in front of "+KIND[n.k].t)}});
$("#insp").addEventListener("input",e=>{const k=e.target.dataset.c;if(!k)return;const n=nodeById(FL.sel);n.cfg[k]=e.target.value;if(e.target.tagName==="SELECT")drawFlow();else{const d=$(`.nd[data-id="${n.id}"] p`);if(d)d.textContent=expl(n).slice(0,86)}});
$("#gen").addEventListener("keydown",e=>{if(e.key==="Enter"&&e.target.value.trim()){gen(e.target.value);drawFlow();drawInsp();toast("Built "+FL.nodes.length+" steps from your sentence")}});
$("#bt-back").onclick=()=>{INS="review";drawInsp()};
$("#bt-pub").onclick=()=>{const gd=guard();if(gd.length){INS="review";drawInsp();toast("Fix the guardrails first");return}const v=LS.versions.length+1;LS.versions.push({v,at:new Date().toTimeString().slice(0,5),n:FL.nodes.length});save();$("#fstate").textContent="Live v"+v;$("#fstate").className="pill p-high";INS="review";drawInsp();toast("Published v"+v+". Dry run only: no integrations connected.")};
$("#fname").oninput=()=>{$("#fstate").textContent="Pre-launch";$("#fstate").className="pill p-med"};
// execution
const ctxFor=i=>{const c=CASES[i];if(i===0)return{case:c.id,user:"bob.johnson",ip:MOS,result:"Accepted",method:"password",time:hm(acc.t)};if(i===1)return{case:c.id,user:"root",ip:CN,result:"Failed",method:"password",time:hm(china[0].t)};return{case:c.id,user:"frank.smith",ip:MOS,result:"Failed",method:"password",time:hm(moscow.find(e=>e.user==="frank.smith").t)}};
const fmt=(s,x)=>s.replace(/\{(\w+)\}/g,(_,k)=>x[k]??"?");
function logRow(t,title,text,ms,bad){const d=document.createElement("div");d.className="l"+(bad?" bad":"");d.innerHTML=`<span>${t}</span><b>${esc(title)}</b><span>${text}</span><span>${ms}</span>`;$("#runlog").appendChild(d);d.scrollIntoView({block:"nearest"});return d}
async function exec1(n,x){const c=n.cfg;switch(n.k){
 case"trigger":return{text:`Signal "${c.sig}" for <b>${x.user}</b> from <b>${x.ip}</b> at ${x.time}Z. Case ${x.case} attached.`};
 case"enrich":{const g0=GEO[x.ip]||{};x.city=g0.city;x.country=g0.c;return{text:`${x.ip} is in <b>${g0.city==="unknown"?g0.c:g0.city+", "+g0.c}</b>.`}}
 case"query":{const r=run(`tag=linux-auth grep "${x.ip}" | count by user`);return{text:`${x.ip} touched ${r.rows.length} accounts: ${r.rows.map(q=>q.user+" ("+q.count+")").join(", ")}.`}}
 case"intel":return{text:"No listing in the demo feed. Reputation unknown (simulated)."};
 case"cond":{let yes=false,why="";if(c.pred==="keyonly"){const ko=userKeyOnly(x.user,x.ip);yes=ko&&x.method==="password"&&x.result==="Accepted";why=!ko?`${x.user} has no key-only history`:x.result!=="Accepted"?"the attempt failed":"yes: a key-only user, password login"}
  if(c.pred==="geo"){const cs=EV.filter(e=>e.user===x.user&&e.result==="Accepted").map(e=>e.country),usual=cs.sort((a,b)=>cs.filter(q=>q===b).length-cs.filter(q=>q===a).length)[0];yes=x.result==="Accepted"&&x.country&&x.country!==usual;why=`usual country ${usual||"unknown"}, this one ${x.country}`}
  if(c.pred==="burst"){const n0=EV.filter(e=>e.ip===x.ip&&e.result==="Failed"&&e.t<=EV.find(q=>hm(q.t)===x.time&&q.ip===x.ip).t).length;yes=n0>10;why=n0+" failures so far"}
  return{text:`${yes?"<b style='color:#58d68d'>YES</b>":"<b style='color:#ff4d63'>NO</b>"}: ${why}.`,branch:yes?"yes":"no"}}
 case"approve":return{text:"Waiting for "+esc(c.who)+"…",approve:true};
 case"disable":return{text:`(dry run) Locked <b>${x.user}</b> on ${c.host}. Undo: re-enable.`};
 case"block":return{text:`(dry run) Dropped <b>${x.ip}</b> at the ${c.where.toLowerCase()}. Undo: remove rule.`};
 case"reset":return{text:`(dry run) ${x.user} must set a new password at next login.`};
 case"slack":return{text:`(dry run) ${esc(c.chan)}: "${esc(fmt(c.msg,x))}"`};
 case"ticket":return{text:`(dry run) Ticket opened in ${esc(c.sys)} with the timeline and ${lineNo(acc)?"evidence":""} attached.`};
 case"end":return{text:"Nothing to protect. Stopped with no changes."}}}
$("#bt-run").onclick=async()=>{if(RUNNING)return;const tr=FL.nodes.find(n=>n.k==="trigger");if(!tr)return toast("Add a trigger first");RUNNING=true;FL.nodes.forEach(n=>n.state="");$("#runlog").innerHTML="";drawFlow();const x=ctxFor(+$("#tcase").value),T=performance.now();let cur2=tr,steps=0,denied=false;
 const visited=new Set;while(cur2&&!visited.has(cur2.id)){visited.add(cur2.id);cur2.state="run";drawFlow();await sleep(520);const t0=performance.now();const r=await exec1(cur2,x);let row;
  if(r.approve){row=logRow(new Date().toTimeString().slice(0,8),KIND[cur2.k].t,r.text+` <span class="apr"><button class="btn sm pri" data-ap="1">Approve</button><button class="btn sm" data-ap="0">Deny</button></span>`,"…");const ok=await new Promise(res=>{row.querySelector(".apr").onclick=e=>{const b=e.target.closest("[data-ap]");if(b)res(b.dataset.ap==="1")}});row.children[2].innerHTML=ok?"Approved by you (simulated approver).":"Denied. Run stopped.";row.children[3].textContent=Math.round(performance.now()-t0)+"ms";if(!ok){cur2.state="stop";denied=true;drawFlow();break}}
  else logRow(new Date().toTimeString().slice(0,8),KIND[cur2.k].t,r.text,Math.round(performance.now()-t0)+" ms");
  cur2.state="ok";steps++;drawFlow();const out=FL.edges.filter(e=>e.a===cur2.id);const e2=r.branch?out.find(e=>e.l===r.branch):out[0];cur2=e2?nodeById(e2.b):null}
 FL.nodes.forEach(n=>{if(!n.state)n.state="skip"});drawFlow();logRow("DONE","Summary",denied?"Stopped by approver. 0 changes.":`${steps} steps in ${Math.round(performance.now()-T)} ms. <b>0 real changes</b>: this is a dry run, nothing left this page.`,"");RUNNING=false;setTimeout(()=>{FL.nodes.forEach(n=>n.state="");drawFlow()},6000)};
// ================= go =================
addEventListener("resize",()=>{size()});size();requestAnimationFrame(frame);
$("#v-cases").addEventListener("mouseleave",()=>{mpx=-1});
route();
