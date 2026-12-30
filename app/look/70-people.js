// The people's own running things: the stir in their hems, the edge the sky
// puts on them, and one cloud of soft points for what hangs about a figure at
// night, the bloom round a lantern at a belt and breath in the cold. One draw.
LOOK.people=EMBER.people={look:npcKitLook,rig:npcKitRig,lod:npcKitLod,flesh:fleshResident,trade:npcDressTrade,mat:NPC_KIT_MAT,uni:NPC_KIT_UNI,looks:NPC_KIT_LOOKS};
{
  const LAMPS=22, BREATHS=8, PUFFS=3, N=LAMPS+BREATHS*PUFFS, pos=new Float32Array(N*3), tint=new Float32Array(N*4), size=new Float32Array(N), g=new THREE.BufferGeometry();
  g.setAttribute('position',new THREE.BufferAttribute(pos,3)); g.setAttribute('tint',new THREE.BufferAttribute(tint,4)); g.setAttribute('size',new THREE.BufferAttribute(size,1));
  const mat=new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,uniforms:{uH:{value:600}},
    vertexShader:'attribute vec4 tint; attribute float size; uniform float uH; varying vec4 vT; void main(){ vT=tint; vec4 p=modelViewMatrix*vec4(position,1.0); p.z+=0.12; gl_Position=projectionMatrix*p; gl_PointSize=min(400.0,size*uH*projectionMatrix[1][1]/max(0.2,-p.z)); }',
    fragmentShader:'varying vec4 vT; void main(){ vec2 q=gl_PointCoord*2.0-1.0; float d=dot(q,q); if(d>1.0||vT.a<=0.001)discard; float k=1.0-d; gl_FragColor=vec4(vT.rgb*vT.a*(k*k*k*0.75+0.25*k*k),1.0); }'});
  const cloud=new THREE.Points(g,mat); cloud.name='people-glow'; cloud.frustumCulled=false; cloud.renderOrder=3; scene.add(cloud);
  let near=[], cold=[], at=-1; const rim=new THREE.Color(), v=new THREE.Vector3();
  const bearers=villagers.filter(n=>n.lampAt);
  LIFE_HOOKS.late.push((t,dt)=>{
    const now=performance.now()/1000, cx=camera.position.x, cz=camera.position.z;
    NPC_KIT_UNI.uNpcTime.value=now%4096;
    // the rim is the sky's: the light from above, with something of the fog
    rim.copy(hemi.color).multiplyScalar(.62).lerp(scene.fog?scene.fog.color:hemi.color,.25); NPC_KIT_UNI.uNpcRim.value.lerp(rim,.06);
    if(now-at>.4||now<at){ at=now;
      const D=n=>(n.g.position.x-cx)**2+(n.g.position.z-cz)**2;
      near=bearers.filter(n=>n.g.visible&&D(n)<3600).sort((a,b)=>D(a)-D(b)).slice(0,LAMPS);
      cold=villagers.filter(n=>n.g.visible&&!n.breathless&&!n.sculpt&&!n.sculptBody&&n.parts&&D(n)<130).sort((a,b)=>D(a)-D(b)).slice(0,BREATHS); }
    let i=0;
    for(;i<LAMPS;i++){ const n=near[i]; if(!n||!n.g.visible){ tint[i*4+3]=0; continue; }
      const L=n.lampAt, s=n.g.scale.x, a=n.g.rotation.y, c=Math.cos(a), q=Math.sin(a), d=Math.hypot(n.g.position.x-cx,n.g.position.z-cz);
      pos[i*3]=n.g.position.x+(L[0]*c+L[2]*q)*s; pos[i*3+1]=n.g.position.y+L[1]*s; pos[i*3+2]=n.g.position.z+(L[2]*c-L[0]*q)*s;
      size[i]=(.5+L[3]*.55)*s; tint[i*4]=1; tint[i*4+1]=.52; tint[i*4+2]=.17; tint[i*4+3]=.42*Math.min(1,(60-d)/14)*(.93+.07*Math.sin(now*7.3+n.phase*5)*Math.sin(now*3.1+n.phase)); }
    // breath: one long out-breath every four seconds or so, going up and apart
    for(let b=0;b<BREATHS;b++){ const n=cold[b];
      for(let k=0;k<PUFFS;k++,i++){ const T=3.4+(n?(n.phase*7%1)*1.6:0), u=n?((now+n.phase*3-k*.17)%T)/1.7:2;
        if(!n||u>1||u<0||!n.g.visible){ tint[i*4+3]=0; continue; }
        v.set(0,.075,.115+.2*u).applyMatrix4(n.parts.headPivot.matrixWorld); pos[i*3]=v.x+Math.sin(now+k)*.02*u; pos[i*3+1]=v.y+.1*u*u; pos[i*3+2]=v.z;
        size[i]=.07+.2*u; const o=.085*Math.sin(Math.PI*Math.min(1,u*1.15))*(1-u); tint[i*4]=.62; tint[i*4+1]=.7; tint[i*4+2]=.95; tint[i*4+3]=Math.max(0,o); } }
    mat.uniforms.uH.value=renderer.domElement.height*.5;
    g.attributes.position.needsUpdate=g.attributes.tint.needsUpdate=g.attributes.size.needsUpdate=true;
  });
  LOOK.report.people={lamps:bearers.length,odd:villagers.filter(n=>n.breathless).length};
}
