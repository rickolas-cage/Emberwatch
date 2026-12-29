// ---- the Toller ---------------------------------------------------------------------------------
// After the last bell everyone goes home and one thing starts walking. It
// carries a handbell and rings it out of time. It cannot be hurt. It does not
// come indoors, but it can wait. Lamplight slows it, noise calls it, and it will
// take something else instead of you if you put it down quickly enough.
const Toller=(()=>{
  const {M,mat,cyl,box,glow}=Prop; const made=[]; let fed=false, tolled=0;
  function build(){ const g=new THREE.Group(), cloth=mat(0x12101a,{side:THREE.DoubleSide}), bronze=mat(0x6d5a34,{metalness:.55,roughness:.42}), skin=mat(0x9a94a6);
    // the shroud, in folds
    const pts=[[.62,0],[.54,.5],[.42,1.1],[.33,1.7],[.36,2.12],[.22,2.36],[.09,2.44]].map(p=>new THREE.Vector2(...p)); const sh=new THREE.LatheGeometry(pts,14), a=sh.attributes.position; for(let i=0;i<a.count;i++){ const x=a.getX(i),y=a.getY(i),z=a.getZ(i),k=1+.13*Math.sin(Math.atan2(z,x)*7)*(1-y/2.8); a.setXYZ(i,x*k,y,z*k*.86); } sh.computeVertexNormals(); g.add(new THREE.Mesh(sh,cloth));
    // where a head would be: a bell, mouth down, and nothing under it
    const bell=new THREE.Mesh(new THREE.LatheGeometry([[.36,0],[.31,.05],[.25,.2],[.21,.42],[.14,.54],[.0,.58]].map(p=>new THREE.Vector2(...p)),12),bronze); bell.position.y=2.3; const mouth=new THREE.Mesh(new THREE.CircleGeometry(.33,12),glow(0x000000)); mouth.rotation.x=Math.PI/2; mouth.position.y=2.31; const crown=cyl(.05,.05,.12,6,bronze,0,2.93,0); const head=new THREE.Group(); head.add(bell,mouth,crown); g.add(head);
    const arm=(s,l)=>{ const p=new THREE.Group(); p.position.set(s*.33,2.02,0); p.add(cyl(.085,.06,l,6,cloth,0,-l/2,0),cyl(.035,.03,.5,5,skin,0,-l-.2,0)); for(let i=0;i<4;i++)p.add(cyl(.012,.007,.26,4,skin,(i-1.5)*.03,-l-.52,.01)); g.add(p); return p; }; const left=arm(-1,1.15), right=arm(1,.8); right.rotation.x=-1.05;
    const hand=new THREE.Group(); hand.position.set(0,-1.32,.02); hand.add(cyl(.02,.02,.2,5,M.wood,0,0,0)); const hb=new THREE.Mesh(new THREE.LatheGeometry([[.13,0],[.1,.06],[.075,.16],[0,.2]].map(p=>new THREE.Vector2(...p)),9),bronze); hb.position.y=-.3; hand.add(hb); right.add(hand);
    g.visible=false; scene.add(g); return {g,head,left,right,hand,x:0,z:0,yaw:0,mode:'off',path:null,pi:0,think:0,ring:0,swing:0,seenAt:-99,ph:0}; }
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
      if(!inside&&!borrowed&&!FX.on('veil')&&!FX.on('dead')&&!(S.mask==='bellmask'&&Move.speed<9)){ const clear=d<34&&P.npcPathClear(m.x,m.z,px,pz,.05); if(clear&&(d<16||n>.3||Sense.here()>.45)){ if(m.mode!=='hunt'){ m.mode='hunt'; m.ring=0; L.nerve(-6); say('The handbell stops. Then it starts again, faster.',3600); } m.seenAt=t; m.tx=px; m.tz=pz; } else if(n>.55&&d<48){ m.mode=m.mode==='hunt'?'hunt':'drawn'; m.tx=px; m.tz=pz; m.think=Math.min(m.think,.2); } }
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
  function pose(m,t,dt,mv){ if(m.want!==undefined)m.yaw+=Math.atan2(Math.sin(m.want-m.yaw),Math.cos(m.want-m.yaw))*Math.min(1,dt*(m.mode==='hunt'?8:2.4)); m.ph+=dt*mv*1.5; m.swing=Math.max(0,m.swing-dt*2.1); const g=m.g; g.visible=dist(m.x,m.z)<150&&!P.interior(); g.position.set(m.x,Math.abs(Math.sin(m.ph))*.05,m.z); g.rotation.y=m.yaw; m.head.rotation.z=Math.sin(t*.8)*.08+Math.sin(m.swing*18)*m.swing*.22; m.head.rotation.x=m.mode==='hunt'?.3:.05; m.hand.rotation.x=Math.sin(m.swing*24)*m.swing*.9; m.left.rotation.x=m.mode==='hunt'?-1.5:Math.sin(m.ph)*.18; m.right.rotation.x=-1.05+Math.sin(m.swing*24)*m.swing*.25; }
  // What it takes when it reaches you.
  function take(m){ tolled=1; m.mode='off'; m.g.visible=false; S.tolls++; L.market.act('toll'); Sound.play('toll'); Sound.handbell({x:player.x,y:1.7,z:player.z+1},.8); L.nerve(-30); const what=[]; const best=Object.keys(S.sat).filter(id=>L.item(id).cat!=='tool').sort((a,b)=>L.market.value(b)-L.market.value(a))[0];
    const coin=Math.round(S.coin*.22); if(coin>20&&(!best||Math.random()<.5)){ S.coin-=coin; what.push(L.money(coin)); } else if(best){ const n=S.sat[best]; L.take(best,n); what.push((n>1?'every ':'the ')+L.item(best).name); } else { S.bloodCut=Math.min(70,(S.bloodCut||0)+5); what.push('a year you had been keeping for later'); }
    const dead=L.hurt(38,'toll'); FX.set('dark',2.6); HUD.flash(); L.note('The Toller took '+what[0]+'.'); if(dead)Trouble.death('of a bell nobody else heard'); else say('A cold hand, a very long way off, takes '+what[0]+'. One stroke. Then the street is empty.',7000); L.save(); }
  // Put something down for it.
  function offering(){ const r=Object.keys(S.sat).filter(id=>['relic','organ'].includes(L.item(id).cat)||id==='ring').sort((a,b)=>L.market.value(a)-L.market.value(b)); return r[0]; }
  function offers(){ const m=nearest(); if(!m||P.interior()||dist(m.x,m.z)>30)return []; const id=offering(); if(!id)return []; return [{x:player.x,z:player.z,r:2,bias:1,label:'put down the '+L.item(id).name+' and back away',button:'LEAVE IT',act:()=>{ L.take(id); if(L.market.value(id)<16&&Math.random()<.5){ say('It bends to look at what you left, for a long time. It is not enough.',3600); m.stun=3.5; return; } fed=true; m.mode='off'; m.g.visible=false; Sound.handbell({x:m.x,y:1.6,z:m.z},.4); say('It bends, and takes the '+L.item(id).name+' in both hands like something that was lent. The ringing goes away down the street.',5600); L.note('You paid the Toller with a '+L.item(id).name+'. It let the city alone for the night.'); }}]; }
  return {build,tick,away,offers,nearest,made,place,get,take,near:()=>{ const m=nearest(); return !!m&&dist(m.x,m.z)<34&&m.mode==='hunt'; },stun:s=>{ for(const m of made)if(m&&m.mode!=='off'){ m.stun=s; m.mode='walk'; m.path=null; } },ringBack:()=>{ fed=true; }};
})();
