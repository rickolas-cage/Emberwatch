// Things that move in the dark: the small scenes, the ones a person could think
// they had imagined. Each is {near(): a place or null, start, tick, end}; v.k is
// how much of it is there, 0 to 1, and runs down by itself once v.over is set.
const H=LOOK.haunts, W=H.world, E=H.eye, V=H.voice, {TAU,sin,cos,hyp,max,min,clamp,mix,ease,wrap,rnd,any,glow,smoke,shadow}=H.kit;
const S=H.scenes={}, OFF=.001;

// ---------- window glass ----------
// One pane of old glass laid over a lit window, with a room behind it drawn by
// the pixel: a lamp that can be carried past, and somebody standing.
const PN=26, pg=new THREE.InstancedBufferGeometry(), pA=new THREE.InstancedBufferAttribute(new Float32Array(PN*4),4), pB=new THREE.InstancedBufferAttribute(new Float32Array(PN*4),4), pC=new THREE.InstancedBufferAttribute(new Float32Array(PN*4),4);
{ const q=new THREE.PlaneGeometry(1,1); pg.index=q.index; pg.setAttribute('position',q.attributes.position); pg.setAttribute('uv',q.attributes.uv); pg.setAttribute('aP',pA); pg.setAttribute('aL',pB); pg.setAttribute('aF',pC); }
H.pane={w:.54,h:.7,out:.045};             // the size of a lit window, and how far before it the glass is laid
const pm=new THREE.Mesh(pg,new THREE.ShaderMaterial({uniforms:{...THREE.UniformsUtils.clone(THREE.UniformsLib.fog),uS:{value:new THREE.Vector2(.54,.7)},uSky:H.night.uSky},fog:true,transparent:true,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-4,
  // aP place and heading; aL the lamp, in the pane's own metres, and its strength; aF the figure: beside, back, how much, and the glass itself
  vertexShader:`attribute vec4 aP,aL,aF; varying vec2 vQ; varying vec3 vD; varying vec4 vL,vF; uniform vec2 uS;\n#include <fog_pars_vertex>\nvoid main(){ float c=cos(aP.w),s=sin(aP.w); vec3 r=vec3(c,0.,-s),n=vec3(s,0.,c); vQ=position.xy*uS; vec3 w=aP.xyz+r*vQ.x+vec3(0.,vQ.y,0.); vec3 d=w-cameraPosition; vD=vec3(dot(d,r),d.y,-dot(d,n)); vL=aL; vF=aF; vec4 mvPosition=viewMatrix*vec4(w,1.); gl_Position=projectionMatrix*mvPosition;\n#include <fog_vertex>\n}`,
  fragmentShader:`varying vec2 vQ; varying vec3 vD; varying vec4 vL,vF; uniform vec2 uS; uniform vec3 uSky;\n#include <fog_pars_fragment>
float el(vec2 p,vec2 c,vec2 r){ return length((p-c)/r)-1.; }
void main(){ vec2 g=abs(vQ)/uS; float frame=max(step(.455,g.x),step(.465,g.y)); vec2 c=fract((vQ/uS+.5)*vec2(4.,5.)); float lead=max(frame,max(step(abs(vQ.x),.017),max(max(step(c.x,.07),step(.93,c.x)),max(step(c.y,.06),step(.94,c.y)))));
  vec2 dir=vD.xy/max(.2,vD.z); vec2 at=vQ+dir*(.35+vF.y);
  float L=length(vQ+dir*.7-vL.xy); vec3 lamp=vec3(1.,.62,.24)*(vL.z*(exp(-L*L*1.3)*1.25+exp(-L*L*16.)*2.2)); vec3 room=mix(vec3(.012,.014,.03),uSky*.35,.5)*(.8+.6*(vQ.y/uS.y+.5))+lamp;
  float s=1.-vF.y*.28; vec2 p=(at-vec2(vF.x,-.03))/s; float hood=min(el(p,vec2(0.,.05),vec2(.155,.2)),el(p,vec2(0.,-.42),vec2(.3,.34))); float body=smoothstep(.12,-.04,hood)*vF.z;
  float face=smoothstep(.16,-.1,el(p,vec2(0.,.035),vec2(.094,.135))); float eyes=min(min(el(p,vec2(-.037,.058),vec2(.021,.03)),el(p,vec2(.037,.058),vec2(.021,.03))),el(p,vec2(0.,-.042),vec2(.017,.028+.012*vF.y))); vec3 skin=vec3(.62,.68,.86)*(.55+.8*smoothstep(-.12,.12,p.y+p.x*.5))*(1.-vF.y*.62); skin=mix(skin,vec3(.01,.01,.03),smoothstep(.12,-.12,eyes));
  room=mix(room,vec3(.02,.018,.035),body); room=mix(room,skin,face*vF.z); float shade=smoothstep(.2,-.1,min(el(vQ+dir*.5,vL.xy+vec2(vL.w*.3,-.06),vec2(.14,.2)),el(vQ+dir*.5,vL.xy+vec2(vL.w*.32,-.62),vec2(.26,.5)))); room*=1.-.85*shade*step(.01,abs(vL.w))*min(1.,vL.z);
  float glint=pow(clamp(1.-abs(vQ.x*.8+vQ.y-.12)*6.,0.,1.),2.); room+=uSky*glint*.5; vec3 col=mix(room,vec3(.016,.012,.012),lead); gl_FragColor=vec4(col,vF.w);\n#include <fog_fragment>\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}`})); pm.name='haunt-glass'; pm.frustumCulled=false; pm.matrixAutoUpdate=false; pm.visible=false; pm.renderOrder=1; scene.add(pm);
const panes=[], pane=(w)=>{ if(panes.length>=PN)return null; const q={w,lx:9,ly:9,lk:0,lw:0,fx:0,fb:0,fk:0,a:1}; panes.push(q); return q; };
H.glass=()=>{ pm.visible=panes.length>0; if(!panes.length)return; pm.material.uniforms.uS.value.set(H.pane.w,H.pane.h); panes.forEach((q,i)=>{ const w=q.w,o=H.pane.out; pA.array.set([w.x+sin(w.ry)*o,w.y,w.z+cos(w.ry)*o,w.ry],i*4); pB.array.set([q.lx,q.ly,q.lk,q.lw],i*4); pC.array.set([q.fx,q.fb,q.fk,q.a],i*4); }); pg.instanceCount=panes.length; pA.needsUpdate=pB.needsUpdate=pC.needsUpdate=true; };
const unpane=q=>{ const i=panes.indexOf(q); if(i>=0)panes.splice(i,1); };
const fronts=(r0,r1,ok)=>CITY_FRONTS.filter(f=>{ const d=hyp(f.x-E.x,f.z-E.z); if(d<r0||d>r1)return false; const x=f.x+sin(f.ry)*(f.d*.5+.3),z=f.z+cos(f.ry)*(f.d*.5+.3); return sin(f.ry)*(E.x-x)+cos(f.ry)*(E.z-z)>d*.42&&(!ok||ok(f,x,z,d)); });

// Somebody at an upstairs window, watching the street. They do not care to be
// watched back.
S.face={near(){ const l=fronts(7,27,(f,x,z)=>W.sees(x,3,z,1)&&W.facing(x,3,z)>.3); while(l.length){ const f=l.splice(Math.floor(rnd(l.length)),1)[0],w=W.windows(f); if(w.length>1)return {f,w,x:f.x,z:f.z}; } return null; },
  start(v){ const up=v.w.filter(w=>w.y>3), pool=up.length?up:v.w, n=rnd()<.25?min(3,pool.length):1; v.q=[]; for(let i=0;i<n;i++){ const w=pool.splice(Math.floor(rnd(pool.length)),1)[0],q=pane(w); if(!q)break; q.a=0; q.fx=rnd(-.05,.05); q.late=i*rnd(.15,.5); q.back=1; v.q.push(q); } v.x=v.q[0].w.x; v.z=v.q[0].w.z; v.seen=0; },
  tick(v,t,dt){ const q0=v.q[0].w; const c=W.facing(q0.x,q0.y,q0.z),d=hyp(q0.x-E.x,q0.z-E.z); if(c>.965)v.seen+=dt; else v.seen=max(0,v.seen-dt*.3); if(!v.off&&(v.seen>1.5||d<5.5&&c>.5||v.age>26))v.off=v.age; for(const q of v.q){ q.a=v.k*min(1,v.age*2); const go=v.off?clamp((v.age-v.off-q.late)/1.1):0; q.back=v.off?ease(go)*1.35:max(0,1-v.age*.7); q.fb=q.back; q.fk=v.off?1-clamp((go-.55)/.45):min(1,v.age); } if(v.off&&v.age-v.off>3.4)v.over=true; },
  end(v){ for(const q of v.q)unpane(q); }};

// Every light in a house goes out, and then one lamp is carried up through it,
// room by room and floor by floor, by somebody in no hurry.
S.lamp={secs:80,near(){ const l=fronts(13,44,(f,x,z)=>f.stories>1&&W.sees(x,4,z,1)&&W.facing(x,3,z)>.15); while(l.length){ const f=l.splice(Math.floor(rnd(l.length)),1)[0],w=W.windows(f); if(w.length>=4&&w.length<=16)return {f,w,x:f.x,z:f.z}; } return null; },
  start(v){ v.rows=[]; v.q=v.w.map((w,i)=>{ const q=pane(w); q.a=0; q.late=.4+i*rnd(.2,.42); const r=v.rows.find(r=>Math.abs(r.y-w.y)<.9)||(v.rows.push({y:w.y}),v.rows[v.rows.length-1]); q.row=r; return q; }); v.rows.sort((a,b)=>a.y-b.y); v.dark=max(...v.q.map(q=>q.late))+2.2; v.half=v.f.w*.5; v.u=-v.half-1.2; v.row=0; v.dir=1; v.hold=0; v.stops=0; },
  tick(v,t,dt){ let on=1; if(v.age>v.dark&&!v.done){ if(v.hold>0){ v.hold-=dt; on=v.last?clamp(v.hold/.25):1; if(v.hold<=0&&v.last){ v.done=v.age; V.puff(v.x,8,v.z); } } else { v.u+=v.dir*dt*1.15; if(v.row===v.rows.length-1&&v.dir*v.u>0&&!v.last){ v.last=true; v.hold=3.4; } else if(rnd()<dt*.12&&v.stops<2&&Math.abs(v.u)<v.half){ v.hold=rnd(1,2.6); v.stops++; } if(v.dir*v.u>v.half+1.5){ v.row++; v.dir*=-1; } } } const y=(v.rows[min(v.row,v.rows.length-1)]?.y||0)+.05+sin(t*5.2)*.02, k=v.age>v.dark&&!v.done?on*(.9+.1*sin(t*17)*sin(t*11)):0;
    for(const q of v.q){ q.a=v.k*clamp((v.age-q.late)*7); q.lx=v.u-q.w.u; q.ly=y-q.w.y; q.lk=k*(Math.abs(q.ly)<1.2?1:.05); q.lw=v.dir; } if(v.done&&v.age-v.done>4)v.over=true; },
  end(v){ for(const q of v.q)unpane(q); }};

// ---------- hoops ----------
// Hoops, bowled down the street by nobody, and the lights that run after them.
S.hoops={near:()=>W.street(8,24,26,{front:.35}),start(v){ const s=rnd()<.5?1:-1; v.s=s; v.yaw=Math.atan2(v.ux*s,v.uz*s); v.h=[0,1,2].map(i=>({p:v.take('hoop'),u:-13-i*rnd(2.2,3.4),o:rnd(-1.6,1.6),v:rnd(2.7,3.3),r:0,f:0,s:rnd(.95,1.25),c:rnd(9),fall:i===1?rnd(3,9):1e9})); for(const h of v.h){ const c=any([[1,.75,.4],[.55,.85,1],[1,.55,.85]]); [h.p.r,h.p.g,h.p.b]=c; } v.note=0; },
  tick(v,t,dt){ let all=true; for(const h of v.h){ const p=h.p; if(h.u>h.fall){ h.f+=dt; h.v=max(0,h.v-dt*2.2); } h.u+=h.v*dt; const k=ease((h.u+13)/3)*ease((13-h.u)/3)*(h.f?clamp(5-h.f):1)*v.k; if(h.u<13&&(!h.f||h.f<5))all=false; const lean=h.f?min(1.5,h.f*h.f*.3)+sin(h.f*h.f*5)*.1*clamp(2.6-h.f):sin(t*2.1+h.c)*.13, side=h.o+sin(t*.9+h.c)*.35; h.r+=(h.v+(h.f&&h.f<2.6?h.f*3:0))*dt/(.5*h.s); p.x=v.x+v.ux*v.s*h.u-v.uz*side; p.z=v.z+v.uz*v.s*h.u+v.ux*side; const g=W.ground(p.x,p.z); p.s=h.s; p.y=g+max(.04,cos(lean)*.5*h.s); p.yaw=v.yaw+sin(t*.9+h.c)*.12+(h.f?h.f*h.f*.6:0); p.roll=lean; p.set(0,h.r,0,0); p.a=k; p.touch();
      const b=Math.abs(sin(t*6+h.c)), q=h.u-1.2; if(!h.f||h.f<3)for(let i=0;i<3;i++){ const lag=q-i*.24; glow(v.x+v.ux*v.s*lag-v.uz*side,g+.75+b*.22-i*.13,v.z+v.uz*v.s*lag+v.ux*side,.5-i*.13,0xffe2b0,k*(.85-i*.25),i?0:.3); } if(h.f&&!h.t&&h.f>2){ h.t=1; V.comb(p.x,p.y,p.z,520,.04); } }
    if(t>v.note){ v.note=t+rnd(.5,1.4); const h=any(v.h); if(!h.f)V.comb(h.p.x,1,h.p.z,any([784,880,988,1175,1319]),.022); } if(all||v.age>16)v.over=true; }};

// ---------- the mushroom ----------
// It has only ever been a mushroom while you were looking.
S.mushroom={secs:95,near(){ for(let i=0;i<46;i++){ const a=rnd(TAU),r=rnd(6.5,13),x=E.x+sin(a)*r,z=E.z+cos(a)*r; if(!W.open(x,z,.45)||W.open(x,z,2.2)&&i<30||onRoad(x,z,-1.6)||!W.sees(x,W.ground(x,z)+.5,z,.5))continue; if(W.facing(x,.4,z)>.35&&i<38)continue; return {x,z}; } return null; },
  start(v){ const p=v.p=v.take('mushroom'); p.x=v.x;p.z=v.z;p.y=W.ground(v.x,v.z); p.s=rnd(1.5,1.9); p.yaw=rnd(TAU); v.sit=1; v.mv=0; v.wait=v.age+rnd(1,3); v.trips=0; v.goal=null; v.ph=0; if(W.hidden(p.x,p.y+.3,p.z))v.k=1; },
  tick(v,t,dt){ const p=v.p,d=hyp(p.x-E.x,p.z-E.z),c=W.facing(p.x,p.y+.4,p.z), watched=c>.74&&W.sees(p.x,p.y+.5,p.z,.5), near=d<2.6; const flee=near||v.flee; if(near&&!v.flee&&!watched){ v.flee=true; }
    if(!v.goal&&!watched&&v.age>v.wait){ for(let i=0;i<14&&!v.goal;i++){ const away=W.yawTo(E.x,E.z,p.x,p.z), a=flee?away+rnd(-.8,.8):rnd(TAU), r=flee?rnd(4,7):rnd(1.4,4), x=p.x+sin(a)*r,z=p.z+cos(a)*r; if(W.open(x,z,.4)&&W.open((x+p.x)/2,(z+p.z)/2,.35)&&hyp(x-E.x,z-E.z)>3)v.goal=[x,z]; } if(!v.goal)v.wait=v.age+1; }
    const walk=v.goal&&!watched; v.sit=clamp(v.sit+(walk?-dt*5:watched?dt*(v.goal?1.6:3):dt*3)); if(walk&&v.sit<.3){ const yaw=Math.atan2(v.goal[0]-p.x,v.goal[1]-p.z); p.yaw+=wrap(yaw-p.yaw)*min(1,dt*9); const sp=(flee?3.4:1.5)*dt; p.x+=sin(p.yaw)*sp; p.z+=cos(p.yaw)*sp; v.ph+=dt*(flee?22:13); if(hyp(v.goal[0]-p.x,v.goal[1]-p.z)<.25){ v.goal=null; v.trips++; v.wait=v.age+rnd(1.2,5); if(v.flee&&d>7)v.flee=false; } }
    const s=v.sit,g=sin(v.ph)*(1-s); p.y=W.ground(p.x,p.z)-s*.15+Math.abs(g)*.05; p.set(1,0,0,g*.13,0,0,0); p.set(2,s*.02-(1-s)*.12,0,-g*.1,0,-s*.03,0); p.set(3,g*1.0,0,0); p.set(4,-g*1.0,0,0); p.size(5,s>.55?OFF:1); p.touch(); shadow(p.x,p.y+s*.15,p.z,.62*p.s*.6,.6*v.k); if(s<.5&&rnd()<dt*9)v.sp=(v.sp||[]).concat({x:p.x,y:p.y+.5,z:p.z,a:v.age}); if(v.sp){ v.sp=v.sp.filter(q=>v.age-q.a<1.6); for(const q of v.sp){ const k=(v.age-q.a)/1.6; glow(q.x,q.y+k*.4,q.z,.13,0xe39aff,(1-k)*.7*v.k,.4); } }
    glow(p.x,p.y+.45*p.s,p.z,1.5,0xb45aff,.13*v.k); if(v.age>85&&!watched||d>34)v.over=true; }};

// ---------- rats ----------
// Down the gutter in a string, and into the drain they came for.
S.rats={near:()=>W.street(5,19,15,{front:.2}),start(v){ const s=rnd()<.5?1:-1, side=(v.ux*(E.z-v.z)-v.uz*(E.x-v.x))>0?1:-1; v.s=s; v.o=(v.w*.5-.28)*side*(rnd()<.7?1:-1); v.r=[]; for(let i=0;i<7;i++){ const p=v.take('rat'); if(!p)break; p.s=rnd(1.15,1.6); v.r.push({p,u:-7.5-i*rnd(.5,1),o:rnd(-.16,.16),v:rnd(4.2,5.4),stop:rnd()<.35?rnd(-5,4):99,c:rnd(9)}); } V.skitter(v.x,.2,v.z); v.sq=0; },
  tick(v,t,dt){ const at=u=>[v.x+v.ux*v.s*u-v.uz*v.o,v.z+v.uz*v.s*u+v.ux*v.o]; let left=0; for(const u of[-7.5,7.5]){ const [x,z]=at(u); shadow(x,W.ground(x,z)+.012,z,.52,.97*v.k,Math.atan2(v.ux,v.uz)); }
    for(const q of v.r){ const p=q.p; if(q.gone)continue; if(q.u>q.stop){ q.wait=(q.wait??rnd(.4,1.3))-dt; if(q.wait<=0)q.stop=99; } else q.u+=q.v*dt*(1+.35*sin(t*3+q.c)); if(q.u>=7.6){ q.gone=true; p.a=0; p.touch(); continue; } left++; const [x,z]=at(q.u), end=min(q.u+7.5,7.5-q.u), sit=q.u>q.stop; const h=sit?0:t*24+q.c; p.x=x-v.uz*q.o;p.z=z+v.ux*q.o; p.yaw=Math.atan2(v.ux*v.s,v.uz*v.s)+sin(t*4+q.c)*.14; p.y=W.ground(x,z)+(sit?0:Math.abs(sin(h))*.045)-ease(1-end/.5)*.25; p.pitch=sit?-.34+sin(t*9)*.03:ease(1-(7.5-q.u)/.6)*.7-ease(1-(q.u+7.5)/.6)*.7; p.a=q.u<-7.5?0:v.k; p.set(1,sit?.2+sin(t*13)*.12:0,sit?sin(t*2.3+q.c)*.8:0,0); p.set(2,0,sin(h*.5)*.35,0); p.set(3,0,sin(h*.5-1)*.5,0); p.set(4,sin(h)*.9,0,0); p.set(5,-sin(h+.6)*.9,0,0); p.touch(); if(p.a>.5)shadow(p.x,p.y+.01,p.z,.24*p.s,.55); }
    if(t>v.sq){ v.sq=t+rnd(.8,1.8); const q=any(v.r); if(q&&!q.gone)V.skitter(q.p.x,.2,q.p.z); } if(!left||v.age>14)v.over=true; }};

// ---------- a parliament ----------
// They come in one at a time to the same roof, and every one of them faces you.
S.parliament={secs:40,near(){ const l=W.around(E.x,E.z,13,34,p=>p.kind==='ridge'&&p.y<17&&p.f.ridge>p.f.eave-1&&W.facing(p.x,p.y,p.z)>.35&&W.sees(p.x,p.y+.4,p.z,2)); return l.length?{at:any(l),x:l[0].x,z:l[0].z}:null; },
  start(v){ const f=v.at.f,co=cos(f.ry),si=sin(f.ry); v.x=f.x;v.z=f.z; v.spots=[...H.world.perches.filter(p=>p.f===f&&!p.used)]; const e=v.spots.filter(p=>p.kind==='eave'); for(let i=0;i<e.length-1;i++)for(const k of[.33,.67])v.spots.push({x:mix(e[i].x,e[i+1].x,k),y:mix(e[i].y,e[i+1].y,k),z:mix(e[i].z,e[i+1].z,k),ry:f.ry,kind:'eave',f,used:false}); for(const u of[-.7,.7,-1.4,1.4])if(Math.abs(u)<f.w*.3)v.spots.push({x:f.x+co*u,y:v.at.y,z:f.z-si*u,ry:f.ry,kind:'ridge',f,used:false}); v.b=[]; v.due=0; },
  tick(v,t,dt){ if(!v.go&&v.spots.length&&v.b.length<11&&v.age>v.due){ v.due=v.age+rnd(.25,1.1); const at=v.spots.splice(Math.floor(rnd(v.spots.length)),1)[0],b=H.tenants.raven(at,'fly'); if(b){ b.scene=v; v.b.push(b); } } let sat=0; for(const b of v.b)if(H.tenants.landed(b)){ sat++; b.next=t+9; b.want=clamp(wrap(W.yawTo(b.p.x,b.p.z)-b.p.yaw),-2.4,2.4); b.nod=.25; b.cock=v.age%6<3?.3:-.1; }
    const d=hyp(v.x-E.x,v.z-E.z); if(!v.full&&(!v.spots.length||v.b.length>=11)&&sat===v.b.length)v.full=v.age; if(!v.go&&(d<8.5||v.full&&v.age-v.full>8||v.age>34)){ v.go=v.age; for(const b of v.b){ b.scene=null; if(H.tenants.landed(b))H.tenants.burst(b,rnd()<.6); } v.b=[]; v.over=true; } },
  end(v){ for(const b of v.b)b.scene=null; }};

// ---------- the thin one ----------
// On a far ridge, against the sky, and gone when you look back. Then nearer.
S.thin={secs:130,near(r1=78){ const l=W.around(E.x,E.z,30,r1,p=>p.kind==='ridge'&&p.f.stories>1&&p.y<20&&W.sees(p.x,p.y+1.6,p.z,2)); return l.length?{at:any(l),x:l[0].x,z:l[0].z}:null; },
  start(v){ const p=v.p=v.take('thin'); p.a=0; v.n=0; v.put=at=>{ v.at=at; p.x=at.x;p.z=at.z;p.y=at.y-.12; v.x=at.x;v.z=at.z; v.seen=0; v.up=false; v.since=v.age; p.s=1.05; }; v.put(v.at); },
  tick(v,t,dt){ const p=v.p,at=v.at,c=W.facing(at.x,at.y+3,at.z),d=hyp(at.x-E.x,at.z-E.z); if(!v.up){ if(c<.5||v.age-v.since>2.5){ v.up=true; } } p.a=v.k*(v.up?c<.5?1:min(1,p.a+dt*.7):0); if(v.up){ if(c>.9)v.seen+=dt; p.yaw=W.yawTo(at.x,at.z); const w=sin(t*1.3)*.5+sin(t*2.9)*.25; p.set(1,.1+sin(t*.5)*.03,0,sin(t*.33)*.03); p.set(2,clamp((at.y-E.y+3)/d,0,.6),0,v.seen>1.6?ease((v.seen-1.6)*.8)*.62:sin(t*.4)*.08); p.set(3,.1+sin(t*.6)*.05,0,.08); p.set(4,-.25,0,0); p.set(5,.1+sin(t*.6+1)*.05,0,-.08); p.set(6,-.25+(v.seen>2.6?-ease((v.seen-2.6)*.7)*1.5:0),0,v.seen>3.4?sin(t*5)*.22:0); p.set(7,.35+w*.3,0,w*.16); p.touch();
        if(v.seen>.7&&c<.45||d<22){ if(d<22&&c>.45){ p.a=0; smoke(p.x,p.y+1.5,p.z,5,0x1a1830,.8); } v.n++; const l=v.n<3&&W.around(E.x,E.z,20,max(26,d*.72),q=>q.kind==='ridge'&&q!==at&&W.sees(q.x,q.y+1.6,q.z,2)&&W.facing(q.x,q.y,q.z)<.5); if(l&&l.length)v.put(any(l)); else { v.k=0; v.over=true; V.caw(at.x,at.y,at.z); } p.a=0; p.touch(); } }
    if(v.age>70&&!v.seen||v.seen>14)v.over=true; }};

// ---------- the lady on the wall ----------
S.lady={secs:90,near(){ const l=[]; for(const w of WALL_WALKS)for(let i=0;i<180;i++){ const a=i/180*TAU,x=cos(a)*(w.r-2.1),z=sin(a)*(w.r-2.1),d=hyp(x-E.x,z-E.z); if(d<24||d>88||min(Math.abs(x),Math.abs(z))<20||!W.sees(x,w.top+1.6,z,4))continue; l.push({x,z,a,w,d}); } const f=l.filter(q=>W.facing(q.x,q.w.top+1,q.z)>.3); return f.length?any(f):l.length?any(l):null; },
  start(v){ v.p=v.take('lady'); v.dir=rnd()<.5?1:-1; v.a0=v.a; v.halt=0; v.p.s=1.12; v.turn=0; v.lift=0; v.near=1; },
  tick(v,t,dt){ const p=v.p,R=v.w.r-2.1,d=hyp(p.x-E.x,p.z-E.z); if(v.halt>0){ v.halt-=dt; v.turn=min(1,v.turn+dt*.5); } else { v.turn=max(0,v.turn-dt*.6); v.a+=v.dir*dt*.62*(1-v.turn)/R; if(rnd()<dt*.055&&v.age>6)v.halt=rnd(5,9); if(Math.abs(v.a-v.a0)*R>17){ v.dir*=-1; v.a0=v.a; v.halt=6; } } const go=Math.atan2(-sin(v.a)*v.dir,cos(v.a)*v.dir); p.x=cos(v.a)*R;p.z=sin(v.a)*R;p.y=v.w.top+.1+sin(t*.8)*.05; v.x=p.x;v.z=p.z; p.yaw=go+wrap(W.yawTo(p.x,p.z)-go)*ease(v.turn);
    // come nearer and there is less of her; at the end only the lamp
    v.near=min(v.near,clamp((d-13)/13)); p.a=v.k*(.35+.65*v.near)*(v.near>0?1:0)*1.05; const L=ease(v.turn); p.set(1,.04+sin(t*.7)*.02,sin(t*.5)*.05,0); p.set(2,.12*L,sin(t*.4)*.1,sin(t*.3)*.06); p.set(3,-.5*L+sin(t*.9)*.04,0,-.1*L); p.set(4,.5*L+sin(t*1.7)*.14,0,sin(t*1.3)*.1); p.set(5,sin(t*.9+1)*.05,0,.05); p.set(6,sin(t*.8)*.05,sin(t*.6)*.16,0); p.set(7,sin(t*.8-1)*.09,sin(t*.6-.9)*.3,0); p.set(8,.12+sin(t*1.1)*.1,sin(t*.7)*.12,0); p.touch();
    const y=p.yaw,lx=p.x+(cos(y)*-.24+sin(y)*.5)*1.12,lz=p.z+(sin(y)*.24+cos(y)*.5)*1.12,ly=p.y+(.95+.35*L)*1.12+(v.near<=0?(v.age-(v.lost=v.lost||v.age))*.7:0); glow(lx,ly,lz,3.4,0xffb868,v.k*(.5+.06*sin(t*13))*(v.lost?clamp(1-(v.age-v.lost)/6):1)); glow(lx,ly,lz,.7,0xffe6b4,v.k*(v.lost?clamp(1-(v.age-v.lost)/6):1),.3); glow(p.x,p.y+1.1,p.z,4.6,0x5a86ff,.11*p.a); smoke(p.x,p.y+.15,p.z,2.6,0x8fa2dc,.16*p.a); if(v.lost&&v.age-v.lost>6||v.age>80)v.over=true; }};

// ---------- the ones in the graveyard ----------
// They stand among the stones with their backs to you. One after another they
// stop doing that.
S.shades={secs:75,near(){ const G=GRAVES(); const d=hyp(G.cx-E.x,G.cz-E.z); return d<78?{x:G.cx,z:G.cz,G}:null; },
  start(v){ const l=[...v.G.stones].filter(s=>hyp(s.x-E.x,s.z-E.z)>8), back=W.yawTo(E.x,E.z,v.x,v.z)+rnd(-.3,.3); v.s=[]; for(let i=0;i<16&&l.length;i++){ const s=l.splice(Math.floor(rnd(l.length)),1)[0],p=v.take('shade'); if(!p)break; const a=(s.ry||0); p.x=s.x+sin(a)*.95+rnd(-.2,.2);p.z=s.z+cos(a)*.95; if(!W.open(p.x,p.z,.15)){ p.x=s.x-sin(a)*.95; p.z=s.z-cos(a)*.95; } p.y=W.ground(p.x,p.z)+.12; p.s=rnd(.92,1.16); p.yaw=back; p.a=0; v.s.push({p,late:i*.35+rnd(.3),turn:0,c:rnd(9),back}); } v.s.sort((a,b)=>hyp(b.p.x-E.x,b.p.z-E.z)-hyp(a.p.x-E.x,a.p.z-E.z)); v.s.forEach((s,i)=>{ s.at=15+i*1.15; }); },
  tick(v,t,dt){ let any_=false; for(const s of v.s){ const p=s.p,d=hyp(p.x-E.x,p.z-E.z); if(d<5.5)s.off=s.off||v.age; if(v.age>58)s.off=s.off||v.age+rnd(4); s.turn=clamp(s.turn+(v.age>s.at?dt*.32:0)); const want=W.yawTo(p.x,p.z); p.yaw=s.back+wrap(want-s.back)*ease(s.turn)+sin(t*.4+s.c)*.05; const off=s.off?clamp((v.age-s.off)/2.4):0; p.a=v.k*clamp((v.age-s.late)/2.5)*(1-off)*.95; if(p.a>0)any_=true; p.y=W.ground(p.x,p.z)+.14+sin(t*.8+s.c)*.06+off*1.6; p.sy=1+off*.5; p.set(1,.34-.3*ease(s.turn)+sin(t*.6+s.c)*.03,0,sin(t*.5+s.c)*.07); p.set(2,-.1+sin(t*.7+s.c)*.05,0,0); p.touch(); smoke(p.x,p.y+.1,p.z,2.2,0x7f9ae0,.13*p.a); } if(!any_&&v.age>8)v.over=true; }};
const GRAVES=()=>WILD_SITES.graves;

// ---------- the mobile ----------
// Somebody's crib, once. It turns over the crossing, it plays, it runs down.
const AIR=[659,784,880,1047,1175,1319];
S.mobile={secs:62,near(){ const s=W.street(10,24,8,{front:.45}); return s; },
  start(v){ v.p=v.take('mobile'); v.p.x=v.x;v.p.z=v.z; v.g=W.ground(v.x,v.z); v.rot=0; v.beat=0; v.n=0; v.tune=[0,2,4,3,2,0,1,3,2,4,5,4,2,1,0,0]; const j=Math.floor(rnd(3)); v.tune=v.tune.map((n,i)=>clamp(n+(i%4===j?1:0),0,5)); },
  tick(v,t,dt){ const p=v.p,wind=clamp((56-v.age)/16,.0,1), sp=.12+.5*wind; v.rot+=dt*sp; p.y=v.g+6.1+sin(t*.5)*.14+(1-ease(v.age/4))*1.4; p.s=1.25; p.a=v.k; p.set(1,sin(t*.4)*.06,v.rot,cos(t*.46)*.06); const K=H.species.mobile; K.items.forEach((j,i)=>p.set(j,sin(t*1.1+i*2)*.1,-v.rot*1.7+i*1.3+sin(t*.5+i)*.4,sin(t*.9+i)*.14,0,sin(t*.8+i*1.7)*.12,0)); p.touch(); glow(v.x,p.y-1,v.z,8,0xffcf8a,.12*v.k); glow(v.x,v.g+.3,v.z,6.5,0xffb870,.1*v.k);
    for(let i=0;i<8;i++){ const a=i*2.4+v.rot*.6,f=(t*.09+i*.137)%1; glow(v.x+cos(a)*(1.2+i*.22),p.y-1.2-f*4,v.z+sin(a)*(1.2+i*.22),.16,0xfff0c4,sin(f*Math.PI)*.8*v.k,.45); } if(v.age>v.beat&&wind>.02){ v.beat=v.age+.42+(1-wind)*1.3; const n=v.n++; if(n%8!==7)V.comb(v.x,p.y,v.z,AIR[v.tune[n%16]]*(1-.012*(1-wind)),.05); if(n%4===0)V.comb(v.x,p.y,v.z,AIR[v.tune[n%16]]/2,.03); } if(v.age>58)v.over=true; }};

// ---------- the bell with no tower ----------
S.bell={secs:46,near:()=>W.street(20,52,10,{front:.35}),
  start(v){ const p=v.p=v.take('bell'); v.g=W.ground(v.x,v.z); p.x=v.x;p.z=v.z;p.y=v.g+14.4; p.s=1.25; p.yaw=W.yawTo(v.x,v.z)+rnd(-.5,.5); p.a=0; v.rings=[]; v.side=0; },
  tick(v,t,dt){ const p=v.p,A=ease(v.age/7)*ease((37-v.age)/7)*.62,T=3.7,s=sin(v.age/T*TAU); p.a=v.k*min(1,v.age*.4); p.set(1,0,0,s*A); p.set(2,0,0,-sin(v.age/T*TAU-.75)*A*1.25); p.set(3,0,0,0,0,max(-.6,-s*A*1.2),0); p.touch(); const sd=Math.sign(cos(v.age/T*TAU)); if(sd!==v.side){ v.side=sd; if(A>.3){ V.bell(p.x,p.y-1,p.z,116); for(const b of[...H.tenants.birds])if(H.tenants.landed(b)&&hyp(b.p.x-v.x,b.p.z-v.z)<34&&rnd()<.6)H.tenants.burst(b,true); const r=v.take('hoop'); if(r){ r.x=p.x;r.z=p.z;r.y=p.y-2; r.r=.75;r.g=.7;r.b=1.5; v.rings.push({r,a:v.age}); } } }
    for(let i=v.rings.length-1;i>=0;i--){ const q=v.rings[i],k=(v.age-q.a)/3.2; if(k>=1){ v.drop(q.r); v.rings.splice(i,1); continue; } q.r.s=2.6+ease(k)*30; q.r.sy=.8; q.r.set(0,0,k*2,Math.PI/2); q.r.a=v.k*(1-k)*(1-k)*.95; q.r.touch(); } glow(p.x,p.y-1.2,p.z,7,0x8a7bff,.12*p.a*(1+A)); if(v.age>40)v.over=true; }};

// ---------- eyes ----------
S.eyes={secs:24,near(){ for(let i=0;i<40;i++){ const a=rnd(TAU),r=rnd(9,22),x=E.x+sin(a)*r,z=E.z+cos(a)*r; if(W.facing(x,1,z)<.4||!W.open(x,z,.5)||W.open(x,z,2.4)||onRoad(x,z,0)||!W.sees(x,W.ground(x,z)+.6,z,.5)||(H.LAMPS||[]).some(l=>hyp(l.x-x,l.z-z)<9))continue; return {x,z}; } return null; },
  start(v){ v.e=[]; const n=2+Math.floor(rnd(4)); for(let i=0;i<n;i++)v.e.push({x:v.x+rnd(-1.3,1.3),z:v.z+rnd(-1.3,1.3),y:W.ground(v.x,v.z)+rnd(.25,i?1.1:2.3),w:rnd(.07,.15),c:any([0xffb02e,0xff5a2a,0xa6ff5a,0xe8e2ff]),on:rnd(4),off:rnd(13,19),b:rnd(9)}); },
  tick(v,t,dt){ let l=0; for(const e of v.e){ const d=hyp(e.x-E.x,e.z-E.z); if(d<5)e.off=min(e.off,v.age+rnd(.3)); const k=clamp((v.age-e.on)*4)*clamp((e.off-v.age)*6)*(sin(t*.9+e.b)>.965?0:1)*v.k; if(v.age<e.off)l++; if(k<=0)continue; const y=W.yawTo(e.x,e.z)+sin(t*.35+e.b)*.3, sx=cos(y)*e.w,sz=-sin(y)*e.w; for(const s of[-1,1])glow(e.x+sx*s,e.y+sin(t*.7+e.b)*.02,e.z+sz*s,.2+e.w*1.3,e.c,k*.95,.42); } if(!l)v.over=true; }};
