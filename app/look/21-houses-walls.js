// Walls: the storeys above the ground floor, their timber, their windows, and
// what grows out of them over the street.
const H=LOOK.houses, tint=H.tint;
// ---------- windows ----------
// A pointed light w wide and hh high, its foot at y, on the plane F. `cell` is
// its glass. With o.frame it has a swollen surround and a sill, with o.hood a
// little pointed roof of its own.
const HALF=[[-.5,0],[.5,0],[.5,.56],[.36,.83],[0,1],[-.36,.83],[-.5,.56]];
H.window=(B,F,u,y,w,hh,cell,o={})=>{
  const U0=(cell%4)*.25, V0=cell<4?.5:0, out=o.out||.03, k=o.key||'hbeam', c=o.c;
  B.face('hglass',HALF.map(([a,b])=>F.at(u+a*w,y+b*hh,out)),{uv:HALF.map(([a,b])=>[U0+.25*(a*.96+.5),V0+.5*(b*.97+.01)]),n:F.n});
  if(o.frame){ const g=o.fat||.17, pr=o.proud||.12, O=[[-.5-g/w,0],[-.5-g/w,.58],[-.4-g/w*.8,.9],[0,1+g/hh*1.7],[.4+g/w*.8,.9],[.5+g/w,.58],[.5+g/w,0]], I=[[-.47,0],[-.47,.56],[-.34,.82],[0,.97],[.34,.82],[.47,.56],[.47,0]];
    const steps=o.frame>1?[[0,1],[1,2],[2,3],[3,4],[4,5],[5,6]]:[[0,1],[1,3],[3,5],[5,6]];
    for(const [a,b] of steps){ const s=a<3?1.1:.72; B.face(k,[F.at(u+O[a][0]*w,y+O[a][1]*hh,-.02),F.at(u+I[a][0]*w,y+I[a][1]*hh,pr),F.at(u+I[b][0]*w,y+I[b][1]*hh,pr),F.at(u+O[b][0]*w,y+O[b][1]*hh,-.02)],{c,s:[s,s,s,s],ou:a}); }
    B.beam(k,F.at(u-w*.5-g-.06,y-.06,0),F.at(u+w*.5+g+.06,y-.06,0),F.n,.1,.1,.2,{c}); }
  if(o.hood)for(const s of[-1,1])B.face('hroof',[F.at(u+s*(w*.5+.3),y+hh*.7,.34),F.at(u,y+hh*1.0+.52,.46),F.at(u,y+hh*1.0+.6,-.02),F.at(u+s*(w*.5+.3),y+hh*.84,-.02)],{c:o.roof,up:true,s:[1,1,.7,.7]});
  if(o.shut)for(const s of[-1,1]){ const e=u+s*(w*.5+.03), x=e+s*w*.46; B.face('hbeam',s<0?[F.at(x,y,.24),F.at(e,y,.03),F.at(e,y+hh*.66,.03),F.at(x,y+hh*.58,.24)]:[F.at(e,y,.03),F.at(x,y,.24),F.at(x,y+hh*.58,.24),F.at(e,y+hh*.66,.03)],{c:o.shut}); } };
// what is behind the glass: mostly supper, sometimes nobody, now and then
// something violet
H.cell=(x,z,k,h)=>{ const s=LOOK.seed(x,z,k), arc=h.accent==='arcane'; if(h.dead)return s<.6?7:6; if(s<(arc?.16:.045))return 4; if(s<(arc?.2:.07))return 5; return s<.24?0:s<.38?1:s<.5?2:s<.62?3:s<.9?6:7; };
// a run of framed panels between u0 and u1
H.panels=(B,F,u0,u1,y0,y1,n,pick,c,o={})=>{ const w=(u1-u0)/n; for(let i=0;i<n;i++){ const p=pick(i), U=(p%4)*.25, V=p<4?.25:0, m=LOOK.seed(B.x0+i,B.z0-y0,31)<.5, a=m?U+.248:U+.002, b=m?U+.002:U+.248, t=o.top||.6, s=o.foot||1;
    B.face('hframe',[F.at(u0+i*w,y0),F.at(u0+(i+1)*w,y0),F.at(u0+(i+1)*w,y1),F.at(u0+i*w,y1)],{c,uv:[[a,V+.002],[b,V+.002],[b,V+.248],[a,V+.248]],s:[s,s,t,t],n:F.n}); } };
// The four sides of a storey as planes, each with its half width.
H.sides=e=>{ const cx=(e.l+e.r)/2, cz=(e.b+e.f)/2; return {front:[null,cx,e.f,0,1,(e.r-e.l)/2],back:[null,cx,e.b,0,-1,(e.r-e.l)/2],right:[null,e.r,cz,1,0,(e.f-e.b)/2],left:[null,e.l,cz,-1,0,(e.f-e.b)/2]}; };
// ---------- a carved bracket ----------
// out of the wall at height y1, `out` deep, its foot `drop` below
H.bracket=(B,F,u,y1,out,drop,w,k,c)=>{ B.beam(k,F.at(u,y1-drop,0),F.at(u,y1-drop*.42,out*.42),[F.n[0]*.6,-.8,F.n[2]*.6],w*.6,w*.8,.12,{c}); B.beam(k,F.at(u,y1-drop*.42,out*.42),F.at(u,y1-.02,out),[F.n[0]*.8,-.6,F.n[2]*.8],w*.8,w,.12,{c}); };
// ---------- the storeys ----------
H.walls=(B,h)=>{
  const {x,z,w,d,p}=h, sd=k=>LOOK.seed(x,z,k), timber=p.timber, key=p.wallKey, daub=p.daub, beam=p.beam;
  let e={l:-w/2,r:w/2,f:d/2,b:-d/2}, y=HOUSE_FOOT; const rich=p.tier;
  for(let i=0;i<p.floors;i++){
    const sh=p.high[i], y1=y+sh, stone=!timber||i<p.stoneTo, was=e;
    const jut=i===0?p.jetty:stone?0:p.jetty*.45, side=stone?0:i===0?.1:.06;
    e={l:e.l-(h.open.left?side:0),r:e.r+(h.open.right?side:0),f:e.f+jut,b:e.b-(h.open.back&&!stone?.12:0)};
    const S=H.sides(e);
    // the soffit of the overhang, and what holds it up
    if(jut>.04){ B.face('hbeam',[[e.l,y,was.f-.05],[e.r,y,was.f-.05],[e.r,y,e.f],[e.l,y,e.f]],{c:beam,down:true,s:[.4,.4,.6,.6]});
      if(rich>0&&jut>.2){ const F=B.wall(0,was.f,0,1), n=Math.max(2,Math.round(w/2.6)); for(let q=0;q<=n;q++){ const u=e.l+.22+(e.r-e.l-.44)*q/n; if(i===0&&rich<2&&q>0&&q<n)continue; H.bracket(B,F,u,y,jut,i===0?.5:.42,.11,stone&&i===0?'hbeam':'hbeam',beam); } } }
    for(const name of['front','right','left','back']){
      const [,ox,oz,nx,nz,hw]=S[name], F=B.wall(ox,oz,nx,nz), seen=name==='front'||h.open[name], street=name==='front'||h.street[name];
      if(!seen&&i<p.floors-1&&h.near[name]>i)continue;                    // a neighbour's wall is there, as high
      const top=i===p.floors-1?.62:.72;
      if(stone||!street&&!seen)B.face(stone?key:'hdaub',[F.at(-hw,y),F.at(hw,y),F.at(hw,y1),F.at(-hw,y1)],{c:daub,s:[1,1,top,top],n:F.n});
      else { const n=Math.max(1,Math.round(hw*2/2.35)), a=Math.floor(sd(40+i*0)*8), b=Math.floor(sd(44)*8); H.panels(B,F,-hw,hw,y,y1,n,q=>q===Math.floor(n/2)&&n%2?a:(q+(name==='front'?0:1))%2?b:a,daub,{top}); }
      // a side nobody looks out of on purpose still has the odd light in it, a
      // flue, a patch where something was
      if(!street){ if(!seen||p.roof==='shell')continue; const n=Math.max(1,Math.round(hw/2.1)); for(let q=0;q<n;q++){ const u=-hw+hw*2*(q+.5)/n+(LOOK.seed(x+q,z+i*3+nx,58)-.5)*.7, roll=LOOK.seed(x+q*3+nx*5,z+i*7+nz*5,59);
          if(roll<.5)H.window(B,F,u,y+sh*.26,p.lancet?.56:.66,sh*.5,H.cell(x+u,z+i*5+nx,60,h),{frame:rich?1:0,key:stone?'stone':'hbeam',c:beam,fat:.1});
          else if(roll<.62&&i<p.floors-1)B.face('hbeam',[F.at(u-.6,y+.5,.05),F.at(u+.55,y+.42,.05),F.at(u+.6,y+1.7,.05),F.at(u-.5,y+1.62,.05)],{c:beam,s:[.8,.8,1,1]}); }
        if(stone&&rich)for(const s of[-1,1])B.beam(key==='brick'?'brick':'stone',F.at(s*(hw-.3),y-.02),F.at(s*(hw-.3),y1),F.n,.3,.27,.17,{flat:true}); continue; }
      // windows
      const n=Math.max(1,Math.round(hw*2/2.35)), pitch=hw*2/n, small=pitch<1.7, ww=small?.62:p.lancet?.66:.86, wh=Math.min(sh*.66,small?1.25:p.lancet?1.75:1.5), wy=y+sh*.2;
      const skip=name==='front'?p.taken[i]:null;
      for(let q=0;q<n;q++){ const u=-hw+pitch*(q+.5), roll=LOOK.seed(x+u*3+nx*7,z+i*5+nz*7,53); if(skip&&u>skip[0]&&u<skip[1])continue; if(n>2&&roll<.16)continue;
        const cell=H.cell(x+u*2,z+i*3+nx,57,h), warm=cell<6, k=stone?'stone':'hbeam', opt={frame:rich>1&&name==='front'?2:rich>0||name==='front'?1:0,key:k,c:beam,hood:p.hoods&&name==='front'&&roll>.45,roof:p.roofTint,shut:!p.lancet&&rich>0&&roll>.7&&pitch>1.9?p.shutTint:null};
        if(rich>1&&pitch>2.1&&(p.lancet||roll>.6)){ for(const s of[-1,1])H.window(B,F,u+s*(ww*.5+.08),wy,ww*.86,wh,(cell+(s>0&&warm&&cell<4?1:0))%(warm?4:8)||cell,{...opt,hood:null,shut:null,fat:.1});
          if(opt.hood)B.beam(k,F.at(u-ww-.2,wy+wh+.12,0),F.at(u+ww+.2,wy+wh+.12,0),F.n,.1,.1,.3,{c:beam}); }
        else H.window(B,F,u,wy,ww,wh,cell,opt); }
    }
    // posts at the corners, a sill beam under and a plate over
    const F=B.wall((e.l+e.r)/2,e.f,0,1), hw=(e.r-e.l)/2, k=stone?'stone':'hbeam';
    if(!stone){ B.beam(k,F.at(-hw-.05,y+.12),F.at(hw+.05,y+.12),F.n,.19,.17,.14,{c:beam,flat:rich>1}); if(rich>0)for(const s of[-1,1])B.beam(k,F.at(s*(hw-.1),y+.1),F.at(s*(hw-.09),y1),F.n,.17,.12,.13,{c:beam}); }
    else if(rich>0&&i>0)B.beam(k,F.at(-hw-.06,y+.02),F.at(hw+.06,y+.02),F.n,.13,.13,.16,{flat:rich>1});
    for(const s of['right','left'])if(h.street[s]&&!stone){ const [,ox,oz,nx,nz,q]=S[s], G=B.wall(ox,oz,nx,nz); B.beam(k,G.at(-q-.05,y+.12),G.at(q+.05,y+.12),G.n,.18,.18,.12,{c:beam}); }
    y=y1;
  }
  return {...e,y}; };
// ---------- an oriel ----------
// Three lights leaning over the street on a corbel, with a cap of its own.
H.oriel=(B,h,F,u,y,o={})=>{
  const p=h.p, w=o.w||1.9, g=o.g||.8, hh=o.hh||2.05, c=p.beam, a=w/2, b=w*.3, k=p.stoneBay?'stone':'hbeam';
  const at=(e,v,t=1)=>F.at(u+[-a,-b,b,a][e]*t,v,[0,g,g,0][e]*t+(1-t)*.02);
  for(let e=0;e<3;e++){ const A=at(e,y),C=at(e+1,y),D=at(e+1,y+hh),E=at(e,y+hh), L=Math.hypot(C[0]-A[0],C[2]-A[2]), N=[-(C[2]-A[2])/L,0,(C[0]-A[0])/L], Q=B.wall((A[0]+C[0])/2,(A[2]+C[2])/2,N[0],N[2]);

    B.face(p.stoneBay?'stone':'hdaub',[A,C,D,E],{c:p.daub,s:[.9,.9,.6,.6]});
    H.window(B,Q,0,y+.42,Math.min(.74,L*.74),hh*.66,H.cell(B.x0+e,B.z0-y,61,{...h,accent:h.accent})%6||0,{frame:1,key:k,c,fat:.1,proud:.08,out:.03});
    const foot=[at(e,y-.75,.18),at(e+1,y-.75,.18),C,A]; B.face(p.stoneBay?'stone':'hbeam',foot,{c,s:[.45,.45,.8,.8]});
    const up=F.at(u,y+hh+(o.cap||1.25),.05), eA=F.at(u+[-a,-b,b,a][e]*1.22,y+hh-.05,[0,g,g,0][e]*1.25), eC=F.at(u+[-a,-b,b,a][e+1]*1.22,y+hh-.05,[0,g,g,0][e+1]*1.25); B.face('hroof',[eA,eC,up],{c:p.roofTint,up:true,s:[.9,.9,1.2]}); }
};
// ---------- a stair turret on a corner ----------
// Corbelled out above head height, round, with a bent hat well over the eaves.
H.tourelle=(B,h,cx,cz,y0,y1,r,o={})=>{
  const p=h.p, n=h.p.tier>1?8:6, k=p.towerKey, c=k==='hdaub'?p.daub:undefined, q=LOOK.seed(h.x+cx,h.z,67);
  B.turned(k,cx,cz,[[r*.12,y0-1.35],[r*.55,y0-.75],[r*1.02,y0],[r*.94,y0+.12],[r*.9,y1-.3],[r*1.16,y1]],n,{c,s:[.4,.55,.85,1,.9,.7]});
  const rows=Math.max(1,Math.floor((y1-y0)/2.6)); for(let i=0;i<rows;i++){ const a=(o.a||0)+(i%2?.55:-.35), s=Math.sin(a), t=Math.cos(a), F=B.wall(cx+s*r*.9,cz+t*r*.9,s,t); H.window(B,F,0,y0+.7+i*2.6,.5,1.35,H.cell(h.x+cx,h.z+i,71,h)%6||0,{frame:1,key:k==='hdaub'?'hbeam':'stone',c:p.beam,fat:.1,proud:.1,out:.07}); }
  H.hat(B,cx,cz,y1-.12,r*1.42,o.hat||r*3.6,n,p.roofTint,q,o.finial!==false); };
// A witch's hat: a flared brim, a steep crown, and the point gone over.
H.hat=(B,cx,cz,y,r,hh,n,c,q,finial)=>{ const a=q*Math.PI*2, m=hh*.11*(q<.3?.3:1), X=t=>Math.sin(a)*m*t, Z=t=>Math.cos(a)*m*t;
  const rings=[[r,y],[r*.66,y+hh*.13],[r*.4,y+hh*.42,X(.25),Z(.25)],[r*.17,y+hh*.74,X(.9),Z(.9)],[0,y+hh,X(2.3),Z(2.3)]];
  B.turned('hroof',cx,cz,rings,n,{c,s:[.75,.9,1,1.1,1.15]}); B.turned('hbeam',cx,cz,[[r*.55,y+.05],[r,y]],n,{c:[.12,.1,.1]});
  if(finial)H.finial(B,cx+X(2.3),y+hh-.12,cz+Z(2.3),q); };
// Iron at the top of things: a spear, sometimes a vane that has stopped
// believing in the wind.
H.finial=(B,x,y,z,q)=>{ const t=.62+q*.5; for(const a of[0,Math.PI/2]){ const s=Math.sin(a)*.07, c=Math.cos(a)*.07; B.face('dark',[[x-s,y+t*.35,z-c],[x,y,z],[x+s,y+t*.35,z+c],[x,y+t,z]]); B.face('dark',[[x+s,y+t*.35,z+c],[x,y,z],[x-s,y+t*.35,z-c],[x,y+t,z]]); }
  if((q*37)%1<.3){ const a=q*9, s=Math.sin(a), c=Math.cos(a), P=(u,v)=>[x+s*u,y+t*.8+v,z+c*u];
    const shapes=(q*61)%1<.5?[[[-.55,.02],[.4,.02],[.4,.07],[-.55,.07]],[[.38,-.08],[.62,.045],[.38,.17]],[[-.75,-.1],[-.45,.04],[-.75,.2]]]                          // an arrow
      :[[[-.5,.05],[.42,.05],[.42,.1],[-.5,.1]],[[-.3,.1],[.2,.1],[.28,.36],[-.18,.3]],[[.2,.22],[.46,.36],[.34,.52],[.18,.42]],[[-.3,.12],[-.18,.3],[-.58,.55]]];   // a cat, or near enough
    for(const f of shapes){ B.face('dark',f.map(p=>P(...p))); B.face('dark',f.map(p=>P(...p)).reverse()); } } };
