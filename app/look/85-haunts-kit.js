// Things that move in the dark: the workshop. Every creature here is one small
// painted model cut into joints, and a species is one draw call however many of
// it are out. The joints' places are kept in a little texture the vertex shader
// reads, so a raven's wing and a giant's knee move by the same three lines.
const H=LOOK.haunts={species:{},on:true,sounds:true};
const TAU=Math.PI*2, sin=Math.sin, cos=Math.cos, hyp=Math.hypot, max=Math.max, min=Math.min;
const clamp=(v,a=0,b=1)=>v<a?a:v>b?b:v, mix=(a,b,k)=>a+(b-a)*k, ease=k=>{ k=clamp(k); return k*k*(3-2*k); };
const wrap=a=>{ a=(a+Math.PI)%TAU; return a<0?a+Math.PI:a-Math.PI; };
// Its own dice. The city's are spent by the time this runs, and nothing here
// has to come out the same twice.
let dice=(Date.now()^0x51ed27)>>>0;
const rnd=(a=1,b)=>{ dice=(dice+0x6D2B79F5)>>>0; let v=Math.imul(dice^dice>>>15,dice|1); v^=v+Math.imul(v^v>>>7,v|61); v=((v^v>>>14)>>>0)/4294967296; return b===undefined?v*a:a+v*(b-a); };
const any=l=>l[Math.floor(rnd(l.length))];

// ---------- modelling ----------
const tint=new THREE.Color();
function Mold(){
  const P=[],C=[],G=[],J=[],I=[], joints=[];
  let nIdx=[], n=0;
  const flush=(from,hex,o)=>{                       // a part's own smooth normals, then paint by them
    const i0=from.i, v0=from.v, N=new Float32Array((n-v0)*3);
    for(let i=i0;i<I.length;i+=3){ const a=I[i],b=I[i+1],c=I[i+2];
      const ux=P[b*3]-P[a*3],uy=P[b*3+1]-P[a*3+1],uz=P[b*3+2]-P[a*3+2], vx=P[c*3]-P[a*3],vy=P[c*3+1]-P[a*3+1],vz=P[c*3+2]-P[a*3+2];
      const x=uy*vz-uz*vy,y=uz*vx-ux*vz,z=ux*vy-uy*vx;
      for(const k of[a,b,c]){ N[(k-v0)*3]+=x; N[(k-v0)*3+1]+=y; N[(k-v0)*3+2]+=z; } }
    const c1=new THREE.Color(hex), c2=o.to===undefined?c1:new THREE.Color(o.to);
    let lo=1e9,hi=-1e9; for(let k=v0;k<n;k++){ lo=min(lo,P[k*3+1]); hi=max(hi,P[k*3+1]); }
    for(let k=v0;k<n;k++){ const q=(k-v0)*3, l=hyp(N[q],N[q+1],N[q+2])||1; N[q]/=l;N[q+1]/=l;N[q+2]/=l;
      const h=(P[k*3+1]-lo)/((hi-lo)||1), up=o.flat?1:.6+.52*(N[q+1]*.5+.5), blot=1+(planHash(Math.round(P[k*3]*97)+k*3,Math.round(P[k*3+2]*89)+k)-.5)*(o.blot??.3);
      tint.copy(c1).lerp(c2,o.by==='index'?(k-v0)/(n-v0):h); C.push(tint.r*up*blot,tint.g*up*blot,tint.b*up*blot);
      G.push(typeof o.glow==='function'?o.glow(P[k*3],P[k*3+1],P[k*3+2],h):o.glow||0); J.push(o.j||0); nIdx.push(N[q],N[q+1],N[q+2]); } };
  const start=()=>({v:n,i:I.length}), put=(x,y,z)=>{ P.push(x,y,z); return n++; };
  const M={
    // a joint: where it turns, and what carries it (joint 0 is the root)
    joint(x=0,y=0,z=0,parent=0){ joints.push([x,y,z,joints.length?parent:-1]); return joints.length-1; },
    // a tapering limb through [x,y,z,r,r2] rings; o.folds pleats it like cloth
    loft(rings,sides,hex,o={}){ const at=start(), R=rings.length, t=[0,0,0];
      for(let i=0;i<R;i++){ const a=rings[max(0,i-1)],b=rings[min(R-1,i+1)],q=rings[i]; for(let k=0;k<3;k++)t[k]=b[k]-a[k]; const L=hyp(...t)||1; t[0]/=L;t[1]/=L;t[2]/=L;
        let ux,uy,uz; if(Math.abs(t[1])>.8||o.up){ ux=t[1];uy=-t[0];uz=0; } else { ux=t[2];uy=0;uz=-t[0]; }
        const l=hyp(ux,uy,uz)||1; ux/=l;uy/=l;uz/=l; const vx=t[1]*uz-t[2]*uy,vy=t[2]*ux-t[0]*uz,vz=t[0]*uy-t[1]*ux, r=q[3],r2=q[4]??r;
        for(let s=0;s<sides;s++){ const g=s/sides*TAU+(o.turn||0), f=o.folds?1+o.folds[1]*sin(g*o.folds[0]+(o.folds[2]||0)*i)*(o.folds[3]?i<=o.folds[3]?1:.35:1):1, c=cos(g)*r*f,d=sin(g)*r2*f;
          put(q[0]+ux*c+vx*d,q[1]+uy*c+vy*d,q[2]+uz*c+vz*d); } }
      for(let i=0;i<R-1;i++)for(let s=0;s<sides;s++){ const a=at.v+i*sides+s,b=at.v+i*sides+(s+1)%sides; I.push(a,b,a+sides,b,b+sides,a+sides); }
      if(!o.open){ for(const e of[0,R-1]){ const q=rings[e], c=put(q[0],q[1],q[2]); for(let s=0;s<sides;s++){ const a=at.v+e*sides+s,b=at.v+e*sides+(s+1)%sides; e?I.push(c,a,b):I.push(c,b,a); } } }
      flush(at,hex,o); return M; },
    ball(x,y,z,rx,ry,rz,hex,o={}){ const at=start(), S=o.sides||8, R=o.rows||5, ca=cos(o.tilt||0),sa=sin(o.tilt||0),cb=cos(o.yaw||0),sb=sin(o.yaw||0);
      for(let i=0;i<=R;i++){ const p=i/R*Math.PI, w=i===0||i===R?1:S; for(let s=0;s<w;s++){ const g=(s+(i%2)*.5)/S*TAU, k=1+(o.lumps||0)*(planHash(i*7+s*3,(rx*100|0)+s)-.5);
          const X=sin(p)*cos(g)*rx*k,Y=cos(p)*ry*k,Z=sin(p)*sin(g)*rz*k, y1=Y*ca-Z*sa,z1=Y*sa+Z*ca; put(x+X*cb+z1*sb,y+y1,z-X*sb+z1*cb); } }
      const id=(i,s)=>i===0?at.v:i===R?n-1:at.v+1+(i-1)*S+((s%S)+S)%S;
      for(let i=0;i<R;i++)for(let s=0;s<S;s++){ const o1=i%2?1:0; if(i===0)I.push(id(0,0),id(1,s+1),id(1,s)); else if(i===R-1)I.push(id(R,0),id(i,s),id(i,s+1));
          else if(o1)I.push(id(i,s),id(i,s+1),id(i+1,s+1),id(i,s),id(i+1,s+1),id(i+1,s)); else I.push(id(i,s),id(i,s+1),id(i+1,s),id(i,s+1),id(i+1,s+1),id(i+1,s)); }
      flush(at,hex,o); return M; },
    // a swollen box, its top another size than its foot
    block(x,y,z,w,h,d,hex,o={}){ const k=o.top??.86,kz=o.topz??k,cy=cos(o.yaw||0),sy=sin(o.yaw||0), ct=cos(o.tilt||0),st=sin(o.tilt||0), cr=cos(o.roll||0),sr=sin(o.roll||0); const at=start();
      const faces=[[-1,-1,1,1,-1,1,1,1,1,-1,1,1],[1,-1,-1,-1,-1,-1,-1,1,-1,1,1,-1],[1,-1,1,1,-1,-1,1,1,-1,1,1,1],[-1,-1,-1,-1,-1,1,-1,1,1,-1,1,-1],[-1,1,1,1,1,1,1,1,-1,-1,1,-1],[-1,-1,-1,1,-1,-1,1,-1,1,-1,-1,1]];
      for(const f of faces){ const b=n; for(let q=0;q<4;q++){ const Y=f[q*3+1]; let X=f[q*3]*w/2*(Y>0?k:1),Yy=Y*h/2,Z=f[q*3+2]*d/2*(Y>0?kz:1); let a=X*cr-Yy*sr; Yy=X*sr+Yy*cr; X=a; a=Yy*ct-Z*st; Z=Yy*st+Z*ct; Yy=a; put(x+X*cy+Z*sy,y+Yy,z-X*sy+Z*cy); } I.push(b,b+1,b+2,b,b+2,b+3); }
      flush(at,hex,o); return M; },
    // cloth, membrane, feather: points and the triangles between them
    sheet(pts,tris,hex,o={}){ const at=start(); for(const p of pts)put(p[0],p[1],p[2]); for(const k of tris)I.push(at.v+k); flush(at,hex,o); return M; },
    // the same part again on the other side
    done(){ const g=new THREE.InstancedBufferGeometry(); g.setAttribute('position',new THREE.BufferAttribute(new Float32Array(P),3)); g.setAttribute('normal',new THREE.BufferAttribute(new Float32Array(nIdx),3));
      g.setAttribute('color',new THREE.BufferAttribute(new Float32Array(C),3)); g.setAttribute('aGJ',new THREE.BufferAttribute(new Float32Array(G.flatMap((v,k)=>[v,J[k]])),2)); g.setIndex(I); return {geometry:g,joints:joints.length?joints:[[0,0,0,-1]],tris:I.length/3}; } };
  return M;
}

// ---------- materials ----------
const PULL=`
uniform highp sampler2D uPose; uniform int uTail;
attribute vec2 aGJ; varying float vGlow; varying vec3 vRest; varying vec4 vWash; varying vec3 vAt;
mat4 jointAt(){ int b=int(aGJ.y+.5)*3; vec4 a=texelFetch(uPose,ivec2(b,gl_InstanceID),0),c=texelFetch(uPose,ivec2(b+1,gl_InstanceID),0),d=texelFetch(uPose,ivec2(b+2,gl_InstanceID),0);
  return mat4(vec4(a.x,c.x,d.x,0.),vec4(a.y,c.y,d.y,0.),vec4(a.z,c.z,d.z,0.),vec4(a.w,c.w,d.w,1.)); }`;
const BLOTS=`
float hz(vec3 p){ p=fract(p*vec3(.1031,.1030,.0973)); p+=dot(p,p.yxz+33.33); return fract((p.x+p.y)*p.z); }
float blot(vec3 p){ vec3 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(mix(hz(i),hz(i+vec3(1,0,0)),f.x),mix(hz(i+vec3(0,1,0)),hz(i+vec3(1,1,0)),f.x),f.y),mix(mix(hz(i+vec3(0,0,1)),hz(i+vec3(1,0,1)),f.x),mix(hz(i+vec3(0,1,1)),hz(i+vec3(1,1,1)),f.x),f.y),f.z); }
float sieve(vec2 p){ vec2 q=floor(mod(p,4.)); float a=mod(q.x+2.*mod(q.y,2.)*1.+3.*floor(q.y/2.),4.)+4.*mod(q.x*2.+q.y*3.,4.); return (mod(a,16.)+.5)/16.; }`;
// Flesh, cloth, stone: lit by the city like anything else, with the paint
// blotched by the pixel and an edge of the sky's own colour, so that a black
// bird on a black roof is still a bird. Things come and go through a sieve.
function flesh(o={}){ const m=new THREE.MeshStandardMaterial({vertexColors:true,roughness:o.rough??.95,metalness:o.metal||0,side:THREE.DoubleSide});
  m.userData.u={uPose:{value:null},uTail:{value:0},uGrain:{value:o.grain||7},uEdge:{value:o.edge??.5},uDeep:{value:o.deep??.45}};
  m.onBeforeCompile=s=>{ Object.assign(s.uniforms,m.userData.u);
    s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\n'+PULL)
      .replace('#include <beginnormal_vertex>','mat4 jm=jointAt(); vec3 objectNormal=mat3(jm)*normal;')
      .replace('#include <begin_vertex>','vec3 transformed=(jm*vec4(position,1.)).xyz; vGlow=aGJ.x; vRest=position; vAt=transformed; vWash=texelFetch(uPose,ivec2(uTail,gl_InstanceID),0);');
    s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying float vGlow; varying vec3 vRest; varying vec4 vWash; uniform float uGrain,uEdge,uDeep;'+BLOTS)
      .replace('#include <color_fragment>',`#include <color_fragment>
  if(vWash.a<.995&&vWash.a<=sieve(gl_FragCoord.xy))discard;
  float bl=blot(vRest*uGrain)*.6+blot(vRest*uGrain*2.7+9.)*.4; diffuseColor.rgb*=vWash.rgb*mix(1.-uDeep,1.+uDeep,smoothstep(.3,.7,bl));`)
      .replace('#include <opaque_fragment>',`{ float e=pow(1.-abs(dot(normalize(normal),normalize(vViewPosition))),2.6); outgoingLight+=fogColor*e*uEdge*3.2+vColor.rgb*vWash.rgb*.05; outgoingLight=mix(outgoingLight,vColor.rgb*(1.+.35*bl),min(1.,vGlow)); outgoingLight*=1.+max(0.,vGlow-1.); }\n#include <opaque_fragment>`); };
  m.customProgramCacheKey=()=>'haunt-flesh'; return m; }
// Ghosts: nothing but edges, thinning toward the hem, eaten by slow noise.
const night={uTime:{value:0},uSky:{value:new THREE.Color(0x223066)},uMoonWay:{value:MOON_DIR.clone()}};
function ghost(o={}){ const u={...THREE.UniformsUtils.clone(THREE.UniformsLib.fog),uPose:{value:null},uTail:{value:0},uHem:{value:new THREE.Vector2(...(o.hem||[0,.6]))},uFill:{value:o.fill??.22},...night};
  const m=new THREE.ShaderMaterial({uniforms:u,transparent:true,depthWrite:!o.thin,fog:true,blending:THREE.CustomBlending,blendEquation:THREE.AddEquation,blendSrc:THREE.OneFactor,blendDst:THREE.OneMinusSrcAlphaFactor,side:o.thin?THREE.DoubleSide:THREE.FrontSide,
    vertexShader:`${PULL}\nattribute vec3 color; varying vec3 vC,vN,vV;\n#include <fog_pars_vertex>\nvoid main(){ mat4 jm=jointAt(); vec4 w=jm*vec4(position,1.); vGlow=aGJ.x; vRest=position; vAt=w.xyz; vC=color; vWash=texelFetch(uPose,ivec2(uTail,gl_InstanceID),0); vN=normalize(mat3(viewMatrix)*mat3(jm)*normal); vec4 mvPosition=viewMatrix*w; vV=-mvPosition.xyz; gl_Position=projectionMatrix*mvPosition;\n#include <fog_vertex>\n}`,
    fragmentShader:`varying vec3 vC,vN,vV,vRest,vAt; varying vec4 vWash; varying float vGlow; uniform float uTime,uFill; uniform vec2 uHem;\n#include <fog_pars_fragment>\n${BLOTS}
void main(){ float e=1.-abs(dot(normalize(vN),normalize(vV))); float rim=pow(e,1.7); float wisp=blot(vAt*1.6+vec3(0.,-uTime*.7,uTime*.2)); float hem=smoothstep(uHem.x,uHem.y,vRest.y+(wisp-.5)*(uHem.y-uHem.x)*.8);
  float k=(uFill+rim*1.15)*mix(.45,1.2,wisp)*hem; vec3 c=vC*vWash.rgb*k*2.1+vWash.rgb*vGlow*1.6; float near=smoothstep(.8,2.4,length(vV));
  float cover=clamp(.3*hem+rim*.25,0.,.55)*vWash.a*near;
  gl_FragColor=vec4(c*vWash.a*near,cover);
  #ifdef USE_FOG\n  float f=1.-exp(-fogDensity*fogDensity*vFogDepth*vFogDepth*.55); gl_FragColor*=1.-f;\n  #endif
  #include <tonemapping_fragment>\n#include <colorspace_fragment>\n}`}); m.userData.u=u; return m; }
// Things too far off for the city's fog to leave anything of them: cut out of
// the sky's own colour, a shade under it, with a moonlit edge and no feet.
function far(o={}){ const u={uPose:{value:null},uTail:{value:0},uFoot:{value:new THREE.Vector2(...(o.foot||[-1e5,-9e4]))},uDark:{value:o.dark??.42},uRimK:{value:o.rim??.8},uHaze:{value:o.haze??.3},...night};
  const m=new THREE.ShaderMaterial({uniforms:u,transparent:true,depthWrite:true,fog:false,side:THREE.DoubleSide,
    vertexShader:`${PULL}\nattribute vec3 color; varying vec3 vC,vN,vV;\nvoid main(){ mat4 jm=jointAt(); vec4 w=jm*vec4(position,1.); vGlow=aGJ.x; vRest=position; vAt=w.xyz; vC=color; vWash=texelFetch(uPose,ivec2(uTail,gl_InstanceID),0); vN=normalize(mat3(jm)*normal); vV=cameraPosition-w.xyz; gl_Position=projectionMatrix*viewMatrix*w; }`,
    fragmentShader:`varying vec3 vC,vN,vV,vRest,vAt; varying vec4 vWash; varying float vGlow; uniform float uTime,uDark,uRimK,uHaze; uniform vec2 uFoot; uniform vec3 uSky,uMoonWay;\n${BLOTS}
void main(){ vec3 n=normalize(vN),v=normalize(vV); if(dot(n,v)<0.)n=-n; float e=pow(1.-abs(dot(n,v)),2.); float lit=clamp(dot(n,uMoonWay)*.6+.4,0.,1.); float bl=blot(vRest*.55)*.6+blot(vRest*1.7)*.4;
  vec3 c=uSky*uDark*mix(.7,1.25,bl)*vC*3.; c+=uSky*uRimK*(e*lit*1.5+lit*lit*.35*smoothstep(.35,.75,bl)); c=mix(c,uSky*1.05,uHaze); c+=vC*vGlow*2.4;
  float a=vWash.a*smoothstep(uFoot.x,uFoot.y,vAt.y+(blot(vAt*.05+uTime*.04)-.5)*(uFoot.y-uFoot.x)); gl_FragColor=vec4(c*vWash.rgb,a);
  #include <tonemapping_fragment>\n#include <colorspace_fragment>\n}`}); m.userData.u=u; return m; }
H.night=night;

// ---------- a species ----------
const S9=9;                                          // turn, shift, size, and two to spare
function species(name,mold,cap,material,o={}){
  const {geometry,joints,tris}=mold, J=joints.length, W=J*3+1, data=new Float32Array(W*cap*4), tex=new THREE.DataTexture(data,W,cap,THREE.RGBAFormat,THREE.FloatType);
  tex.needsUpdate=true; const mesh=new THREE.Mesh(geometry,material), u=material.userData.u; mesh.name='haunt-'+name; u.uPose.value=tex; u.uTail.value=J*3; mesh.frustumCulled=false; mesh.matrixAutoUpdate=false; mesh.castShadow=false; mesh.receiveShadow=!!o.shade; mesh.visible=false; mesh.renderOrder=o.order||0;
  scene.add(mesh); geometry.instanceCount=0;
  const live=[], K=H.species[name]={name,mesh,tris,cap,J,live,dirty:false,
    take(){ if(live.length>=cap)return null; const p={x:0,y:0,z:0,yaw:0,pitch:0,roll:0,s:1,sy:1,r:1,g:1,b:1,a:1,e:new Float32Array(J*S9),i:live.length,touch(){ this.fresh=true; },drop(){ const k=live.indexOf(this); if(k<0)return; const last=live.pop(); if(last!==this){ live[k]=last; last.i=k; last.fresh=true; } K.dirty=true; },
        // joint k: turn, then shift
        set(k,rx=0,ry=0,rz=0,ox=0,oy=0,oz=0){ const e=this.e,q=k*S9; e[q]=rx;e[q+1]=ry;e[q+2]=rz;e[q+3]=ox;e[q+4]=oy;e[q+5]=oz; }, size(k,s){ this.e[k*S9+6]=s; }};
      for(let k=0;k<J;k++)p.e[k*S9+6]=1; p.fresh=true; live.push(p); K.dirty=true; return p; },
    flush(){ const nL=live.length; if(!nL){ if(mesh.visible){ mesh.visible=false; geometry.instanceCount=0; } return; }
      let up=K.dirty; for(const p of live)if(p.fresh){ write(p); p.fresh=false; up=true; }
      if(up){ tex.needsUpdate=true; K.dirty=false; } geometry.instanceCount=nL; mesh.visible=true; } };
  const m=new Float32Array(J*12);
  function write(p){ const e=p.e, base=p.i*W*4;
    for(let k=0;k<J;k++){ const [px,py,pz,par]=joints[k], q=k*S9; let rx=e[q],ry=e[q+1],rz=e[q+2],s=e[q+6],ox=e[q+3]+px,oy=e[q+4]+py,oz=e[q+5]+pz, sy=s;
      if(k===0){ rx+=p.pitch; ry+=p.yaw; rz+=p.roll; s*=p.s; sy=s*p.sy; ox+=p.x; oy+=p.y; oz+=p.z; }
      const a=rx?cos(rx):1,b=rx?sin(rx):0,c=ry?cos(ry):1,d=ry?sin(ry):0,f=rz?cos(rz):1,g=rz?sin(rz):0;      // turned about y, then x, then z
      let r0=c*f+d*b*g,r1=-c*g+d*b*f,r2=d*a, r3=a*g,r4=a*f,r5=-b, r6=-d*f+c*b*g,r7=d*g+c*b*f,r8=c*a;
      r0*=s;r3*=s;r6*=s; r1*=sy;r4*=sy;r7*=sy; r2*=s;r5*=s;r8*=s;
      const tx=ox-(r0*px+r1*py+r2*pz),ty=oy-(r3*px+r4*py+r5*pz),tz=oz-(r6*px+r7*py+r8*pz), w=k*12;
      if(par<0){ m[w]=r0;m[w+1]=r1;m[w+2]=r2;m[w+3]=tx;m[w+4]=r3;m[w+5]=r4;m[w+6]=r5;m[w+7]=ty;m[w+8]=r6;m[w+9]=r7;m[w+10]=r8;m[w+11]=tz; }
      else { const v=par*12; for(let i=0;i<12;i+=4){ const A=m[v+i],B=m[v+i+1],C_=m[v+i+2]; m[w+i]=A*r0+B*r3+C_*r6; m[w+i+1]=A*r1+B*r4+C_*r7; m[w+i+2]=A*r2+B*r5+C_*r8; m[w+i+3]=A*tx+B*ty+C_*tz+m[v+i+3]; } } }
    data.set(m,base); const t=base+J*12; data[t]=p.r; data[t+1]=p.g; data[t+2]=p.b; data[t+3]=p.a; }
  return K; }

// ---------- specks, smoke and shadows: one draw call each for everybody ----------
function specks(cap,add){ const g=new THREE.BufferGeometry(), pos=new Float32Array(cap*4), col=new Float32Array(cap*4), pa=new THREE.BufferAttribute(pos,4), ca=new THREE.BufferAttribute(col,4); pa.setUsage(THREE.DynamicDrawUsage); ca.setUsage(THREE.DynamicDrawUsage);
  g.setAttribute('position',new THREE.BufferAttribute(new Float32Array(cap*3),3)); g.setAttribute('aP',pa); g.setAttribute('aC',ca); g.setDrawRange(0,0);
  const m=new THREE.ShaderMaterial({uniforms:{...THREE.UniformsUtils.clone(THREE.UniformsLib.fog),uH:{value:560}},transparent:true,depthWrite:false,fog:true,blending:THREE.CustomBlending,blendSrc:THREE.OneFactor,blendDst:add?THREE.OneFactor:THREE.OneMinusSrcAlphaFactor,
    vertexShader:`attribute vec4 aP,aC; varying vec4 vC; uniform float uH; varying float vS;\n#include <fog_pars_vertex>\nvoid main(){ vC=aC; vec4 mvPosition=viewMatrix*vec4(aP.xyz,1.); gl_Position=projectionMatrix*mvPosition; float s=aP.w*projectionMatrix[1][1]*uH*.5/max(.1,-mvPosition.z); vS=min(1.,s/2.); gl_PointSize=clamp(s,2.,${add?'220.':'420.'});\n#include <fog_vertex>\n}`,
    fragmentShader:add?`varying vec4 vC; varying float vS;\n#include <fog_pars_fragment>\nvoid main(){ float d=length(gl_PointCoord-.5)*2.; float k=pow(max(0.,1.-d),2.4)+smoothstep(vC.a,vC.a*.45,d)*1.4; float f=1.-exp(-fogDensity*fogDensity*vFogDepth*vFogDepth*.4); gl_FragColor=vec4(vC.rgb*k*vS*(1.-f),0.);\n#include <colorspace_fragment>\n}`
      :`varying vec4 vC;\n#include <fog_pars_fragment>\n${BLOTS}\nvoid main(){ vec2 q=gl_PointCoord-.5; float d=length(q)*2.; float n=blot(vec3(gl_PointCoord*3.5,vC.r*40.+vC.a*3.)); float k=smoothstep(1.,.15,d+n*.55-.2)*vC.a; float f=1.-exp(-fogDensity*fogDensity*vFogDepth*vFogDepth); vec3 c=mix(vC.rgb*(.75+.5*n),fogColor,f); gl_FragColor=vec4(c,1.);\n#include <colorspace_fragment>\n gl_FragColor=vec4(gl_FragColor.rgb*k,k); }`});
  const o=new THREE.Points(g,m); o.name=add?'haunt-glow':'haunt-smoke'; o.frustumCulled=false; o.renderOrder=add?6:5; o.matrixAutoUpdate=false; o.visible=false; scene.add(o); let n=0;
  return {o,put(x,y,z,size,r,gg,b,a){ if(n>=cap)return; const k=n++*4; pos[k]=x;pos[k+1]=y;pos[k+2]=z;pos[k+3]=size; col[k]=r;col[k+1]=gg;col[k+2]=b;col[k+3]=a; },
    flush(){ o.visible=n>0; if(n){ pa.clearUpdateRanges(); ca.clearUpdateRanges(); pa.addUpdateRange(0,n*4); ca.addUpdateRange(0,n*4); pa.needsUpdate=ca.needsUpdate=true; g.setDrawRange(0,n); m.uniforms.uH.value=renderer.domElement.height; } n=0; }}; }
const glowS=specks(460,true), smokeS=specks(320,false);
// core: how much of the disc is the hard bright middle, 0 for none
const glow=(x,y,z,size,hex,k=1,core=0)=>{ tint.setHex(hex); glowS.put(x,y,z,size,tint.r*k,tint.g*k,tint.b*k,core||.001); };
const smoke=(x,y,z,size,hex,a)=>{ if(a<.004)return; tint.setHex(hex); smokeS.put(x,y,z,size,tint.r,tint.g,tint.b,a); };
const SHN=48, shG=new THREE.InstancedBufferGeometry(), shA=new THREE.InstancedBufferAttribute(new Float32Array(SHN*4),4), shK=new THREE.InstancedBufferAttribute(new Float32Array(SHN*2),2); let shN=0;
{ const q=new THREE.PlaneGeometry(2,2).rotateX(-Math.PI/2); shG.index=q.index; shG.setAttribute('position',q.attributes.position); shG.setAttribute('uv',q.attributes.uv); shG.setAttribute('aP',shA); shG.setAttribute('aK',shK); }
const shM=new THREE.Mesh(shG,new THREE.ShaderMaterial({transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-6,
  vertexShader:'attribute vec4 aP; attribute vec2 aK; varying vec2 vU; varying float vK; void main(){ vU=uv*2.-1.; vK=aK.x; float c=cos(aK.y),s=sin(aK.y); vec3 p=vec3(position.x*c*.7+position.z*s,0.,-position.x*s*.7+position.z*c)*aP.w; gl_Position=projectionMatrix*viewMatrix*vec4(aP.xyz+p,1.); }',
  fragmentShader:'varying vec2 vU; varying float vK; void main(){ float d=length(vU); gl_FragColor=vec4(0.,0.,.012,vK*smoothstep(1.,.1,d)); }'})); shM.frustumCulled=false; shM.matrixAutoUpdate=false; shM.visible=false; shM.renderOrder=1; shM.name='haunt-shadow'; scene.add(shM);
const shadow=(x,y,z,r,k=.6,yaw=0)=>{ if(shN>=SHN)return; shA.array.set([x,y+.05,z,r],shN*4); shK.array.set([k,yaw],shN*2); shN++; };
H.flush=()=>{ for(const k in H.species)H.species[k].flush(); glowS.flush(); smokeS.flush(); shM.visible=shN>0; if(shN){ shG.instanceCount=shN; shA.needsUpdate=shK.needsUpdate=true; } shN=0; };

// ---------- sound: a few small noises through the city's own ear ----------
const ear=()=>H.sounds&&SOUND.on&&SOUND.ctx&&SOUND.ctx.state==='running'&&!activeInterior;
const say=(x,y,z,ref,secs,f)=>{ if(!ear())return; try{ const c=SOUND.ctx,p=soundPanner(x,y,z,ref,1.1,true); p.connect(SOUND.master); soundRelease(p,secs+1); f(c,p,c.currentTime+.02); }catch{} };
const swell=(c,out,t,a,peak,d)=>{ const g=c.createGain(); g.gain.setValueAtTime(.0001,t); g.gain.linearRampToValueAtTime(peak,t+a); g.gain.exponentialRampToValueAtTime(.0004,t+a+d); g.connect(out); return g; };
const hush=(c,out,t,f,q,a,peak,d,type='bandpass')=>{ const n=soundNoise(SOUND.noise,t,min(1.9,a+d+.05),false),b=c.createBiquadFilter(); b.type=type; b.frequency.value=f; b.Q.value=q; n.connect(b); b.connect(swell(c,out,t,a,peak,d)); };
const tone=(c,out,t,type,f0,f1,a,peak,d)=>{ const o=c.createOscillator(); o.type=type; o.frequency.setValueAtTime(f0,t); o.frequency.exponentialRampToValueAtTime(f1,t+a+d); o.connect(swell(c,out,t,a,peak,d)); o.start(t); o.stop(t+a+d+.05); };
H.voice={
  caw:(x,y,z)=>say(x,y,z,6,1,(c,p,t)=>{ const n=1+Math.floor(rnd(3)); for(let i=0;i<n;i++){ tone(c,p,t+i*.24,'sawtooth',rnd(440,520),rnd(300,350),.02,.05,.15); hush(c,p,t+i*.24,1500,2,.02,.09,.15); } }),
  wings:(x,y,z,k=1)=>say(x,y,z,5,1.4,(c,p,t)=>{ for(let i=0;i<9;i++)hush(c,p,t+i*.085+rnd(.02),rnd(300,700),.8,.012,.12*k*(1-i/11),.06); }),
  skitter:(x,y,z)=>say(x,y,z,2.4,1.4,(c,p,t)=>{ for(let i=0;i<14;i++)hush(c,p,t+i*.07+rnd(.03),rnd(2600,4200),5,.004,.05,.02); tone(c,p,t+rnd(.6),'sine',3300,2700,.01,.012,.09); }),
  step:(x,y,z,k=1)=>say(x,y,z,120,3,(c,p,t)=>{ tone(c,p,t,'sine',46,24,.03,.9*k,1.3); hush(c,p,t,90,.7,.02,.7*k,1.5,'lowpass'); }),
  moan:(x,y,z)=>say(x,y,z,160,8,(c,p,t)=>{ tone(c,p,t,'sine',118,62,1.6,.34,4.4); tone(c,p,t+.2,'triangle',177,92,1.8,.09,4); }),
  hoofs:(x,y,z)=>say(x,y,z,9,.6,(c,p,t)=>{ for(const d of[0,.09,.17])hush(c,p,t+d,rnd(700,1100),3,.003,.16,.06); }),
  bell:(x,y,z,f=131,k=.16)=>say(x,y,z,22,10,(c,p,t)=>soundBellVoice(c,p,SOUND.verb,t,f,k,SOUND.noise)),
  comb:(x,y,z,f,k=.05)=>say(x,y,z,9,2.6,(c,p,t)=>{ tone(c,p,t,'sine',f,f*.999,.004,k,1.9); tone(c,p,t,'sine',f*3.01,f*3,.003,k*.3,.5); const s=c.createGain(); s.gain.value=.4; p.connect(s); s.connect(SOUND.verb); soundRelease(s,4); }),
  puff:(x,y,z)=>say(x,y,z,3,1,(c,p,t)=>{ hush(c,p,t,900,.7,.01,.12,.22); tone(c,p,t,'sine',520,190,.01,.06,.14); }) };
H.kit={TAU,sin,cos,hyp,max,min,clamp,mix,ease,wrap,rnd,any,Mold,flesh,ghost,far,species,glow,smoke,shadow};
