// ---- something in your hand ---------------------------------------------------------------
// Left button: a swing, three to a chain; held, a heavy one. Right button: hold it up
// between you and them, and if that is done late enough it is they who are sorry.
// Space, moving: a step out of the way. K: a boot for whatever is near, a knife or a
// bottle for whatever is not. 1 to 6: something else in your hand.
const Arms=(()=>{
  const {M,mat,box,cyl,glow}=Prop, F=L.fight, C=E.camera, H=P.hooks.looks.hands, g=new THREE.Group(); g.visible=false; H.body.add(g);
  const held={}, brass=mat(0xb8843c,{metalness:.65,roughness:.32}), cord=glow(0xb49cff,.75); let dim=0, out=false, lower=1; const shades=[];
  // How long each is, where its edge begins, and where a second hand goes.
  const SHAPE={fists:[.14,-.05],cudgel:[.74,.3],cleaver:[.56,.2],boathook:[1.66,1.15,.42],halberd:[1.7,1.05,.45],bellhammer:[1.05,.62,.34],handbow:[.5,.3,.3],plumb:[.2,0]};
  // The things themselves are made with the hands (app/look/77-hands-held.js). The crossbow's string and bolt are moved from here.
  function model(id){ if(held[id])return held[id]; const h=new THREE.Group(); h.add(H.held(id)); if(id==='handbow'){ h.str=[0,1].map(()=>{ const s=H.held('string'+h.children.length); h.add(s); return s; }); h.bolt=H.held('bolt'); h.add(h.bolt); } h.visible=false; g.add(h); return held[id]=h; }
  // The plumb itself. Out of the hand it belongs to the room, not to you.
  let bob=null, line=null; const bobAt=new THREE.Vector3(), bobV=new THREE.Vector3(), hand=new THREE.Vector3(), A3=new THREE.Vector3(), B3=new THREE.Vector3(); let fly=null, hung=false;
  function thread(){ if(bob)return; bob=Prop.group(cyl(.055,.0,.15,8,brass,0,-.05,0),cyl(.03,.055,.05,8,brass,0,.05,0),cyl(.058,.058,.012,10,glow(0xc7b2ff),0,.028,0),cyl(.012,.012,.05,5,M.dark,0,.1,0)); line=cyl(.0045,.0045,1,4,cord,0,0,0); line.material.fog=false; bob.traverse(q=>{ if(q.isMesh&&!q.material.isMeshBasicMaterial){ q.material=q.material.clone(); shades.push([q.material,q.material.color.clone()]); } }); dim=0; bob.visible=line.visible=false; scene.add(bob,line); }
  // ---- what you own
  const id=()=>{ if(S.hand!=='fists'&&!L.has(S.hand))S.hand='fists'; return S.hand||'fists'; };
  const mine=()=>Object.keys(L.ARMS).filter(a=>a==='fists'||L.has(a));
  // The first six of them, bare hands only if there is room.
  const slots=()=>{ const o=mine().filter(a=>a!=='fists'); return (o.length<6?[...o,'fists']:o.length>6?o.filter(a=>a!=='cudgel').slice(0,6):o); };
  function best(){ return mine().filter(a=>a!=='handbow'||L.has('bolt')).sort((a,b)=>L.ARMS[b].dmg/L.ARMS[b].secs-L.ARMS[a].dmg/L.ARMS[a].secs)[0]; }
  const ICON={fists:'M5 13h9v-6h-9zM7 7v-2M9 7v-3M11 7v-3M13 7v-2M6 13v4',cudgel:'M5 18l9-10 3-4 2 2-3 4-10 9z',cleaver:'M5 19l5-7M9 11l5-7 5 4-5 7z',boathook:'M4 20l13-15M17 5l3-2M17 5c3 1 4 3 2 5',halberd:'M5 21l10-14M15 7l3-5M12 6l6-1 1 7-4-1z',bellhammer:'M6 20l7-10M9 7l7 5 3-4-7-5z',handbow:'M12 3v17M4 9c5-5 11-5 16 0M4 9l8 5 8-5',plumb:'M12 3v9M9 12h6l-1 4-2 5-2-5z'};
  function strip(){ const now=id(); Feel.strip(slots().map((a,i)=>'<div class="'+(a===now?'on':'')+'"><kbd>'+(i+1)+'</kbd><svg viewBox="0 0 24 24"><path d="'+ICON[a]+'"/></svg><span>'+L.esc(L.ARMS[a].name)+(a==='handbow'?' · '+L.count('bolt'):'')+'</span></div>').join('')+(L.has('throwknife')||L.has('emptybottle')?'<div class="more"><kbd>K</kbd><span>'+(L.has('throwknife')?L.count('throwknife')+' to throw':'a bottle')+'</span></div>':'')); }
  function hold(a){ if(!L.ARMS[a]||a!=='fists'&&!L.has(a))return; if(a!==id()){ S.hand=a; lower=1; act=null; loaded(a); reel(); } if(a==='handbow'&&!S.combat.bow){ S.combat.bow=1; L.give('bolt',8,{force:true}); say('It came with eight bolts, wrapped in a page of somebody’s accounts.',3400); } strip(); }
  // From a saddle there is no hand to spare for it.
  function draw(yes=!out){ if(yes&&Mounts.riding()){ say('Both your hands are on the reins. Y gets you down.',2400); return; } if(yes&&!out)lower=1; out=yes; act=null; holdL=blocking=false; queued=null; if(out&&id()==='fists')S.hand=best(); Sound.play(out?'pin':'page'); if(out){ HUD.hint(null); hold(id()); } else reel(); }
  function next(){ const o=mine(); hold(o[(o.indexOf(id())+1)%o.length]); }
  const reel=()=>{ fly=null; hung=false; if(bob)bob.visible=line.visible=false; };
  // ---- where a hand goes. x, y, z from the eye, then which way the thing in it points
  // (round, and up), then how it is turned about its own length.
  const PI=Math.PI, REST=[.36,-.4,-.62,-.16,1.18,2.9];
  const WAY={ l:[[.46,-.2,-.52,1.02,.86,4.6],[.14,-.24,-.78,.1,.4,4.7],[-.36,-.36,-.56,-1.5,-.12,4.7]], r:[[-.2,-.2,-.56,-1.05,.84,1.5],[.12,-.24,-.8,-.05,.38,1.57],[.56,-.34,-.5,1.45,-.08,1.6]], o:[[.32,-.08,-.54,.16,1.86,PI],[.2,-.08,-.74,0,.55,PI],[.12,-.44,-.7,-.08,-.72,PI]], t:[[.36,-.27,-.4,.06,.16,1.6],[.2,-.2,-.86,0,.05,1.6],[.18,-.2,-1.04,0,.04,1.6]], u:[[.34,-.36,-.46,.25,-.3,0],[.16,-.3,-.76,.05,.35,0],[.02,-.02,-.66,-.25,1.35,0]] };
  const GUARD={fists:[.13,-.15,-.46,-.4,1.15,2.6],handbow:[.02,-.22,-.52,-1.1,.5,1.2],plumb:[.14,-.12,-.5,-.6,1,2.6]}, HOLD=[.3,-.27,-.56,-1.22,.44,1.4];
  const LEVEL={fists:[.225,-.215,-.52,-.35,1.0,2.6],handbow:[.2,-.25,-.5,-.02,.02,0],plumb:[.27,-.10,-.62,-.3,.9,2.9]}, WIND={handbow:[.18,-.4,-.44,-.5,.62,.5]};
  const now=[...REST], from=[...REST]; const mix=(a,b,k,o=now)=>{ for(let i=0;i<6;i++)o[i]=a[i]+(b[i]-a[i])*k; return o; }, eased=k=>k<0?0:k>1?1:k*k*(3-2*k), quick=k=>k<0?0:k>1?1:1-(1-k)*(1-k);
  const xa=new THREE.Vector3(), ya=new THREE.Vector3(), za=new THREE.Vector3(), basis=new THREE.Matrix4(), turnQ=new THREE.Quaternion(), UP=new THREE.Vector3(0,1,0);
  function lay(h,p){ const [x,y,z,a,e,r]=p, ce=Math.cos(e); ya.set(Math.sin(a)*ce,Math.sin(e),-Math.cos(a)*ce); xa.set(Math.cos(a),0,Math.sin(a)); za.crossVectors(xa,ya); basis.makeBasis(xa,ya,za); h.quaternion.setFromRotationMatrix(basis).multiply(turnQ.setFromAxisAngle(UP,r)); h.position.set(x,y,z); }
  // ---- what you are in the middle of
  let act=null, chain=0, chainT=0, queued=null, presses=0, holdL=false, holdR=false, blocking=false, blockAt=-9, guardTo=0, clean=true, wind=F.WIND, tired=0, jolt=0, reeling=0, dodge=null, safe=0, slipT=-9, wasSlip=0, push=[0,0], kickT=9, load=1, cranks=0, lastX=0, lastZ=0, vel=[0,0], burn=0, burnT=0, tint=[1,.9,.68];
  const spent=()=>wind<6, use=n=>{ wind=Math.max(0,wind-n); tired=.38; }, busy=()=>Fishing.active()||UI.isOpen()||!!E.overlayOpen();
  const loaded=a=>{ load=a==='handbow'&&!L.has('bolt')?0:Math.min(load,a==='handbow'?.4:1); cranks=0; };
  const free=()=>!act&&!dodge&&reeling<=0&&!blocking;
  // A press is never thrown away: it goes now, or as soon as the last thing is done.
  function want(k){ queued={k,t:P.now()}; serve(); return true; }
  function serve(){ if(!queued)return; const k=queued.k, t=P.now(); if(k==='hit'&&free()||k==='kick'&&!dodge&&reeling<=0&&(!act||act.done)||k==='step'&&!dodge&&t-slipT>.42){ queued=null; k==='hit'?hit():k==='kick'?foot():step(); } else if(t-queued.t>(act||dodge?1:reeling>0?.35:.15))queued=null; }
  function hit(){ const a=id(), A=L.ARMS[a]; if(A.shoots)return loose(a); const s=spent(), i=chainT>0?chain%3:0, b=F.light(a,i,s); mix(now,now,0,from); chain=i+1; chainT=b.secs+.5; act={k:'light',t:0,T:b.secs,b,press:presses,way:WAY[b.way],w:b.way,at:.34,wide:A.wide,id:a}; use(A.tire*(b.last?1.25:1)); tint=A.falls?[.72,.6,1]:A.sort==='blunt'?[1,.86,.6]:[.86,.93,1]; }
  // Let go of it.
  function release(){ if(!act||act.k!=='charge')return; const c=act.c, a=act.id, A=L.ARMS[a]; if(act.held<.17){ act={...act.light,t:act.light.T*.2}; return; } const b=F.heavy(a,c,spent()); mix(now,now,0,from); act={k:'heavy',t:0,T:b.secs,b,way:WAY[b.way],w:b.way,at:.2,c,wide:A.wide*1.15,id:a}; use(A.tire*(1.2+c*.7)); chain=0; }
  function loose(a){ if(load<1){ Feel.hear('click'); if(load<=0&&!L.has('bolt'))say('You have nothing to put in it. Ironmongers sell bolts.',2200); return; } if(!L.take('bolt')){ load=0; Feel.hear('click'); return; }
    load=L.has('bolt')?.001:0; cranks=0; act={k:'shot',t:0,T:.3,id:a}; mix(now,now,0,from); Feel.hear('twang'); Feel.kick(.05,0,(Math.random()-.5)*.03,.05); Sense.makeNoise(L.ARMS[a].noise); throwIt('bolt',50,3.2,L.ARMS[a].dmg,.2); strip(); }
  function throwIt(k,v,g_,dmg,up=0){ C.getWorldDirection(A3); const [fx,fz]=facing(); Shots.send({who:'me',k,x:player.x+fx*.35-fz*.14,y:C.position.y-.12,z:player.z+fz*.35+fx*.14,vx:A3.x*v,vy:A3.y*v+up,vz:A3.z*v,g:g_,dmg}); }
  // ---- a boot, or something to throw
  // A knife is yours until it has left your hand, whatever happens to you on the way.
  function foot(){ const near=Foes.reached(2.05,.75)[0], k=L.has('throwknife')?'throwknife':L.has('emptybottle')?'emptybottle':null; if(!near&&k&&!bodyAhead(1.7)){ mix(now,now,0,from); act={k:'throw',t:0,T:.34,what:k,at:.3,id:id()}; use(F.COST.throw_); Feel.hear('poke'); return; } mix(now,now,0,from); act={k:'kick',t:0,T:.46,at:.3,id:id(),weak:spent()}; use(F.COST.kick); Feel.hear('heave',null,.6); }
  const bodyAhead=r=>{ if(P.interior())return null; const [fx,fz]=facing(); for(const m of Watchmen.men)if(m&&m.mode!=='off'&&!(m.down>0)){ const dx=m.x-player.x,dz=m.z-player.z,d=Math.hypot(dx,dz); if(d<r&&(dx*fx+dz*fz)/d>.6)return m; } for(const v of E.villagers){ if(v.indoors||!v.g.visible)continue; const dx=v.g.position.x-player.x,dz=v.g.position.z-player.z,d=Math.hypot(dx,dz); if(d<r&&(dx*fx+dz*fz)/d>.6)return v; } return null; };
  // ---- out of the way
  const DIR=()=>{ const K=P.keys, f=(K.KeyW||K.ArrowUp?1:0)-(K.KeyS||K.ArrowDown?1:0), r=(K.KeyD?1:0)-(K.KeyA?1:0); return f||r?[f,r]:null; };
  function step(){ const d=DIR(); if(!d)return; const y=P.yaw(), q=Math.hypot(...d), x=(-Math.sin(y)*d[0]+Math.cos(y)*d[1])/q, z=(-Math.cos(y)*d[0]-Math.sin(y)*d[1])/q, weak=wind<9; if(act&&!act.done)act=null; blocking=false; use(F.COST.dodge); slipT=P.now(); wasSlip=0; dodge={t:0,T:weak?.22:.27,x,z,v:weak?4.5:8.6}; safe=weak?0:.25; mix(now,now,0,from); Feel.hear('slip'); Feel.kick(-.01,0,-d[1]*.075,0); Sense.makeNoise(.3); }
  const stands=(x,z)=>{ const A=Arenas.at(); return A.street?!P.colliderBlocked(x,z,.32)&&(P.interior()||Math.abs(P.surfaceAt(x,z)-player.y)<1.1):A.free(x,z,.32); };
  const move=(dx,dz)=>{ if(stands(player.x+dx,player.z))player.x+=dx; if(stands(player.x,player.z+dz))player.z+=dz; };
  // ---- something coming the other way. tx, tz point at whoever it is from.
  // Hands back what became of it: hit, blocked, parried or slipped. pay: who is told what it cost, if not the usual.
  function receive(f,m,dmg,tx,tz,pay=wound){ const t=Feel.now, [fx,fz]=facing(), front=tx*fx+tz*fz; const at={x:player.x+tx*.7,y:C.position.y-.25,z:player.z+tz*.7};
    if(safe>0){ if(!wasSlip){ wasSlip=1; wind=Math.min(F.WIND,wind+12); Feel.hear('whoosh',at,.8); S.counts.slips=(S.counts.slips||0)+1; } return 'slipped'; }
    if((blocking||t<guardTo)&&front>.15&&reeling<=0&&out){
      if(m.tell!=='r'&&t-blockAt<=(clean?F.PARRY:F.STALE)){ wind=Math.min(F.WIND,wind-F.COST.parry); jolt=1; clean=true; blockAt=-9; S.counts.parries=(S.counts.parries||0)+1; Feel.stop(.085); Feel.kick(-.035,.02,.04,.05); Feel.hear('parry',at); Feel.burst('spark',at.x,at.y,at.z,16,{dx:tx*.6,dz:tz*.6,up:.6}); Feel.glint(at.x,at.y,at.z,0xffffff,1.1,.2); Sense.makeNoise(.7); if(f&&f.hp>0&&m.tell==='a')told('open','That turned it. While they stand there open, whatever you do to them is worth nearly three.'); return 'parried'; }
      const q=F.held(id(),dmg,m.tell); use(q.wind); jolt=1; Feel.stop(.03); Feel.kick(-.03,(Math.random()-.5)*.03,0,.05); Feel.shake(.32); Feel.burst(id()==='fists'?'dust':'spark',at.x,at.y,at.z,id()==='fists'?3:9,{dx:tx*.4,dz:tz*.4,up:.5}); Feel.hear('block',at); shoved(-tx,-tz,(m.shove||0)*.45+1.2); Sense.makeNoise(.6);
      if(wind<=0){ reeling=.62; blocking=false; guardTo=0; q.blood=Math.max(q.blood,dmg*.6); Feel.hear('broken'); Feel.kick(-.05,.03,.06,.05); say('Your arms give before you do.',1400); }
      if(m.tell==='r')told('red','Red goes straight through a block. Step out of it: Space, while you are moving.');
      pay(f,q.blood,tx,tz,m); return 'blocked'; }
    if(act&&act.k==='charge'&&dmg>7){ act=null; reeling=.2; } else if(dmg>=20&&!(act&&act.done)){ act=null; reeling=.28; }
    Feel.stop(dmg>18?.07:.045); Feel.kick(-.02-dmg*.0012,-(tx*fz-tz*fx)*.05,(tx*fz-tz*fx)*.07,.05); Feel.shake(.3+dmg/50); Feel.hear(f&&Foes.K(f).sheds==='stone'||dmg>22?'big':'blunt',at); Feel.hear('grunt',null,.8); Feel.side(player.x+tx*3,player.z+tz*3); shoved(-tx,-tz,(m.shove||0)+2.2); if(m.holds){ Move.slow=.08; reeling=Math.max(reeling,.35); } if(m.burns)burn=Math.max(burn,m.burns); pay(f,dmg,tx,tz,m); return 'hit'; }
  function shoved(x,z,v){ push[0]+=x*v; push[1]+=z*v; }
  function wound(f,n,tx,tz){ n=Math.round(n); if(n<=0)return; Foes.fight.lost+=n; Feel.struck(n); L.nerve(-Math.min(6,1+n*.2)); if(L.hurt(n,f?f.k:'fight'))Trouble.death(Foes.epitaph(f)); }
  // ---- landing one of yours
  const told=(k,m)=>{ if(!S||S.combat.told[k])return; S.combat.told[k]=1; HUD.hint(m); setTimeout(()=>HUD.hint(null),6500); };
  const HIGH={o:1.62,l:1.25,r:1.25,t:1.2,u:1.4};
  function deal(f,dmg,fx,fz,o){ const Q=Foes.K(f), open=f.state==='stun', sly=!f.mad&&!Q.boss&&!Q.flees; const n=dmg*(open?F.OPEN:sly?F.SLY:1)*(o.high?1.6:1), y=(f.y||0)+(Q.small?.4:o.y||HIGH[o.way]||1.2);
    const r=Foes.hurt(f,n,fx,fz,{...o,open,sly,mine:true,y})||{}, big=o.heavy||open||sly; if(r.turned){ jolt=.7; if(act)act.clang=true; return r; }
    Feel.stop(r.dead?.09:open?.1:big?.075:.022+Math.min(.04,o.stag*.014)); Feel.shake(big?.34:.12+o.stag*.03); const s=o.way==='l'?1:o.way==='r'?-1:0; Feel.kick(o.way==='o'?-.028:o.way==='u'?.026:-.006,s*.024,s*.03,-.02); Feel.hear(o.sound||(o.heavy&&o.sort==='blunt'?'big':o.sort||'blunt'),{x:f.x,y,z:f.z},big?1.1:.9);
    if(big&&o.sort==='blunt')Feel.hear('crack',{x:f.x,y,z:f.z},.7); if(open||sly||o.high||o.heavy&&o.c>.6)Feel.number(f.x,y+.45,f.z,Math.round(r.n),open?'#ffd36b':sly?'#d9c8ff':'#ffe6c4',open||sly?1.35:1.05); if(sly)HUD.pop('unseen'); else if(open)HUD.pop('wide open','#ffd36b'); else if(o.high)HUD.pop('between the eyes','#cfd8de');
    if(r.dead&&(open||o.heavy||o.high||Q.boss)&&!Foes.fight.done){ Foes.fight.done=true; Feel.slow(Q.boss?.9:.42,.2); Feel.closer(); Feel.hear('last',null,Q.boss?1:.7); }
    return r; }
  function land(a){ const A=L.ARMS[a.id], b=a.b, [fx,fz]=facing(), n=()=>b.dmg*(.9+Math.random()*.2), o={sort:A.sort,stag:b.stag,way:a.w,heavy:!!b.heavy,breaks:b.breaks,c:a.c||0,bleed:A.bleed&&(b.last||b.heavy)?A.bleed:0};
    if(A.falls)return cast(a);
    const all=Foes.reached(A.reach+.45,a.wide); let any=false; all.slice(0,A.wide>.9?9:A.wide>.5?2:1).forEach((f,i)=>{ const dx=f.x-player.x,dz=f.z-player.z,d=Math.hypot(dx,dz)||1, side=a.w==='l'?.5:a.w==='r'?-.5:0; const r=deal(f,n()*(i?.7:1),dx/d*(1-Math.abs(side))-fz*-side*.6,dz/d*(1-Math.abs(side))+fx*-side*.6,o); any=true; if(A.hooks&&b.heavy&&!r.turned&&!r.dead)Foes.fling(f,-dx/d,-dz/d,Math.max(3,d*3.2),true); });
    if(A.rings&&b.heavy){ const x=player.x+fx*1.7,z=player.z+fz*1.7,y=Arenas.at().floor(x,z); Feel.ring(x,y,z,4.6,0xffcf7a,.5); Feel.burst('dust',x,y+.1,z,9,{speed:1.5,up:.4,floor:y}); Feel.hear('slam',{x,y,z}); Feel.hear('bell',{x,y,z}); Feel.shake(.8); any=true; for(const f of Foes.list)if(f.hp>0&&f.state!=='held'&&f.arena===Arenas.here()&&!all.includes(f)){ const dx=f.x-x,dz=f.z-z,d=Math.hypot(dx,dz)||1; if(d<4.6){ Foes.hurt(f,b.dmg*.35*(1-d/7),dx/d,dz/d,{sort:'blunt',stag:4*a.c+1,breaks:true,mine:true,wave:true}); Foes.fling(f,dx/d,dz/d,4.5); } } if(Arenas.here()==='street'){ Watchmen.knock(x,z,3); Toller.stun(3); } }
    if(!any&&!P.interior())any=strangers(fx,fz,A.reach,n(),false);
    if(!any){ const x=player.x+fx*1.25,z=player.z+fz*1.25; if(a.id!=='fists'&&!Arenas.at().free(x,z,.05)){ const y=C.position.y+Math.sin(P.pitch())*1.1-.1; Feel.hear('chink',{x,y,z}); Feel.burst('spark',player.x+fx,y,player.z+fz,5,{dx:-fx*.5,dz:-fz*.5}); Feel.kick(-.012,0,0,.03); Sense.makeNoise(A.noise); } return; }
    Sense.makeNoise(A.noise); }
  // Somebody who was only standing there.
  function strangers(fx,fz,reach,dmg,foot){ const m=Watchmen.struck(player.x,player.z,fx,fz,reach+.5,dmg); if(m){ if(foot)for(let i=0;i<5&&!P.colliderBlocked(m.x+fx*.25,m.z+fz*.25,.35);i++){ m.x+=fx*.25; m.z+=fz*.25; } Feel.hear('blunt',{x:m.x,z:m.z}); Feel.stop(.04); Feel.shake(.2); Feel.fighting(m,m.f.name,m.down>0?0:m.hp/44,m.x,2.35,m.z,'',3); return true; }
    for(const v of E.villagers){ if(v.indoors||!v.g.visible)continue; const dx=v.g.position.x-player.x,dz=v.g.position.z-player.z,d=Math.hypot(dx,dz); if(d<reach+.3&&(dx*fx+dz*fz)/d>.6){ Feel.hear('blunt',{x:v.g.position.x,z:v.g.position.z}); Feel.stop(.03); assault(v); return true; } } return false; }
  let last=null; function assault(v){ if(last===v&&P.now()-(v.lifeHit||0)<6)return; last=v; v.lifeHit=P.now(); L.like(v.name,-45,'struck'); L.likeKin(v.name,-12); L.wanted(World.wardHere(),20); S.bounty+=26; L.taint(3); Sound.play('shout',{x:v.g.position.x,z:v.g.position.z}); v.pauseLeft=0; say(v.name+': “'+L.pick(['What did I DO?','WATCH! WATCH!','You hit me. You actually hit me.'],Math.random)+'”',3000); Watchmen.alert(player.x,player.z); }
  // Something of yours in the air has got to somebody.
  function shot(f,s,dx,dz,high){ const bow=s.k==='bolt', knife=s.k==='throwknife'; if(s.sent){ S.counts.returned=(S.counts.returned||0)+1; HUD.pop('returned','#a9e0c4'); } return deal(f,s.dmg,dx,dz,{sort:bow||knife?'pierce':'blunt',stag:bow?1.8:knife?.9:1.6,way:'t',high:high&&(bow||knife),y:Math.max(.3,s.y-(f.y||0)),sound:bow||knife?'pierce':'blunt',missile:true}); }
  function bystander(s){ const h=Math.hypot(s.vx,s.vz)||1,dx=s.vx/h,dz=s.vz/h; if(s.y>2.3)return false; for(const m of Watchmen.men)if(m&&m.mode!=='off'&&!(m.down>0)&&Math.hypot(m.x-s.x,m.z-s.z)<.5)return !!Watchmen.struck(s.x-dx*.6,s.z-dz*.6,dx,dz,1.6,s.dmg); for(const v of E.villagers)if(!v.indoors&&v.g.visible&&Math.hypot(v.g.position.x-s.x,v.g.position.z-s.z)<.45){ assault(v); return true; } return false; }
  // ---- the plumb. It falls at them, and then it falls back.
  function cast(a){ C.getWorldDirection(A3); const b=a.b; let f=null; if(b.heavy){ f=Foes.reached(9.5,.42)[0]||null; if(f){ A3.set(f.x-hand.x,(f.y||0)+1.1-hand.y,f.z-hand.z).normalize(); } } fly={x:hand.x,y:hand.y,z:hand.z,dx:A3.x,dy:A3.y,dz:A3.z,d:0,back:false,hit:new Set(),b,f,c:a.c||0}; Feel.hear(b.heavy?'up':'poke',null,b.heavy?.5:1); Sense.makeNoise(L.ARMS.plumb.noise); }
  function flyOn(dt){ const q=fly, R=L.ARMS.plumb.reach+(q.f?2.5:0), v=q.back?30:27, n=Math.max(1,Math.ceil(v*dt/.3)); for(let i=0;i<n&&fly;i++){ const s=v*dt/n; if(q.back){ B3.set(hand.x-q.x,hand.y-q.y,hand.z-q.z); const d=B3.length(); if(d<.4){ fly=null; Feel.hear('take',null,.7); hung=false; return; } B3.multiplyScalar(1/d); q.dx=B3.x; q.dy=B3.y; q.dz=B3.z; } q.x+=q.dx*s; q.y+=q.dy*s; q.z+=q.dz*s; q.d+=s;
      const f=Foes.at(q.x,q.y,q.z,Arenas.here(),.3); if(f&&!q.hit.has(f)){ q.hit.add(f); const h=Math.hypot(q.dx,q.dz)||1; if(q.b.heavy&&q.c>.35&&Foes.lift(f)){ q.back=true; q.hit.clear(); q.hit.add(f); } else { const r=deal(f,q.b.dmg*(q.back?.5:1)*(.9+Math.random()*.2),q.dx/h,q.dz/h,{sort:'blunt',stag:q.b.stag,way:'t',heavy:!!q.b.heavy,breaks:q.b.breaks,c:q.c}); if(r.turned||q.b.heavy){ q.back=true; q.hit=new Set(Foes.list); } } }
      if(!q.back&&Arenas.here()==='street'&&!P.interior()&&bystander({x:q.x,y:q.y,z:q.z,vx:q.dx,vz:q.dz,dmg:q.b.dmg}))q.back=true;
      if(!q.back&&(q.d>R||!Arenas.at().free(q.x,q.z,.02)||q.y<Arenas.at().floor(q.x,q.z)+.05)){ if(q.d<=R){ Feel.hear('chink',q); Feel.burst('chime',q.x,q.y,q.z,4); } q.back=true; q.hit.clear(); } if(q.d>60)fly=null; } }
  function plumbing(t,dt){ thread(); bob.visible=line.visible=true; H.world(hand.set(now[0],now[1]+.05,now[2]));
    if(fly){ flyOn(dt); if(fly)bobAt.set(fly.x,fly.y,fly.z); }
    if(!fly){ // At rest it points at whatever is nearest and means it.
      let best=null,bd=24; const here=Arenas.here(); for(const f of Foes.list)if(f.hp>0&&f.arena===here&&!f.talk&&f.state!=='held'){ const d=dist(f.x,f.z); if(d<bd){ bd=d; best=f; } } const w=best?.92:.0, len=.3; B3.set(0,-1,0); if(best){ A3.set(best.x-hand.x,(best.y||0)+1-hand.y,best.z-hand.z).normalize(); B3.multiplyScalar(1-w).addScaledVector(A3,w).normalize(); } B3.multiplyScalar(len).add(hand); if(!hung){ hung=true; bobAt.copy(hand).y-=len; bobV.set(0,0,0); }
      bobV.addScaledVector(A3.copy(B3).sub(bobAt),Math.min(.05,dt)*(best?150:90)).multiplyScalar(Math.max(0,1-dt*7)); bobAt.addScaledVector(bobV,Math.min(.05,dt)); A3.copy(bobAt).sub(hand); if(A3.length()>len*1.25)bobAt.copy(hand).addScaledVector(A3.normalize(),len*1.25); if(best)bobAt.y+=Math.sin(t*31)*.0016*(1-bd/24); }
    bob.position.copy(bobAt); A3.copy(hand).sub(bobAt); const d=A3.length()||.01; bob.quaternion.setFromUnitVectors(UP,A3.multiplyScalar(1/d)); line.position.copy(bobAt).add(hand).multiplyScalar(.5); line.quaternion.copy(bob.quaternion); line.scale.set(1,d,1); }
  // ---- every frame
  let boot=null; function boots(k){ if(k>=1){ if(boot)boot.visible=false; return; } if(!boot){ boot=H.held('boot'); g.add(boot); } boot.visible=true; const q=k<.3?quick(k/.3):1-eased((k-.3)/.7), w=Math.sin(Math.min(1,k/.3)*PI*.5); boot.position.set(.17-.13*q,-.95+.70*q,-.30-.66*q*w); boot.rotation.set(1.05+.92*q,.10-.16*q,.10*(1-q)); }
  // What the hands are for when they are not for this, and what the graftings have made of them.
  H.S.ask=()=>!on()?null:Pets.touching()?'none':Fishing.active()?'rod':Mounts.riding()?'reins':null; let looked=-1;
  function wear(t){ if(Math.abs(t-looked)<.6)return; looked=t; const life=on()&&S, has=k=>life&&L.graft(k); H.dress(has('widowhands')?'widow':has('boneplate')?'bone':has('coldskin')?'cold':'plain'); H.S.third=!!has('thirdhand'); }
  function tick(t){ wear(t);
    if(!out&&!g.visible&&!dodge&&!fly&&!Foes.fight.on&&wind>=F.WIND&&burn<=0&&(!S||S.blood>L.bloodMax()*.34)&&!Feel.busy&&!Shots.air.length&&!Shots.stuck.length){ Feel.glass(t,.016,IDLE); g.visible=false; return; }
    const dt=Feel.dt, real=Math.min(.05,Math.max(0,t-(tick.t||t))); tick.t=t; if(busy()){ holdL=holdR=blocking=false; if(act&&act.k==='charge')act=null; queued=null; }
    // where you have been going, for whoever is throwing things at it
    if(real>0){ const x=(player.x-lastX)/real,z=(player.z-lastZ)/real; if(x*x+z*z<900){ vel[0]+=(x-vel[0])*Math.min(1,real*9); vel[1]+=(z-vel[1])*Math.min(1,real*9); } lastX=player.x; lastZ=player.z; }
    safe-=dt; reeling-=dt; chainT-=dt; tired-=dt; jolt=Math.max(0,jolt-real*4.5); if(tired<=0)wind=Math.min(F.WIND,wind+real*F.BACK*(blocking?.3:1)*(act&&act.k==='charge'?0:1));
    if(burn>0){ burn-=dt; burnT-=dt; if(burnT<=0){ burnT=.5; Feel.burst('ember',player.x+facing()[0]*.5,player.y+.9,player.z+facing()[1]*.5,5); Feel.struck(4); if(L.hurt(3,'fire'))Trouble.death('of standing too near a candle'); } }
    if(dodge){ dodge.t+=dt; const k=dodge.t/dodge.T; if(k>=1)dodge=null; else { const v=dodge.v*(1.25-k*.75)*dt; for(let i=0;i<2;i++)move(dodge.x*v/2,dodge.z*v/2); } }
    if(push[0]||push[1]){ const m=Math.hypot(...push); if(m<.2)push[0]=push[1]=0; else { move(push[0]*dt,push[1]*dt); const q=Math.max(0,1-dt*8); push[0]*=q; push[1]*=q; } }
    Shots.tick(t,dt); if(on())Feel.head(t,real); Feel.pieces(dt||real*.05); Feel.marks(dt||real*.05);
    if(!busy()&&out){ if(holdR&&!blocking&&!dodge&&reeling<=0&&(!act||act.k==='charge'||act.done||act.k==='light'&&act.t<act.T*act.at)){ if(act)act=null; mix(now,now,0,from); blocking=true; } if(blocking)Move.slow=Math.min(Move.slow,.56); if(act&&act.k==='charge')Move.slow=Math.min(Move.slow,.7); serve(); }
    const show=on()&&(out||lower<1)&&!Fishing.active()&&!UI.isOpen(); g.visible=show; Feel.glass(t,real,{on:show&&out,wind:wind/F.WIND,charge:act&&act.k==='charge'?act.c:0,load:show&&S.hand==='handbow'?load:1,near:Foes.fight.on}); if(!show){ if(bob&&bob.visible)reel(); if(!on())out=false; return; }
    const a=id(), A=L.ARMS[a], len=SHAPE[a], h=model(a); for(const k in held)held[k].visible=held[k]===h; { const w=Under.active()?.11:Arenas.here()!=='street'?.85:P.interior()?.4:.8; if(w!==dim){ dim=w; H.u.uTint.value.setScalar(.35+.65*w); } }
    lower=Math.max(0,Math.min(1,lower+(out?-real:real)*5.5)); const rest=LEVEL[a]||REST; let bright=0;
    // the crossbow winds itself back whenever nothing else is going on
    if(a==='handbow'&&load<1){ if(load<=0&&L.has('bolt'))load=.001; if(load>0&&!dodge&&!(act&&act.k!=='shot')&&!blocking){ load=Math.min(1,load+dt/A.secs); const c=Math.floor(load*4); if(c!==cranks){ cranks=c; if(c<4){ Feel.hear('click'); jolt=Math.max(jolt,.25); } } if(load>=1)Feel.hear('latch'); } }
    if(act){ act.t+=dt; const k=act.t/act.T, q=act;
      if(q.k==='light'){ if(k>=.2&&holdL&&q.press===presses&&k<q.at&&!A.shoots){ act={k:'charge',held:0,c:0,light:q,way:WAY[A.charge],w:A.charge,id:a,t:0,T:1}; }
        else { if(!q.air&&k>=.18){ q.air=true; Feel.hear(A.tire>16?'heave':q.w==='t'?'poke':'whoosh'); Sense.makeNoise(A.noise*.5); } } }
      if(act.k==='light'||act.k==='heavy'){ const w=act.k==='light'?.2:.08, e=act.at+.2, [W,Mi,En]=act.way; if(act.k==='heavy'&&!act.air){ act.air=true; Feel.hear('heave',null,1.2); }
        if(k<w)mix(from,W,quick(k/w)); else if(k<act.at)mix(W,Mi,eased((k-w)/(act.at-w))); else if(k<e)mix(Mi,En,quick((k-act.at)/(e-act.at))); else mix(En,rest,eased((k-e)/(1-e)*.92)); bright=k>w*.8&&k<e?act.k==='heavy'?1.25:.9:0; if(k>=act.at&&!act.done){ act.done=true; const f=Foes.reached(A.reach+1.2,.5)[0]; if(f&&!A.falls){ const d=dist(f.x,f.z); if(d>A.reach*.8)move((f.x-player.x)/d*.3,(f.z-player.z)/d*.3); } land(act); } }
      else if(act.k==='charge'){ act.held+=dt; const full=act.c<1; act.c=Math.min(1,act.held/F.hold(a)); if(full&&act.c>=1){ Feel.hear('bell',null,.6); jolt=.35; } if(act.held>1.2)use(dt*9); mix(from,act.way[0],quick(act.held*6)); const s=act.c*.008; now[0]+=Math.sin(t*47)*s; now[1]+=Math.sin(t*41+1)*s; if(!holdL||wind<=0)release(); }
      else if(act.k==='kick'){ kickT=k; mix(from,[.5,-.5,-.5,.5,1.25,2.9],quick(k*4)*(1-eased((k-.5)*2))); if(k<=.5)mix(now,now,0); if(k>.5)mix(now,rest,eased((k-.5)*2)); if(k>=act.at&&!act.done){ act.done=true; bootLands(act); } }
      else if(act.k==='throw'){ mix(from,k<.3?[.4,.0,-.3,.3,2.1,PI]:[.1,-.3,-.85,-.2,.1,PI],quick(k<.3?k/.3:(k-.3)/.3)); if(k>.6)mix(now,rest,eased((k-.6)/.4)); if(k>=act.at&&!act.done){ act.done=true; if(L.take(act.what))act.what==='throwknife'?throwIt('throwknife',25,5,15,.9):throwIt('emptybottle',16,11,11,2.4); strip(); } }
      else if(act.k==='shot'){ mix([.2,-.2,-.38,-.02,.2,0],rest,quick(k)); }
      if(act&&act.t>=act.T&&act.k!=='charge'){ act=null; mix(now,now,0,from); settle=0; serve(); } }
    else { settle=Math.min(1,settle+dt*7.5); const G=blocking||Feel.now<guardTo?GUARD[a]||HOLD:a==='handbow'&&load<1&&load>0?WIND[a]:rest; if(G!==aim_){ aim_=G; mix(now,now,0,from); settle=0; } mix(from,G,blocking?quick(settle*2.4):eased(settle)); }
    if(act)aim_=null; boots(act&&act.k==='kick'?act.t/act.T:1);
    const m=Math.min(1,Move.speed/4), bobY=Math.sin(t*Math.min(11,3+Move.speed))*.012*m, x=now[0]+Math.cos(t*Math.min(5.5,1.5+Move.speed*.5))*.006*m, y=now[1]+bobY-lower*.75-(reeling>0?.12:0)-(dodge?.08:0), z=now[2]+jolt*.13; const pose=[x,y+jolt*.03,z,now[3]+jolt*.12,now[4]+lower*.4,now[5]];
    lay(h,pose); const both=len[2]?a==='handbow'?.27:len[2]*(act||blocking?1:.62):0; H.wield(pose,{two:both,fists:a==='fists',block:blocking||Feel.now<guardTo,lower,lx:blocking?-.13:-.25,ly:(blocking?-.09:-.17)-lower*.62+bobY,lz:blocking?-.50:-.56}); H.g.updateMatrixWorld();
    if(h.str){ const back=load>=1?1:load<=0?0:load, tipX=.272, tipY=.392, nx=0, ny=.385-.2*back; h.str.forEach((s,i)=>{ const e=i?1:-1, dx=e*tipX-nx, dy=tipY-ny, d=Math.hypot(dx,dy); s.scale.x=d; s.position.set(e*tipX/2,(tipY+ny)/2,.040); s.rotation.z=Math.atan2(dy,dx); }); h.bolt.visible=load>.72; }
    if(a==='plumb')plumbing(t,dt||.001); else if(bob&&bob.visible)reel(); H.streak(pose,len,a==='plumb'||a==='handbow'?0:a==='fists'?bright*.35:bright,dt,tint); }
  let settle=1, aim_=null; const IDLE={on:false,wind:1,charge:0,load:1,near:false};
  function bootLands(a){ const [fx,fz]=facing(), f=Foes.reached(2.15,.8)[0]; if(f){ const dx=f.x-player.x,dz=f.z-player.z,d=Math.hypot(dx,dz)||1; Foes.boot(f,(dx/d+fx)/2,(dz/d+fz)/2,a.weak?.6:1); Feel.stop(.05); Feel.shake(.3); Feel.kick(.02,0,0,-.04); Feel.hear('boot',{x:f.x,y:(f.y||0)+.8,z:f.z}); Sense.makeNoise(.5); } else if(!P.interior()&&strangers(fx,fz,1.6,4,true)){} else if(!Arenas.at().free(player.x+fx,player.z+fz,.05)){ Feel.hear('wall',{x:player.x+fx,y:player.y+.6,z:player.z+fz},.5); Feel.shake(.2); } }
  // ---- hands on the buttons
  function press(e){ if(!on()||!out||Fishing.active())return false; const b=e?e.button:0; if(b===2){ holdR=true; const t=Feel.now; clean=t-blockAt>.5; blockAt=t; guardTo=t+.16; queued=null; if(act&&(act.k!=='throw'||act.done))act=null; if(!dodge&&reeling<=0&&!act){ mix(now,now,0,from); settle=0; blocking=true; } return true; } if(b===0){ holdL=!!e; presses++; return want('hit'); } return true; }
  function swing(){ if(!out)return false; holdL=false; presses++; return want('hit'); }
  P.hooks.cast.push(press);
  addEventListener('mouseup',e=>{ if(e.button===0)holdL=false; if(e.button===2){ holdR=false; if(blocking){ blocking=false; mix(now,now,0,from); settle=0; } } });
  addEventListener('blur',()=>{ holdL=holdR=blocking=false; });
  E.renderer.domElement.addEventListener('contextmenu',e=>{ if(on()&&out)e.preventDefault(); });
  let spaceMine=false; addEventListener('keyup',e=>{ if(e.code==='Space')spaceMine=false; },true);
  addEventListener('keydown',e=>{ const a=document.activeElement; if(!on()||E.overlayOpen()||a&&/INPUT|TEXTAREA|SELECT/.test(a.tagName)||e.ctrlKey||e.metaKey||e.altKey||Fishing.active())return;
    if(e.code==='Space'){ if(spaceMine){ e.preventDefault(); e.stopImmediatePropagation(); return; } if(out&&!e.repeat&&DIR()){ spaceMine=true; e.preventDefault(); e.stopImmediatePropagation(); want('step'); } return; }
    if(e.repeat)return; if(e.code==='KeyK'){ if(!out){ if(!Foes.hunting())return; draw(true); if(!out)return; } e.stopImmediatePropagation(); want('kick'); return; }
    if(out&&/^Digit[1-6]$/.test(e.code)){ const s=slots()[+e.code[5]-1]; e.stopImmediatePropagation(); if(s){ if(s!==id())Sound.play('pin'); hold(s); } else strip(); } },true);
  // Put away, and anything half done forgotten.
  function rest(){ out=false; act=queued=dodge=null; holdL=holdR=blocking=false; wind=F.WIND; burn=reeling=jolt=safe=0; push[0]=push[1]=0; chain=0; load=1; reel(); g.visible=false; lower=1; Feel.away(); if(boot)boot.visible=false; }
  Ext.clear.push(rest);
  return {draw,swing,press,tick,next,best,id,hold,slots,receive,shot,bystander,told,rest,stands,out:()=>out,near:()=>out,vel,get act(){ return act; },get wind(){ return wind; },get blocking(){ return blocking; },get load(){ return load; },
    // whether something is on its way that is worth getting a shield up for
    get coming(){ return act&&!act.done&&(act.k==='light'&&act.t>.03||act.k==='heavy')?act:null; }};
})();
