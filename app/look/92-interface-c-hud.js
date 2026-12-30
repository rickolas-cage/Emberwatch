// What stands round the picture: the carved rail along the foot of the view, the
// compass, the dial of the watches, and, once somebody has a life to lose, their
// face in its niche with three vials beside it. Nothing here decides anything.
// It reads the city and the life and draws what it finds.
const {Relief,canvas:toCanvas,noise,hash}=LOOK.kit, HUDX=LOOK.hud={}, el=(cls,html='',tag='div')=>{ const e=document.createElement(tag); e.className=cls; e.innerHTML=html; return e; }, clamp=(v,a,b)=>v<a?a:v>b?b:v;
const life=()=>{ const X=globalThis.EMBER?.life; return X&&X.state()?X:null; };
const root=el('vn-hud'); root.setAttribute('aria-hidden','true');
root.innerHTML='<i class="vn-rail"></i><i class="vn-pier vn-left"></i><i class="vn-pier vn-right"></i><div class="vn-compass"><canvas width="312" height="28"></canvas></div><div class="vn-dial"><canvas width="66" height="66"></canvas><b></b></div><div class="vn-face"><i></i></div><div class="vn-ward"><i></i><b></b><i></i></div>';
document.body.prepend(root); const q=s=>root.querySelector(s);
// How much of it: the choice is kept, and sits with the other display choices in the menu.
const KEEP='emberwatch.interface.v1'; let slim=false; try{ slim=localStorage.getItem(KEEP)==='slim'; }catch{}
const slimBtn=document.getElementById('hudBtn'); const sizeUp=()=>{ document.body.classList.toggle('hud-slim',slim); if(slimBtn)slimBtn.textContent='❖ frame round the view · '+(slim?'slim':'carved'); };
if(slimBtn)slimBtn.onclick=()=>{ slim=!slim; try{ localStorage.setItem(KEEP,slim?'slim':'carved'); }catch{} sizeUp(); }; sizeUp();

// ---- the compass ---------------------------------------------------------------------------
// +Z is north and +X is east, as the residents have it when they give directions.
const cg=q('.vn-compass canvas').getContext('2d'), CW=312, CH=28, SPAN=1.9; let lastYaw=99, lastX=1e9, lastZ=1e9, lastMarks=0, marks=[];
const WAYS=[['N',0,1],['NE',1,1],['E',1,0],['SE',1,-1],['S',0,-1],['SW',-1,-1],['W',-1,0],['NW',-1,1]];
const off=(dx,dz)=>{ const f=Math.atan2(-Math.sin(yaw),-Math.cos(yaw)),a=Math.atan2(dx,dz); return -Math.atan2(Math.sin(a-f),Math.cos(a-f)); };   // radians to the right of where you look
function findMarks(){ marks=VANETH_LANDMARKS.map(p=>({x:p.x,z:p.z,n:p.name.replace(/^The /,''),c:'#d8b45c',k:0})); const X=life(); if(X){ const S=X.state(),h=S.home&&X.World.door(S.home); if(h)marks.push({x:h.x,z:h.z,n:'Home',c:'#8fe08a',k:1}); for(const j of S.jobs)if(j.x!==undefined&&!j.have)marks.push({x:j.x,z:j.z,n:'Work',c:'#ff9a3d',k:2}); } }
function compass(){
  if(performance.now()-lastMarks>2500){ lastMarks=performance.now(); findMarks(); lastYaw=99; }
  if(Math.abs(yaw-lastYaw)<.004&&Math.abs(player.x-lastX)+Math.abs(player.z-lastZ)<.6)return; lastYaw=yaw; lastX=player.x; lastZ=player.z;
  const g=cg,X=a=>CW/2+a/SPAN*CW; g.fillStyle='#0a0812'; g.fillRect(0,0,CW,CH); const b=g.createLinearGradient(0,0,0,CH); b.addColorStop(0,'rgba(0,0,0,.6)'); b.addColorStop(.4,'rgba(86,74,120,.28)'); b.addColorStop(1,'rgba(0,0,0,.25)'); g.fillStyle=b; g.fillRect(0,0,CW,CH);
  g.fillStyle='#8d7a52'; const f=Math.atan2(-Math.sin(yaw),-Math.cos(yaw)),step=Math.PI/24; for(let i=Math.ceil((f-SPAN/2)/step);i*step<f+SPAN/2;i++){ const x=Math.round(X(-(i*step-f))),long=((i%6)+6)%6===0; g.fillRect(x,0,1,long?7:3); g.fillRect(x,CH-(long?4:2),1,long?4:2); }
  g.textAlign='center'; g.textBaseline='alphabetic'; for(const [n,x,z] of WAYS){ const a=off(x,z); if(Math.abs(a)>SPAN/2+.1)continue; const big=n.length===1; g.font=(big?'21px':'13px')+' "Vaneth Cut",Georgia,serif'; const px=Math.round(X(a)); g.fillStyle='#000'; g.fillText(n,px+1,big?23:21); g.fillStyle=n==='N'?'#ff8a5c':big?'#f2dc9a':'#b9a678'; g.fillText(n,px,big?22:20); }
  for(const m of marks){ const dx=m.x-player.x,dz=m.z-player.z,d=Math.hypot(dx,dz); if(d<9||d>(m.k?900:260))continue; const a=off(dx,dz); if(Math.abs(a)>SPAN/2)continue; const x=Math.round(X(a)),s=m.k?5:clamp(5.4-d/80,2.4,4.6); g.fillStyle='#000'; dia(x+1,8,s+1.6); g.fillStyle=m.c; dia(x,7,s); }
  const v=g.createLinearGradient(0,0,CW,0); v.addColorStop(0,'rgba(5,4,9,.95)'); v.addColorStop(.2,'rgba(5,4,9,0)'); v.addColorStop(.8,'rgba(5,4,9,0)'); v.addColorStop(1,'rgba(5,4,9,.95)'); g.fillStyle=v; g.fillRect(0,0,CW,CH);
  function dia(x,y,s){ g.beginPath(); g.moveTo(x,y-s); g.lineTo(x+s*.8,y); g.lineTo(x,y+s); g.lineTo(x-s*.8,y); g.fill(); } }

// ---- the dial: a small sky with the moon crossing it, one crossing to a day -----------------
const dg=q('.vn-dial canvas').getContext('2d'), dayMark=q('.vn-dial b'), SKIES={ labour:[[58,34,66],[196,104,122]], market:[[70,20,20],[244,122,40]], still:[[14,10,48],[74,62,176]], ember:[[34,6,10],[178,34,20]] }; let dialAt=-9;
const mix=(a,b,k)=>a.map((v,i)=>v+(b[i]-v)*k);
function dial(t){ if(t-dialAt<1.6)return; dialAt=t; const i=Math.max(0,watchIndex),k=((t+watchOffset)/WATCH_SECONDS)%1,A=SKIES[WATCHES[i].id],B=SKIES[WATCHES[(i+1)%4].id],e=clamp((k-.82)/.18,0,1),lo=mix(A[1],B[1],e),hi=mix(A[0],B[0],e), im=dg.createImageData(66,66),D=im.data,all=(i+k)/4, ma=Math.PI*(1.06-all*1.12),mx=32+Math.cos(ma)*19,my=40-Math.sin(ma)*25;
  for(let y=0;y<66;y++)for(let x=0;x<66;x++){ const d=Math.hypot(x-31.5,y-31.5); if(d>27)continue; const o=(y*66+x)*4, cloud=noise(x+t*.06,y*2.2,11,66,5), step=Math.round((clamp((y-6)/40,0,1)+(cloud-.5)*.5)*7+(hash(x,y,3)-.5)*.5)/7; let c=mix(hi,lo,clamp(step,0,1)); if(hash(x,y,8)>.985&&y<30)c=[220,214,240]; const md=Math.hypot(x-mx,y-my); if(md<6.6){ const crater=noise(x-mx+20,y-my+20,3,60,4); c=crater>.62?[176,170,190]:x-mx+y-my>5?[186,178,196]:[244,238,226]; } else if(md<10)c=mix(c,[230,224,255],.32);
    const u=x-31.5, spire=[[0,24,3],[-9,12,2],[8,14,2.4],[-16,8,3],[17,8,3],[-22,5,3]].some(([sx,h,w])=>{ const v=h-(56-10-y); return Math.abs(u-sx)<Math.min(w,Math.max(0,(v)*.34)); }); if(y>46-((x>>2)*7%5)||spire)c=hash(x>>1,y>>1,6)>.93&&y>40?[255,190,96]:[9,7,14]; if(d>25.4)c=mix(c,[0,0,0],.5); D[o]=c[0]; D[o+1]=c[1]; D[o+2]=c[2]; D[o+3]=255; }
  dg.putImageData(im,0,0); for(let j=0;j<4;j++){ const a=Math.PI*(1.2+j*.2); }
  const X=life(); const s=X?'Day '+X.state().day:''; if(dayMark.textContent!==s)dayMark.textContent=s; }

// ---- the ward, cut into the air as you cross into it ------------------------------------------
const wardEl=document.getElementById('wayfinderWard'), wardBig=q('.vn-ward'); let wardWas=wardEl?.textContent, wardAt_=-99, wardT=0; const cut=new Map();
// Whatever else is being said is let finish first, and if you have gone by then, so has the name.
const toastEl=document.getElementById('gameToast'), saying=()=>toastEl.classList.contains('show')||!!document.querySelector('.life-title.on,#opTip.on,#opTrack.done'); let wardWait=0, under='';
// What is written large starts below the note, however long the note is.
function clearOfNote(){ const v=toastEl.classList.contains('show')?toastEl.offsetTop+toastEl.offsetHeight+4+'px':'0px'; if(v!==under)document.body.style.setProperty('--under',under=v); }
function ward(t){ const w=wardEl?.textContent; if(!w||w===wardWas){ wardWait=0; return; } if(t<3){ wardWas=w; return; } if(!wardWait)wardWait=t; if(saying()){ if(t-wardWait>7){ wardWas=w; wardWait=0; } return; } wardWas=w; wardWait=0; if(t-(cut.get(w)??-999)<75||t-wardAt_<9)return; cut.set(w,t); wardAt_=t; wardBig.querySelector('b').textContent=w; wardBig.classList.remove('on'); void wardBig.offsetWidth; wardBig.classList.add('on'); clearTimeout(wardT); wardT=setTimeout(()=>wardBig.classList.remove('on'),4300); }
// The note under a watch's name is said when the bell goes, and then put away. If the bell
// has just said it aloud, once is enough.
const watchEl=document.getElementById('wayfinderWatch'); let watchWas='', watchT=0;
function bell(){ const w=watchEl?.textContent; if(!w||w===watchWas)return; watchWas=w; setTimeout(note,700); }
function note(){ const said=watchEl.lastChild?.textContent; if(said&&toastEl.textContent.includes(said))return; watchEl.classList.add('new'); clearTimeout(watchT); watchT=setTimeout(()=>watchEl.classList.remove('new'),9000); }

// ---- the face -----------------------------------------------------------------------------------
// You, as the Cold Assay left you: sewn up twice, hooded against the weather. It
// is painted again whenever it has something new to feel, and each look is kept.
const SKIN=['#1a101a','#38262f','#604650','#8c6c68','#b4937f','#d2b293','#e8d3b0','#fbf0d2'], HOOD=['#07050d','#100c1a','#1c1630','#2b2146','#3e3162','#574884','#7767a6','#a595cc'], HAIR=['#0a0708','#181110','#2b1f1a','#443228','#604a38','#80664c','#a08464','#c4a886'];
const looks=new Map(), W=54, H=64;
function paint(s){   // s: hurt 0-4, thin 0-2, fear 0-2, tired 0-2, tint 0-2, look -1..1, shut, hit, sky
  const r=new Relief(W,H,{seed:91,wear:.5,tone}), cx=27, cy=33, wide=12-s.thin*.8, open=s.hit?2.6:s.fear*1.1, ramps={};
  function tone(x,y,k){ if(k===12){ let v=.3; const a=Math.abs(x-cx); const ey=30.6; v-=Math.max(0,1-Math.hypot((a-4.6)/3.4,(y-ey-1.8)/2.4))*(1.1+s.tired*.9); v-=Math.max(0,1-Math.hypot((a-6.6)/3,(y-39)/5))*(.6+s.thin*1.35); if(s.hurt>2)v-=Math.max(0,1-Math.hypot((x-cx-5)/4,(y-36)/4))*1.4; v-=clamp((y-44)*.12,0,1.4); v-=clamp((22-y)*.18,0,1.6); return v; } if(k===6&&y<56)return -1.5; if(k===13)return -clamp((y-40)*.03,-.2,1)-(Math.abs(x-cx)<11&&y>19&&y<48?1.4:0); return 0; }
  // the hood, the collar and the dark inside it
  r.ball(cx,30,21.5,27,0,13,15).ball(cx,33,16,19.5,16.5,11,.4).ball(cx,69,29,20,4,13,12); for(const e of [-1,1])r.limb(cx+e*14,11,cx+e*20.4,42,2.6,4.6,10,13).limb(cx+e*18.4,44,cx+e*4,56,4.4,2.6,15,13).limb(cx+e*9.8,17,cx+e*12.2,38,2.4,1.2,17.4,14); r.limb(cx,5.5,cx,1.5,4,2,6,13);
  // the head
  r.ball(cx,cy+1,wide,15.4,18,12,8.4).limb(cx,45,cx,55,5,6,16,12).ball(cx,cy+11.4,5.4,4.4,20.6,12,4).ball(cx,cy-9,8.6,6,20.4,12,5); for(const e of [-1,1])r.ball(cx+e*6.1,cy+3.6-s.thin*.6,3.1,2.2,24.6-s.thin*.3,12,2.2);
  // brow, nose, mouth
  const lift=s.fear*1.1-(s.hit?1.6:0)+(s.tint===2?.6:0); for(const e of [-1,1])r.limb(cx+e*2,cy-5.4-lift*.9,cx+e*8.2,cy-5.6+lift*.5+(s.hit?-.4:0),1.4,1,27.2,14,.8);
  r.limb(cx,cy-4,cx+.4,cy+3.6,1.3,1.9,25.4,12,1.2).ball(cx-1.7,cy+4,1.2,1,26,12,1).ball(cx+2.2,cy+4,1.2,1,26,12,1).ball(cx-1.1,cy+5,.7,.6,29,11,0).ball(cx+1.6,cy+5,.7,.6,29,11,0);
  if(open>.5){ r.ball(cx,cy+9.4,3.6+(s.hit?1.4:0),1+open*.62,30,11,0); r.limb(cx-2.6,cy+8.9-open*.4,cx+2.6,cy+8.9-open*.4,.7,.7,31,9,.3); if(s.hit)r.limb(cx-2.6,cy+9.8+open*.35,cx+2.6,cy+9.8+open*.35,.6,.6,31,9,.3); }
  else { const g=s.tint===2?1.5:s.hurt>1||s.thin?-.9:0; r.limb(cx-3.8,cy+9-g,cx,cy+9.3,.55,.8,30,11,0).limb(cx,cy+9.3,cx+3.8,cy+9-g*(s.tint===2?.2:1),.8,.55,30,11,0).limb(cx-2.4,cy+11,cx+2.4,cy+11,.9,.9,25.8,12,1); }
  // eyes
  for(const e of [-1,1]){ const x=cx+e*4.6,y=cy-2.4,lid=s.shut||s.hit?0:1.45+s.fear*.62-s.tired*.42-(s.tint===2&&e>0?.7:s.tint?.35:0); r.ball(x,y,3.2,2.5,28,11,0); if(lid<.35)r.limb(x-2.4,y+.5,x+2.4,y+.7,.9,.9,29.4,12,.6); else { r.ball(x,y+.2,2.6,lid,29,9,.2); const ix=x+s.look*1.15,ir=s.fear>1?.95:1.35; r.ball(ix,y+.2,ir,Math.min(ir,lid),30,8,.6).ball(ix,y+.2,.6,Math.min(.75,lid),31,11,0); } }
  // the Assay's needlework
  const sew=(x0,y0,x1,y1,n)=>{ r.limb(x0,y0,x1,y1,.5,.5,33,6,0); const a=Math.atan2(y1-y0,x1-x0)+Math.PI/2; for(let i=0;i<=n;i++){ const x=x0+(x1-x0)*i/n,y=y0+(y1-y0)*i/n; r.limb(x-Math.cos(a)*1.4,y-Math.sin(a)*1.4,x+Math.cos(a)*1.4,y+Math.sin(a)*1.4,.42,.42,34,11,0); } }; sew(cx-8,cy-10,cx-1.4,cy-8.4,4); sew(cx+7.4,cy+1,cx+5.6,cy+7.4,3);
  // blood, down from the brow, further every time
  if(s.hurt){ const run=(x,y,n,w)=>r.limb(x,y,x+(hash(x|0,n,3)-.5)*3,y+n,w,.5,35,6,.5); run(cx-6,cy-9,6+s.hurt*4,1.1); if(s.hurt>1){ run(cx+2.4,cy+5.4,5+s.hurt*2,.9); r.ball(cx-7,cy+3,2,1.5,35,6,.6); } if(s.hurt>2){ run(cx+6,cy-10,20,1.3); run(cx-1,cy-11,10,.9); r.ball(cx+8,cy+8,2.4,2,34,6,.8); } if(s.hurt>3){ run(cx-9,cy-2,18,1.5); run(cx+3.4,cy+10,8,1.2); r.ball(cx+4.6,cy-3,3.6,2.8,32,6,1); } }
  if(s.fear)for(const [x,y] of [[cx+8.4,cy-6],[cx-9,cy+1],[cx+9,cy+4]].slice(0,1+s.fear))r.limb(x,y,x,y+2,.5,1,36,15,.6);
  r.gem(cx,57,2.6,7,26);
  // a wall behind, and whatever the sky is doing to it
  r.each((x,y)=>[-20-(y%13<1||((x+(Math.floor(y/13)%2)*9)%18)<1?2:0),16]);
  const sky=s.sky, back=sky.map((c,i)=>Array.from({length:8},(_,n)=>c*(.12+n*.1))); const hex=n=>'#'+[0,1,2].map(i=>Math.round(clamp(back[i][n],0,255)).toString(16).padStart(2,'0')).join('');
  ramps[12]=SKIN; ramps[13]=HOOD; ramps[14]=HAIR; ramps[15]=['#5d8aa0','#7fb0c4','#9cc9d8','#b9dfe8','#d2eef2','#e6f8fa','#fff','#fff']; ramps[16]=Array.from({length:8},(_,n)=>hex(n)); const im=r.shade(ramps);
  // drink sits in the nose and cheeks; being cold and empty takes the colour out
  const D=im.data; for(let y=0;y<H;y++)for(let x=0;x<W;x++){ const i=(y*W+x)*4,k=r.m[y*W+x]; if(k!==12)continue; const a=Math.abs(x-cx); if(s.tint===2){ const w=clamp(1.1-Math.min(Math.hypot((x-cx-.4)/3.2,(y-cy-3.6)/3),Math.hypot((a-6.4)/4,(y-cy-4)/3.2)),0,.6); D[i]=clamp(D[i]+50*w,0,255); D[i+1]*=1-w*.7; D[i+2]*=1-w*.6; } if(s.tint===1){ D[i]*=.82; D[i+2]=clamp(D[i+2]*1.08,0,255); } if(s.hurt>2){ const w=clamp(1-Math.hypot((x-cx-5)/5,(y-cy-1)/4.5),0,.55); D[i]*=1-w*.4; D[i+1]*=1-w*.75; D[i+2]*=1-w*.2; } }
  return toCanvas(im,2); }
const faceEl=q('.vn-face'), faceIn=faceEl.firstElementChild; let faceKey='', hitUntil=0, blinkAt=4, glance=0, yawWas=0, bloodWas=null, feelAt=-1, feel=null;
HUDX.face=o=>paint({hurt:0,thin:0,fear:0,tired:0,tint:0,look:0,sky:[120,90,170],...o});
// Anything that hurts passes through L.hurt, and shows as less blood than a moment ago.
function face(t,X){
  const S=X.state(); if(bloodWas!==null&&S.blood<bloodWas-1.4){ hitUntil=t+.55; feelAt=-1; faceEl.classList.remove('struck'); void faceEl.offsetWidth; faceEl.classList.add('struck'); } bloodWas=S.blood;
  if(t-feelAt>.5){ feelAt=t; const b=S.blood/X.L.bloodMax(), d=S.drink||S.tipsy||0, sk=mix(...SKIES[currentWatch().id],.6); feel={hurt:b>.82?0:b>.6?1:b>.4?2:b>.2?3:4,thin:S.belly<12?2:S.belly<34?1:0,fear:S.nerve<14?2:S.nerve<38?1:0,tired:S.awake>7?2:S.awake>4?1:0,tint:X.FX.on('drunk')||X.FX.on('merry')||d>1?2:b<.3||S.belly<12?1:0,sky:sk.map(c=>Math.round(c/24)*24)}; }
  const turn=Math.atan2(Math.sin(yaw-yawWas),Math.cos(yaw-yawWas)); yawWas=yaw; glance+=((clamp(-turn*22,-1,1))-glance)*.14; let look=glance>.3?1:glance<-.3?-1:0; if(!look){ const p=t*.23%1; look=p>.86&&p<.9?-1:p>.93&&p<.97?1:0; }
  if(t>blinkAt+.13)blinkAt=t+2.2+Math.random()*4; const s={...feel,look,shut:t>blinkAt?1:0,hit:t<hitUntil?1:0}, key=JSON.stringify(s); if(key===faceKey)return; faceKey=key; let c=looks.get(key); if(!c){ c=paint(s); looks.set(key,c); if(looks.size>60)looks.delete(looks.keys().next().value); } faceIn.replaceChildren(c); }

// ---- the mark in the middle: a point, until there is something to put your hand to ------------
const cross=document.getElementById('cross'), hint=document.getElementById('interactHint'); let using=null;
let at=0; LIFE_HOOKS.late.push((t,dt)=>{ if(document.body.classList.contains('title-up'))return; const a=performance.now(); compass(); if(t-at>.1){ at=t; dial(t); clearOfNote(); ward(t); bell(); const u=hint.style.display==='block'; if(u!==using){ using=u; cross.classList.toggle('use',u); } }
  const X=life(); if(X&&!slim)face(t,X); HUDX.ms=(HUDX.ms||0)*.98+(performance.now()-a)*.02; });
document.fonts?.ready.then(()=>{ lastYaw=99; }); LOOK.report.hud=()=>({ms:+HUDX.ms.toFixed(3),looks:looks.size});
