// Things that move in the dark: the tenants. Ravens on the eaves, a cat or
// two, moths at the lamps, bats about the towers in the Still Hours, and the
// stone saints on the ridges, who only ever turn their heads when nobody is
// looking. Always about, always near wherever the player is.
const H=LOOK.haunts, W=H.world, E=H.eye, {TAU,sin,cos,hyp,max,min,clamp,mix,ease,wrap,rnd,any,glow,shadow}=H.kit;
const T=H.tenants={}, OFF=.001;
const claim=p=>{ p.used=true; return p; };
let T0=0;

// ---------- ravens ----------
const birds=T.birds=[];
const fold=(p,on)=>{ for(const k of[4,5,6,7])p.size(k,on?OFF:1); p.size(8,on?1:OFF); p.size(9,on?1:OFF); };
function perched(b){ const p=b.p; b.mode='perch'; fold(p,true); p.pitch=p.roll=0; p.x=b.at.x; p.y=b.at.y; p.z=b.at.z; b.next=T0+rnd(1.5,6); b.head=b.want=0; b.tilt=0; b.face=b.at.kind==='ridge'?W.yawTo(p.x,p.z):b.at.ry+rnd(-.7,.7); p.yaw=b.face; b.due=0; }
function fly(b,to,then,o={}){ const p=b.p; if(b.mode!=='fly')fold(p,false); b.mode='fly'; b.from=[p.x,p.y,p.z]; b.to=to; b.then=then; const d=hyp(to[0]-p.x,to[2]-p.z), lift=o.lift??clamp(d*.12,1,6); b.mid=[(p.x+to[0])/2+rnd(-.14,.14)*d,max(p.y,to[1])+lift,(p.z+to[2])/2+rnd(-.14,.14)*d]; b.k=0; b.secs=max(.9,(d+lift)/(o.speed||9.5)); b.ph=rnd(TAU); b.glide=!!o.land; p.roll=0; }
function wing(b,dt){ const p=b.p,k=b.k, land=b.glide?clamp((k-.72)/.28):0, beat=b.glide&&k>.45&&k<.8?.18:1; b.ph+=dt*(b.panic?21:mix(12,17,land)); const s=sin(b.ph), a=(s*.75+.12)*beat+(1-beat)*.12, c=sin(b.ph-.9)*.62*beat-(1-beat)*.1; p.set(4,-land*.3,0,a); p.set(5,0,0,c); p.set(6,-land*.3,0,-a); p.set(7,0,0,-c); p.set(3,land*.5,0,0); p.set(1,land*-.75,0,0,0,-s*.035*beat,0); p.set(2,land*.5,0,0); }
function moveBird(b,dt){ const p=b.p; b.k=min(1,b.k+dt/b.secs); const k=b.glide?1-(1-b.k)*(1-b.k)*(1-b.k*.35):b.k*(.55+.45*b.k), q=1-k, f=b.from,m=b.mid,t=b.to;
  const x=q*q*f[0]+2*q*k*m[0]+k*k*t[0],y=q*q*f[1]+2*q*k*m[1]+k*k*t[1],z=q*q*f[2]+2*q*k*m[2]+k*k*t[2]; const dx=x-p.x,dy=y-p.y,dz=z-p.z,h=hyp(dx,dz); if(h>1e-4){ const yaw=Math.atan2(dx,dz),turn=wrap(yaw-p.yaw); p.yaw+=turn*min(1,dt*9); p.roll=mix(p.roll,clamp(-turn*2.2,-.9,.9),min(1,dt*6)); p.pitch=mix(p.pitch,clamp(-Math.atan2(dy,h),-.8,.7),min(1,dt*7)); } p.x=x;p.y=y;p.z=z; wing(b,dt); p.touch(); if(b.k>=1){ const f=b.then; b.then=null; b.panic=false; f(b); } }
function burst(b,quiet){ const p=b.p; if(b.at)b.at.used=false; b.at=null; b.panic=true; const a=Math.atan2(p.x-E.x,p.z-E.z)+rnd(-.9,.9), r=rnd(45,80); p.y+=.05; fly(b,[p.x+sin(a)*r,p.y+rnd(14,26),p.z+cos(a)*r],gone,{speed:12.5,lift:3}); if(!quiet)H.voice.wings(p.x,p.y,p.z); if(rnd()<.4)H.voice.caw(p.x,p.y,p.z); }
function gone(b){ if(b.at)b.at.used=false; b.p.drop(); const i=birds.indexOf(b); if(i>=0)birds.splice(i,1); T.birdDue=T0+rnd(3,9); }
T.raven=(at,how)=>{ const p=H.take('raven'); if(!p)return null; const b={p,at,mode:'',born:T0}; p.s=rnd(1.25,1.6); claim(at); const hid=how!=='fly'&&W.hidden(at.x,at.y,at.z); if(hid){ p.x=at.x; perched(b); } else { const a=rnd(TAU),r=rnd(34,55); p.x=at.x+sin(a)*r; p.z=at.z+cos(a)*r; p.y=at.y+rnd(9,18); p.yaw=a+Math.PI; fly(b,[at.x,at.y,at.z],perched,{land:true,lift:-2}); } birds.push(b); return b; };
T.landed=b=>b.mode==='perch'; T.burst=burst;
function ravens(dt){ const want=8;
  if(T0>(T.birdDue||0)){ T.birdDue=T0+rnd(.6,1.6); const own=birds.filter(b=>!b.scene).length; if(own<want){ const l=W.around(E.x,E.z,13,46,q=>!q.used&&q.y<19); for(let i=0;i<5&&l.length;i++){ const at=any(l); if(birds.some(b=>b.at&&hyp(b.at.x-at.x,b.at.z-at.z)<1.1)||!W.sees(at.x,at.y+.2,at.z,1.5))continue; const b=T.raven(at); if(b)b.scene=null; break; } } }
  for(let i=birds.length-1;i>=0;i--){ const b=birds[i],p=b.p; if(b.mode==='fly'){ moveBird(b,dt); continue; }
    const dx=p.x-E.x,dz=p.z-E.z,d=hyp(dx,dz); if(!b.scene&&d>74){ if(W.hidden(p.x,p.y,p.z)||d>110)gone(b); continue; }
    if(!b.scene&&d<(p.y>5?5.2:7.5)&&T0-b.born>2){ for(const o of birds)if(o.mode==='perch'&&!o.scene&&hyp(o.p.x-p.x,o.p.z-p.z)<9)burst(o); continue; }
    if(b.hop!==undefined){ b.hop+=dt/.26; const k=min(1,b.hop); p.x=mix(b.h0[0],b.h1[0],k); p.z=mix(b.h0[1],b.h1[1],k); p.y=b.at.y+sin(k*Math.PI)*.16; p.pitch=-sin(k*TAU)*.2; if(k>=1){ b.hop=undefined; p.pitch=0; } p.touch(); }
    if(T0<b.due)continue; b.due=T0+(d<45?.05:.16);
    // it looks at you, then at nothing, then at you with the other eye
    if(T0>b.next){ b.next=T0+rnd(.5,4.5); const r=rnd(); b.want=r<.62?clamp(wrap(W.yawTo(p.x,p.z)-p.yaw)+(rnd()<.5?.55:-.55)*(d<16?.4:1),-2.1,2.1):rnd(-1.6,1.6); b.nod=rnd(-.35,.5); b.cock=rnd(-.4,.4);
      if(r>.9&&b.at.kind==='eave'&&!b.scene){ const f=b.at.ry,s=rnd()<.5?1:-1; b.off=(b.off||0)+s*.34; if(Math.abs(b.off)<.7){ b.h0=[p.x,p.z]; b.h1=[p.x+cos(f)*s*.34,p.z-sin(f)*s*.34]; b.hop=0; } else b.off-=s*.34; } if(r<.05&&d<34)H.voice.caw(p.x,p.y,p.z); }
    if(b.nod!==undefined){ b.head+=(b.want-b.head)*.55; b.tilt+=(b.cock-b.tilt)*.5; const near=Math.abs(b.head-b.want)+Math.abs(b.tilt-b.cock); p.set(1,-.42+sin(T0*1.7+b.born)*.02,0,0); p.set(2,.42+b.nod*.5,b.head,b.tilt); p.set(3,.3+max(0,sin(T0*.9+b.born*3)-.93)*4,0,0); p.touch(); if(near<.004&&d>30)b.due=T0+.4; } else { b.nod=0; b.cock=0; b.due=0; } } }

// ---------- cats ----------
const cats=T.cats=[]; let catDue=6;
function catSit(c){ const p=c.p; c.mode='sit'; p.size(1,1); p.size(2,OFF); p.pitch=p.roll=0; p.touch(); }
function cat(dt){ if(cats.length<2&&T0>catDue){ catDue=T0+rnd(9,20); const l=W.around(E.x,E.z,9,38,q=>!q.used&&(q.kind==='eave'||q.kind==='ridge')&&q.y<8.5&&q.f.ridge>q.f.eave); for(let i=0;i<6&&l.length;i++){ const at=any(l); if(!W.sees(at.x,at.y+.3,at.z,2)||W.facing(at.x,at.y,at.z)>.5)continue; const p=H.take('cat'); if(!p)break; const c={p,at:claim(at),head:0,want:0,next:0,ph:rnd(9),tint:rnd()}; p.s=1.25; p.x=at.x;p.y=at.y-.03;p.z=at.z; p.yaw=at.ry+rnd(-.5,.5); const k=c.tint; if(k<.35){ p.r=.5;p.g=.45;p.b=.62; } else if(k<.6){ p.r=2.3;p.g=1.25;p.b=.7; } else if(k<.75){ p.r=2.6;p.g=2.5;p.b=2.3; } catSit(c); cats.push(c); break; } }
  for(let i=cats.length-1;i>=0;i--){ const c=cats[i],p=c.p,d=hyp(p.x-E.x,p.z-E.z), leave=()=>{ c.at.used=false; p.drop(); cats.splice(i,1); catDue=T0+rnd(14,40); };
    if(c.mode==='sit'){ if(d>70||c.tired&&W.hidden(p.x,p.y,p.z)){ leave(); continue; } if(T0>c.next){ c.next=T0+rnd(1.5,5); c.want=rnd()<.7?clamp(wrap(W.yawTo(p.x,p.z)-p.yaw),-1.9,1.9):rnd(-1.2,1.2); c.dip=rnd()<.2?.55:0; }
      c.head+=(c.want-c.head)*min(1,dt*5); c.lick=mix(c.lick||0,c.dip||0,min(1,dt*4)); const f=sin(T0*1.1+c.ph), fl=max(0,sin(T0*.7+c.ph*2)); p.set(3,clamp((E.y-p.y-.7)/max(3,d)*-1,-.5,.5)+c.lick,c.head,0); p.set(4,0,f*.12,0); p.set(5,0,f*.5*fl+sin(T0*3+c.ph)*.25*fl,-.25*fl); p.touch();
      const e=p.s,h=p.yaw+c.head, face=cos(wrap(h-W.yawTo(p.x,p.z))); if(face>.55&&!c.lick&&sin(T0*.61+c.ph)>-.96)for(const s of[-1,1])glow(p.x+(sin(h)*.24+cos(h)*s*.045)*e,p.y+.575*e,p.z+(cos(h)*.24-sin(h)*s*.045)*e,.16,0xd2ff5a,.55*face,.3);
      if(d<6.2&&T0-(c.born||(c.born=T0))>3){ // away along the tiles and over the ridge
        const F=c.at.f,co=cos(F.ry),si=sin(F.ry),s=rnd()<.5?1:-1, u=(p.x-F.x)*co-(p.z-F.z)*si, u1=clamp(u+s*rnd(1.5,3),-F.w*.42,F.w*.42), pt=(u,v,y)=>[F.x+co*u+si*v,y,F.z-si*u+co*v], v0=c.at.kind==='ridge'?.01:F.d*.5; c.leg=[[p.x,p.y,p.z],pt(mix(u,u1,.5),v0,p.y+.1),pt(u1,0,F.ridge+.05),pt(u1+s*.4,-F.d*.5-.2,F.eave-.4),pt(u1+s*.4,-F.d*.5-1.6,F.eave-3)]; c.k=0; c.mode='run'; p.size(1,OFF); p.size(2,1); H.voice.puff(p.x,p.y,p.z); } }
    else { c.k+=dt*6.4/max(.6,Math.hypot(...[0,1,2].map(q=>c.leg[1][q]-c.leg[0][q]))); if(c.k>=1){ c.leg.shift(); c.k=0; if(c.leg.length<2){ leave(); continue; } } const a=c.leg[0],b=c.leg[1],k=c.k; p.yaw+=wrap(Math.atan2(b[0]-a[0],b[2]-a[2])-p.yaw)*min(1,dt*14); p.pitch=mix(p.pitch,-Math.atan2(b[1]-a[1],hyp(b[0]-a[0],b[2]-a[2])||.1),min(1,dt*10)); const g=T0*13; p.x=mix(a[0],b[0],k);p.z=mix(a[2],b[2],k);p.y=mix(a[1],b[1],k)+Math.abs(sin(g/2))*.09; p.set(7,sin(g)*.8,0,0); p.set(8,sin(g+2.4)*.85,0,0); p.set(9,-.4+sin(g)*.25,0,0); p.touch(); } } }

// ---------- bats ----------
const bats=T.bats=[]; let roost=null;
function batsOut(dt,watch){ const on=watch==='still'&&!H.quietNow; if(on&&!bats.length&&T0>(T.batDue||0)){ T.batDue=T0+4; const s=W.spires.filter(s=>hyp(s.x-E.x,s.z-E.z)<150).sort((a,b)=>hyp(a.x-E.x,a.z-E.z)-hyp(b.x-E.x,b.z-E.z))[0]; if(s){ roost=s; for(let i=0;i<22;i++){ const p=H.take('bat'); if(!p)break; p.s=0; bats.push({p,r:rnd(5,17),h:rnd(-9,5),w:rnd(.55,1.1)*(i%5?1:-1),ph:rnd(TAU),f:rnd(TAU),e:rnd(.6,1),v:rnd(.5,1.3),s:rnd(1.7,2.5)}); } } }
  if(!bats.length)return; const d=hyp(roost.x-E.x,roost.z-E.z), leave=!on||d>175; let out=true; // they come off the tower like smoke, and go back the same way
  for(const b of bats){ const p=b.p; b.k=clamp((b.k||-b.ph*.35)+dt*(leave?-.5:.3),leave?0:-9,1); const k=ease(b.k); if(b.k>0)out=false; p.s=b.s*min(1,max(0,b.k)*5); const a=b.ph+T0*b.w, r=(b.r+sin(T0*.7*b.v+b.f)*3.5)*k+1.2, y=roost.y+(b.h+sin(T0*1.3*b.v+b.ph*3)*2.6)*k-2*(1-k), x=roost.x+cos(a)*r*b.e+sin(T0*.37+b.f)*2*k, z=roost.z+sin(a)*r; const dx=x-p.x,dz=z-p.z; if(dx*dx+dz*dz>1e-5){ const yaw=Math.atan2(dx,dz),t=wrap(yaw-p.yaw); p.yaw+=t*min(1,dt*10); p.roll=mix(p.roll,clamp(-t*3,-1,1),min(1,dt*8)); } p.x=x;p.y=y;p.z=z; b.f2=(b.f2||b.f)+dt*(15+b.v*5); const s=sin(b.f2),c=sin(b.f2-1); p.set(1,0,0,s*.85); p.set(2,0,0,c*.6+.1); p.set(3,0,0,-s*.85); p.set(4,0,0,-c*.6-.1); p.touch(); }
  if(leave&&out){ for(const b of bats)b.p.drop(); bats.length=0; T.batDue=T0+8; } }

// ---------- moths ----------
const moths=[]; for(let i=0;i<30;i++)moths.push({a:rnd(TAU),r:rnd(.25,1.15),w:rnd(1.6,4.6)*(rnd()<.5?1:-1),h:rnd(TAU),v:rnd(.7,1.9),s:rnd(.05,.1)}); let lampNear=[], lampDue=0;
function mothCloud(){ if(T0>lampDue){ lampDue=T0+1.1; lampNear=(H.LAMPS||[]).map(l=>({l,d:hyp(l.x-E.x,l.z-E.z)})).filter(q=>q.d<34).sort((a,b)=>a.d-b.d).slice(0,2).map(q=>q.l); }
  for(let q=0;q<lampNear.length;q++){ const l=lampNear[q]; for(let i=0;i<15;i++){ const m=moths[i+q*15],a=m.a+T0*m.w+sin(T0*5.1*m.v+m.h)*.7,r=m.r*(.65+.35*sin(T0*1.9*m.v+m.a*3)); const y=l.y+.1+sin(T0*2.3*m.v+m.h)*.55*m.r+sin(T0*7+m.a)*.05; glow(l.x+cos(a)*r,y,l.z+sin(a)*r,m.s*(1.15+.6*sin(T0*31+m.h)),0xffdf9e,.75,.55); } } }

// ---------- the saints ----------
// Twenty or so houses in the city have one on the roof. Four are out at a time,
// the nearest; each stands still while it is looked at.
let saints=null; const stood=T.saints=[]; let saintDue=0;
function saintsUp(dt){ if(!saints){ saints=[]; const seen=[]; for(const f of CITY_FRONTS){ if(!f.ridge||f.ridge-f.eave<.5||f.ridge-f.eave>6||f.ridge>16||LOOK.seed(f.x,f.z,41)>.085)continue; if(seen.some(s=>hyp(s.x-f.x,s.z-f.z)<38))continue; const s={x:f.x,y:f.ridge-.2,z:f.z,ry:f.ry}; seen.push(s); saints.push(s); } }
  if(T0>saintDue){ saintDue=T0+.8; const l=saints.filter(s=>!s.p&&hyp(s.x-E.x,s.z-E.z)<72).sort((a,b)=>hyp(a.x-E.x,a.z-E.z)-hyp(b.x-E.x,b.z-E.z)); for(const s of l){ if(stood.length>=4)break; const p=H.take('saint'); if(!p)break; Object.assign(p,{x:s.x,y:s.y,z:s.z,yaw:s.ry,s:1.18}); p.a=W.hidden(s.x,s.y+1,s.z)?1:0; s.p=p; s.turn=0; s.wait=T0+rnd(2,6); stood.push(s); } }
  for(let i=stood.length-1;i>=0;i--){ const s=stood[i],p=s.p,d=hyp(s.x-E.x,s.z-E.z); if(d>88){ p.a-=dt; p.touch(); if(p.a<=0||W.hidden(s.x,s.y+1,s.z)){ p.drop(); s.p=null; stood.splice(i,1); } continue; } if(p.a<1){ p.a=min(1,p.a+dt*.8); p.touch(); }
    if(T0<s.wait)continue; if(W.facing(s.x,s.y+2,s.z)>.5){ s.wait=T0+rnd(.6,2.2); s.met=true; continue; } if(!s.met&&s.turn)continue; s.met=false; const w=wrap(W.yawTo(s.x,s.z)-s.ry); s.turn=clamp(w,-2.35,2.35); p.set(1,clamp((s.y+2-E.y)/max(4,d),0,.5),s.turn,.12*Math.sign(w)); p.touch(); s.wait=T0+rnd(2,7); } }

T.tick=(t,dt,watch)=>{ T0=t; ravens(dt); cat(dt); batsOut(dt,watch); mothCloud(); saintsUp(dt); };
T.clear=()=>{ for(const b of birds.splice(0)){ if(b.at)b.at.used=false; b.p.drop(); } for(const c of cats.splice(0)){ c.at.used=false; c.p.drop(); } for(const b of bats.splice(0))b.p.drop(); for(const s of stood.splice(0)){ s.p.drop(); s.p=null; } catDue=T0+5; };
