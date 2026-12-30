// ---- the Northwatch, on foot ---------------------------------------------------------------
const Watchmen=(()=>{
  const men=[], NAMES=['Constable Rudd','Constable Ives','Constable Tarn','Constable Hobb','Constable Weir','Constable Marl'];
  const W2=380*380; let lastSeen=null, wantAt=0, grace=0;
  function man(i){ if(men[i])return men[i]; const f=Figures.make(NAMES[i],{robe:0x26344f,species:[1,3,1,3,2,1][i]}); const {M,box,cyl,glow}=Prop;
    // A lantern in the left hand, a halberd in the right.
    const lan=new THREE.Group(); lan.add(box(.17,.24,.17,glow(0xffb45e),0,0,0),box(.21,.03,.21,M.dark,0,.14,0),box(.21,.03,.21,M.dark,0,-.14,0)); lan.position.set(.05,-.62,.14); f.parts.leftArm.add(lan);
    const pole=new THREE.Group(); pole.add(cyl(.022,.026,2.3,6,M.wood,0,0,0),box(.05,.42,.26,M.dark,0,1.05,.1),cyl(.001,.04,.3,5,M.dark,0,1.3,0)); pole.position.set(0,-.55,.16); f.parts.rightArm.add(pole); f.carry=true; f.parts.rightArm.rotation.x=-.12;
    const m={f,x:0,z:0,yaw:0,path:null,pi:0,mode:'off',think:0,ph:i,ease:0}; m.light=E.lampLight(0xffb060,.4,8); m.light.intensity=0; scene.add(m.light); E.addLamp(m.light); men[i]=m; return m; }
  const count=()=>{ const base={labour:1,market:2,still:3,ember:2}[watchId()]||2; return Math.min(6,base+(L.heat(World.wardHere())>40?1:0)+(L.heat(World.wardHere())>70?2:0)); };
  function place(m){ for(let i=0;i<14;i++){ const a=Math.random()*6.283, r=42+Math.random()*46, x=player.x+Math.cos(a)*r, z=player.z+Math.sin(a)*r; if(x*x+z*z>W2||P.colliderBlocked(x,z,.6))continue; if(i<9&&!E.onRoad(x,z,0))continue; m.x=x; m.z=z; m.mode='walk'; m.path=null; m.f.g.visible=true; return true; } return false; }
  function hide(m){ m.mode='off'; m.f.g.visible=false; m.light.intensity=0; }
  function route(m,x,z){ const p=E.findPath(m.x,m.z,x,z,5200); m.path=p&&p.length?p:null; m.pi=0; return !!m.path; }
  function wanted(){ const h=L.heat(World.wardHere()); return P.now()<wantAt||h>=70||(h>=42&&S.bounty>12); }
  function alert(x,z){ wantAt=Math.max(wantAt,P.now()+26); lastSeen={x,z,t:P.now()}; for(const m of men)if(m.mode!=='off'&&Math.hypot(m.x-x,m.z-z)<75){ m.mode='go'; m.think=0; } if(P.interior())return; const near=men.find(m=>m&&m.mode!=='off'); if(near)Sound.play('whistle',{x:near.x,y:1.6,z:near.z}); }
  function tick(t,dt){
    const inside=!!P.interior(), out=player.x*player.x+player.z*player.z>W2;
    const n=out?0:count(); for(let i=0;i<6;i++){ if(i<n){ const m=man(i); if(m.mode==='off'&&!inside)place(m); } else if(men[i]&&men[i].mode!=='off'&&men[i].mode!=='chase')hide(men[i]); }
    for(const m of men){ if(!m||m.mode==='off')continue; const d=dist(m.x,m.z);
      if(d>125){ hide(m); continue; }
      m.think-=dt;
      const sees=!inside&&!(S.mask==='visor'&&P.now()>=wantAt)&&d<30&&Sense.sees(m.x,m.z,m.yaw,Math.max(m.mode==='chase'?26:0,Sense.reach()+3),m.mode==='chase'?-1:.1);
      if(m.down>0){ m.down-=dt; m.f.g.rotation.x=-1.35; if(m.down<=0)m.f.g.rotation.x=0; continue; }
      if(sees&&t>grace&&!UI.isOpen()){ if(wanted()){ if(m.mode!=='chase'){ m.mode='chase'; m.think=0; Sound.play('whistle',{x:m.x,y:1.6,z:m.z}); say(m.f.name+': “'+L.pick(['You! Stand where you are!','That’s the one! Hold there!','In the name of Northwatch, stand!'],Math.random)+'”',2600); } lastSeen={x:player.x,z:player.z,t}; }
        else if(d<4.2&&!m.asked&&L.heat(World.wardHere())>14&&L.hotHeld().length&&!L.graft('gullet')){ m.asked=true; if(Math.random()<.55){ m.mode='chase'; wantAt=t+14; S.bounty+=10; say(m.f.name+': “What’s in the bag?”',2600); } } }
      // Somebody going for you in the street, with a knife, in front of him: he takes your side, unless it is you he wants.
      if((m.mode==='walk'||m.mode==='help')&&t>(m.helped||0)){ const q=!inside&&Foes.fight.on&&!wanted()&&Foes.list.find(f=>f.hp>0&&f.mad&&!f.talk&&!f.brave&&f.arena==='street'&&L.under.FOES[f.k]?.craven&&f.state!=='held'&&f.state!=='run'&&Math.hypot(f.x-m.x,f.z-m.z)<(m.mode==='help'?28:17));
        if(!q){ if(m.mode==='help'){ m.mode='walk'; m.path=null; m.help=null; } } else { if(m.mode!=='help'){ m.mode='help'; m.path=null; m.think=0; Sound.play('whistle',{x:m.x,y:1.6,z:m.z}); say(m.f.name+': “'+L.pick(['Oi! Leave them be!','Put that DOWN!','Not on my street! Not before supper!'],Math.random)+'”',2600); } m.help=q;
          if(Math.hypot(q.x-m.x,q.z-m.z)<2.3){ m.helped=t+45; m.mode='walk'; m.path=null; m.help=null; Sound.play('hit',{x:q.x,y:1.2,z:q.z}); Foes.rout(q); say(m.f.name+' puts the flat of the halberd across them. They remember an appointment.',3200); } } }
      let speed=1.45, tx=null, tz=null;
      if(m.mode==='chase'){ speed=10.6; if(sees||lastSeen&&t-lastSeen.t<2.5){ tx=player.x; tz=player.z; } else if(lastSeen&&t-lastSeen.t<14){ m.mode='go'; m.think=0; } else m.mode='walk'; if(inside)m.mode='go'; }
      if(m.mode==='help'&&m.help){ speed=6.8; if(P.npcPathClear(m.x,m.z,m.help.x,m.help.z,.3)){ m.path=null; tx=m.help.x; tz=m.help.z; } else if(m.think<=0){ m.think=1; route(m,m.help.x,m.help.z); } }
      if(m.mode==='go'){ speed=4.6; if(m.think<=0&&lastSeen){ m.think=3; route(m,lastSeen.x,lastSeen.z); } if(!lastSeen||t-lastSeen.t>22){ m.mode='walk'; m.path=null; } }
      if(m.mode==='chase'&&tx!==null){ if(d<13&&P.npcPathClear(m.x,m.z,tx,tz,.3))m.path=null; else if(m.think<=0){ m.think=.9; route(m,tx,tz); } if(d<1.65){ m.mode='walk'; grace=t+7; Trouble.arrest(); continue; } }
      if(m.mode==='walk'&&!m.path&&m.think<=0){ m.think=2; const a=Math.random()*6.283,r=22+Math.random()*30; const x=m.x+Math.cos(a)*r,z=m.z+Math.sin(a)*r; if(x*x+z*z<W2&&E.onRoad(x,z,0)&&!P.colliderBlocked(x,z,.5))route(m,x,z); }
      if(m.path){ const p=m.path[m.pi]; if(p){ tx=p[0]; tz=p[1]; if(Math.hypot(tx-m.x,tz-m.z)<.6){ m.pi++; if(m.pi>=m.path.length)m.path=null; } } else m.path=null; }
      let moving=0; if(tx!==null){ const dx=tx-m.x,dz=tz-m.z,q=Math.hypot(dx,dz); if(q>.3){ const st=Math.min(q,speed*dt); m.x+=dx/q*st; m.z+=dz/q*st; m.want=Math.atan2(dx,dz); moving=1; } }
      if(m.want!==undefined){ let diff=Math.atan2(Math.sin(m.want-m.yaw),Math.cos(m.want-m.yaw)); m.yaw+=diff*Math.min(1,dt*7); }
      m.ease+=(moving-m.ease)*Math.min(1,dt*6); m.ph+=dt*speed*(speed>5?1.7:3.1)*m.ease; Figures.stride(m.f,m.ph,m.ease*(speed>5?1.25:.8)); m.f.g.position.set(m.x,Math.abs(Math.sin(m.ph))*.03,m.z); m.f.g.rotation.y=m.yaw; m.light.intensity=.34*m.light.userData.lampScale*(.94+.06*Math.sin(t*9+m.ph)); m.light.position.set(m.x+Math.sin(m.yaw+.5)*.8,1.0,m.z+Math.cos(m.yaw+.5)*.8);
    } }
  // Two sets of kit a day, and after that they are sent out with a stick.
  const kit=()=>S.flags.kit&&S.flags.kit[0]===S.day?S.flags.kit[1]:0;
  // Hitting one is a decision.
  function struck(x,z,fx,fz,reach,dmg){ for(const m of men){ if(!m||m.mode==='off'||m.down>0)continue; const dx=m.x-x,dz=m.z-z,d=Math.hypot(dx,dz); if(d>reach||(dx*fx+dz*fz)/d<.5)continue; m.hp=(m.hp??44)-dmg; Foes.spray(m.x,1.2,m.z,5); const w=World.wardHere(); L.wanted(w,m.hp<=0?22:12); S.bounty+=m.hp<=0?45:14; grace=0; wantAt=Math.max(wantAt,P.now()+40); lastSeen={x,z,t:P.now()}; if(m.hp<=0){ m.hp=44; m.down=16; m.mode='walk'; m.path=null; m.robbed=false; Sound.play('thud',{x:m.x,z:m.z}); S.counts.foes=(S.counts.foes||0)+1; say(m.f.name+' goes down with a noise like a kitchen.',2800); } else m.mode='chase'; return m; } return null; }
  function offers(){ const out=[]; for(const m of men)if(m&&m.down>0&&!m.robbed&&kit()<2&&dist(m.x,m.z)<2.6)out.push({x:m.x,z:m.z,r:2.6,bias:.8,label:'take his halberd and his visor',button:'TAKE',act:()=>{ m.robbed=true; S.flags.kit=[S.day,kit()+1]; const a=[]; if(L.give('halberd',1))a.push('the halberd'); if(L.give('visor',1))a.push('the visor'); L.wanted(World.wardHere(),8); say(a.length?'You take '+L.listing(a)+'. They count these.':'You cannot carry it.',3200); }}); return out; }
  return {struck,offers,tick,alert,men,chasing:()=>men.some(m=>m&&m.mode==='chase'),wanted,calm:()=>{ wantAt=0; lastSeen=null; for(const m of men)if(m&&m.mode!=='off')m.mode='walk'; grace=P.now()+10; },stand:()=>{},clear:()=>{ wantAt=0; lastSeen=null; men.forEach(m=>m&&hide(m)); grace=P.now()+12; },knock:(x,z,r)=>{ let n=0; for(const m of men)if(m&&m.mode!=='off'&&Math.hypot(m.x-x,m.z-z)<r){ m.down=7; m.mode='walk'; m.path=null; n++; } return n; },headstart:()=>{ grace=P.now()+3.5; wantAt=P.now()+30; lastSeen={x:player.x,z:player.z,t:P.now()}; men.forEach(m=>{ if(m&&m.mode!=='off'&&dist(m.x,m.z)<20)m.mode='chase'; }); }};
})();
