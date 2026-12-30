// What stands at the edge of everything: stars behind the cloud, and three
// ranges of mountain with old broken things on them. Both ride with the camera,
// so they are always far away.
const U=auroraUniforms, TAU=Math.PI*2;
const rng=(seed=>()=>{ seed=seed+0x6D2B79F5|0; let v=Math.imul(seed^seed>>>15,seed|1); v^=v+Math.imul(v^v>>>7,v|61); return((v^v>>>14)>>>0)/4294967296; })(0x51a7);
const between=(a,b)=>a+rng()*(b-a);

// ---- stars: a scatter, a band of them, and a few big enough to steer by. They
// read the same cloud the dome does, in the vertex shader, and go out behind it.
{ const N=2600, at=new Float32Array(N*3), look=new Float32Array(N*4), hue=new Float32Array(N*3), R=930;
  const pole=new THREE.Vector3(.62,.44,.65).normalize(), a=new THREE.Vector3().crossVectors(pole,new THREE.Vector3(0,1,0)).normalize(), b=new THREE.Vector3().crossVectors(a,pole), v=new THREE.Vector3();
  const tints=[[1,.97,.92],[.80,.86,1],[.92,.90,1],[1,.80,.62],[.72,.80,1]];
  for(let i=0;i<N;i++){
    if(i%5<2){ const t=rng()*TAU, off=(rng()+rng()+rng()-1.5)*.34; v.copy(a).multiplyScalar(Math.cos(t)).addScaledVector(b,Math.sin(t)).addScaledVector(pole,off).normalize(); if(v.y<0)v.negate(); }
    else { const y=Math.pow(rng(),.8)*.97+.02, t=rng()*TAU, r=Math.sqrt(1-y*y); v.set(Math.cos(t)*r,y,Math.sin(t)*r); }
    at[i*3]=v.x*R; at[i*3+1]=v.y*R; at[i*3+2]=v.z*R;
    const big=i%5<2?rng()*.34:Math.pow(rng(),6); look[i*4]=1+big*2.6; look[i*4+1]=.30+.70*Math.pow(rng(),1.6)+big*.5; look[i*4+2]=rng()*TAU; look[i*4+3]=.6+rng()*2.2;
    const c=tints[(rng()*tints.length)|0]; hue[i*3]=c[0]; hue[i*3+1]=c[1]; hue[i*3+2]=c[2]; }
  const g=new THREE.BufferGeometry(); g.setAttribute('position',new THREE.BufferAttribute(at,3)); g.setAttribute('look',new THREE.BufferAttribute(look,4)); g.setAttribute('hue',new THREE.BufferAttribute(hue,3));
  const size={value:1}, level={value:1};
  const m=new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,uniforms:{uNoise:U.uNoise,uTime:U.uTime,uCloud:U.uCloud,uDrama:U.uDrama,uOwn:U.uOwn,uCover:U.uCover,uMoonDir:U.uMoonDir,uMoonR:U.uMoonR,uSize:size,uLevel:level},
    vertexShader:`attribute vec4 look; attribute vec3 hue; uniform float uSize,uLevel,uMoonR; varying vec4 vStar;
      ${SKY_CLOUD_GLSL}
      void main(){ vec3 d=normalize(position); float up=clamp(d.y,0.0,1.0);
        float s=sheetEdge(d), k=bankEdge(d), clear=(1.0-smoothstep(s-.03,s+.02,sheetOf(sheetAt(d.xz,up))))*(1.0-smoothstep(k-.02,k+.01,bankOf(bankAt(d.xz,up))));
        clear*=smoothstep(.06,.24,d.y)*step(uMoonR*1.03,acos(clamp(dot(d,uMoonDir),-1.0,1.0)));
        float tw=.78+.22*sin(uTime*look.w+look.z);
        vStar=vec4(hue,look.y*clear*tw*uLevel);
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0); gl_PointSize=vStar.a>.01?max(1.6,look.x*uSize):0.0; if(vStar.a<=.01)gl_Position=vec4(2.0,2.0,2.0,1.0); }`,
    fragmentShader:`varying vec4 vStar; void main(){ vec2 p=gl_PointCoord*2.0-1.0; float r=length(p); float core=smoothstep(1.0,.15,r); float spike=max(0.0,1.0-abs(p.x)*9.0)*(1.0-abs(p.y))+max(0.0,1.0-abs(p.y)*9.0)*(1.0-abs(p.x)); gl_FragColor=vec4(vStar.rgb*vStar.a*(core+.35*spike),1.0); }`});
  m.opacity=starField.material.opacity; starField.geometry.dispose(); starField.geometry=g; starField.material=m; starField.renderOrder=-.95; starField.frustumCulled=false;
  starField.onBeforeRender=()=>{ size.value=renderer.domElement.height*.0034; level.value=m.opacity; };
  LOOK.report.sky.stars=N;
}

// ---- the ranges. Peaks are drawn as a child draws them, two sides and a ridge
// between, one side lit; the haze fills them from the foot up.
{ const R=960, pos=[], tag=[], idx=[], rad=d=>d*Math.PI/180;
  // az in degrees from south, eastward; el in degrees above the skyline
  const put=(az,el,layer,face,glow=0)=>{ const a=rad(az); pos.push(Math.sin(a)*R,Math.tan(rad(el))*R,-Math.cos(a)*R); tag.push(layer,face,glow); return pos.length/3-1; };
  const tri=(a,b,c)=>idx.push(a,b,c), quad=(a,b,c,d)=>idx.push(a,b,c,a,c,d);
  function peak(az,h,w,layer){ const n=5, L=[], M1=[], M2=[], Q=[], lean=between(-.3,.3)*w, f1=between(.05,.35), f2=between(.62,1);
    for(let i=0;i<=n;i++){ const k=i/n, j=i?between(-.09,.09)*w*(i<n?1:0):0, y=h*(1-Math.pow(k,between(.72,.98)))-(i===n?2.2:0);
      const mid=az+lean*k+(i&&i<n?between(-.12,.12)*w:0); L.push(put(az-w*k*.9+j,y+(i&&i<n?between(-.05,.05)*h:0),layer,f1+between(-.05,.05))); M1.push(put(mid,y*(i<n?.985:1),layer,f1+between(-.05,.05))); M2.push(put(mid,y*(i<n?.985:1),layer,f2+between(-.08,.08))); Q.push(put(az+w*k*.9+j,y+(i&&i<n?between(-.05,.05)*h:0),layer,f2+between(-.08,.08))); }
    for(let i=0;i<n;i++){ quad(L[i],L[i+1],M1[i+1],M1[i]); quad(M2[i],M2[i+1],Q[i+1],Q[i]); } }
  const range=(n,lo,hi,wlo,whi,layer)=>{ const all=[]; for(let i=0;i<n;i++)all.push([(i+between(.1,.9))*360/n,between(lo,hi)*(rng()<.22?1.35:1),between(wlo,whi)]); all.sort((a,b)=>b[1]-a[1]); for(const p of all)peak(...p,layer); };
  const slab=(az,w0,w1,y0,y1,layer,face,glow)=>quad(put(az-w0,y0,layer,face,glow),put(az+w0,y0,layer,face,glow),put(az+w1,y1,layer,face,glow),put(az-w1,y1,layer,face,glow));
  const tower=(az,w,y0,y1,layer,top)=>{ slab(az-w*.35,w*.72,w*.62,y0,y1,layer,.12); slab(az+w*.5,w*.52,w*.46,y0,y1,layer,.8);
    if(top==='spire'){ slab(az,w*1.35,w*1.2,y1-w*.5,y1,layer,.3); tri(put(az-w*1.25,y1,layer,.1),put(az+w*1.25,y1,layer,.7),put(az+w*.1,y1+w*5.2,layer,.4)); }
    else if(top==='broken'){ tri(put(az-w*.98,y1,layer,.15),put(az+w*.2,y1,layer,.4),put(az-w*.8,y1+w*2.1,layer,.2)); tri(put(az+w*.3,y1,layer,.6),put(az+w*.95,y1,layer,.8),put(az+w*.75,y1+w*.9,layer,.8)); }
    else for(let i=-1;i<=1;i++)slab(az+i*w*.82,w*.26,w*.26,y1,y1+w*.62,layer,.3+i*.2); };
  const window_=(az,el,s,layer)=>slab(az,s,s*.8,el,el+s*2.6,layer,.5,1);
  range(17,7.2,11.5,9,15,0);
  // the first wonder: a keep on a crag, left of where the moon stands
  peak(9,5.2,8,.45); peak(3,3.6,7,.45); tower(6.4,.55,2.6,8.4,.45,'spire'); tower(8.2,.85,3.6,9.8,.45,'broken'); tower(10.1,.5,3.6,8.2,.45,'spire'); tower(11.9,.62,2.4,6.5,.45,'flat'); tower(4.6,.5,1.8,5.2,.45,'broken'); slab(8.4,4.0,3.9,1.6,4.6,.45,.35); window_(8.3,7.4,.09,.45); window_(6.4,6.6,.07,.45); window_(11.8,5.2,.07,.45);
  range(21,3.6,6.6,9,15,.5);
  // the second: a ring as high as a hill, with a third of it gone
  { const az=-96, r=4.4, c=5.0, n=22; let last=null; for(let i=0;i<=n;i++){ const a=-.62+i/n*4.35, w=.62+.16*Math.sin(i*2.3), p=[put(az+Math.cos(a)*(r+w),c+Math.sin(a)*(r+w),.75,.75),put(az+Math.cos(a)*(r-w*.6),c+Math.sin(a)*(r-w*.6),.75,.15)]; if(last&&i!==15)quad(last[0],p[0],p[1],last[1]); last=p; } }
  // the third: an aqueduct that carries nothing from nowhere
  for(let i=0;i<13;i++){ const az=62+i*2.5, gone=i===5||i===6||i===10, y=4.5; tower(az,.30,.2,gone?between(1.6,3):y-.7,.8,gone?'broken':'none_'); if(!gone&&i<12&&i!==4&&i!==9){ slab(az+1.25,1.32,1.32,y-.05,y+.42,.8,.5); for(let k=0;k<5;k++){ const x0=az+k*.5, x1=x0+.5, h=x=>y-.05-1.15*Math.pow(Math.abs((x-az)/1.25-1),2.4); quad(put(x0,h(x0),.8,.3),put(x1,h(x1),.8,.3),put(x1,y,.8,.3),put(x0,y,.8,.3)); } } }
  // the fourth: a sword nobody has come back for
  { const az=151, t=.16, p=(u,v)=>[az+u*Math.cos(t)-v*Math.sin(t)*-1,1.2+v*Math.cos(t)-u*Math.sin(t)], q=(u0,v0,u1,v1,f)=>quad(put(...p(u0,v0),.7,f),put(...p(u1,v0),.7,f),put(...p(u1,v1),.7,f),put(...p(u0,v1),.7,f)); q(-.52,-2,0,6.6,.1); q(0,-2,.52,6.6,.9); q(-2.1,6.4,2.1,7.1,.5); q(-.22,7,.22,9.2,.35); q(-.45,9.1,.45,9.9,.6); }
  tower(-151,.6,.5,7.8,.7,'broken'); window_(-151,5.9,.10,.7); tower(-148.6,.38,.3,4.4,.7,'flat');
  range(23,1.8,3.6,9,16,1);
  const g=new THREE.BufferGeometry(); g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3)); g.setAttribute('tag',new THREE.Float32BufferAttribute(tag,3)); g.setIndex(idx);
  const thick={value:0};
  const m=new THREE.ShaderMaterial({side:THREE.DoubleSide,depthTest:false,depthWrite:false,uniforms:{emberAir:{value:AIR},uFog:U.uFog,uZenith:U.uZenith,uMid:U.uMid,uHorizon:U.uHorizon,uCloudLit:U.uCloudLit,uGlowDir:U.uGlowDir,uOwn:U.uOwn,uThick:thick},
    vertexShader:'attribute vec3 tag; varying vec3 vTag,vDir; void main(){ vTag=tag; vDir=position; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0); }',
    fragmentShader:`varying vec3 vTag,vDir; uniform vec3 uFog,uZenith,uMid,uHorizon,uCloudLit,uGlowDir; uniform float uOwn,uThick;
      ${AIR_GLSL}
      void main(){ vec3 d=normalize(vDir), air=airTint(uFog,d); float el=d.y, toward=pow(dot(normalize(d.xz),normalize(uGlowDir.xz))*.5+.5,3.0);
        vec3 rock=mix(uZenith,mix(uMid,uHorizon,.35),.30), lit=mix(uHorizon,uCloudLit,.35*uOwn);
        rock+=lit*vTag.y*mix(.16,.30,toward);
        float haze=mix(.62,.18,vTag.x); haze=mix(haze,1.0,exp(-max(el,0.0)*mix(16.0,34.0,vTag.x))); haze=mix(haze,1.0,uThick);
        vec3 c=mix(rock,air,haze); c=mix(c,vec3(1.0,.66,.28),vTag.z*(1.0-uThick));
        gl_FragColor=vec4(c,1.0); }`});
  const far=new THREE.Mesh(g,m); far.name='far-skyline'; far.renderOrder=-.9; far.frustumCulled=false; scene.add(far);
  far.onBeforeRender=()=>{ const k=scene.fog.density/.0066; thick.value=Math.min(1,Math.max(0,(k-1)*.8)); };
  LIFE_HOOKS.late.push(()=>{ far.position.copy(camera.position); far.visible=skyDome.visible&&!SKY_TURN.foreign&&SKY_SWITCH.far!==false&&!(activeInterior&&activeInterior.kind==='cell'); });
  LOOK.sky.far=far; LOOK.report.sky.farTriangles=idx.length/3;
}

// ---- a star falls, once in a while and by itself. The showers are the city's
// event; nobody but you need look up for this one.
let next=20;
LIFE_HOOKS.frame.push(t=>{ if(t<next)return; next=t+38+rng()*70; if(SKY_NOW.stars<.4||SKY_TURN.foreign||activeInterior)return; const e=VISUAL_CANON.events; if(e.launched===undefined||e.showerAt>=0)return; const seen=e.lastMeteorAt; launchMeteor(t,rng()<.3); e.lastMeteorAt=seen; });
