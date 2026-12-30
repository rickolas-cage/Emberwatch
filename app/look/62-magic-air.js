// ---- what a fire gives off, and what comes to it ----------------------------------------------------
// Embers and a little smoke over the nearest fires, moths at the nearest lamps, and dust
// that only shows where there is light to show it. Nothing here is remembered from one
// frame to the next: every speck is worked out from the clock and its own number.
const TT=LOOK.fx.tile, SPOTS=18, spots=Array.from({length:SPOTS},()=>({x:0,y:0,z:0,s:1,h:0,tall:0,fire:false,d:0,c:0})); let used=0, picked=-9;
const EMB=[[1,.50,.13],[.62,.42,1],[.5,.95,.45]], frac=v=>v-Math.floor(v), hash=n=>frac(Math.sin(n*127.1)*43758.5453), at_=new THREE.Vector3();
const FIRES=[]; for(const f of LOOK.streets?.flames||[])if(f[3]>=.17)FIRES.push(f);
for(const q of lights){ const c=q.light?.color; if(!c||q.fire||q.base<1.2||c.r<.9||c.g<.28||c.g>.45)continue; q.light.getWorldPosition(at_); FIRES.push([at_.x,at_.y-.1,at_.z,.26+.10*Math.min(3,q.base),0,1]); }
const LAMPS=[]; for(const q of lights){ const c=q.light?.color; if(!c||q.fire||c.r<.8||c.g<.45||c.b>c.r)continue; q.light.getWorldPosition(at_); LAMPS.push([at_.x,at_.y,at_.z,1,0]); }
function choose(){ used=0; const R2=30*30, take=(list,fire,cap)=>{ const end=Math.min(SPOTS,used+cap); let n=used; for(const f of list){ const dx=f[0]-player.x, dz=f[2]-player.z, d=dx*dx+dz*dz; if(d>R2||Math.abs(f[1]-player.y-2)>9)continue; let i; if(n<end)i=n++; else { i=-1; let w=d; for(let k=used;k<end;k++)if(spots[k].d>w){ w=spots[k].d; i=k; } if(i<0)continue; } const o=spots[i]; o.x=f[0]; o.y=f[1]; o.z=f[2]; o.s=f[3]; o.c=f[4]|0; o.tall=f[5]||0; o.h=hash(f[0]*3.1+f[2]); o.fire=fire; o.d=d; } used=n; }; take(FIRES,true,8); take(LAMPS,false,10); }
LOOK.air=(t,dt,air)=>{ if(Math.abs(t-picked)>.8){ picked=t; choose(); } const plain=!!DETAIL.plain, wet=VISUAL_CANON.rain?.level||0, inside=!!activeInterior, cx=camera.position.x, cy=camera.position.y, cz=camera.position.z;
  if(!inside)for(let i=0;i<used;i++){ const o=spots[i], d=Math.hypot(o.x-cx,o.z-cz), k=Math.min(1,(30-d)/8); if(k<=0)continue;
    if(o.fire){ const c=EMB[o.c]||EMB[0], n=plain?2:5, z=Math.min(1,o.s*2.6), S=o.s*2.3;
      // a painted flame over the plain one: two tongues, never on the same drawing
      if(o.tall)for(let j=0;j<2;j++){ const q=t*(9+j*2)+o.h*30+j*1.4, b=j?.80:1; air.add(o.x+(j-.5)*.05*S+Math.sin(t*5+o.h*9+j)*.02,o.y+S*(.10+.03*Math.sin(t*7+j)),o.z,S*b*(1+.07*Math.sin(t*11+j*2+o.h*5)),1,j?.60:.34,j?.20:.07,(j?.62:.72)*k,TT.flameA+(q|0)%3,Math.sin(t*2.7+j*2+o.h*8)*.10,0,.35,0,1,0,.86); }
      for(let j=0;j<n;j++){ const q=frac(t*(.22+.05*j)+o.h+j*.37), w=q*q*.5; air.add(o.x+Math.sin(t*1.9+j*2.1+o.h*9)*.10*(.3+q)+w*.5,o.y+.10+q*(1.0+1.5*z),o.z+Math.cos(t*1.6+j*1.7+o.h*7)*.10*(.3+q)-w*.3,(.050-.034*q)*(.7+.6*z),c[0],c[1],c[2],(1-q)*k,TT.glow); }
      if(o.s>.25&&d<20&&!plain)for(let j=0;j<2;j++){ const q=frac(t*.17+o.h+j*.5); air.add(o.x+q*q*.7,o.y+.45+q*2.1,o.z-q*q*.4,.30+q*1.1,.16,.13,.17,Math.sin(q*Math.PI)*.20*k,j?TT.puffB:TT.puffA,o.h*6+q*1.5,0,1); } }
    else if(d<15&&wet<.3){ const n=o.h>.72?0:o.h>.3?1:2; for(let j=0;j<n;j++){ const p=o.h*40+j*17, a=t*(1.5+.6*j)+p+Math.sin(t*2.3+p)*.8, r=.30+.16*Math.sin(t*1.7+p)+.10*Math.sin(t*5.1+p); air.add(o.x+Math.cos(a)*r,o.y+.05+Math.sin(t*2.9+p)*.22,o.z+Math.sin(a)*r,.085,.95,.80,.55,.95*Math.min(1,(15-d)/5),TT.moth,Math.sin(t*3.1+p)*.7,0,.75,0,1,0,.22+.78*Math.abs(Math.sin(t*24+p))); } } }
  if(wet>.3)return; const n=plain?14:inside?26:40, B=inside?7:13, H=inside?2.6:4.6;
  for(let i=0;i<n;i++){ const h=hash(i+3), g=hash(i*1.7+11), e=hash(i*2.9+5), x=cx+(frac(h+t*.011*(1+g)-cx/B)-.5)*B, z=cz+(frac(g-t*.007*(1+h)-cz/B)-.5)*B, y=cy-1.4+frac(e-t*(.018+.016*g))*H+Math.sin(t*.8+i)*.06; let w=inside?.30:.05; if(!inside)for(let k=0;k<used;k++){ const o=spots[k], dx=o.x-x, dy=o.y-y, dz=o.z-z, d=dx*dx+dy*dy+dz*dz; if(d<30)w+=.9/(1+d*.6); }
    const m=Math.min(.62,w)*(.55+.45*Math.sin(t*.9+i*2.3)), warm=Math.min(1,w*1.6); air.add(x,y,z,.022+.02*h,.62+.38*warm,.62+.14*warm,.85-.45*warm,m,i%4?TT.glow:TT.flake,t*(h-.5)*2+i); } };
LOOK.report.air={fires:FIRES.length,lamps:LAMPS.length};
