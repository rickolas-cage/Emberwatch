// What burns, glows and steams at street level (r198). Every candle, lamp halo,
// pool of light and drain in the city is an instance in one of three draws, and
// the graphics card does the moving: a frame costs this file five numbers.
const S=LOOK.streets, R=LOOK.report.streets, sky=new THREE.Color();
const quad=(attrs,n)=>{ const g=new THREE.InstancedBufferGeometry(); g.setAttribute('position',new THREE.Float32BufferAttribute([-1,-1,0,1,-1,0,1,1,0,-1,1,0],3)); g.setIndex([0,1,2,0,2,3]); for(const k in attrs)g.setAttribute(k,new THREE.InstancedBufferAttribute(new Float32Array(attrs[k]),4)); g.instanceCount=n; return g; };
const U={uT:S.time,uFar:S.reach,uFog:{value:.004},uSky:S.sky};
const draw=(name,g,o,order)=>{ const m=new THREE.Mesh(g,new THREE.ShaderMaterial({uniforms:U,transparent:true,depthWrite:false,...o})); m.frustumCulled=false; m.renderOrder=order; m.name=name; m.matrixAutoUpdate=false; scene.add(m); return m; };
const NEAR=`uniform float uT,uFar,uFog; attribute vec4 a,b; varying vec2 vP; varying vec4 vB;
  float h1(float n){ return fract(sin(n)*43758.5453); }`;
{ const a=[],b=[],c=new THREE.Color(); for(const g of S.glows){ c.setHex(g[4]); a.push(g[0],g[1],g[2],g[3]*(g[6]?-1:1)); b.push(c.r,c.g,c.b,g[5]); }
  draw('street-glow',quad({a,b},S.glows.length),{blending:THREE.AdditiveBlending,polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-3,
    vertexShader:NEAR+`void main(){ vP=position.xy; float s=abs(a.w), d=distance(a.xyz,cameraPosition), far=uFar*(1.+s*.12); vec4 mv; float breath=.9+.1*sin(uT*2.1+a.x*3.)*sin(uT*3.7+a.z);
      if(a.w<0.)mv=viewMatrix*vec4(a.xyz+vec3(position.x,0.,position.y)*s,1.); else { mv=viewMatrix*vec4(a.xyz,1.); mv.z+=min(s*.3,.6); mv.xy+=position.xy*s; }
      float k=b.w*breath*smoothstep(far,far*.6,d)*exp(-d*uFog*1.4); vB=vec4(b.rgb*k,1.); gl_Position=k<.004?vec4(0.,0.,3.,1.):projectionMatrix*mv; }`,
    fragmentShader:`varying vec2 vP; varying vec4 vB; void main(){ float r=length(vP); if(r>1.)discard; float f=1.-r; gl_FragColor=vec4(vB.rgb*(f*f*.75+pow(f,6.)*.6),1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }`},4); }
{ const a=[],b=[]; for(const f of S.flames){ a.push(f[0],f[1],f[2],f[3]); b.push(f[4],0,0,0); }
  draw('street-flames',quad({a,b},S.flames.length),{
    vertexShader:NEAR+`void main(){ vP=position.xy; float d=distance(a.xyz,cameraPosition), p=h1(a.x*7.+a.z)*40.; vB=vec4(b.x,p,0.,1.); float s=a.w*(1.+d*.012), y=(position.y+1.)*.5; vec4 mv=viewMatrix*vec4(a.xyz+vec3(0.,y*s*2.*(.86+.14*sin(uT*9.+p)),0.),1.);
      mv.x+=position.x*s*.62+y*y*s*.45*(sin(uT*3.3+p)+.5*sin(uT*7.7+p*2.)); mv.z+=.04; gl_Position=d>uFar?vec4(0.,0.,3.,1.):projectionMatrix*mv; }`,
    fragmentShader:`uniform float uT; varying vec2 vP; varying vec4 vB; void main(){ float y=(vP.y+1.)*.5, w=sin(pow(y,.62)*3.1416)*(1.-y*.35), x=abs(vP.x)+.12*sin(y*9.-uT*8.+vB.y)*y; float e=w*.95-x; if(e<0.||y<.02)discard;
      vec3 hot=vec3(1.,.93,.6), mid=vec3(1.,.45,.07), low=vec3(.75,.11,.015); if(vB.x>.5){ hot=vec3(.93,.88,1.); mid=vec3(.42,.2,1.); low=vec3(.12,.06,.6); } if(vB.x>1.5){ hot=vec3(.9,1.,.75); mid=vec3(.2,.85,.3); low=vec3(.02,.35,.12); }
      vec3 c=e>.34-y*.25?hot:e>.13?mid:low; gl_FragColor=vec4(c,1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }`},3); }
{ const a=[],b=[],c=new THREE.Color(); for(const s of S.steams){ c.setHex(s[5]); for(let i=0;i<5;i++){ a.push(s[0],s[1],s[2],s[3]); b.push(c.r,c.g,c.b,s[4]+i); } }
  draw('street-steam',quad({a,b},a.length/4),{
    vertexShader:NEAR+`void main(){ float i=floor(b.w), d=distance(a.xyz,cameraPosition), l=fract(uT*.11+i*.2+h1(a.x)*.9), s=a.w*(.25+l*.95), q=h1(a.z+i)*6.28, c1=cos(q+l), s1=sin(q+l); vP=mat2(c1,s1,-s1,c1)*position.xy*.98;
      vec4 mv=viewMatrix*vec4(a.xyz+vec3(sin(uT*.4+q)*.25*l+l*l*.5,l*a.w*1.7,cos(q)*.2*l),1.); mv.xy+=position.xy*s; float k=fract(b.w)*smoothstep(0.,.14,l)*(1.-l)*smoothstep(uFar*.7,uFar*.4,d)*smoothstep(.8,3.,d); vB=vec4(b.rgb,k); vP+=vec2(i*3.,0.); gl_Position=k<.004?vec4(0.,0.,3.,1.):projectionMatrix*mv; }`,
    fragmentShader:`uniform vec3 uSky; varying vec2 vP; varying vec4 vB; float hs(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5); } float ns(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(hs(i),hs(i+vec2(1,0)),f.x),mix(hs(i+vec2(0,1)),hs(i+vec2(1,1)),f.x),f.y); }
      void main(){ vec2 p=vP; p.x-=floor(p.x/3.+.5)*3.; float r=length(p), n=ns(vP*2.6)*.65+ns(vP*6.)*.35, a=smoothstep(1.,.15,r+(n-.5)*.9); if(a<.02)discard; gl_FragColor=vec4(mix(vB.rgb,uSky*1.6,.45)*(.35+.5*n),a*vB.a);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }`},5); }
R.live={flames:S.flames.length,glows:S.glows.length,steams:S.steams.length};
LIFE_HOOKS.late.push(()=>{ S.time.value=(performance.now()/1000)%3600; if(scene.fog){ U.uFog.value=scene.fog.density||0; sky.copy(scene.fog.color); const m=Math.max(sky.r,sky.g,sky.b,.001); S.sky.value.copy(sky).multiplyScalar(Math.max(.16,Math.min(.42,m*2.2))/m); } });
