// The small insides: every shut house's room, and the homes and shops you can
// walk straight into. The furniture is the city's own, taken into the painted
// layers; the room round it is made here. Each house has a colour that comes in
// at its window. Places are measured from the middle of the floor, door at +z.
const {Room,TAU,hash,LIN,step,mix,FLAME,WARM,IRON}=LOOK.rooms, R=LOOK.rooms;
const WEAR={wood:'timber',dark:'grain',stone:'ashlar',brick:'brick',cloth:'cloth',linen:'cloth',sacking:'cloth',slate:'ashlar',straw:'cloth',roof:'plank',window:'glass',amber:'glass',arcane:'glass',fire:'glass',violetpane:'glass',nightpane:'glass',flag:'flag'};
const TONE={wood:0xb08a6a,dark:0x443e46,stone:0xa8a0a4,brick:0xa88878,cloth:0x7a2c34,linen:0xb8ac94,sacking:0x927a56,slate:0x707480,straw:0xa8843c,roof:0x8a6a52,window:0xffb860,amber:0xffa040,arcane:0xa080ff,fire:0xff7a28,violetpane:0xa080ff,foliage:0x4a7a44};
// what comes in at the window, and the plaster it falls on
const HUES=[[0x4fe07a,0x2f9a58,0xb8f070,0x5a7f60],[0xffa040,0xd05a28,0xffe090,0x9a7a54],[0x6a9cff,0x3a5ad0,0xc8dcff,0x66749a],[0xa87cff,0x5a34c0,0xf0b0ff,0x786a94],[0xff6a80,0xa03058,0xffc080,0x96686a],[0x48d8d0,0x1f7a90,0xc8ffe8,0x587c80]];
const TRADE={forges:1,granary:0,yards:4,shops:2}, SHOP={baker:1,grocer:0,chandler:1,draper:4,ironmonger:1,saddler:4,bookseller:2,apothecary:3};
const BACK=.06;

function raise(rec){ const w=raising(rec); let q; while(!(q=w.next()).done); return q.value; }
function* raising(rec){ const cell=rec.kind==='cell', shop=rec.shop, a=rec.w/2, b=rec.d/2, seed=Math.abs(Math.round((cell?rec.cell.slot*7.7:rec.cx*3.1+rec.cz*5.3)+rec.w*11))%9973+1, rm=new Room(seed), B=rm.b, ry=rec.ry||0, trade=cell?rec.cell.trade:null, rnd=k=>hash(seed,k,83);
  const hue=HUES[trade?TRADE[trade]:shop?SHOP[shop.kind]??1:Math.floor(rnd(1)*6)], C=hue[0], eave=2.56, ridge=cell?eave+Math.min(2.7,a*.86):eave, F=.106, y0=cell?rec.lift||0:0;
  B.set(0,0,0,ry); const co=Math.cos(ry), si=Math.sin(ry), home=(x,z)=>{ x-=rec.cx; z-=rec.cz; return [x*co-z*si,x*si+z*co]; };
  // ---- what stands in it
  let n=0; for(const k in rec.parts)for(const g of rec.parts[k]){ if(k==='hstone-grey')continue; const ln=WEAR[k]||(k.startsWith('hglass')?'glass':'grain'); B.take(g,ln,{c:TONE[k]??0x8a8078,g:ln==='glass'?.8:0,off:[rec.cx,rec.cz],ry}); if(++n%24===0)yield; }
  const cols=(rec.cellColliders||[]).slice(cell?4:0).map(c=>{ const [x,z]=home(c.x,c.z); return {x,z,w:c.box?c.hw:c.r,d:c.box?c.hd:c.r}; }), bare=(x,z,w=.4,d=.4)=>!cols.some(c=>Math.abs(c.x-x)<c.w+w&&Math.abs(c.z-z)<c.d+d)&&!(Math.abs(x)<1.15+w&&z>b-2.2);
  // ---- floor, walls, a post at each yard and a half
  const stone=!!(trade||shop), low=stone?'rubble':rnd(2)<.5?'plank':'rubble', lh=low==='plank'?1.02:1.15, lc=low==='plank'?0x9a7a62:0x9c968e, pc=hue[3], j=.72, dh=2.12;
  B.sheet(stone?'flag':'plank',(u,v)=>[(u-.5)*2*a,F,(v-.5)*2*b],Math.round(a*2.6),Math.round(b*2.6),{uv:[2*a,2*b],to:[0,9,0],c:stone?0xc8bca8:0xb08c70});
  const wall=(x0,z0,x1,z1,top)=>{ rm.wall(low,x0,z0,x1,z1,F-.02,lh,{c:lc,seg:.75}); rm.wall('plaster',x0,z0,x1,z1,lh,top,{c:pc,seg:.75}); rm.post(x0,lh,z0,x1,lh,z1,.065,{wild:.01}); };
  wall(-a+.02,-b,-a+.02,b,eave); wall(a-.02,-b,a-.02,b,eave); wall(-a,-b+.02,a,-b+.02,eave); for(const s of[-1,1])wall(s*j,b-.02,s*a,b-.02,eave); rm.wall('plaster',-j,b-.02,j,b-.02,dh,eave,{c:pc});
  for(const x of[-1,1]){ for(const z of[-1,1])rm.post(x*(a-.1),0,z*(b-.1),x*(a-.12),eave,z*(b-.12),.15); rm.post(x*(a-.06),eave,-b,x*(a-.06),eave,b,.14); const m=Math.max(1,Math.round(b*2/2.1)-1); for(let i=1;i<=m;i++){ const z=(i/(m+1)-.5)*2*b; rm.post(x*(a-.02),0,z,x*(a-.03),eave,z,.1); if(rnd(i*3+x)<.6)rm.post(x*(a-.02),lh,z,x*(a-.02),eave-.1,z+(rnd(i)<.5?.8:-.8),.065,{bow:[0,.12,0]}); } } for(const z of[-1,1])rm.post(-a,eave,z*(b-.06),a,eave,z*(b-.06),.14);
  yield;
  // ---- over it: a roof of its own for a house you go into, boards and beams for the rest
  if(cell){ const slope=(ridge-eave)/a; for(const s of[-1,1]){ B.sheet('plank',(u,v)=>[s*a*(1-v),mix(eave,ridge,v),(u-.5)*2*b],Math.round(b*2),5,{uv:[2*b,Math.hypot(a,ridge-eave)],to:[0,1,0],c:0x866a56,swap:true}); const m=Math.round(b*2/1.1); for(let i=0;i<=m;i++)rm.post(s*a,eave-.04,(i/m-.5)*(2*b-.2),0,ridge-.1,(i/m-.5)*(2*b-.2),.07,{sides:4,wild:.02}); rm.post(s*a*.5,mix(eave,ridge,.5)-.12,-b,s*a*.5,mix(eave,ridge,.5)-.12,b,.1,{wild:.02}); }
    rm.post(0,ridge-.18,-b,0,ridge-.18,b,.14,{wild:.01}); for(const s of[-1,1])B.sheet('plaster',(u,v)=>[(u-.5)*2*a*(1-v),mix(eave,ridge,v),s*(b-.03)],8,4,{uv:[2*a,ridge-eave],to:[0,eave,0],c:pc});
    for(const z of b>3?[-b*.36,b*.36]:[0]){ rm.post(-a,eave-.02,z,a,eave-.02,z,.15,{sag:-.012,wild:.03}); rm.post(0,eave+.1,z,0,ridge-.2,z,.11); for(const s of[-1,1]){ rm.post(s*(a-.06),1.75,z,s*(a-.62),eave-.1,z,.085,{bow:[s*.08,.08,0]}); rm.post(s*a*.42,eave+.08,z,s*.08,eave+slope*a*.6,z,.08,{bow:[s*.1,.12,0]}); } }
    // the window in the gable, which is why the room is that colour
    const wr=Math.min(.95,(ridge-eave)*.4+.08), wy=eave+wr*.62+.12; rm.round(0,wy,-b+BACK,0,wr,hue,{frame:'timber',petals:6,shine:1.35,throw:Math.min(4.6,b*1.35),beam:.15,floor:.1}); for(const s of[-1,1])rm.light(s*a*.5,eave+.4,-b*.2,C,.5,3.2); }
  else { B.sheet('plank',(u,v)=>[(u-.5)*2*a,eave-.07,(v-.5)*2*b],Math.round(a*2),Math.round(b*2),{uv:[2*a,2*b],to:[0,0,0],c:0x927660}); const m=Math.max(2,Math.round(b*2/1.5)); for(let i=0;i<m;i++)rm.post(-a,eave-.16,((i+.5)/m-.5)*2*b,a,eave-.16,((i+.5)/m-.5)*2*b,.13,{sag:-.008,wild:.03}); }
  // ---- the front: panes either side of a heavy door
  { const wx=(a+j)/2, ww=Math.min(.95,(a-j)*.55); if(ww>.42)for(const s of[-1,1]){ const lite=(rnd(20+s)<.5)===(s>0)||!cell?C:hue[1]; B.at(s*wx,1.18,b-.05,Math.PI,()=>{ B.fan('grain',[[-ww/2-.05,-.05,0],[ww/2+.05,-.05,0],[ww/2+.05,.92,0],[-ww/2-.05,.92,0]],[0,0,1],{c:0x08080c}); const nx=ww>.7?3:2; for(let i=0;i<nx;i++)for(let q=0;q<3;q++){ const x0=-ww/2+i*ww/nx+.018, x1=x0+ww/nx-.036, yy=q*.3+.018; B.fan('glass',[[x0,yy,.02],[x1,yy,.02],[x1,yy+.262,.02],[x0,yy+.262,.02]],[0,0,1],{c:(i+q)%3===1?hue[2]:lite,g:.36+.24*hash(seed,i*5+q,s+4)}); } B.box('timber',ww+.34,.1,.24,0,-.1,.1,{c:0xa8886c}); for(const e of[-1,1])rm.post(e*(ww/2+.07),-.06,.05,e*(ww/2+.05),.98,.05,.055); rm.post(-ww/2-.1,.96,.05,ww/2+.1,.96,.05,.07); }); rm.light(s*wx,1.7,b-.9,C,.9,3.4); rm.g.halo(B.w([s*wx,1.6,b-.25]),.85,C,.14); if(rnd(30+s)<.7)for(let i=0;i<3;i++)rm.dish(s*wx+(i-1)*.24,1.13,b-.18,seed+i*7+s); }
    if(cell){ B.sheet('plank',(u,v)=>[(u-.5)*1.34,v*dh,b-.05],2,3,{uv:[1.34,dh],to:[0,1,0],c:0x94705a,swap:true}); for(const y of[.4,1.05,1.75])B.box('grain',1.24,.09,.04,0,y,b-.08,{c:IRON}); B.lump('grain',.06,.48,1.02,b-.14,{c:0xb08a3a}); } for(const s of[-1,1])rm.post(s*(j+.02),0,b-.06,s*(j-.02),dh+.08,b-.08,.13); rm.post(-j-.2,dh+.05,b-.07,j+.2,dh+.05,b-.07,.13,{bow:[0,.08,0]}); }
  yield;
  // ---- the fires and lamps that are there already: what they look like, and their light laid in
  for(const e of rec.fires||[]){ const [x,z]=home(e.x,e.z), y=e.y, forge=trade==='forges'&&z<0;
    if(y>1.85){ const zz=z, yy=y+.06; if(!bareOver(x,zz))continue; rm.lantern(x,yy,zz,.2,{top:cell?ridge-.2:eave-.1,c:shop?mixHue(C):0xffa648,p:3,r:8}); }
    else if(y<.85||forge){ const s=Math.sign(x)||1, fx=forge?x:s*(a-.42), fz=forge?-b+.55:z, fy=forge?.95:.24; for(let i=0;i<4;i++)rm.g.flame(B.w([fx+(forge?(i-1.5)*.24:-s*.04),fy,fz+(forge?0:(i-1.5)*.2)]),.36+.2*hash(i,seed,3),FLAME,1); rm.g.halo(B.w([fx-(forge?0:s*.3),fy+.2,fz+(forge?.3:0)]),1.5,0xff6a1e,.42); rm.light(forge?x:x-s*.35,Math.max(.8,y+.25),forge?z+.2:z,0xff7a28,2.7,6.5); for(let i=0;i<4;i++)B.lump('glass',.075,fx+(forge?(i-1.5)*.26:0),fy-.04,fz+(forge?.05:(i-1.5)*.17),{c:0xff6a20,g:.9,rows:3,sides:5});
      if(!forge){ B.box('rubble',.62,eave-1.95+(cell?.25:0),1.05,s*(a-.3),1.95+(eave-1.95)/2,z,{c:0x9c948e,top:[.8,.7]}); rm.post(s*(a-.66),1.98,z-.85,s*(a-.66),1.98,z+.85,.1); for(let i=0;i<5;i++)rm.dish(s*(a-.6),2.06,z+(i-2)*.29,seed+i*5); rm.candle(s*(a-.62),2.06,z+.78,.16); } }
    else { rm.g.halo(B.w([x,y+.04,z]),.8,0xffa648,.5); rm.light(x,y+.35,z,0xffa648,2.4,5.8); } }
  function bareOver(x,z){ return Math.abs(x)<a-.2&&Math.abs(z)<b-.2; }
  function mixHue(c){ return c===HUES[1][0]?0xffa648:0xffb870; }
  // ---- what a house gathers: shelves above head height, wax, things hung up to dry
  const spots=[]; for(const s of[-1,1])for(const f of[-.55,-.05,.4])spots.push([s,f*b]); let shelves=0;
  spots.forEach(([s,z],i)=>{ const k=rnd(40+i), fire=(rec.fires||[]).some(e=>{ const [x,q]=home(e.x,e.z); return e.y<.85&&x*s>0&&Math.abs(q-z)<1.35; }); if(fire||shop&&Math.abs(z)<b*.45)return;
    if(k<.5){ B.at(s*(a-.03),0,z,-s*Math.PI/2,()=>{ B.box('timber',1.25,.06,.27,0,1.86,.14,{c:0xa8886c}); for(const q of[-.45,.45])rm.post(q,1.6,.02,q,1.84,.22,.035); for(let q=0;q<5;q++)rm.dish((q-2)*.24,1.89,.14,seed+i*11+q); if(shelves++<2)rm.candles(.5,1.89,.14,2,.05,{light:shelves<2,p:.8,r:3}); }); }
    else if(k<.68){ B.at(s*(a-.04),0,z,-s*Math.PI/2,()=>rm.banner(0,2.36,0,0,.72,1.15,[0x6a2a34,0x2c4a5a,0x4a3a6a,0x3e5a34][Math.floor(rnd(50+i)*4)],{mark:0xc09a4a,kind:i%2})); }
    else if(k<.8)B.at(s*(a-.06),1.75,z,-s*Math.PI/2,()=>{ B.lump('grain',.17,0,0,.12,{c:0xb8ac90,s:[1,1.1,1]}); for(const q of[-1,1]){ B.tube('grain',[[q*.1,.14,.08],[q*.32,.26,.05],[q*.42,.5,.12]],t=>.045*(1.1-t),4,{c:0x7a6650}); B.lump('grain',.04,q*.07,.03,.27,{c:0x08070a,rows:3,sides:4}); } }); });
  const beams=cell?(b>3?[-b*.36,b*.36]:[0]):[...Array(Math.max(2,Math.round(b*2/1.5)))].map((_,i,A)=>((i+.5)/A.length-.5)*2*b), low0=cell?eave-.16:eave-.3; beams.forEach((z,i)=>{ if(!cell&&i%2)return; const m=Math.floor(a*2.2); for(let q=0;q<m;q++){ const x=(q-(m-1)/2)*.42+.1*Math.sin(q*3+seed), k=hash(q,i+seed,91); if(k<.25||z>b-2.4&&Math.abs(x)<a*.8)continue; hang(x,low0,z+.12,k,q); } });
  function hang(x,y,z,k,q){ const kind=shop?shop.kind:trade==='forges'?'ironmonger':trade==='yards'?'saddler':trade==='granary'?'grocer':k<.6?'apothecary':'grocer', l=.1+.12*k; rm.chain(x,y-l,z,x,y+.1,z,.009); const Y=y-l;
    if(kind==='ironmonger'){ if(q%3===0)B.turned('grain',[[.05,-.24],[.13,-.2],[.15,-.05],[.12,0]],8,x,Y,z,{c:0x5a4a48}); else if(q%3===1){ const P=[]; for(let i=0;i<=8;i++){ const e=.7+i/8*4.9; P.push([x+Math.sin(e)*.1,Y-.12+Math.cos(e)*.12,z]); } B.tube('grain',P,.024,4,{c:0x8a8a98}); } else B.box('grain',.05,.3,.03,x,Y-.15,z,{c:0x8890a0,top:[.4,1]}); }
    else if(kind==='saddler'){ const P=[]; for(let i=0;i<=10;i++){ const e=i/10*TAU; P.push([x+Math.sin(e)*.14,Y-.17+Math.cos(e)*.19,z]); } B.tube('cloth',P,.045,5,{c:q%2?0x5a3424:0x7a4a2a,loop:true,up:[0,0,1]}); }
    else if(kind==='chandler'){ for(let i=0;i<4;i++)B.turned('grain',[[.022,-.3],[.026,-.02],[.004,.04]],5,x+(i-1.5)*.065,Y,z,{c:0xe8d8b0,g:.06}); }
    else if(kind==='draper'){ const c=[0x7a2a3a,0x2a4a7a,0x6a5a2a,0x4a2a6a][q%4]; B.sheet('cloth',(u,v)=>[x+(u-.5)*.36,Y-v*(.36+.06*Math.sin(u*9)),z+.03*Math.sin(u*14)],5,2,{uv:[.36,.4],c,both:true}); }
    else if(kind==='bookseller')rm.lantern(x,Y-.1,z,.1,{c:0x88b0ff,light:false});
    else if(kind==='grocer'||kind==='baker'){ if(q%3)for(let i=0;i<4;i++)B.lump('grain',.055,x+.05*(i%2?1:-1),Y-.06-i*.065,z,{c:kind==='baker'?0xc08a4a:q%3===1?0xc8b088:0x9a4a3a,rows:3,sides:5}); else B.turned('grain',[[.02,-.34],[.09,-.26],[.11,-.14],[.05,0]],7,x,Y,z,{c:0x8a4a3a}); }
    else { const c=[0x6a8a4a,0x8a6a9a,0x9a8a4a][q%3]; for(let i=0;i<4;i++){ const e=i*1.6+q; B.turned('cloth',[[.0,-.34],[.07,-.26],[.035,-.08],[.012,0]],4,x+Math.sin(e)*.045,Y,z+Math.cos(e)*.045,{c,r:[Math.cos(e)*.2,0,-Math.sin(e)*.2]}); } } }
  if(!cell)rm.light(0,1.9,b*.25,0xffb870,1.3,4.6);
  // ---- a corner or two put to use, where nobody walks
  let filled=0; for(const [sx,sz] of [[-1,-1],[1,-1],[1,1],[-1,1]]){ const x=sx*(a-.42), z=sz*(b-.42), k=rnd(70+sx*2+sz); if(filled>1||!bare(x,z,.32,.32))continue; filled++; rm.candles(x+sx*.12,F,z+sz*.12,k<.5?7:4,.16,{p:.9,r:3.2}); if(k>.3)B.box('plank',.36,.3,.3,x+sx*.16,F+.15,z-sz*.24,{c:0x9a7a5a,r:[0,k*2,0]}); }
  if(trade==='granary')for(let i=0;i<5;i++)B.lump('cloth',.24,-a+.4+i*.5,1.5+(i%2)*.1,-b+.34,{c:0x9a8258,s:[1,1.2,.9]});
  if(trade==='yards'){ B.at(a-.1,1.72,-b*.52,-Math.PI/2,()=>{ const P=[]; for(let i=0;i<=14;i++)P.push([Math.sin(i/14*TAU)*.5,Math.cos(i/14*TAU)*.5,.08]); B.tube('timber',P,.05,5,{loop:true,up:[0,0,1]}); for(let i=0;i<4;i++){ const e=i/4*Math.PI; B.box('timber',.05,.98,.05,0,0,.08,{r:[0,0,e]}); } B.lump('timber',.1,0,0,.1); }); }
  rm.g.dust([-a*.6,.6,-b*.7,a*.6,cell?3.4:2.2,b*.5],cell?24:12,C,.5,seed);
  yield;
  const q=LIN(C), m=Math.max(...q), dim=cell?1:1.45, amb=q.map((v,i)=>(v/m*.055+[.03,.024,.022][i])*dim);
  const G=yield* rm.builds({amb:(x,y,z,ny)=>{ const X=x*co-z*si, Z=x*si+z*co, e=Math.min(a-Math.abs(X),b-Math.abs(Z)), o=(.5+.5*step(0,.8,e))*(.6+.4*step(0,.8,y))*(ny<-.5?.7:1); return [amb[0]*o,amb[1]*o,amb[2]*o]; },wonk:.02}); G.position.set(rec.cx,0,rec.cz); G.name='room-'+rec.id; return G; }
const firesOf=(rec,lift=0)=>lights.filter(e=>e.home===rec&&e.base>.2).map(e=>({x:e.light.position.x,y:e.light.position.y-lift,z:e.light.position.z}));

// A house's cell, when it is entered.
R.cell=(rec,parts)=>{ R.ready(); rec.fires=firesOf(rec); rec.parts=parts; const t=performance.now(), G=raise(rec); for(const k in parts)parts[k].forEach(g=>g.dispose()); rec.parts=null; LOOK.report.rooms.cell=[Math.round(G.userData.tris),Math.round(performance.now()-t)]; return G; };
// The walk-in ones stand in the street, shop doors open: raised a slice at a
// time as you come near, all at once if you are through the door first.
const SHOW=16, KEEP=22, DROP=60, near=interiorDoors.filter(d=>(d.kind==='shop'||d.kind==='home')&&d.parts), up=new Map(); let job=null, clock=0;
R.near=up;
function done(rec,G){ up.set(rec,G); G.visible=false; scene.add(G); }
syncShopRooms=dt=>{ clock-=dt; if(job){ const until=performance.now()+3; let q; do q=job.w.next(); while(!q.done&&performance.now()<until); if(q.done){ done(job.rec,q.value); job=null; clock=0; } } if(clock>0)return; clock=.3; let next=null, best=1e9;
  for(const d of near){ const q=Math.hypot(player.x-d.cx,player.z-d.cz), inside=activeInterior===d; let G=up.get(d); if(!G&&q>SHOW+6&&!inside)continue;
    if(!G&&inside){ R.ready(); d.fires=d.fires||firesOf(d); if(job&&job.rec===d){ let s; while(!(s=job.w.next()).done); done(d,s.value); job=null; } else done(d,raise(d)); G=up.get(d); }
    if(!G){ if(q<best){ best=q; next=d; } continue; } if(q>DROP&&!inside){ scene.remove(G); G.traverse(o=>{ if(o.geometry)o.geometry.dispose(); }); up.delete(d); continue; }
    G.visible=(inside||!activeInterior)&&player.y<60&&(inside||q<(G.visible?KEEP:SHOW))&&(d.kind==='shop'||inside||q<9); }
  if(next&&!job){ next.fires=next.fires||firesOf(next); job={rec:next,w:raising(next)}; } };

// A plain big room for whatever wants one: stone or boards, posts, a beamed
// roof, lanterns too high to knock, and a window at the far end.
const LAYER_OF=(m,no)=>m===Skins.brick?'brick':m===Skins.wood?'plank':m===Skins.cobble?'flag':m===Skins.wall2||m===Skins.wall?'plaster':no, Skins=MATS;
R.hold=({w,d,h,wall,floor,roof,hue=0xffa040,seed=1})=>{ R.ready(); const rm=new Room(seed%9973+5), B=rm.b, a=w/2, b=d/2, wl=LAYER_OF(wall,'ashlar'), c={brick:0xa88c7c,plank:0x9a7a62,plaster:0x86786c,ashlar:0x9a96a0}[wl]||0x9a96a0, H=[hue,hue===0xffa040?0xd05a28:0x3a5ad0,0xffe090];
  const fl=LAYER_OF(floor,'flag'); B.sheet(fl,(u,v)=>[(u-.5)*w,.012,(v-.5)*d],Math.round(w/.8),Math.round(d/.8),{uv:[w,d],to:[0,9,0],c:fl==='plank'?0xb08c70:0xc8bca8}); const rl=LAYER_OF(roof,'plank'); B.sheet(rl,(u,v)=>[(u-.5)*w,h,(v-.5)*d],Math.round(w),Math.round(d),{uv:[w,d],to:[0,0,0],c:0x7a6250});
  for(const s of[-1,1]){ rm.wall(wl,s*a,-b,s*a,b,0,h,{c}); rm.wall(wl,-a,s*b,a,s*b,0,h,{c}); const n=Math.max(2,Math.round(d/2.6)), m=Math.max(2,Math.round(w/2.6)); for(let i=0;i<=n;i++)rm.post(s*(a-.08),0,(i/n-.5)*(d-.3),s*(a-.1),h,(i/n-.5)*(d-.3),.15); for(let i=1;i<m;i++)rm.post((i/m-.5)*w,0,s*(b-.08),(i/m-.5)*w,h,s*(b-.1),.14); rm.post(s*(a-.1),h-.15,-b,s*(a-.1),h-.15,b,.18); rm.post(-a,h-.15,s*(b-.1),a,h-.15,s*(b-.1),.18); if(h>3)for(let i=0;i<n;i++)if((i+(s>0?1:0))%2)rm.lantern(s*(a-.42),Math.min(h-.9,2.75),((i+.5)/n-.5)*(d-.3),.24,{c:0xffa648,p:1.8,r:6.5,top:h-.2}); }
  const n=Math.max(2,Math.round(d/2.4)); for(let i=0;i<n;i++){ const z=((i+.5)/n-.5)*d; rm.post(-a,h-.22,z,a,h-.22,z,.2,{sag:-.01,wild:.03}); if(h>4)for(const s of[-1,1])rm.post(s*(a-.1),h-1.5,z,s*(a-1.3),h-.35,z,.11,{bow:[s*.14,.12,0]}); }
  if(h>4)rm.round(0,h-1.35,-b+.08,0,.92,H,{frame:'timber',petals:8,shine:1.5,throw:Math.min(7,d*.6),beam:.14}); rm.light(0,h*.6,0,hue,1.2,Math.max(w,d)*.7); rm.g.dust([-a*.7,.5,-b*.7,a*.7,h*.8,b*.7],40,hue,.5,seed); const q=LIN(hue), m=Math.max(...q); return rm.build({amb:(x,y,z,ny)=>{ const o=.55+.45*step(0,1.6,Math.min(a-Math.abs(x),b-Math.abs(z))); return [(q[0]/m*.05+.03)*o,(q[1]/m*.05+.026)*o,(q[2]/m*.05+.03)*o]; }}); };

// Weeds were sown by the streets, which do not know what is a floor: any that
// came up inside a room are pulled.
SPARE.unshift(()=>{ const C=8, grid=new Map(); for(const d of interiorDoors){ if(d.kind==='cell')continue; const r=Math.hypot(d.w,d.d)/2; for(let i=Math.floor((d.cx-r)/C);i<=Math.floor((d.cx+r)/C);i++)for(let j=Math.floor((d.cz-r)/C);j<=Math.floor((d.cz+r)/C);j++){ const k=i*1000+j, l=grid.get(k); if(l)l.push(d); else grid.set(k,[d]); } }
  const inside=(x,z)=>(grid.get(Math.floor(x/C)*1000+Math.floor(z/C))||[]).some(d=>{ const dx=x-d.cx, dz=z-d.cz, c=Math.cos(d.ry||0), s=Math.sin(d.ry||0); return Math.abs(dx*c-dz*s)<d.w/2-.12&&Math.abs(dx*s+dz*c)<d.d/2-.12; }); let pulled=0;
  const m4=new THREE.Matrix4(); scene.traverse(o=>{ if(o.name==='forest'&&o.isBatchedMesh){ for(let i=0;i<o.instanceCount;i++){ o.getMatrixAt(i,m4); const e=m4.elements; if(e[13]<3&&inside(e[12],e[14])){ m4.makeScale(0,0,0); o.setMatrixAt(i,m4); pulled++; } } return; }
    if(o.name!=='street-weed'||!o.geometry||!o.geometry.index)return; const P=o.geometry.attributes.position, I=o.geometry.index; for(let i=0;i<I.count;i+=3){ const a=I.getX(i), b=I.getX(i+1), c=I.getX(i+2); if(a!==b&&P.getY(a)<4&&inside((P.getX(a)+P.getX(b)+P.getX(c))/3,(P.getZ(a)+P.getZ(b)+P.getZ(c))/3)){ I.setX(i+1,a); I.setX(i+2,a); pulled++; } } if(pulled)I.needsUpdate=true; }); LOOK.report.rooms.weeds=pulled; return false; });
