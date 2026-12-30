// ---- what the light does once it is out of the window --------------------------
{ const K=LOOK.keep, H=K.halos; K.settle();
  // every halo is one quad turned to the eye; the lot is one draw
  if(H.length){ const q=new THREE.InstancedBufferGeometry(); q.setAttribute('position',new THREE.Float32BufferAttribute([-1,-1,0,1,-1,0,1,1,0,-1,1,0],3)); q.setIndex([0,1,2,0,2,3]); q.instanceCount=H.length;
    q.setAttribute('spot',new THREE.InstancedBufferAttribute(new Float32Array(H.flatMap(h=>h.slice(0,4))),4)); q.setAttribute('tint',new THREE.InstancedBufferAttribute(new Float32Array(H.flatMap(h=>h.slice(4,7))),3));
    const m=new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,uniforms:{clock:K.clock},
      vertexShader:'attribute vec4 spot;attribute vec3 tint;uniform float clock;varying vec2 q;varying vec3 c;void main(){q=position.xy;vec4 p=viewMatrix*vec4(spot.xyz,1.);float d=length(p.xyz);float beat=1.+.06*sin(clock*6.+spot.x*3.)+.05*sin(clock*2.3+spot.z);c=tint*beat*exp(-d*.0016)*smoothstep(.5,4.,d);p.xyz+=normalize(-p.xyz)*min(spot.w*.18,d*.5);p.xy+=position.xy*spot.w*.5;gl_Position=projectionMatrix*p;}',
      fragmentShader:'varying vec2 q;varying vec3 c;void main(){float r=dot(q,q);if(r>1.)discard;float a=(1.-r)*(1.-r);gl_FragColor=vec4(c*(a*a*.75+a*.12),1.);}'});
    const o=new THREE.Mesh(q,m); o.name='keep-halos'; o.frustumCulled=false; o.renderOrder=4; scene.add(o); K.haloMesh=o; }
  LOOK.report.keep={triangles:Math.round(K.tris),halos:H.length};
}
// ---- the light behind the citadel -------------------------------------------------
// From any quarter the towers stand against a brightness in the murk, in
// whatever colour the watch has lent the fog. One quad, kept behind them.
{ const K=LOOK.keep, u={clock:K.clock,tone:{value:new THREE.Color()},eye:{value:0}}, m=new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,fog:false,uniforms:u,
    vertexShader:'varying vec2 q;void main(){q=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:'varying vec2 q;uniform vec3 tone;uniform float clock,eye;void main(){vec2 p=vec2(q.x,q.y*1.05+.12);float r=length(p);if(r>1.)discard;float a=atan(p.x,p.y+.42);float ray=.5+.5*sin(a*17.+sin(a*5.+clock*.021)*2.2+clock*.03);float g=pow(1.-r,1.7);gl_FragColor=vec4(tone*eye*g*(.78+.34*ray*smoothstep(.1,.6,r)),1.);}'});
  const o=new THREE.Mesh(new THREE.PlaneGeometry(2,2),m); o.name='citadel-glory'; o.scale.set(185,150,1); o.renderOrder=-1; o.frustumCulled=false; scene.add(o);
  o.onBeforeRender=()=>{ const f=scene.fog.color, k=Math.max(f.r,f.g,f.b,.02); u.tone.value.copy(f).multiplyScalar(1/k); const l=u.tone.value; l.lerp(new THREE.Color(1,1,1),.06); };
  LOOK.keep.glory={mesh:o,power:.3}; }
