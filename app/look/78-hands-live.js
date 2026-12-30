// ---- hands, every frame ----------------------------------------------------------------------------
// One rig hung on the eye. What the hands are doing is one of a few modes; between two
// of them the old one goes down out of sight and the new one comes up. The life layer's
// arms lend it their poses in a fight.
const HH=LOOK.handkit, HA=LOOK.arms, HM=LOOK.held, u=HH.u;
if(!camera.parent)scene.add(camera);
const g=new THREE.Group(), body=new THREE.Group(); g.add(body); camera.add(g);
const armGeo=HA.buildArm(), R=new HA.Arm(1,armGeo), L=new HA.Arm(-1,armGeo); body.add(R.mesh,L.mesh);
const v3=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z), W=v3(), Q=v3(), ax=v3(), fw=v3(), pl=v3(), q4=new THREE.Quaternion(), Y_=v3(0,1,0), col=new THREE.Color();
const staff=HM.get('staff'); body.add(staff);
const S={mode:'idle',want:'idle',swap:1,stamp:-9,frame:0,low:0,phase:0,speed:0,lx:player.x,lz:player.z,yaw,pitch,lagX:0,lagY:0,roll:0,still:0,cast:1.3,castN:0,castGap:9,glow:0,flare:0,palm:v3(-.24,-.05,-.6),fight:null,hide:false,ask:null,fall:0,air:0,spell:new THREE.Color(.62,.48,1),quiet:0,heavy:0,pull:0};
const ease=k=>k<=0?0:k>=1?1:k*k*(3-2*k), mix=(a,b,k)=>a+(b-a)*k;
// ---- the path an edge has just taken: a few strokes of a wide dry brush
const SN=18, sp=new Float32Array(SN*6), smear=(()=>{ const q=new THREE.BufferGeometry(), uv=new Float32Array(SN*4), ix=[]; for(let i=0;i<SN;i++){ uv.set([i/(SN-1),0,i/(SN-1),1],i*4); if(i<SN-1)ix.push(i*2,i*2+1,i*2+2,i*2+1,i*2+3,i*2+2); }
  q.setAttribute('position',new THREE.BufferAttribute(sp,3).setUsage(THREE.DynamicDrawUsage)); q.setAttribute('uv',new THREE.BufferAttribute(uv,2)); q.setIndex(ix);
  const c=document.createElement('canvas'); c.width=128; c.height=64; const x=c.getContext('2d'); x.fillStyle='#000'; x.fillRect(0,0,128,64); let s=3; const r=()=>{ s=(s*16807)%2147483647; return s/2147483647; };
  for(let i=0;i<46;i++){ const y=64*Math.pow(r(),.6), w=1+r()*4.5, a=r()*40, l=40+r()*110, k=90+r()*165|0; x.globalAlpha=.35+.5*r(); x.fillStyle='rgb('+k+','+k+','+k+')'; x.fillRect(a*r(),64-y,l*(1-.4*r()),w*.8); } x.globalAlpha=1; x.fillStyle='#fff'; x.fillRect(0,0,110,2);
  const t=new THREE.CanvasTexture(c); t.generateMipmaps=false; t.minFilter=THREE.LinearFilter;
  const m=new THREE.ShaderMaterial({transparent:true,depthWrite:false,side:THREE.DoubleSide,blending:THREE.CustomBlending,blendSrc:THREE.OneFactor,blendDst:THREE.OneMinusSrcAlphaFactor,uniforms:{uLens:u.uLens,map:{value:t},uC:{value:new THREE.Color()},uK:{value:0}},
    vertexShader:'uniform vec2 uLens; varying vec2 vU; void main(){ vU=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);'+HH.lens+'}',
    fragmentShader:'uniform sampler2D map; uniform vec3 uC; uniform float uK; varying vec2 vU; void main(){ float s=texture2D(map,vU).r, a=pow(1.-vU.x,1.25)*uK; s=smoothstep(.12+.6*vU.x,.55+.45*vU.x,s)*(.18+.82*vU.y*vU.y); gl_FragColor=vec4((uC*s+vec3(.5)*s*s*pow(vU.y,6.))*a,s*a*.45); }'});
  const M_=new THREE.Mesh(q,m); M_.frustumCulled=false; M_.renderOrder=22; M_.visible=false; body.add(M_); return M_; })();
let smK=0, smOn=false;
function streak(p,len,bright,dt,tint){ if(bright<=0&&smK<=.01){ smear.visible=false; smOn=false; return; } smK=Math.max(bright,smK-dt*6.5); const [x,y,z,a,e]=p, ce=Math.cos(e), dx=Math.sin(a)*ce, dy=Math.sin(e), dz=-Math.cos(a)*ce, put=i=>{ const l0=len[1]*.55, l1=len[0]*1.04; sp.set([x+dx*l0,y+dy*l0,z+dz*l0,x+dx*l1,y+dy*l1,z+dz*l1],i*6); };
  if(!smOn){ smOn=true; for(let i=0;i<SN;i++)put(i); } else { sp.copyWithin(6,0,(SN-1)*6); put(0); } smear.geometry.attributes.position.needsUpdate=true; smear.material.uniforms.uK.value=smK; smear.material.uniforms.uC.value.setRGB(tint[0],tint[1],tint[2]); smear.visible=true; }
// ---- lent by the fight. p: where the grip is and which way it points; o.two: how far up
// the shaft the other hand goes; o.fists; o.block.
function wield(p,o){ S.stamp=S.frame; S.fight=o; const [x,y,z,a,e]=p, ce=Math.cos(e); ax.set(Math.sin(a)*ce,Math.sin(e),-Math.cos(a)*ce);
  R.elbow.set(.44+x*.25,-.62+y*.35,.10); L.elbow.set(-.42+x*.1,-.66+y*.2,.08);
  if(o.fists){ R.pose('fist',22); R.open(x,y,z,ax,pl.set(-.85,-.25,.35)); L.pose('fist',22); const b=o.block?1:0; L.elbow.set(-.46,-.66,.08); L.open(o.lx,o.ly,o.lz,fw.set(.16+.2*b,.86,-.5),pl.set(.9,-.1,.4)); }
  else { R.pose('grip',22); R.hold(x,y,z,ax);
    if(o.two){ const s=o.two; L.pose('grip',18); L.elbow.set(-.40+x*.3,-.62+y*.3,.06); L.hold(x+ax.x*s,y+ax.y*s,z+ax.z*s,ax); }
    else spellHand(clock,o.block?1:0,-o.lower*.62,.02,0); }
  S.palmOn=!o.two&&!o.fists; }
// ---- the hand with something burning in it. b: held up between you and them.
let clock=0;
function spellHand(t,b,dy,dz,rest_){ const c=S.cast, kind=S.castN%3, out_=c<.07?c/.07:c<.2?1:1-ease((c-.2)/.34), k=Math.max(0,out_), away=(rest_||0)*(1-k);
  const wait=S.still>9?ease((S.still-9)/1.2)*(1-ease((S.still-14.2)/1.2)):0;
  const br=Math.sin(t*1.7)*.004, x=mix(-.262+wait*.08,[-.115,-.15,-.10][kind],k), y=mix(-.150+br+wait*.02,[-.055,-.03,-.075][kind],k)+(dy||0)-away*.36, z=mix(-.56,-.72,k)+(dz||0);
  fw.set(mix(.30,.04,k),mix(.62,.93,k),mix(-.72,-.34,k)); pl.set(mix(.86,.12,k),mix(.22,.10,k),mix(.30,-1,k));
  if(wait>0){ pl.applyAxisAngle(Y_,-wait*2.2+Math.sin(t*.9)*.3*wait); }
  if(b){ fw.set(.30,.88,-.35); pl.set(.35,.1,-.9); }
  L.pose(k>.35?(kind===1?'sign':'thrust'):b?'thrust':wait>.5?(Math.sin(t*2.1)>0?'claw':'rest'):'claw',k>.35?30:c<1.2?10:7);
  L.elbow.set(-.52+k*.14,-.66,.08+(1-k)*.05); L.tremble=k>.2&&c<.3?1:0;
  L.open(b?-.265:x,b?-.165+(dy||0):y,b?-.55:z,fw,pl);
  // where the thing in it sits: a hand's breadth off the palm
  S.palm.copy(pl).normalize().multiplyScalar(.062).add(L.pos).addScaledVector(fw.normalize(),.045); S.palmOn=away<.7; }
// ---- walking about: the staff in one hand, a word in the other
const sway=v3(), axis=v3();
function idle(t,dt){ const run=Math.min(1,S.speed/14), c=S.cast, hit=c<.5?Math.sin(Math.min(1,c/.12)*Math.PI*.5)*(1-ease((c-.12)/.38)):0;
  // Nothing said for a while: the off hand goes down out of the way and the staff leans on
  // the shoulder. Standing about, it comes up now and then to be looked at.
  const look=S.still>8.4&&S.still<14.6; S.quiet+=((c>9&&!look?1:0)-S.quiet)*Math.min(1,dt*(c<1?16:look?3:1.5)); const q=ease(S.quiet);
  const x=.318+.026*q+.006*Math.sin(t*.8), y=-.232-.050*q+Math.sin(t*1.7+.5)*.004-run*.02+hit*.05, z=-.58+hit*.03;
  axis.set(.40+.10*q-hit*.16-S.lagX*1.6+Math.sin(t*.62)*.012,.80,-.50-hit*.22+run*.10+S.lagY*1.2); axis.normalize();
  R.pose('grip'); R.elbow.set(.50,-.68,.10); R.hold(x,y,z,axis,.12);
  staff.position.set(x,y,z); staff.quaternion.setFromUnitVectors(Y_,axis); staff.rotateY(2.2+Math.sin(t*.3)*.03);
  spellHand(t,0,-run*.03,0,q); }
// A line in the water. S.heavy is what is on the end of it, 0 to 1.
const cane=HM.get('rod'), tip=v3(); body.add(cane);
function rod(t){ const h=S.heavy, sh=h>.05?Math.sin(t*23)*.004*h:0, x=.150, y=-.168+Math.sin(t*1.5)*.004-h*.02, z=-.56; axis.set(-.10+Math.sin(t*.7)*.01+sh,.60+h*.34,-.80+h*.30).normalize();
  R.pose('grip'); R.elbow.set(.50,-.66,.10); R.hold(x,y,z,axis,.1); L.pose('fist',14); L.elbow.set(-.34,-.66,.12); const a=h>.05?t*9:Math.sin(t*.4)*.2; L.open(x-.105+Math.cos(a)*.016,y-.062+Math.sin(a)*.016,z+.06,fw.set(.80,.10,-.45),pl.set(.35,-.80,.4));
  cane.position.set(x,y,z); cane.quaternion.setFromUnitVectors(Y_,axis); cane.rotateY(.5); S.palmOn=false; tip.copy(axis).multiplyScalar(2.05).add(cane.position); }
// Two fists on the reins, low, given a tug when you haul on them. A word can still be said.
function reins(t){ const p=S.pull, c=Math.cos(S.phase)*.006; R.pose('grip'); L.pose('grip'); R.elbow.set(.42,-.62,.12); R.hold(.105,-.235+p*.05+c,-.50+p*.09,axis.set(-.75,.62,-.1).normalize(),.2); S.palmOn=false;
  if(S.cast<.7)spellHand(t,0,-.04,0,0); else { L.elbow.set(-.42,-.62,.12); L.hold(-.105,-.235+p*.05-c,-.50+p*.09,axis.set(.75,.62,-.1).normalize(),-.2); } }
// Whether the eye is where the hands are.
const seen=()=>{ const c=camera.position; return !LENS.fov&&!S.hide&&Math.abs(c.x-player.x)<.8&&Math.abs(c.z-player.z)<.8&&Math.abs(c.y-player.y-CONFIG.eyeHeight)<1.15; };
const DRAW={idle,rod,reins,fight(){},none(){}};
function late(t,dt){ clock=t; const n=S.frame++; dt=Math.min(.05,dt); u.uTime.value=t;
  const see=seen(); g.visible=see; if(!see){ S.yaw=yaw; S.pitch=pitch; S.lx=player.x; S.lz=player.z; LOOK.magic?.palm?.(null); return; }
  // the lens: one angle of view for the hands, whatever the eye is doing, narrower on a tall screen
  const tall=camera.aspect<1.35?1.35/camera.aspect:1, k=Math.tan(camera.fov*Math.PI/360)/(Math.tan(HH.LENS*Math.PI/360)*Math.min(2.1,tall)); u.uLens.value.set(k,k);
  // where you have been going and how you have been turning
  const vx=(player.x-S.lx)/Math.max(.001,dt), vz=(player.z-S.lz)/Math.max(.001,dt), sp_=Math.min(18,Math.hypot(vx,vz)); S.lx=player.x; S.lz=player.z; S.speed+=((sp_>17.9?0:sp_)-S.speed)*Math.min(1,dt*9); if(player.onGround)S.phase+=dt*Math.min(12.5,4+S.speed*.55)*Math.min(1,S.speed/2.2);
  let dy=yaw-S.yaw, dp=pitch-S.pitch; dy=Math.atan2(Math.sin(dy),Math.cos(dy)); S.yaw=yaw; S.pitch=pitch; const lim=.05; S.lagX+=((Math.max(-lim,Math.min(lim,dy/Math.max(dt,.004)*.018)))-S.lagX)*Math.min(1,dt*10); S.lagY+=((Math.max(-lim,Math.min(lim,dp/Math.max(dt,.004)*.018)))-S.lagY)*Math.min(1,dt*10);
  S.air+=((player.onGround?0:Math.max(-1,Math.min(1,player.vy*.14)))-S.air)*Math.min(1,dt*9);
  S.cast+=dt; S.still=S.speed<.3&&Math.abs(dy)+Math.abs(dp)<.002&&S.cast>6?S.still+dt:0; if(S.still>32)S.still=0;
  // what they should be doing
  const fighting=n-S.stamp<=1, want=S.ask?S.ask():null; S.want=fighting?'fight':want||'idle'; const talk=anyOverlayOpen()&&!S.still_;
  if(S.want!==S.mode){ S.swap-=dt*8; if(S.swap<=0){ S.mode=S.want; S.swap=0; smear.visible=false; smK=0; } } else S.swap=Math.min(1,S.swap+dt*6);
  S.low+=((talk?1:0)-S.low)*Math.min(1,dt*7);
  const drop=(1-ease(S.swap))*.62+S.low*.30, m=S.mode, still=m==='fight'?.45:1, a=Math.min(1,S.speed/5)*still, run=Math.min(1,S.speed/14);
  g.visible=m!=='none'&&S.low<.985; staff.visible=m==='idle'; cane.visible=m==='rod'; if(!g.visible){ LOOK.magic?.palm?.(null); return; }
  if(m!=='fight'||!fighting)DRAW[m](t,dt);
  body.position.set(Math.cos(S.phase)*(.011+.012*run)*a-S.lagX*.55,-Math.abs(Math.sin(S.phase))*(.013+.016*run)*a-drop-S.air*.045+S.lagY*.45,(Math.sin(S.phase*2)*.006*a)+run*.02); body.rotation.set(S.lagY*.5+S.air*.05,-S.lagX*.8,Math.cos(S.phase)*.012*a-S.lagX*.5);
  R.finish(t,dt); L.finish(t,dt); third(t,dt);
  // the glow in the palm, and what it throws on the metal
  S.spell.set(spellColor); const mx=Math.max(S.spell.r,S.spell.g,S.spell.b,.001); S.spell.multiplyScalar(1/mx); S.flare=Math.max(0,S.flare-dt*3.4); u.uSpell.value.copy(S.spell).multiplyScalar(.80+.12*Math.sin(t*2.3)+S.flare*.9);
  const on=S.palmOn&&m!=='none'?1:0; S.glow+=(on-S.glow)*Math.min(1,dt*6); const fl=(.62+.10*Math.sin(t*9.1)+.07*Math.sin(t*23.7))*S.glow+S.flare*2.4; u.uGlowC.value.copy(S.spell).lerp(col.setRGB(1,1,1),.1).multiplyScalar(fl*1.5);
  W.copy(S.palm).applyQuaternion(body.quaternion).add(body.position); u.uGlowP.value.copy(W);
  LOOK.magic?.palm?.(on?S.palm:null,body,S.spell,S.flare,t,dt,S.cast); }
LIFE_HOOKS.late.push(late);
// ---- what has become of them: steel as a rule; bone, frost, or fingers that came through
let worn='plain'; const wardrobe={plain:armGeo};
function dress(name,o){ if(name===worn)return; worn=name; const q=wardrobe[name]||(wardrobe[name]=HA.buildArm(o)); R.wear(q); L.wear(q); }
const SHAPE_={widow:{bare:0x6d5f70},bone:{steel:0xc4b48e,matt:true},cold:{steel:0x86a8d0,wool:0x1c2c48}};
// A third one, for those who have had it fitted. It has its own ideas about what to do.
let spare=null; const beat=[.30,.42,.40,.3,.42,.40,.3,.46,.42,.3,.5,.46,.32,.3,.8,.2,.3];
function third(t,dt){ if(!S.third){ if(spare)spare.mesh.visible=false; return; } if(!spare){ spare=new HA.Arm(-1,wardrobe.widow||(wardrobe.widow=HA.buildArm(SHAPE_.widow))); body.add(spare.mesh); } spare.mesh.visible=true;
  const a=Math.sin(t*.37)*.5+Math.sin(t*.83)*.3, tap=t%7<1.6; for(let f=0;f<4;f++)beat[1+f*3]=.30+(tap?.45*Math.max(0,Math.sin(t*13-f*.8)):.12*Math.sin(t*.9+f)); spare.pose(beat,14); spare.elbow.set(.02,-.78,-.22); spare.open(-.045+a*.03,-.300+Math.sin(t*.6)*.008-ease(S.quiet)*.02,-.60,fw.set(.10+a*.3,.80,-.55),pl.set(a*.6,.25,.9)); spare.finish(t,dt); }
LOOK.hands={late,g,body,R,L,S,dress:n=>dress(n,SHAPE_[n]),gripAt:(p,s)=>LOOK.hands.world(p.copy((s>0?R:L).pos)),
  // a bare one, out in the world and the size it is, for whoever is being stroked
  bare(skin){ const a=new HA.Arm(1,HA.buildArm({naked:true,bare:skin}),{world:true}); a.mesh.renderOrder=0; a.mesh.visible=false; scene.add(a.mesh); return a; },tip:p=>LOOK.hands.world(p.copy(tip)),wield,streak,staff,held:HM.get,u,seen,
  // A word is let go. Hands back where it leaves from, in the world.
  cast(colour){ S.castN++; S.cast=0; S.flare=1; S.still=0; return LOOK.hands.palmAt(new THREE.Vector3()); },
  flare(n=1){ S.flare=Math.max(S.flare,n); },
  // from the hands' own lens to the world the eye sees
  world(p){ const k=u.uLens.value.x; p.applyQuaternion(body.quaternion).add(body.position); p.x*=k; p.y*=k; return p.applyQuaternion(camera.quaternion).add(camera.position); },
  palmAt(p){ return LOOK.hands.world(p.copy(S.palm)); } };
LIFE_HOOKS.looks=LOOK;
LOOK.report.hands={triangles:armGeo.index.count/3*2};
