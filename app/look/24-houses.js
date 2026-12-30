// Which house gets what. Quarter by quarter: tall, spired and stony under the
// citadel; crooked timber in the lower town; patched lean-tos against the
// walls; and everywhere the odd one that has gone its own way.
const H=LOOK.houses, tint=H.tint, seed=LOOK.seed;
const ROOFS={close:[0x59658e,0x655c92,0x4f5a72,0x6b5a74],north:[0x6d5f80,0x5d6784,0x66564c,0x7a5a50],south:[0x66784c,0x77704a,0x64523f,0x7f5b40],west:[0x9a5a3e,0x65544f,0x825a3a,0x5b5762],east:[0x4f6c8a,0x5f7290,0x565e86,0x5f6e58]};
const DAUBS={close:[0x98a0b4,0xa69cac,0xb3a88c],north:[0xb7a98c,0xa494a2,0x9a8c74],south:[0xb0a070,0x8f9a6c,0xb48a60],west:[0xb58662,0x9c8474,0xa89878],east:[0x8ea0ac,0xb0a890,0x88989a]};
const BEAMS=[0xc2a689,0x9f8a7c,0x8c8792,0xb58a68], SHUTS=[0x7f9a74,0x8c5a48,0x5d7a92,0x9c8a5a];
const pickBy=(list,s)=>list[Math.min(list.length-1,Math.floor(s*list.length))];
// ---------- who stands where ----------
const GRID=new Map(), CELL=12, cellOf=v=>Math.floor(v/CELL);
for(const h of HOUSES){ h.co=Math.cos(h.ry); h.si=Math.sin(h.ry); const r=Math.hypot(h.w,h.d)/2+1; for(let a=cellOf(h.x-r);a<=cellOf(h.x+r);a++)for(let b=cellOf(h.z-r);b<=cellOf(h.z+r);b++){ const k=a+','+b, l=GRID.get(k); if(l)l.push(h); else GRID.set(k,[h]); } }
H.at=(x,z,not)=>{ for(const h of GRID.get(cellOf(x)+','+cellOf(z))||[]){ if(h===not)continue; const dx=x-h.x,dz=z-h.z; if(Math.abs(dx*h.co-dz*h.si)<h.w/2&&Math.abs(dx*h.si+dz*h.co)<h.d/2)return h; } return null; };
const out=(h,lx,lz)=>[h.x+lx*h.co+lz*h.si,h.z-lx*h.si+lz*h.co];
// ---------- the plan of one house ----------
function plan(h){
  const {x,z,w,d}=h, q=k=>seed(x,z,k), r=Math.hypot(x,z), deg=((Math.atan2(z,x)*180/Math.PI)+360)%360, side=deg<45||deg>=315?'east':deg<135?'south':deg<225?'west':'north';
  const lee=Math.abs(r-229)<11||r>356, close=r<132, low=!close&&(side==='south'||side==='west'||r>300);
  const pal=close?'close':side;
  // how far to a street, from the front door
  let near=99; for(const g of[.8,2,3.5,5,7,10]){ const [a,b]=out(h,0,d/2+g); if(onRoad(a,b,0)){ near=g; break; } }
  h.open={}; h.street={}; h.near={}; h.next={};
  for(const [name,lx,lz,len] of[['front',0,d/2,w],['back',0,-d/2,w],['right',w/2,0,d],['left',-w/2,0,d]]){ const nx=Math.sign(lx),nz=Math.sign(lz), at=(g,t)=>out(h,lx+nx*g+(nz?t*len*.3:0),lz+nz*g+(nx?t*len*.3:0));
    const a=H.at(...at(.75,-1),h), b=H.at(...at(.75,1),h), c=H.at(...at(.75,0),h); h.next[name]=a&&b&&c?a:null; h.open[name]=!(a||b||c); let st=false; if(h.open[name])for(const g of[2,4,6,8,11]){ const p=at(g,0); if(H.at(p[0],p[1],h))break; if(onRoad(p[0],p[1],0)){ st=true; break; } } h.street[name]=st; }
  h.open.front=true;
  const wide=w>=5.6&&d>=4.4, tier=w<4.4||near>8?0:wide&&near<=5&&(r<236||q(3)<.34)?2:1;
  const p={tier,near};
  p.timber=h.stern?false:q(5)<(close?.3:low?.86:.64)&&!(h.key==='stone'&&q(6)<.6); p.wallKey=h.key;
  p.lancet=q(7)<(close?.85:low?.12:.4); p.hoods=q(8)<(close?.6:.38)&&tier>0; p.horns=p.timber&&q(9)<(low?.7:.3);
  let floors=h.stories-1; if(floors<1&&q(11)<(tier?.72:.4))floors=1; if(w>=4.4)floors+=close?(q(12)<.62?1:0)+(q(13)<.18?1:0):q(12)<(low?.22:.36)?1:0;
  p.tall=tier>0&&w<8.4&&w>4.6&&q(14)<(close?.12:.05); if(p.tall)floors=Math.max(floors,3)+1+(q(15)<.5?1:0);
  if(lee&&q(16)<.5)floors=Math.min(floors,1);
  p.floors=floors; p.high=[]; let y=HOUSE_FOOT; for(let i=0;i<floors;i++){ const s=2.62-.1*i*(p.tall?.5:1)+(q(20+i)-.5)*.3+(p.lancet?.25:0); p.high.push(s); y+=s; } p.wallTop=y;
  p.stoneTo=p.timber?(floors>1&&q(17)<(close?.6:.25)?1:0):floors; p.stoneTop=p.stoneTo>=floors&&!p.timber;
  p.jetty=p.timber&&floors&&!p.stoneTo?.28+q(18)*.36:0; if(near<1&&p.jetty>.3)p.jetty=.3; if(tier===0)p.jetty*=.6;
  p.sag=p.timber?.12+q(19)*.42*(low?1.2:.8):.08; if(lee)p.sag+=.12;
  p.roofTint=tint(pickBy(ROOFS[q(25)<.12?'north':pal],q(26))).map(v=>v*(.8+.4*q(27))); p.daub=p.timber?tint(pickBy(DAUBS[pal],q(28))).map(v=>v*(.74+.36*q(29))):[.9,.9,.95]; p.beam=tint(pickBy(BEAMS,q(30))).map(v=>v*(.7+.3*q(31))); p.shutTint=tint(pickBy(SHUTS,q(32)));
  p.towerKey=p.timber?'hdaub':'stone'; p.stoneBay=!p.timber; p.taken=[];
  // the roof
  const g=q(33); p.roof=p.tall?(g<.6?'bonnet':'gable'):q(34)<(lee?.05:.022)&&floors>0&&!h.room&&tier>0?'shell':h.stern?'stepped':h.row?(g<.5?'twin':'cross'):!wide?(g<.72?'gable':g<.86?'bonnet':'eaves'):!p.timber&&g<.34?'stepped':w>=7.6&&g<.26?'twin':w<=7.4?(g<.62?'gable':g<.74?'bonnet':g<.9?'cross':'mansard'):g<.62?'cross':g<.78?'mansard':g<.86?'bonnet':'gable';
  p.hole=(tier>0&&q(35)<(lee||low?.09:.035))?(q(36)<.5?1:-1):0;
  if(p.roof==='shell')h.dead=true;
  // how it leans. Stone hardly; timber, as it likes
  const L=p.timber?1:.3, k=p.tall?1.35:1; p.lean=(q(37)-.5)*.9*L*k; p.fwd=(q(38)-.3)*.42*L*(near<2?.5:1); p.bend=(q(39)-.5)*.2*L*k; p.tilt=(q(41)-.5)*.055*L; p.ph=q(42)*6;
  h.p=p; h.zone=lee?'lee':close?'close':low?'low':'town'; return p; }
const warpOf=p=>{ const s1=p.bend*Math.sin(p.ph), s2=Math.sin(p.ph*2), hb=p.bend*.5; return (x,y,z)=>{ const k=y-HOUSE_FOOT; if(k<=0)return [x,y,z]; return [x+p.lean*k/8*(.6+k/20)+p.bend*Math.sin(k*.62+p.ph)-s1,y+p.tilt*x*Math.min(1,k/2.4),z+p.fwd*k/8+hb*(Math.sin(k*.5+p.ph*2)-s2)]; }; };
// ---------- raising one ----------
const report=LOOK.report.houses={houses:HOUSES.length,tiers:[0,0,0],roofs:{},zones:{},tris:0,oriels:0,turrets:0,chimneys:0,scaffolds:0,balconies:0,cages:0,beasts:0,props:0}, banners=[];
function raise(h){
  const {x,z,w,d,p}=h, q=k=>seed(x,z,k), B=H.bench(x,z,h.ry,warpOf(p)), t=p.tier; report.tiers[t]++; report.roofs[p.roof]=(report.roofs[p.roof]||0)+1; report.zones[h.zone]=(report.zones[h.zone]||0)+1;
  // corners and fronts are given out before the windows are cut
  const corner=t>0&&p.roof!=='shell'&&p.floors>0&&w>5.2&&q(60)<(h.zone==='close'?.34:h.zone==='low'?.07:.16)*(t>1?1:.5), cs=h.street.right?1:h.street.left?-1:h.open.right?1:h.open.left?-1:q(61)<.5?1:-1;
  const oriel=!corner&&t>1&&p.floors>0&&w>5.4&&q(62)<(h.zone==='close'?.4:.3), ou=w>7?(q(63)<.5?-1:1)*w*.2:0, balcony=!corner&&!oriel&&t>1&&p.floors>0&&q(64)<.12, scaffold=!corner&&!oriel&&!balcony&&t>0&&p.floors>0&&(h.zone==='lee'||p.hole||q(65)<.03)&&q(66)<.45&&!h.room;
  if(oriel)p.taken[0]=[ou-1.25,ou+1.25]; if(corner)for(let i=0;i<p.floors;i++)p.taken[i]=cs>0?[w/2-1.3,99]:[-99,-w/2+1.3];
  if(h.room&&p.floors===0||p.floors===0)B.face('dark',[[-w/2,HOUSE_FOOT-.01,-d/2],[w/2,HOUSE_FOOT-.01,-d/2],[w/2,HOUSE_FOOT-.01,d/2],[-w/2,HOUSE_FOOT-.01,d/2]],{up:true});
  const e=H.walls(B,h), hw=(e.r-e.l)/2, hd=(e.f-e.b)/2, cx=(e.l+e.r)/2, cz=(e.f+e.b)/2, close=h.zone==='close';
  const pitch=(close?1.02:h.zone==='low'?.82:.92)*(.88+.28*q(70)), crest=close&&t>0&&q(71)<.5, finial=t>0&&q(72)<(close?.8:.35); let R=null; p.ridge=e.y+99;
  const G=(o)=>H.pitch(B,h,{y:e.y,crest,finial,hole:p.hole,...o});
  const stackAt=(sx,sz,base,top)=>{ H.stack(B,h,sx,sz,base,top,{w:t>1?.8+.3*q(73):.66}); report.chimneys++; }, smoky=q(74)<(t?.66:.42);
  if(p.roof==='shell')H.shell(B,h,e);
  else if(p.roof==='gable'||p.roof==='stepped'){ const step=p.roof==='stepped', rise=Math.min(9,hw*2*pitch*(p.tall?1.15:1)*(step?.86:1)); R=G({cx,cz,hs:hw,len:hd*2,axis:'z',rise,over:hw<2.4?.28:.42,front:step?-.1:.32+q(75)*.25,face:!step}); if(step){ const F=B.wall(cx,e.f,0,1); H.steps(B,h,cx,e.f-.18,hw,e.y,rise); B.face(p.wallKey,[F.at(-hw,e.y),F.at(hw,e.y),F.at(hw*.62,e.y+rise*.36),F.at(-hw*.62,e.y+rise*.36)],{}); B.face(p.wallKey,[F.at(-hw*.62,e.y+rise*.36),F.at(hw*.62,e.y+rise*.36),F.at(0,e.y+rise)],{ov:e.y+rise*.36}); H.window(B,F,0,e.y+.35,1,2,H.cell(x,z,92,h),{frame:2,key:'stone',hood:t>1,roof:p.roofTint}); if(rise>4.5)H.window(B,F,0,e.y+rise*.56,.6,1.1,H.cell(x,z,93,h),{frame:1,key:'stone',fat:.12}); }
    if(smoky){ const s=(q(76)<.5?-1:1)*hw*(.42+.2*q(77)), a=-hd*(.1+.5*q(78)); stackAt(cx+s,cz+a,e.y+.2,Math.max(R.top-.6,R.height(a,s)+2)+.7*q(79)); } }
  else if(p.roof==='twin'){ const s=hw/2; for(const k of[-1,1])R=G({cx:cx+k*s,cz,hs:s,len:hd*2,axis:'z',rise:s*2*pitch*(k>0?1.12:1.02)*1.08,over:.12,front:.36,hole:k>0?p.hole:0,crest:false}); if(smoky)stackAt(cx,cz-hd*.4,e.y,R.top+.4+q(79)); }
  else if(p.roof==='bonnet'){ const rise=Math.min(10.5,Math.max(hw,hd)*(p.tall?2.7:2.15)*(.9+.25*q(70))); R=H.bonnet(B,h,e,rise); p.ridge=R.top; if(t>0){ const dw=Math.min(1.25,hw*.6); if(hw>2.9)for(const s of[-1,1])H.dormer(B,h,cx+s*hw*.42,cz,e.y+.25,dw,1.2,R.back); else H.dormer(B,h,cx,cz,e.y+.25,dw,1.25,R.back); } if(smoky)stackAt(cx+(q(76)<.5?-1:1)*hw*.62,cz-hd*.3,e.y,e.y+rise*.62+.8*q(79)); }
  else { // eaves to the street: a long roof, broken by whatever will break it
    const man=p.roof==='mansard', rise=man?Math.min(5.6,hd*1.5):Math.min(7,hd*2*pitch*(p.roof==='cross'?.92:1)); R=G({cx,cz,hs:hd,len:hw*2,axis:'x',rise,over:.42,front:.18,back:.18,plain:true,horn:.1,prof:man?[.7,.66]:undefined}); p.ridge=R.top;
    if(p.roof==='cross'){ const s=q(80)<.5?-1:1, gw=Math.min(hw*.98,2.1+q(81)*.9), gx=cx+s*(hw-gw)*(.75+.2*q(82)); H.pitch(B,h,{cx:gx,cz:cz+hd*.5,hs:gw*.94,len:hd,axis:'z',y:e.y+.02,rise:Math.max(rise*.86,gw*2*pitch*1.05),over:.3,front:.5,back:.1,tail:false,finial:true,sag:.05,segs:Math.min(2,t+1)}); if(t>0&&hw-gw>1.1)H.dormer(B,h,cx-s*(gw+.1)*.96,cz,e.y+.35,1.15,1.15,R.back); }
    else if(t>0){ const n=Math.max(1,Math.min(3,Math.floor(hw*2/2.6))); for(let i=0;i<n;i++)H.dormer(B,h,cx-hw+hw*2*(i+.5)/n+(q(83+i)-.5)*.3,cz,e.y+(man?.55:.4),man?1.3:1.15,man?1.45:1.15,R.back); }
    if(smoky)stackAt(cx+(q(76)<.5?-1:1)*(hw-.7),cz-(q(84)<.5?0:hd*.35),e.y,R.top+.5+q(79)*1.1); if(t>1&&q(85)<.25)stackAt(cx+(q(76)<.5?1:-1)*(hw-.6),cz-.2,e.y,R.top+.9); }
  if(corner){ const r=.82+.22*q(86), y0=HOUSE_FOOT+1.05; H.tourelle(B,h,cs>0?e.r-.12:e.l+.12,e.f-.12,y0,e.y+1+q(87)*(close?3:1.5),r,{a:cs*.5,hat:r*(close?4.8:3.6)}); report.turrets++; }
  const F=B.wall(0,e.f,0,1);
  if(oriel){ const f0=B.wall(0,d/2+p.jetty,0,1); H.oriel(B,h,f0,ou,HOUSE_FOOT+.78,{cap:1.1+q(88)*.5}); report.oriels++; }
  if(balcony){ H.balcony(B,h,B.wall(0,d/2+p.jetty,0,1),0,HOUSE_FOOT+.72,Math.min(3.2,w*.5)); report.balconies++; }
  if(scaffold){ H.scaffold(B,h,F,0,HOUSE_FOOT+.95,w*.62,e.y+1.2); report.scaffolds++; }
  else if(t>0&&p.floors>0&&q(89)<(h.zone==='lee'?.06:.02)){ H.cage(B,F,(q(90)<.5?-1:1)*w*.36,3.5,1); report.cages++; }
  if(t>1&&(p.stoneTop||close)&&p.roof!=='shell'&&q(91)<.55)for(const s of[-1,1])if(!(corner&&s===cs)){ H.beast(B,s>0?e.r-.15:e.l+.15,e.y-.15,e.f-.1,s*.55,1,.8+.35*q(92)); report.beasts++; }
  // failing walls are propped where there is ground nobody walks on
  if(t>0&&(h.zone==='lee'||h.zone==='low'||p.hole)&&q(93)<.3)for(const s of[1,-1]){ const name=s>0?'right':'left'; if(!h.open[name]||h.street[name])continue; const feet=[-d*.28,d*.12].map(k=>out(h,s*(w/2+1.75),k)); if(feet.some(f=>onRoad(f[0],f[1],1.1)||colliderBlocked(f[0],f[1],.9)||interiorDoors.some(D=>Math.hypot(D.outsideX-f[0],D.outsideZ-f[1])<3)))continue;
      for(const k of[-d*.28,d*.12])for(const N of[[0,0,1],[0,0,-1]]){ B.beam('hbeam',[s*(w/2+1.75),-.1,k],[s*(w/2-.05),4.1,k],N,.17,.14,.15,{c:p.beam}); B.beam('hbeam',[s*(w/2+1.0),1.75,k],[s*(w/2-.05),1.3,k],N,.09,.09,.1,{c:p.beam}); } for(const f of feet)addCollider(f[0],f[1],.35); report.props++; break; }
  if(p.timber&&t>0&&p.floors>0&&!corner&&!balcony&&!scaffold&&q(94)<.2){ const s=ou>0?-1:1, y=3.95, a=B.world([s*(w*.5-.6),y,d/2+p.jetty]); banners.push({x:a[0],y:a[1],z:a[2],ry:h.ry,blue:q(95)<.5}); }
  report.tris+=B.done();
}
for(const h of HOUSES)plan(h);
for(const h of HOUSES)for(const n of['back','right','left'])if(h.next[n])h.near[n]=h.next[n].p.floors;
for(const h of HOUSES)raise(h);
report.spans=H.spans();
dressPoints(banners.filter(b=>b.blue),WALL_BANNER_GLB,KIT_BANNER_BLUE); dressPoints(banners.filter(b=>!b.blue),WALL_BANNER_GLB,KIT_BANNER_OCHRE);
report.banners=banners.length;
