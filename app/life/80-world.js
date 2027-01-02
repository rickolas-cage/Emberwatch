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
// Where a part adds itself to the screens: chips by the bars, marks in the world,
// marks on the map, what to put away when the scene changes (a death, a sleep, a
// cell), and whether it has the player's hands full. era counts the times everything
// was put away: whatever was still on its way then is called off. fresh is what the
// layer remembers outside the save, to be forgotten when another life begins.
const Ext={chips:[],marks:[],map:[],clear:[],busy:[],out:{},fresh:[],era:0,isBusy:()=>Ext.busy.some(f=>f()),clearAll:why=>{ Ext.era++; for(const f of Ext.clear)try{ f(why); }catch(e){ console.error(e); } }};
// Where a fight can happen: the street, and any room cut out of the sky. free: can
// a body stand; sight: is the line clear; toward: the next step to the player, or
// null; floor: the height; active: is the player in it.
const Arenas={list:{},add:(id,a)=>{ Arenas.list[id]=a; },here:()=>{ for(const id in Arenas.list)if(id!=='street'&&Arenas.list[id].active())return id; return 'street'; },at:()=>Arenas.list[Arenas.here()]};
Arenas.add('street',{free:(x,z,r=.3)=>!P.colliderBlocked(x,z,r),sight:(a,b,c,d)=>P.npcPathClear(a,b,c,d,.05,true),floor:(x,z)=>P.surfaceAt(x,z),active:()=>true,dark:()=>false,street:true});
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
  for(const d of houses){ if(d.vacant||d.venue)continue; const rec=d.rec; if(!(rec.residents||[]).length&&d.kind==='cell'&&L.unit('vacant',d.key)<.17)d.vacant=true; }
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
    wardHere:()=>{ const r=P.interior(); return r?P.wardAt(r.wardX??r.outsideX,r.wardZ??r.outsideZ):P.wardAt(player.x,player.z); }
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
  function here(){ if(Under.active())return Under.dark()?.05:.6; if(Arenas.here()!=='street')return Arenas.at().dark()?.1:.65; if(now()-lightAt>.3||lightAt<0){ lightAt=now(); light=lit(); } return light; }
  // How far off a person could pick you out.
  function reach(){ let r=11+here()*13; if(crouch.on)r*=.55; if(L.has('lantern')&&!P.interior())r*=.82; if(FX.on('veil'))r=0; if(L.graft('coldskin')&&here()<.2&&Move.speed<.4)r=Math.min(r,1.5); if(L.graft('lanterneyes'))r*=1.35; return r; }
  function sees(x,z,yaw,range=reach(),cone=-.15){ const dx=player.x-x, dz=player.z-z, d=Math.hypot(dx,dz); if(d>range)return false; if(d<1.1)return true; const c=(Math.sin(yaw)*dx+Math.cos(yaw)*dz)/d; if(c<cone)return false; return P.npcPathClear(x,z,player.x,player.z,.05,true); }
  function witnesses(range){ if(P.interior())return []; const R=Math.min(range||99,reach()), out=[]; for(const v of E.villagers){ if(v.indoors||!v.g.visible)continue; const g=v.g.position; if(Math.abs(g.x-player.x)>R||Math.abs(g.z-player.z)>R)continue; if(sees(g.x,g.z,v.g.rotation.y,R))out.push(v); } return out; }
  return {here,lit,reach,sees,witnesses,makeNoise:n=>{ if(FX.on('hush'))return; noise=Math.max(noise,n*(L.graft('boneplate')?1.35:1)); },noise:()=>noise,decay:dt=>{ noise=Math.max(0,noise-dt*.9); }};
})();
// Things that are happening to you for a while: the spells mostly.
const FX=(()=>{ const until={}; return {set:(k,s)=>{ until[k]=P.now()+s; },on:k=>(until[k]||0)>P.now(),left:k=>Math.max(0,(until[k]||0)-P.now()),clear:k=>{ if(k)delete until[k]; else for(const q in until)delete until[q]; },all:()=>Object.keys(until).filter(k=>until[k]>P.now())}; })();
Ext.fresh.push(()=>FX.clear());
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
  M.to=(x,z,y)=>{ player.x=x; player.z=z; player.y=P.surfaceAt(x,z,y); player.vy=0; player.onGround=true; lx=x; lz=z; };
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
  // One place for each cue, however many pieces it is made of: `to` is where the
  // pieces go, set by play and let go of when the last has rung out.
  let to=null; const {random}=Math, wob=(v,k=.06)=>v*(1+(random()-.5)*2*k);
  function place(at,ref,room,k){ const X=P.sound, c=X.ctx, g=c.createGain(), w=c.createGain(); let p=null; g.gain.value=k; if(at){ p=P.soundPanner(at.x,at.y??1.6,at.z,ref,1.1,true); g.connect(p); p.connect(X.master); } else g.connect(X.master); w.gain.value=room; g.connect(w); w.connect(X.verb); setTimeout(()=>{ for(const n of [g,w,p])if(n)try{ n.disconnect(); }catch{} },5200); return g; }
  function tone(f,t0,dur,level,type='sine',end=null,rise=.004){ const c=P.sound.ctx,o=c.createOscillator(),g=c.createGain(),w=c.currentTime+t0+.004; o.type=type; o.frequency.setValueAtTime(f,w); if(end)o.frequency.exponentialRampToValueAtTime(end,w+dur); g.gain.setValueAtTime(0,w); g.gain.linearRampToValueAtTime(level,w+rise); g.gain.exponentialRampToValueAtTime(.0004,w+dur); o.connect(g); g.connect(to); o.start(w); o.stop(w+dur+.03); return o; }
  // Noise through a band that may slide: knocks, scrapes, breath, water.
  function knock(f,t0,dur,level,q=1.5,end=null,rise=.0015){ const c=P.sound.ctx,w=c.currentTime+t0+.004,n=P.soundNoise(P.sound.noise,w,dur+.02,false),b=c.createBiquadFilter(),g=c.createGain(); b.type='bandpass'; b.frequency.setValueAtTime(f,w); if(end)b.frequency.exponentialRampToValueAtTime(end,w+dur); b.Q.value=q; g.gain.setValueAtTime(0,w); g.gain.linearRampToValueAtTime(level,w+rise); g.gain.exponentialRampToValueAtTime(.0006,w+dur); n.connect(b); b.connect(g); g.connect(to); }
  // Something struck that rings the way its stuff rings.
  const METAL=[[1,1,1],[2.76,.55,.6],[5.4,.3,.35],[8.93,.12,.2]], WOOD=[[1,1,1],[2.4,.4,.5],[4.1,.18,.3]];
  const ring=(f,t0,dur,level,stuff=METAL)=>{ for(const [r,a,d] of stuff)if(f*r<15000)tone(f*r,t0,dur*d,level*a); };
  // A throat: a buzz through the shape of a mouth.
  function throat(f0,f1,t0,dur,level,mouth,rough=0){ const c=P.sound.ctx,w=c.currentTime+t0+.004,o=c.createOscillator(),g=c.createGain(); o.type='sawtooth'; o.frequency.setValueAtTime(f0,w); o.frequency.exponentialRampToValueAtTime(f1,w+dur); g.gain.setValueAtTime(0,w); g.gain.linearRampToValueAtTime(level,w+Math.min(.05,dur*.2)); g.gain.setValueAtTime(level,w+dur*.55); g.gain.linearRampToValueAtTime(0,w+dur); for(const [f,q,a] of mouth){ const b=c.createBiquadFilter(),k=c.createGain(); b.type='bandpass'; b.frequency.value=f; b.Q.value=q; k.gain.value=a; o.connect(b); b.connect(k); k.connect(g); } g.connect(to); if(rough){ const m=c.createOscillator(),d=c.createGain(); m.type='square'; m.frequency.value=rough; d.gain.value=f0*.13; m.connect(d); d.connect(o.frequency); m.start(w); m.stop(w+dur); } o.start(w); o.stop(w+dur+.02); }
  const OI=[[620,5,1],[1100,7,.7],[2500,8,.3]], AH=[[760,5,1],[1250,7,.6],[2600,8,.25]], OO=[[380,5,1],[820,7,.4]];
  const CUES={
    coin:()=>{ const n=3+(random()*2|0); let t=0; for(let i=0;i<n;i++){ ring(wob(2150+i*260,.05),t,.26,.03*(1-i*.12)); knock(5200,t,.02,.07,2); t+=.055+random()*.04; } knock(480,0,.05,.12,1); },
    spend:()=>{ knock(340,0,.07,.26,1.4); ring(wob(1720),.012,.16,.028); ring(wob(1510),.1,.24,.024); knock(1900,.05,.12,.04,.8,1100); },
    pin:()=>{ knock(wob(2700),0,.022,.34,4); ring(wob(1320,.03),.004,.09,.03); knock(700,.016,.04,.14,2); }, slip:()=>{ knock(3100,0,.09,.2,2.4,1300); knock(520,.07,.09,.36,1.6); ring(870,.07,.07,.02); },
    open:()=>{ knock(1500,0,.03,.3,3); ring(640,.012,.09,.035,WOOD); const c=P.sound.ctx; const o=tone(wob(118),.14,.62,.05,'sawtooth',wob(176),.1); o.frequency.setValueAtTime(140,c.currentTime+.42); knock(960,.16,.5,.05,7,1500,.12); knock(165,.7,.2,.34,1); },
    drawer:()=>{ knock(420,0,.26,.16,.9,760,.05); knock(1500,.02,.22,.05,1.2,2300,.06); knock(260,.24,.09,.36,1.4); ring(196,.24,.1,.1,WOOD); }, shout:()=>{ const p=wob(200,.2); throat(p,p*1.5,0,.14,.34,OI); throat(p*1.62,p*.98,.15,.42,.42,AH,31); },
    heart:()=>{ tone(66,0,.17,.5,'sine',38); knock(90,0,.08,.3,1); tone(54,.25,.22,.36,'sine',34); }, dig:()=>{ knock(2400,0,.16,.1,.8,900,.03); knock(210,.05,.2,.46,.8); for(let i=0;i<4;i++)knock(wob(1300,.4),.14+random()*.16,.03,.07,1.5); },
    splash:()=>{ knock(2600,0,.4,.26,.5,620,.006); knock(420,.01,.22,.3,.8); for(let i=0;i<5;i++){ const f=500+random()*900; tone(f,.12+random()*.4,.05,.035,'sine',f*1.7); } }, bite:()=>{ tone(880,0,.06,.07,'triangle'); tone(1175,.075,.12,.08,'triangle'); knock(700,0,.04,.16,2); },
    reel:()=>{ for(let i=0;i<3;i++)knock(wob(3000,.1),i*.022,.014,.12,5); }, snap:()=>{ knock(2600,0,.04,.62,.9); tone(620,.004,.34,.16,'triangle',88); knock(1100,.03,.14,.1,.7,400); }, die:()=>{ [0,.075,.135,.178].forEach((t,i)=>{ ring(wob(1450,.12),t,.035,.13*(1-i*.17),WOOD); knock(wob(3000,.2),t,.014,.2*(1-i*.18),2); }); },
    rune:()=>{ [[146,0,2.4],[218.5,.1,2.2],[327.5,.22,2],[491,.38,1.6]].forEach(([f,t,d],i)=>{ tone(f,t,d,.055,'sine',null,.09); tone(f*1.004,t,d,.04,'sine',null,.12); if(i>1)tone(f*2.01,t,d*.4,.014,'sine',null,.02); }); knock(1300,0,1.1,.03,5,2600,.5); },
    cast:()=>{ knock(260,0,.9,.24,.9,2200,.5); tone(73,0,1.3,.16,'triangle',146,.2); tone(220,.12,1.1,.07,'sawtooth',874,.4); knock(5200,.62,.5,.05,1,2400,.03); }, page:()=>{ knock(2600,0,.13,.08,.6,5200,.05); knock(4600,.1,.07,.09,.8,2500,.004); }, day:()=>{},
    // A pea rattling in a tin barrel, twice.
    whistle:()=>{ for(const [t,d] of [[0,.42],[.54,.6]]){ const c=P.sound.ctx, o=tone(2090,t,d,.1,'triangle',2130,.02), m=c.createOscillator(), k=c.createGain(); m.type='square'; m.frequency.value=33; k.gain.value=125; m.connect(k); k.connect(o.frequency); m.start(c.currentTime+t); m.stop(c.currentTime+t+d+.05); knock(3300,t,d,.05,1,3500,.02); } },
    swing:()=>{ knock(420,0,.2,.2,1.1,2100,.09); knock(1900,.09,.12,.07,1,900,.01); }, hit:()=>{ knock(150,0,.16,.75,.8); tone(104,0,.12,.34,'sine',48); knock(wob(1250),0,.045,.36,1.1); knock(3400,.004,.02,.16,1); }, thud:()=>{ knock(105,0,.26,.75,.8); tone(70,0,.24,.4,'sine',36); knock(320,.09,.16,.26,.9); knock(900,.13,.2,.06,.7,400); },
    squeak:()=>{ const f=wob(2300,.1); tone(f,0,.08,.05,'triangle',f*1.35); tone(f*1.22,.1,.1,.045,'triangle',f*.8); knock(4200,0,.16,.03,4); }, growl:()=>{ const p=wob(84,.1); throat(p,p*.72,0,.85,.5,[[240,3,1],[560,4,.7],[1150,5,.25]],27); knock(420,0,.8,.12,.8,260,.12); }, sing:()=>{ throat(392,370,0,1.6,.16,OO); throat(311,293,.1,1.6,.14,OO); throat(196,185,.05,1.7,.12,OO); },
    drip:()=>{ const f=wob(1150,.4); tone(f,0,.045,.06,'sine',f*1.8,.001); tone(f*.62,.05,.07,.022,'sine',f*1.2,.001); }, burn:()=>{ knock(220,0,1.2,.6,.5,90,.05); knock(700,0,.7,.4,.5,1900,.12); for(let i=0;i<10;i++)knock(wob(2400,.6),.1+random()*.9,.016,.16*random()+.04,1.5); },
    // Too low to be a bell, and it is a bell.
    toll:()=>{ P.bellVoice(P.sound.ctx,to,P.sound.verb,P.sound.ctx.currentTime+.01,103,.5,P.sound.noise); tone(52,0,3,.34,'sine',43,.02); knock(140,0,1.2,.4,.6,60); }
  };
  // How much of the stone each is heard in, how far off it carries, and how loud it is next to the rest.
  const ROOM={rune:.8,cast:.6,toll:.7,drip:.9,sing:.8,shout:.45,whistle:.5,growl:.4,thud:.3,hit:.18,splash:.3,burn:.3,open:.25}, REF={shout:5,whistle:8,growl:4,sing:6,toll:9,burn:5}, LOUD={coin:1.5,spend:1.7,pin:2.3,slip:1.3,open:1.3,dig:1.6,splash:2,bite:1.6,reel:2.1,page:1.4,whistle:3.4,swing:1.6,hit:1.2,thud:1.4,squeak:2.4,drip:1.6,burn:1.5,shout:1.4,toll:.62};
  L.hooks.sound=id=>play(id);
  // A cue, or failing that one of the street's own voices.
  function play(id,at){ if(!ok())return; try{ const f=CUES[id]; if(!f){ Voices.play(id,at); return; } to=place(at,REF[id]||3,ROOM[id]??.12,LOUD[id]||1); f(); }catch{} to=null; }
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
