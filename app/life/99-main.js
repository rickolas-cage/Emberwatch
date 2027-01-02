// ---- joining it all to the city ------------------------------------------------------------------------
const Days=(()=>{
  let quiet=0; const D={};
  // A sleep, or a cell, has already lived the watches it slept through; the
  // city's own bell for them must not be lived again.
  D.skip=(secs=3)=>{ quiet=P.now()+secs; };
  // A watch the life is already standing in has been lived, however long the city took to ring it.
  D.bell=(w,t)=>{ if(!on()||t<2||L.DAY_WATCHES.indexOf(w.id)===S.watch)return; if(P.now()<quiet){ S.watch=L.DAY_WATCHES.indexOf(w.id); return; } const was=S.day; L.days.bell(w.id); Graves.sync(); Board.chalk();
    if(S.over){ UI.over(); return; } if(S.day!==was){ HUD.title('Day '+S.day,S.log.find(q=>q.d===S.day)?.m.split('. ')[0].slice(0,70)||''); } if(w.id==='still'&&S.toller!==0)setTimeout(()=>on()&&isStill()&&!P.interior()&&say('Doors are being barred. Somewhere a handbell rings, once, out of time.',5200),5200); };
  // A new life wakes on the table. An heir's begins with the road, briefly: that
  // is put on before the life is, so nothing in it has happened yet. how: 'quick'
  // when somebody would rather not watch, 'seen' when they just have.
  D.start=(fresh,how)=>{ if(fresh&&S.heir&&!how){ const life=S; L.save(); L.setState(null); if(Opening.film('short',()=>{ L.setState(life); D.start(true,'seen'); }))return; L.setState(life); }
    document.body.classList.add('life-on'); if(fresh)for(const f of Ext.fresh)f(); Graves.sync(); Board.chalk(); const back=!fresh&&E.recovered(), table=S.day===1&&S.tick===0&&!back;   // back: the graphics card fell over, and you are where you were
    if(fresh||table){ const h=World.halls['The Cold Assay'].rec; Move.to(h.insideX,h.insideZ); E.setWatch('labour'); D.skip(20); L.save(); if(fresh)Opening.wake(how); }
    else { E.setWatch(L.DAY_WATCHES[S.watch]||'labour'); D.skip(); const h=back?null:Home.step(); if(h)Move.to(h[0],h[1]); if(S.over)UI.over(); } };
  return D;
})();
// The Swing Board itself: a tall slate by the market well, chalked every bell.
const Board=(()=>{
  const {M,box,canvas}=Prop, slate=canvas(256,192,()=>{}), w=E.market.well; const [x,z]=clearNear(w.x+4.4,w.z+3.6,null,1.1,14), ry=Math.atan2(-x,E.market.hearth.z-6-z);
  const g=Prop.group(box(3.3,2.35,.1,M.dark,0,1.95,0),box(3.5,.14,.2,M.wood,0,3.18,0),box(3.5,.14,.24,M.wood,0,.76,0),box(.16,3.4,.2,M.wood,-1.7,1.7,0),box(.16,3.4,.2,M.wood,1.7,1.7,0),box(3.9,.08,.9,M.wood,0,3.42,.12),box(1.1,.34,.7,M.wood,0,.17,.5));
  const face=new THREE.Mesh(new THREE.PlaneGeometry(3.14,2.2),new THREE.MeshBasicMaterial({map:slate.t,color:0xbfb7a4})); face.position.set(0,1.95,.06); g.add(face); g.position.set(x,0,z); g.rotation.y=ry; g.visible=false; scene.add(g); let lit=false;
  const at=[x+Math.sin(ry)*1.5,z+Math.cos(ry)*1.5];
  function chalk(){ if(!S)return; if(!lit){ lit=true; Prop.lamp(g,0xffc27a,.5,6,0,3.1,.8); } const c=slate.g; c.fillStyle='#232b27'; c.fillRect(0,0,256,192); c.fillStyle='rgba(255,255,255,.035)'; for(let i=0;i<40;i++)c.fillRect(L.unit(S.day,i)*240,L.unit(S.day,i,2)*190,30,2); c.font='bold 17px Georgia'; c.fillStyle='#e9e2c8'; c.fillText('DAY '+S.day,10,22); c.font='13px Georgia'; const rows=Object.keys(L.GOODS).filter(id=>L.GOODS[id].cat!=='contraband').concat(Object.keys(L.SCRIP).map(s=>'s_'+s)).map(id=>{ const h=S.mk.hist[id]||[0,0]; return [id,(h[h.length-1]-(h[h.length-2]??h[h.length-1]))]; }).sort((a,b)=>Math.abs(b[1])-Math.abs(a[1])).slice(0,8);
    rows.forEach(([id,d],i)=>{ const y=44+i*18, v=id.startsWith('s_')?L.market.scrip(id.slice(2)):L.market.value(id); c.fillStyle='#d9d2bb'; c.fillText(L.market.nameOf(id).slice(0,24),10,y); c.fillText(L.coin(v),178,y); c.fillStyle=d>=0?'#b8dc86':'#ec8d74'; c.fillText((d>=0?'+':'−')+Math.abs(Math.round((Math.exp(d)-1)*100))+'%',214,y); }); slate.t.needsUpdate=true; }
  return {chalk,g,at,offers:()=>P.interior()?[]:[{x:at[0],z:at[1],r:3.4,bias:.6,label:'trade at the Swing Board',button:'TRADE',act:()=>Desk.exchange()}]};
})();
// Lights over the doors your work is behind.
const Marks=(()=>{ const pool=[], t=Prop.canvas(32,32,g=>{ g.fillStyle='#ffb04a'; g.beginPath(); g.moveTo(16,2); g.lineTo(28,16); g.lineTo(16,30); g.lineTo(4,16); g.fill(); }).t; const get=i=>pool[i]||(pool[i]=(()=>{ const s=new THREE.Sprite(new THREE.SpriteMaterial({map:t,transparent:true,depthWrite:false,opacity:.9})); s.scale.setScalar(.5); s.visible=false; scene.add(s); return s; })());
  return {tick(t){ let i=0; if(on()&&!P.interior())for(const J of S.jobs){ let x=J.x,z=J.z,y=3; if(J.have||x===undefined)continue; if(J.who){ const v=World.byName.get(J.who); if(!v||!v.g.visible||v.indoors){ if(!v?.doorway)continue; x=v.doorway[0]; z=v.doorway[1]; } else { x=v.g.position.x; z=v.g.position.z; y=v.g.position.y+2.35; } } const d=dist(x,z); if(d>70)continue; const s=get(i++); s.material.color.setHex(0xffffff); s.visible=true; s.position.set(x,(Math.hypot(x,z)>380?P.surfaceAt(x,z):0)+(J.who?y:y)+Math.sin(t*2)*.08,z); s.scale.setScalar(L.clamp(d*.028,.32,1.2)); } if(on()&&!P.interior()){ const w=Warrants.taken(), s_=Sites.want(), more=[]; for(const f of Ext.marks)more.push(...(f()||[])); if(Street.now&&!Street.now.quiet)more.push([...Street.now.at,0xe8ecff,48]); if(w&&watchId()!=='labour'&&!Foes.list.some(f=>f.k==='runner'))more.push([w.x,w.z,0xff8060,75]); if(s_)more.push([...Sites.pos(s_),0xffffff,75]); for(const f of Foes.list)if(f.k==='runner'&&f.mad)more.push([f.x,f.z,0xff8060,90]); for(const [x,z,c,far] of more){ const d=dist(x,z); if(d>far||d<2.2)continue; const s=get(i++); s.material.color.setHex(c); s.visible=true; s.position.set(x,P.surfaceAt(x,z)+2.6+Math.sin(t*2)*.08,z); s.scale.setScalar(L.clamp(d*.024,.26,1)); } } for(;i<pool.length;i++)pool[i].visible=false; }}; })();
// Jobs that are done by being somewhere.
function jobsTick(dt){ for(const J of S.jobs){ if(J.kind==='watch'&&isStill()&&!P.interior()&&dist(J.x,J.z)<9)L.jobs.did('tick',{id:J.id,dt}); else if(J.kind==='tail'){ const v=World.byName.get(J.who); if(!v||v.indoors||v.g.visible===false||P.interior())continue; const g=v.g.position,d=dist(g.x,g.z); if(d>4&&d<27&&P.npcPathClear(g.x,g.z,player.x,player.z,.05,true)){ if(d<9&&Sense.sees(g.x,g.z,v.g.rotation.y,9,.35)&&!crouch.on){ if(!J.warned||P.now()-J.warned>6){ J.warned=P.now(); J.got=Math.max(0,J.got-9); say(J.who+' looks round at you.',2200); } } else L.jobs.did('tick',{id:J.id,dt}); } } } if(!P.interior())for(const J of S.jobs.filter(j=>j.kind==='letter'))if(dist(J.x,J.z)<14)L.jobs.did('place',{x:player.x,z:player.z}); }

L.hooks.changed=()=>{};
// The city describes a room the first time you walk into it, and not at every visit.
let roomWas=null, steppedOut=false;
L.after=f=>setTimeout(()=>{ if(on()&&S.blood>0)f(); },5600);
P.hooks.frame.push((t,dt)=>{
  HUD.tick(t); Runes.tick(t); Marks.tick(t); Board.g.visible=on(); if(!on())return;
  const room=P.interior(); if(room!==roomWas){ if(roomWas){ Rooms.leave(); roomWas.quietEntry=steppedOut=true; } roomWas=room; if(room){ room.quietExit=steppedOut; Rooms.enter(room); } Venues.dress(room); }
  Sense.decay(dt); Move.tick(dt); Task.tick(); Rooms.tick(dt); Fishing.tick(t,dt); Watchmen.tick(t,dt); Toller.tick(t,dt); Under.tick(t,dt); Foes.tick(t,dt); Arms.tick(t); Brew.tick(t,dt); Street.tick(t,dt); Warrants.tick(); Feats.tick(t); People.tick(t); People.eyes(); jobsTick(dt);
  for(const s of P.spells){ if(s.lifeSeen)continue; const q=Foes.list.find(f=>f.hp>0&&f.state!=='held'&&Math.hypot(f.x-s.g.position.x,f.z-s.g.position.z)<.95); if(q){ s.lifeSeen=true; if(S.nerve<5){ q.mad=true; say('It goes out against them. You have no nerve left to put behind it.',2200); continue; } Foes.hurt(q,11,0,0); L.nerve(-4); Sound.play('hit',{x:q.x,y:q.y+1,z:q.z}); continue; } const m=Toller.nearest(); if(m&&Math.hypot(s.g.position.x-m.x,s.g.position.z-m.z)<1.4){ s.lifeSeen=true; Sense.makeNoise(1); say('It goes through the shroud and out the other side. The bell turns toward you.',3000); m.mode='hunt'; m.seenAt=t; m.tx=player.x; m.tz=player.z; } }
  if(FX.on('brave'))S.nerve=Math.max(S.nerve,92);
  if(S.nerve<=0&&Math.random()<dt*.12){ Sound.play('heart'); Move.slow=.7; }
  if(S.blood<=0&&!UI.isOpen())Trouble.death(S.belly<=0?'of not eating, in a city with 28 grocers':'');
});
P.hooks.offers.push(room=>{ if(!on()||UI.isOpen())return []; if(Arenas.here()!=='street')return [...Under.offers(),...Foes.offers()]; const out=[...People.roomOffers(),...Rooms.offers(room)]; if(room)out.push(...Venues.offers(room)); else out.push(...Near.offers(),...Board.offers(),...Graves.offers(),...Runes.offers(),...Fishing.offers(),...Pockets.offers(),...Toller.offers(),...Under.offers(),...Foes.offers(),...Watchmen.offers(),...Street.offers(),...Sites.offers()); return out; });
P.hooks.door.push(rec=>{ if(!on())return false; const d=World.byRec.get(rec); if(!d||P.interior()===rec)return false; const D=S.deeds[d.key];
  if(d.venue||D&&D.mode!=='let'){ E.cells.enter(rec); Sound.play('open'); return true; }
  if(d.vacant&&!D){ say('Shut up and empty. A card in the window names a price. (B)',3400); return true; }
  return false; });
P.hooks.label.push((rec,inside)=>{ if(!on()||inside)return null; const d=World.byRec.get(rec); if(!d||d.kind==='shop'&&!S.deeds[d.key])return null; const D=S.deeds[d.key]; if(D&&D.mode!=='let')return (S.home===d.key?'go in, home':'go in at '+d.called); if(d.venue)return 'go in at '+d.called; if(d.vacant&&!D)return 'look in at '+d.called+' (empty)'; return (rec.kind==='cell'&&isStill()?'knock at ':'enter ')+d.called; });
P.hooks.choices.push(npc=>People.choices(npc));
P.hooks.cast.push(e=>on()&&(e&&e.button===2||Fishing.active()||(Arms.near()&&Arms.swing())));
P.hooks.watch.push((w,t)=>Days.bell(w,t));
// ---- keys. Caught before the city's own, and only the ones a life uses.
addEventListener('keydown',e=>{ const a=document.activeElement; if(a&&/INPUT|TEXTAREA|SELECT/.test(a.tagName)||e.ctrlKey||e.metaKey||e.altKey)return;
  if(e.code==='KeyI'&&!E.overlayOpen()){ e.preventDefault(); e.stopImmediatePropagation(); on()?UI.ledger():UI.begin(); return; }
  if(!on()||E.overlayOpen())return;
  if(e.code==='KeyE'&&Fishing.active()){ e.stopImmediatePropagation(); if(!e.repeat)Fishing.key(true); return; }
  if(e.repeat)return;
  if(e.code==='KeyC'){ crouch.on=!crouch.on; }
  else if(e.code==='KeyB'){ const r=P.interior(), d=r?World.byRec.get(r):Near.door(); if(d&&(L.WARDS[d.ward]))Desk.deed(d); else say('No door here that anyone could sell you.',2200); }
  else if(e.code==='KeyQ')Spells.cast(); else if(e.code==='KeyX')Spells.next(); else if(e.code==='KeyV')Arms.draw(); else if(e.code==='KeyT'){ Arms.next(); say('In your hand: '+L.ARMS[Arms.id()].name+'.',1600); }
  else if(e.code==='KeyG'){ if(L.has('marshfire'))Brew.lob(); else return; } else if(e.code==='KeyH')Brew.mend(); else if(e.code==='KeyR'&&S.flags.bell&&!P.interior()){ if(P.now()-(S.rang||-99)<20){ say('It is still ringing.',1200); return; } S.rang=P.now(); Sound.handbell({x:player.x,y:player.y+1.4,z:player.z},.8); Toller.stun(9); L.nerve(6); say('You ring it, once. Whatever was coming thinks better of it.',2600); }
},true);
addEventListener('keyup',e=>{ if(e.code==='KeyE')Fishing.key(false); },true);
E.renderer.domElement.addEventListener('mousedown',()=>{ if(on()&&Fishing.active())Fishing.key(true); }); addEventListener('mouseup',()=>Fishing.key(false));
addEventListener('pagehide',()=>on()&&L.save()); document.addEventListener('visibilitychange',()=>{ if(document.hidden&&on())L.save(); });

Runes.lay(); Under.lay();
if(L.load()){ delete S.under; Days.start(false); }
// What the first hour asks for, made ready in quiet moments: the first blow, the
// first animal, the first face across a table should not be the frame that waits
// for a shader. The plain ones are stand-ins, alike in everything a shader is
// made from; the rest are the things themselves.
{ const D=THREE.DoubleSide, glow=THREE.AdditiveBlending, dot=Prop.canvas(4,4,g=>{ g.fillStyle='#fff'; g.fillRect(0,0,4,4); }).t, B=o=>new THREE.MeshBasicMaterial(o), St=o=>new THREE.MeshStandardMaterial(o);
  const painted=m=>{ const g=new THREE.BoxGeometry(.01,.01,.01); g.setAttribute('color',new THREE.BufferAttribute(new Float32Array(g.attributes.position.count*3).fill(1),3)); return new THREE.Mesh(g,m); };
  const many=m=>{ const o=new THREE.InstancedMesh(new THREE.PlaneGeometry(.01,.01),m,1); o.setColorAt(0,new THREE.Color(0xffffff)); return o; };
  E.warmLater([
    ()=>[MountKit.matt,PetKit.skin].map(painted),
    ()=>[B({map:dot,side:D}),B({map:dot,transparent:true}),B({map:dot,transparent:true,fog:false})],
    ()=>[St({map:dot}),St({side:D,flatShading:true}),painted(St({vertexColors:true})),painted(St({map:dot,vertexColors:true}))],
    ()=>[B({vertexColors:true}),B({vertexColors:true,side:D,transparent:true}),B({vertexColors:true,side:D,transparent:true,blending:glow,fog:false})].map(painted),
    ()=>[new THREE.Sprite(new THREE.SpriteMaterial({map:dot})),new THREE.Sprite(new THREE.SpriteMaterial({map:dot,blending:glow,fog:false}))],
    ()=>[Beasts.air.halo,Beasts.air.shade,Beasts.air.mist],
    ()=>Beasts.build('lout').g.children.filter(o=>o.isMesh),
    ()=>painted(Tarry.skin),
    ...['puddles','rain','drops','flakes','clinks','halo','litter','moths','redmoon','curtains'].map(k=>()=>Weather.ready(k)),
    ...['cutthroat','bailiff'].map(k=>()=>{ Beasts.shape(k); }),
    ()=>{ const n=E.villagers.find(v=>v.name&&!v.indoors)?.name; if(n)Circle.likeness.warm(n); }]); }
E.warmShaders();
E.life={L,World,Sense,Move,Rooms,Locks,Pockets,Watchmen,Fishing,Graves,Runes,Toller,Spells,Home,Near,People,Desk,UI,HUD,Days,Venues,Board,Task,Trouble,FX,crouch,Sound,Under,Foes,Arms,Street,Warrants,Sites,Brew,Feats,Pocket,Arenas,Ext,Prop,Figures,state:()=>S,...Ext.out};
