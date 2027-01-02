// ---- the Toller ---------------------------------------------------------------------------------
// After the last bell everyone goes home and one thing starts walking. It
// carries a handbell and rings it out of time. It cannot be hurt. It does not
// come indoors, but it can wait. Lamplight slows it, noise calls it, and it will
// take something else instead of you if you put it down quickly enough.
const Toller=(()=>{
  const made=[]; let fed=false, tolled=0;
  // Three and a half metres of it. The body is with the others, in 93-beasts-d.
  function build(){ const b=Beasts.build('toller'), B=b.B; Beasts.show(b); b.g.visible=false; return {b,g:b.g,head:B.head,left:B.armL,right:B.armR,hand:B.wep,x:0,z:0,yaw:0,mode:'off',path:null,pi:0,think:0,ring:0,swing:0,seenAt:-99,ph:0}; }
  const get=i=>made[i]||(made[i]=build());
  const count=()=>S.flags.quiet?0:S.toller===undefined?1:S.toller;
  function place(m){ for(let i=0;i<24;i++){ const a=Math.random()*6.283,r=85+Math.random()*50,x=player.x+Math.cos(a)*r,z=player.z+Math.sin(a)*r; if(x*x+z*z>395*395||P.colliderBlocked(x,z,.7))continue; m.x=x; m.z=z; m.mode='walk'; m.path=null; m.think=0; m.ring=P.now()+2; return true; } return false; }
  function away(){ for(const m of made)if(m){ m.mode='off'; m.g.visible=false; } }
  const nearest=()=>made.filter(m=>m&&m.mode!=='off').sort((a,b)=>dist(a.x,a.z)-dist(b.x,b.z))[0];
  function route(m,x,z){ const p=E.findPath(m.x,m.z,x,z,6500); m.path=p&&p.length?p:null; m.pi=0; }
  function tick(t,dt){
    const w=watchId(), clock=P.watchClock(); if(w!=='still'){ if(made.some(m=>m&&m.mode!=='off'))away(); fed=false; tolled=0; HUD.dread(0); return; }
    const far=player.x*player.x+player.z*player.z>400*400; let dread=0;
    for(let i=0;i<2;i++){ if(i>=count()||fed||tolled){ if(made[i]&&made[i].mode!=='off'){ made[i].mode='off'; made[i].g.visible=false; } continue; }
      const m=get(i); if(m.mode==='off'){ if(clock.k>.07&&!P.interior()&&!far)place(m); continue; }
      const inside=P.interior(), px=inside?inside.outsideX:player.x, pz=inside?inside.outsideZ:player.z, d=Math.hypot(m.x-px,m.z-pz); if(far&&d>150){ m.mode='off'; m.g.visible=false; continue; }
      m.think-=dt; const lit=Sense.lit(m.x,m.z), n=Sense.noise(), borrowed=L.graft('borrowed')&&Move.speed<9;
      if(m.stun>0){ m.stun-=dt; pose(m,t,dt,0); continue; }
      if(!inside&&!borrowed&&!FX.on('veil')&&!FX.on('dead')&&!(S.mask==='bellmask'&&Move.speed<9)){ const clear=d<34&&P.npcPathClear(m.x,m.z,px,pz,.05,true); if(clear&&(d<16||n>.3||Sense.here()>.45)){ if(m.mode!=='hunt'){ m.mode='hunt'; m.ring=0; L.nerve(-6); say('The handbell stops. Then it starts again, faster.',3600); } m.seenAt=t; m.tx=px; m.tz=pz; } else if(n>.55&&d<48){ m.mode=m.mode==='hunt'?'hunt':'drawn'; m.tx=px; m.tz=pz; m.think=Math.min(m.think,.2); } }
      if(m.mode==='hunt'&&t-m.seenAt>6){ m.mode='drawn'; m.think=0; }
      if(inside&&d<30&&m.mode==='hunt'){ m.mode='wait'; m.until=t+(S.home&&World.byRec.get(inside)?.key===S.home&&S.deeds[S.home]?.up.bell?1.5:15+Math.random()*14); m.tx=px; m.tz=pz; m.think=0; }
      if(m.mode==='wait'){ if(t>m.until||!inside){ m.mode=inside?'leave':'hunt'; m.seenAt=t; m.think=0; } }
      let speed=m.mode==='hunt'?9.4:m.mode==='wait'?2.8:m.mode==='drawn'?4.6:2.6; speed*=1-lit*.52;
      if(m.think<=0){ m.think=m.mode==='hunt'?.7:m.mode==='drawn'||m.mode==='wait'?2.2:9;
        if(m.mode==='walk'||m.mode==='leave'){ const spread=m.mode==='leave'?120:95-60*clock.k, a=Math.random()*6.283, r=spread*(.4+Math.random()*.6); const [x,z]=P.navPlace(L.clamp(px+Math.cos(a)*r,-370,370),L.clamp(pz+Math.sin(a)*r,-370,370)); route(m,x,z); if(m.mode==='leave')m.mode='walk'; }
        else if(m.tx!==undefined){ if(d<15&&P.npcPathClear(m.x,m.z,m.tx,m.tz,.3))m.path=[[m.tx,m.tz]],m.pi=0; else route(m,m.tx,m.tz); if(m.mode==='drawn'&&Math.hypot(m.x-m.tx,m.z-m.tz)<4)m.mode='walk'; } }
      let mv=0; const p=m.path&&m.path[m.pi]; if(p){ const dx=p[0]-m.x,dz=p[1]-m.z,q=Math.hypot(dx,dz); if(q<.7){ m.pi++; if(m.pi>=m.path.length)m.path=null; } else { const st=Math.min(q,speed*dt); m.x+=dx/q*st; m.z+=dz/q*st; m.want=Math.atan2(dx,dz); mv=speed; } } else if(m.mode==='wait')m.want=Math.atan2(px-m.x,pz-m.z);
      pose(m,t,dt,mv);
      const gap=m.mode==='hunt'?.62:m.mode==='wait'?2.1:m.mode==='drawn'?2.6:4.6; if(t>m.ring){ m.ring=t+gap*(.8+Math.random()*.5); m.swing=1; Sound.handbell({x:m.x,y:1.6,z:m.z},m.mode==='hunt'?.62:.5); }
      if(!inside&&!borrowed){ dread=Math.max(dread,L.clamp(1-(d-3)/26,0,1)); if(d<15&&!FX.on('veil')&&!FX.on('dead')){ L.nerve(-dt*3.4*(1-d/19)); Move.slow=Math.min(Move.slow,.5+.5*L.clamp((d-4)/11,0,1)); if(Math.floor(t*1.6)!==Math.floor((t-dt)*1.6))Sound.play('heart'); } if(d<1.75&&!UI.isOpen()&&!FX.on('dead')&&!(S.mask==='bellmask'&&m.mode!=='hunt'))take(m); }
    } HUD.dread(dread); }
  function pose(m,t,dt,mv){ if(m.want!==undefined)m.yaw+=Math.atan2(Math.sin(m.want-m.yaw),Math.cos(m.want-m.yaw))*Math.min(1,dt*(m.mode==='hunt'?8:2.4)); m.swing=Math.max(0,m.swing-dt*2.1); const g=m.g; g.visible=dist(m.x,m.z)<150&&!P.interior(); g.position.set(m.x,P.surfaceAt(m.x,m.z),m.z); g.rotation.y=m.yaw; if(g.visible)Beasts.toll(m,t,dt,mv,m.mode==='hunt'); }
  // Lamps do not like it. Whatever is lit within a few strides of it is lit less.
  let lamps=null; const low=[]; function dim(t){ for(const q of low)if(q.l.intensity===q.v)q.l.intensity=q.was; low.length=0; const m=nearest(); if(!m||!m.g.visible||!on())return; if(!lamps){ lamps=[]; scene.traverse(o=>{ if(o.isPointLight&&o.distance>1)lamps.push(o); }); } for(const l of lamps){ if(!l.visible||!(l.intensity>0))continue; const e=l.matrixWorld.elements, d=Math.hypot(e[12]-m.x,e[14]-m.z); if(d>15)continue; const k=1-d/15, was=l.intensity; l.intensity=was*(1-k*(.62+.3*Math.max(0,Math.sin(t*23+l.id)*Math.sin(t*9+l.id*2)))); low.push({l,was,v:l.intensity}); } }
  P.hooks.late.push(dim);
  // What it takes when it reaches you.
  function take(m){ tolled=1; m.mode='off'; m.g.visible=false; S.tolls++; L.market.act('toll'); Sound.play('toll'); Sound.handbell({x:player.x,y:1.7,z:player.z+1},.8); L.nerve(-30); const what=[]; const best=Object.keys(S.sat).filter(id=>L.item(id).cat!=='tool').sort((a,b)=>L.market.value(b)-L.market.value(a))[0];
    const coin=Math.round(S.coin*.22); if(coin>20&&(!best||Math.random()<.5)){ S.coin-=coin; what.push(L.money(coin)); } else if(best){ const n=S.sat[best]; L.take(best,n); what.push((n>1?'every ':'the ')+L.item(best).name); } else { S.bloodCut=Math.min(70,(S.bloodCut||0)+5); what.push('a year you had been keeping for later'); }
    const dead=L.hurt(38,'toll'); FX.set('dark',2.6); HUD.flash(); L.note('The Toller took '+what[0]+'.'); if(dead)Trouble.death('of a bell nobody else heard'); else say('A cold hand, a very long way off, takes '+what[0]+'. One stroke. Then the street is empty.',7000); L.save(); }
  // Put something down for it.
  function offering(){ const r=Object.keys(S.sat).filter(id=>['relic','organ'].includes(L.item(id).cat)||id==='ring').sort((a,b)=>L.market.value(a)-L.market.value(b)); return r[0]; }
  function offers(){ const m=nearest(); if(!m||P.interior()||dist(m.x,m.z)>30)return []; const id=offering(); if(!id)return []; return [{x:player.x,z:player.z,r:2,bias:1,label:'put down the '+L.item(id).name+' and back away',button:'LEAVE IT',act:()=>{ L.take(id); if(L.market.value(id)<16&&Math.random()<.5){ say('It bends to look at what you left, for a long time. It is not enough.',3600); m.stun=3.5; return; } fed=true; m.mode='off'; m.g.visible=false; Sound.handbell({x:m.x,y:1.6,z:m.z},.4); say('It bends, and takes the '+L.item(id).name+' in both hands like something that was lent. The ringing goes away down the street.',5600); L.note('You paid the Toller with a '+L.item(id).name+'. It let the city alone for the night.'); }}]; }
  return {build,tick,away,offers,nearest,made,place,get,take,near:()=>{ const m=nearest(); return !!m&&dist(m.x,m.z)<34&&m.mode==='hunt'; },stun:s=>{ for(const m of made)if(m&&m.mode!=='off'){ m.stun=s; m.mode='walk'; m.path=null; } },ringBack:()=>{ fed=true; }};
})();
