// What crosses a street above a head: covered bridges, arches, timbers wedged
// between two houses that would otherwise meet, washing, and the few iron
// cages nobody has got round to taking down.
const H=LOOK.houses;
// ---------- beasts ----------
// At the corners of the better gutters: a neck, a brow, two ears and a mouth.
H.beast=(B,x,y,z,dx,dz,s=1,k='stone')=>{ const l=Math.hypot(dx,dz); dx/=l; dz/=l; const P=(f,u,v)=>[x+(dx*f+dz*u)*s,y+v*s,z+(dz*f-dx*u)*s], ring=(f,w,lo,hi)=>[P(f,-w,lo),P(f,w,lo),P(f,w,hi),P(f,-w,hi)];
  const R=[ring(-.1,.16,-.2,.12),ring(.42,.13,-.02,.22),ring(.66,.21,.06,.46),ring(1.12,.09,.18,.32)];
  for(let j=0;j<3;j++)for(let i=0;i<4;i++){ const n=(i+1)%4; B.face(k,[R[j][n],R[j][i],R[j+1][i],R[j+1][n]],{s:[1,1,1,1]}); } B.face(k,[...R[3]].reverse());
  B.face(k,[P(.62,-.14,.1),P(.62,.14,.1),P(1.0,.07,-.05),P(1.0,-.07,-.05)],{up:true}); B.face(k,[P(.62,-.14,.06),P(.62,.14,.06),P(1.0,.07,-.1),P(1.0,-.07,-.1)],{down:true});
  for(const e of[-1,1]){ const t=[P(.6,e*.1,.42),P(.74,e*.2,.42),P(.44,e*.27,.82)]; B.face(k,t); B.face(k,[...t].reverse()); } };
// ---------- a cage on a bracket ----------
H.cage=(B,F,u,y,out)=>{ const c=F.at(u,y,out), T=1.35, r=.36; B.beam('dark',F.at(u,y+T+.5,0),F.at(u,y+T+.5,out+.12),[0,1,0],.05,.05,.07); B.beam('dark',F.at(u,y+T-.25,0),F.at(u,y+T+.5,out*.6),[0,1,0],.04,.04,.06); B.beam('dark',[c[0],y+T+.1,c[2]],[c[0],y+T+.5,c[2]],F.n,.02,.02,.03);
  for(let i=0;i<7;i++){ const a=i/7*Math.PI*2, s=Math.sin(a), t=Math.cos(a), lo=[c[0]+s*r*.8,y,c[2]+t*r*.8], mid=[c[0]+s*r,y+T*.62,c[2]+t*r], hi=[c[0],y+T+.12,c[2]]; B.beam('dark',lo,mid,[s,0,t],.028,.028,.04); B.beam('dark',mid,hi,[s,.4,t],.028,.02,.04); }
  B.turned('dark',c[0],c[2],[[.05,y-.12],[r*.86,y],[r*.86,y+.07],[.05,y+.08]],7); B.turned('linen',c[0]+.05,c[2],[[.05,y+.08],[.2,y+.16],[.1,y+.3],[.13,y+.62],[.05,y+.74],[.12,y+.8],[.1,y+.98],[0,y+1.02]],5); };
// ---------- a balcony ----------
H.balcony=(B,h,F,u,y,w)=>{ const c=h.p.beam, g=.78, a=w/2; B.face('hbeam',[F.at(u-a,y,0),F.at(u+a,y,0),F.at(u+a,y,g),F.at(u-a,y,g)],{down:true,c,s:[.4,.4,.6,.6]}); B.face('hbeam',[F.at(u-a,y+.1,0),F.at(u+a,y+.1,0),F.at(u+a,y+.1,g),F.at(u-a,y+.1,g)],{up:true,c}); B.beam('hbeam',F.at(u-a-.06,y+.05,g),F.at(u+a+.06,y+.05,g),F.n,.1,.1,.08,{c});
  for(const s of[-1,1])H.bracket(B,F,u+s*(a-.18),y,g*.8,.6,.1,'hbeam',c);
  B.beam('hbeam',F.at(u-a-.08,y+.98,g),F.at(u+a+.08,y+.94,g),F.n,.07,.07,.08,{c}); B.beam('hbeam',F.at(u+a+.08,y+.94,g-.06),F.at(u-a-.08,y+.98,g-.06),F.n.map(v=>-v),.07,.07,.06,{c}); const n=Math.max(3,Math.round(w/.42)); for(let i=0;i<=n;i++){ const x=u-a+w*i/n; B.beam('hbeam',F.at(x,y+.08,g-.02),F.at(x+.02,y+.95,g-.02),F.n,.055,.045,.06,{c}); }
  for(const s of[-1,1]){ const N=[s*F.n[2],0,-s*F.n[0]]; B.beam('hbeam',F.at(u+s*a,y+.96,0),F.at(u+s*a,y+.96,g),N,.06,.06,.06,{c}); B.beam('hbeam',F.at(u+s*a,y+.5,0),F.at(u+s*a,y+.5,g),N,.05,.05,.05,{c}); } };
// ---------- scaffolding ----------
// hung off the wall on putlogs, so nothing stands in the street
H.scaffold=(B,h,F,u,y,w,top)=>{ const c=[.42,.34,.26], g=.95, n=Math.max(2,Math.round(w/1.9)); let v=y; const rows=Math.max(1,Math.floor((top-y)/1.9));
  for(let r=0;r<=rows;r++){ const yy=y+r*1.9; if(r<rows||rows===1){ for(const N of[[0,1,0],[0,-1,0]])B.beam('hbeam',F.at(u-w/2-.4,yy,.55),F.at(u+w/2+.4,yy+.1,.6),N,.34,.34,.05,{c}); } for(let i=0;i<=n;i++)B.beam('hbeam',F.at(u-w/2+w*i/n,yy-.12,-.05),F.at(u-w/2+w*i/n,yy-.08,g+.22),[0,1,0],.05,.05,.08,{c}); }
  for(let i=0;i<=n;i++){ const x=u-w/2+w*i/n+(i%2?.06:-.05); B.beam('hbeam',F.at(x,y-.5,g),F.at(x+.05,y+rows*1.9+.7+(i%2)*.5,g+.05),F.n,.065,.05,.07,{c}); B.beam('hbeam',F.at(x,y-1.15,0),F.at(x,y-.2,g),[F.n[0]*.6,-.8,F.n[2]*.6],.06,.06,.08,{c}); }
  B.beam('hbeam',F.at(u-w/2,y-.2,g+.06),F.at(u+w/2,y+rows*1.9+.1,g+.06),F.n,.05,.05,.06,{c}); };
// ---------- across the street ----------
// Walks every lane and street for a place where two houses stand face to face,
// and spans some of them. A span's own frame has x across the street.
H.spans=()=>{
  const made={bridges:0,arches:0,shores:0,washing:0,tris:0}, spots=[], used=[];
  const doorNear=(x,z,r)=>interiorDoors.some(d=>Math.hypot(d.outsideX-x,d.outsideZ-z)<r);
  ROAD_RECTS.forEach((r,ri)=>{ if(r.w>9||r.len<9||Math.hypot(r.x1,r.z1)>374||Math.hypot(r.x1,r.z1)<62)return; for(let t=4;t<r.len-4;t+=2.5){ const x=r.x1+r.ux*t, z=r.z1+r.uz*t, nx=-r.uz, nz=r.ux, hit=[null,null];
      for(const s of[0,1])for(let g=1.4;g<9;g+=.35){ const a=H.at(x+nx*g*(s?1:-1),z+nz*g*(s?1:-1)); if(a){ hit[s]=[a,g]; break; } }
      if(hit[0]&&hit[1]){ const gap=hit[0][1]+hit[1][1]; if(gap<13.5)spots.push({x,z,nx,nz,l:hit[0],r:hit[1],gap,k:LOOK.seed(x,z,211),w:r.w}); } } });
  spots.sort((a,b)=>a.k*(.6+a.gap*.06)-b.k*(.6+b.gap*.06));
  const count={bridge:0,arch:0,shore:0,wash:0};
  for(const s of spots){
    const low=Math.min(s.l[0].p.wallTop,s.r[0].p.wallTop), kind=low>7&&s.gap<11.5&&count.bridge<26?'bridge':low>5&&s.gap<9.6&&count.arch<30&&s.k>.12?'arch':s.gap<9&&count.shore<40&&s.k>.3?'shore':'wash';
    if(kind==='wash'&&(count.wash>70||s.gap>11||low<4.9))continue;
    if(used.some(u=>Math.hypot(u.x-s.x,u.z-s.z)<(kind===u.kind&&kind!=='wash'?34:kind==='wash'||u.kind==='wash'?9:15)))continue;
    // the frame sits where the left house's wall is, x running to the right one
    const ry=Math.atan2(-s.nz,s.nx), mid=(s.r[1]-s.l[1])/2, cx=s.x+s.nx*mid, cz=s.z+s.nz*mid, a=s.gap/2, B=H.bench(cx,cz,ry), q=k=>LOOK.seed(s.x,s.z,k), pl=s.l[0].p, tint=pl.beam;
    used.push({x:s.x,z:s.z,kind}); count[kind]++;
    if(kind==='bridge'){ const y=4.0+q(1)*.35+(low>9.6&&q(2)<.35?2.5:0), hh=2.35, w=1.25, L=a+.7, stone=!pl.timber, k=stone?'stone':'hframe', c=pl.daub;
      for(const f of[1,-1]){ const F=B.wall(0,f*w,0,f); if(stone)B.face('stone',[F.at(-L,y),F.at(L,y),F.at(L,y+hh),F.at(-L,y+hh)],{s:[1,1,.7,.7]}); else H.panels(B,F,-L,L,y,y+hh,Math.max(2,Math.round(L*2/2.4)),i=>(i+Math.floor(q(3)*8))%8,c,{top:.65});
        const n=Math.max(2,Math.round(a/1.15)); for(let i=0;i<n;i++)H.window(B,F,-a+2*a*(i+.5)/n,y+.62,.72,1.35,[0,1,2,4][Math.floor(q(9)*3.4)],{frame:2,key:stone?'stone':'hbeam',c:tint,out:.05});
        B.beam(stone?'stone':'hbeam',F.at(-L,y+.02),F.at(L,y+.02),F.n,.22,.22,.18,{c:tint,flat:true});
        // the arch under it, or the knees
        if(stone){ const N=6; let was=null; for(let i=0;i<=N;i++){ const t=i/N*2-1, v=y-.62*Math.pow(Math.abs(t),2.2); const now=[t*a,v]; if(was)B.face('stone',[F.at(was[0],was[1]-.02,-.02),F.at(now[0],now[1]-.02,-.02),F.at(now[0],y+.05,-.02),F.at(was[0],y+.05,-.02)],{s:[.8,.8,.9,.9]}); was=now; } }
        else for(const e of[-1,1])B.beam('hbeam',F.at(e*(a+.05),y-.6,-.1),F.at(e*(a-1.5),y-.02,-.1),F.n,.14,.12,.12,{c:tint}); }
      B.face(stone?'stone':'hbeam',[[-L,y-.1,-w],[L,y-.1,-w],[L,y-.1,w],[-L,y-.1,w]],{down:true,c:tint,s:[.45,.45,.45,.45]});
      const fake={x:s.x,z:s.z,accent:'amber',near:{},open:{},street:{back:true},p:{...pl,tier:1,timber:false,stoneTop:false,horns:false}}; H.pitch(B,fake,{cx:0,cz:0,hs:w,len:L*2,axis:'x',y:y+hh,rise:2.5,over:.35,front:0,back:0,face:false,tail:false,sag:.35,horn:0,segs:3,crest:!stone?0:1});
      made.bridges++; }
    else if(kind==='arch'){ const y=3.5, up=1.15+q(1)*.5, w=.45, L=a+.35, N=8, P=t=>y+up*Math.pow(1-Math.pow(Math.abs(t),1.9),.8), k=pl.timber&&q(2)<.5?pl.wallKey:'stone', top=t=>y+up+.62+.55*(1-Math.abs(t));
      for(const f of[1,-1]){ const F=B.wall(0,f*w,0,f); for(let i=0;i<N;i++){ const t0=i/N*2-1,t1=(i+1)/N*2-1; B.face(k,[F.at(t0*L,P(t0)),F.at(t1*L,P(t1)),F.at(t1*L,top(t1)),F.at(t0*L,top(t0))]); B.face('stone',[F.at(t0*L,P(t0)-.03,-.02),F.at(t1*L,P(t1)-.03,-.02),F.at(t1*L,P(t1)+.3,.09),F.at(t0*L,P(t0)+.3,.09)],{s:[1,1,1,1]}); } }
      for(let i=0;i<N;i++){ const t0=i/N*2-1,t1=(i+1)/N*2-1; B.face('stone',[[t0*L,P(t0),-w],[t1*L,P(t1),-w],[t1*L,P(t1),w],[t0*L,P(t0),w]],{down:true}); B.face('stone',[[t0*L,top(t0),-w],[t1*L,top(t1),-w],[t1*L,top(t1),w],[t0*L,top(t0),w]],{up:true}); }
      B.box('stone',0,top(0)-.1,0,.5,.55,.9,{skip:[3],top:[.6,.6]}); H.finial(B,0,top(0)+.4,0,q(5)); if(q(6)<.5)for(const e of[-1,1])B.box('stone',e*a*.62,top(.62)-.1,0,.34,.8,.7,{skip:[3],top:[.2,.4]});
      made.arches++; }
    else if(kind==='shore'){ const y=3.9+q(1)*.6, n=low>6.2?2:1; for(let i=0;i<n;i++){ const z=(i-.5*(n-1))*1.1+(q(3+i)-.5)*.4, v=y+i*1.3; for(const N of[[0,0,1],[0,0,-1]])B.beam('hbeam',[-a-.3,v,z],[a+.3,v+.25*(q(4)-.5),z],N,.17,.14,.16,{c:tint}); for(const e of[-1,1])for(const N of[[0,0,1],[0,0,-1]])B.beam('hbeam',[e*(a+.1),v+.95,z],[e*(a-1.1),v+.05,z],N,.1,.1,.11,{c:tint}); } made.shores++; }
    else { const y=Math.min(low-.3,5.2+q(1)*1.6), sag=.35+q(2)*.3, Y=t=>y-sag*(1-t*t), n=6; for(let i=0;i<n;i++){ const t0=i/n*2-1,t1=(i+1)/n*2-1; for(const N of[[0,0,1],[0,0,-1]])B.beam('hbeam',[t0*(a+.2),Y(t0),0],[t1*(a+.2),Y(t1),0],N,.02,.02,.025,{c:[.3,.28,.24]}); }
      let u=-a*.75; let i=0; while(u<a*.72){ const w=.42+q(10+i)*.6, l=Math.min(.75+q(20+i)*.6,Y(u/a)-3.5), c=[[.62,.6,.54],[.4,.36,.3],[.34,.4,.46],[.5,.3,.24],[.36,.4,.28]][Math.floor(q(30+i)*5)], y0=Y(u/a),y1=Y((u+w)/a), d=(q(40+i)-.5)*.3; if(l>.35){ if(i%3===1){ B.face('hcloth',[[u+.1*w,y0-l,d],[u+.42*w,y0-l*1.02,d],[u+.5*w,y0-l*.4,d*.5],[u,y0,0]],{c}); B.face('hcloth',[[u+.58*w,y1-l*.98,d],[u+.92*w,y1-l,d],[u+w,y1,0],[u+.5*w,y0-l*.4,d*.5]],{c}); B.face('hcloth',[[u,y0,0],[u+.5*w,y0-l*.4,d*.5],[u+w,y1,0]],{c,s:[.9,.8,.9]}); } else B.face('hcloth',[[u,y0-l*.95,d],[u+w*.5,y0-l*1.05,d*1.4],[u+w,y1-l*.93,d],[u+w,y1,0],[u,y0,0]],{c,s:[.8,1.05,.8,.95,.95]}); } u+=w+.12+q(50+i)*.3; i++; }
      made.washing++; }
    made.tris+=B.done();
  }
  made.spots=spots.length; return made; };
