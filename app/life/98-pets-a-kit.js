// ---- animals, built ----------------------------------------------------------------------------
// Seven of them, each cut from a few dozen facets and one material. Feet are
// planted: a foot that is down stays where it is in the world until the body has
// gone far enough past it to need another step, and the leg bends to suit. So
// nothing skates, whatever the speed, the slope or the turn.
const PetKit=(()=>{
  const V3=THREE.Vector3, M4=THREE.Matrix4, TAU=Math.PI*2, {clamp}=L;
  const skin=new THREE.MeshStandardMaterial({vertexColors:true,flatShading:true,roughness:.88,side:THREE.DoubleSide,emissive:0x0b0b12});
  const sheen=new THREE.MeshStandardMaterial({vertexColors:true,flatShading:true,roughness:.42,metalness:.12,side:THREE.DoubleSide,emissive:0x0c0c16});
  const bronze=new THREE.MeshStandardMaterial({vertexColors:true,flatShading:true,roughness:.44,metalness:.45,side:THREE.DoubleSide,emissive:0x120d06});
  // The city is lit from lamps and leaves everything else to the dark. An animal
  // at your feet has to read, so its own colour carries a little of its light, and
  // the sky a little of its edge.
  for(const [m,own,edge] of [[skin,.17,.2],[sheen,.3,.34],[bronze,.24,.22]]){ m.onBeforeCompile=s=>{ s.uniforms.uRim={value:new THREE.Vector2(own,edge)}; s.fragmentShader='uniform vec2 uRim;\n'+s.fragmentShader; s.fragmentShader=s.fragmentShader.replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\ntotalEmissiveRadiance+=vColor.rgb*uRim.x+vec3(.30,.34,.62)*pow(1.-abs(dot(normalize(vViewPosition),normal)),3.)*uRim.y;'); }; m.customProgramCacheKey=()=>'pets'; }
  const black=new THREE.MeshBasicMaterial({color:0x07060a}), white=new THREE.MeshBasicMaterial({color:0xf4f0e2});
  const eyes={}; const eyeMat=c=>eyes[c]||(eyes[c]=new THREE.MeshBasicMaterial({color:c}));
  const lerp=(a,b,k)=>a+(b-a)*k, near=(a,b,k)=>a+(b-a)*Math.min(1,k), smooth=k=>{ k=clamp(k,0,1); return k*k*(3-2*k); }, turn=(a,b)=>Math.atan2(Math.sin(b-a),Math.cos(b-a));
  // ---- cutting shapes
  // Everything is triangles with a colour each, laid into one mesh a moving part.
  function sculpt(){
    const pos=[], col=[], c=new THREE.Color(); let seed=1;
    const q={pos,col};
    q.tri=(a,b,d,k)=>{ seed=(seed*16807)%2147483647; const j=.93+.14*(seed/2147483647); c.set(k); for(const p of [a,b,d]){ pos.push(p[0],p[1],p[2]); col.push(c.r*j,c.g*j,c.b*j); } return q; };
    q.quad=(a,b,d,e,k)=>q.tri(a,b,d,k).tri(a,d,e,k);
    // A skin over rings. axis z: [z, y, half width, half height, x]; axis y: [y, z, half width, half depth, x].
    // k is a colour, or says one for each facet from where it is.
    q.loft=(rings,n,k,axis='z',spin=.5)=>{ const R=rings.map(([u,v,w,h,x=0])=>Array.from({length:n},(_,i)=>{ const a=(i+spin)/n*TAU, X=x+Math.cos(a)*w, H=Math.sin(a)*h; return axis==='z'?[X,v+H,u]:[X,u,v+H]; }));
      const hue=typeof k==='function'?(a,b,d,i,s)=>k((a[0]+b[0]+d[0])/3,(a[1]+b[1]+d[1])/3,(a[2]+b[2]+d[2])/3,i,Math.sin((s+spin+.5)/n*TAU)):()=>k;
      for(let i=0;i<R.length-1;i++)for(let s=0;s<n;s++){ const a=R[i][s],b=R[i][(s+1)%n],d=R[i+1][(s+1)%n],e=R[i+1][s]; const h=hue(a,b,d,i,s); q.tri(a,b,d,h).tri(a,d,e,h); }
      for(const [ring,i] of [[R[0],0],[R[R.length-1],R.length-1]]){ const m=ring.reduce((o,p)=>[o[0]+p[0]/n,o[1]+p[1]/n,o[2]+p[2]/n],[0,0,0]); for(let s=0;s<n;s++)q.tri(m,ring[s],ring[(s+1)%n],hue(m,ring[s],ring[(s+1)%n],i,s)); } return q; };
    q.box=(w,h,d,x,y,z,k,ry=0,rx=0,rz=0)=>{ const e=new THREE.Euler(rx,ry,rz), P=[]; for(const sx of [-1,1])for(const sy of [-1,1])for(const sz of [-1,1]){ const v=new V3(sx*w/2,sy*h/2,sz*d/2).applyEuler(e); P.push([v.x+x,v.y+y,v.z+z]); } for(const [a,b,d2,f] of [[0,1,3,2],[4,6,7,5],[0,4,5,1],[2,3,7,6],[0,2,6,4],[1,5,7,3]])q.quad(P[a],P[b],P[d2],P[f],k); return q; };
    // A spike from a to b: a tuft, a claw, an ear.
    q.spike=(a,b,r,n,k,flat=1)=>{ const d=new V3(b[0]-a[0],b[1]-a[1],b[2]-a[2]).normalize(), u=new V3(Math.abs(d.y)>.9?1:0,Math.abs(d.y)>.9?0:1,0).cross(d).normalize(), v=u.clone().cross(d); const R=Array.from({length:n},(_,i)=>{ const t=i/n*TAU, A=Math.cos(t)*r,B=Math.sin(t)*r*flat; return [a[0]+u.x*A+v.x*B,a[1]+u.y*A+v.y*B,a[2]+u.z*A+v.z*B]; }); for(let i=0;i<n;i++)q.tri(R[i],R[(i+1)%n],b,k).tri(a,R[(i+1)%n],R[i],k); return q; };
    q.poly=(pts,k)=>{ for(let i=1;i<pts.length-1;i++)q.tri(pts[0],pts[i],pts[i+1],typeof k==='function'?k(i):k); return q; };
    q.mesh=(parent,m=skin)=>{ const g=new THREE.BufferGeometry(); g.setAttribute('position',new THREE.BufferAttribute(new Float32Array(pos),3)); g.setAttribute('color',new THREE.BufferAttribute(new Float32Array(col),3)); g.computeVertexNormals(); const o=new THREE.Mesh(g,m); o.castShadow=true; o.receiveShadow=true; if(parent)parent.add(o); return o; };
    return q; }
  const joint=(parent,x=0,y=0,z=0,order)=>{ const g=new THREE.Group(); g.position.set(x,y,z); if(order)g.rotation.order=order; if(parent)parent.add(g); return g; };
  // An eye that can shut: a disc of colour, a pupil, a glint.
  const discs={}, disc=(r,n)=>discs[r+'|'+n]||(discs[r+'|'+n]=new THREE.CircleGeometry(r,n));
  function eye(parent,x,y,z,ry,r,colour,pupil='round',rx=0){ const e=joint(parent,x,y,z,'YXZ'); e.rotation.set(rx,ry,0); const rim=new THREE.Mesh(disc(+(r*1.28).toFixed(4),8),black), i=new THREE.Mesh(disc(r,8),eyeMat(colour)), p=new THREE.Mesh(disc(+(r*(pupil==='all'?.92:.6)).toFixed(4),8),black), s=new THREE.Mesh(disc(+(r*.24).toFixed(4),4),white); i.position.z=.002; p.position.z=.004; s.position.set(r*.3*Math.sign(ry||1)*-1,r*.36,.006); if(pupil==='slit')p.scale.x=.42; if(pupil==='bar')p.scale.y=.42; e.add(rim,i,p,s); e.userData={pupil:p,kind:pupil}; return e; }
  // ---- legs
  const tmp=new M4(), inv=new M4(), v=new V3(), v2=new V3();
  function leg(o){ const hip=joint(o.on,o.x,o.y,o.z,'ZXY'), knee=joint(hip,0,-o.a,0), foot=joint(knee,0,-o.b,0); o.upper&&o.upper.mesh(hip,o.m||skin); o.lower&&o.lower.mesh(knee,o.m||skin); o.toe&&o.toe.mesh(foot,o.m||skin);
    return {hip,knee,foot,a:o.a,b:o.b,bend:o.bend||1,on:o.on,chain:o.chain,home:[o.hx??o.x,o.hz],sole:o.sole||.02,set:o.set||0,wx:0,wy:0,wz:0,sw:0,T:.2,fx:0,fz:0,fy:0,was:0,off:o.off||0,hind:!!o.hind,toeOut:o.toeOut||0}; }
  // Where the foot is wanted is told in the world; the leg is hung on a moving body.
  function reachFor(R,l){ const c=Math.cos(R.yaw), s=Math.sin(R.yaw), dx=l.wx-R.x, dz=l.wz-R.z; v.set(dx*c-dz*s,l.wy-R.y+l.sole,dx*s+dz*c).divideScalar(R.size);
    let tilt=0; l.on.updateMatrix(); if(l.chain){ l.chain.updateMatrix(); tmp.multiplyMatrices(l.chain.matrix,l.on.matrix); tilt=l.chain.rotation.x+l.on.rotation.x; } else { tmp.copy(l.on.matrix); tilt=l.on.rotation.x; }
    v.applyMatrix4(inv.copy(tmp).invert()); v.sub(l.hip.position); const flat=Math.hypot(v.x,v.y), D=clamp(Math.hypot(flat,v.z),Math.abs(l.a-l.b)+.004,l.a+l.b-.002);
    const side=Math.atan2(v.x,-v.y), fore=Math.atan2(-v.z,Math.max(.001,flat)), A=Math.acos(clamp((l.a*l.a+D*D-l.b*l.b)/(2*l.a*D),-1,1)), K=Math.PI-Math.acos(clamp((l.a*l.a+l.b*l.b-D*D)/(2*l.a*l.b),-1,1));
    l.hip.rotation.set(fore+A*l.bend,0,Math.abs(side)<1.2?side:0); l.knee.rotation.x=-K*l.bend; const lift=l.sw>0?Math.sin(Math.PI*Math.min(1,l.sw)):0; l.foot.rotation.set(-(l.hip.rotation.x+l.knee.rotation.x+tilt)+lift*(l.toeLift??.7),l.toeOut,0); }
  // One tick of walking. G: how long a stride is at this speed, how much of it a
  // foot is down for, how high it lifts. dz, dx: where the pose wants the feet.
  function walk(R,st,dt,G,foot){ const sp=Math.hypot(st.vx,st.vz), going=sp>.14, c=Math.cos(R.yaw), s=Math.sin(R.yaw), cyc=G.cycle(sp), duty=G.duty(sp); if(going)R.ph=(R.ph+sp*dt/cyc)%1; let swinging=0; for(const l of R.legs)if(l.sw>0)swinging++;
    for(let i=0;i<R.legs.length;i++){ const l=R.legs[i], P=R.pose, hx=(l.home[0]+(l.hind?P.hx:P.fx)*Math.sign(l.home[0]||1))*R.size, hz=(l.home[1]+(l.hind?P.hz:P.fz))*R.size; const wx=R.x+hx*c+hz*s, wz=R.z-hx*s+hz*c;
      if(st.air){ l.wx=near(l.wx,wx,dt*16); l.wz=near(l.wz,wz,dt*16); l.wy=near(l.wy,R.y+(G.tuck||.06)*R.size,dt*16); l.sw=0; l.hung=true; reachFor(R,l); continue; }
      if(l.hung||st.perch){ l.hung=false; l.wx=wx; l.wz=wz; l.wy=R.y; l.sw=0; if(st.perch){ reachFor(R,l); continue; } }
      if(l.sw>0){ l.sw+=dt/l.T; const k=Math.min(1,l.sw), rest=l.T*(1-k), ahead=going?rest+duty*cyc/sp*.5:0, tx=wx+st.vx*ahead, tz=wz+st.vz*ahead, e=smooth(k); l.wx=lerp(l.fx,tx,e); l.wz=lerp(l.fz,tz,e); const lift=(going?G.lift(sp):G.lift(0)*.55)*R.size; l.wy=lerp(l.fy,R.y,e)+Math.sin(Math.PI*k)*lift; if(k>=1){ l.sw=0; l.wy=R.y; foot&&foot(l,sp); } }
      else { const off=Math.hypot(l.wx-wx,l.wz-wz); let lift=false; const p=(R.ph+G.off(i,sp))%1; if(going){ lift=p>=duty&&l.was<duty||off>Math.max(cyc*duty*.62,.05*R.size)+.02; l.T=clamp((1-duty)*cyc/sp,.06,.34); } else { lift=off>.045*R.size&&swinging<(R.legs.length>2?2:1); l.T=G.fidget||.17; } l.was=p;
        if(lift){ l.sw=.001; l.fx=l.wx; l.fz=l.wz; l.fy=l.wy; swinging++; } else l.wy=near(l.wy,R.y,dt*14); }
      if(P.r>1.2){ const u=R.t*2.2+i*1.7; l.hip.rotation.set((l.hind?.5:-.7)+Math.sin(u)*.18,0,l.home[0]*2); l.knee.rotation.x=-1.25+Math.sin(u+1)*.2; l.foot.rotation.set(.5,0,0); continue; }
      reachFor(R,l); } }
  const plant=R=>{ const c=Math.cos(R.yaw), s=Math.sin(R.yaw); for(const l of R.legs){ const x=l.home[0]*R.size,z=l.home[1]*R.size; l.wx=R.x+x*c+z*s; l.wz=R.z-x*s+z*c; l.wy=R.y; l.sw=0; l.hung=false; } };
  // ---- what every one of them has: a place, a pose that eases into the next, eyes
  const shade=(()=>{ let m=null, g=null; return size=>{ if(!m){ const {t}=Prop.canvas(32,32,k=>{ const r=k.createRadialGradient(16,16,2,16,16,15); r.addColorStop(0,'rgba(0,0,0,.62)'); r.addColorStop(.55,'rgba(0,0,0,.34)'); r.addColorStop(1,'rgba(0,0,0,0)'); k.fillStyle=r; k.fillRect(0,0,32,32); }); m=new THREE.MeshBasicMaterial({map:t,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2}); g=new THREE.PlaneGeometry(1,1); g.rotateX(-Math.PI/2); } const o=new THREE.Mesh(g,m); o.renderOrder=1; o.scale.set(size[0],1,size[1]); o.position.y=.015; return o; }; })();
  function base(k,size,poses,shadow){ const g=new THREE.Group(); g.visible=false; const blob=shade(shadow); g.add(blob); const R={k,g,size,x:0,y:0,z:0,yaw:0,ph:0,legs:[],eyes:[],lids:1,blinkAt:0,blink:0,poses,pose:{fx:0,fz:0,hx:0,hz:0,...poses.stand},hy:0,hp:0,blob,joy:0,fear:0,anger:0,alert:0,wet:0,t:0}; g.scale.setScalar(size); return R; }
  const ease=(R,name,dt,rate=7)=>{ const want=R.poses[name]||R.poses.stand, k=Math.min(1,dt*rate); for(const q in R.pose)R.pose[q]+=((want[q]||0)-R.pose[q])*k; };
  function place(R,st){ R.x=st.x; R.y=st.y; R.z=st.z; R.yaw=st.yaw; R.g.position.set(st.x,st.y,st.z); R.g.rotation.y=st.yaw; }
  function feel(R,st,dt){ R.t+=dt; for(const q of ['joy','fear','anger','alert'])R[q]=near(R[q],st[q]||0,dt*5);
    // eyes: blinking, half shut with pleasure, shut in sleep
    if(R.t>R.blinkAt){ R.blinkAt=R.t+1.4+Math.random()*4.5; R.blink=1; } R.blink=Math.max(0,R.blink-dt*7); const open=st.asleep?.06:clamp((1-R.blink)*(1-(st.bliss||0)*.72)*(1+R.fear*.15),.06,1.15); R.lids=near(R.lids,open,dt*(st.asleep?4:26)); for(const e of R.eyes)e.scale.y=R.lids; }
  // Head to a point in the world, as far as a neck goes. hy, hp: yaw and pitch, eased.
  function gaze(R,st,dt,hx,hy,hz,maxYaw=1.25){ let y=0,p=0; if(st.look&&!st.asleep){ const dx=st.look[0]-R.x, dz=st.look[2]-R.z, dy=st.look[1]-(R.y+hy*R.size), d=Math.hypot(dx,dz)||.01; y=turn(R.yaw,Math.atan2(dx,dz)); if(Math.abs(y)>2.3)y=0; else y=clamp(y,-maxYaw,maxYaw); p=clamp(-Math.atan2(dy,d),-.85,.75); } R.hy=near(R.hy,y,dt*(st.quick||6)); R.hp=near(R.hp,p,dt*(st.quick||6)); }

  // ---- four feet: the dog (three of them) and the cat ---------------------------------------------
  const hue=(top,under,edge=-.35)=>(x,y,z,i,s)=>s<edge?under:top;
  const QUAD={
    dog:{size:1,Y:.5,shadow:[.62,1.05]}, cat:{size:1,Y:.262,shadow:[.32,.6]} };
  function dog(){
    const coat=0x73563c, dark=0x453226, pale=0xb99a70, cream=0xdccaa2, nose=0x17131a;
    const S={stand:{y:0,p:0,w:0,wy:0,r:0,n:0,ny:0,h:0,fx:0,fz:0,hx:0,hz:0,t:0,ty:0},
      sit:{y:-.005,p:-.6,w:-.34,wy:0,r:0,n:.42,ny:0,h:0,fx:.0,fz:-.05,hx:.045,hz:.2,t:-1.0,ty:.3,drop:.0},
      lie:{y:-.3,p:-.03,w:.02,wy:.12,r:0,n:-.1,ny:0,h:0,fx:.02,fz:.2,hx:.08,hz:.16,t:-.55,ty:.3},
      sleep:{y:-.325,p:.02,w:.0,wy:.78,r:.16,n:.95,ny:.85,h:.32,fx:-.02,fz:.12,hx:.03,hz:.2,t:-.5,ty:1.35},
      bow:{y:-.19,p:.42,w:-.34,wy:0,r:0,n:-.35,ny:0,h:-.1,fx:.03,fz:.2,hx:.02,hz:0,t:.75,ty:0},
      crouch:{y:-.1,p:.06,w:0,wy:0,r:0,n:.5,ny:0,h:-.05,fx:.02,fz:.05,hx:.03,hz:.03,t:-.6,ty:0},
      growl:{y:-.05,p:.05,w:0,wy:0,r:0,n:.72,ny:0,h:.05,fx:.03,fz:.04,hx:.04,hz:-.03,t:.2,ty:0},
      sniff:{y:-.05,p:.13,w:-.05,wy:0,r:0,n:1.1,ny:0,h:.62,fx:0,fz:.03,hx:0,hz:0,t:.35,ty:0},
      dig:{y:-.12,p:.3,w:-.22,wy:0,r:0,n:.75,ny:0,h:.5,fx:0,fz:.05,hx:.03,hz:0,t:.5,ty:0},
      beg:{y:.2,p:-1.12,w:-.12,wy:0,r:0,n:.95,ny:0,h:0,fx:0,fz:.1,hx:.03,hz:.33,t:-.8,ty:0},
      roll:{y:-.27,p:0,w:.1,wy:.15,r:2.5,n:-.2,ny:.2,h:0,fx:0,fz:.0,hx:0,hz:.1,t:0,ty:0}};
    const R=base('dog',1,S,[.6,1.05]), g=R.g, B=joint(g,0,.5,.2,'YXZ'); const fur=hue(coat,pale,-.45), back=(x,y,z,i,s)=>s>.55?dark:s<-.45?pale:coat;
    { const q=sculpt().loft([[.235,.03,.04,.06],[.17,.02,.115,.145],[.05,-.005,.15,.19],[-.1,0,.145,.182],[-.26,.012,.118,.142]],8,back); for(let i=0;i<5;i++){ const a=(i/4-.5)*2.3; q.spike([Math.sin(a)*.085,-.03-Math.cos(a)*.085,.185],[Math.sin(a)*.105,-.12-Math.cos(a)*.1,.15],.058,5,i%2?cream:pale,.7); } for(const s of [-1,1])for(let i=0;i<3;i++)q.spike([s*.085,-.125,.07-i*.11],[s*.07,-.215-.02*(i%2),-.02-i*.13],.066,5,i%2?coat:pale,.55); q.mesh(B); }
    // Where the left foreleg was: healed over long ago, with a whorl in the fur.
    sculpt().spike([.1,-.045,.05],[.125,-.17,.035],.066,6,coat).spike([.118,-.12,.05],[.14,-.185,.06],.03,4,cream).mesh(B);
    const W=joint(B,0,.012,-.2,'YXZ'); { const q=sculpt().loft([[.07,0,.118,.146],[-.07,0,.122,.138],[-.19,.004,.134,.145],[-.3,0,.095,.106],[-.355,.01,.04,.05]],8,back); for(const s of [-1,1])q.spike([s*.08,-.06,-.28],[s*.08,-.19,-.35],.05,4,pale); q.spike([0,-.09,-.02],[0,-.17,-.09],.06,4,pale); q.mesh(W); }
    const tail=[]; { let p=joint(W,0,.06,-.33); for(let i=0;i<4;i++){ const w=[.034,.045,.043,.03][i]; const q=sculpt().loft([[.01,0,w*.8,w*.8],[-.05,0,w,w],[-.115,0,w*.8,w*.8]],5,i>2?cream:i%2?dark:coat); q.spike([0,-.02,-.04],[0,-.095,-.12],.034,4,i>1?cream:pale); if(i===3)q.spike([0,0,-.1],[0,-.01,-.2],.03,4,cream); q.mesh(p); tail.push(p); if(i<3)p=joint(p,0,0,-.105); } }
    const N=joint(B,0,.085,.12,'YXZ'); sculpt().loft([[-.03,0,.1,.115],[.08,.0,.083,.09],[.2,.005,.07,.075],[.235,.0,.05,.055]],7,(x,y,z)=>z>.045?pale:z<-.03?dark:coat,'y').spike([0,.06,.06],[0,-.03,.15],.055,4,cream).mesh(N);
    const H=joint(N,0,.215,.015,'YXZ'); { const q=sculpt(); q.loft([[-.125,.03,.05,.055],[-.08,.037,.102,.098],[.02,.042,.112,.102],[.078,.022,.084,.076],[.108,-.004,.06,.054],[.17,-.014,.055,.046],[.205,-.012,.047,.038]],8,(x,y,z,i,s)=>z>.095?(s>.6?coat:cream):s>.72?dark:s<-.5?pale:coat); q.box(.056,.038,.032,0,.014,.208,nose); for(const s of [-1,1]){ q.spike([s*.078,-.005,.03],[s*.122,-.085,-.02],.046,4,pale); q.box(.036,.017,.024,s*.055,.108,.074,cream,0,-.3,-s*.28); } q.mesh(H); }
    const J=joint(H,0,-.03,.06); { sculpt().loft([[0,-.012,.052,.02],[.08,-.02,.044,.017],[.125,-.014,.032,.012]],6,pale).spike([0,-.02,.1],[0,-.08,.085],.03,5,cream).mesh(J); }
    const T=joint(J,0,.004,.06); sculpt().loft([[0,0,.022,.006],[.08,.002,.024,.006],[.13,-.014,.016,.005]],6,0xb8566a).mesh(T);
    R.eyes=[eye(H,.06,.06,.084,.5,.0245,0xd9973a,'round',-.12),eye(H,-.06,.06,.084,-.5,.0245,0xd9973a,'round',-.12)];
    // one ear up, one that never learned
    const EL=joint(H,.072,.112,-.022,'ZXY'), ER=joint(H,-.072,.112,-.022,'ZXY'); sculpt().loft([[0,0,.036,.02],[.055,0,.034,.014],[.09,.012,.022,.01]],5,dark,'y').mesh(EL); const ELt=joint(EL,0,.09,.012); sculpt().spike([0,0,0],[0,.05,.03],.022,4,dark).mesh(ELt); sculpt().loft([[0,0,.03,.016],[.03,.006,.036,.014],[.09,0,.032,.01],[.125,0,.008,.006]],5,dark,'y').mesh(ER);
    const collar=new THREE.Mesh(new THREE.CylinderGeometry(.084,.094,.034,9,1,true),new THREE.MeshStandardMaterial({color:0x7a5a2c,roughness:.8,side:THREE.DoubleSide,flatShading:true})); collar.position.set(0,.1,.004); collar.visible=false; N.add(collar); const tag=new THREE.Mesh(new THREE.CylinderGeometry(.018,.018,.006,8),new THREE.MeshStandardMaterial({color:0xc9a54a,metalness:.6,roughness:.35})); tag.rotation.x=Math.PI/2; tag.position.set(0,-.03,.1); collar.add(tag);
    const paw=(w,k)=>sculpt().loft([[-.028,.008,w*.8,.02],[.02,.012,w,.028],[.058,.002,w*.86,.018],[.07,-.004,w*.5,.01]],6,k);
    R.legs=[leg({on:B,x:-.082,y:-.055,z:.035,a:.215,b:.215,hx:-.055,hz:.235,sole:.026,upper:sculpt().loft([[.05,0,.07,.085],[-.06,-.004,.055,.062],[-.2,0,.036,.038],[-.225,0,.03,.03]],6,coat,'y').spike([0,-.12,-.03],[0,-.2,-.07],.03,4,pale),lower:sculpt().loft([[.015,0,.036,.036],[-.1,0,.029,.03],[-.205,.004,.03,.032]],6,coat,'y').spike([0,-.06,-.02],[0,-.16,-.05],.022,4,pale),toe:paw(.038,cream)}),
      ...[1,-1].map(s=>leg({on:W,chain:B,hind:true,x:s*.088,y:-.035,z:-.165,a:.205,b:.235,hz:-.235,hx:s*.085,sole:.026,upper:sculpt().loft([[.075,.02,.05,.08],[0,.012,.066,.105],[-.1,0,.05,.075],[-.2,-.004,.03,.036]],6,coat,'y',.2),lower:sculpt().loft([[.02,-.006,.03,.036],[-.09,0,.025,.026],[-.225,.004,.028,.03]],6,(x,y)=>y<-.12?cream:coat,'y').spike([0,-.02,-.03],[0,-.13,-.055],.022,4,pale),toe:paw(.036,cream)}))];
    // Three legs: the one in front does the work of two, and the head goes down for it.
    const G={off:(i,v)=>i===0?0:v>5?(i===1?.42:.52):(i===1?.38:.72),cycle:v=>.62+v*.2,duty:v=>clamp(.66-v*.05,.26,.66),lift:v=>.06+Math.min(.07,v*.012),tuck:.14};
    R.carry=joint(H,0,-.024,.2);
    R.tick=(dt,st)=>{ place(R,st); feel(R,st,dt); ease(R,st.pose,dt,st.pose==='dig'?12:6.5); const P=R.pose, t=R.t, sp=Math.hypot(st.vx,st.vz), w=clamp(sp/1.2,0,1), run=smooth((sp-3)/4), a=R.ph*TAU; gaze(R,st,dt,0,.75,.4);
      const pant=(st.pant||0), br=Math.sin(t*(pant>.3?13:st.asleep?1.5:2.6))*(pant>.3?.007:.004), hop=Math.sin(a+.5), hump=Math.sin(a*1+2.4), shake=st.shake?Math.sin(t*44)*st.shake:0, dig=st.pose==='dig'?Math.sin(t*22):0;
      B.position.set(0,.5+P.y+br+w*(.012+.03*run)*Math.sin(a+1.9)*1+Math.abs(shake)*.01+(st.jig||0)*Math.abs(Math.sin(t*9))*.05,.2+P.p*-.02); B.rotation.set(P.p-w*(.055+.07*run)*hop-(st.air?clamp(st.vy*.09,-.4,.5):0)+dig*.05,P.wy*-.25-clamp(R.hy,-1,1)*.06,P.r+shake*.42+clamp(-(st.spin||0)*.05,-.16,.16));
      W.rotation.set(P.w+w*(.05+.24*run)*hump,P.wy+clamp((st.spin||0)*-.06,-.3,.3)+Math.sin(t*11)*.1*R.joy*(1-w),shake*.5); 
      const nx=.62+P.n-R.alert*.28*(1-w)+run*.3+(st.carry?-.1:0)+w*.05*Math.sin(a+2.6)+R.anger*.25; N.rotation.set(nx,P.ny+R.hy*.42,shake*-.5); H.rotation.set(-nx-P.p*1+P.h+R.hp*(P.h>.3?.3:1)+w*.04*hop+dig*.12-(st.bliss||0)*.18,R.hy*.62+P.ny*.4,(st.tilt||0)*.42+shake*-.7+(st.bliss||0)*.2*Math.sin(t*1.7));
      J.rotation.x=clamp(.06+(st.mouth||0)*.5+pant*.34+R.anger*.12+(st.carry?.22:0),0,.7); T.position.z=.0+pant*.075; T.rotation.x=pant*.5; T.scale.z=.8+pant*.55;
      const down=clamp(R.fear*1.2+R.anger*.9,0,1), up=clamp(R.alert,0,1); EL.rotation.set(-.15-down*1.1+w*.12*hop+run*-.5,0,-.18-down*.5+Math.sin(t*1.3)*.03); ELt.rotation.x=1.15-up*.95+w*.3*hop; ER.rotation.set(.3-down*.7+up*-.35+w*-.35*hop,.0,1.75-up*.55+down*.35+w*.25*Math.sin(a+1)+shake*.6);
      const wag=R.joy*(st.asleep?.1:1), wf=8+wag*7; let tu=.55+P.t+R.alert*.35+R.joy*.35-R.fear*1.7-run*.2; for(let i=0;i<4;i++){ tail[i].rotation.set(clamp(tu*(i?.24:.62),-1.1,.95)+w*.06*Math.sin(a-i*.6),P.ty*(i?.62:.5)+Math.sin(t*wf-i*.75)*wag*(i?.24:.42),0); }
      walk(R,st,dt,G,st.foot); if(st.pose==='dig'){ const l=R.legs[0]; l.wz+=Math.cos(R.yaw)*dig*.05; l.wx+=Math.sin(R.yaw)*dig*.05; l.wy=R.y+Math.max(0,dig)*.05; reachFor(R,l); }
      if(st.scratch){ const l=R.legs[1], c=Math.cos(R.yaw),s=Math.sin(R.yaw), lx=.12,lz=.2+Math.sin(t*26)*.045; const kx=l.wx,ky=l.wy,kz=l.wz; l.wx=R.x+lx*c+lz*s; l.wz=R.z-lx*s+lz*c; l.wy=R.y+.36+Math.sin(t*26)*.05; reachFor(R,l); l.wx=kx; l.wy=ky; l.wz=kz; }
      if(st.high){ const l=R.legs[0], c=Math.cos(R.yaw),s=Math.sin(R.yaw); const kx=l.wx,ky=l.wy,kz=l.wz, lx=-.06, lz=.42; l.wx=R.x+lx*c+lz*s; l.wz=R.z-lx*s+lz*c; l.wy=R.y+.34*st.high+.03*Math.sin(t*7); reachFor(R,l); l.wx=kx; l.wy=ky; l.wz=kz; }
      R.blob.position.y=.015; R.blob.scale.set(.62,1,1.0); };
    R.head=H; R.collar=collar; R.back=[[H,0,.13,-.02],[N,0,.1,-.09],[B,0,.2,-.02],[W,0,.15,-.02],[W,0,.15,-.2]]; R.high=.72; R.radius=.27; return R; }

  function cat(){
    const coat=0x34323c, dark=0x211f28, bib=0xd9d3c4, pink=0xb77a7c;
    const S={stand:{y:0,p:0,w:0,wy:0,r:0,n:0,ny:0,h:0,fx:0,fz:0,hx:0,hz:0,t:0,ty:0,c:0},
      sit:{y:.012,p:-.78,w:-.3,wy:0,r:0,n:.62,ny:0,h:0,fx:-.012,fz:-.052,hx:.03,hz:.118,t:-1.25,ty:.9,c:0},
      loaf:{y:-.135,p:0,w:0,wy:0,r:0,n:-.05,ny:0,h:.02,fx:-.012,fz:-.02,hx:.012,hz:.085,t:-.95,ty:1.1,c:0},
      lie:{y:-.13,p:0,w:.03,wy:.2,r:0,n:-.05,ny:0,h:0,fx:0,fz:.1,hx:.04,hz:.09,t:-.9,ty:.7,c:0},
      sleep:{y:-.145,p:.04,w:.02,wy:1.0,r:.16,n:1.0,ny:1.05,h:.35,fx:-.02,fz:.03,hx:.01,hz:.1,t:-.75,ty:1.9,c:0},
      crouch:{y:-.1,p:.03,w:-.03,wy:0,r:0,n:.5,ny:0,h:-.05,fx:.01,fz:.03,hx:.012,hz:.05,t:-.75,ty:0,c:0},
      stalk:{y:-.085,p:.07,w:-.06,wy:0,r:0,n:.72,ny:0,h:-.05,fx:0,fz:.02,hx:0,hz:.02,t:-.6,ty:0,c:0},
      bow:{y:-.1,p:.42,w:-.3,wy:0,r:0,n:-.25,ny:0,h:-.05,fx:0,fz:.13,hx:0,hz:.0,t:.9,ty:0,c:0},
      groom:{y:.012,p:-.72,w:-.3,wy:0,r:.08,n:1.05,ny:.3,h:.5,fx:-.01,fz:-.05,hx:.03,hz:.118,t:-1.25,ty:.9,c:0},
      arch:{y:.03,p:.24,w:-.62,wy:.1,r:0,n:.15,ny:0,h:0,fx:-.01,fz:-.035,hx:-.01,hz:.055,t:1.15,ty:0,c:0},
      sniff:{y:-.02,p:.08,w:0,wy:0,r:0,n:1.0,ny:0,h:.35,fx:0,fz:0,hx:0,hz:0,t:.2,ty:0,c:0},
      roll:{y:-.15,p:0,w:.05,wy:.35,r:2.3,n:-.1,ny:.35,h:.15,fx:0,fz:.02,hx:0,hz:.05,t:0,ty:.4,c:0}};
    const R=base('cat',1.12,S,[.3,.56]), g=R.g, B=joint(g,0,.258,.1,'YXZ'); const fur=(x,y,z,i,s)=>s>.75?dark:coat;
    sculpt().loft([[.125,.008,.024,.034],[.09,.006,.058,.07],[.02,-.004,.07,.086],[-.06,0,.068,.082],[-.135,.004,.06,.07]],8,(x,y,z,i,s)=>z>.05&&s<.15?bib:s>.75?dark:s<-.7&&z>-.05?bib:coat).mesh(B);
    const W=joint(B,0,.004,-.1,'YXZ'); sculpt().loft([[.03,0,.06,.072],[-.05,0,.062,.07],[-.12,.002,.066,.073],[-.175,0,.046,.052],[-.2,.006,.02,.026]],8,fur).mesh(W);
    const tail=[]; { let p=joint(W,0,.03,-.185); for(let i=0;i<5;i++){ const a=[.018,.017,.016,.016,.014][i], b=[.017,.016,.016,.015,.004][i]; sculpt().loft([[.006,0,a,a],[-.04,0,(a+b)/2,(a+b)/2],[-.08,0,b,b]],5,i>3?bib:i%2?dark:coat).mesh(p); tail.push(p); if(i<4)p=joint(p,0,0,-.074); } }
    const N=joint(B,0,.045,.075,'YXZ'); sculpt().loft([[-.02,0,.046,.052],[.045,0,.04,.044],[.085,0,.032,.036]],7,(x,y,z)=>z>.012?bib:coat,'y').mesh(N);
    const H=joint(N,0,.09,.012,'YXZ'); { const q=sculpt(); q.loft([[-.055,.012,.026,.028],[-.035,.014,.058,.05],[.012,.014,.066,.055],[.05,.004,.05,.044],[.072,-.008,.03,.026],[.086,-.01,.018,.016]],8,(x,y,z,i,s)=>z>.055&&s<.5?bib:s<-.55&&z>.03?bib:s>.8?dark:coat); q.box(.015,.01,.008,0,.001,.088,pink); for(const s of [-1,1])q.spike([s*.05,-.004,.012],[s*.08,-.022,0],.022,4,coat); q.mesh(H); }
    // whiskers: three a side, and nothing gets past them
    { const g3=new THREE.BufferGeometry(), a=[]; for(const s of [-1,1])for(let i=0;i<3;i++)a.push(s*.02,-.008+i*.004,.074,s*.095,-.022+i*.018,.066); g3.setAttribute('position',new THREE.BufferAttribute(new Float32Array(a),3)); H.add(new THREE.LineSegments(g3,new THREE.LineBasicMaterial({color:0x9a96a4,transparent:true,opacity:.7}))); }
    const J=joint(H,0,-.022,.03); sculpt().loft([[0,0,.026,.01],[.036,-.002,.02,.009],[.05,0,.01,.006]],6,bib).mesh(J);
    R.eyes=[eye(H,.03,.022,.056,.42,.0165,0xc8d84a,'slit',-.1),eye(H,-.03,.022,.056,-.42,.0165,0xc8d84a,'slit',-.1)];
    const ear=(s,torn)=>{ const e=joint(H,s*.038,.052,-.006,'ZXY'); const q=sculpt(); const a=[-.026,0,.006],b=[.026,0,.006],d=[0,-.004,-.018],tip=torn?null:[s*.006,.062,-.004]; if(tip)q.tri(a,b,tip,pink).tri(b,d,tip,dark).tri(d,a,tip,dark); else { const u=[s*.012,.058,-.004],m=[s*-.004,.036,.0],w=[s*-.014,.047,-.002]; q.tri(a,b,m,pink).tri(b,m,u,dark).tri(a,m,w,dark).tri(b,d,u,dark).tri(d,a,w,dark).tri(d,w,m,dark).tri(d,m,u,dark); } q.mesh(e); return e; }; const EL=ear(1,true), ER=ear(-1,false);
    const collar=new THREE.Mesh(new THREE.CylinderGeometry(.044,.05,.018,8,1,true),new THREE.MeshStandardMaterial({color:0x7a2f3c,roughness:.8,side:THREE.DoubleSide,flatShading:true})); collar.position.set(0,.036,.001); collar.visible=false; N.add(collar); const tag=new THREE.Mesh(new THREE.IcosahedronGeometry(.012,0),new THREE.MeshStandardMaterial({color:0xd0ac52,metalness:.6,roughness:.35})); tag.position.set(0,-.018,.05); collar.add(tag);
    const paw=k=>sculpt().loft([[-.012,.004,.014,.01],[.012,.006,.019,.014],[.03,.001,.014,.008]],6,k), limb=(k1,k2)=>[sculpt().loft([[.03,0,.03,.04],[-.03,0,.026,.032],[-.1,0,.017,.019],[-.112,0,.015,.015]],6,k1,'y'),sculpt().loft([[.008,0,.017,.018],[-.06,0,.0135,.014],[-.108,.002,.015,.016]],6,k2,'y')];
    R.legs=[...[1,-1].map(s=>{ const [u,l]=limb(coat,(x,y)=>s>0&&y<-.05?bib:coat); return leg({on:B,x:s*.04,y:-.03,z:.045,a:.112,b:.112,hx:s*.03,hz:.142,sole:.013,upper:u,lower:l,toe:paw(s>0?bib:dark)}); }),
      ...[1,-1].map(s=>leg({on:W,chain:B,hind:true,x:s*.043,y:-.018,z:-.088,a:.108,b:.128,hx:s*.036,hz:-.128,sole:.013,upper:sculpt().loft([[.04,.012,.026,.044],[0,.008,.034,.056],[-.055,0,.025,.038],[-.106,-.002,.014,.018]],6,coat,'y',.2),lower:sculpt().loft([[.01,-.002,.014,.018],[-.05,0,.0115,.013],[-.122,.002,.014,.015]],6,coat,'y'),toe:paw(dark)}))];
    const WALK=[.25,.75,0,.5], TROT=[0,.5,.5,0], RUN=[.02,.14,.52,.62], G={off:(i,v)=>v<1.7?WALK[i]:v<3.4?TROT[i]:RUN[i],cycle:v=>v<3.4?.34+v*.13:.5+v*.155,duty:v=>clamp(.68-v*.075,.24,.68),lift:v=>.035+Math.min(.05,v*.01),tuck:.09};
    R.carry=joint(H,0,-.02,.085);
    R.tick=(dt,st)=>{ place(R,st); feel(R,st,dt); ease(R,st.pose,dt,6); const P=R.pose, t=R.t, sp=Math.hypot(st.vx,st.vz), w=clamp(sp/.9,0,1), run=smooth((sp-2.8)/3), a=R.ph*TAU, still=1-w; gaze(R,st,dt,0,.36,.2,1.35);
      const br=Math.sin(t*(st.asleep?1.6:2.3))*.0025+(st.purr||0)*Math.sin(t*50)*.0009, shake=st.shake?Math.sin(t*46)*st.shake:0, wig=st.pose==='stalk'&&st.ready?Math.sin(t*15)*st.ready:0;
      B.position.set(0,.258+P.y+br+w*(.004+.03*run)*Math.sin(a+2),.1); B.rotation.set(P.p-run*w*.13*Math.sin(a+.4)-(st.air?clamp(st.vy*.12,-.55,.6):0),P.wy*-.25,P.r+shake*.4+w*(1-run)*.05*Math.sin(a)+clamp(-(st.spin||0)*.05,-.2,.2));
      W.rotation.set(P.w+run*w*.42*Math.sin(a+2.2),P.wy+w*(1-run)*.1*Math.sin(a+1)+clamp((st.spin||0)*-.07,-.35,.35)+wig*.16,shake*.45);
      const lick=st.pose==='groom'?Math.sin(t*5.2):0, nx=.7+P.n+run*.35-R.alert*.25*still+R.fear*.3; N.rotation.set(nx+lick*.1,P.ny+R.hy*.42,0); H.rotation.set(-nx-P.p+P.h+R.hp*(P.h>.3?.3:1)+lick*.16-(st.bliss||0)*.32,R.hy*.66+P.ny*.4,(st.tilt||0)*.35+shake*-.7+(st.bliss||0)*.26*Math.sin(t*1.3));
      J.rotation.x=clamp((st.mouth||0)*.62+(st.carry?.2:0)+(lick>.3?.18:0),0,.75);
      const flat=clamp(R.fear+R.anger,0,1); for(const [e,s] of [[EL,1],[ER,-1]])e.rotation.set(-.1-flat*.5+(st.earat&&Math.sin(t*3+s)>.8?.3:0),s*(flat*.9+(Math.sin(t*.7+s*2)>.93?.5:0)),s*(-.12-flat*.95));
      for(const e of R.eyes)e.userData.pupil.scale.x=near(e.userData.pupil.scale.x,clamp(.42+R.fear*.6+R.alert*.35+(st.ready||0)*.5,.3,1.25),dt*5);
      const up=1.5+P.t+R.joy*.9-R.fear*1.4*(st.pose==='arch'?0:1)+w*(1-run)*.25-run*1.0, lash=st.annoy||0; for(let i=0;i<5;i++)tail[i].rotation.set(clamp(up*(i?.2:.5),-.9,1.25)+(i===4?R.joy*-.7+.15*Math.sin(t*1.7):0)+(i===3?R.joy*-.35:0),P.ty*.42+Math.sin(t*(lash>.2?9:1.4)-i*.7)*(.06+lash*.32)*(.5+i*.2),0);
      const puff=st.pose==='arch'?1.7:1; for(const q of tail)q.scale.x=q.scale.y=near(q.scale.x,q===tail[0]?puff:1,dt*6);
      walk(R,st,dt,G,st.foot);
      if(st.pose==='groom'||st.high||st.bat){ const l=R.legs[0], c=Math.cos(R.yaw),s=Math.sin(R.yaw), kx=l.wx,ky=l.wy,kz=l.wz; const lx=st.pose==='groom'?.03:.03, lz=st.pose==='groom'?.2:.24+(st.bat||0)*.1, ly=st.pose==='groom'?.21+lick*.018:st.bat?.12+.14*Math.sin((st.bat||0)*Math.PI):.24*(st.high||0); l.wx=R.x+lx*c+lz*s; l.wz=R.z-lx*s+lz*c; l.wy=R.y+ly; reachFor(R,l); l.wx=kx; l.wy=ky; l.wz=kz; } };
    R.head=H; R.collar=collar; R.back=[[H,0,.066,-.01],[N,0,.05,-.045],[B,0,.09,-.01],[W,0,.076,-.02],[W,0,.075,-.13]]; R.high=.38; R.radius=.16; return R; }

  // ---- two feet: the goose and the crow -------------------------------------------------------------
  function wing(parent,s,o){ const A=joint(parent,s*o.x,o.y,o.z,'YZX'), a=o.inner, b=o.outer, c=o.chord; const q=sculpt(); const X=u=>s*u;
    // inner: the arm and its coverts; outer: the hand, with long feathers cut separately
    q.quad([0,0,c*.42],[X(a),0,c*.36],[X(a),-.006,-c*.62],[0,-.004,-c*.5],o.k1).quad([0,.012,c*.4],[X(a),.012,c*.34],[X(a),.004,-c*.1],[0,.006,-c*.05],o.k2); for(let i=0;i<3;i++)q.poly([[X(a*i/3),0,-c*.45],[X(a*(i+1)/3),0,-c*.5],[X(a*(i+.6)/3),-.005,-c*(.82)]],i%2?o.k1:o.k3); q.mesh(A,o.m);
    const C=joint(A,X(a),0,0,'YZX'), p=sculpt(); p.quad([0,0,c*.36],[X(b*.62),0,c*.2],[X(b*.6),0,-c*.12],[0,0,-c*.55],o.k1); for(let i=0;i<5;i++){ const u=i/4, x0=b*(.08+u*.52), z0=-c*(.42-u*.36), len=c*(.55+.25*Math.sin(u*3)); const dx=.28+u*.62, dz=-1+u*.72, n=Math.hypot(dx,dz); p.poly([[X(x0-.02),0,z0+.03],[X(x0+b*.13),0,z0+.05],[X(x0+b*.1+dx/n*len),-.004,z0+dz/n*len],[X(x0+dx/n*len*.8),-.004,z0+dz/n*len*.9]],i%2?o.k3:o.k4||o.k3); } p.mesh(C,o.m); return {A,C,s,o}; }
  // spread 0 folded along the back, 1 open; beat is where the stroke is.
  function wingTo(w,spread,beat){ const s=w.s, f=1-spread; w.A.rotation.set(0,s*(f*1.42-spread*.05),s*(beat*(.35+.65*spread)-f*.22)+s*spread*.12); w.A.position.y=w.o.y; w.C.rotation.set(0,s*f*.62,s*(beat*.55*spread)-s*f*.05); const k=1-.12*f; w.A.scale.set(k,1,1); w.C.scale.set(1-.25*f,1,1-.2*f); }
  function goose(){
    const whit=0xe4e1d6, grey=0xb9b8b6, ash=0x8e8f95, bill=0xd9822b, legk=0xc8702a;
    const up=[.25,-.2,-.28,.02], S={stand:{y:0,p:0,r:0,n0:.42,n1:-.16,n2:-.2,n3:.06,h:0,fx:0,fz:0,hx:0,hz:0,ny:0,back:0}, hiss:{y:-.03,p:.14,r:0,n0:1.32,n1:.16,n2:.0,n3:-.05,h:-.02,fx:0,fz:0,hx:0,hz:0,ny:0}, proud:{y:.02,p:-.16,r:0,n0:.18,n1:-.04,n2:-.03,n3:.02,h:0,fx:0,fz:0,hx:0,hz:0,ny:0},
      sit:{y:-.235,p:0,r:0,n0:.55,n1:-.5,n2:-.42,n3:.32,h:0,fx:-.02,fz:.05,hx:0,hz:0,ny:0}, sleep:{y:-.24,p:0,r:0,n0:.15,n1:-1.0,n2:-1.2,n3:-.75,h:-.35,fx:-.02,fz:.05,hx:0,hz:0,ny:.5,back:2.7}, graze:{y:-.05,p:.24,r:0,n0:1.35,n1:.55,n2:.5,n3:.1,h:.6,fx:0,fz:0,hx:0,hz:0,ny:0}, preen:{y:0,p:0,r:0,n0:.2,n1:-.9,n2:-1.1,n3:-.6,h:-.3,fx:0,fz:0,hx:0,hz:0,ny:.8,back:2.5}, bow:{y:-.03,p:.2,r:0,n0:1.0,n1:.7,n2:.3,n3:-.3,h:.1,fx:0,fz:0,hx:0,hz:0,ny:0} };
    const R=base('goose',1,S,[.5,.72]), g=R.g, B=joint(g,0,.4,0,'YXZ');
    { const q=sculpt().loft([[.3,.06,.045,.055],[.24,.035,.115,.125],[.1,0,.165,.17],[-.08,.0,.175,.17],[-.24,.035,.13,.125],[-.36,.075,.075,.065],[-.4,.09,.05,.035]],9,(x,y,z,i,s)=>z<-.2&&s>0?grey:whit); for(let i=-2;i<3;i++)q.poly([[i*.025-.02,.1,-.34],[i*.025+.02,.1,-.34],[i*.05+.012,.15,-.53],[i*.05-.02,.15,-.52]],i%2?whit:grey); q.mesh(B); }
    const neck=[]; { let p=joint(B,0,.075,.235,'YXZ'); const w=[.068,.052,.046,.044,.04]; for(let i=0;i<4;i++){ sculpt().loft([[-.03,0,w[i],w[i]*1.05],[.05,0,(w[i]+w[i+1])/2,(w[i]+w[i+1])/2],[.125,0,w[i+1],w[i+1]]],7,whit,'y').mesh(p); neck.push(p); if(i<3)p=joint(p,0,.112,0,'YXZ'); } }
    const H=joint(neck[3],0,.115,0,'YXZ'); sculpt().loft([[-.055,.0,.022,.026],[-.03,.006,.046,.05],[.02,.004,.046,.048],[.055,-.004,.034,.036]],8,whit).loft([[.05,-.002,.03,.03],[.075,-.006,.026,.022],[.125,-.012,.019,.012],[.148,-.014,.012,.007]],7,bill).box(.024,.02,.022,0,.03,.052,bill).mesh(H);
    const J=joint(H,0,-.018,.045); sculpt().loft([[0,0,.022,.009],[.05,-.002,.017,.007],[.095,0,.01,.004]],6,0xb9691f).box(.012,.004,.05,0,.007,.05,0xc06a72).mesh(J);
    R.eyes=[eye(H,.044,.016,.022,1.2,.0135,0x5b9cc4),eye(H,-.044,.016,.022,-1.2,.0135,0x5b9cc4)]; const brow=joint(H,0,.028,.02); sculpt().box(.02,.007,.034,.036,0,0,grey,.2,0,-.3).box(.02,.007,.034,-.036,0,0,grey,-.2,0,.3).mesh(brow);
    const WL=wing(B,1,{x:.13,y:.09,z:.12,inner:.3,outer:.42,chord:.3,k1:whit,k2:0xf0eee4,k3:grey,k4:ash}), WR=wing(B,-1,{x:.13,y:.09,z:.12,inner:.3,outer:.42,chord:.3,k1:whit,k2:0xf0eee4,k3:grey,k4:ash});
    const shells=[1,-1].map(s=>{ const o=joint(B,s*.142,.055,.1); const q=sculpt().loft([[.09,.0,.02,.05,0],[.02,.01,.036,.095,s*.012],[-.12,.012,.036,.1,s*.012],[-.26,.03,.026,.07,-s*.01],[-.4,.06,.012,.03,-s*.045]],7,(x,y,z,i,k)=>k<-.35?grey:whit); for(let i=0;i<4;i++)q.poly([[s*.03,.01-i*.012,-.12-i*.07],[s*.034,-.03,-.16-i*.07],[s*.026,-.075+i*.018,-.25-i*.065],[s*.03,-.02,-.24-i*.07]],i%2?ash:grey); q.mesh(o); return o; });
    const web=()=>sculpt().poly([[0,.012,-.02],[-.058,0,.085],[-.02,.002,.082],[0,0,.105],[.02,.002,.082],[.058,0,.085]],legk).box(.014,.014,.07,0,.008,.03,legk).box(.012,.012,.08,-.026,.006,.04,legk,-.5).box(.012,.012,.08,.026,.006,.04,legk,.5).box(.01,.01,.03,0,.006,-.03,legk);
    R.legs=[1,-1].map((s,i)=>leg({on:B,x:s*.075,y:-.09,z:-.02,a:.13,b:.155,hx:s*.075,hz:0,sole:.012,off:i*.5,toeOut:s*.22,upper:sculpt().loft([[.04,0,.06,.075],[-.04,0,.045,.052],[-.12,0,.02,.022]],6,(x,y)=>y<-.07?legk:whit,'y'),lower:sculpt().loft([[.008,0,.017,.018],[-.07,0,.0125,.013],[-.15,0,.015,.015]],5,legk,'y'),toe:web()}));
    const collar=new THREE.Mesh(new THREE.CylinderGeometry(.05,.056,.03,8,1,true),new THREE.MeshStandardMaterial({color:0x2f4a7a,roughness:.8,side:THREE.DoubleSide,flatShading:true})); collar.position.set(0,.05,0); collar.visible=false; neck[1].add(collar);
    const G={off:i=>i*.5,cycle:v=>.34+v*.16,duty:v=>clamp(.64-v*.05,.3,.64),lift:v=>.05+Math.min(.05,v*.012),tuck:.12,fidget:.2};
    R.carry=joint(H,0,-.015,.15); R.sp=0;
    R.tick=(dt,st)=>{ place(R,st); feel(R,st,dt); ease(R,st.pose,dt,st.pose==='hiss'?11:6); const P=R.pose, t=R.t, sp=Math.hypot(st.vx,st.vz), w=clamp(sp/.8,0,1), a=R.ph*TAU, roll=Math.sin(a+.8)*.16*w*(1-smooth((sp-3)/4)*.6); gaze(R,st,dt,0,.85,.25,1.5);
      const want=Math.max(st.flap||0,smooth((sp-3.6)/2.6),st.air?1:0,R.anger*.72); R.sp=near(R.sp,want,dt*6); const shake=st.shake?Math.sin(t*40)*st.shake:0, beat=R.sp>.05?Math.sin(t*(st.air?19:R.anger>.5&&sp<1?9:21))*R.sp*.85+(R.anger>.5&&sp<1?.35:0):Math.sin(t*2)*.01;
      B.position.y=.4+P.y+Math.abs(Math.sin(a+.3))*.018*w+(st.jig||0)*Math.abs(Math.sin(t*8))*.05; B.position.x=roll*-.1; B.rotation.set(P.p+(st.air?-.12:0)+R.sp*.05*Math.sin(a*2),0,P.r+roll+shake*.3);
      const bob=w*(1-R.sp)*Math.sin(a*2+.6)*.09, low=smooth((sp-3)/3)*.55; const N0=P.n0+low+bob, y=P.ny+R.hy*.0; neck[0].rotation.set(N0,y*.25+R.hy*.2,-roll*.6+shake*-.3); neck[1].rotation.set(P.n1+low*.3-bob*.5,y*.25+R.hy*.2,-roll*.3); neck[2].rotation.set(P.n2-bob*.5+Math.sin(t*1.1)*.02,y*.3+R.hy*.25,-roll*.2); neck[3].rotation.set(P.n3,y*.3+R.hy*.2,0);
      H.rotation.set(-(P.p+N0+neck[1].rotation.x+P.n2+P.n3-bob*.5)*(P.ny>.4?0:1)+P.h+R.hp*(P.h>.3?.3:1),R.hy*.35+P.ny*.4+P.back+(P.back>1?Math.sin(t*6)*.05*(st.asleep?0:1):0),(st.tilt||0)*.4+shake*-.6); J.rotation.x=clamp((st.mouth||0)*.55+R.anger*.3+(st.carry?.2:0),0,.7); brow.rotation.x=.1+R.anger*.35;
      const open=R.sp>.1; WL.A.visible=WR.A.visible=open; shells.forEach((o,i)=>{ o.visible=!open; o.rotation.z=(i?-1:1)*.03*Math.sin(t*1.8); }); wingTo(WL,R.sp,beat); wingTo(WR,R.sp,beat); walk(R,st,dt,G,st.foot); };
    R.head=H; R.collar=collar; R.back=[[H,0,.05,-.01],[neck[2],0,.05,-.05],[neck[0],0,.06,-.07],[B,0,.175,.0],[B,0,.15,-.2]]; R.high=.95; R.radius=.24; return R; }

  function crow(){
    const ink=0x1c1b28, blue=0x2c3154, vio=0x3a2c56, slate=0x3d3e4b;
    const S={stand:{y:0,p:-.32,r:0,n:0,ny:0,h:0,fx:0,fz:0,hx:0,hz:0}, sit:{y:-.045,p:-.42,r:0,n:-.1,ny:0,h:0,fx:0,fz:0,hx:0,hz:0}, sleep:{y:-.06,p:-.34,r:0,n:.2,ny:1.5,h:.35,fx:0,fz:0,hx:0,hz:0}, peck:{y:-.02,p:.5,r:0,n:.45,ny:0,h:.5,fx:0,fz:0,hx:0,hz:0}, bow:{y:-.02,p:.3,r:0,n:-.5,ny:0,h:-.1,fx:0,fz:0,hx:0,hz:0}, preen:{y:0,p:-.3,r:.08,n:.3,ny:1.1,h:.5,fx:0,fz:0,hx:0,hz:0}, fly:{y:.0,p:.04,r:0,n:-.1,ny:0,h:0,fx:0,fz:0,hx:0,hz:0}, caw:{y:.0,p:-.1,r:0,n:-.35,ny:0,h:-.12,fx:0,fz:0,hx:0,hz:0}};
    const R=base('crow',1.18,S,[.26,.34]), g=R.g, B=joint(g,0,.165,0,'YXZ');
    { const q=sculpt().loft([[.13,.02,.03,.035],[.09,.012,.06,.064],[.01,0,.074,.074],[-.08,.004,.06,.058],[-.155,.012,.032,.028]],8,(x,y,z,i,s)=>s>.5?(i%2?vio:blue):s<-.5?ink:blue); for(let i=0;i<4;i++)q.spike([(i-1.5)*.02,-.035,.1],[(i-1.5)*.026,-.075,.115],.018,3,slate); q.mesh(B,sheen); }
    const TF=joint(B,0,.016,-.14); { const q=sculpt(); for(let i=-2;i<3;i++)q.poly([[i*.012-.012,0,0],[i*.012+.012,0,0],[i*.026+.016,-.002-Math.abs(i)*.003,-.165+Math.abs(i)*.018],[i*.026-.01,-.002-Math.abs(i)*.003,-.17+Math.abs(i)*.018]],i%2?ink:vio); q.mesh(TF,sheen); }
    const N=joint(B,0,.035,.095,'YXZ'); sculpt().loft([[-.02,0,.045,.05],[.03,.004,.042,.046],[.06,.004,.036,.04]],7,(x,y,z)=>z>.015?slate:blue,'y').mesh(N,sheen);
    const H=joint(N,0,.062,.012,'YXZ'); sculpt().loft([[-.05,.0,.02,.022],[-.026,.006,.043,.042],[.014,.008,.044,.043],[.044,.0,.03,.03]],8,(x,y,z,i,s)=>s>.6?vio:ink).loft([[.036,.004,.022,.022],[.07,.002,.0175,.017],[.106,-.006,.011,.01],[.128,-.017,.004,.004]],6,0x33323a).mesh(H,sheen);
    const J=joint(H,0,-.012,.038); sculpt().loft([[0,0,.018,.008],[.04,0,.012,.006],[.078,-.002,.004,.003]],5,0x2a2930).box(.007,.003,.03,0,.005,.036,0x9a4a56).mesh(J);
    R.eyes=[eye(H,.0405,.016,.018,1.12,.0105,0xc9cdd8),eye(H,-.0405,.016,.018,-1.12,.0105,0xc9cdd8)];
    const w0={x:.058,y:.034,z:.05,inner:.15,outer:.25,chord:.16,k1:blue,k2:vio,k3:ink,k4:0x15141e,m:sheen}, WL=wing(B,1,w0), WR=wing(B,-1,w0);
    const shells=[1,-1].map(s=>{ const o=joint(B,s*.058,.024,.05); const q=sculpt().loft([[.05,-.004,.012,.024],[.01,0,.022,.05,s*.004],[-.06,.002,.021,.052,s*.004],[-.13,.006,.013,.034,-s*.012],[-.2,.0,.005,.013,-s*.034]],7,(x,y,z,i,k)=>k<-.3?ink:i%2?vio:blue); for(let i=0;i<4;i++)q.poly([[s*.018,.012-i*.012,-.07-i*.012],[s*.021,-.004-i*.011,-.075-i*.012],[-s*(.018+i*.002),-.012-i*.004,-.225+i*.012],[-s*(.02+i*.002),.002-i*.004,-.23+i*.012]],i%2?ink:0x15141e); q.mesh(o,sheen); return o; });
    const claw=()=>{ const q=sculpt(); for(const a of [-.45,0,.45])q.box(.007,.007,.042,Math.sin(a)*.02,.004,.02*Math.cos(a)+.004,0x2b2a30,a); return q.box(.007,.007,.026,0,.004,-.014,0x2b2a30); };
    R.legs=[1,-1].map((s,i)=>leg({on:B,x:s*.03,y:-.04,z:-.004,a:.055,b:.075,hx:s*.034,hz:.006,sole:.006,off:i*.5,toeOut:s*.15,upper:sculpt().loft([[.02,0,.028,.034],[-.02,0,.02,.024],[-.052,0,.009,.01]],5,ink,'y'),lower:sculpt().loft([[.004,0,.008,.008],[-.073,0,.006,.006]],4,0x2b2a30,'y'),toe:claw()}));
    // the ring somebody put on it, once
    const ring=new THREE.Mesh(new THREE.CylinderGeometry(.0115,.0115,.014,7,1,true),new THREE.MeshStandardMaterial({color:0xd0a64a,metalness:.7,roughness:.3,side:THREE.DoubleSide})); ring.position.y=-.05; R.legs[0].knee.add(ring); R.collar=ring;
    const G={off:(i,v)=>v>.9?i*.06:i*.5,cycle:v=>v>.9?.36:.16+v*.06,duty:v=>v>.9?.42:.62,lift:()=>.035,tuck:.05,fidget:.12};
    R.carry=joint(H,0,-.012,.1); R.sp=0; R.beat=0;
    R.tick=(dt,st)=>{ place(R,st); feel(R,st,dt); const flying=!!st.fly; ease(R,flying?'fly':st.pose,dt,8); const P=R.pose, t=R.t, sp=Math.hypot(st.vx,st.vz), w=flying?0:clamp(sp/.5,0,1), a=R.ph*TAU; gaze(R,st,dt,0,.3,.1,1.7);
      R.sp=near(R.sp,Math.max(flying?1:0,st.flap||0),dt*9); const glide=flying&&st.glide?1:0; R.beat+=dt*(flying?(glide?0:17+clamp(st.vy||0,-2,4)*2):14); const beat=R.sp>.04?(glide?.12:Math.sin(R.beat)*.95)*R.sp:0, hop=w*(sp>.9?Math.abs(Math.sin(a*1))*.055:0), shake=st.shake?Math.sin(t*46)*st.shake:0, caw=st.mouth||0;
      B.position.y=.165+P.y+hop-beat*.02; B.rotation.set(P.p+(flying?clamp(-(st.vy||0)*.07,-.5,.45):0)-caw*.12+Math.sin(t*2.2)*.008,0,P.r+(flying?clamp(-(st.spin||0)*.28,-.75,.75):0)+shake*.4);
      const jerk=Math.sin(t*.9)>.2?1:0; N.rotation.set(-P.p*.55+P.n+w*.18*Math.sin(a*2),P.ny*.5+R.hy*.4,0); H.rotation.set(-P.p*.45+P.h+R.hp*(P.h>.3?.3:1)-B.rotation.x+P.p,P.ny*.5+R.hy*.6,(st.tilt||0)*.6+(flying?0:.12*Math.sin(Math.floor(t*1.3)*2.4)*(1-w)*(st.asleep?0:1))*jerk+shake*-.8); J.rotation.x=clamp(caw*.6+(st.carry?.16:0),0,.7); TF.rotation.x=.1+(flying?clamp((st.vy||0)*.08,-.3,.3):caw*-.2)+(st.flick||0)*.3; TF.scale.x=1+(flying?.9:0)+caw*.25;
      const open=R.sp>.12; WL.A.visible=WR.A.visible=open; shells.forEach((o,i)=>{ o.visible=!open; o.rotation.z=(i?-1:1)*(.02+.03*caw); }); wingTo(WL,R.sp,beat); wingTo(WR,R.sp,beat); const wst=st.air||flying?{...st,air:true}:st; walk(R,flying||st.air?wst:st,dt,G,st.foot); R.blob.visible=!flying&&!st.perch; };
    R.head=H; R.back=[[H,0,.046,-.01],[N,0,.05,-.04],[B,0,.08,.03],[B,0,.075,-.04],[B,0,.055,-.11]]; R.high=.32; R.radius=.12; return R; }

  // ---- the lantern moth --------------------------------------------------------------------------------
  function moth(){
    const plush=0x8d7a68, cream=0xd9c9a4, rust=0x9a4f30;
    const S={stand:{y:0,p:0,o:0}, rest:{y:0,p:-.18,o:1}, sit:{y:0,p:-.18,o:1}, sleep:{y:0,p:-.1,o:1.15}, fly:{y:0,p:-.5,o:0}}; const R=base('moth',1,S,[.4,.34]), g=R.g, B=joint(g,0,.09,0,'YXZ');
    const wingTex=(()=>{ let t=null; return ()=>t||(t=Prop.canvas(64,64,k=>{ k.clearRect(0,0,64,64); const P=(pts,c)=>{ k.fillStyle=c; k.beginPath(); pts.forEach(([x,y],i)=>i?k.lineTo(x,y):k.moveTo(x,y)); k.closePath(); k.fill(); };
        // forewing in the top half, hindwing in the lower; root at the left
        P([[1,24],[6,17],[26,6],[52,1],[62,5],[59,15],[48,25],[30,31],[8,31]],'#8a5a34'); P([[1,24],[8,19],[27,9],[51,4],[58,7],[55,14],[45,23],[29,28],[8,29]],'#d8a65a'); P([[4,24],[12,20],[27,13],[38,11],[42,16],[36,24],[20,28],[8,28]],'#f0cd86'); P([[50,4],[62,5],[59,15],[53,18],[55,10]],'#b4542c'); k.strokeStyle='#8a5a34'; k.lineWidth=1; for(const [x,y] of [[52,6],[55,13],[45,22],[30,28]]){ k.beginPath(); k.moveTo(3,25); k.lineTo(x,y); k.stroke(); }
        const spot=(x,y,r)=>{ for(const [q,c] of [[r,'#3a2030'],[r*.74,'#e8b45a'],[r*.5,'#2a1a3a'],[r*.24,'#cfd8ff']]){ k.fillStyle=c; k.beginPath(); k.arc(x,y,q,0,7); k.fill(); } }; spot(40,15,5.4);
        P([[1,36],[10,34],[30,35],[44,42],[46,52],[36,60],[22,62],[10,54],[3,44]],'#7c4a30'); P([[2,37],[11,36],[29,37],[41,43],[42,51],[34,57],[22,59],[12,52],[5,44]],'#c8803e'); P([[4,38],[12,37],[26,39],[33,45],[30,52],[20,54],[11,48]],'#eec178'); spot(27,47,6.4); }).t); })();
    const face=(pts,uv,m)=>{ const q=new THREE.BufferGeometry(), p=[],u=[]; for(let i=1;i<pts.length-1;i++)for(const j of [0,i,i+1]){ p.push(...pts[j]); u.push(uv[j][0]/64,1-uv[j][1]/64); } q.setAttribute('position',new THREE.BufferAttribute(new Float32Array(p),3)); q.setAttribute('uv',new THREE.BufferAttribute(new Float32Array(u),2)); q.computeVertexNormals(); return new THREE.Mesh(q,m); };
    const wm=new THREE.MeshBasicMaterial({map:wingTex(),side:THREE.DoubleSide,transparent:true,alphaTest:.4}); R.wingMat=wm; const wings=[];
    for(const s of [1,-1]){ const f=joint(B,s*.026,.022,.035,'YZX'), h=joint(B,s*.026,.014,-.01,'YZX'); const E=[[1,24],[6,17],[26,6],[52,1],[62,5],[59,15],[48,25],[30,31],[8,31]], K=[[1,36],[10,34],[30,35],[44,42],[46,52],[36,60],[22,62],[10,54],[3,44]], k=.0056; f.add(face(E.map(([x,y])=>[s*x*k,(x*x)*.000004,(23-y)*k]),E,wm)); h.add(face(K.map(([x,y])=>[s*x*k,0,(38-y)*k]),K,wm)); wings.push([f,h,s]); }
    { const q=sculpt().loft([[.066,.006,.03,.03],[.04,.008,.043,.043],[-.004,.006,.044,.042],[-.03,.0,.032,.032]],8,(x,y,z,i,s)=>s<-.3?cream:plush); for(let i=0;i<9;i++){ const a=i/9*TAU; q.spike([Math.cos(a)*.034,.006+Math.sin(a)*.034,.046],[Math.cos(a)*.056,.012+Math.sin(a)*.056,.075],.013,3,i%2?cream:plush); } q.mesh(B); }
    // the lantern itself, and it is lit
    const lampM=new THREE.MeshBasicMaterial({color:0xffc765}); R.lampMat=lampM; const A=joint(B,0,-.002,-.026); { const q=new THREE.SphereGeometry(.034,7,6); q.scale(1,1,1.75); const m=new THREE.Mesh(q,lampM); m.position.z=-.048; A.add(m); const r=sculpt(); for(let i=0;i<4;i++){ const z=-.012-i*.026, w=.036*[.95,1.04,.98,.7][i]; r.loft([[z+.0035,0,w,w],[z-.0035,0,w,w]],7,rust); } r.mesh(A); }
    const halo=new THREE.Sprite(new THREE.SpriteMaterial({map:Prop.canvas(64,64,k=>{ const r=k.createRadialGradient(32,32,1,32,32,31); r.addColorStop(0,'rgba(255,214,140,.85)'); r.addColorStop(.25,'rgba(255,186,96,.34)'); r.addColorStop(1,'rgba(255,170,80,0)'); k.fillStyle=r; k.fillRect(0,0,64,64); }).t,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,opacity:.75})); halo.scale.setScalar(.85); halo.position.set(0,-.01,-.07); B.add(halo); R.halo=halo;
    const H=joint(B,0,.016,.066,'YXZ'); sculpt().loft([[-.02,0,.022,.022],[.008,0,.032,.028],[.028,-.002,.02,.018]],7,plush).mesh(H); R.eyes=[]; for(const s of [1,-1]){ const m=new THREE.Mesh(new THREE.IcosahedronGeometry(.0195,1),black); m.position.set(s*.025,.004,.014); const w=new THREE.Mesh(disc(.0052,5),white); w.position.set(s*.033,.014,.029); w.rotation.y=s*.6; H.add(m,w); }
    const ant=[1,-1].map(s=>{ const a=joint(H,s*.012,.02,.012,'ZXY'), q=sculpt(); q.box(.004,.004,.085,s*.012,.02,.04,cream,s*.25,-.4); for(let i=0;i<7;i++){ const u=i/6; q.box(.026*(1-u*.45),.003,.005,s*(.004+u*.018),.007+u*.032,.014+u*.066,cream,s*.25,-.4); } q.mesh(a); return a; });
    const legs=[]; for(const s of [1,-1])for(let i=0;i<3;i++){ const l=joint(B,s*.026,-.018,.03-i*.024,'ZXY'); sculpt().box(.004,.05,.004,s*.004,-.024,0,rust,0,0,s*.25).box(.004,.035,.004,s*.014,-.058,0,rust,0,0,s*.15).mesh(l); legs.push([l,s,i]); }
    R.legs=[]; R.sp=1; R.beat=0; R.lit=1;
    R.tick=(dt,st)=>{ place(R,st); feel(R,st,dt); const fl=!!st.fly; ease(R,fl?'fly':st.pose==='stand'?'rest':st.pose,dt,5); const P=R.pose, t=R.t; R.beat+=dt*(fl?28+6*Math.sin(t*3.1):st.shiver?60:2.2); gaze(R,st,dt,0,.1,.05,.8); const s=Math.sin(R.beat), open=fl?s*1.05+.22:clamp(P.o,0,1.2)*-.1+.1*Math.max(0,s)*(st.asleep?.3:1)+(st.flap||0)*Math.sin(t*12)*.5;
      B.position.y=(fl?0:.075)+(fl?-s*.022:0); B.rotation.set(P.p,0,fl?clamp(-(st.spin||0)*.2,-.6,.6):0); for(const [f,h,sd] of wings){ const back=clamp(P.o,0,1.2); f.rotation.set(0,sd*(back*.85-.12),sd*(open+(fl?0:.12))); h.rotation.set(0,sd*(back*.35),sd*(open*.8+(fl?.05*Math.cos(R.beat):.03))); }
      H.rotation.set(R.hp*.5-P.p,R.hy,(st.tilt||0)*.4); ant.forEach((a,i)=>a.rotation.set(-.25-R.alert*.35+Math.sin(t*2.3+i)*.08+(st.bliss||0)*.3,0,(i?1:-1)*(.12+.1*Math.sin(t*1.7+i*2)))); for(const [l,sd,i] of legs)l.rotation.set((i-1)*-.35+(fl?.5:0),0,sd*(fl?-.15:.42)); A.rotation.x=-.12+Math.sin(t*2)*.05*(fl?2:1);
      const want=(st.glow??1)*(.86+.1*Math.sin(t*2.6)+.04*Math.sin(t*17)); R.lit=near(R.lit,want,dt*4); lampM.color.setRGB(1.0*R.lit,.62*R.lit,.2*R.lit); halo.material.opacity=.7*Math.min(1.2,R.lit); halo.scale.setScalar(.6+.4*R.lit); const w=.42+.3*R.lit; wm.color.setRGB(w,w*.96,w*.9); R.blob.visible=!fl; };
    R.collar=null; R.head=H; R.back=[[H,0,.03,.0],[B,0,.05,.05],[B,0,.055,.01],[A,0,.04,-.03],[A,0,.036,-.08]]; R.high=.14; R.radius=.15; return R; }

  // ---- the toad ---------------------------------------------------------------------------------------------
  function toad(){
    const moss=0x5b6236, dark=0x3b4126, ochre=0xb79a55, belly=0xcbb985, wart=0x7c7a42;
    const S={stand:{y:0,p:-.2,q:0,s:1}, sit:{y:0,p:-.2,q:0,s:1}, sleep:{y:-.03,p:-.04,q:0,s:1.06}, crouch:{y:-.028,p:-.05,q:0,s:1.03}, proud:{y:.055,p:-.38,q:0,s:.97}, leap:{y:.03,p:-.35,q:1,s:.95}, bow:{y:-.02,p:.14,q:0,s:1}}; const R=base('toad',1.15,S,[.42,.42]), g=R.g, B=joint(g,0,.105,0,'YXZ');
    const spots=(x,y,z,i,s)=>s<-.35?belly:s<-.02?ochre:((Math.abs(Math.round(x*38))+Math.abs(Math.round(z*31)))%4===0)?dark:moss;
    { const q=sculpt().loft([[.155,.012,.055,.028],[.135,.014,.096,.05],[.075,.01,.128,.076],[-.02,0,.15,.095],[-.105,-.012,.118,.078],[-.155,-.022,.055,.042]],10,spots); const r=L.rng(5); for(let i=0;i<20;i++){ const a=.35+r()*2.45, z=-.12+r()*.2, w=.136-Math.abs(z)*.25, x=Math.cos(a)*w, y=Math.sin(a)*w*.62; q.spike([x*.92,y*.92,z],[x*1.09,y*1.1+.002,z],.012+r()*.008,5,r()<.5?wart:ochre); }
      for(const s of [-1,1])q.loft([[.03,.055,.018,.014,s*.088],[-.01,.058,.026,.02,s*.098],[-.06,.045,.016,.012,s*.098]],6,wart); q.mesh(B); }
    // the mouth goes all the way round
    const J=joint(B,0,-.004,.03); sculpt().loft([[.12,-.012,.048,.012],[.1,-.018,.09,.02],[.045,-.022,.116,.026],[-.01,-.03,.1,.02]],9,belly).mesh(J); const lip=sculpt(); for(let i=0;i<9;i++){ const a=-1.25+i/9*2.5,b=-1.25+(i+1)/9*2.5, pt=u=>[Math.sin(u)*.118,-.001-Math.cos(u)*.0,.03+Math.cos(u)*.126]; const A=pt(a),D=pt(b); lip.quad([A[0],A[1]+.004,A[2]],[D[0],D[1]+.004,D[2]],[D[0]*1.012,D[1]-.004,D[2]+.002],[A[0]*1.012,A[1]-.004,A[2]+.002],0x2a2618); } lip.mesh(B);
    const sac=joint(B,0,-.036,.095); sculpt().loft([[-.05,0,.03,.02],[-.02,-.008,.056,.036],[.02,-.006,.05,.034],[.045,0,.022,.018]],8,0xdccf9e).mesh(sac);
    const tongue=joint(B,0,.0,.12); const tl=sculpt().loft([[0,0,.013,.006],[.9,0,.01,.005],[.96,0,.024,.014],[1,0,.016,.01]],6,0xc0607a).mesh(tongue); tl.scale.z=.01; tongue.visible=false;
    const bulge=[1,-1].map(s=>{ const e=joint(B,s*.062,.068,.082,'YXZ'); sculpt().loft([[-.03,-.004,.02,.018],[-.008,0,.032,.031],[.016,0,.029,.028],[.026,0,.018,.018]],7,(x,y,z,i,q)=>q>.2?moss:ochre).mesh(e); return e; }); R.eyes=[1,-1].map((s,i)=>eye(bulge[i],s*.015,.004,.0245,s*.52,.0185,0xd8a030,'bar',-.12));
    const arm=s=>[sculpt().loft([[.012,0,.024,.026],[-.05,0,.016,.018]],5,moss,'y'),sculpt().loft([[.006,0,.017,.018],[-.05,.002,.013,.014]],5,ochre,'y')], fing=(n,l,k)=>{ const q=sculpt(); for(let i=0;i<n;i++){ const a=(i-(n-1)/2)*.42; q.box(.008,.008,l,Math.sin(a)*l*.5,.005,Math.cos(a)*l*.5,k,a).box(.013,.009,.012,Math.sin(a)*l,.005,Math.cos(a)*l,k,a); } return q; };
    R.legs=[...[1,-1].map(s=>{ const [u,l]=arm(s); return leg({on:B,x:s*.092,y:-.024,z:.062,a:.055,b:.06,hx:s*.108,hz:.115,sole:.006,toeOut:-s*.6,upper:u,lower:l,toe:fing(4,.036,ochre)}); }),
      ...[1,-1].map(s=>leg({on:B,hind:true,bend:-1,x:s*.1,y:-.03,z:-.075,a:.095,b:.1,hx:s*.148,hz:-.045,sole:.006,toeOut:s*.75,upper:sculpt().loft([[.012,0,.04,.045],[-.045,0,.036,.04],[-.09,0,.018,.02]],6,moss,'y'),lower:sculpt().loft([[.006,0,.021,.022],[-.05,0,.016,.017],[-.098,0,.012,.012]],5,(x,y)=>y<-.05?ochre:moss,'y'),toe:fing(5,.058,ochre)}))];
    const G={off:i=>[0,.5,.55,.05][i],cycle:v=>.16+v*.1,duty:()=>.66,lift:()=>.025,tuck:.03,fidget:.24};
    const collar=new THREE.Mesh(new THREE.TorusGeometry(.03,.006,4,9),new THREE.MeshStandardMaterial({color:0x8a6d38,roughness:.6})); collar.position.set(.11,.03,.02); collar.rotation.y=.9; collar.visible=false; B.add(collar); R.collar=collar; R.carry=joint(B,0,.0,.16); R.gulp=0; R.puff=0;
    R.tick=(dt,st)=>{ place(R,st); feel(R,st,dt); ease(R,st.air?'leap':st.pose,dt,st.air?16:7); const P=R.pose, t=R.t, sp=Math.hypot(st.vx,st.vz), w=clamp(sp/.3,0,1), a=R.ph*TAU; gaze(R,st,dt,0,.2,.1,.7);
      const flut=st.asleep?.25:1, th=Math.max(0,Math.sin(t*7.5))*.12*flut+(st.puff||0)*1.0; R.puff=near(R.puff,th,dt*(st.puff?7:22)); sac.scale.set(1+R.puff*.75,1+R.puff*1.15,1+R.puff*.85); sac.position.z=.095+R.puff*.028; const br=Math.sin(t*1.9)*.012*flut;
      B.position.y=.105+P.y+w*.008*Math.sin(a*2); B.rotation.set(P.p+(st.air?clamp(-st.vy*.12,-.5,.55):0)+R.hp*.25,clamp(R.hy,-.7,.7)*.35,(st.tilt||0)*.18+w*.05*Math.sin(a)); B.scale.set(P.s*(1+br),(1-br*.5)*(1+(st.squash||0)),1/P.s);
      J.position.y=-.004-(st.mouth||0)*.036; J.rotation.x=(st.mouth||0)*.32; const T=st.tongue||0; tongue.visible=T>.02; if(T>.02){ tl.scale.z=T*(st.reach||.6); tongue.rotation.x=R.hp*.6+.1; }
      bulge.forEach((e,i)=>{ e.position.y=.068-(st.swallow||0)*.03-(1-R.lids)*.008; e.rotation.y=R.hy*.3; }); walk(R,st,dt,G,st.foot); R.blob.position.y=.015-Math.max(0,st.h||0)/R.size; const k=1-Math.min(.5,(st.h||0)*.6); R.blob.scale.set(.42*k,1,.42*k); };
    R.head=bulge[0]; R.back=[[B,0,.075,.09],[B,0,.095,.04],[B,0,.1,-.02],[B,0,.09,-.07],[B,0,.07,-.12]]; R.high=.24; R.radius=.17; return R; }

  // ---- the foundling: a bell that was cast wrong, buried, and walked out ------------------------------------------
  function foundling(){
    const bz=0x8a6a34, hi=0xb08a48, ver=0x4f7a6a, dk=0x3c2c18, iron=0x4a4650;
    const S={stand:{y:.012,p:-.13,r:0,fx:0,fz:0,hx:0,hz:0}, sit:{y:-.075,p:-.16,r:0,fx:.01,fz:.02,hx:0,hz:0}, hide:{y:-.171,p:0,r:0,fx:-.025,fz:0,hx:0,hz:0}, sleep:{y:-.168,p:.0,r:.13,fx:-.02,fz:0,hx:0,hz:0}, peer:{y:.03,p:-.34,r:0,fx:0,fz:0,hx:0,hz:0}, bow:{y:-.03,p:.55,r:0,fx:.01,fz:.05,hx:0,hz:0}, crouch:{y:-.09,p:.1,r:0,fx:.01,fz:0,hx:0,hz:0}}; const R=base('foundling',1.1,S,[.36,.36]), g=R.g, B=joint(g,0,.2,0,'YXZ');
    const N=12, prof=[[0,.162],[.024,.16],[.048,.141],[.1,.123],[.155,.114],[.2,.103],[.235,.08],[.255,.042]], q=sculpt(); const pt=(i,s)=>{ const [y,r]=prof[i], a=(s+.5)/N*TAU; return [Math.sin(a)*r,y-.02,Math.cos(a)*r]; }; for(let i=0;i<prof.length-1;i++)for(let s=0;s<N;s++){ const u=L.unit('verdigris',i,s), k=i===2?(s%2?hi:0x9a763a):i===0?hi:(i>3&&u<.38||u<.12)?ver:i===4&&s%3===0?dk:bz; q.quad(pt(i,s),pt(i,(s+1)%N),pt(i+1,(s+1)%N),pt(i+1,s),k); } for(let s=0;s<N;s++)q.tri([0,.243,0],pt(7,s),pt(7,(s+1)%N),bz);
    // the crack it was thrown away for, down the front and a little to one side
    q.tri([.05,-.02,.16],[.074,-.02,.15],[.054,.045,.137],0x140d08).tri([.054,.045,.137],[.066,.04,.131],[.036,.1,.123],0x140d08).tri([.032,.092,.125],[.044,.092,.122],[.05,.15,.106],0x140d08); q.mesh(B,bronze);
    const crown=new THREE.Mesh(new THREE.TorusGeometry(.026,.0095,5,9),bronze); { const n=crown.geometry.attributes.position.count, c=new Float32Array(n*3).fill(.32); for(let i=0;i<n;i++){ c[i*3]=.3; c[i*3+1]=.19; c[i*3+2]=.07; } crown.geometry.setAttribute('color',new THREE.BufferAttribute(c,3)); } crown.position.y=.258; crown.castShadow=true; B.add(crown);
    // under the rim it is dark, and in the dark there is somebody
    const dark=new THREE.Mesh(new THREE.CircleGeometry(.138,12),black); dark.rotation.x=Math.PI/2; dark.position.y=-.004; B.add(dark); const F=joint(B,0,-.036,.078,'YXZ'); sculpt().loft([[-.07,.01,.05,.03],[-.02,0,.066,.034],[.03,.002,.052,.028],[.046,.006,.03,.018]],8,0x1b1622).mesh(F); R.eyes=[eye(F,.027,-.002,.046,.3,.0165,0xa8f0c8),eye(F,-.027,-.002,.046,-.3,.0165,0xa8f0c8)];
    const C=joint(B,0,.02,-.02,'ZXY'); sculpt().loft([[0,0,.005,.005],[-.05,0,.005,.005],[-.056,0,.017,.017],[-.074,0,.022,.022],[-.09,0,.012,.012]],6,iron,'y').mesh(C);
    const toes=()=>{ const o=sculpt(); for(const a of [-.6,0,.6])o.box(.011,.011,.056,Math.sin(a)*.028,.006,Math.cos(a)*.026,iron,a).box(.008,.008,.014,Math.sin(a)*.06,.004,Math.cos(a)*.057,0x2b2830,a); return o.box(.01,.01,.03,0,.006,-.018,iron); };
    R.legs=[1,-1].map((s,i)=>leg({on:B,x:s*.05,y:-.012,z:-.012,a:.1,b:.105,hx:s*.062,hz:0,sole:.008,off:i*.5,toeOut:s*.28,m:skin,upper:sculpt().loft([[.02,0,.017,.017],[-.09,0,.01,.01]],5,iron,'y'),lower:sculpt().loft([[.008,0,.015,.015],[-.012,0,.012,.012],[-.1,0,.0075,.0075]],5,iron,'y'),toe:toes()}));
    const rib=new THREE.Mesh(new THREE.CylinderGeometry(.036,.042,.014,8,1,true),new THREE.MeshStandardMaterial({color:0x8a3a6a,roughness:.8,side:THREE.DoubleSide,flatShading:true})); rib.position.y=.24; rib.visible=false; B.add(rib); R.collar=rib;
    const G={off:i=>i*.5,cycle:v=>.18+v*.13,duty:v=>clamp(.6-v*.06,.34,.6),lift:v=>.04+Math.min(.05,v*.015),tuck:.05,fidget:.13};
    R.carry=joint(B,0,-.03,.15); R.sx=0; R.svx=0; R.sz=0; R.svz=0; R.lx=0; R.lz=0; R.lv=[0,0];
    R.tick=(dt,st)=>{ place(R,st); feel(R,st,dt); ease(R,st.pose,dt,st.pose==='hide'?13:7); const P=R.pose, t=R.t, sp=Math.hypot(st.vx,st.vz), w=clamp(sp/.6,0,1), a=R.ph*TAU; gaze(R,st,dt,0,.2,.1,1.1);
      // the bell swings a little behind its own legs, and the clapper behind the bell
      const ax=(st.vx-R.lv[0])/Math.max(dt,.004), az=(st.vz-R.lv[1])/Math.max(dt,.004), c=Math.cos(R.yaw), s=Math.sin(R.yaw), f=clamp(ax*s+az*c,-30,30), sd=clamp(ax*c-az*s,-30,30); R.lv=[st.vx,st.vz]; R.svx+=(-R.sx*90-R.svx*7-f*.5+(st.ring||0)*24*Math.sin(t*21))*dt; R.svz+=(-R.sz*90-R.svz*7+sd*.5)*dt; R.sx=clamp(R.sx+R.svx*dt,-.5,.5); R.sz=clamp(R.sz+R.svz*dt,-.5,.5);
      const step=Math.sin(a), hush=st.pose==='hide'?0:1; B.position.y=.2+P.y+Math.abs(Math.sin(a+.4))*.012*w+Math.sin(t*2.2)*.002*hush; B.position.x=step*-.014*w; B.rotation.set(P.p+R.sx+R.hp*.3*hush+w*.06-(st.air?clamp(st.vy*.1,-.4,.4):0),clamp(R.hy,-1.1,1.1)*.5*hush,P.r+R.sz+step*.1*w+(st.tilt||0)*.35); C.rotation.set(-R.sx*2.6+w*.3*Math.sin(a*2),0,-R.sz*2.6+step*.35*w);
      F.rotation.set(-B.rotation.x*.7+R.hp*.4,R.hy*.5,-B.rotation.z*.8); F.position.y=-.036-R.alert*.01+R.fear*.022; F.visible=dark.visible=P.y>-.15; for(const e of R.eyes)e.visible=P.y>-.13; walk(R,st,dt,G,st.foot); R.blob.position.y=.015-Math.max(0,st.h||0)/R.size; };
    R.head=B; R.back=[[B,0,.27,.01],[B,.04,.23,.04],[B,.06,.16,.07],[B,.05,.1,.09],[B,.03,.04,.11]]; R.high=.45; R.radius=.15; return R; }

  const MAKE={dog,cat,goose,crow,moth,toad,foundling};
  function make(k){ const R=MAKE[k](); R.reset=()=>{ plant(R); R.ph=0; }; R.spot=(u,out)=>{ const n=R.back.length-1, i=Math.min(n-1,Math.floor(u*n)), f=u*n-i, A=R.back[i], C=R.back[i+1]; A[0].updateWorldMatrix(true,false); C[0].updateWorldMatrix(true,false); v.set(A[1],A[2],A[3]).applyMatrix4(A[0].matrixWorld); v2.set(C[1],C[2],C[3]).applyMatrix4(C[0].matrixWorld); return out.copy(v).lerp(v2,f); }; R.dispose=()=>{ R.g.parent&&R.g.parent.remove(R.g); R.g.traverse(o=>{ if(o.isMesh&&o.geometry&&o!==R.blob&&o.geometry.type==='BufferGeometry')o.geometry.dispose(); }); }; return R; }
  return {make,sculpt,joint,eye,skin,sheen,bronze,shade,wing,wingTo,near,lerp,smooth,turn,kinds:Object.keys(MAKE)};
})();
