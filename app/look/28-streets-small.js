// Small things put right all over the city (r199): what the fronts wear in one
// flat colour takes a painted grain, the bare panes that glowed on walls and
// brackets become lamps, and the green orchard balls become trees.
const S=LOOK.streets, R=LOOK.report.streets, {cloud,N22,N50,mix,hex,step,paint,texOf}=S.paint;
// ---------- grain ----------
// The surrounds, frames and hangings came without a picture's coordinates, so
// the paint is laid by where they are: across the wall, and up it.
const grain=(m,map,color,tiles,gain=1)=>{ m.color.setHex(color); const before=m.onBeforeCompile; m.onBeforeCompile=(s,r)=>{ if(before)before.call(m,s,r); s.uniforms.uGrain={value:map}; s.uniforms.uGrainBy={value:new THREE.Vector3(tiles[0],tiles[1],gain)}; s.vertexShader='varying vec3 vGrainAt;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n  vGrainAt=position;');
    s.fragmentShader='uniform sampler2D uGrain; uniform vec3 uGrainBy; varying vec3 vGrainAt;\n'+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
  { vec3 q=normalize(cross(dFdx(vGrainAt),dFdy(vGrainAt))); vec2 o=vGrainAt.xz-floor(vGrainAt.xz/8.0)*8.0, l=floor(normalize(vec2(-q.z,q.x)+1e-5)*48.0+.5)/48.0; vec2 g=abs(q.y)>.7?o:vec2(dot(o,l),vGrainAt.y); g*=uGrainBy.xy;
    diffuseColor.rgb*=texture2D(uGrain,g).rgb*uGrainBy.z*(.55+.45*smoothstep(-.1,1.1,vGrainAt.y)); }`); }; m.customProgramCacheKey=()=>'grain'; m.needsUpdate=true; };
{ const wood=texOf(paint(64,128,(u,v)=>{ const w=(N22(u,v*.2)-.5)*.12, l=Math.abs((((u+w)*5)%1)-.5)*2, a=cloud(u,v*.3); let p=mix(hex(0x2a1c14),hex(0x8a6a4a),.2+.5*l*a+.35*a); if(l>.93)p=hex(0x120c0c); return mix(p,hex(0x4c5636),step(.62,.8,cloud(u+.4,v))*.5).map((q,i)=>i<3?q+(N50(u,v)-.5)*22:q); }));
  const weave=texOf(paint(64,64,(u,v)=>{ const f=Math.abs(Math.sin((u*3+.3*N22(u,v*.3))*Math.PI)), a=cloud(u,v); return mix(mix(hex(0x2a2428),hex(0xd8c8a8),.25+.5*f*a+.25*a),hex(0x181418),step(.6,.85,N22(u,v*.2))*.6); }));
  grain(KIT_STONE,MATS.carved.map,0x8f8a80,[.55,.55],1.5); KIT_STONE.emissive.setHex(0x1b2036); KIT_STONE.emissiveIntensity=.3; grain(KIT_TIMBER,wood,0x9a7a58,[1.1,.5],1.35);
  grain(KIT_CLOTH,weave,0x55605a,[.8,.8],1.2); grain(KIT_BANNER_BLUE,weave,0x3a4a80,[.7,.7],1.25); grain(KIT_BANNER_OCHRE,weave,0x8a5426,[.7,.7],1.2); }
grain(KIT_VERDIGRIS,MATS.carved.map,0x3f7a62,[2.2,2.2],1.3); KIT_VERDIGRIS.emissive.setHex(0x0e3226); KIT_VERDIGRIS.emissiveIntensity=.55;
// Bushes and herb beds were the green of a new toy.
MATS.foliage.color.setHex(0x2c4630); MATS.foliage.emissive.setHex(0x0c1a1c); MATS.foliage.emissiveIntensity=.4;

// ---------- trees ----------
// A yard's tree was a post with two green balls on it. The post's place and its
// collider are kept; what stands there comes from the wilds.
const extent=g=>{ if(!g.boundingBox)g.computeBoundingBox(); const q=g.boundingBox; return {x:(q.min.x+q.max.x)/2,y:(q.min.y+q.max.y)/2,z:(q.min.z+q.max.z)/2,w:q.max.x-q.min.x,h:q.max.y-q.min.y,d:q.max.z-q.min.z,top:q.max.y,low:q.min.y}; };
const trees=[]; if(bins.foliage)bins.foliage=bins.foliage.filter(g=>{ const e=extent(g); if(e.top<3.6||e.w<1.8)return true; trees.push(e); return false; });
if(trees.length){ const at=new Map(); trees.forEach(t=>{ t.x0=t.x; at.set(Math.round(t.x/4)+','+Math.round(t.z/4),t); }); const near=(x,z)=>{ const i=Math.round(x/4), j=Math.round(z/4); for(let a=-1;a<=1;a++)for(let c=-1;c<=1;c++){ const t=at.get((i+a)+','+(j+c)); if(t&&Math.hypot(t.x-x,t.z-z)<1)return t; } };
  bins.wood=bins.wood.filter(g=>{ if(g.attributes.position.count>60)return true; const e=extent(g); if(e.h<2.6||e.w>.8||e.d>.8||e.low>.3)return true; const t=near(e.x,e.z); if(!t)return true; t.x0=e.x; t.z0=e.z; return false; });
  const W=LOOK.wilds, sow=W&&W.sowForest; S.trees=trees.map(t=>({x:t.x0,z:t.z0??t.z,top:t.top})); }
R.trees=trees.length;

// ---------- panes ----------
// Signs, sills and gate lamps were blocks of light. A plate hung over a door is
// a painted board now with a lamp under its bracket; a pane set on a wall is a
// lantern; a loose cube is a caged crystal.
{ const EMBLEM=[g=>{ g.beginPath(); g.arc(32,24,15,.6,5.4); g.arc(39,21,11,5.2,.9,true); g.fill(); }, g=>{ g.beginPath(); g.arc(22,24,8,0,7); g.arc(22,24,3.5,0,7,true); g.fill('evenodd'); g.fillRect(29,22,20,4); g.fillRect(43,26,3,6); g.fillRect(37,26,3,5); },
    g=>{ g.beginPath(); g.moveTo(11,24); g.quadraticCurveTo(32,4,53,24); g.quadraticCurveTo(32,42,11,24); g.fill(); g.fillStyle='#1a1214'; g.beginPath(); g.arc(32,23,6.5,0,7); g.fill(); }, g=>{ g.beginPath(); g.moveTo(32,6); g.quadraticCurveTo(50,26,38,39); g.lineTo(26,39); g.quadraticCurveTo(15,28,26,19); g.quadraticCurveTo(28,24,31,23); g.fill(); },
    g=>{ g.fillRect(24,9,16,5); g.beginPath(); g.moveTo(26,14); g.lineTo(38,14); g.quadraticCurveTo(50,28,42,40); g.lineTo(22,40); g.quadraticCurveTo(14,28,26,14); g.fill(); }, g=>{ g.beginPath(); g.moveTo(20,8); g.lineTo(33,8); g.lineTo(33,26); g.lineTo(50,33); g.lineTo(50,39); g.lineTo(20,39); g.fill(); },
    g=>{ g.beginPath(); g.moveTo(31,41); g.lineTo(33,41); g.lineTo(35,18); g.lineTo(46,16); g.lineTo(35,13); g.lineTo(34,6); g.lineTo(30,6); g.lineTo(29,13); g.lineTo(18,16); g.lineTo(29,18); g.fill(); }, g=>{ g.beginPath(); g.ellipse(32,19,13,12,0,0,7); g.fill(); g.fillRect(25,28,14,10); g.fillStyle='#1a1214'; g.fillRect(24,17,6,6); g.fillRect(34,17,6,6); g.fillRect(29,33,1.5,5); g.fillRect(33,33,1.5,5); }];
  const c=paint(256,96,(u,v)=>{ const a=u*4%1, b=v*2%1, n=cloud(u,v*.4), plank=Math.abs(((b*4+.1*N22(u,v))%1)-.5)*2; let p=mix(hex([0x2a2433,0x34231c,0x25302a,0x332a1a][Math.floor(u*4)]),hex(0x6b5844),n*.6); if(plank>.92||a<.05||a>.95||b<.07||b>.93)p=hex(0x151013); return p.map((q,i)=>i<3?q+(N50(u*2,v)-.5)*24:q); }), g=c.getContext('2d'), col=['#c0ac78','#b08a48','#a8443a','#c87a3a','#8f9aa6','#a08a68','#b0b4bc','#c4b898'];
  EMBLEM.forEach((f,i)=>{ g.save(); g.translate((i%4)*64,(i>>2)*48); g.globalAlpha=.86; g.fillStyle=col[i]; f(g); g.restore(); }); g.globalAlpha=.55; for(let i=0;i<150;i++){ g.fillStyle='#241b1a'; g.fillRect(LOOK.seed(i,1,1)*256|0,LOOK.seed(i,2,2)*96|0,1+3*LOOK.seed(i,3,3),1); }
  const t=texOf(c,false); MATS.board=S.paint.mat(t,{emissive:0xffffff,emissiveMap:t,emissiveIntensity:.16,side:THREE.DoubleSide});
  const face=(b,i,z,s)=>{ const m=b.parts.board||(b.parts.board={pos:[],nor:[],uv:[],idx:[]}), n=m.pos.length/3, u=(i%4)/4, v=1-((i>>2)+1)/2; for(const [x,y,a,q] of[[-.44,-.26,0,0],[.44,-.29,1,0],[.46,.27,1,1],[-.43,.29,0,1]]){ m.pos.push(x*s,y,z); m.nor.push(0,0,s); m.uv.push(u+a*.25,v+q*.5); } m.idx.push(n,n+1,n+2,n,n+2,n+3); };
  const swap=(k,rule)=>{ if(bins[k])bins[k]=bins[k].filter(g=>{ if(g.attributes.position.count>40)return true; const e=extent(g); if(Math.abs(e.x)>420||Math.abs(e.z)>420)return true; return !rule(e,g); }); };
  // which way a plate faces: along its longest level edge
  const along=(g,len)=>{ const p=g.attributes.position; let best=9, ry=0; for(let i=0;i<p.count;i++)for(let j=0;j<i;j++){ if(Math.abs(p.getY(i)-p.getY(j))>.01)continue; const dx=p.getX(i)-p.getX(j), dz=p.getZ(i)-p.getZ(j), d=Math.abs(Math.hypot(dx,dz)-len); if(d<best-1e-4){ best=d; ry=Math.atan2(-dz,dx); } } return ry; };
  let boards=0, charms=0, lamps=0, gems=0;
  const sign=(e,g)=>{ if(e.h<.5||e.h>.6||e.y<2.1||e.y>2.35||Math.hypot(e.w,e.d)<.85||Math.hypot(e.w,e.d)>1.2)return false; const i=LOOK.seed(e.x,e.z,2)*8|0, ry=along(g,.9); kitStamp('hung-board'+i,b=>{ b.box('wood',.94,.6,.05,0,0,0,{skip:[2,3],top:[1.05,1]}); face(b,i,.034,1); face(b,i,-.034,-1); for(const s of[-1,1])b.box('dark',.03,.16,.03,s*.3,.33,0,{r:[0,0,s*.12],skip:[2,3]}); b.turned('dark',[[.52,.27],[.1,.36],[0,.37]],4,0,0,0,{sq:[1,.12],phase:Math.PI/4,facet:true}); },e.x,e.y,e.z,ry); boards++; return true; };
  // (the watch-light beside a door) a splinter of violet crystal in an iron cup
  const charm=e=>{ if(e.h>.3||e.w>.3||e.d>.3||e.y>2.6||e.y<1.2)return false; kitStamp('door-charm',b=>{ b.turned('crystalViolet',[[.03,-.12],[.085,-.02],[.06,.1],[0,.25]],5,0,0,0,{facet:true,uv:(u,y)=>[u,Math.max(0,(y+.12)/.37)]}).turned('iron',[[0,-.2],[.05,-.17],[.095,-.06],[.075,-.05]],5,0,0,0,{facet:true}); },e.x,e.y,e.z,LOOK.seed(e.x,e.z,1)*6); S.glows.push([e.x,e.y+.05,e.z,.6,0x8a5cff,.17,0]); charms++; return true; };
  const gem=e=>{ if(e.h<.6||e.h>1.2||Math.max(e.w,e.d)>1.6||e.y>4.5)return false; const r=.33*Math.max(e.w,e.d,.7); kitStamp('gem'+r.toFixed(1),b=>{ for(const [a,q,l,o] of[[0,1,1.9,0],[1.2,.5,1.1,.5],[3.4,.55,1.25,.45],[5,.4,.8,.55]])b.turned('crystalViolet',[[r*q*.7,-.5,Math.sin(a)*o*r,Math.cos(a)*o*r],[r*q,-.5+l*.4*r,Math.sin(a)*o*r*1.3,Math.cos(a)*o*r*1.3],[r*q*.7,-.5+l*r*1.2,Math.sin(a)*o*r*1.7,Math.cos(a)*o*r*1.7],[0,-.5+l*r*1.75,Math.sin(a)*o*r*2,Math.cos(a)*o*r*2]],5,0,0,0,{facet:true,uv:(u,y)=>[u,Math.min(1,Math.max(0,(y+.5)/(l*r*1.75)))]}); },e.x,e.y,e.z,1); S.glows.push([e.x,e.y,e.z,3,0x8a5cff,.4,0]); gems++; return true; };
  swap('amber',(e,g)=>sign(e,g)); swap('arcane',(e,g)=>sign(e,g)||charm(e)||gem(e));
  swap('window',(e,g)=>{ if(Math.abs(e.h-.4)>.02||e.y<2.5||e.y>2.8||e.w>.5||e.d>.5)return false; const ry=along(g,.33); kitStamp('hood-pane',b=>b.box('fire',.27,.38,.27,0,0,0,{pane:true,skip:[2,3]}),e.x,e.y,e.z,ry); S.glows.push([e.x,e.y,e.z,1.5,0xffa040,.34,0]); lamps++; return true; });
  Object.assign(R,{boards,charms,lamps,gems}); }
