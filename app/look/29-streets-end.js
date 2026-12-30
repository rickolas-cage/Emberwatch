// The last of the street files: what lies flat or is clear in places goes into
// the scene from here, in the city's own seventy-metre cells, and casts no
// shadow. The rest went into the city's batches as it was made.
const S=LOOK.streets, R=LOOK.report.streets;
// Puddles carry the sky: its colour, hard cloud, and the moon broken by ripples.
S.puddleMat=new THREE.ShaderMaterial({fog:true,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-4,polygonOffsetUnits:-4,
  uniforms:THREE.UniformsUtils.merge([THREE.UniformsLib.fog,{}]),
  vertexShader:`varying vec3 vW; varying vec2 vE;
    #include <fog_pars_vertex>
    void main(){ vE=uv; vec4 w=modelMatrix*vec4(position,1.); vW=w.xyz; vec4 mvPosition=viewMatrix*w; gl_Position=projectionMatrix*mvPosition;
    #include <fog_vertex>
    }`,
  fragmentShader:`uniform float uT; uniform vec3 uSky,uMoon; varying vec3 vW; varying vec2 vE;
    #include <fog_pars_fragment>
    float hs(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5); }
    float ns(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(hs(i),hs(i+vec2(1,0)),f.x),mix(hs(i+vec2(0,1)),hs(i+vec2(1,1)),f.x),f.y); }
    void main(){ vec2 px=floor(vW.xz*44.)/44.; float st=ns(px*6.3+9.), e=vE.x+(ns(px*3.1)-.5)*.5+(st-.45)*.55; float a=smoothstep(.95,.5,e); if(a<.03)discard;
      vec3 V=normalize(vW-cameraPosition); vec2 rp=vec2(ns(px*5.+uT*.35)-.5,ns(px*5.+40.-uT*.3)-.5)*.09; vec3 r=normalize(reflect(V,normalize(vec3(rp.x,1.,rp.y))));
      vec2 c=r.xz/(r.y+.22)*1.6; float cl=smoothstep(.5,.62,ns(c+uT*.02)*.65+ns(c*2.7)*.35); vec3 col=uSky*(.1+.28*(1.-r.y))+uSky*cl*.5;
      float m=dot(r,uMoon); col+=vec3(.75,.8,1.)*(smoothstep(.9965,.9975,m)*1.6+pow(max(m,0.),60.)*.18); col+=vec3(1.,.45,.13)*vE.y*(.35+.5*ns(px*7.+uT*.5));
      float fr=.3+.7*pow(1.-abs(V.y),2.); gl_FragColor=vec4(col*fr+vec3(.004,.006,.012),a*.86);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
      #include <fog_fragment>
    }`});
S.puddleMat.uniforms.uT=S.time; S.puddleMat.uniforms.uSky=S.sky; S.puddleMat.uniforms.uMoon={value:MOON_DIR};
const put=(k,material,order)=>{ const parts=S.bins[k]; delete S.bins[k]; if(!parts)return; let tris=0; for(const g of parts)tris+=g.index.count/3; const mesh=k==='puddle'?new THREE.Mesh(THREE.BufferGeometryUtils.mergeGeometries(parts,false),material):cellMesh(parts,material); mesh.name='street-'+k; mesh.castShadow=false; mesh.receiveShadow=k!=='puddle'; mesh.renderOrder=order; scene.add(mesh); (R.tris||(R.tris={}))[k]=tris; };
put('rails',S.railMat,0); put('kerb',S.kerbMat,0); put('weed',S.weedMat,0); put('decal',S.decalMat,1); put('puddle',S.puddleMat,2);
R.spots=S.spots; R.puddles=S.puddles; R.solids=S.solids; R.refused=S.refused;
