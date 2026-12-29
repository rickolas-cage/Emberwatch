// ---- the city, as the life layer sees it --------------------------------------------
// Everything above this line is arithmetic and runs anywhere; everything from
// here on is in the running game.
const E=window.EMBER; if(!E||!E.parts)return;
const P=E.parts, THREE=P.THREE, player=E.player, scene=E.scene;
const on=()=>!!S&&!S.over;
const dist=(x,z,x2=player.x,z2=player.z)=>Math.hypot(x-x2,z-z2);
const facing=()=>[-Math.sin(P.yaw()),-Math.cos(P.yaw())];
const watchId=()=>L.DAY_WATCHES[Math.max(0,P.watchClock().index)];
const isStill=()=>watchId()==='still';
const say=(m,ms=4200)=>P.toast(m,ms);
L.hooks.say=say;

const World=(()=>{
  const doors=new Map(), byRec=new Map(), numbers={};
  const add=d=>{ const n=numbers[d.ward]=(numbers[d.ward]||0)+1; d.no=n; doors.set(d.key,d); if(d.rec)byRec.set(d.rec,d); return d; };
  E.cells.doors.forEach((rec,i)=>{ const ward=P.wardAt(rec.outsideX,rec.outsideZ); const d=add({key:'c'+i,rec,kind:'cell',x:rec.outsideX,z:rec.outsideZ,w:rec.w,d:rec.d,ward,trade:rec.cell.trade}); d.name=rec.name; d.called='No. '+d.no+', '+rec.name; });
  E.doors.filter(r=>r.kind==='home').forEach((rec,i)=>{ const ward=P.wardAt(rec.outsideX,rec.outsideZ); const d=add({key:'h'+i,rec,kind:'home',x:rec.outsideX,z:rec.outsideZ,w:rec.w,d:rec.d,ward}); d.name=rec.name; d.called='No. '+d.no+', '+rec.name; });
  E.shops.forEach((shop,i)=>{ if(shop.dead)return; const x=shop.stepX, z=shop.stepZ, ward=P.wardAt(x,z), rec=shop.room&&shop.record?shop.record:null;
    const d=add({key:'s'+i,rec,shop,kind:'shop',x,z,w:rec?rec.w:5,d:rec?rec.d:4,ward,trade_:shop.kind}); d.name=P.shopName(shop); d.called=d.name; });
  const list=[...doors.values()], inside=list.filter(d=>L.WARDS[d.ward]);
  const houses=inside.filter(d=>d.kind!=='shop'), shops=inside.filter(d=>d.kind==='shop');
  // Two rooms the city does not advertise, one with three walls of somebody
  // else's things in it and one with a drain in the floor.
  const venues={};
  const claim=(id,x,z,called,purpose)=>{ const d=houses.filter(q=>q.kind==='cell'&&!q.trade&&!(q.rec.residents||[]).length&&!q.venue&&q.w>=6&&q.d>=5.5).sort((a,b)=>Math.hypot(a.x-x,a.z-z)-Math.hypot(b.x-x,b.z-z))[0]; if(!d)return; d.venue=id; d.name=called; d.called=called; d.rec.name=called; d.rec.purpose=purpose; venues[id]=d; };
  claim('fence',-38,-128,'the Back of the Moon','three walls of other people’s things, and a woman pricing them by eye');
  claim('needle',52,-150,'Needle’s Rooms','clean tiles, a slab, and a drain');
  // The houses round the citadel wall are the ones worth wanting, and one of
  // them is the one everybody wants.
  const near=houses.filter(d=>d.kind==='cell'&&d.ward==='Citadel Ward'||Math.hypot(d.x,d.z)<78&&d.kind==='cell').sort((a,b)=>b.w*b.d-a.w*a.d);
  near.slice(0,1).forEach(d=>{ d.grand=46000; d.name='the High Step House'; d.called='the High Step House'; d.rec.name=d.name; d.rec.purpose='tall windows, a cold hearth, and the castle filling every one of them'; d.vacant=true; });
  near.slice(1,4).forEach((d,i)=>{ d.grand=[17000,13500,11000][i]; d.vacant=true; const n=['Lanternless House','the Long Gallery','Saint’s Folly'][i]; d.name=n; d.called=n; d.rec.name=n; });
  for(const d of houses){ if(d.vacant||d.venue)continue; const rec=d.rec; if(!(rec.residents||[]).length&&d.kind==='cell'&&L.unit(P.seed,'vacant',d.key)<.17)d.vacant=true; }
  const halls={}; for(const rec of E.doors){ if(['cell','home','shop'].includes(rec.kind))continue; halls[rec.name]={name:rec.name,rec,x:rec.outsideX,z:rec.outsideZ,ward:P.wardAt(rec.outsideX,rec.outsideZ)}; }
  const folk=E.villagers.filter(v=>v.name&&Number.isFinite(v.homeX)&&!v.referenceBuild&&!v.wild&&Math.hypot(v.homeX,v.homeZ)<376).map(v=>({name:v.name,ward:P.wardAt(v.homeX,v.homeZ),x:v.homeX,z:v.homeZ,npc:v}));
  const byName=new Map(E.villagers.map(v=>[v.name,v]));
  const graves=(P.wildSites.graves?.stones||[]).map((s,i)=>{ const h=P.headstone(i); return {i,x:s.x,z:s.z,name:h?h.first+' '+h.house:'nameless',house:h?.house,kin:h?h.kin.map(k=>k.name):[]}; });
  const wilds=P.landmarks.filter(p=>p.id.startsWith('wild-')).map(p=>({name:p.name.replace(/^the /,'the '),x:p.x,z:p.z}));
  const names=k=>{ const d=doors.get(k); return d&&d.rec?(d.rec.residents||[]).map(n=>n.name):[]; };
  return {
    doors,byRec,list,inside,venues,halls,byName,
    door:k=>doors.get(k), houses:()=>houses.filter(d=>!d.venue&&!d.vacant&&!S.deeds[d.key]), shops:()=>shops.filter(d=>!S.deeds[d.key]), folk:()=>folk, graves:()=>graves, wilds:()=>wilds, hall:n=>halls[n],
    ties:n=>byName.get(n)?.ties||[], householdNames:names,
    householdSize:k=>{ const d=doors.get(k); if(!d||d.kind==='shop'||d.venue)return 0; if(S.deeds[k])return S.deeds[k].mode==='let'?2:0; if(d.vacant)return 0; return names(k).length||(d.kind==='cell'?E.cells.folk(d.rec).length:0); },
    wardHere:()=>{ const r=P.interior(); return r?P.wardAt(r.outsideX,r.outsideZ):P.wardAt(player.x,player.z); }
  };
})();
L.setWorld(World);

// ---- where you are, and who can see it ------------------------------------------
const Sense=(()=>{
  const lamps=[...E.kit.lanterns.filter(l=>!l.removed).map(l=>[l.x,l.z,8]),[E.market.hearth.x,E.market.hearth.z,16]];
  try{ for(const l of E.wallLights?.placed||[])lamps.push([l.x,l.z,7]); }catch{}
  let light=0, lightAt=-1, noise=0;
  const now=()=>P.now();
  function lit(x=player.x,z=player.z){ if(P.interior())return .55; let v=0; for(const [lx,lz,r] of lamps){ const d=Math.hypot(lx-x,lz-z); if(d<r)v=Math.max(v,1-d/r*.8); } return v; }
  function here(){ if(Under.active())return Under.dark()?.05:.6; if(now()-lightAt>.3||lightAt<0){ lightAt=now(); light=lit(); } return light; }
  // How far off a person could pick you out.
  function reach(){ let r=11+here()*13; if(crouch.on)r*=.55; if(L.has('lantern')&&!P.interior())r*=.82; if(FX.on('veil'))r=0; if(L.graft('coldskin')&&here()<.2&&Move.speed<.4)r=Math.min(r,1.5); if(L.graft('lanterneyes'))r*=1.35; return r; }
  function sees(x,z,yaw,range=reach(),cone=-.15){ const dx=player.x-x, dz=player.z-z, d=Math.hypot(dx,dz); if(d>range)return false; if(d<1.1)return true; const c=(Math.sin(yaw)*dx+Math.cos(yaw)*dz)/d; if(c<cone)return false; return P.npcPathClear(x,z,player.x,player.z,.05); }
  function witnesses(range){ if(P.interior())return []; const R=Math.min(range||99,reach()), out=[]; for(const v of E.villagers){ if(v.indoors||!v.g.visible)continue; const g=v.g.position; if(Math.abs(g.x-player.x)>R||Math.abs(g.z-player.z)>R)continue; if(sees(g.x,g.z,v.g.rotation.y,R))out.push(v); } return out; }
  return {here,lit,reach,sees,witnesses,makeNoise:n=>{ if(FX.on('hush'))return; noise=Math.max(noise,n*(L.graft('boneplate')?1.35:1)); },noise:()=>noise,decay:dt=>{ noise=Math.max(0,noise-dt*.9); }};
})();
// Things that are happening to you for a while: the spells mostly.
const FX=(()=>{ const until={}; return {set:(k,s)=>{ until[k]=P.now()+s; },on:k=>(until[k]||0)>P.now(),left:k=>Math.max(0,(until[k]||0)-P.now()),clear:k=>{ delete until[k]; },all:()=>Object.keys(until).filter(k=>until[k]>P.now())}; })();
const crouch={on:false};
// ---- how you move -------------------------------------------------------------------
// The city's own walk, with a body in it. Out of a life, every number goes back
// to what the city set.
const Move=(()=>{
  const C=E.CONFIG, base={moveSpeed:C.moveSpeed,sprintMul:C.sprintMul,jump:C.jump,eyeHeight:C.eyeHeight};
  let lx=player.x, lz=player.z, breath=1, eye=base.eyeHeight, stepAt=0; const M={speed:0,slow:1,hold:0,breath:()=>breath};
  M.reset=()=>{ Object.assign(C,base); crouch.on=false; };
  M.tick=dt=>{
    const d=Math.hypot(player.x-lx,player.z-lz); M.speed=dt>0&&d<20?M.speed+(d/dt-M.speed)*Math.min(1,dt*8):0; lx=player.x; lz=player.z;
    const sprinting=!!(P.keys.ShiftLeft||P.keys.ShiftRight)&&M.speed>9, over=L.load_()>L.capacity();
    const hunted=Toller.near()||Watchmen.chasing()||Foes.hunting();
    // Breath only counts when something is behind you, or you are carrying too much.
    if(sprinting&&(hunted||over))breath=Math.max(0,breath-dt/(L.graft('houndlegs')?26:11)); else breath=Math.min(1,breath+dt/9);
    let mul=base.sprintMul*(L.graft('houndlegs')?1.2:1); if(breath<=.02)mul=1.15; if(over)mul=Math.min(mul,1.25);
    let v=base.moveSpeed*M.slow*(crouch.on?.42:1)*(over?.72:1)*(S.belly<=0?.8:1); if(M.hold>P.now())v=0;
    C.moveSpeed=v; C.sprintMul=crouch.on?1:mul; C.jump=base.jump*(L.graft('mothlegs')?1.85:1);
    eye+=((crouch.on?1.02:base.eyeHeight)-eye)*Math.min(1,dt*9); C.eyeHeight=eye;
    if(M.speed>1){ stepAt-=dt*M.speed; if(stepAt<=0){ stepAt=2.4; Sense.makeNoise((crouch.on?.1:M.speed>11?.75:.38)*(S.mask&&L.MASKS[S.mask].quiet||1)); } }
    M.slow+=(1-M.slow)*Math.min(1,dt*2.5);
  };
  M.freeze=s=>{ M.hold=Math.max(M.hold,P.now()+s); };
  M.to=(x,z)=>{ player.x=x; player.z=z; player.y=P.surfaceAt(x,z); player.vy=0; player.onGround=true; lx=x; lz=z; };
  return M;
})();
// Somewhere near (x, z) a body can stand. In a room, inside it.
function clearNear(x,z,room=null,pad=.55,reach=9){
  for(let r=0;r<reach;r+=.4)for(let k=0;k<(r?14:1);k++){ const a=k/14*6.283+r, px=x+Math.cos(a)*r, pz=z+Math.sin(a)*r;
    if(room&&(Math.abs(px-room.cx)>room.w/2-.7||Math.abs(pz-room.cz)>room.d/2-.7))continue; if(!P.colliderBlocked(px,pz,pad))return [px,pz]; }
  return [x,z];
}
// ---- sounds of its own --------------------------------------------------------------
// Played through the world's own sound, so its button and its volume hold.
const Sound=(()=>{
  const ok=()=>P.sound.ctx&&P.sound.ctx.state==='running'&&P.sound.on;
  function out(at,ref=3){ const X=P.sound; if(!at)return X.master; const p=P.soundPanner(at.x,at.y??1.6,at.z,ref,1.1,true); p.connect(X.master); setTimeout(()=>{ try{ p.disconnect(); }catch{} },9000); return p; }
  function tone(f,t0,dur,level,type='sine',to=null,at=null){ const c=P.sound.ctx,o=c.createOscillator(),g=c.createGain(),w=c.currentTime+t0; o.type=type; o.frequency.setValueAtTime(f,w); if(to)o.frequency.exponentialRampToValueAtTime(to,w+dur); g.gain.setValueAtTime(0,w); g.gain.linearRampToValueAtTime(level,w+.006); g.gain.exponentialRampToValueAtTime(.0005,w+dur); o.connect(g); g.connect(out(at)); o.start(w); o.stop(w+dur+.05); }
  function knock(f,t0,dur,level,at=null,q=1.5){ const c=P.sound.ctx,w=c.currentTime+t0,n=P.soundNoise(P.sound.noise,w,dur,false),b=c.createBiquadFilter(),g=c.createGain(); b.type='bandpass'; b.frequency.value=f; b.Q.value=q; g.gain.setValueAtTime(level,w); g.gain.exponentialRampToValueAtTime(.0008,w+dur); n.connect(b); b.connect(g); g.connect(out(at)); }
  const CUES={
    coin:()=>{ [0,.05,.11].forEach((t,i)=>tone(2300+i*410+Math.random()*200,t,.22,.05,'triangle')); },
    spend:()=>{ tone(1500,0,.12,.045,'triangle'); tone(1150,.06,.2,.04,'triangle'); },
    pin:()=>{ knock(2600,0,.05,.28,null,5); tone(880,0,.05,.03,'square'); }, slip:()=>{ knock(900,0,.12,.4,null,2); },
    open:()=>{ knock(420,0,.16,.5); tone(190,.02,.3,.06,'sawtooth',120); }, drawer:at=>{ knock(560,0,.22,.3,at,1); }, shout:at=>{ tone(420,0,.34,.16,'sawtooth',250,at); knock(1100,0,.3,.24,at,.8); },
    heart:()=>{ tone(58,0,.16,.5,'sine',40); tone(52,.24,.2,.36,'sine',36); }, dig:()=>{ knock(320,0,.26,.5,null,.7); }, splash:at=>{ knock(1500,0,.5,.3,at,.5); }, bite:()=>{ tone(980,0,.07,.09,'square'); tone(1310,.08,.1,.09,'square'); },
    reel:()=>{ knock(3200,0,.03,.1,null,6); }, snap:()=>{ knock(2300,0,.09,.6,null,1); }, die:()=>{ knock(1700,0,.05,.4,null,3); knock(1300,.07,.05,.3,null,3); knock(1500,.13,.06,.24,null,3); },
    rune:()=>{ [196,294,370].forEach((f,i)=>tone(f,i*.09,1.6,.07,'sine')); }, cast:()=>{ tone(150,0,1.1,.14,'sawtooth',620); tone(302,.05,1.3,.07,'sine',900); }, page:()=>{ knock(3400,0,.12,.1,null,.6); }, day:()=>{}, whistle:at=>{ tone(1900,0,.5,.12,'square',2050,at); tone(1900,.6,.5,.12,'square',2050,at); },
    swing:()=>{ knock(1400,0,.12,.16,null,.7); }, hit:at=>{ knock(240,0,.14,.6,at,.9); knock(1700,0,.05,.2,at,2); }, thud:at=>{ knock(130,0,.3,.7,at,.8); tone(62,0,.2,.3,'sine',38,at); }, squeak:at=>{ tone(2300,0,.09,.07,'square',2900,at); tone(2600,.1,.08,.05,'square',2100,at); }, growl:at=>{ tone(92,0,.7,.2,'sawtooth',58,at); knock(300,0,.5,.2,at,.7); }, sing:at=>{ tone(392,0,1.5,.07,'sine',370,at); tone(311,.1,1.5,.06,'sine',294,at); tone(196,.05,1.6,.06,'triangle',185,at); }, drip:at=>{ tone(1500,0,.06,.05,'sine',700,at); }, burn:at=>{ knock(700,0,1.1,.6,at,.5); knock(200,0,.7,.6,at,.6); },
    toll:()=>{ tone(74,0,2.4,.34,'sawtooth',40); knock(200,0,1.6,.5,null,.5); }
  };
  L.hooks.sound=id=>play(id);
  function play(id,at){ if(!ok()||!CUES[id])return; try{ CUES[id](at); }catch{} }
  function handbell(at,level){ if(!ok())return; try{ const X=P.sound,p=P.soundPanner(at.x,at.y??2,at.z,7,1.15,true); p.connect(X.master); setTimeout(()=>{ try{ p.disconnect(); }catch{} },11000); P.bellVoice(X.ctx,p,X.verb,X.ctx.currentTime+.01,410,level,X.noise); }catch{} }
  return {play,handbell};
})();
// ---- small models --------------------------------------------------------------------
const Prop=(()=>{
  const M=P.mats, mat=(c,o={})=>new THREE.MeshStandardMaterial({color:c,roughness:.9,flatShading:true,...o});
  const glow=(c,k=1)=>new THREE.MeshBasicMaterial({color:c,transparent:k<1,opacity:k});
  const mesh=(g,m,x=0,y=0,z=0,ry=0)=>{ const o=new THREE.Mesh(g,m); o.position.set(x,y,z); o.rotation.y=ry; o.castShadow=false; o.receiveShadow=true; return o; };
  const box=(w,h,d,m,x,y,z,ry)=>mesh(new THREE.BoxGeometry(w,h,d),m,x,y,z,ry), cyl=(a,b,h,n,m,x,y,z)=>mesh(new THREE.CylinderGeometry(a,b,h,n),m,x,y,z);
  const group=(...parts)=>{ const g=new THREE.Group(); parts.forEach(p=>g.add(p)); return g; };
  function lamp(parent,color,power,range,x,y,z){ const l=E.lampLight(color,power,range); l.position.set(x,y,z); parent.add(l); E.addLamp(l); return l; }
  function canvas(w,h,draw){ const c=document.createElement('canvas'); c.width=w; c.height=h; const g=c.getContext('2d'); draw(g,w,h); const t=new THREE.CanvasTexture(c); t.colorSpace=THREE.SRGBColorSpace; t.magFilter=THREE.NearestFilter; return {c,g,t}; }
  return {M,mat,glow,mesh,box,cyl,group,lamp,canvas};
})();
