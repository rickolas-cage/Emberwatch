// ---- something in your hand ---------------------------------------------------------------
// One swing for everything: whatever is in front of you, near enough, when it
// lands. Coming up behind a thing that has not noticed is worth two and a half.
const Arms=(()=>{
  const {M,mat,box,cyl}=Prop, g=new THREE.Group(); g.visible=false; scene.add(g); const held={}; const shades=[]; let dim=0, out=false, at=-9, landed=true, side=1;
  const steel=mat(0x9aa3ab,{metalness:.55,roughness:.4}), skin=mat(0x7a5a46);
  function model(id){ if(held[id])return held[id]; const h=new THREE.Group(); const add=(...p)=>p.forEach(q=>h.add(q));
    if(id==='fists')add(box(.11,.12,.13,skin,0,.02,0),box(.1,.32,.1,M.cloth,0,-.2,0));
    else { add(box(.1,.1,.12,skin,0,.02,0),box(.1,.3,.1,M.cloth,.02,-.17,.03));
      if(id==='cudgel')add(cyl(.045,.028,.72,7,M.wood,0,.34,0),cyl(.05,.05,.03,7,M.dark,0,.62,0));
      if(id==='cleaver')add(cyl(.022,.022,.22,6,M.wood,0,.1,0),box(.025,.34,.17,steel,0,.36,.04),box(.03,.05,.17,M.dark,0,.2,.04));
      if(id==='boathook')add(cyl(.024,.024,1.7,6,M.wood,0,.6,0),cyl(.0,.03,.22,5,steel,0,1.55,0),box(.03,.05,.16,steel,0,1.36,.08),box(.03,.12,.03,steel,0,1.32,.15));
      if(id==='halberd')add(cyl(.024,.026,1.8,6,M.wood,0,.62,0),box(.03,.36,.26,steel,0,1.4,.12),cyl(0,.035,.3,5,steel,0,1.68,0));
      if(id==='bellhammer')add(cyl(.03,.03,.95,7,M.dark,0,.42,0),cyl(.13,.13,.34,9,mat(0x8a6d38,{metalness:.65,roughness:.32}),0,.9,0)),h.children[h.children.length-1].rotation.x=Math.PI/2; }
    h.visible=false; h.traverse(o=>{ o.castShadow=false; o.renderOrder=2; if(o.isMesh){ o.material=o.material.clone(); shades.push([o.material,o.material.color.clone()]); } }); dim=0; g.add(h); return held[id]=h; }
  const id=()=>{ if(S.hand!=='fists'&&!L.has(S.hand))S.hand='fists'; return S.hand||'fists'; };
  function best(){ const own=Object.keys(L.ARMS).filter(a=>a==='fists'||L.has(a)).sort((a,b)=>L.ARMS[b].dmg-L.ARMS[a].dmg); return own[0]; }
  function draw(yes=!out){ out=yes; if(out&&id()==='fists')S.hand=best(); Sound.play(out?'pin':'page'); if(out)HUD.hint(null); }
  function next(){ const own=Object.keys(L.ARMS).filter(a=>a==='fists'||L.has(a)); S.hand=own[(own.indexOf(id())+1)%own.length]; }
  function swing(){ const A=L.ARMS[id()], t=P.now(); if(t-at<A.secs)return true; at=t; landed=false; side=-side; Sound.play('swing'); Sense.makeNoise(A.noise*.5); return true; }
  function land(){ landed=true; const A=L.ARMS[id()], [fx,fz]=facing(); const f=Foes.inFront(A.reach+.45,.5); let hit=false; const dmg=A.dmg*(.86+Math.random()*.34);
    if(f){ const sly=!f.mad&&!Foes.K(f).boss; Foes.hurt(f,dmg*(sly?2.5:1),fx,fz); hit=true; if(sly)HUD.pop('unseen'); }
    else if(!P.interior()){ const m=Watchmen.struck(player.x,player.z,fx,fz,A.reach+.5,dmg); if(m){ hit=true; } else { for(const v of E.villagers){ if(v.indoors||!v.g.visible)continue; const dx=v.g.position.x-player.x,dz=v.g.position.z-player.z,d=Math.hypot(dx,dz); if(d<A.reach+.3&&(dx*fx+dz*fz)/d>.6){ hit=true; assault(v); break; } } } }
    if(hit){ Sound.play('hit'); Sense.makeNoise(A.noise); } }
  let last=null; function assault(v){ if(last===v&&P.now()-(v.lifeHit||0)<6)return; last=v; v.lifeHit=P.now(); L.like(v.name,-45,'struck'); L.likeKin(v.name,-12); L.wanted(World.wardHere(),20); S.bounty+=26; L.taint(3); Sound.play('shout',{x:v.g.position.x,z:v.g.position.z}); v.pauseLeft=0; say(v.name+': “'+L.pick(['What did I DO?','WATCH! WATCH!','You hit me. You actually hit me.'],Math.random)+'”',3000); Watchmen.alert(player.x,player.z); }
  function tick(t){ const show=on()&&(out||t-at<.8)&&!Fishing.active()&&!UI.isOpen(); g.visible=show; if(!show)return; const A=L.ARMS[id()]; for(const k in held)held[k].visible=false; model(id()).visible=true; { const w=Under.active()?.2:P.interior()?.4:.8; if(w!==dim){ dim=w; for(const [m,c] of shades)m.color.copy(c).multiplyScalar(w); } }
    const k=Math.min(1,(t-at)/Math.min(.42,A.secs*.7)); if(!landed&&k>.42)land(); const s=k<1?Math.sin(k*Math.PI):0, w=k<.3?-k/.3*.5:0, bob=Math.sin(t*Math.min(11,3+Move.speed))*.012*Math.min(1,Move.speed/4);
    const p=E.camera.position, yaw=P.yaw(), pit=P.pitch(); g.position.set(p.x,p.y,p.z); g.rotation.order='YXZ'; g.rotation.set(pit,yaw,0); const h=model(id()); h.position.set(.36-s*.3*(side>0?1:.6),-.36+bob+s*.1,-.62-s*.24); h.rotation.set(-.35+w-s*1.35,-.2,.12+s*.75*side); }
  return {draw,swing,tick,next,best,id,out:()=>out,near:()=>out};
})();
Object.assign(HUD,{pop:(()=>{ const e=el('<div id="lifePop"></div>'); document.body.append(e); return (m,c='#f4e4a8')=>{ e.textContent=m; e.style.color=c; e.classList.remove('on'); void e.offsetWidth; e.classList.add('on'); }; })()});
// ---- things that want you dead, and things that want to get away ---------------------------
const Foes=(()=>{
  const {M,mat,box,cyl,glow}=Prop, list=[], KIND=L.under.FOES, K=f=>KIND[f.k]; const pool={}; let serial=0;
  const ROBE={drowned:0x27463f,sexton:0x3f3a30,glazed:0x26344f,founder:0x5a3320,cutthroat:0x2b2530,glove:0x5a5a60,runner:0x4a3a28,choir:0x8d8a96};
  // The same people the street is made of, a long time later.
  const TINT={drowned:[.09,.17,.145],sexton:[.15,.13,.105],glazed:[.1,.145,.25],founder:[.21,.11,.075],choir:[.24,.215,.3],cutthroat:[.4,.38,.42],glove:[.55,.55,.6]};
  function wash(g,[a,b,c]){ const seen=new Map(); g.traverse(o=>{ if(!o.isMesh||o.material.isMeshBasicMaterial)return; const fix=m=>{ let q=seen.get(m); if(!q){ q=m.clone(); if(q.color){ const l=(q.color.r+q.color.g+q.color.b)/3; q.color.setRGB((q.color.r*.45+l*.55)*a,(q.color.g*.45+l*.55)*b,(q.color.b*.45+l*.55)*c); } seen.set(m,q); } return q; }; o.material=Array.isArray(o.material)?o.material.map(fix):fix(o.material); }); }
  function rat(){ const g=new THREE.Group(), fur=mat(0x3a302b), b=new THREE.Mesh(new THREE.IcosahedronGeometry(.2,1),fur); b.scale.set(.8,.75,1.5); b.position.y=.19; const h=new THREE.Mesh(new THREE.ConeGeometry(.12,.28,6),fur); h.rotation.x=Math.PI/2; h.position.set(0,.2,.36); const tail=cyl(.012,.03,.5,5,mat(0x8a6a62),0,.16,-.5); tail.rotation.x=1.35; g.add(b,h,tail,box(.03,.03,.03,glow(0xff5a3a),-.06,.26,.4),box(.03,.03,.03,glow(0xff5a3a),.06,.26,.4)); for(const [x,z] of [[-.1,.14],[.1,.14],[-.1,-.14],[.1,-.14]])g.add(box(.04,.12,.05,fur,x,.06,z)); scene.add(g); return {g,parts:null}; }
  function body(k){ const free=(pool[k]||(pool[k]=[])).find(b=>!b.used); if(free){ free.used=true; return free; } let b;
    if(k==='gnawer')b=rat();
    else if(k==='underbell'){ const m=Toller.build(); m.g.scale.set(1.75,1.5,1.75); b={g:m.g,parts:null,toller:m}; }
    else { const f=Figures.make(k+'#'+(++serial),{robe:ROBE[k],species:[1,3,2][serial%3],elder:k==='sexton'}); b={g:f.g,parts:f.parts,f}; const arm=f.parts.rightArm;
      if(k==='drowned'){ for(let i=0;i<5;i++)f.g.add(box(.05,.3+i*.05,.03,mat(0x3f6a4a),(i-2)*.09,1.15-i*.05,.17)); }
      if(k==='sexton'){ const s=Prop.group(cyl(.022,.022,1.3,6,M.wood,0,-.2,0),box(.24,.32,.03,mat(0x7d858b,{metalness:.5,roughness:.4}),0,-.95,0)); s.position.set(0,-.5,.2); s.rotation.x=-1.2; arm.add(s); }
      if(k==='glazed'||k==='founder'){ const s=Prop.group(cyl(.022,.026,k==='glazed'?2.2:1.1,6,M.wood,0,0,0),k==='glazed'?box(.05,.4,.26,M.dark,0,1,.1):box(.26,.26,.36,mat(0x54401f,{metalness:.3,roughness:.6}),0,.55,0)); s.position.set(0,-.55,.18); arm.add(s); f.g.add(box(.06,.05,.02,glow(k==='glazed'?0x9fd8ff:0xff8a3a),-.05,1.61,.142),box(.045,.035,.02,glow(k==='glazed'?0x9fd8ff:0xff8a3a),.05,1.61,.142)); }
      if(k==='choir'){ f.g.add(box(.09,.13,.03,glow(0xcab8ff),0,1.52,.16)); }
      if(k==='cutthroat'||k==='glove'){ const s=box(.03,.3,.05,mat(0x9aa3ab,{metalness:.6,roughness:.35}),0,-.72,.14); arm.add(s); if(k==='cutthroat')f.g.add(box(.3,.13,.05,M.cloth,0,1.55,.13)); } }
    if(TINT[k])wash(b.g,TINT[k]); if(k==='drowned')b.g.add(box(.05,.04,.02,glow(0x9ff0c0),-.05,1.6,.142),box(.045,.035,.02,glow(0x9ff0c0),.05,1.6,.142));
    b.used=true; b.g.visible=false; pool[k].push(b); return b; }
  function spawn(o){ const b=body(o.k); const f={hp:KIND[o.k].hp*(o.tough||1),...o,b,yaw:o.yaw??Math.random()*6.28,mad:!!o.mad,ph:Math.random()*6,think:0,state:'idle',ease:0,home:[o.x,o.z]}; f.max=f.hp; b.g.rotation.set(0,f.yaw,0); b.g.scale.y=o.k==='underbell'?1.5:1; b.g.visible=true; list.push(f); return f; }
  function gone(f){ f.b.used=false; f.b.g.visible=false; f.b.g.rotation.x=0; const i=list.indexOf(f); if(i>=0)list.splice(i,1); }
  const clear=arena=>{ for(const f of list.slice())if(!arena||f.arena===arena)gone(f); };
  // Small wet pieces.
  const bits=[], red=mat(0x7c1d18), pale=mat(0x8a8f86); for(let i=0;i<26;i++){ const m=box(.07,.05,.06,red,0,-50,0); m.visible=false; scene.add(m); bits.push({m,v:[0,0,0],t:0}); } let bi=0;
  function spray(x,y,z,n,dry){ for(let i=0;i<n;i++){ const b=bits[bi++%bits.length]; b.m.material=dry?pale:red; b.m.position.set(x,y,z); b.v=[(Math.random()-.5)*4,1.6+Math.random()*2.6,(Math.random()-.5)*4]; b.t=.9; b.floor=y-1.15; b.m.visible=true; } }
  function inFront(reach,cone){ const [fx,fz]=facing(); let best=null, bd=reach; for(const f of list){ if(f.hp<=0||f.arena==='under'!==Under.active())continue; const dx=f.x-player.x,dz=f.z-player.z,d=Math.hypot(dx,dz)-(f.k==='underbell'?.8:0); if(d<bd&&(d<.7||(dx*fx+dz*fz)/Math.hypot(dx,dz)>cone)){ bd=d; best=f; } } return best; }
  function hurt(f,n,fx=0,fz=0){ if(f.hp<=0)return; f.hp-=n; f.mad=true; f.flash=.16; { const t=P.now(), shaken=!K(f).boss&&(t>(f.poise||0)||n>f.max*.45); if(shaken){ if(f.state==='wind')f.state='reel'; f.reel=.32; f.poise=t+1.5+f.max/40; } } spray(f.x,f.y+1.15,f.z,5,f.k==='glazed'||f.k==='choir'); if(!K(f).boss){ const k=f.reel>0?.4:.12; push(f,fx*k,fz*k); } if(f.k==='runner'){ f.hp=Math.max(1,f.hp); caught(f); return; } if(f.hp<=0)down(f); }
  function push(f,dx,dz){ if(ok(f,f.x+dx,f.z))f.x+=dx; if(ok(f,f.x,f.z+dz))f.z+=dz; }
  const ok=(f,x,z)=>f.arena==='under'?Under.free(x,z,.32):!P.colliderBlocked(x,z,.3);
  function down(f){ f.hp=0; f.state='down'; f.at=P.now(); f.until=P.now()+(K(f).boss?6:85); S.counts.foes=(S.counts.foes||0)+1; S.counts['foe_'+f.k]=(S.counts['foe_'+f.k]||0)+1; Sound.play('thud',{x:f.x,y:f.y,z:f.z}); L.nerve(K(f).boss?60:4); L.story.did('foe',{k:f.k}); f.onDown&&f.onDown(f); Feats.soon(); }
  function caught(f){ if(f.state==='held')return; f.state='held'; f.b.g.rotation.x=0; f.onCatch&&f.onCatch(f); }
  // What is on them when they stop.
  function pockets(f){ f.done=true; const r=Math.random, got=[], deep=f.arena==='under'?S.under?.depth||1:1+L.rank()*.6; const c=f.k==='gnawer'?0:Math.round((3+r()*11)*(1+deep*.28)); if(c){ L.earn(c,'dead'); got.push(L.money(c)); }
    const has=K(f).has, give=id=>{ if(L.give(id,1))got.push(L.item(id).name); }; if(has==='relic'&&r()<.6)give(L.weighted(Object.keys(L.RELICS),r,i=>L.RELICS[i].odds)); if(has==='halberd'&&r()<.14)give('halberd'); if(has==='bellshard')give('bellshard'); if(f.k==='cutthroat'&&r()<.2)give(L.pick(['cleaver','cudgel','ring','ragmask'],r)); if(f.k==='glove'&&r()<.3)give('amber'); if(r()<.2)give(L.pick(['bandage','cider','picks','lampoil'],r)); say(got.length?L.cap(L.listing(got))+'.':'Nothing but them.',2800); Sound.play('drawer'); }
  function cut(f){ f.cut=true; const id='o_'+L.weighted(Object.keys(L.ORGANS),Math.random,o=>L.ORGANS[o].odds*(o==='second'?.4:1)); L.taint(3); L.nerve(-6); if(L.give(id,1))say('You take '+(id==='o_teeth'?'the teeth':'what the Assay would call a '+L.item(id).name)+'. It is still warm, which is worth money.',3600); else say('You have nowhere left to put it.',2200); Sound.play('dig'); if(!P.interior()){ const s=Sense.witnesses(18); if(s.length){ L.wanted(World.wardHere(),16); S.bounty+=20; L.like(s[0].name,-30,'cut'); say(s[0].name+' saw what you did, and what you did it to.',3400); } } }
  function offers(){ const out=[]; for(const f of list){ if(f.state!=='down'||!K(f).body||Task.busy()||dist(f.x,f.z)>2.6)continue; if(!f.done)out.push({x:f.x,z:f.z,r:2.6,bias:.6,label:'go through their pockets',button:'SEARCH',act:()=>pockets(f)}); if(!f.cut&&(f.k!=='glove'))out.push({x:f.x,z:f.z,r:2.6,bias:.3,label:'take something for the Assay',button:'CUT',act:()=>Task.start({label:'Taking it out',secs:L.has('cleaver')?1.6:4,noise:.3,sound:'dig',stay:2.2,done:()=>cut(f)})}); } return out; }
  function strike(f){ const Q=K(f); Sound.play('hit',{x:f.x,y:f.y+1,z:f.z}); HUD.flash('#8a1f16'); L.nerve(-4); const a=Math.atan2(player.x-f.x,player.z-f.z), kx=player.x+Math.sin(a)*.35,kz=player.z+Math.cos(a)*.35; if(ok(f,kx,kz)){ player.x=kx; player.z=kz; } if(L.hurt(Math.round(Q.dmg*(.85+Math.random()*.3)),f.k))Trouble.death(f.arena==='under'?'a long way under the city':f.k==='glove'?'of being behind with your payments':'for what was in your purse'); }
  function tick(t,dt){
    for(const b of bits)if(b.t>0){ b.t-=dt; b.v[1]-=9*dt; const p=b.m.position; p.x+=b.v[0]*dt; p.z+=b.v[2]*dt; p.y=Math.max(b.floor,p.y+b.v[1]*dt); if(b.t<=0)b.m.visible=false; }
    const open=UI.isOpen(); for(const f of list.slice()){ const Q=K(f), g=f.b.g, d=dist(f.x,f.z); f.y=f.arena==='under'?P.cellPocket.y+.02:P.surfaceAt(f.x,f.z);
      if(f.state==='down'){ const k=Math.min(1,(t-f.at)*2.6); if(f.b.toller)g.scale.y=1.5*(1-k*.86); else g.rotation.x=-1.5*k; g.position.set(f.x,f.y+(f.b.toller?0:.12*k),f.z); if(t>f.until||d>90)gone(f); continue; }
      if(f.state==='held'){ g.position.set(f.x,f.y,f.z); g.rotation.y=Math.atan2(player.x-f.x,player.z-f.z); continue; }
      if(f.arena==='street'&&d>130){ f.onLost&&f.onLost(f); gone(f); continue; }
      const fast=FX.on('tar')?.5:1; f.think-=dt; f.flash=Math.max(0,(f.flash||0)-dt);
      const sees=d<Q.see*(f.arena==='under'?(Under.dark()?1.25:1)*(crouch.on?.55:1):1)&&clearTo(f), hears=Sense.noise()>.42&&d<Q.see*1.3;
      let mv=0;
      if(Q.flees){ mv=flee(f,t,dt,d); }
      else if(f.talk){ f.want=Math.atan2(player.x-f.x,player.z-f.z); if(d>16)f.talk=false; }
      else if(!open){
        if(!f.mad&&(sees||hears)&&!FX.on('veil')){ f.mad=true; f.seen=t; if(!Q.sings)Sound.play(f.k==='gnawer'?'squeak':'growl',{x:f.x,y:f.y+1,z:f.z}); if(!Arms.out())Arms.draw(true); if(!S.flags.toldarms){ S.flags.toldarms=1; HUD.hint('Left click swings. Step back while they wind up. V puts your hands away, and then left click throws an ember instead.'); setTimeout(()=>HUD.hint(null),8000); } }
        if(sees)f.seen=t; if(f.mad&&t-(f.seen||0)>9&&!Q.boss)f.mad=false;
        if(f.reel>0)f.reel-=dt;
        else if(Q.sings){ if(sees){ L.nerve(-dt*4.2); f.want=Math.atan2(player.x-f.x,player.z-f.z); if(Math.floor(t*.8)!==Math.floor((t-dt)*.8))Sound.play('sing',{x:f.x,y:f.y+1.5,z:f.z}); if(S.nerve<=0&&Math.random()<dt*.8&&L.hurt(5,'song'))Trouble.death('of a hymn'); } }
        else if(f.state==='wind'){ f.want=Math.atan2(player.x-f.x,player.z-f.z); if(d>1.1&&d<Q.reach+3)mv=chase(f,dt,Q.speed*fast*.62,player.x,player.z); if(t>f.hit){ f.state='idle'; f.rest=t+(Q.boss?.7:.55); if(d<Q.reach+.35)strike(f); if(Q.boss){ Sound.handbell({x:f.x,y:f.y+2,z:f.z},.9); Sense.makeNoise(1); } } }
        else if(f.mad){ if(d<Q.reach&&t>(f.rest||0)&&clearTo(f)){ f.state='wind'; f.hit=t+Q.wind; } else if(d>Q.reach*.8)mv=chase(f,dt,Q.speed*fast,player.x,player.z); }
        else if(!Q.boss&&f.think<=0){ f.think=2+Math.random()*4; f.roam=Math.random()<.5?[f.home[0]+(Math.random()-.5)*7,f.home[1]+(Math.random()-.5)*7]:null; }
        else if(f.roam)mv=step(f,f.roam[0],f.roam[1],dt,Q.speed*.35);
        if(Q.boss&&f.mad&&t>(f.call||t+5)&&list.filter(q=>q.hp>0).length<6){ f.call=t+15; const a=Math.random()*6.28; for(const s of [0,2.1]){ const x=f.x+Math.cos(a+s)*3,z=f.z+Math.sin(a+s)*3; if(Under.free(x,z,.4))spawn({k:'drowned',x,z,arena:'under',mad:true}); } say('It rings, and something answers.',2400); } else if(Q.boss&&f.mad&&!f.call)f.call=t+9; }
      if(f.want!==undefined)f.yaw+=Math.atan2(Math.sin(f.want-f.yaw),Math.cos(f.want-f.yaw))*Math.min(1,dt*(Q.flees?10:6)); f.ease+=((mv>0?1:0)-f.ease)*Math.min(1,dt*8); f.ph+=dt*mv*(f.k==='gnawer'?6:2.1); g.position.set(f.x,f.y+Math.abs(Math.sin(f.ph))*.03*f.ease,f.z); g.rotation.set(f.flash>0?-.22:0,f.yaw,0);
      if(f.b.f){ Figures.stride(f.b.f,f.ph,f.ease*(mv>5?1.25:.85)); const p=f.b.parts; if(f.state==='wind'){ const k=1-Math.max(0,f.hit-t)/Q.wind; p.rightArm.rotation.x=-2.5*Math.min(1,k*1.4)+(k>.86?2.4*(k-.86)/.14:0); } else if(f.k==='drowned'&&f.mad){ p.leftArm.rotation.x=p.rightArm.rotation.x=-1.25+Math.sin(t*2+f.ph)*.12; } else if(f.talk){ p.rightArm.rotation.x=-.9; } }
      if(f.b.toller){ f.b.toller.head.rotation.z=Math.sin(t*1.3)*.1; f.b.toller.right.rotation.x=f.state==='wind'?-2.4:-1.05; f.b.toller.left.rotation.x=f.mad?-1.2:0; } } }
  const clearTo=f=>f.arena==='under'?Under.sight(f.x,f.z,player.x,player.z):P.npcPathClear(f.x,f.z,player.x,player.z,.05);
  function step(f,x,z,dt,v){ const dx=x-f.x,dz=z-f.z,q=Math.hypot(dx,dz); if(q<.15)return 0; f.want=Math.atan2(dx,dz); const s=Math.min(q,v*dt), nx=f.x+dx/q*s, nz=f.z+dz/q*s; let moved=0; if(ok(f,nx,f.z)){ f.x=nx; moved=1; } if(ok(f,f.x,nz)){ f.z=nz; moved=1; } if(!moved&&f.arena==='street'){ f.x=nx; f.z=nz; } return v; }
  function chase(f,dt,v,x,z){ for(const o of list)if(o!==f&&o.hp>0&&o.arena===f.arena){ const dx=f.x-o.x,dz=f.z-o.z,q=Math.hypot(dx,dz); if(q<.8&&q>.01)push(f,dx/q*dt*1.6,dz/q*dt*1.6); }
    if(f.arena==='under'){ if(clearTo(f))return step(f,x,z,dt,v); const n=Under.toward(f.x,f.z); return n?step(f,n[0],n[1],dt,v):0; }
    if(P.npcPathClear(f.x,f.z,x,z,.3)){ f.path=null; return step(f,x,z,dt,v); } if(f.think<=0){ f.think=1.1; const p=E.findPath(f.x,f.z,x,z,4200); f.path=p&&p.length?p:null; f.pi=0; } return along(f,dt,v); }
  function along(f,dt,v){ const p=f.path&&f.path[f.pi]; if(!p)return 0; if(Math.hypot(p[0]-f.x,p[1]-f.z)<.7){ f.pi++; if(f.pi>=f.path.length)f.path=null; } return step(f,p[0],p[1],dt,v); }
  // Somebody with a start on you.
  function flee(f,t,dt,d){ if(!f.mad){ if(d<Kd(f)&&(clearTo(f)||d<5)){ f.mad=true; f.think=0; say(f.cry||'They see you, and they are off.',2200); } else { if(!f.path&&f.think<=0){ f.think=3; const a=Math.random()*6.28,[x,z]=P.navPlace(f.home[0]+Math.cos(a)*16,f.home[1]+Math.sin(a)*16); f.path=E.findPath(f.x,f.z,x,z,2600); f.pi=0; } return along(f,dt,1.7); } }
    if(d<1.55){ caught(f); return 0; } if(d>75){ f.onLost&&f.onLost(f); gone(f); return 0; }
    if(!f.path||f.think<=0&&d<14){ f.think=1.6; let best=null,bs=-1; const a0=Math.atan2(f.z-player.z,f.x-player.x); for(let i=0;i<7;i++){ const a=a0+(i-3)*.42+(Math.random()-.5)*.3, r=26+Math.random()*24, x=f.x+Math.cos(a)*r,z=f.z+Math.sin(a)*r; if(x*x+z*z>372*372)continue; const s=Math.hypot(x-player.x,z-player.z)+(E.onRoad(x,z,0)?14:0); if(s>bs){ bs=s; best=[x,z]; } } if(best){ const [x,z]=P.navPlace(...best); const p=E.findPath(f.x,f.z,x,z,3600); if(p&&p.length){ f.path=p; f.pi=0; } } }
    return along(f,dt,(f.pace||11)*(t-(f.t0||(f.t0=t))>16?.78:1)); }
  const Kd=f=>crouch.on?6:K(f).see*(S.mask?.8:1);
  return {list,spawn,gone,clear,hurt,inFront,offers,tick,K,caught,spray,hunting:()=>list.some(f=>f.mad&&f.hp>0&&(K(f).flees||dist(f.x,f.z)<16)&&f.state!=='held')};
})();
// Watched for every second or so, and said once each.
const Feats=(()=>{ let next=0; const tick=t=>{ if(t<next)return; next=t+1.6; const got=L.marks.check(); if(!got.length)return; const m=got[got.length-1]; HUD.title(m.name,(m.pay?L.money(m.pay)+'. ':'')+(m.perk||''),3600); Sound.play('rune'); }; return {tick,soon:()=>{ next=0; }}; })();
