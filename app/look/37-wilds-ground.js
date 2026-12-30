// The wilds, third part: what lies underfoot. One floor for all of it, three
// paints deep (moss and needles, the worn path, bare rock), told where the
// paths run and where something is glowing by a small map of the whole land.
const W=LOOK.wilds, U=W.uniforms, FS=384;
let q=5077; const rnd=()=>(q=(q*16807)%2147483647)/2147483647, rr=(a,b)=>a+(b-a)*rnd();
const css=(c,a=1)=>`rgba(${c[0]|0},${c[1]|0},${c[2]|0},${a})`, mix=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t];
const layers=new Uint8Array(FS*FS*4*3);
const paint=(n,fn)=>{ const c=document.createElement('canvas'); c.width=c.height=FS; const g=c.getContext('2d',{willReadFrequently:true});
  // whatever crosses an edge is painted again on the far side, so the floor meets itself
  const all=(x,y,r,f)=>{ for(const dx of x<r?[0,FS]:x>FS-r?[0,-FS]:[0])for(const dy of y<r?[0,FS]:y>FS-r?[0,-FS]:[0])f(x+dx,y+dy); };
  const blot=(x,y,r,col,al)=>all(x,y,r,(a,b)=>{ const k=g.createRadialGradient(a,b,0,a,b,r); k.addColorStop(0,css(col,al)); k.addColorStop(1,css(col,0)); g.fillStyle=k; g.fillRect(a-r,b-r,2*r,2*r); });
  const dab=(x,y,l,w,ang,col,al=1)=>all(x,y,l,(a,b)=>{ g.save(); g.translate(a,b); g.rotate(ang); g.fillStyle=css(col,al); g.beginPath(); g.moveTo(-l/2,0); g.quadraticCurveTo(0,-w,l/2,0); g.quadraticCurveTo(0,w,-l/2,0); g.fill(); g.restore(); });
  // a stone: its bed, a broken outline, a lit upper edge, a worn face with a crack or two
  const stone=(x,y,r,col,lit,dark)=>{ const k=6+(rnd()*3|0),pts=[],sq=rr(.62,.95),rot=rnd()*6; for(let i=0;i<k;i++){ const e=(i+rr(-.22,.22))/k*6.283,f=r*rr(.74,1.12); pts.push([Math.cos(e)*f,Math.sin(e)*f*sq]); } const co=Math.cos(rot),si=Math.sin(rot); for(const p of pts)[p[0],p[1]]=[p[0]*co-p[1]*si,p[0]*si+p[1]*co]; const crack=[rr(-.4,.4)*r,rr(-.5,.1)*r,rr(-.4,.4)*r,rr(.1,.5)*r], pit=[0,1,2,3].map(()=>[rr(-.5,.5)*r,rr(-.45,.45)*r,rr(.08,.24)*r,rnd()]);
    all(x,y,r*1.6,(a,b)=>{ const shape=(ox,oy,s)=>{ g.beginPath(); pts.forEach((p,i)=>{ const n=pts[(i+1)%k]; for(const f of[.14,.86]){ const vx=a+ox+(p[0]+(n[0]-p[0])*f)*s,vy=b+oy+(p[1]+(n[1]-p[1])*f)*s; if(!i&&f<.5)g.moveTo(vx,vy); else g.lineTo(vx,vy); } }); g.closePath(); };
      g.fillStyle=css(dark,.85); shape(1.2,2,1.13); g.fill(); g.fillStyle=css(col); shape(0,0,1); g.fill(); g.save(); shape(0,0,1); g.clip(); if(r>5){ g.fillStyle=css(lit,.55); shape(-r*.1,-r*.16,.98); g.fill(); g.fillStyle=css(mix(col,lit,.25)); shape(r*.03,r*.09,.92); g.fill(); for(const p of pit){ g.fillStyle=css(p[3]<.5?dark:lit,.22); g.beginPath(); g.ellipse(a+p[0],b+p[1],p[2]*1.5,p[2],rot,0,7); g.fill(); } if(r>10){ g.strokeStyle=css(dark,.55); g.lineWidth=1; g.beginPath(); g.moveTo(a+crack[0],b+crack[1]); g.lineTo(a+crack[2],b+crack[3]); g.stroke(); } } else { g.fillStyle=css(lit,.6); shape(-.6,-1,.7); g.fill(); } g.restore(); }); };
  fn({g,blot,dab,stone}); const d=g.getImageData(0,0,FS,FS).data, o=n*FS*FS*4; for(let i=0;i<d.length;i+=4){ layers[o+i]=d[i]; layers[o+i+1]=d[i+1]; layers[o+i+2]=d[i+2]; layers[o+i+3]=Math.min(255,d[i]*.4+d[i+1]*.45+d[i+2]*.15|0); } };
paint(0,({g,blot,dab,stone})=>{ g.fillStyle='#2f3a2a'; g.fillRect(0,0,FS,FS);
  for(let i=0;i<70;i++)blot(rnd()*FS,rnd()*FS,rr(20,64),[[22,26,26],[72,88,46],[58,46,38],[34,50,44]][i%4],.55);
  for(let i=0;i<900;i++)dab(rnd()*FS,rnd()*FS,rr(6,15),rr(.7,1.4),rnd()*6.3,rnd()<.5?[24,22,24]:[104,84,58],rr(.4,.85));
  for(let i=0;i<64;i++){ const x=rnd()*FS,y=rnd()*FS,r=rr(9,26); blot(x,y,r*1.2,[66,86,44],.7); for(let k=0;k<r*1.9;k++){ const a=rnd()*6.28,e=Math.sqrt(rnd())*r; dab(x+Math.cos(a)*e,y+Math.sin(a)*e*.8,rr(4,8),rr(1.4,2.6),rr(-2.2,-.9),mix([54,74,38],[150,164,88],rnd()*(1-e/r*.5)),.95); } }
  for(let i=0;i<150;i++)dab(rnd()*FS,rnd()*FS,rr(5,10),rr(2,3.4),rnd()*6.3,[[128,70,38],[150,104,52],[92,48,40],[122,112,84]][i%4],.95);
  for(let i=0;i<26;i++)stone(rnd()*FS,rnd()*FS,rr(2.4,6.5),[70,74,74],[116,120,108],[18,18,22]); });
paint(1,({g,blot,dab,stone})=>{ g.fillStyle='#5e5648'; g.fillRect(0,0,FS,FS);
  for(let i=0;i<60;i++)blot(rnd()*FS,rnd()*FS,rr(20,60),[[44,38,36],[134,120,96],[92,84,72]][i%3],.5);
  for(let i=0;i<420;i++)dab(rnd()*FS,rnd()*FS,rr(8,26),rr(.8,2.2),rr(-.5,.5),rnd()<.5?[44,38,36]:[150,138,112],rr(.3,.7));
  // flat stones trodden into it, thick here and thin there
  const laid=[]; for(let i=0;i<2600&&laid.length<230;i++){ const x=rnd()*FS,y=rnd()*FS,r=rr(6,16); if(laid.some(p=>{ const dx=Math.abs(p[0]-x),dy=Math.abs(p[1]-y); return Math.hypot(Math.min(dx,FS-dx),Math.min(dy,FS-dy))<(p[2]+r)*.9; }))continue; laid.push([x,y,r]); const t=rnd(); stone(x,y,r,mix([88,86,88],[128,120,106],t),mix([140,136,128],[176,166,144],t),[32,28,30]); if(rnd()<.35)blot(x+rr(-5,5),y+rr(-5,5),r*.7,[74,88,52],.6); }
  for(let i=0;i<90;i++)stone(rnd()*FS,rnd()*FS,rr(1.6,3.4),[130,124,112],[186,178,158],[34,30,30]);
  for(let i=0;i<60;i++)dab(rnd()*FS,rnd()*FS,rr(5,9),rr(2,3),rnd()*6.3,[[124,68,40],[140,98,54]][i%2],.9); });
paint(2,({g,blot,dab})=>{ g.fillStyle='#64646c'; g.fillRect(0,0,FS,FS); for(let i=0;i<80;i++)blot(rnd()*FS,rnd()*FS,rr(18,58),i%2?[42,40,52]:[156,154,148],.5);
  for(let i=0;i<130;i++){ const x=rnd()*FS,y=rnd()*FS,a=rr(-.35,.35),l=rr(20,64); dab(x,y,l,rr(2,5),a,[34,32,42],.8); dab(x-1,y-4,l*.8,rr(1.2,3),a,[188,184,172],.6); }
  for(let i=0;i<44;i++){ const x=rnd()*FS,y=rnd()*FS; for(let k=0;k<16;k++)dab(x+rr(-16,16),y+rr(-9,9),rr(4,9),rr(1.6,3),rr(-2,-1),mix([54,72,42],[126,140,76],rnd()),.85); } });
const floorTex=new THREE.DataArrayTexture(layers,FS,FS,3); floorTex.colorSpace=THREE.SRGBColorSpace; floorTex.format=THREE.RGBAFormat; floorTex.wrapS=floorTex.wrapT=THREE.RepeatWrapping; floorTex.magFilter=THREE.LinearFilter; floorTex.minFilter=THREE.LinearMipmapLinearFilter; floorTex.generateMipmaps=true; floorTex.anisotropy=8; floorTex.needsUpdate=true;

// The map: red how far to the nearest path (two metres inside it to eight
// out), then three glows laid on the ground: cyan, violet, amber.
const MS=640, map=new Uint8Array(MS*MS*4), dist=new Float32Array(MS*MS).fill(8), px=M/MS;
const at=v=>(v+M/2)/px-.5, cellsIn=(x0,x1,z0,z1,f)=>{ for(let j=Math.max(0,Math.floor(at(z0)));j<=Math.min(MS-1,Math.ceil(at(z1)));j++)for(let i=Math.max(0,Math.floor(at(x0)));i<=Math.min(MS-1,Math.ceil(at(x1)));i++)f(j*MS+i,(i+.5)*px-M/2,(j+.5)*px-M/2); };
W.pathMap=function(){ for(let j=0;j<MS;j++)for(let i=0;i<MS;i++){ const x=(i+.5)*px-M/2,z=(j+.5)*px-M/2; dist[j*MS+i]=Math.min(8,Math.abs(Math.hypot(x,z)-WILD_TRACK_R)-WILD_TRACK_W/2); }
  for(const p of WILD_PATHS)for(let i=0;i<p.pts.length-1;i++){ const [x1,z1]=p.pts[i],[x2,z2]=p.pts[i+1], dx=x2-x1,dz=z2-z1,l2=dx*dx+dz*dz||1, h=Math.max(1.4,p.w/2);
    cellsIn(Math.min(x1,x2)-9-h,Math.max(x1,x2)+9+h,Math.min(z1,z2)-9-h,Math.max(z1,z2)+9+h,(k,x,z)=>{ const t=Math.max(0,Math.min(1,((x-x1)*dx+(z-z1)*dz)/l2)); dist[k]=Math.min(dist[k],Math.hypot(x-x1-dx*t,z-z1-dz*t)-h); }); }
  for(let k=0;k<dist.length;k++)map[k*4]=Math.max(0,Math.min(255,(dist[k]+2)*25.5)); };
W.glowAt=(x,z,r,which,power=1)=>{ const c={cyan:1,violet:2,amber:3}[which]; cellsIn(x-r,x+r,z-r,z+r,(k,a,b)=>{ const d=Math.hypot(a-x,b-z)/r; if(d<1)map[k*4+c]=Math.min(255,map[k*4+c]+255*power*(1-d)*(1-d)); }); };
W.glowOn=(x,z)=>{ const i=Math.round(at(x)),j=Math.round(at(z)); if(i<0||j<0||i>=MS||j>=MS)return [0,0,0,8]; const k=j*MS+i; return [map[k*4+1]/255,map[k*4+2]/255,map[k*4+3]/255,dist[k]]; };
const mapTex=W.mapTex=new THREE.DataTexture(map,MS,MS,THREE.RGBAFormat); mapTex.magFilter=mapTex.minFilter=THREE.LinearFilter; mapTex.needsUpdate=true;
W.pathMap();

const old=ground.material, floor=new THREE.MeshLambertMaterial({color:old.color.clone(),vertexColors:true,polygonOffset:true,polygonOffsetFactor:2,polygonOffsetUnits:4});
floor.onBeforeCompile=s=>{ Object.assign(s.uniforms,U,{uFloor:{value:floorTex},uMap:{value:mapTex}});
  s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vW,vN;').replace('#include <begin_vertex>','#include <begin_vertex>\nvW=position; vN=normal;');
  s.fragmentShader=s.fragmentShader.replace('#include <common>',`#include <common>
    uniform mediump sampler2DArray uFloor; uniform sampler2D uMap; uniform vec3 uMist,uLift; uniform float uMistK,uT,uGlow; varying vec3 vW,vN;`)
  .replace('#include <map_fragment>',`
    vec2 P=vW.xz; vec4 mp=texture2D(uMap,P/${M.toFixed(1)}+.5);
    float big=textureLod(uFloor,vec3(P*.0061,0.),4.).a, mid=textureLod(uFloor,vec3(P*.027+.3,0.),3.).a;
    vec4 a0=texture(uFloor,vec3(P*.1,0.)), a1=texture(uFloor,vec3(vec2(P.y,-P.x)*.037+.17,0.));
    vec4 fl=mix(a0,a1,smoothstep(.2,.34,mid)*.55);
    // moss in the hollows of the noise, needles gone to rust on the rest
    fl.rgb*=mix(vec3(1.12,.92,.78),mix(vec3(.72,1.0,.86),vec3(.95,1.12,.72),smoothstep(.22,.3,mid)),smoothstep(.2,.29,big));
    vec4 pt=texture(uFloor,vec3(P*.115,1.)), rk=texture(uFloor,vec3(P.x*.09+vW.y*.05,P.y*.09+vW.y*.09,2.));
    float sd=mp.r*10.-2.+(mid-.24)*7.; float onPath=smoothstep(.8,-.7,sd-(pt.a-.4)*2.2);
    fl.rgb*=1.-.42*smoothstep(3.4,.2,sd)*(1.-onPath);
    fl=mix(fl,pt*vec4(vec3(1.5,1.45,1.4),1.),onPath);
    float steep=smoothstep(.1,.24,(1.-normalize(vN).y)+(rk.a-.4)*.12); fl=mix(fl,rk*1.15,steep*(1.-onPath));
    diffuseColor.rgb*=fl.rgb*1.9;`)
  .replace('#include <emissivemap_fragment>',`totalEmissiveRadiance+=fl.rgb*(uLift*1.3+uGlow*(mp.g*vec3(.12,.8,1.)+mp.b*vec3(.62,.26,1.1)+mp.a*vec3(1.1,.5,.14)));`)
  .replace('#include <fog_fragment>',`{ float bank=.55+1.5*textureLod(uFloor,vec3(P*.0093+vec2(uT*.0011,uT*.0007),0.),4.5).a; gl_FragColor.rgb=mix(gl_FragColor.rgb,uMist,min(.86,smoothstep(12.,92.,vFogDepth)*bank*.86*uMistK*(1.-steep*.4))); }\n#include <fog_fragment>`); };
floor.customProgramCacheKey=()=>'wilds-floor'; ground.material=floor; ground.receiveShadow=true;

// The water out there: black glass. It holds the sky low down and, under the
// sky, a ragged row of trees upside down; the moon breaks up on it.
const FRAG=`
uniform float uTime,uFlow; uniform vec3 uDeep,uSky,uGlint,uMoon; varying vec3 vWorld; varying vec2 vUv;
#include <fog_pars_fragment>
float h1(float n){ return fract(sin(n)*43758.5453); }
void main(){ vec2 p=vWorld.xz; float t=uTime;
  float w1=sin(p.x*.9+t*.9+sin(p.y*.7)*1.2), w2=sin(p.y*1.3-t*.8+sin(p.x*.5+t*.3)), w3=sin(vUv.y*5.-t*3.2+sin(p.x)*.6)*uFlow, w4=sin(p.x*3.1+p.y*2.3+t*1.7)*sin(p.y*3.7-p.x*1.9-t*1.3);
  vec3 view=normalize(cameraPosition-vWorld), n=normalize(vec3(w1*.018+w3*.05+w4*.012,1.,w2*.018+w4*.012));
  float f=pow(1.-max(dot(n,view),0.),3.); vec3 r=reflect(-view,n); float az=atan(r.z,r.x)*26.;
  float tree=.12+.1*abs(sin(az*.31))+.13*pow(abs(sin(az*.9+sin(az*.23)*2.)),3.)+.05*abs(sin(az*3.7));
  vec3 up=mix(uSky*1.15,uSky*.42,smoothstep(.1,.9,r.y)); vec3 mirror=mix(uSky*.13+uDeep*.35,up,smoothstep(tree-.02,tree+.03,r.y));
  vec3 col=mix(uDeep*.8,mirror,.3+f*.7);
  // a painted line of light along the ripples
  col+=uSky*.35*smoothstep(.93,1.,sin(p.y*2.1+w1*1.7+t*.5)*.5+.5)*(.3+f);
  vec3 g=normalize(vec3(w1*.09+w4*.16,1.,w2*.09+sin(p.x*5.3-t*2.1)*.09)); float d=max(dot(reflect(-view,g),normalize(uMoon)),0.);
  col+=uGlint*(smoothstep(.972,.992,d)*.85+pow(d,26.)*.16);
  gl_FragColor=vec4(col,.95);
  #include <colorspace_fragment>
  #include <fog_fragment>
}`;
for(const m of WATER_MATERIALS){ m.fragmentShader=FRAG; m.uniforms.uDeep.value.setHex(0x050b1c); m.needsUpdate=true; }
