// ---- what a blow feels like -----------------------------------------------------------------
// Everything about a fight that is not a rule: the instant in which nothing moves,
// the knock through the arms, what flies off, what it sounds like, and the few marks
// on the glass that say how it is going.
const Feel=(()=>{
  const {mat,glow}=Prop, C=E.camera, V=new THREE.Vector3(), m4=new THREE.Matrix4(), qa=new THREE.Quaternion(), eu=new THREE.Euler(), sc=new THREE.Vector3(), po=new THREE.Vector3(), tint=new THREE.Color();
  const calm=matchMedia?.('(prefers-reduced-motion: reduce)').matches?.25:1;
  // ---- time. A blow that lands holds everybody still for a few hundredths.
  let stopped=0, slowed=0, slowness=1, step=0, clock=0;
  function begin(dt){ if(stopped>0){ stopped-=dt; step=dt*.03; } else if(slowed>0){ slowed-=dt; step=dt*slowness; } else step=dt; clock+=step; return step; }
  const stop=s=>{ stopped=Math.min(.13,Math.max(stopped,s)); }, slow=(s,k)=>{ slowed=s; slowness=k; };
  // ---- the head it happens to. Everything is a spring back to nothing, and capped.
  const CAP={turn:.034,roll:.05,move:.055}, k={p:0,y:0,r:0,vp:0,vy:0,vr:0,z:0,vz:0}; let shook=0, rolled=false, pull=0;
  const kick=(pitch,yaw=0,roll=0,back=0)=>{ k.vp+=pitch*22*calm; k.vy+=yaw*22*calm; k.vr+=roll*22*calm; k.vz+=back*22*calm; }, shake=n=>{ shook=Math.min(1,shook+n*calm); };
  function head(t,dt){
    if(shook>0||rolled||Math.abs(k.p)+Math.abs(k.y)+Math.abs(k.r)+Math.abs(k.z)+Math.abs(k.vp)+Math.abs(k.vy)+Math.abs(k.vr)+Math.abs(k.vz)>.0004){
      const s=Math.min(.03,dt); for(const [a,v] of [['p','vp'],['y','vy'],['r','vr'],['z','vz']]){ k[v]+=(-k[a]*190-k[v]*21)*s; k[a]+=k[v]*s; } shook=Math.max(0,shook-dt*2.6); const q=shook*shook, n=(f,o)=>Math.sin(t*f+o)*Math.sin(t*f*.61+o*2);
      C.rotation.x+=L.clamp(k.p+n(71,1)*.02*q,-CAP.turn,CAP.turn); C.rotation.y+=L.clamp(k.y+n(63,2)*.02*q,-CAP.turn,CAP.turn); const r=L.clamp(k.r+n(57,3)*.022*q,-CAP.roll,CAP.roll); rolled=Math.abs(r)>.0003; C.rotation.z=rolled?r:0;
      C.position.y+=L.clamp(n(83,4)*.03*q,-CAP.move,CAP.move); const b=L.clamp(k.z,-CAP.move,CAP.move), [fx,fz]=facing(); C.position.x-=fx*b; C.position.z-=fz*b; }
    if(pull>0){ pull=Math.max(0,pull-dt*2.4); C.fov*=1-.13*Math.sin(Math.min(1,pull)*Math.PI)*calm; C.updateProjectionMatrix(); } }
  // ---- what comes off them. Two boxes of small pieces, drawn in two strokes.
  const STUFF={blood:[0x7c1d18,.06,.9,9,0],dry:[0x8a8f86,.055,.9,9,0],paper:[0xd9d2bb,.1,2.6,2.2,0],stone:[0x77716a,.085,1.1,12,0],wood:[0x5d4128,.08,1.1,10,0],wax:[0xd6c38e,.05,1.2,8,0],glass:[0x8fc4a8,.045,1.1,11,0],dust:[0x6a6258,.1,.7,-.5,0],smoke:[0x3a3436,.2,.9,-1.6,0],spark:[0xffd27a,.026,.34,7,1],ember:[0xff8a34,.034,.7,1.5,1],chime:[0xc7b2ff,.03,.6,1,1],water:[0x5f8f86,.045,.8,10,0]};
  const boxes=[0,1].map(lit=>{ const g=lit?new THREE.IcosahedronGeometry(1,0):new THREE.BoxGeometry(1,.7,.85), m=lit?new THREE.MeshBasicMaterial({color:0xffffff}):new THREE.MeshStandardMaterial({color:0xffffff,roughness:.9,flatShading:true}); m.fog=!lit; const I=new THREE.InstancedMesh(g,m,lit?84:110); I.frustumCulled=false; I.castShadow=false; I.count=0; I.visible=false; for(let i=0;i<I.instanceMatrix.count;i++)I.setColorAt(i,tint.setHex(0xffffff)); scene.add(I); return {I,n:I.instanceMatrix.count,all:Array.from({length:I.instanceMatrix.count},()=>({t:0,x:0,y:0,z:0,a:0,b:0,c:0,s:0,life:1,g:0,floor:0,r:0,col:0})),next:0,live:false}; });
  function burst(what,x,y,z,n,o={}){ const [col,size,life,g,lit]=STUFF[what]||STUFF.blood, B=boxes[lit], sp=o.speed??1; for(let i=0;i<n;i++){ const q=B.all[B.next++%B.n], a=Math.random()*6.283, r=(.5+Math.random())*1.7*sp; q.x=x; q.y=y; q.z=z; q.a=Math.cos(a)*r+(o.dx||0)*2.6*sp; q.c=Math.sin(a)*r+(o.dz||0)*2.6*sp; q.b=(o.up??1.6)+Math.random()*2.2*sp; q.s=size*(.6+Math.random()*.8); q.t=q.life=life*(.7+Math.random()*.5); q.g=g; q.floor=o.floor??y-1.15; q.flat=what==='paper'?.07:1; q.r=Math.random()*6; q.col=o.color??col; q.fresh=true; } B.live=true; }
  function pieces(dt){ for(const B of boxes){ if(!B.live)continue; let n=0; for(const q of B.all){ if(q.t<=0)continue; q.t-=dt; if(q.t<=0)continue; q.b-=q.g*dt; q.x+=q.a*dt; q.z+=q.c*dt; q.y+=q.b*dt; if(q.g<3){ q.a*=1-dt*2; q.c*=1-dt*2; if(q.b<-.9)q.b=-.9; } if(q.y<q.floor+.02){ q.y=q.floor+.02; q.a*=.5; q.c*=.5; q.b=q.b<-2?-q.b*.25:0; } else q.r+=dt*9;
        const e=q.t/q.life, s=q.s*(q.g<0?1.6-e:Math.min(1,e*3)); m4.compose(po.set(q.x,q.y,q.z),qa.setFromEuler(eu.set(q.r,q.r*.7,0)),sc.set(s,s*q.flat,s)); B.I.setMatrixAt(n,m4); B.I.setColorAt(n,tint.setHex(q.col)); n++; }
      B.I.count=n; B.I.visible=n>0; B.live=n>0; if(n){ B.I.instanceMatrix.needsUpdate=true; B.I.instanceColor.needsUpdate=true; } } }
  // ---- marks in the air: a star where a blow is about to come from, the path one has
  // just taken, and the ground it is going to take up.
  const add=(c,o=1)=>new THREE.MeshBasicMaterial({color:c,transparent:true,opacity:o,depthWrite:false,blending:THREE.AdditiveBlending,side:THREE.DoubleSide,fog:false});
  const star=Prop.canvas(64,64,g=>{ g.translate(32,32); const a=g.createRadialGradient(0,0,0,0,0,13); a.addColorStop(0,'#fff'); a.addColorStop(1,'rgba(255,255,255,0)'); g.fillStyle=a; g.fillRect(-32,-32,64,64); g.fillStyle='#fff'; for(const r of [0,Math.PI/2]){ g.save(); g.rotate(r); g.beginPath(); g.moveTo(-31,0); g.lineTo(0,-2.6); g.lineTo(31,0); g.lineTo(0,2.6); g.fill(); g.restore(); } }).t;
  const TELL={a:0xffd98a,r:0xff3b26,v:0xb993ff};
  const pool=(n,make)=>{ const all=[]; let i=0; return ()=>{ if(all.length<n){ const q=make(); scene.add(q.m); all.push(q); return q; } return all[i++%n]; }; };
  const live=new Set(), getGlint=pool(8,()=>{ const m=new THREE.Sprite(new THREE.SpriteMaterial({map:star,transparent:true,depthWrite:false,depthTest:false,blending:THREE.AdditiveBlending,fog:false})); return {m}; }), getPath=pool(6,()=>({m:new THREE.Mesh(new THREE.BufferGeometry(),add(0xffffff,.5))})), getRing=pool(6,()=>({m:new THREE.Mesh(disc,add(0xff3b26,.6))}));
  const disc=(()=>{ const q=new THREE.RingGeometry(.05,1,40,7), p=q.attributes.position, c=new Float32Array(p.count*3); for(let i=0;i<p.count;i++){ const r=Math.hypot(p.getX(i),p.getY(i)); c.fill(r>.99?1:.1+.12*r,i*3,i*3+3); } q.setAttribute('color',new THREE.BufferAttribute(c,3)); return q; })();
  const show=(q,life,tick)=>{ q.t=0; q.life=life; q.tick=tick; q.m.visible=true; tick(q,0); live.add(q); return q; };
  function glint(x,y,z,tell,size=1,life=.3){ const q=getGlint(); q.m.material.color.setHex(TELL[tell]||tell); q.m.position.set(x,y,z); return show(q,life,(q,e)=>{ const s=size*Math.sin(Math.min(1,e*1.15)*Math.PI)*1.05+.01; q.m.scale.setScalar(s); q.m.material.rotation=.4+e*.9; }); }
  const arcs={}; const arcGeo=(from,to)=>arcs[from+','+to]||(arcs[from+','+to]=new THREE.RingGeometry(.58,1,20,1,from,to-from));
  // where, which way it faces, how far it reaches, and how it went.
  function path(x,y,z,yaw,reach,as,c=0xffe9c4){ const q=getPath(), flat=as==='side'||as==='grab', back=as==='back'; q.m.geometry=flat||back?arcGeo(.35,Math.PI-.35):arcGeo(-.7,1.5); q.m.material.color.setHex(c); q.m.position.set(x,y,z); q.m.scale.setScalar(reach*.92); q.m.rotation.order='YXZ'; if(flat||back)q.m.rotation.set(Math.PI/2+.12,yaw,0); else q.m.rotation.set(0,yaw-Math.PI/2,0); return show(q,.17,(q,e)=>{ q.m.material.opacity=.42*(1-e); }); }
  function ring(x,y,z,r,c,life,grow=true,o=.6){ const q=getRing(); q.m.material.vertexColors=true; q.m.material.color.setHex(c); q.m.position.set(x,y+.07,z); q.m.rotation.set(-Math.PI/2,0,0); return show(q,life,(q,e)=>{ q.m.scale.setScalar(Math.max(.05,r*(grow?1-(1-e)*(1-e):1))); q.m.material.opacity=grow?o*(1-e):o*(.35+.65*e); }); }
  const hush=q=>{ if(q&&live.has(q)){ live.delete(q); q.m.visible=false; } };
  function marks(dt){ for(const q of live){ q.t+=dt; const e=q.t/q.life; if(e>=1){ q.m.visible=false; live.delete(q); continue; } q.tick(q,e); } }
  // ---- what it sounds like. Each blow is two or three things at once: the air, the
  // weight of it, and whatever it met.
  const X=P.sound, sounds=()=>X.ctx&&X.ctx.state==='running'&&X.on; let voices=0;
  function hear(id,at,v=1){ if(!sounds()||!SAY[id]||voices>26)return; try{ const c=X.ctx,w=c.currentTime+.002; let out=X.master; if(at){ out=P.soundPanner(at.x,at.y??1.4,at.z,3,1.1,true); out.connect(X.master); }
      const env=(node,t,d,l,a=.003)=>{ const g=c.createGain(); g.gain.setValueAtTime(.0001,w+t); g.gain.linearRampToValueAtTime(Math.max(.0002,l*v),w+t+a); g.gain.exponentialRampToValueAtTime(.0004,w+t+a+d); node.connect(g); g.connect(out); return g; };
      const o={ tone(f,t,d,l,type='sine',to=0,wet=0){ const q=c.createOscillator(); q.type=type; q.frequency.setValueAtTime(f,w+t); if(to)q.frequency.exponentialRampToValueAtTime(to,w+t+d); const g=env(q,t,d,l); if(wet){ const s=c.createGain(); s.gain.value=wet; g.connect(s); s.connect(X.verb); } q.start(w+t); q.stop(w+t+d+.06); },
        air(f,t,d,l,q=1,to=0,type='bandpass',a=.003,wet=0){ const n=P.soundNoise(X.noise,w+t,d+a+.03,false), b=c.createBiquadFilter(); b.type=type; b.frequency.setValueAtTime(f,w+t); if(to)b.frequency.exponentialRampToValueAtTime(to,w+t+d); b.Q.value=q; n.connect(b); const g=env(b,t,d,l,a); if(wet){ const s=c.createGain(); s.gain.value=wet; g.connect(s); s.connect(X.verb); } },
        ring(f,t,d,l){ for(const [r,a] of [[1,1],[2.32,.6],[3.87,.42],[5.21,.25]])o.tone(f*r*(1+Math.random()*.01),t,d/Math.sqrt(r),l*a,'triangle',0,.25); } };
      voices++; setTimeout(()=>{ voices--; if(at)try{ out.disconnect(); }catch{} },2600); SAY[id](o,.94+Math.random()*.12); }catch{} }
  const SAY={
    whoosh:(o,r)=>{ o.air(620*r,0,.16,.2,.9,1900,'bandpass',.05); }, heave:(o,r)=>{ o.air(260*r,0,.3,.34,.8,900,'bandpass',.1); o.tone(70*r,.04,.2,.08,'sine',46); }, poke:(o,r)=>{ o.air(1500*r,0,.1,.17,1.2,3200,'bandpass',.03); },
    blunt:(o,r)=>{ o.air(230*r,0,.13,.8,.9); o.tone(118*r,0,.13,.5,'sine',52); o.air(1500*r,0,.03,.3,1.6); }, cut:(o,r)=>{ o.air(3600*r,0,.09,.3,.8,1300,'highpass'); o.air(420*r,.012,.12,.5,1); o.tone(150*r,.01,.08,.22,'sine',70); }, pierce:(o,r)=>{ o.air(2400*r,0,.04,.35,2); o.air(300*r,.01,.1,.5,1.2); o.tone(210*r,0,.06,.24,'triangle',90); },
    big:(o,r)=>{ o.tone(74*r,0,.42,.8,'sine',30,.3); o.air(160*r,0,.24,.8,.7,60,'bandpass',.003,.25); o.air(2100*r,0,.05,.4,1); }, crack:(o,r)=>{ for(let i=0;i<4;i++)o.air((900+i*420)*r,i*.018,.04,.34,3); },
    block:(o,r)=>{ o.ring(690*r,0,.22,.13); o.air(2900*r,0,.05,.4,2); o.air(300*r,0,.08,.4,1); }, parry:(o,r)=>{ o.ring(1240*r,0,.85,.15); o.air(5200*r,0,.05,.4,1.5); o.tone(96,0,.2,.4,'sine',44); }, broken:(o,r)=>{ o.ring(330*r,0,.3,.16); o.air(500*r,0,.22,.6,.8,160); o.tone(180*r,0,.25,.24,'sawtooth',60); },
    boot:(o,r)=>{ o.air(170*r,0,.12,.8,.8); o.tone(92*r,0,.14,.55,'sine',44); }, wall:(o,r)=>{ o.air(420*r,0,.09,.7,.7); o.tone(66*r,0,.24,.7,'sine',34); o.air(1900,.05,.22,.12,.6); }, chink:(o,r)=>{ o.ring(1700*r,0,.09,.07); o.air(4200*r,0,.03,.22,3); },
    click:(o,r)=>{ o.air(2600*r,0,.025,.3,6); }, latch:o=>{ o.air(1900,0,.03,.4,5); o.air(900,.03,.05,.4,3); }, twang:(o,r)=>{ o.tone(210*r,0,.2,.3,'triangle',150); o.air(1300*r,0,.06,.6,1); o.tone(420*r,0,.1,.12,'square',300); }, thunk:(o,r)=>{ o.air(620*r,0,.06,.7,1.4); o.tone(230*r,0,.09,.3,'triangle',120); }, smash:(o,r)=>{ for(let i=0;i<6;i++)o.air((2600+Math.random()*3600)*r,i*.014,.08,.24,7); o.air(1200,0,.05,.5,1); },
    a:(o,r)=>{ o.tone(300*r,0,.16,.045,'triangle',560); }, r:(o,r)=>{ o.tone(105*r,0,.55,.16,'sawtooth',172); o.tone(158*r,0,.5,.07,'square',250); }, v:(o,r)=>{ o.tone(880*r,0,.2,.05,'sine',1320); },
    grunt:(o,r)=>{ o.tone(150*r,0,.16,.16,'sawtooth',92); o.air(520*r,0,.13,.2,1.5); }, gasp:(o,r)=>{ o.air(900*r,0,.34,.24,1.1,380,'bandpass',.05); o.tone(130*r,.02,.3,.09,'sawtooth',62); }, paper:(o,r)=>{ for(let i=0;i<4;i++)o.air((2600+i*500)*r,i*.03,.05,.2,1.2); }, rasp:(o,r)=>{ o.air(700*r,0,.4,.2,2,260,'bandpass',.08); },
    slam:(o,r)=>{ o.tone(58*r,0,.7,.95,'sine',26,.35); o.air(130*r,0,.4,.9,.6,50,'bandpass',.003,.35); o.air(1700*r,.02,.3,.16,.5,400); }, flare:(o,r)=>{ o.air(500*r,0,.6,.7,.5,140,'bandpass',.02,.2); o.tone(80,0,.4,.5,'sine',34); }, fall:(o,r)=>{ o.air(150*r,0,.2,.6,.7); o.tone(70*r,0,.16,.35,'sine',40); }, up:(o,r)=>{ o.tone(110*r,0,.8,.16,'sine',620,.4); o.tone(166*r,0,.8,.1,'sine',930,.4); },
    last:(o,r)=>{ o.tone(62,0,1.3,.85,'sine',28,.5); o.ring(196*r,.03,1.5,.07); o.air(220,0,.5,.6,.6,70,'bandpass',.003,.5); }, beat:o=>{ o.tone(56,0,.13,.5,'sine',38); o.tone(50,.21,.16,.34,'sine',34); }, slip:(o,r)=>{ o.air(420*r,0,.17,.3,.7,1100,'bandpass',.05); }, bell:(o,r)=>{ o.ring(560*r,0,.9,.1); }, take:(o,r)=>{ o.ring(2100*r,0,.12,.04); }
  };
  // ---- marks on the glass
  const box=el('<div id="cbt" aria-hidden="true"><div class="cbt-low"></div><div class="cbt-hurt"></div><div class="cbt-dirt"></div><svg class="cbt-ring" viewBox="-30 -30 60 60"><circle r="20" class="b"/><circle r="20" class="w"/><circle r="25" class="c"/></svg><div class="cbt-foe"><span></span><i><s></s><u></u></i><em></em></div><div class="cbt-strip"></div></div>'); document.body.append(box);
  const Q=s=>box.querySelector(s), low=Q('.cbt-low'), hurt_=Q('.cbt-hurt'), dirt=Q('.cbt-dirt'), svg=Q('.cbt-ring'), rw=Q('.w'), rc=Q('.c'), foe=Q('.cbt-foe'), fname=foe.children[0], fbar=foe.querySelector('u'), flag=foe.querySelector('s'), fextra=foe.querySelector('em'), strip_=Q('.cbt-strip');
  const from=[0,1,2,3].map(()=>{ const e=el('<div class="cbt-from"></div>'); box.append(e); return {e,t:0,x:0,z:0}; }), nums=Array.from({length:7},()=>{ const e=el('<b class="cbt-num"></b>'); box.append(e); return {e,t:0,x:0,y:0,z:0}; }); let fi=0, ni=0;
  const set=(e,p,v)=>{ if(e['_'+p]!==v){ e['_'+p]=v; e.style[p]=v; } };
  function onGlass(x,y,z){ V.set(x,y,z).project(C); return V.z>1||V.z<-1?null:[(V.x*.5+.5)*innerWidth,(.5-V.y*.5)*innerHeight]; }
  // Which side something came from, or is about to.
  function side(x,z,c='#ff4a2e',life=.9){ const q=from[fi++%from.length]; q.x=x; q.z=z; q.t=q.life=life; q.e.style.setProperty('--c',c); }
  function number(x,y,z,m,c='#ffe6a6',big=1){ const q=nums[ni++%nums.length]; q.x=x+(Math.random()-.5)*.3; q.y=y; q.z=z; q.t=.85; q.big=big; q.e.textContent=m; q.e.style.color=c; }
  let hurtV=0, lowV=0, beatAt=0, dirtT=0, foe_=null, foeT=0, was=1, wasFoe=null, stripT=0;
  const struck=n=>{ hurtV=Math.min(1,hurtV+.25+n/40); }, blind=s=>{ dirtT=Math.max(dirtT,s); };
  // The one you are fighting. of: what it has left, out of 1; more: a second line.
  const fighting=(o,name,of,x,y,z,more='',secs=.45)=>{ foe_={o,name,of,x,y,z,more}; foeT=secs; };
  const strip=html=>{ strip_.innerHTML=html; stripT=2.4; };
  function glass(t,dt,s){ const live_=s.on;
    set(svg,'opacity',live_&&(s.wind<.995||s.charge>0||s.load<1)?'1':'0'); if(svg._opacity==='1'){ rw.style.strokeDashoffset=(125.7*(1-s.wind)).toFixed(1); rw.style.stroke=s.wind<.18?'#ff7a5c':'#f3dfa4'; rc.style.strokeDashoffset=(157.1*(1-(s.charge>0?s.charge:s.load<1?s.load:0))).toFixed(1); rc.style.stroke=s.charge>=1?'#fff6d8':s.charge>0?'#ffb45e':'#9fc3d8'; }
    hurtV=Math.max(0,hurtV-dt*1.7); set(hurt_,'opacity',hurtV.toFixed(2));
    // Blood running low is a sound first and a colour second.
    const f=S?S.blood/L.bloodMax():1, want=on()&&f<.32&&!UI.isOpen()?1-f/.32*.6:0; lowV+=(want-lowV)*Math.min(1,dt*3); if(want>0&&t>beatAt){ beatAt=t+.62+f*1.5; low._b=1; if(s.near||f<.16)hear('beat',null,.5+want*.5); } low._b=Math.max(0,(low._b||0)-dt*2.4); set(low,'opacity',lowV<.01?'0':(lowV*(.55+.45*low._b)).toFixed(2));
    dirtT=Math.max(0,dirtT-dt); set(dirt,'opacity',Math.min(1,dirtT*1.6).toFixed(2));
    for(const q of from){ if(q.t<=0){ set(q.e,'opacity','0'); continue; } q.t-=dt; const a=Math.atan2(q.x-player.x,q.z-player.z)-(P.yaw()+Math.PI); q.e.style.transform='rotate('+(-a).toFixed(3)+'rad)'; set(q.e,'opacity',Math.min(1,q.t/q.life*1.6).toFixed(2)); }
    let cam=false; for(const q of nums){ if(q.t<=0){ set(q.e,'opacity','0'); continue; } if(!cam){ cam=true; C.updateMatrixWorld(); } q.t-=dt; const p=onGlass(q.x,q.y+(.85-q.t)*.9,q.z); if(!p){ q.t=0; continue; } q.e.style.transform='translate('+p[0].toFixed(0)+'px,'+p[1].toFixed(0)+'px) translate(-50%,-50%) scale('+(q.big*(q.t>.75?1.35-(.85-q.t)*3.5:1)).toFixed(2)+')'; set(q.e,'opacity',Math.min(1,q.t*3).toFixed(2)); }
    if(foe_&&foeT>0&&live_){ foeT-=dt; if(!cam)C.updateMatrixWorld(); const p=onGlass(foe_.x,foe_.y,foe_.z), v=foe_.of; if(wasFoe!==foe_.o){ wasFoe=foe_.o; was=v; } was+=(Math.min(was,v)-was)*Math.min(1,dt*3.4); if(p&&foeT>0){ set(foe,'opacity',Math.min(1,foeT*3).toFixed(2)); foe.style.transform='translate('+L.clamp(p[0],90,innerWidth-90).toFixed(0)+'px,'+L.clamp(p[1],40,innerHeight-120).toFixed(0)+'px) translate(-50%,-100%)'; if(fname.textContent!==foe_.name)fname.textContent=foe_.name; if(fextra.textContent!==foe_.more)fextra.textContent=foe_.more; fbar.style.width=(v*100).toFixed(1)+'%'; flag.style.width=(was*100).toFixed(1)+'%'; } else set(foe,'opacity','0'); } else { set(foe,'opacity','0'); if(foeT<=0)foe_=null; }
    stripT-=dt; set(strip_,'opacity',stripT>0&&live_?Math.min(1,stripT*2).toFixed(2):'0'); }
  const away=()=>{ hurtV=dirtT=foeT=stripT=shook=0; foe_=null; for(const q of from)q.t=0; for(const q of nums)q.t=0; for(const q of live){ q.m.visible=false; } live.clear(); };
  // Anybody can be made to go white for a moment, if the paint on them is their own.
  function flash(mats,c,n=1){ for(const m of mats)if(m.emissive){ m.emissive.setHex(c||0); m.emissiveIntensity=n; } }
  return {begin,stop,slow,kick,shake,head,burst,pieces,marks,glint,path,ring,hush,hear,glass,side,number,struck,blind,fighting,strip,away,flash,add,TELL,closer:()=>{ pull=1; },get dt(){ return step; },get now(){ return clock; },get still(){ return stopped>0; },get busy(){ return live.size>0||boxes[0].live||boxes[1].live; }};
})();
// ---- things in the air -----------------------------------------------------------------------------
// Bolts, knives, bottles, coping stones and one handful of grave earth. What sticks
// can be had back by walking over it.
const Shots=(()=>{
  const {M,mat,box,cyl}=Prop, steel=mat(0xaab2ba,{metalness:.55,roughness:.35}), green=mat(0x3f7a58,{roughness:.25}), stone=mat(0x6c6660), flights=mat(0x8a2f24), air=[], stuck=[];
  const MAKE={ throwknife:()=>Prop.group(box(.05,.012,.2,steel,0,0,.09),box(.03,.02,.11,M.dark,0,0,-.06)), bolt:()=>{ const s=cyl(.011,.011,.42,5,M.wood,0,0,0), p=cyl(0,.02,.07,5,steel,0,0,.24); s.rotation.x=p.rotation.x=Math.PI/2; return Prop.group(s,p,box(.06,.006,.09,flights,0,0,-.17),box(.006,.05,.09,flights,0,.02,-.17)); }, bottle:()=>Prop.group(cyl(.05,.055,.17,7,green,0,0,0),cyl(.02,.03,.09,6,green,0,.12,0)), stone:()=>box(.36,.26,.3,stone,0,0,0), dirt:()=>Prop.group(box(.12,.09,.1,mat(0x3a2f24),0,0,0),box(.08,.06,.08,mat(0x2c241c),.1,.05,.04),box(.07,.07,.06,mat(0x4a3d2e),-.08,.05,-.05)) };
  MAKE.emptybottle=MAKE.bottle; const BREAKS={bottle:'glass',emptybottle:'glass',stone:'stone',dirt:'dust'}, KEEP={throwknife:1,bolt:1};
  // who: 'me', or the one who threw it.
  function send(o){ const m=MAKE[o.k](); scene.add(m); const s={g:9,life:3.2,spin:o.k==='bolt'?0:o.k==='throwknife'?19:11,...o,m,arena:Arenas.here(),turn:0}; aimed(s); air.push(s); return s; }
  const aimed=s=>{ s.m.position.set(s.x,s.y,s.z); const h=Math.hypot(s.vx,s.vz); s.m.rotation.order='YXZ'; s.m.rotation.set(-Math.atan2(s.vy,h)+s.turn,Math.atan2(s.vx,s.vz),0); };
  const end=(s,shatter)=>{ scene.remove(s.m); const i=air.indexOf(s); if(i>=0)air.splice(i,1); if(shatter&&BREAKS[s.k]){ Feel.burst(BREAKS[s.k],s.x,s.y,s.z,s.k==='dirt'?6:10,{floor:s.floor??s.y-1}); Feel.hear(s.k==='stone'?'wall':s.k==='dirt'?'fall':'smash',s); if(s.who==='me')Sense.makeNoise(.7); } };
  function stick(s,f,odds=1){ const i=air.indexOf(s); if(i>=0)air.splice(i,1); const q={k:s.k,m:s.m,x:s.x,y:s.y,z:s.z,f:f||null,arena:s.arena,good:s.k!=='bolt'||Math.random()<odds,t:P.now()}; if(f){ s.m.position.set(s.x-s.vx*.004,s.y,s.z-s.vz*.004); f.b.g.updateMatrixWorld(); f.b.g.attach(s.m); } stuck.push(q); if(stuck.length>30)lose(stuck[0]); Feel.hear('thunk',s); }
  const lose=q=>{ q.m.removeFromParent(); const i=stuck.indexOf(q); if(i>=0)stuck.splice(i,1); };
  // Whatever was in somebody ends up beside them.
  function drop(f){ for(const q of stuck.slice())if(q.f===f){ const a=Math.random()*6.283; q.f=null; scene.attach(q.m); q.x=f.x+Math.cos(a)*.5; q.z=f.z+Math.sin(a)*.5; q.y=(f.y||0)+.05; q.m.position.set(q.x,q.y,q.z); q.m.rotation.set(0,a,0); q.m.scale.setScalar(1); if(!q.good)lose(q); } }
  const clear=arena=>{ for(const s of air.slice())if(!arena||s.arena===arena)end(s); for(const q of stuck.slice())if(!arena||q.arena===arena)lose(q); };
  function meet(s){ if(s.who==='me'){ const f=Foes.at(s.x,s.y,s.z,s.arena); if(f){ const high=s.y-f.y>1.42&&!Foes.K(f).small, sp=Math.hypot(s.vx,s.vz)||1, r=Arms.shot(f,s,s.vx/sp,s.vz/sp,high); if(KEEP[s.k]&&r?.turned){ s.y=(f.y||0)+.05; s.x-=s.vx/sp*.4; s.z-=s.vz/sp*.4; stick(s,null,.62); } else if(KEEP[s.k])stick(s,Foes.list.includes(f)?f:null,.62); else end(s,true); if(!Foes.list.includes(f)||f.hp<=0)drop(f); return true; }
      if(s.arena==='street'&&!P.interior()&&Arms.bystander(s)){ KEEP[s.k]?stick(s,null,.5):end(s,true); return true; } }
    else if(dist(s.x,s.z)<.5&&s.y>player.y-.1&&s.y<player.y+1.95){ const h=Math.hypot(s.vx,s.vz)||1, r=Arms.receive(s.who,{tell:'v',as:'throw',shove:s.k==='stone'?6:0,id:s.k},s.dmg,-s.vx/h,-s.vz/h);
      if(r==='slipped')return false; if(r==='parried'){ const f=s.who, tx=f.x-s.x,tz=f.z-s.z,d=Math.hypot(tx,tz)||1, v=19, t=d/v; s.who='me'; s.dmg=Math.max(14,s.dmg*2.2); s.sent=true; s.vx=tx/d*v; s.vz=tz/d*v; s.vy=((f.y||0)+1.2-s.y)/t+.5*s.g*t; s.life=2; return false; }
      if(s.k==='dirt'&&r==='hit')Feel.blind(1.7); end(s,true); return true; }
    return false; }
  function tick(t,dt){ const here=air.length||stuck.length?Arenas.here():null; for(const s of air.slice()){ if(s.arena!==here){ end(s); continue; } s.life-=dt; if(s.life<=0){ end(s); continue; } const A=Arenas.at(), d=Math.hypot(s.vx,s.vy,s.vz)*dt, n=Math.max(1,Math.ceil(d/.3)), h=dt/n; let gone=false;
      for(let i=0;i<n&&!gone;i++){ s.vy-=s.g*h; const x=s.x+s.vx*h,y=s.y+s.vy*h,z=s.z+s.vz*h; const fl=A.floor(x,z)+(A.street?0:.02); s.floor=fl; if(!A.free(x,z,.03)){ if(KEEP[s.k]&&s.y<fl+4){ stick(s,null,.62); Feel.burst('dust',s.x,s.y,s.z,3,{speed:.4}); } else end(s,true); gone=true; break; } s.x=x; s.y=y; s.z=z; if(y<=fl+.04){ s.y=fl+.05; if(KEEP[s.k])stick(s,null,.62); else end(s,true); gone=true; break; } gone=meet(s); }
      if(!gone){ s.turn+=dt*s.spin; aimed(s); } }
    for(const q of stuck.length?stuck.slice():stuck){ if(q.arena!==here){ if(q.good&&q.k==='throwknife')L.give(q.k,1,{force:true}); lose(q); continue; } if(q.f){ if(!Foes.list.includes(q.f)||q.f.hp<=0)drop(q.f); continue; } const d=dist(q.x,q.z); if(d>70||t-q.t>240&&d>20){ lose(q); continue; } if(d<1.25&&t-q.t>.35&&q.y<player.y+2.6){ if(!q.good){ lose(q); continue; } L.give(q.k,1,{force:true}); Feel.hear('take',null); got(q.k); lose(q); } } }
  let sum={}, sumT=0; const got=k=>{ if(P.now()-sumT>1.2)sum={}; sumT=P.now(); sum[k]=(sum[k]||0)+1; HUD.pop(L.listing(Object.keys(sum).map(i=>sum[i]+' '+L.plural(sum[i],i==='bolt'?'bolt':'knife',i==='bolt'?'bolts':'knives'))),'#cfd8de'); };
  Ext.clear.push(()=>clear()); Ext.out.Feel=Feel;
  return Ext.out.Shots={send,tick,clear,drop,air,stuck,make:k=>MAKE[k]()};
})();
