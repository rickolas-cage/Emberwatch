// The near air: a halo round every lamp that is lit and a cone of light under
// the ones in the street, one draw call for the lot; and mist that comes up off
// open ground, wanders and goes.
const quad=()=>{ const g=new THREE.InstancedBufferGeometry(); g.setAttribute('position',new THREE.Float32BufferAttribute([-1,-1,0,1,-1,0,1,1,0,-1,1,0],3)); g.setIndex([0,1,2,0,2,3]); return g; };
const inRoom=(x,z)=>interiorDoors.some(r=>r.kind!=='cell'&&Math.abs(x-r.cx)<r.w*.5+.2&&Math.abs(z-r.cz)<r.d*.5+.2);
{ const rows=[], street=new Set(CITY_LANTERNS.map(r=>r.entry&&r.entry.light).filter(Boolean)), hsl={};
  for(const e of lights){ const l=e.light; if(l.parent!==scene||e.home||e.base<.28)continue; const p=l.position, foot=terrainAt(p.x,p.z); if(p.y<foot+1.5||p.y>foot+60||inRoom(p.x,p.z))continue;
    l.color.getHSL(hsl); const warm=l.color.r>l.color.b, post=street.has(l);
    rows.push({e,x:p.x,y:p.y,z:p.z,s:post?1.75:Math.min(2.6,.85+e.base*.9),kind:0,c:l.color,k:warm?.62:.5});
    if(post)rows.push({e,x:p.x,y:p.y-.25,z:p.z,s:p.y-.25-foot,kind:1,c:l.color,k:.20}); }
  const g=quad(), n=rows.length, at=new Float32Array(n*4), tone=new Float32Array(n*4), kind=new Float32Array(n);
  rows.forEach((r,i)=>{ at.set([r.x,r.y,r.z,r.s],i*4); tone.set([Math.sqrt(r.c.r),Math.sqrt(r.c.g),Math.sqrt(r.c.b),r.k],i*4); kind[i]=r.kind; });
  g.setAttribute('at',new THREE.InstancedBufferAttribute(at,4)); g.setAttribute('kind',new THREE.InstancedBufferAttribute(kind,1)); const level=new THREE.InstancedBufferAttribute(tone,4); level.setUsage(THREE.DynamicDrawUsage); g.setAttribute('tone',level); g.instanceCount=n;
  const U={uTime:auroraUniforms.uTime,uDense:{value:.0054}};
  const m=new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,side:THREE.DoubleSide,uniforms:U,
    vertexShader:`attribute vec4 at,tone; attribute float kind; uniform float uTime,uDense; varying vec2 vP; varying vec4 vC; varying float vK;
      void main(){ vP=position.xy; vK=kind; vec4 mid=viewMatrix*vec4(at.xyz,1.0); float d=length(mid.xyz);
        float a=tone.a*exp(-pow(d*uDense*1.05,2.0))*(1.0-smoothstep(120.0,210.0,d)); vec4 p;
        if(kind<.5){ a*=smoothstep(.6,3.2,d)*(.93+.07*sin(uTime*3.1+at.x*2.0+at.z)); p=mid; p.xyz*=1.0-min(.35/max(d,.5),.3); p.xy+=position.xy*at.w*(1.0+min(d*.012,.9)); }
        else { a*=smoothstep(2.5,9.0,d); float down=.5-.5*position.y; vec2 side=normalize(vec2(cameraPosition.z-at.z,-(cameraPosition.x-at.x))+1e-4); float w=mix(.22,2.15,down);
          p=viewMatrix*vec4(at.x+side.x*position.x*w,at.y-down*at.w,at.z+side.y*position.x*w,1.0); }
        vC=vec4(tone.rgb,a); gl_Position=a>.004?projectionMatrix*p:vec4(2.0,2.0,2.0,1.0); }`,
    fragmentShader:`varying vec2 vP; varying vec4 vC; varying float vK;
      void main(){ float v; if(vK<.5){ float r=length(vP); if(r>1.0)discard; float q=1.0-r; v=q*q*.46+pow(q,7.0)*.9; } else { float down=.5-.5*vP.y, q=1.0-vP.x*vP.x; v=q*q*pow(1.0-down,1.25)*smoothstep(0.0,.06,down); }
        gl_FragColor=vec4(vC.rgb*vC.a*v,1.0); }`});
  const mesh=new THREE.Mesh(g,m); mesh.name='lamp-air'; mesh.frustumCulled=false; mesh.renderOrder=3; scene.add(mesh); mesh.onBeforeRender=()=>{ U.uDense.value=scene.fog.density; };
  // a lamp that has been put out has no halo
  let at_=0; LIFE_HOOKS.late.push(t=>{ mesh.visible=SKY_SWITCH.lamps!==false&&!DETAIL.plain&&!SKY_TURN.foreign&&!(activeInterior&&activeInterior.kind==='cell'); if(t<at_||!mesh.visible)return; at_=t+.6; let moved=false;
    for(let i=0;i<n;i++){ const r=rows[i], l=r.e.light, k=r.k*Math.min(1,Math.max(0,l.intensity/Math.max(.01,r.e.base*(l.userData.lampScale||1))*1.4)); if(Math.abs(tone[i*4+3]-k)>.02){ tone[i*4+3]=k; moved=true; } } if(moved)level.needsUpdate=true; });
  LOOK.sky.lamps=mesh; LOOK.report.sky.lampAir=n;
}
{ const N=34, g=quad(), at=new Float32Array(N*4), more=new Float32Array(N*4), puffs=[], hash=(a,b)=>LOOK.seed(a*3.1,b*1.7,5); let turn=0;
  g.setAttribute('at',new THREE.InstancedBufferAttribute(at,4).setUsage(THREE.DynamicDrawUsage)); g.setAttribute('more',new THREE.InstancedBufferAttribute(more,4).setUsage(THREE.DynamicDrawUsage)); g.instanceCount=N;
  const uC={value:new THREE.Color()}, uK={value:1};
  const m=new THREE.ShaderMaterial({transparent:true,depthWrite:false,side:THREE.DoubleSide,uniforms:{uNoise:auroraUniforms.uNoise,uTime:auroraUniforms.uTime,uC,uK},
    vertexShader:`attribute vec4 at,more; varying vec2 vP; varying vec4 vM; void main(){ vP=position.xy; vec2 to=cameraPosition.xz-at.xz; float d=length(to); vec2 side=normalize(vec2(to.y,-to.x)+1e-4);
        vM=vec4(more.xy,at.w,more.z*smoothstep(4.0,14.0,d)*(1.0-smoothstep(70.0,95.0,d))); vec3 p=vec3(at.x+side.x*position.x*at.w,at.y+(position.y*.5+.5)*more.w,at.z+side.y*position.x*at.w); gl_Position=vM.a>.004?projectionMatrix*viewMatrix*vec4(p,1.0):vec4(2.0,2.0,2.0,1.0); }`,
    fragmentShader:`uniform sampler2D uNoise; uniform float uTime,uK; uniform vec3 uC; varying vec2 vP; varying vec4 vM;
      void main(){ float y=vP.y*.5+.5; vec2 q=vec2(vP.x*vM.z*.012,y*.10)+vM.xy; float n=texture2D(uNoise,q+vec2(uTime*.0035,0.0)).g*.6+texture2D(uNoise,q*2.3-vec2(uTime*.005,uTime*.002)).r*.4;
        float e=(1.0-vP.x*vP.x); e*=e*smoothstep(0.0,.22,y)*pow(1.0-y,1.15)*2.1; gl_FragColor=vec4(uC,clamp(e*smoothstep(.30,.72,n),0.0,1.0)*vM.a*uK); }`});
  const mesh=new THREE.Mesh(g,m); mesh.name='ground-mist'; mesh.frustumCulled=false; mesh.renderOrder=2; scene.add(mesh);
  const lay=(p,t,first)=>{ turn++; const a=hash(turn,t)*6.283, r=12+Math.sqrt(hash(t,turn+9))*62, x=camera.position.x+Math.cos(a)*r, z=camera.position.z+Math.sin(a)*r;
    p.life=13+hash(turn,3)*14; p.t=first?hash(turn,8)*p.life:0; p.x=x; p.z=z; p.w=8+hash(turn,5)*10; p.h=1.5+hash(turn,6)*2.2; p.u=hash(turn,1); p.v=hash(turn,2);
    const out=Math.hypot(x,z)>384; p.k=colliderBlocked(x,z,2.5)?0:out?.50:onRoad(x,z,1)?.20:.34; p.y=terrainAt(x,z)-.25; };
  for(let i=0;i<N;i++)puffs.push({t:0,life:0});
  let first=true;
  LIFE_HOOKS.late.push((t,dt)=>{ mesh.visible=SKY_SWITCH.mist!==false&&!DETAIL.plain&&!SKY_TURN.foreign&&!activeInterior; if(!mesh.visible)return;
    for(let i=0;i<N;i++){ const p=puffs[i]; p.t+=dt; if(p.t>=p.life||Math.abs(p.x-camera.position.x)+Math.abs(p.z-camera.position.z)>170)lay(p,t,first); p.x+=dt*.42; p.z+=dt*.17;
      const k=Math.sin(Math.PI*Math.min(1,p.t/p.life)); at[i*4]=p.x; at[i*4+1]=p.y; at[i*4+2]=p.z; at[i*4+3]=p.w; more[i*4]=p.u; more[i*4+1]=p.v; more[i*4+2]=p.k*k; more[i*4+3]=p.h; }
    first=false; g.attributes.at.needsUpdate=true; g.attributes.more.needsUpdate=true; });
  mesh.onBeforeRender=()=>{ uC.value.setRGB(AIR[16],AIR[17],AIR[18]).multiplyScalar(1.12); };
  LOOK.sky.mist=mesh; LOOK.report.sky.mist=N;
}
// Plain detail lies dry.
{ const dry=plain=>{ const m=scene.getObjectByName('street-puddle'); if(m)m.visible=!plain; }; DETAIL_CHANGED.push(dry); dry(DETAIL.plain); }
