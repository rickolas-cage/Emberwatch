// The bench every inside is built at. A room is one mesh in the painted
// layers, with the light of its candles, windows and fires laid into the
// corners of its faces when it is built, and one mesh of glow: flames, halos,
// beams, dust. The real lamps still shine on it; the laid light costs nothing.
const R=LOOK.rooms, {layer,TILE,SHINE,map,hash,clamp}=R, TAU=Math.PI*2, time={value:0}, thick={value:.01};
const LIN=h=>{ if(Array.isArray(h))return h; const f=v=>{ v/=255; return v<.04045?v/12.92:Math.pow((v+.055)/1.055,2.4); }; return [f((h>>16)&255),f((h>>8)&255),f(h&255)]; };
const uKit={value:map}, uShine={value:SHINE.slice()};
const material=new THREE.MeshPhongMaterial({color:0xffffff,specular:0x9a9488,shininess:22}); material.name='rooms';
material.onBeforeCompile=s=>{ s.uniforms.uKit=uKit; s.uniforms.uShine=uShine; s.uniforms.uTime=time;
  s.vertexShader='attribute vec4 aTint;\nattribute vec4 aBake;\nvarying vec2 vKuv;\nvarying vec4 vTint;\nvarying vec3 vBake;\nflat varying int vLay;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n  vKuv=uv; vTint=aTint; vBake=aBake.rgb; vLay=int(aBake.a*255.0+.5);');
  s.fragmentShader='precision highp sampler2DArray;\nuniform sampler2DArray uKit;\nuniform float uShine[16];\nuniform float uTime;\nvarying vec2 vKuv;\nvarying vec4 vTint;\nvarying vec3 vBake;\nflat varying int vLay;\n'+s.fragmentShader
    .replace('#include <map_fragment>','vec4 kit=texture(uKit,vec3(vKuv,float(vLay)));\n  diffuseColor.rgb*=kit.rgb*vTint.rgb*vTint.rgb*2.0;')
    .replace('#include <normal_fragment_maps>','{ vec3 sx=dFdx(-vViewPosition), sy=dFdy(-vViewPosition), a1=cross(sy,normal), a2=cross(normal,sx); float dt=dot(sx,a1); vec2 dh=vec2(dFdx(kit.a),dFdy(kit.a))*.035; vec3 gr=sign(dt)*(dh.x*a1+dh.y*a2); normal=normalize(abs(dt)*normal-gr); }')
    .replace('#include <specularmap_fragment>','float specularStrength=kit.a*kit.a*uShine[vLay];')
    // no moon and no sky in here: only the lamps, and what was laid in by hand
    .replace('#include <lights_fragment_begin>',THREE.ShaderChunk.lights_fragment_begin.replace('( NUM_DIR_LIGHTS > 0 )','( 0 > 1 )'))
    // a lamp held close to a wall does not burn it white
    .replace('#include <lights_fragment_end>','#include <lights_fragment_end>\n  reflectedLight.directDiffuse/=1.0+1.5*max(reflectedLight.directDiffuse.r,max(reflectedLight.directDiffuse.g,reflectedLight.directDiffuse.b));\n  reflectedLight.indirectDiffuse=vBake*vBake*4.0*(1.0+.05*sin(uTime*7.3)+.04*sin(uTime*12.7+1.3))*diffuseColor.rgb; totalEmissiveRadiance+=diffuseColor.rgb*vTint.a*2.4;'); };
material.customProgramCacheKey=()=>'rooms-kit';
MATS.rooms=material;

// ---- shapes --------------------------------------------------------------------------------------
const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]], sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]], unit=v=>{ const l=Math.hypot(v[0],v[1],v[2])||1; return [v[0]/l,v[1]/l,v[2]/l]; };
const turn=(p,r)=>{ if(!r)return p; let [a,b,c]=p; if(r[2]){ const s=Math.sin(r[2]),t=Math.cos(r[2]); [a,b]=[a*t-b*s,a*s+b*t]; } if(r[0]){ const s=Math.sin(r[0]),t=Math.cos(r[0]); [b,c]=[b*t-c*s,b*s+c*t]; } if(r[1]){ const s=Math.sin(r[1]),t=Math.cos(r[1]); [a,c]=[a*t+c*s,-a*s+c*t]; } return [a,b,c]; };
const WHITE=[.5,.5,.5], GRAIN=new Set([layer.timber,layer.plank,layer.grain]);
class Bench{
  constructor(){ this.p=[]; this.n=[]; this.u=[]; this.t=[]; this.l=[]; this.i=[]; this.x=0; this.y=0; this.z=0; this.ry=0; this.co=1; this.si=0; this.s=1; this.stack=[]; this.k=0; }
  // stand the bench somewhere for a while: b.at(x,y,z,ry,()=>{...})
  at(x,y,z,ry,f,s=1){ const w=this.w([x,y,z]), was=[this.x,this.y,this.z,this.ry,this.s]; this.set(w[0],w[1],w[2],this.ry+ry,this.s*s); f(this); this.set(...was); return this; }
  set(x,y,z,ry,s=1){ this.x=x; this.y=y; this.z=z; this.ry=ry; this.co=Math.cos(ry); this.si=Math.sin(ry); this.s=s; }
  w(p){ const s=this.s; return [this.x+(p[0]*this.co+p[2]*this.si)*s,this.y+p[1]*s,this.z+(-p[0]*this.si+p[2]*this.co)*s]; }
  v(p,n,u,v,c,g,l){ const q=this.w(p); this.p.push(q[0],q[1],q[2]); this.n.push(n[0]*this.co+n[2]*this.si,n[1],-n[0]*this.si+n[2]*this.co); this.u.push(u,v); this.t.push(c[0],c[1],c[2],g); this.l.push(l); return this.l.length-1; }
  tint(o){ return o.c===undefined?WHITE:Array.isArray(o.c)?o.c:(R.lin[o.c]||(R.lin[o.c]=LIN(o.c).map(v=>v*.5+0))); }
  // A box that has been through some years: o.top narrows it, o.bulge swells its
  // middle, o.r leans it, and its corners are soft to the light.
  box(ln,w,h,d,x,y,z,o={}){ const l=layer[ln], T=TILE[l]*(o.scale||1), c=this.tint(o), g=o.g||0, S=[w,h,d], seg=o.seg||1.25, id=this.k++, ou=hash(id,1,7), ov=hash(id,2,7), top=o.top||[1,1], long=o.grain??(w>=h&&w>=d?0:h>=d?1:2), soft=o.soft??.45;
    for(let f=0;f<6;f++){ if(o.skip&&o.skip.includes(f))continue; const a=f>>1, s=f&1?-1:1, b=(a+1)%3, e=(a+2)%3, nb=Math.max(1,Math.min(24,Math.round(S[b]/seg))), ne=Math.max(1,Math.min(24,Math.round(S[e]/seg))), rows=[];
      for(let j=0;j<=ne;j++){ const row=[]; for(let i=0;i<=nb;i++){ const q=[0,0,0]; q[a]=s*S[a]/2; q[b]=(i/nb-.5)*S[b]; q[e]=(j/ne-.5)*S[e]; const n=[0,0,0]; n[a]=s; if(i===0||i===nb)n[b]=soft*(i?1:-1); if(j===0||j===ne)n[e]=soft*(j?1:-1);
          let U=q[b],V=q[e]; if(GRAIN.has(l)?(e===long):e!==1&&b===1)[U,V]=[V,U]; const v01=q[1]/h+.5, fat=1+(o.bulge||0)*Math.sin(Math.PI*v01); q[0]*=(1+(top[0]-1)*v01)*fat; q[2]*=(1+(top[1]-1)*v01)*fat; const p=turn(q,o.r), m=turn(unit(n),o.r);
          row.push(this.v([p[0]+x,p[1]+y,p[2]+z],m,o.fit?(l===layer.books?(U/T+ou):U/T):U/T+ou,V/T+ov,c,g,l)); } rows.push(row); }
      this.quads(rows); } return this; }
  quads(rows){ for(let j=0;j+1<rows.length;j++)for(let i=0;i+1<rows[j].length;i++){ const a=rows[j][i],b=rows[j][i+1],c=rows[j+1][i+1],d=rows[j+1][i]; this.i.push(a,b,c,a,c,d); } return this; }
  // A turned shape: [radius, height] from the bottom up. o.sq squashes it.
  turned(ln,prof,sides,x,y,z,o={}){ const l=layer[ln], T=TILE[l]*(o.scale||1), c=this.tint(o), g=o.g||0, sq=o.sq||[1,1], id=this.k++, ou=hash(id,3,7), ov=hash(id,4,7), rm=Math.max(...prof.map(q=>q[0])), rep=Math.max(o.rep||.25,TAU*rm/T), a0=o.a0||0, a1=o.a1??TAU, rows=[];
    prof.forEach(([r,h],j)=>{ const q=prof[Math.min(j+1,prof.length-1)], b=prof[Math.max(j-1,0)], dr=q[0]-b[0], dh=q[1]-b[1], row=[]; for(let i=0;i<=sides;i++){ const a=a0+(a1-a0)*i/sides+(o.phase||0), s=Math.sin(a), k=Math.cos(a), lump=o.lump?o.lump(a,h):1, n=turn(unit([s*dh/sq[0],-dr,k*dh/sq[1]]),o.r), p=turn([s*r*sq[0]*lump,h,k*r*sq[1]*lump],o.r); let U=i/sides*rep+ou, V=h/T+ov; if(GRAIN.has(l))[U,V]=[V,U]; row.push(this.v([p[0]+x,p[1]+y,p[2]+z],n,U,V,c,g,l)); } rows.push(row); });
    return this.quads(rows); }
  // A pole, rope, rib or rail along points. r: a number, or its thickness at t.
  tube(ln,pts,r,sides,o={}){ const l=layer[ln], T=TILE[l], c=this.tint(o), g=o.g||0, f=o.flat||[1,1], id=this.k++, ou=hash(id,5,7), ov=hash(id,6,7), rows=[]; let len=0; const n=pts.length;
    for(let j=0;j<n;j++){ const a=pts[Math.max(0,j-1)], b=pts[Math.min(n-1,j+1)], d=unit(sub(o.loop&&j===n-1?pts[1]:b,o.loop&&j===0?pts[n-2]:a)); let up=o.up||(Math.abs(d[1])>.92?[1,0,0]:[0,1,0]); const s=unit(cross(up,d)), t=cross(d,s), q=typeof r==='function'?r(j/(n-1),j):r; if(j)len+=Math.hypot(...sub(pts[j],pts[j-1])); const row=[];
      for(let i=0;i<=sides;i++){ const k=i/sides*TAU+(o.phase||0), e=Math.cos(k), h=Math.sin(k), m=unit([s[0]*e+t[0]*h,s[1]*e+t[1]*h,s[2]*e+t[2]*h]), A=e*q*f[0], B=h*q*f[1]; let U=len/T+ou, V=i/sides*TAU*(typeof r==='number'?r:q)/T+ov; row.push(this.v([pts[j][0]+s[0]*A+t[0]*B,pts[j][1]+s[1]*A+t[1]*B,pts[j][2]+s[2]*A+t[2]*B],m,U,V,c,g,l)); } rows.push(row); }
    this.quads(rows); if(o.cap!==false&&!o.loop)for(const [row,j,s] of [[rows[0],0,-1],[rows[n-1],n-1,1]]){ const m=unit(sub(pts[Math.min(n-1,j+1)],pts[Math.max(0,j-1)])).map(v=>v*s), ring=[]; for(let i=0;i<sides;i++){ const at=row[i]*3; ring.push(this.raw([this.p[at],this.p[at+1],this.p[at+2]],m,hash(i,id,8),hash(id,i,8),c,g,l)); } for(let i=1;i+1<sides;i++)this.i.push(ring[0],ring[i],ring[i+1]); } return this; }
  raw(q,n,u,v,c,g,l){ this.p.push(q[0],q[1],q[2]); this.n.push(n[0]*this.co+n[2]*this.si,n[1],-n[0]*this.si+n[2]*this.co); this.u.push(u,v); this.t.push(c[0],c[1],c[2],g); this.l.push(l); return this.l.length-1; }
  // A skin: f(u,v) gives a point. o.uv is its size in metres, o.both shows both sides, o.flip its other one, o.to the side that faces a point.
  sheet(ln,f,nu,nv,o={}){ const l=layer[ln], T=TILE[l]*(o.scale||1), g0=o.g||0, S=o.uv||[1,1], id=this.k++, ou=o.at?o.at[0]:hash(id,9,7), ov=o.at?o.at[1]:hash(id,10,7), P=[], c0=this.tint(o); for(let j=0;j<=nv;j++){ P.push([]); for(let i=0;i<=nu;i++)P[j].push(f(i/nu,j/nv)); }
    let turnTo=o.flip?-1:1; if(o.to){ const j=nv>>1, i=nu>>1, a=P[j][Math.max(0,i-1)], b=P[j][Math.min(nu,i+1)], d=P[Math.max(0,j-1)][i], e=P[Math.min(nv,j+1)][i], n=cross(sub(b,a),sub(e,d)), q=sub(o.to,P[j][i]); turnTo=n[0]*q[0]+n[1]*q[1]+n[2]*q[2]<0?-1:1; }
    for(const side of o.both?[1,-1]:[turnTo]){ const rows=[]; for(let j=0;j<=nv;j++){ const row=[]; for(let i=0;i<=nu;i++){ const a=P[j][Math.max(0,i-1)],b=P[j][Math.min(nu,i+1)],d=P[Math.max(0,j-1)][i],e=P[Math.min(nv,j+1)][i], n=unit(cross(sub(b,a),sub(e,d))).map(v=>v*side); let U=i/nu*S[0]/T+ou, V=j/nv*S[1]/T+ov; if(o.swap)[U,V]=[V,U]; const q=o.paint?o.paint(i/nu,j/nv,P[j][i]):null; row.push(this.v(P[j][i],n,U,V,q?this.tint({c:q[0]}):c0,q&&q[1]!==undefined?q[1]:g0,l)); } rows.push(row); } this.quads(rows); } return this; }
  // a flat pane or plate from its outline
  fan(ln,pts,n,o={}){ const l=layer[ln], T=TILE[l], c=this.tint(o), g=o.g||0, id=this.k++, ou=hash(id,11,7), ov=hash(id,12,7), s=Math.abs(n[1])>.8?[1,0,0]:unit(cross([0,1,0],n)), t=cross(n,s), dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2], ring=pts.map(p=>this.v(p,n,dot(p,s)/T+ou,dot(p,t)/T+ov,c,g,l)); for(let i=1;i+1<ring.length;i++)this.i.push(ring[0],ring[i],ring[i+1]); return this; }
  // A rough lump: rock, crystal, skull. o.f(n) swells it by direction.
  lump(ln,r,x,y,z,o={}){ const [sx,sy,sz]=o.s||[1,1,1], k=this.k++, w=o.w??.25, prof=[], n=o.rows||4; const q=(a,h)=>1+w*(Math.sin(a*2+k)*Math.sin(h*3.1/r+k*2)+.6*Math.sin(a*3+k*3+h*2/r)); for(let i=0;i<=n;i++){ const a=i/n*Math.PI; prof.push([Math.sin(a)*r,-Math.cos(a)*r*sy]); } return this.turned(ln,prof,o.sides||7,x,y,z,{...o,sq:[sx,sz],lump:q}); }
  // Take in something built with the city's own bench or modelled elsewhere, in
  // the painted layers. o.c multiplies; its own vertex colours are kept.
  take(geo,ln,o={}){ const l=layer[ln], T=TILE[l]*(o.scale||1), P=geo.attributes.position, V=geo.attributes.normal, C=geo.attributes.color, G=geo.attributes.glow, c=this.tint(o), gc=o.gc?LIN(o.gc):null, co=Math.cos(-(o.ry||0)), si=Math.sin(-(o.ry||0)), id=this.k++, ou=hash(id,13,7), ov=hash(id,14,7), grain=GRAIN.has(l);
    if(!geo.boundingBox)geo.computeBoundingBox(); const b=geo.boundingBox, S=[b.max.x-b.min.x,b.max.y-b.min.y,b.max.z-b.min.z], ix=geo.index?geo.index.array:null, n=ix?ix.length:P.count, seen=new Map(), loc=[0,0,0], long=o.long??(S[1]>=S[0]&&S[1]>=S[2]?1:S[0]>=S[2]?0:2);
    for(let f=0;f<n;f+=3){ let ax=0,bx=0,cx=0; for(let j=0;j<3;j++){ const i=ix?ix[f+j]:f+j, nx=V.getX(i),nz=V.getZ(i); ax+=Math.abs(nx*co+nz*si); bx+=Math.abs(V.getY(i)); cx+=Math.abs(-nx*si+nz*co); } const a=ax>bx&&ax>=cx?0:bx>=cx?1:2;
      for(let j=0;j<3;j++){ const i=ix?ix[f+j]:f+j, key=ix?i*3+a:-1; let at=ix?seen.get(key):undefined; if(at===undefined){ const x=P.getX(i)-(o.off?o.off[0]:0),y=P.getY(i),z=P.getZ(i)-(o.off?o.off[1]:0); loc[0]=x*co+z*si; loc[1]=y; loc[2]=-x*si+z*co; let U=a===0?loc[2]:loc[0], W=a===1?loc[2]:loc[1]; if(grain&&(a===0?long!==2:a===1?long===2:long===1))[U,W]=[W,U]; const g=G?G.getX(i):(o.g||0); let q=c; if(C)q=[c[0]*C.getX(i)*2,c[1]*C.getY(i)*2,c[2]*C.getZ(i)*2]; if(g>.02&&gc)q=[gc[0]*.5,gc[1]*.5,gc[2]*.5];
          this.p.push(x,y,z); this.n.push(V.getX(i),V.getY(i),V.getZ(i)); this.u.push(U/T+ou,W/T+ov); this.t.push(q[0],q[1],q[2],g); this.l.push(l); at=this.l.length-1; if(ix)seen.set(key,at); } this.i.push(at); } } return this; }
  // The finished mesh. L: the room's lights, each {x,y,z,c,p,r}; o.amb(x,y,z,ny)
  // the dark's own colour there; o.seen(light,x,y,z) false where a wall is between.
  // baked a thousand corners at a time, for whoever can wait
  geometry(L,o){ const w=this.bakes(L,o); let q; while(!(q=w.next()).done); return q.value; }
  *bakes(L=[],o={}){ const n=this.l.length, P=this.p, V=this.n, wonk=o.wonk??.02, out=new THREE.BufferGeometry(), pos=new Float32Array(n*3), nor=new Int8Array(n*4), tint=new Uint8Array(n*4), bake=new Uint8Array(n*4), amb=o.amb||(()=>[.02,.02,.03]), ox=o.origin?o.origin[0]:0, oz=o.origin?o.origin[1]:0;
    const lit=L.map(q=>({...q,c:LIN(q.c),r2:q.r*q.r,soft:12/(q.r*q.r)}));
    for(let i=0;i<n;i++){ if(i%1000===999)yield; const x=P[i*3],y=P[i*3+1],z=P[i*3+2],a=V[i*3],b=V[i*3+1],c=V[i*3+2]; pos[i*3]=x-ox+wonk*Math.sin(y*1.9+z*1.3+1); pos[i*3+1]=y+wonk*.6*Math.sin(x*1.4+z*1.1)*Math.min(1,y*2.5+.02); pos[i*3+2]=z-oz+wonk*Math.sin(y*1.7+x*1.2+4); nor[i*4]=a*126; nor[i*4+1]=b*126; nor[i*4+2]=c*126;
      const A=amb(x,y,z,b); let r=A[0],g=A[1],e=A[2]; for(const q of lit){ const dx=q.x-x,dy=q.y-y,dz=q.z-z,d2=dx*dx+dy*dy+dz*dz; if(d2>=q.r2)continue; const f=(1-d2/q.r2), w=(a*dx+b*dy+c*dz)/Math.sqrt(d2+.0001); let k=q.p*f*f/(1+d2*q.soft)*Math.max(0,w*.66+.34); if(k<.003||o.seen&&!o.seen(q,x,y,z,a,b,c))continue; r+=q.c[0]*k; g+=q.c[1]*k; e+=q.c[2]*k; }
      bake[i*4]=Math.min(255,Math.sqrt(r/4)*255); bake[i*4+1]=Math.min(255,Math.sqrt(g/4)*255); bake[i*4+2]=Math.min(255,Math.sqrt(e/4)*255); bake[i*4+3]=this.l[i];
      for(let j=0;j<3;j++)tint[i*4+j]=Math.min(255,Math.sqrt(Math.max(0,this.t[i*4+j]))*255); tint[i*4+3]=Math.min(255,this.t[i*4+3]*255); }
    // every face the way its corners say it looks
    yield;
    const I=this.i; for(let f=0;f<I.length;f+=3){ const a=I[f]*3,b=I[f+1]*3,c=I[f+2]*3, x1=P[b]-P[a],y1=P[b+1]-P[a+1],z1=P[b+2]-P[a+2],x2=P[c]-P[a],y2=P[c+1]-P[a+1],z2=P[c+2]-P[a+2]; if((y1*z2-z1*y2)*(V[a]+V[b]+V[c])+(z1*x2-x1*z2)*(V[a+1]+V[b+1]+V[c+1])+(x1*y2-y1*x2)*(V[a+2]+V[b+2]+V[c+2])<0){ const t=I[f+1]; I[f+1]=I[f+2]; I[f+2]=t; } }
    out.setAttribute('position',new THREE.BufferAttribute(pos,3)); out.setAttribute('normal',new THREE.BufferAttribute(nor,4,true)); out.setAttribute('uv',new THREE.BufferAttribute(new Float32Array(this.u),2)); out.setAttribute('aTint',new THREE.BufferAttribute(tint,4,true)); out.setAttribute('aBake',new THREE.BufferAttribute(bake,4,true)); out.setIndex(n>65535?new THREE.BufferAttribute(new Uint32Array(I),1):new THREE.BufferAttribute(new Uint16Array(I),1)); return out; }
}

// ---- glow ----------------------------------------------------------------------------------------
// Halos and flames that face you, beams that do not, dust that wanders: all additive, all one draw.
const glowMat=new THREE.ShaderMaterial({name:'rooms-glow',transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,side:THREE.DoubleSide,uniforms:{uTime:time,uFog:thick},
  vertexShader:`attribute vec4 aG; attribute vec3 aC; uniform float uTime; varying vec2 vQ; varying vec3 vC; varying float vD; flat varying int vK;
void main(){ vec3 p=position; int k=int(aG.w+.5); vK=k; vQ=aG.xy; vC=aC; float ph=fract(position.x*.37+position.z*.61+position.y*.13)*6.283; vec4 mv;
  if(k==3){ p+=vec3(sin(uTime*.21+ph*3.0),sin(uTime*.13+ph*5.0)*.7,cos(uTime*.17+ph*2.0))*.5; vC*=.55+.45*sin(uTime*.9+ph*7.0); }
  mv=modelViewMatrix*vec4(p,1.0);
  if(k==0||k==3){ mv.xy+=aG.xy*aG.z; if(k==0)mv.z+=min(aG.z*.5,-mv.z*.5); vC*=1.0+.07*sin(uTime*9.0+ph)+.05*sin(uTime*17.0+ph*2.0); }
  if(k==1){ float f=1.0+.16*sin(uTime*11.0+ph)+.1*sin(uTime*23.0+ph*3.0); vec3 up=normalize((viewMatrix*vec4(0.0,1.0,0.0,0.0)).xyz); mv.xyz+=up*(aG.y*.5+.42)*aG.z*f; mv.x+=aG.x*aG.z*.3+(aG.y+1.0)*.05*aG.z*sin(uTime*5.0+ph); mv.z+=.03; }
  vD=-mv.z; gl_Position=projectionMatrix*mv; }`,
  fragmentShader:`uniform float uFog; varying vec2 vQ; varying vec3 vC; varying float vD; flat varying int vK;
void main(){ float a; vec3 c=vC; if(vK==0){ float d=length(vQ); a=max(0.0,1.0-d); a=a*a*(.55+.9*a*a); } else if(vK==1){ float y=vQ.y*.5+.5, w=(1.0-y)*sqrt(y+.05)*1.9, d=abs(vQ.x)/max(w,.01); a=smoothstep(1.0,.35,d)*smoothstep(0.0,.08,y); c=mix(c,vec3(1.0,.93,.72),smoothstep(.75,.1,d)*smoothstep(.75,.2,y)); a*=1.35; } else if(vK==2){ a=smoothstep(0.0,.3,1.0-abs(vQ.x))*vQ.y; } else a=smoothstep(1.0,.2,length(vQ));
  a*=exp(-uFog*uFog*vD*vD); gl_FragColor=vec4(c*a,1.0);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`}); MATS['rooms-glow']=glowMat;
class Glow{
  constructor(){ this.p=[]; this.g=[]; this.c=[]; this.i=[]; }
  quad(P,G,c,k){ const s=this.p.length/3; for(let j=0;j<4;j++){ this.p.push(...P[j]); this.g.push(...G[j],k); this.c.push(c[0],c[1],c[2]); } this.i.push(s,s+1,s+2,s,s+2,s+3); return this; }
  face(p,size,c,k){ return this.quad([p,p,p,p],[[-1,-1,size],[1,-1,size],[1,1,size],[-1,1,size]],c,k); }
  halo(p,size,c,a=1){ return this.face(p,size,LIN(c).map(v=>v*a),0); }
  flame(p,h,c=0xff8a2a,a=1){ return this.face(p,h,LIN(c).map(v=>v*a),1); }
  // a beam from one edge to another, bright at the first
  beam(a,b,c2,d,c,k=1,end=0){ return this.quad([a,b,c2,d],[[-1,1,0],[1,1,0],[1,end,0],[-1,end,0]],LIN(c).map(v=>v*k),2); }
  dust(box,n,c,a=.5,seed=1){ const q=LIN(c).map(v=>v*a); for(let i=0;i<n;i++)this.face([box[0]+(box[3]-box[0])*hash(i,seed,21),box[1]+(box[4]-box[1])*hash(i,seed,22),box[2]+(box[5]-box[2])*hash(i,seed,23)],.012+.018*hash(i,seed,24),q,3); return this; }
  geometry(o={}){ const g=new THREE.BufferGeometry(), p=new Float32Array(this.p); if(o.origin)for(let i=0;i<p.length;i+=3){ p[i]-=o.origin[0]; p[i+2]-=o.origin[1]; } g.setAttribute('position',new THREE.BufferAttribute(p,3)); g.setAttribute('aG',new THREE.BufferAttribute(new Float32Array(this.g),4)); g.setAttribute('aC',new THREE.BufferAttribute(new Float32Array(this.c),3)); g.setIndex(this.i); return g; }
}
LIFE_HOOKS.late.push(t=>{ time.value=t%1000; thick.value=scene.fog?scene.fog.density||0:0; });
Object.assign(R,{lin:{},LIN,Bench,Glow,material,glowMat,TAU,unit,cross,sub,time});
