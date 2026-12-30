// The brightness behind the citadel stays on the far side of it from the eye,
// and is not there at all for somebody standing in the yard.
{ const G=LOOK.keep.glory, o=G.mesh; LIFE_HOOKS.late.push(()=>{ const x=camera.position.x, z=camera.position.z+20, d=Math.hypot(x,z)||1, k=Math.min(1,Math.max(0,(d-70)/70)); o.visible=k>0; if(!k)return; o.position.set(-x/d*85,52,-20-z/d*85); o.rotation.y=Math.atan2(x,z); o.material.uniforms.eye.value=G.power*k; }); }
// The nave's windows were lit blanks from the yard. They are leaded now: honey
// for the most part, with the ruby, blue and green the donors were billed for.
{ const LEADED=`{ float h=vPane.x+vPane.z, y=vPane.y; float a=(h+y*.7)*1.9, b=(h-y*.7)*1.9; vec2 id=floor(vec2(a,b)), f=fract(vec2(a,b)); float s=fract(sin(dot(id,vec2(41.3,17.7)))*4371.3), t=fract(s*57.1);
    float lead=step(.09,min(f.x,f.y))*step(.07,fract(y*.42)); vec3 c=s<.5?vec3(1.,.6,.2):s<.66?vec3(.85,.14,.12):s<.82?vec3(.2,.3,.95):s<.92?vec3(.16,.6,.3):vec3(.62,.24,.85);
    float lum=min(1.,dot(outgoingLight,vec3(.4,.45,.15))); outgoingLight=c*lum*(.5+.45*t)*(.1+.9*lead); }`;
  const lead=()=>{ const o=scene.getObjectByName('landmark-cathedral-glass'); if(!o)return false; const old=o.material, m=old.clone(), before=old.onBeforeCompile, key=old.customProgramCacheKey?.call(old)||'';
    m.onBeforeCompile=function(s,r){ before.call(old,s,r); s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vPane;').replace('#include <begin_vertex>','#include <begin_vertex>\nvPane=position;'); s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vPane;').replace('#include <opaque_fragment>',LEADED+'\n#include <opaque_fragment>'); };
    m.customProgramCacheKey=()=>key+'|leaded'; o.material=m; return true; };
  if(!lead()){ let tries=0; const wait=()=>{ if(++tries%30===0&&(lead()||tries>3600))LIFE_HOOKS.frame.splice(LIFE_HOOKS.frame.indexOf(wait),1); }; LIFE_HOOKS.frame.push(wait); } }
