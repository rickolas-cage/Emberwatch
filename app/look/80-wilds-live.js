// The wilds at run time: the mist and the shade take their colour from
// whatever the sky is doing, grass grows where you are, light leans down
// through the crowns, and small lights keep to the paths.
const W=LOOK.wilds, U=W.uniforms, HUE={cyan:[.25,.85,1],violet:[.62,.34,1],amber:[1,.55,.2],green:[.4,1,.5]};
let out=false, still=0;
// The carpet: a square of grass that goes with you, thirty strides across. A
// tuft keeps its place while it is in reach; only the row you walk toward is new.
const N=34, STEP=1.75, HALF=N*STEP/2, tuft=(cards,reg,w,h)=>{ const s=W.shape(); for(let i=0;i<cards;i++){ const a=i/cards*Math.PI+.3; s.card([0,-.06,0],[Math.cos(a)*w,0,Math.sin(a)*w],[Math.sin(a)*.08,h,.05],reg,[0,1,0],{lo:[.5,.55,.55],hi:[1.15,1.18,.95],s1:.22}); } return s; };
const beds=[tuft(3,'grass',1.05,.62),tuft(2,'grass',1.5,.95),W.models.bracken.geo[1],tuft(2,'sprout',.7,.42),tuft(2,'thorn',1.1,.6)];
const geos=beds.map(b=>b.done()), nv=geos.reduce((n,g)=>n+g.attributes.position.count,0), ni=geos.reduce((n,g)=>n+g.index.count,0);
const mat=W.paint(), was=mat.onBeforeCompile; mat.onBeforeCompile=s=>{ was(s); s.vertexShader=s.vertexShader.replace('#include <project_vertex>',`transformed*=smoothstep(${HALF.toFixed(1)},${(HALF*.62).toFixed(1)},distance(batchingMatrix[3].xz,cameraPosition.xz));\n#include <project_vertex>`); }; mat.customProgramCacheKey=()=>'wilds-carpet';
const bed=new THREE.BatchedMesh(N*N,nv,ni,mat), kinds=geos.map(g=>bed.addGeometry(g)), cell=new Int32Array(N*N).fill(1e9), m=new THREE.Matrix4(), q=new THREE.Quaternion(), e=new THREE.Euler(), p=new THREE.Vector3(), sc=new THREE.Vector3(), col=new THREE.Color();
bed.name='wilds-carpet'; bed.frustumCulled=false; bed.perObjectFrustumCulled=false; bed.sortObjects=false; bed.receiveShadow=true; bed.visible=false; for(let i=0;i<N*N;i++){ bed.addInstance(kinds[0]); bed.setVisibleAt(i,false); } scene.add(bed);
let ci=1e9, cj=1e9;
function sow(){ const I=Math.floor(camera.position.x/STEP), J=Math.floor(camera.position.z/STEP); if(I===ci&&J===cj)return; ci=I; cj=J;
  for(let a=0;a<N;a++)for(let b=0;b<N;b++){ const i=I-(N>>1)+a, j=J-(N>>1)+b, k=(((i%N)+N)%N)*N+((j%N)+N)%N, id=i*4096+j; if(cell[k]===id)continue; cell[k]=id;
    const r=LOOK.seed(i,j,31), x=(i+LOOK.seed(i,j,32))*STEP, z=(j+LOOK.seed(i,j,33))*STEP, h=terrainAt(x,z), way=W.glowOn(x,z)[3], thick=terrainNoise(x*.06,z*.06);
    if(Math.hypot(x,z)<OUTER_CITY_R+3||way<.25||h<-.16||r>.62+thick*.6||Math.hypot(x-RAIN.cx,z-RAIN.cz)<8){ bed.setVisibleAt(k,false); continue; }
    const t=LOOK.seed(i,j,34), kind=thick>.12?(t<.42?1:t<.75?2:t<.9?0:4):(t<.66?0:t<.8?1:t<.92?3:2), s=(.65+.7*LOOK.seed(i,j,35))*(way<1.4?.6:1), g=.75+.45*LOOK.seed(i,j,36);
    bed.setGeometryIdAt(k,kinds[kind]); bed.setMatrixAt(k,m.compose(p.set(x,h,z),q.setFromEuler(e.set(0,t*40,0)),sc.set(s,s,s))); bed.setColorAt(k,kind===3?col.setRGB(1,.9,1):col.setRGB(g*(.75+.4*r),g*(.95-.1*r),g*(.7+.2*t))); bed.setVisibleAt(k,true); } }

// Moonbeams: tall leaves of light set along the way the moon comes in.
const quads=n=>{ const g=new THREE.InstancedBufferGeometry(); g.setAttribute('position',new THREE.Float32BufferAttribute([-1,0,0,1,0,0,1,1,0,-1,1,0],3)); g.setIndex([0,1,2,0,2,3]); g.instanceCount=n; return g; }, inst=(a,n)=>new THREE.InstancedBufferAttribute(new Float32Array(a),n);
const uK={value:1}, uC={value:new THREE.Color()}, uD={value:.0054}, uH={value:500}, uTime=auroraUniforms.uTime, add={transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,side:THREE.DoubleSide};
const shafts=[]; for(const [x,z,w,k] of W.beams)for(let i=0;i<3;i++){ const s=LOOK.seed(x+i,z,41); shafts.push(x+(s-.5)*w*2.4,terrainAt(x,z)-.3,z+(LOOK.seed(x,z+i,42)-.5)*w*2.4,w*(.45+.5*s), 15+9*LOOK.seed(x,z,43+i),k*(.5+.5*LOOK.seed(x,z,46+i)),s,0); }
const bg=quads(shafts.length/8), B1=[],B2=[]; for(let i=0;i<shafts.length;i+=8){ B1.push(...shafts.slice(i,i+4)); B2.push(...shafts.slice(i+4,i+8)); } bg.setAttribute('at',inst(B1,4)); bg.setAttribute('more',inst(B2,4));
const beam=new THREE.Mesh(bg,new THREE.ShaderMaterial({...add,uniforms:{uK,uC,uD,uTime,uLean:{value:MOON_DIR.clone().setY(Math.max(1.3,MOON_DIR.y)).normalize()}},
  vertexShader:`attribute vec4 at,more; uniform vec3 uLean; uniform float uD; varying vec2 vP; varying vec3 vK; void main(){ vP=position.xy; vec3 to=cameraPosition-at.xyz; float d=length(to.xz); vec3 side=normalize(cross(uLean,to)+1e-4);
    float a=more.y*smoothstep(2.5,11.,d)*(1.-smoothstep(85.,135.,d)); vK=vec3(a,more.z,d); vec3 w=at.xyz+uLean*more.x*position.y+side*position.x*at.w*(1.-.35*position.y); gl_Position=a>.004?projectionMatrix*viewMatrix*vec4(w,1.):vec4(2.,2.,2.,1.); }`,
  fragmentShader:`uniform vec3 uC; uniform float uK,uTime,uD; varying vec2 vP; varying vec3 vK; void main(){ float x=1.-vP.x*vP.x; float str=.6+.4*sin(vP.x*7.+vK.y*30.+sin(uTime*.13+vK.y*9.)*1.5); float v=x*x*str*smoothstep(0.,.1,vP.y)*(1.-smoothstep(.55,1.,vP.y))*(1.-.45*vP.y); gl_FragColor=vec4(uC*v*vK.x*uK*exp(-vK.z*uD*.8),1.); }`}));
beam.name='wilds-beams'; beam.frustumCulled=false; beam.renderOrder=4; beam.visible=false; scene.add(beam);

// Lights with nobody holding them: a halo under every glowing cap, a flicker
// over every candle, and wisps that go along beside the path.
const at=[],more=[],tone=[], light=(x,y,z,s,kind,c,k)=>{ at.push(x,y,z,s); more.push(kind,LOOK.seed(x,z,51)*6.283,k,LOOK.seed(z,x,52)); tone.push(...c); };
for(const [x,y,z,s,c] of W.halos)light(x,y,z,s,0,HUE[c],.34);
for(const [x,z,y,high] of W.flames)light(x,(high?0:terrainAt(x,z))+y,z,.85,1,HUE.amber,.8);
for(let i=0;i<150;i++){ const P=WILD_PATHS[i%WILD_PATHS.length], on=i%3; let x,z; if(on||P.w>4){ const a=LOOK.seed(i,1,53)*6.283, r=WILD_TRACK_R+(LOOK.seed(i,2,53)<.5?-1:1)*(4+LOOK.seed(i,3,53)*13); x=Math.cos(a)*r; z=Math.sin(a)*r; } else { const k=Math.floor(LOOK.seed(i,4,53)*(P.pts.length-1)),f=LOOK.seed(i,5,53),[a,b]=P.pts[k],[c,d]=P.pts[k+1]; x=a+(c-a)*f+(LOOK.seed(i,6,53)-.5)*8; z=b+(d-b)*f+(LOOK.seed(i,7,53)-.5)*8; } light(x,Math.max(terrainAt(x,z),-.3)+1.1,z,.5,2,i%4?HUE.cyan:i%8?HUE.green:HUE.violet,1); }
const lg=quads(at.length/4); lg.setAttribute('at',inst(at,4)); lg.setAttribute('more',inst(more,4)); lg.setAttribute('tone',inst(tone,3));
const lamps=new THREE.Mesh(lg,new THREE.ShaderMaterial({...add,uniforms:{uTime,uD},
  vertexShader:`attribute vec4 at,more; attribute vec3 tone; uniform float uTime,uD; varying vec2 vP; varying vec4 vC; void main(){ vP=vec2(position.x,position.y*2.-1.); vec3 w=at.xyz; float s=at.w,k=more.z,t=uTime+more.y*7.;
    if(more.x>1.5){ w+=vec3(sin(t*.23)*2.6+sin(t*.61)*.7,sin(t*.47)*.45+.2*sin(t*1.3),cos(t*.19)*2.6+cos(t*.53)*.7); k*=smoothstep(-.35,.5,sin(t*.31+more.w*6.)); } else if(more.x>.5){ k*=.8+.14*sin(t*9.)+.1*sin(t*23.); s*=.95+.06*sin(t*13.); } else k*=.86+.14*sin(t*.7);
    vec4 v=viewMatrix*vec4(w,1.); float d=length(v.xyz); k*=smoothstep(.4,3.,d)*exp(-pow(d*uD*1.1,2.))*(1.-smoothstep(130.,190.,d)); v.xyz*=1.-min(.4/max(d,.5),.3); v.xy+=vP*s; vC=vec4(tone,k)*vec4(1.,1.,1.,1.); vP*=1.+0.*more.x; gl_Position=k>.004?projectionMatrix*v:vec4(2.,2.,2.,1.); vC.a=more.x>1.5?-k:k; }`,
  fragmentShader:`varying vec2 vP; varying vec4 vC; void main(){ float r=length(vP); if(r>1.)discard; float q=1.-r, w=vC.a<0.?1.:0.; float v=q*q*.55+pow(q,5.)*.35+w*(smoothstep(.17,.07,r)*1.6+pow(q,9.)); gl_FragColor=vec4(mix(vC.rgb,vec3(1.),w*smoothstep(.13,.03,r)*.7)*v*abs(vC.a),1.); }`}));
lamps.name='wilds-lights'; lamps.frustumCulled=false; lamps.renderOrder=4; lamps.visible=false; scene.add(lamps);
LOOK.report.wilds={...LOOK.report.wilds,...W.report,shafts:bg.instanceCount,lights:lg.instanceCount,put:W.batch.length};

const BEAM={still:1,ember:.35,labour:.5,market:.4};
LIFE_HOOKS.late.push((t,dt)=>{ const f=scene.fog&&scene.fog.color; if(!f)return; U.uT.value=performance.now()/1000%3600; const top=Math.max(f.r,f.g,f.b,.001), k=Math.max(1,Math.min(6.5,.17/top)); U.uMist.value.copy(f).multiplyScalar(k); U.uLift.value.copy(f).multiplyScalar(Math.min(11,.3/top));
  const r=Math.hypot(camera.position.x,camera.position.z), room=!!activeInterior; out=!room&&r>OUTER_CITY_R-30; bed.visible=out&&!DETAIL.plain&&camera.position.y<30; lamps.visible=!room&&r>OUTER_CITY_R-130; beam.visible=lamps.visible&&!DETAIL.plain;
  if(bed.visible)sow(); if(lamps.visible){ uD.value=scene.fog.density; const want=BEAM[currentWatch()?.id]??.6; still+=(want-still)*Math.min(1,(dt||.016)*.8); uK.value=still*.5; uC.value.copy(f).multiplyScalar(.62/top).lerp(col.setRGB(.5,.58,.9),.45); } });
W.live={bed,beam,lamps};
