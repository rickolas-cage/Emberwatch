// Roofs, and what stands on them. A street here is read against the sky, so
// this is where most of a house's character goes: slopes that flare at the
// eaves and steepen to the ridge, ridges that sag between their ends, stacks
// that lean, and points that have started to nod.
const H=LOOK.houses;
// ---------- a pitched roof ----------
// g: cx,cz its middle, hs the half span across, len along the ridge, axis 'z'
// (gable to the street) or 'x' (eaves to it), y the wall's top, rise, over the
// eaves' overhang, front and back the ends' overhangs. prof: how far across
// and how far up the slope breaks.
H.pitch=(B,h,g)=>{
  const {cx,cz,hs,len,y,rise}=g, z=g.axis==='z', over=g.over??.42, [pm,ph]=g.prof||[.58,.33], E=hs+over, p=h.p, c=g.c||p.roofTint, n=g.segs||[1,2,4][p.tier], q=LOOK.seed(h.x+cx,h.z+cz,81);
  const M=(a,s,v)=>z?[cx+s,v,cz+a]:[cx+a,v,cz+s], a0=-len/2-(g.back??.3), a1=len/2+(g.front??.4), sag=(g.sag??p.sag)*Math.min(1,len/6), wob=k=>(LOOK.seed(h.x+k,h.z+cx,83)-.5);
  const top=t=>y+rise-sag*Math.sin(Math.PI*t)+(t>.99?(g.horn??.16):0), off=(t,k)=>k===0||k===n?0:wob(k)*.18*(p.sag>0?1:0);
  const rows=[[E,()=>y-.3],[E*pm,t=>y+rise*ph-sag*.5*Math.sin(Math.PI*t)],[0,top]], R=TILE_ROOF, slope=[0,Math.hypot(E*(1-pm),rise*ph+.3)]; slope.push(slope[1]+Math.hypot(E*pm,rise*(1-ph)));
  const S=[.72,.98,1.15], bare=g.hole&&p.tier>0?1+Math.floor(q*(n-1.01)):-1, u0=q*3;
  for(const s of[-1,1])for(let i=0;i<n;i++)for(let j=0;j<2;j++){ if(i===bare&&j===1&&s===(g.hole>0?1:-1)){ H.rafters(B,M,rows,a0+(a1-a0)*i/n,a0+(a1-a0)*(i+1)/n,s,i/n,p); continue; }
      const P=(k,l)=>{ const t=k/n; return M(a0+(a1-a0)*t,s*rows[l][0]+off(t,k)*(l?1:0),rows[l][1](t)); }, k=.93+.14*LOOK.seed(h.x+i,h.z+j+s,87);
      B.face('hroof',[P(i,j),P(i+1,j),P(i+1,j+1),P(i,j+1)],{c,up:true,s:[S[j]*k,S[j]*k,S[j+1]*k,S[j+1]*k],uv:[[u0+i/n*(a1-a0)/R,slope[j]/R],[u0+(i+1)/n*(a1-a0)/R,slope[j]/R],[u0+(i+1)/n*(a1-a0)/R,slope[j+1]/R],[u0+i/n*(a1-a0)/R,slope[j+1]/R]]}); }
  const yb=y+rise*ph, m=E*pm;
  for(const end of[1,-1]){ const shape=end>0?g.face:g.tail; if(shape===false)continue; const a=end>0?len/2:-len/2, F=z?B.wall(cx,cz+a,0,end):B.wall(cx+a,cz,end,0), street=end>0?!g.plain:h.street[z?'back':'left']||false, stone=p.stoneTop, key=stone?p.wallKey:'hframe', big=(y>5?1:0)+(q>.5?1:0), U=big&1?.5:0;
    if(p.timber&&!stone&&(street||p.tier>0)){ const uv=(u,v)=>[U+.5*(.5+u/(2*hs)*.98),.5+.5*Math.min(.995,v/rise)]; const f=(pts,s)=>B.face('hframe',pts.map(([u,v])=>F.at(u,v+y)),{c:p.daub,uv:pts.map(([u,v])=>uv(u,v)),s,n:F.n}); f([[-hs,0],[hs,0],[m,rise*ph],[-m,rise*ph]],[1,1,.95,.95]); f([[-m,rise*ph],[m,rise*ph],[0,rise-.05]],[.95,.95,.55]); }
    else { const k=stone?p.wallKey:'hdaub'; B.face(k,[F.at(-hs,y),F.at(hs,y),F.at(m,yb),F.at(-m,yb)],{c:p.daub,n:F.n}); B.face(k,[F.at(-m,yb),F.at(m,yb),F.at(0,y+rise-.05)],{c:p.daub,s:[.95,.95,.55],n:F.n,ov:yb}); }
    const T=end>0?1:0, tip=top(T)+.02;
    // the boards along the rake, crossing over the top in the lower town
    if(end>0||p.tier>0){ const G=z?B.wall(cx,cz+(end>0?a1:a0),0,end):B.wall(cx+(end>0?a1:a0),cz,end,0), w=p.tier>1?.2:.17, horn=end>0&&p.horns?.5:0, k=stone&&p.lancet?'stone':'hbeam', cc=p.beam;
      for(const s of[-1,1]){ const e=G.at(s*(E+.04),y-.36), b=G.at(s*m,yb-.06), t=G.at(-s*horn*.42,tip+horn*.8); if(p.tier>0||s>0||true){ const o={c:cc,flat:p.tier>1&&end>0}; if(s>0){ B.beam(k,b,e,G.n,w,w*1.25,.1,o); B.beam(k,t,b,G.n,w*.8,w,.1,o); } else { B.beam(k,e,b,G.n,w*1.25,w,.1,o); B.beam(k,b,t,G.n,w,w*.8,.1,o); } } } }
    if(end>0&&!g.plain||street){ const wy=y+rise*(stone?.1:.06), ww=Math.min(1.05,hs*.34), wh=Math.min(rise*.34,ww*2.1); if(ww>.4){ const cell=H.cell(h.x+cx,h.z+a,91,h); H.window(B,F,0,wy,ww,wh,cell,{frame:p.tier>0?2:1,key:stone?'stone':'hbeam',c:p.beam,hood:p.tier>1&&hs>2.6,roof:c}); if(rise>5.5&&hs>2.4)H.window(B,F,0,y+rise*.56,ww*.55,wh*.55,6,{frame:p.tier>1?1:0,key:stone?'stone':'hbeam',c:p.beam,fat:.12}); } }
  }
  // the ends of the eaves
  if(p.tier>0)for(const s of[-1,1]){ const F=z?B.wall(cx+s*E,cz,s,0):B.wall(cx,cz+s*E,0,s), L=(a1-a0)/2, m0=(a0+a1)/2*(z?-s:s); if(!z&&s<0&&!h.street.back)continue; if(z&&!h.open[s>0?'right':'left'])continue; B.beam('hbeam',F.at(m0-L,y-.34,-.04),F.at(m0+L,y-.34,-.04),F.n,.11,.11,.08,{c:p.beam}); }
  const at=(t)=>M(a0+(a1-a0)*t,0,top(t));
  if(g.crest){ const N=Math.max(4,Math.round(len/.62)); for(let i=0;i<N;i++){ const A=at((i+.12)/N), C=at((i+.88)/N), T=at((i+.5)/N); T[1]+=i%2?.34:.52; for(const v of[[A,C,T],[C,A,T]])B.face('dark',v.map(q=>[q[0],q[1]-.03,q[2]])); } }
  if(g.finial)H.finial(B,...at(1),q);
  // how the slope stands at a point, for whatever has to come up through it
  return {at,height:(a,s)=>{ const v=Math.abs(s); return v>m?y-.3+(E-v)/(E-m)*(rise*ph+.3):yb+(m-v)/m*rise*(1-ph)-sag*.6; },back:v=>v<yb?E-(v-y+.3)/(rise*ph+.3)*(E-m):m*(1-(v-yb)/(rise*(1-ph))),yb,top:y+rise}; };
const TILE_ROOF=6;
// A hole in the slates: what is left of the rafters across it, and the dark.
H.rafters=(B,M,rows,a0,a1,s,t,p)=>{ const y0=rows[1][1](t), y1=rows[2][1](t); for(let i=0;i<3;i++){ const a=a0+(a1-a0)*(i+.5)/3, cut=i===1?.55:1, n=[s*.8*(M(0,1,0)[0]-M(0,0,0)[0]),.6,s*.8*(M(0,1,0)[2]-M(0,0,0)[2])]; B.beam('hbeam',M(a,s*rows[1][0],y0-.06),M(a+.08,s*rows[1][0]*(1-cut),y0+(y1-y0)*cut-.06),n,.09,.07,.1,{c:[.2,.17,.15]}); } };
// ---------- a hat on a whole house ----------
H.bonnet=(B,h,e,rise,o={})=>{ const p=h.p, cx=(e.l+e.r)/2, cz=(e.f+e.b)/2, hx=(e.r-e.l)/2+.45, hz=(e.f-e.b)/2+.45, q=LOOK.seed(h.x,h.z,97), a=q*6.3, lean=rise*.09;
  const R=[[1,-.3,0],[.62,rise*.2,0],[.34,rise*.58,.4],[.08,rise,1.2]].map(([k,v,l])=>({x:hx*k,z:hz*k,y:e.y+v,ox:Math.sin(a)*lean*l,oz:Math.cos(a)*lean*l})), S=[.72,.92,1.05,1.15]; let v0=0;
  for(let j=0;j<3;j++){ const A=R[j],C=R[j+1], sl=Math.hypot(C.y-A.y,A.x-C.x); for(const [sx,sz] of[[0,1],[1,0],[0,-1],[-1,0]]){ const P=(r,k)=>sz?[cx+r.ox+sz*k*r.x,r.y,cz+r.oz+sz*r.z]:[cx+r.ox+sx*r.x,r.y,cz+r.oz-sx*k*r.z], wa=(sz?A.x:A.z)/6, wc=(sz?C.x:C.z)/6;
      B.face('hroof',[P(A,-1),P(A,1),P(C,1),P(C,-1)],{c:p.roofTint,s:[S[j],S[j],S[j+1],S[j+1]],uv:[[-wa,v0/6],[wa,v0/6],[wc,(v0+sl)/6],[-wc,(v0+sl)/6]]}); } v0+=sl; }
  B.face('hbeam',[[cx-hx,e.y-.3,cz-hz],[cx+hx,e.y-.3,cz-hz],[cx+hx,e.y-.3,cz+hz],[cx-hx,e.y-.3,cz+hz]],{down:true,c:p.beam,s:[.3,.3,.5,.5]});
  H.finial(B,cx+R[3].ox,e.y+rise-.05,cz+R[3].oz,q);
  const back=v=>{ const t=v-e.y; return t<rise*.2?hz*(1-.38*(t+.3)/(rise*.2+.3)):hz*(.62-.28*(t-rise*.2)/(rise*.38)); };
  return {height:(x,z)=>e.y+rise*.35,back,front:cz,cx,top:e.y+rise}; };
// ---------- a dormer ----------
// on a slope that faces the street: `back(y)` says how far out from the ridge
// line at `cz` the slope is at that height
H.dormer=(B,h,u,cz,y,w,hh,back)=>{ const p=h.p, a=w/2, zf=cz+back(y)+.06, y1=y+hh, tip=y1+a*2.1, c=p.stoneTop?undefined:p.daub, k=p.stoneTop?p.wallKey:'hdaub', zb=cz+back(Math.min(y1,p.ridge-.1))-.1, zr=cz+Math.max(.1,back(Math.min(tip,p.ridge-.1)))-.1, F=B.wall(u,zf,0,1);
  B.face(k,[F.at(-a,y-.3),F.at(a,y-.3),F.at(a,y1),F.at(-a,y1)],{c,s:[1,1,.8,.8]}); B.face(k,[F.at(-a,y1),F.at(a,y1),F.at(0,tip-.1)],{c,s:[.8,.8,.6],ov:y1});
  for(const s of[-1,1]){ const f=[[u+s*a,y-.3,zf],[u+s*a,y1,zf],[u+s*a,y1,zb]]; B.face(k,s>0?[f[0],f[2],f[1]]:f,{c,s:[.8,.7,.6],uv:[[0,0],[0,hh/6],[.3,hh/6]]});
    B.face('hroof',[[u+s*(a+.2),y1-.22,zf+.24],[u,tip,zf+.34],[u,tip-.05,zr],[u+s*(a+.2),y1-.22,zb]],{c:p.roofTint,up:true,s:[.85,1.15,1.1,.8]});
    if(p.tier>1){ const b=[u+s*(a+.22),y1-.24,zf+.25], t=[u,tip+.04,zf+.35]; if(s>0)B.beam('hbeam',t,b,[0,0,1],.1,.12,.06,{c:p.beam}); else B.beam('hbeam',b,t,[0,0,1],.12,.1,.06,{c:p.beam}); } }
  H.window(B,F,0,y+.06,Math.min(.72,w*.62),hh*.98,H.cell(h.x+u,h.z+y,101,h),{frame:1,key:p.stoneTop?'stone':'hbeam',c:p.beam,fat:.1}); };
// ---------- a chimney ----------
// Bricks laid by three different men on three different days. Leaves its top
// for the smoke.
H.stack=(B,h,cx,cz,y0,y1,o={})=>{ const q=k=>LOOK.seed(h.x+cx,h.z+cz,k), w=o.w||.72+.2*q(103), d=o.d||.72, k=q(104)<.75?'brick':'stone', m=y0+(y1-y0)*(.45+.2*q(105)), dx=(q(106)-.5)*.42, dz=(q(107)-.5)*.3, ex=dx+(q(108)-.65)*.5*Math.sign(dx||1);
  B.box(k,cx,y0,cz,w,m-y0,d,{sx:dx,sz:dz,top:[.88,.88],skip:[2,3]}); B.box(k,cx+dx,m,cz+dz,w*.98,.14,d*.98,{skip:[3]}); B.box(k,cx+dx,m+.1,cz+dz,w*.84,y1-m-.1,d*.84,{sx:ex-dx,sz:dz*.4,top:[.9,.9],skip:[2,3]});
  const X=cx+ex, Z=cz+dz*1.4; B.box(k,X,y1-.3,Z,w*.86,.34,d*.86,{top:[1.32,1.32]});
  const n=w>.95||o.d?3:q(109)<.55?2:1; for(let i=0;i<n;i++){ const s=n===1?0:(i/(n-1)-.5)*w*.72, z=o.d?(i/(n-1)-.5)*d*.7:0, t=.34+.3*q(110+i); B.turned('hbeam',X+(o.d?0:s),Z+z,[[.15,y1+.02],[.115,y1+t],[.16,y1+t+.1],[.05,y1+t+.06]],5,{c:[.62,.3,.2],s:[.8,1,1.1,.25]}); }
  const top=B.world([X,y1+.5,Z]); CHIMNEYS.push({x:top[0],z:top[2],top:top[1]}); };
// ---------- a stepped gable ----------
H.steps=(B,h,cx,z,hs,y,rise)=>{ const k=h.p.wallKey==='brick'?'brick':'stone', n=h.p.tier>1?4:3, t=.42; for(const s of[-1,1])for(let i=0;i<n;i++){ const u=hs+.12-(hs-.1)*(i+.5)/n, w=(hs-.1)/n+.02, top=y+rise*Math.pow((i+1)/n,1.35)*.98+.45, foot=y+rise*Math.pow(i/n,1.6)*.8-.5; B.box(k,cx+s*u,foot,z,w,top-foot,t,{skip:[3],}); B.box('stone',cx+s*u,top,z,w+.12,.13,t+.16,{skip:[3]}); }
  B.box(k,cx,y+rise-.6,z,.62,1.7,t+.04,{skip:[3],top:[.9,.95]}); B.box('stone',cx,y+rise+1.1,z,.8,.16,t+.2,{skip:[3],top:[.6,.6]}); };
// ---------- a shell ----------
// The fire was before anybody now living there moved in downstairs. Broken
// walls, black rafters, no roof to speak of.
H.shell=(B,h,e)=>{ const p=h.p, y=e.y, S=H.sides(e), soot=[.16,.14,.14], q=k=>LOOK.seed(h.x,h.z,k); let i=0;
  for(const name of['front','right','back','left']){ const [,ox,oz,nx,nz,hw]=S[name], F=B.wall(ox,oz,nx,nz), n=Math.max(3,Math.round(hw*2/1.3)), hs=[]; for(let j=0;j<=n;j++)hs.push(.15+2.3*Math.pow(q(120+i++),1.6)); for(let j=0;j<n;j++){ const u0=-hw+2*hw*j/n,u1=-hw+2*hw*(j+1)/n, f=[F.at(u0,y-.02),F.at(u1,y-.02),F.at(u1,y+hs[j+1]*(j%2?.7:1)),F.at(u0,y+hs[j]*(j%2?1:.8))], g=[F.at(u1,y-.02,-.25),F.at(u0,y-.02,-.25),F.at(u0,y+hs[j]*(j%2?1:.8),-.25),F.at(u1,y+hs[j+1]*(j%2?.7:1),-.25)]; B.face('hdaub',f,{c:p.daub.map(v=>v*.6),s:[1,1,.25,.25]}); B.face('hdaub',g,{c:soot}); B.face('hdaub',[f[3],f[2],g[3],g[2]],{c:soot,up:true}); } }
  const hs=(e.r-e.l)/2, cx=(e.l+e.r)/2, rise=hs*1.5, n=5; for(let j=0;j<n;j++){ const z=e.b+.4+(e.f-e.b-.8)*j/(n-1); for(const s of[-1,1]){ const cut=q(150+j*2+s)<.4?.35+.3*q(170+j):1.04; for(const N of[[0,0,1],[0,0,-1]]){ const a=[cx+s*hs,y-.1,z],b=[cx+s*hs*(1-cut),y+rise*cut,z+(q(180+j)-.5)*.3]; B.beam('hbeam',(s>0)===(N[2]>0)?b:a,(s>0)===(N[2]>0)?a:b,N,.13,.12,.1,{c:soot}); } } }
  for(const s of[-1,1])B.beam('hbeam',[cx+s*hs*.5,y+rise*.5,e.b+.2],[cx+s*hs*.5,y+rise*.46,e.f-(s>0?1.6:.2)],[s*.8,.6,0],.1,.1,.1,{c:soot});
  B.face('dark',[[e.l,y,e.b],[e.r,y,e.b],[e.r,y,e.f],[e.l,y,e.f]],{up:true}); };
