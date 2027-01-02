// ---- the north road, in the rain -----------------------------------------------------------------
// How a life begins, seen rather than told: the last half mile to the gate, what
// happens on it, and who comes for you. Under a minute, in the real streets, and
// any key ends it. Nothing here is alive yet: the life is written when the clerk
// opens his book, so whatever happens before that costs nobody anything.
const Opening=(()=>{
  const {M,mat,glow,box,cyl,mesh,group}=Prop, cam=E.camera, V3=THREE.Vector3;
  const calm=!!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  const clamp=L.clamp, ease=k=>{ k=clamp(k,0,1); return k*k*k*(k*(k*6-15)+10); }, span=(t,a,b)=>clamp((t-a)/(b-a),0,1), mix=(a,b,k)=>a+(b-a)*k, mix3=(a,b,k)=>[mix(a[0],b[0],k),mix(a[1],b[1],k),mix(a[2],b[2],k)];
  // Up over a, held, and down again over b. What every line of text is lit by.
  const lit=(t,from,to,a=.7,b=.6)=>Math.min(ease((t-from)/a),ease((to-t)/b));

  // ---- its own sounds, on one string, so that a key can cut them all
  const Snd=(()=>{
    let B=null, pad=null; const X=P.sound, live=()=>X.ctx&&X.ctx.state==='running'&&X.on;
    function bus(){ if(!live())return null; if(!B||B.context!==X.ctx){ B=X.ctx.createGain(); B.connect(X.master); } return B; }
    const at=p=>{ if(!p)return bus(); const n=P.soundPanner(p.x,p.y??1,p.z,4,1.1,true); n.connect(bus()); setTimeout(()=>{ try{ n.disconnect(); }catch{} },7000); return n; };
    function tone(f,d,dur,level,type='sine',to=null,p=null,soft=.006){ if(!bus())return; const c=X.ctx,o=c.createOscillator(),g=c.createGain(),w=c.currentTime+d; o.type=type; o.frequency.setValueAtTime(f,w); if(to)o.frequency.exponentialRampToValueAtTime(to,w+dur); g.gain.setValueAtTime(0,w); g.gain.linearRampToValueAtTime(level,w+soft); g.gain.exponentialRampToValueAtTime(.0005,w+dur); o.connect(g); g.connect(at(p)); o.start(w); o.stop(w+dur+.05); }
    function hiss(f,d,dur,level,q=1.2,p=null,to=null){ if(!bus())return; const c=X.ctx,w=c.currentTime+d,n=P.soundNoise(X.noise,w,dur,false),b=c.createBiquadFilter(),g=c.createGain(); b.type='bandpass'; b.frequency.setValueAtTime(f,w); if(to)b.frequency.exponentialRampToValueAtTime(to,w+dur); b.Q.value=q; g.gain.setValueAtTime(0,w); g.gain.linearRampToValueAtTime(level,w+Math.min(.03,dur*.3)); g.gain.exponentialRampToValueAtTime(.0006,w+dur); n.connect(b); b.connect(g); g.connect(at(p)); }
    const CUES={
      step:()=>{ hiss(330+Math.random()*120,0,.13,.5,.8); hiss(2600,.03,.16,.09,.6); },
      wheel:p=>{ tone(640+Math.random()*60,0,.22,.035,'triangle',900,p,.05); hiss(180,.1,.2,.4,.8,p); }, bump:p=>{ hiss(140,0,.18,.8,.8,p); hiss(700,.02,.09,.2,2,p); },
      fall:()=>{ hiss(110,0,.42,1.3,.7); tone(70,0,.5,.5,'sine',34); hiss(1800,.05,.5,.3,.5); }, heart:k=>{ tone(56,0,.18,.6*k,'sine',38); tone(50,.26,.22,.42*k,'sine',34); },
      breath:()=>{ hiss(700,0,.8,.13,.7,null,1500); hiss(900,1.0,1.1,.1,.7,null,420); }, latch:p=>{ hiss(480,0,.14,.6,2,p); hiss(240,.16,.5,.35,1,p,170); },
      // in, through, and drawn up tight
      needle:()=>{ hiss(3800,0,.035,.5,5); tone(1900,0,.04,.035,'square'); hiss(2300,.12,.34,.16,2.4,null,5200); hiss(900,.44,.07,.22,3); },
      tick:()=>{ hiss(1500,0,.05,.34,5); hiss(900,.07,.06,.4,4); tone(784,.1,.5,.05,'triangle',null,null,.01); tone(1175,.19,.8,.05,'triangle',null,null,.01); }, slip:()=>{ hiss(3000,0,.16,.1,.7); tone(587,.05,.4,.022,'triangle'); }
    };
    // One low chord that leans on the pictures. It never becomes a tune.
    function drone(notes,level,secs=2){ if(!bus())return; const c=X.ctx,w=c.currentTime; if(!pad){ const g=c.createGain(),f=c.createBiquadFilter(); g.gain.value=0; f.type='lowpass'; f.frequency.value=260; f.connect(g); g.connect(bus()); pad={g,f,o:[0,1,2,3].map(i=>{ const o=c.createOscillator(),k=c.createGain(); o.type=i%2?'triangle':'sawtooth'; o.frequency.value=notes[i]||55; o.detune.value=(i-1.5)*7; k.gain.value=i>1?.35:.5; o.connect(k); k.connect(f); o.start(); return o; })}; }
      pad.o.forEach((o,i)=>o.frequency.setTargetAtTime(notes[i],w,secs*.35)); pad.g.gain.setTargetAtTime(level,w,secs*.4); pad.f.frequency.setTargetAtTime(level>.07?520:260,w,secs*.6); }
    function hush(secs=.12){ if(pad){ const p=pad; pad=null; p.g.gain.cancelScheduledValues(0); if(X.ctx)p.g.gain.setTargetAtTime(0,X.ctx.currentTime,secs); setTimeout(()=>{ for(const o of p.o)try{ o.stop(); }catch{} p.g.disconnect(); },secs*8000+100); } if(B){ const b=B; B=null; if(X.ctx)b.gain.setTargetAtTime(0,X.ctx.currentTime,secs*.6); setTimeout(()=>b.disconnect(),secs*6000+200); } }
    return {play:(id,a)=>{ if(live())try{ CUES[id](a); }catch(e){ console.error(e); } },drone:(...a)=>{ try{ drone(...a); }catch(e){ console.error(e); } },hush};
  })();

  // ---- what is laid over the picture. Everything is lit by the clock of the
  // sequence and not by the page's own, so it can be stopped and looked at.
  const stage=el('<div id="opStage" aria-live="polite"><div class="op-lids"></div><div class="op-vig"></div><div class="op-black"></div><canvas class="op-seam" width="300" height="120"></canvas><div class="op-card"><b></b><span></span></div><div class="op-bar op-top"></div><div class="op-bar op-foot"><i>'+(P.isTouch?'tap to skip this':'any key skips this')+'</i></div><div class="op-bill"></div></div>');
  document.body.append(stage); const [lids,vig,black,seam,card,top_,foot,bill]=stage.children, big=card.firstChild, small=card.lastChild, hintEl=foot.firstChild, sg=seam.getContext('2d');
  const show=(e,v)=>{ const s=v<=.002?'0':String(Math.round(v*1000)/1000); if(e.style.opacity!==s){ e.style.opacity=s; e.style.visibility=s==='0'?'hidden':'visible'; } };
  function bars(k){ const y='scaleY('+k.toFixed(3)+')'; if(top_.style.transform!==y){ top_.style.transform=y; foot.style.transform=y; } }
  let cardIs=null; function say_(c,v){ if(c!==cardIs){ cardIs=c; if(c){ big.textContent=c.big||''; small.textContent=c.small||''; card.className='op-card'+(c.cls?' '+c.cls:''); } } show(card,c?v:0); }
  // Eyelids: 0 shut, 1 open. A soft edge that comes up from both sides at once.
  function eyes(k){ if(k>=1){ show(lids,0); return; } show(lids,1); const o=ease(k)*86; lids.style.background='radial-gradient(ellipse 92% '+Math.max(.1,o).toFixed(1)+'% at 50% 50%,transparent 0 46%,rgba(4,3,8,.9) 82%,#040308 100%)'; }
  const blur=v=>{ const c=E.renderer.domElement, s=v>.05?'blur('+v.toFixed(1)+'px)':''; if(c.style.filter!==s)c.style.filter=s; };
  // Somebody sewing, small and pale, in the dark. t is seconds since the first stitch.
  const STITCH=.74, HOLES=8; function sew(t){ sg.clearRect(0,0,300,120); if(t<0)return; const X=i=>44+i*27, Y=i=>60+Math.sin(i*1.3)*4+(i%2?-15:15), seamY=x=>60+Math.sin(x*.05)*3; sg.lineCap='round'; sg.strokeStyle='#4a2428'; sg.lineWidth=3; sg.beginPath(); for(let x=30;x<=262;x+=6)sg[x===30?'moveTo':'lineTo'](x,seamY(x)); sg.stroke();
    const i=Math.min(HOLES,Math.floor(t/STITCH)), k=i>=HOLES?1:t/STITCH-i; sg.strokeStyle='#d8cfb8'; sg.lineWidth=2; for(let j=0;j<i&&j<HOLES-1;j++){ const pull=j===i-1?1-ease(k*3)*.5:.5; sg.beginPath(); sg.moveTo(X(j),Y(j)); sg.quadraticCurveTo((X(j)+X(j+1))/2+8*pull,(Y(j)+Y(j+1))/2-14*(pull-.5),X(j+1),Y(j+1)); sg.stroke(); }
    if(i<HOLES){ const up=ease(k*1.6), nx=X(i)+22*up, ny=mix(Y(i)+(i%2?34:-34)*(1-ease(k*3)),Y(i)+(i%2?-30:30),ease((k-.3)*1.7)); sg.beginPath(); sg.moveTo(X(i),Y(i)); if(k>.3)sg.quadraticCurveTo(X(i)+16,Y(i)+(i%2?8:-8),nx,ny); sg.stroke(); sg.strokeStyle='#eef2ff'; sg.lineWidth=2.4; sg.beginPath(); const a=(i%2?-1.15:1.15)+k*.5; sg.moveTo(nx,ny); sg.lineTo(nx+Math.cos(a)*17,ny+Math.sin(a)*17); sg.stroke(); } }

  // ---- who is in it. Built the first time, taken off the street afterwards.
  let cast_=null;
  function troupe(){ if(cast_){ if(cast_.off){ cast_.off=false; for(const g of cast_.all)scene.add(g); if(cast_.bell?.b)Beasts.show(cast_.bell.b); } return cast_; } const A=cast_={}; const wood=M.wood, iron=mat(0x34323a,{metalness:.5,roughness:.5}), linen=mat(0x8d877a,{side:THREE.DoubleSide,roughness:1}), skin=mat(0xa58a78);
    // The cart, and what is on it. It goes toward its own +z.
    const cart=A.cart=group(box(.98,.07,2.2,wood,0,.8,0),box(.05,.2,2.2,wood,-.48,.9,0),box(.05,.2,2.2,wood,.48,.9,0),box(.98,.2,.05,wood,0,.9,-1.09),box(.06,.06,1.5,wood,-.42,.84,1.7),box(.06,.06,1.5,wood,.42,.84,1.7),box(.9,.05,.05,wood,0,.86,2.4),cyl(.035,.035,1.3,6,iron,0,.52,0)); cart.children[7].rotation.z=Math.PI/2;
    A.wheels=[-.62,.62].map(x=>{ const w=group(mesh(new THREE.TorusGeometry(.47,.045,6,16),iron)); w.children[0].rotation.y=Math.PI/2; for(let i=0;i<4;i++){ const s=box(.04,.9,.05,wood,0,0,0); s.rotation.x=i*Math.PI/4; w.add(s); } w.position.set(x,.52,0); cart.add(w); return w; });
    // A sheet over somebody: high at the head, the chest, the knees and the feet.
    const cloth=new THREE.PlaneGeometry(1.06,2.2,12,26), p=cloth.attributes.position, hump=(z,c,w,h)=>h*Math.exp(-((z-c)**2)/w); for(let i=0;i<p.count;i++){ const x=p.getX(i), z=p.getY(i), a=Math.abs(x)/.53, up=hump(z,.86,.018,.3)+hump(z,.36,.1,.27)+hump(z,-.3,.1,.19)+hump(z,-.92,.014,.27); const fold=Math.sin(z*17+x*9)*.012+Math.sin(x*23)*.01; p.setXYZ(i,x,Math.max(.02,up*Math.max(0,1-a*a*1.25)+.05*(1-a)+fold),z); } cloth.computeVertexNormals(); const sheet=mesh(cloth,linen,0,.86,-.02); sheet.scale.x=.94; A.sheet=sheet; cart.add(sheet);
    // One arm has not been told.
    const arm=A.arm=new THREE.Group(); arm.position.set(.46,.94,.3); arm.add(cyl(.05,.042,.44,6,mat(0x37404a),.03,-.2,0),cyl(.034,.03,.12,6,skin,.03,-.46,0),box(.05,.13,.09,skin,.03,-.57,0),box(.03,.08,.02,skin,.03,-.66,-.02),box(.03,.08,.02,skin,.03,-.66,.02)); cart.add(arm);
    const lan=(hung)=>{ const iron=glow(0x17151a), g=group(box(.17,.23,.17,glow(0xffb95e),0,0,0),box(.21,.03,.21,iron,0,.13,0),box(.21,.03,.21,iron,0,-.13,0),box(.025,.25,.025,iron,.09,0,.09),box(.025,.25,.025,iron,-.09,0,.09),box(.025,.25,.025,iron,.09,0,-.09),box(.025,.25,.025,iron,-.09,0,-.09)); const h=mesh(new THREE.TorusGeometry(.06,.008,5,12),iron,0,.19,0); g.add(h); if(hung){ g.position.set(-.5,1.24,1.02); cart.add(cyl(.02,.02,.75,5,iron,-.5,1.15,1.1),g); } else scene.add(g); return g; };
    A.lamp=lan(true); A.hand=lan(false); A.men=[['a porter of the north road',3,0x3a332b],['another porter',1,0x2d3540]].map(([n,species,robe])=>{ const f=Figures.make(n,{species,robe}); const hat=group(cyl(.0,.3,.17,9,mat(0x211e1a),0,.0,0),cyl(.3,.33,.03,9,mat(0x211e1a),0,-.09,0)); f.parts.headPivot.add(hat); f.hat=hat; f.carry=true; return f; });
    A.you=Figures.make('whoever you were',{species:2,robe:0x37404a}); A.bell=Toller.build(); scene.add(cart);
    // Rain near enough to be wet. The city's own falls further off.
    const N=520, pos=new Float32Array(N*6), r=L.rng(41); A.drop=[]; for(let i=0;i<N;i++)A.drop.push([r()*2-1,r(),r()*2-1,.7+r()*.6]); const geo=new THREE.BufferGeometry(); geo.setAttribute('position',new THREE.BufferAttribute(pos,3)); A.rain=new THREE.LineSegments(geo,new THREE.LineBasicMaterial({color:0xa9c0f0,transparent:true,opacity:.26,depthWrite:false})); A.rain.frustumCulled=false; scene.add(A.rain);
    A.all=[cart,A.hand,A.men[0].g,A.men[1].g,A.you.g,A.bell.g,A.rain]; for(const g of A.all)g.visible=false; return A; }
  function light(){ const A=cast_; A.l1=Prop.lamp(A.cart,0xffae58,.4,11,-.5,1.5,1.3); A.l2=Prop.lamp(A.hand,0xffb566,.7,12,0,.1,0); }
  function strike(){ const A=cast_; if(!A)return; for(const l of [A.l1,A.l2])if(l){ l.intensity=0; l.visible=false; } P.dropLamps(A.cart); P.dropLamps(A.hand); for(const l of [A.l1,A.l2])l?.parent?.remove(l); if(A.bell?.b)Beasts.hide(A.bell.b); for(const g of A.all){ g.visible=false; scene.remove(g); } A.off=true; }
  function rainAt(t,x,y,z,on_){ const A=cast_, L_=A.rain; L_.visible=on_; if(!on_)return; const p=L_.geometry.attributes.position, a=p.array, H=9, R=9; for(let i=0;i<A.drop.length;i++){ const [u,v,w,s]=A.drop[i], f=((v-t*1.75*s)%1+1)%1, k=i*6, wy=y-3+f*H, wx=((u*R-x*1)%(2*R)+3*R)%(2*R)-R+x, wz=((w*R-z*1)%(2*R)+3*R)%(2*R)-R+z; a[k]=wx; a[k+1]=wy; a[k+2]=wz; a[k+3]=wx+.05; a[k+4]=wy+.42*s; a[k+5]=wz-.03; } p.needsUpdate=true; }
  // Pushes the cart, with a man at each end of it, to (x, z). gone: how far it has rolled.
  function haul(x,z,yaw,gone,going,t,bowed=0){ const A=cast_, c=A.cart, y=P.surfaceAt(x,z), s=Math.sin(yaw), k=Math.cos(yaw), rock=going?Math.sin(gone*5.2)*.012:0; c.visible=true; c.position.set(x,y,z); c.rotation.set(rock,yaw,rock*.7,'YXZ'); for(const w of A.wheels)w.rotation.x=gone/.5; A.arm.rotation.set(Math.sin(gone*2.6)*.16*going,0,.12+Math.sin(gone*1.9)*.05); A.lamp.rotation.z=Math.sin(t*2.6)*.12*(.3+going);
    [2.45,-1.62].forEach((d,i)=>{ const f=A.men[i], mx=x+s*d, mz=z+k*d; Figures.put(f,mx,P.surfaceAt(mx,mz)+Math.abs(Math.sin(gone*2.4+i))*.03*going,mz,yaw); Figures.stride(f,gone*2.4+i*1.4,going*.85); const q=f.parts, a=i?-.72:.34; q.leftArm.rotation.x=q.rightArm.rotation.x=a; f.g.rotation.x=(i?.1:.12)*going; q.headPivot.rotation.x=bowed*.62; q.headPivot.rotation.y=-.5*bowed; }); }
  // The one with the bell. ring: 0 to 1, how hard it is shaking it.
  function tolls(x,z,yaw,t,o={}){ const m=cast_.bell, q=o.ring||0; m.g.visible=true; m.g.position.set(x,P.surfaceAt(x,z)+Math.abs(Math.sin(t*2.1))*.04,z); m.g.rotation.y=yaw; m.head.rotation.set(o.nod||.06,o.turn||0,Math.sin(t*.8)*.06+Math.sin(t*19)*q*.2); m.left.rotation.x=o.reach?-o.reach:Math.sin(t*1.7)*.14; m.right.rotation.x=-1.05+Math.sin(t*22)*q*.22-(o.lift||0); m.hand.rotation.x=Math.sin(t*24)*q*.9; }
  // The candle the clerk has brought to see what he is billing for.
  let wick=null; function candle(on_){ if(on_&&!wick){ wick=new THREE.Group(); scene.add(wick); Prop.lamp(wick,0xffc489,.34,5,-271.0,1.75,-110.5); } else if(!on_&&wick){ const l=wick.children[0]; l.intensity=0; l.visible=false; P.dropLamps(wick); scene.remove(wick); wick=null; } }
  const bellAt=(x,z,level)=>Sound.handbell({x,y:1.7,z},level);
  // How hard it is ringing at t, for strokes at these times.
  const strokes=(t,list)=>{ let v=0; for(const s of list)if(t>=s&&t<s+.75)v=Math.max(v,1-(t-s)/.75); return v; };

  function look(p,to,roll=0,fov=50){ cam.position.set(...p); cam.up.set(0,1,0); cam.lookAt(...to); if(roll)cam.rotateZ(roll); if(cam.fov!==fov)E.lens(fov); }
  // Where a head turned by yaw and tipped by pitch is looking, from p.
  const ahead=(p,yaw,pitch)=>[p[0]-Math.sin(yaw)*Math.cos(pitch)*10,p[1]+Math.sin(pitch)*10,p[2]-Math.cos(yaw)*Math.cos(pitch)*10];
  return {Snd,stage,lids,vig,black,seam,card,bill,hintEl,show,bars,say_,eyes,blur,sew,STITCH,HOLES,troupe,light,strike,candle,rainAt,haul,tolls,bellAt,strokes,look,ahead,lit,ease,span,mix,mix3,calm,get cast(){ return cast_; }};
})();
