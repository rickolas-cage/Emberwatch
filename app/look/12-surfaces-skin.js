// The surface shader: what the painted sheets cannot know about themselves,
// because it depends on where they are laid. It is three.js's own standard
// material with a few lines let in.
// - Close to, a texel keeps its own colour with a soft edge between it and the
//   next: neither a smear nor a stack of squares.
// - The sheet's height leans the light, so a lamp picks out stones.
// - Courses of masonry are slid along one another by the band, so no wall shows
//   the same six metres twice.
// - The world comes in by position: grime rising from the ground, soot under
//   the eaves, damp runs, a colour of its own for every house, wet joints and
//   puddles that hold the colour of the sky.
const F=LOOK.surfaces.fields[128], nz=new Uint8Array(128*128*4); { const put=(f,j)=>{ for(let i=0;i<f.length;i++)nz[i*4+j]=Math.max(0,Math.min(255,(f[i]-.5)*255*1.7+127.5)); }; put(F.broad,0); put(F.blot,1); put(F.mid,2); put(F.run,3); }
const noiseTex=new THREE.DataTexture(nz,128,128); noiseTex.wrapS=noiseTex.wrapT=THREE.RepeatWrapping; noiseTex.magFilter=THREE.LinearFilter; noiseTex.minFilter=THREE.LinearMipmapLinearFilter; noiseTex.generateMipmaps=true; noiseTex.needsUpdate=true;
const shared={uNz:{value:noiseTex},uTurfMap:{value:TX.ground},uDirtMap:{value:TX.dirt},uPlain:DETAIL.uPlain};
const VERT_HEAD='attribute vec4 aLay;\nvarying vec3 vSfW; varying vec4 vLay;\n';
const VERT_BODY=`#include <project_vertex>
  { vec4 sfw=vec4(transformed,1.0);
  #ifdef USE_BATCHING
    sfw=batchingMatrix*sfw;
  #endif
  #ifdef USE_INSTANCING
    sfw=instanceMatrix*sfw;
  #endif
  vSfW=(modelMatrix*sfw).xyz; vLay=vec4(aLay.x*.05,aLay.y*.05,aLay.z/32767.0,aLay.w); }`;
const FRAG_HEAD=`uniform sampler2D uNz,uTurfMap,uDirtMap; uniform float uSz,uRelief,uRoof,uTurf,uWorld,uBand,uPlain; varying vec3 vSfW; varying vec4 vLay;
vec4 sfTex(sampler2D m,float S,vec2 uv,vec2 gx,vec2 gy){ vec2 p=uv*S-.5,i=floor(p),f=p-i; float near=clamp(1.15-max(length(gx),length(gy))*S,0.0,1.0); f=mix(f,smoothstep(.2,.8,f),near); return textureGrad(m,(i+.5+f)/S,gx,gy); }
float sfHash(vec2 p){ return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453); }
`;
const FRAG_TOP=`vec2 sfGx=dFdx(vMapUv),sfGy=dFdy(vMapUv),sfUv=vMapUv; float sfAway=length(vViewPosition),sfWater=0.0,sfDamp=0.0,sfH;
  vec3 sfN=normalize(cross(dFdx(vSfW),dFdy(vSfW)));
`;
const WALL=FRAG_TOP+`
  bool sfLies=abs(sfN.y)>.55; vec2 sfQ=sfLies?vSfW.xz:vec2(abs(sfN.x)>abs(sfN.z)?vSfW.z:vSfW.x,vSfW.y);
  vec4 n1=texture2D(uNz,sfQ/23.0),n2=texture2D(uNz,sfQ/vec2(6.1,17.0)+.37),n3=texture2D(uNz,sfQ/7.3+.71);
  sfUv+=(n1.ba-.5)*.035*uWorld;
  if(uBand>.5){ float b=floor(sfUv.y*4.0); sfUv.x+=floor(256.0*sfHash(vec2(b,floor(vLay.z*61.0))))/256.0; }
  vec4 sfC=sfTex(map,uSz,sfUv,sfGx,sfGy); sfH=sfC.a; vec3 c=sfC.rgb;
  float laid=step(1.5,vLay.w),mine=step(2.5,vLay.w);
  if(uWorld>.5){
    float s1=fract(vLay.z*7.0),s2=fract(vLay.z*31.0);
    c*=mix(vec3(1.0),mix(vec3(1.2,1.0,.78),vec3(.8,.98,1.22),s1)*mix(.74,1.24,s2),mine*mix(1.0,.7,uRoof));
    c*=(.5+n1.r)*mix(vec3(1.1,1.0,.88),vec3(.88,1.0,1.12),n1.g);
    if(uRoof>.5){ float m=smoothstep(.56,.74,n1.g*.55+n3.r*.45+(.5-sfH)*.16); c=mix(c,vec3(.045,.058,.022)*(.35+sfH*1.5),m*.72); c*=1.0-.34*smoothstep(.55,.85,n2.a); }
    else { float f=vSfW.y-vLay.x, rise=smoothstep(2.3+(n1.b-.5)*3.4,-.15,f)*step(-1.5,f), run=sfLies?0.0:smoothstep(.55,.9,n2.a+(n1.b-.5)*.3);
      c*=1.0-.42*run; c*=mix(vec3(1.0),vec3(.4,.42,.45),rise*.8); float m=smoothstep(.5,.66,n3.g*.7+n1.r*.3+(.42-sfH)*.4)*smoothstep(1.5,.2,f+(n3.r-.5))*step(-1.5,f); c=mix(c,vec3(.04,.054,.02)*(.35+sfH*1.4),m*.78);
      if(!sfLies)c*=1.0-.55*laid*smoothstep(1.9+(n3.r-.5)*2.2,0.0,vLay.y-vSfW.y); sfDamp=run*.6+rise*.35; } }
  vec4 sampledDiffuseColor=vec4(c,1.0); diffuseColor*=sampledDiffuseColor;`;
const PLAIN=FRAG_TOP+`
  vec4 sfC=sfTex(map,uSz,sfUv,sfGx,sfGy); sfH=sfC.a; vec4 sampledDiffuseColor=vec4(sfC.rgb,1.0); diffuseColor*=sampledDiffuseColor;`;
const STREET=FRAG_TOP+`
  vec4 n1=texture2D(uNz,vSfW.xz/47.0),n2=texture2D(uNz,vSfW.zx/13.1+.3),n3=texture2D(uNz,vSfW.xz/4.7+.6);
  if(sfN.y>.5)sfUv+=(n1.ba-.5)*.34+(n2.rg-.5)*.05;
  vec4 sfC=sfTex(map,uSz,sfUv,sfGx,sfGy); sfH=sfC.a; vec3 c=sfC.rgb;
  c*=(.42+1.16*n2.r)*mix(vec3(1.12,1.0,.86),vec3(.86,.98,1.14),n1.g);
  float silt=smoothstep(.5,.72,n2.g*.6+n3.r*.4+(.4-sfH)*.3); c=mix(c,vec3(.05,.036,.026)*(.5+n3.b),silt*.6);
  float level=smoothstep(.50,.80,n1.r*.5+n2.b*.32+n3.g*.18); sfWater=smoothstep(-.16,.15,level*.72-sfH-(n3.b-.5)*.22)*step(.5,sfN.y)*step(.02,level)*(1.0-uPlain); sfDamp=.35+level*.65; c*=(1.0-.3*level)*(1.0-.55*sfWater);
  vec4 sampledDiffuseColor=vec4(c,1.0); diffuseColor*=sampledDiffuseColor;`;
const EARTH=FRAG_TOP+`
  vec4 n1=texture2D(uNz,vSfW.xz/61.0),n2=texture2D(uNz,vSfW.zx/17.3+.3),n3=texture2D(uNz,vSfW.xz/5.3+.6); sfUv=vSfW.xz/7.0; sfGx=dFdx(sfUv); sfGy=dFdy(sfUv);
  vec2 turn=vec2(sfUv.x*.8-sfUv.y*.6,sfUv.x*.6+sfUv.y*.8);
  vec4 A=sfTex(uDirtMap,256.0,sfUv,sfGx,sfGy),B=sfTex(uTurfMap,256.0,turn,vec2(sfGx.x*.8-sfGx.y*.6,sfGx.x*.6+sfGx.y*.8),vec2(sfGy.x*.8-sfGy.y*.6,sfGy.x*.6+sfGy.y*.8));
  float green=smoothstep(-.05,.09,n1.g*.42+n2.r*.38+n3.b*.2+(B.a-A.a)*.16-uTurf-smoothstep(.9,.72,sfN.y)*.4); vec4 sfC=mix(A,B,green); sfH=sfC.a; vec3 c=sfC.rgb;
  c*=(.4+1.2*n2.g)*mix(vec3(1.12,1.0,.84),vec3(.84,.98,1.16),n1.r);
  float level=smoothstep(.54,.76,n1.b*.5+n2.a*.2+n3.r*.3)*(1.0-green*.8); sfWater=smoothstep(-.16,.15,level*.66-sfH-(n2.g-.5)*.2)*step(.96,sfN.y)*step(.02,level)*uWorld*(1.0-uPlain); sfDamp=level; c*=(1.0-.42*level)*(1.0-.5*sfWater);
  vec4 sampledDiffuseColor=vec4(c,1.0); diffuseColor*=sampledDiffuseColor;`;
const ROUGH={ wall:'roughnessFactor=mix(roughnessFactor,.52,clamp(sfDamp,0.0,1.0)*(.4+.6*sfH));', plain:'', street:'roughnessFactor=mix(mix(roughnessFactor,.34,sfDamp*smoothstep(.3,.85,sfH)),.06,sfWater);', earth:'roughnessFactor=mix(mix(roughnessFactor,.6,sfDamp*.7),.07,sfWater);' };
// The relief is three.js's bump map, on the sheet's own fourth channel, and
// only near enough to see. Past seven metres its slope is taken from the pixels
// next door and not from two more readings of the sheet; nearer, that shows.
// A puddle lies flat whatever is under it.
const relief=(tap,flat)=>`#include <normal_fragment_maps>
  { float k=uRelief*(1.0-smoothstep(9.0,26.0,sfAway))*(1.0-uPlain); vec2 dH=vec2(dFdx(sfH),dFdy(sfH)); vec3 sx=dFdx(-vViewPosition),sy=dFdy(-vViewPosition);
    if(k>.0005){ if(sfAway<7.0)dH=vec2(${tap('sfGx')},${tap('sfGy')})-sfH; dH*=k${flat?'*(1.0-sfWater)':''};
      vec3 r1=cross(sy,normal),r2=cross(normal,sx); float det=dot(sx,r1)*faceDirection; normal=normalize(abs(det)*normal-sign(det)*(dH.x*r1+dH.y*r2)); } }`;
const mapTap=g=>`sfTex(map,uSz,sfUv+${g},sfGx,sfGy).a`, earthTap=g=>`mix(sfTex(uDirtMap,256.0,sfUv+${g},sfGx,sfGy).a,sfTex(uTurfMap,256.0,turn+vec2(${g}.x*.8-${g}.y*.6,${g}.x*.6+${g}.y*.8),sfGx,sfGy).a,green)`;
const POOL=`#include <emissivemap_fragment>
  #ifdef USE_FOG
  if(sfWater>.01){ vec3 v=normalize(vViewPosition),up=normalize((viewMatrix*vec4(0.0,1.0,0.0,0.0)).xyz),r=(vec4(reflect(-v,up),0.0)*viewMatrix).xyz; float fr=.1+.9*pow(1.0-max(dot(v,up),0.0),3.0), cl=smoothstep(.42,.86,texture2D(uNz,r.xz/(abs(r.y)+.22)*.16).r);
    float deep=smoothstep(.35,1.0,sfWater); totalEmissiveRadiance+=fogColor*(.26+1.5*cl*cl)*fr*(sfWater*.3+deep*.7); }
  #endif`;
const KINDS={ wall:WALL, plain:PLAIN, street:STREET, earth:EARTH };
function skin(m,kind,o={}){
  if(!m||!m.map||m.userData.skin)return m; m.userData.skin=kind; const frag=KINDS[kind], before=m.onBeforeCompile, key=m.customProgramCacheKey?.call(m)||'', wet=kind==='street'||kind==='earth';
  const own={uSz:{value:m.map.image.width},uRelief:{value:o.relief??.05},uRoof:{value:o.roof?1:0},uTurf:{value:o.turf??.6},uWorld:{value:o.world??1},uBand:{value:o.band?1:0}}; m.userData.surface=own;
  m.onBeforeCompile=(s,r)=>{ before?.call(m,s,r); Object.assign(s.uniforms,shared,own);
    s.vertexShader=VERT_HEAD+s.vertexShader.replace('#include <project_vertex>',VERT_BODY);
    s.fragmentShader=FRAG_HEAD+s.fragmentShader.replace('#include <map_fragment>',frag).replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\n  '+ROUGH[kind]).replace('#include <normal_fragment_maps>',relief(kind==='earth'?earthTap:mapTap,wet)); if(wet)s.fragmentShader=s.fragmentShader.replace('#include <emissivemap_fragment>',POOL); };
  m.customProgramCacheKey=()=>'surface-'+kind+key; m.needsUpdate=true; return m;
}
for(const k of['wall','wall2','brick','stone'])skin(MATS[k],'wall',{band:true,relief:k==='brick'?.03:.055});
for(const k of['roof','slate','shingle','copper','thatch'])skin(MATS[k],'wall',{band:k!=='copper'&&k!=='thatch',roof:true,relief:.05});
skin(MATS.rock,'wall',{relief:.09}); skin(MATS.plaster,'wall',{relief:.03}); skin(MATS.marble,'wall',{relief:.02});
for(const [k,r] of[['wood',.022],['cloth',.012],['dark',.02],['linen',.01],['sacking',.014],['straw',.02],['iron',.02],['brass',.014],['bone',.02],['bark',.05],['ivy',.05],['moss',.05],['tar',.03],['rope',.02]])skin(MATS[k],'plain',{relief:r});
skin(MATS.cobble,'street',{relief:.05}); skin(MATS.city,'street',{relief:.06}); skin(MATS.dirt,'earth',{relief:.05,turf:.62}); skin(ground.material,'earth',{relief:.05,turf:.42});
MATS.cobble.roughness=MATS.city.roughness=.74;
// The modelled landmarks wear the same sheets under their own colours.
const sheets=new Set(Object.values(TX)), carved=new Set([TX.wall,TX.wall2,TX.brick,TX.stone,TX.rock,TX.marble]);
for(const id in LANDMARK_MATS){ const m=LANDMARK_MATS[id]; if(sheets.has(m.map))skin(m,carved.has(m.map)?'wall':'plain',{relief:.05,band:m.map!==TX.rock&&m.map!==TX.marble&&m.map!==TX.wall}); }
// The leaves of the hall doors stand open an arm's length from your face.
for(const [key,like,color] of[['plank','wood',0xd8c0b4],['iron','iron',0x8a8a98]]){ const m=doorMaterial(key,color); m.map=MATS[like].map; m.color.set(color); skin(m,'plain',{relief:.022}); }
Object.assign(LOOK.surfaces,{skin,noiseTex});
