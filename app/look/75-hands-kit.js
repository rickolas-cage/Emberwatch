// ---- your own hands: the bench they are made at ------------------------------------------------
// What you hold is on screen the whole game, so it has a bench of its own: lofted,
// tapered shapes with painted shade in the vertex colours, one painted atlas, and one
// material. The material draws with its own lens and in front of everything, so a
// halberd neither bends at the edge of a wide view nor pokes through a wall.
const HK=LOOK.handkit={};
const TILES=['plate','engraved','band','leather','cloth','wood','wrap','blade','bone','brass','rope','skin','crystal','iron','plain','flesh'];
const TILE=Object.fromEntries(TILES.map((k,i)=>[k,i]));
// The atlas is grey for the most part: the colour is in the vertices.
{ const S=128, c=document.createElement('canvas'); c.width=c.height=S*4; const g=c.getContext('2d');
  let seed=7; const r=()=>{ seed=(seed*16807)%2147483647; return seed/2147483647; };
  const grey=v=>'rgb('+(v|0)+','+(v|0)+','+(v|0)+')';
  const at=(name,paint)=>{ const i=TILE[name]; g.save(); g.beginPath(); g.rect(i%4*S,(i>>2)*S,S,S); g.clip(); g.translate(i%4*S,(i>>2)*S); seed=11+i*97; paint(); g.restore(); };
  const fill=v=>{ g.fillStyle=typeof v==='number'?grey(v):v; g.fillRect(0,0,S,S); };
  const blots=(n,lo,hi,a,s0,s1)=>{ for(let i=0;i<n;i++){ const v=lo+(hi-lo)*r(), x=r()*S, y=r()*S, q=s0+(s1-s0)*r(); g.globalAlpha=a; g.fillStyle=grey(v); for(const [dx,dy] of [[0,0],[S,0],[-S,0],[0,S],[0,-S]]){ g.beginPath(); g.ellipse(x+dx,y+dy,q,q*(.4+.6*r()),r()*3,0,7); g.fill(); } } g.globalAlpha=1; };
  const nicks=(n,l,v,a,dir=null)=>{ g.lineCap='round'; for(let i=0;i<n;i++){ const x=r()*S,y=r()*S,t=dir===null?r()*6.28:dir+(r()-.5)*.5,q=l*(.3+r()); g.globalAlpha=a*(.4+.6*r()); g.strokeStyle=grey(v); g.lineWidth=.8+r()*1.4; g.beginPath(); g.moveTo(x,y); g.lineTo(x+Math.cos(t)*q,y+Math.sin(t)*q); g.stroke(); } g.globalAlpha=1; };
  const rim=(w,light,dark)=>{ g.lineWidth=w; g.strokeStyle=grey(dark); g.strokeRect(w/2,w/2,S-w,S-w); g.lineWidth=w*.45; g.strokeStyle=grey(light); g.strokeRect(w*1.25,w*1.25,S-w*2.5,S-w*2.5); };
  const vine=(amp,y0,n,v,w)=>{ g.strokeStyle=grey(v); g.lineWidth=w; g.beginPath(); for(let x=0;x<=S;x+=2){ const y=y0+Math.sin(x/S*Math.PI*2*n)*amp; x?g.lineTo(x,y):g.moveTo(x,y); } g.stroke();
    for(let i=0;i<n*2;i++){ const x=(i+.5)/(n*2)*S, s=i%2?1:-1; for(const q of [.28,.52]){ g.beginPath(); g.arc(x,y0-s*amp*.1,amp*q,s>0?.4:3.5,s>0?4.4:7.5); g.stroke(); } g.beginPath(); g.moveTo(x-amp*.5,y0+s*amp*.95); g.quadraticCurveTo(x,y0+s*amp*.4,x+amp*.55,y0+s*amp*1.05); g.stroke(); } };
  at('plate',()=>{ fill(170); blots(54,96,226,.22,6,26); blots(30,40,96,.24,2,8); nicks(60,30,246,.6); nicks(36,20,50,.6); rim(5,250,64); });
  at('engraved',()=>{ fill(170); blots(44,90,220,.22,6,24); blots(22,40,90,.2,2,7); g.translate(1.2,1.4); vine(26,S/2,2,248,3); g.translate(-1.2,-1.4); vine(26,S/2,2,54,3.2); nicks(26,22,244,.5); rim(6,250,60); });
  at('band',()=>{ fill(160); blots(26,110,210,.2,5,18); g.fillStyle=grey(92); g.fillRect(0,20,S,S-40); blots(18,60,120,.2,4,14); g.translate(1,1.5); vine(24,S/2,3,190,3); g.translate(-1,-1.5); vine(24,S/2,3,250,3); g.fillStyle=grey(40); g.fillRect(0,18,S,3); g.fillRect(0,S-21,S,3); for(let i=0;i<6;i++)for(const y of [10,S-10]){ const x=(i+.5)/6*S; g.fillStyle=grey(50); g.beginPath(); g.arc(x+1,y+1.6,5.4,0,7); g.fill(); g.fillStyle=grey(214); g.beginPath(); g.arc(x,y,4.6,0,7); g.fill(); g.fillStyle=grey(255); g.beginPath(); g.arc(x-1.4,y-1.6,1.7,0,7); g.fill(); } });
  at('leather',()=>{ fill(150); blots(70,84,206,.16,4,20); nicks(60,20,72,.45); nicks(40,14,214,.4); g.setLineDash([7,5]); g.lineWidth=2.6; g.strokeStyle=grey(66); g.strokeRect(9,9.8,S-18,S-18); g.strokeStyle=grey(226); g.lineWidth=1.8; g.strokeRect(9,8.2,S-18,S-18); g.setLineDash([]); });
  at('cloth',()=>{ fill(150); for(let i=0;i<7;i++){ const x=(i+.2+r()*.6)/7*S, w=6+r()*9; for(const [q,v,a] of [[0,58,.5],[w*.7,236,.34]]){ g.globalAlpha=a; g.strokeStyle=grey(v); g.lineWidth=w*.8; g.beginPath(); g.moveTo(x+q,-4); g.bezierCurveTo(x+q+12*(r()-.5)*2,S*.3,x+q+12*(r()-.5)*2,S*.7,x+q,S+4); g.stroke(); } } g.globalAlpha=.16; for(let y=0;y<S;y+=3){ g.fillStyle=grey(y%2?20:240); g.fillRect(0,y,S,1); g.fillRect(y,0,1,S); } g.globalAlpha=1; blots(18,60,120,.2,3,10); });
  at('wood',()=>{ fill(140); for(let i=0;i<34;i++){ const x=r()*S, v=r()<.55?60+r()*50:190+r()*60; g.globalAlpha=.28+r()*.3; g.strokeStyle=grey(v); g.lineWidth=1+r()*4.5; g.beginPath(); g.moveTo(x,-4); g.bezierCurveTo(x+(r()-.5)*16,S*.33,x+(r()-.5)*16,S*.66,x,S+4); g.stroke(); } g.globalAlpha=1; for(let i=0;i<3;i++){ const x=20+r()*88,y=20+r()*88; for(let k=5;k>0;k--){ g.fillStyle=grey(k%2?64:168); g.beginPath(); g.ellipse(x,y,k*1.7,k*2.9,0,0,7); g.fill(); } } nicks(16,12,236,.5); });
  at('wrap',()=>{ fill(120); for(let i=-1;i<9;i++){ const y=i*16; g.save(); g.translate(0,y); g.transform(1,-.125,0,1,0,0); const q=g.createLinearGradient(0,0,0,16); q.addColorStop(0,grey(214)); q.addColorStop(.35,grey(166)); q.addColorStop(.86,grey(104)); q.addColorStop(1,grey(26)); g.fillStyle=q; g.fillRect(0,0,S,16); g.restore(); } blots(40,60,210,.14,3,10); nicks(24,12,60,.5); });
  at('blade',()=>{ fill(186); const q=g.createLinearGradient(0,0,S,0); q.addColorStop(0,grey(120)); q.addColorStop(.5,grey(196)); q.addColorStop(1,grey(236)); g.fillStyle=q; g.fillRect(0,0,S,S); blots(40,90,220,.16,5,22); blots(20,50,96,.18,2,8); nicks(60,34,250,.5,0); nicks(34,24,70,.5,.2); });
  at('bone',()=>{ fill(196); blots(50,130,240,.18,4,18); nicks(26,26,96,.5,1.57); nicks(14,10,60,.5); blots(12,70,110,.2,2,6); });
  at('brass',()=>{ fill(176); for(let i=0;i<60;i++){ const x=r()*S,y=r()*S,q=5+r()*7; g.fillStyle=grey(110+r()*40); g.globalAlpha=.4; g.beginPath(); g.arc(x+1.5,y+2,q,0,7); g.fill(); g.fillStyle=grey(200+r()*50); g.beginPath(); g.arc(x-1,y-1,q*.7,0,7); g.fill(); } g.globalAlpha=1; nicks(24,16,60,.5); });
  at('rope',()=>{ fill(110); for(let y=-1;y<8;y++)for(let x=-1;x<4;x++){ g.save(); g.translate(x*32+16+(y%2)*16,y*16+8); g.rotate(-.5); g.fillStyle=grey(48); g.beginPath(); g.ellipse(0,1.6,20,8.5,0,0,7); g.fill(); g.fillStyle=grey(172); g.beginPath(); g.ellipse(0,0,18,6.6,0,0,7); g.fill(); g.strokeStyle=grey(226); g.lineWidth=1.4; g.beginPath(); g.moveTo(-13,-2); g.lineTo(12,-3); g.stroke(); g.restore(); } });
  at('skin',()=>{ fill(188); blots(60,140,230,.14,4,16); nicks(30,14,120,.3); });
  at('crystal',()=>{ fill(150); for(let i=0;i<16;i++){ g.globalAlpha=.5; g.fillStyle=grey(90+r()*165); g.beginPath(); const x=r()*S,y=r()*S; g.moveTo(x,y); for(let k=0;k<3;k++)g.lineTo(x+(r()-.5)*90,y+(r()-.5)*120); g.fill(); } g.globalAlpha=1; nicks(18,60,255,.8,1.4); });
  at('iron',()=>{ fill(120); blots(70,60,176,.22,3,18); blots(30,30,60,.25,2,7); nicks(30,16,210,.4); });
  at('plain',()=>{ fill(200); blots(40,170,235,.2,6,24); });
  at('flesh',()=>{ fill(170); blots(50,100,220,.2,4,14); g.globalAlpha=.6; for(let i=0;i<9;i++){ g.strokeStyle=grey(90); g.lineWidth=2; g.beginPath(); const x=r()*S; g.moveTo(x,0); g.bezierCurveTo(x+30*(r()-.5),40,x+40*(r()-.5),90,x+20*(r()-.5),S); g.stroke(); } g.globalAlpha=1; });
  const t=HK.atlas=new THREE.CanvasTexture(c); t.colorSpace=THREE.SRGBColorSpace; t.anisotropy=4; t.generateMipmaps=true; t.minFilter=THREE.LinearMipmapLinearFilter;
}
// What polished steel sees when it looks round it at night: a hard bright bank of cloud,
// a black skyline, a few warm windows, and dark cobbles below. Turning turns it.
{ const W=256,H=128, c=document.createElement('canvas'); c.width=W; c.height=H; const g=c.getContext('2d'); let s=5; const r=()=>{ s=(s*16807)%2147483647; return s/2147483647; };
  const q=g.createLinearGradient(0,0,0,H); q.addColorStop(0,'#4c5072'); q.addColorStop(.24,'#8d92ab'); q.addColorStop(.4,'#e4e6f0'); q.addColorStop(.47,'#74788f'); q.addColorStop(.52,'#101018'); q.addColorStop(.66,'#15151f'); q.addColorStop(.8,'#40424f'); q.addColorStop(1,'#17171f'); g.fillStyle=q; g.fillRect(0,0,W,H);
  for(let i=0;i<15;i++){ const x=r()*W,y=8+r()*42,w=18+r()*46,h=3+r()*7; g.fillStyle=['#ffffff','#e6e8f2','#22243a','#2a2d44','#b4b8c8'][i%5]; for(const d of [0,-W])g.fillRect(x+d,y,w,h); }
  for(let i=0;i<11;i++){ const x=(i+r())/11*W, h=6+r()*20; g.fillStyle='#0c0d1c'; g.fillRect(x,66-h,10+r()*14,h); }
  for(let i=0;i<9;i++){ g.fillStyle=i%3?'#ffb45e':'#ffe0a8'; g.fillRect(r()*W,58+r()*9,3+r()*5,4+r()*6); }
  for(let i=0;i<9;i++){ g.fillStyle='#5a5c70'; g.globalAlpha=.5; g.fillRect(r()*W,86+r()*30,14+r()*30,2+r()*3); } g.globalAlpha=1;
  const t=HK.round=new THREE.CanvasTexture(c); t.colorSpace=THREE.SRGBColorSpace; t.wrapS=THREE.RepeatWrapping; t.generateMipmaps=false; t.minFilter=THREE.LinearFilter; }
// Shared by everything in the hands.
const U=HK.u={uLens:LOOK.lens,uRound:{value:HK.round},uFloor:{value:new THREE.Color(.25,.26,.38)},uSky:{value:new THREE.Color(.8,.86,1.05)},uGlowP:{value:new THREE.Vector3(0,0,-1)},uGlowC:{value:new THREE.Color(0,0,0)},uTime:{value:0},uTint:{value:new THREE.Color(1,1,1)},uSpell:{value:new THREE.Color(.62,.48,1)}};
HK.LENS=46;
const BONES=HK.BONES=17;
// The lens: x and y grow so that the hands keep one angle of view whatever the eye has,
// and depth is pressed into the front of the range, ahead of anything a city can hold.
const LENS_GLSL=LOOK.lensGLSL;
HK.lens=LENS_GLSL;
HK.material=(bones,o={})=>{
  const m=new THREE.MeshLambertMaterial({map:HK.atlas,vertexColors:true,side:o.side||THREE.FrontSide,fog:false}), u=bones?{uB:{value:Array.from({length:BONES},()=>new THREE.Matrix4())}}:{};
  m.onBeforeCompile=s=>{ Object.assign(s.uniforms,U,u);
    let v=s.vertexShader, f=s.fragmentShader;
    v=v.replace('void main() {','uniform vec2 uLens; attribute vec2 feel; varying vec2 vFeel;\n'+(bones?'uniform mat4 uB['+BONES+']; attribute float bone;\n':'')+'void main() {\nvFeel=feel;');
    if(bones){ v=v.replace('#include <beginnormal_vertex>','#include <beginnormal_vertex>\nmat4 bm=uB[int(bone+.5)]; objectNormal=mat3(bm)*objectNormal;').replace('#include <begin_vertex>','#include <begin_vertex>\ntransformed=(bm*vec4(transformed,1.)).xyz;'); }
    if(!o.world)v=v.replace('#include <project_vertex>','#include <project_vertex>'+LENS_GLSL);
    f=f.replace('void main() {','uniform sampler2D uRound; uniform vec3 uFloor,uSky,uGlowP,uGlowC,uTint,uSpell; varying vec2 vFeel;\nvoid main() {');
    // feel.x is how much a surface is polished metal, feel.y how much it lights itself (2: in
    // the colour of the spell to hand).
    f=f.replace('#include <opaque_fragment>',`
      vec3 skin_=max(diffuseColor.rgb,vec3(.012)), n_=normalize(normal), eye_=normalize(vViewPosition);
      vec3 lit_=(reflectedLight.directDiffuse+reflectedLight.indirectDiffuse)/skin_;
      float far_=dot(lit_,vec3(.4,.4,.2)); lit_=lit_/(1.+far_*.35);
      lit_+=uFloor*(.62+.38*n_.y)+uFloor*.55*smoothstep(.45,1.,1.-dot(n_,eye_));
      vec3 gd=uGlowP+vViewPosition; float g2=dot(gd,gd); gd/=sqrt(g2)+1e-4;
      vec3 glow_=uGlowC*2.2/(1.+g2*55.); lit_+=glow_*(max(0.,dot(n_,gd))*.92+.08);
      vec3 rr=inverseTransformDirection(reflect(-eye_,n_),viewMatrix);
      vec3 seen=texture2D(uRound,vec2(atan(rr.x,-rr.z)*.15915+.5,clamp(rr.y*.5+.5,.01,.99))).rgb;
      float grey_=dot(skin_,vec3(.33));
      vec3 metal=skin_*(seen*seen*3.1+.07)*(uSky*.36+lit_*1.25);
      vec3 hh=normalize(gd+eye_); metal+=glow_*pow(max(0.,dot(n_,hh)),22.)*3.*(.4+grey_);
      outgoingLight=mix(skin_*lit_,metal,vFeel.x)*uTint*(vFeel.y>1.5?.12:1.)+skin_*min(vFeel.y,1.)*(vFeel.y>1.5?uSpell*(.35+1.1*pow(abs(dot(n_,normalize(vec3(-.4,.5,.75)))),2.))+vec3(.5)*pow(max(0.,dot(n_,normalize(vec3(-.5,.6,.62)))),14.):vec3(1.));
      #include <opaque_fragment>`);
    s.vertexShader=v; s.fragmentShader=f; };
  m.customProgramCacheKey=()=>'hands'+(bones?'b':'')+(o.world?'w':'')+(o.side||0);
  m.bones=bones?u.uB.value:null; return m; };
// ---- the bench. Shapes are lofts along z: rings of [z, x, y, half-width, half-height].
HK.bench=()=>{
  const P=[],N=[],T=[],K=[],F=[],B=[],I=[], v=new THREE.Vector3(), n=new THREE.Vector3(), nm=new THREE.Matrix3(), tint=new THREE.Color();
  const b={bone:0,m:null,shine:0,glow:0,P,I};
  const fold=x=>{ x=Math.abs(x)%2; return x>1?2-x:x; };
  const put=(x,y,z,nx,ny,nz,u,w,tile,col,shade)=>{ v.set(x,y,z); n.set(nx,ny,nz); if(b.m){ v.applyMatrix4(b.m); n.applyMatrix3(nm).normalize(); }
    P.push(v.x,v.y,v.z); N.push(n.x,n.y,n.z); const i=TILE[tile]??14; T.push((i%4+.03+.94*u)/4,1-((i>>2)+.03+.94*w)/4); K.push(col.r*shade,col.g*shade,col.b*shade); F.push(b.shine,b.glow); B.push(b.bone); return P.length/3-1; };
  const begin=o=>{ b.m=o.m||null; if(b.m)nm.getNormalMatrix(b.m); b.shine=o.shine??0; b.glow=o.glow??0; if(o.bone!==undefined)b.bone=o.bone; };
  // o: tile, c colour, shine, glow, sq squareness (2 round, 6 boxy), arc [a0,a1] of the
  // way round, rep repeats round, v0 v1 along, caps, lump(a,t), shade(a,t), bone, m
  b.loft=(rings,seg,o={})=>{ begin(o); const col=tint.set(o.c??0xffffff).clone(), [a0,a1]=o.arc||[0,Math.PI*2], sq=o.sq||2, rep=o.rep||1, tile=o.tile||'plain', flip=o.inside?-1:1, along=t=>(o.v0||0)+((o.v1??1)-(o.v0||0))*t;
    const grid=rings.map((q,j)=>{ const t=j/(rings.length-1), row=[]; for(let i=0;i<=seg;i++){ const a=a0+(a1-a0)*i/seg, c=Math.cos(a), s=Math.sin(a); let k=sq===2?1:1/Math.pow(Math.pow(Math.abs(c),sq)+Math.pow(Math.abs(s),sq),1/sq); if(o.lump)k*=o.lump(a,t); const p=[q[1]+c*q[3]*k,q[2]+s*q[4]*k,q[0]]; if(o.warp)o.warp(p,a,t); row.push(p); } return row; });
    const len=[0]; for(let j=1;j<rings.length;j++)len.push(len[j-1]+Math.hypot(rings[j][0]-rings[j-1][0],rings[j][3]-rings[j-1][3],rings[j][4]-rings[j-1][4],rings[j][1]-rings[j-1][1],rings[j][2]-rings[j-1][2])); const L=len[len.length-1]||1;
    const same=j=>j>0&&j<rings.length&&len[j]-len[j-1]<1e-6, whole=!o.arc;
    const ids=grid.map((row,j)=>row.map((p,i)=>{ const pi=whole?row[(i+seg-1)%seg]:row[Math.max(0,i-1)], qi=whole?row[(i+1)%seg]:row[Math.min(seg,i+1)];
      const lo=j>0&&!same(j)?grid[j-1][i]:p, hi=j<grid.length-1&&!same(j+1)?grid[j+1][i]:p, ax=qi[0]-pi[0],ay=qi[1]-pi[1],az=qi[2]-pi[2], bx=hi[0]-lo[0],by=hi[1]-lo[1],bz=hi[2]-lo[2];
      let x=ay*bz-az*by,y=az*bx-ax*bz,z=ax*by-ay*bx; let l=Math.hypot(x,y,z); if(l<1e-9){ x=0; y=0; z=j?1:-1; l=1; } x/=l*flip; y/=l*flip; z/=l*flip;
      const t=len[j]/L, sh=(o.shade?o.shade(i/seg,t,y):1); return put(p[0],p[1],p[2],x,y,z,o.turn?along(t):fold(i/seg*rep),o.turn?fold(i/seg*rep):along(t),tile,col,sh); }));
    for(let j=0;j<rings.length-1;j++){ if(same(j+1))continue; for(let i=0;i<seg;i++){ const a=ids[j][i],c=ids[j][i+1],d=ids[j+1][i+1],e=ids[j+1][i]; if(o.inside)I.push(a,d,c,a,e,d); else I.push(a,c,d,a,d,e); } }
    const cap=(j,s)=>{ const q=rings[j], mid=put(q[1],q[2],q[0]+(o.dome||0)*s,0,0,s,.5,.5,tile,col,(o.capShade??1)), row=grid[j].map(p=>put(p[0],p[1],p[2],0,0,s,.5+(p[0]-q[1])/(q[3]*2||1)*.9,.5+(p[1]-q[2])/(q[4]*2||1)*.9,tile,col,(o.capShade??1)*.92)); for(let i=0;i<seg;i++)s>0?I.push(mid,row[i],row[i+1]):I.push(mid,row[i+1],row[i]); };
    if(o.caps||o.cap0)cap(0,-1); if(o.caps||o.cap1)cap(rings.length-1,1); return b; };
  // a softened box: w h d about a middle, its top (far z) narrowed by o.top
  b.block=(w,h,d,x,y,z,o={})=>{ const t=o.top??1, e=Math.min(w,h,d)*(o.edge??.16), q=[[z-d/2,x,y,w/2-e,h/2-e],[z-d/2+e,x,y,w/2,h/2],[z+d/2-e,x,y,w/2*t,h/2*t],[z+d/2,x,y,w/2*t-e,h/2*t-e]]; return b.loft(q,o.seg||12,{sq:7,caps:true,rep:2,...o}); };
  b.ball=(r,x,y,z,o={})=>{ const k=o.n||5, q=[]; for(let i=0;i<=k;i++){ const a=i/k*Math.PI; q.push([z-Math.cos(a)*r*(o.long||1),x,y,Math.max(.0001,Math.sin(a)*r),Math.max(.0001,Math.sin(a)*r)]); } return b.loft(q,o.seg||8,o); };
  // a flat piece cut to an outline in x and y, sharpened round its edge: th thick, o.bevel
  // wide, o.keen(i) says how far each corner is ground back (0 leaves it blunt)
  b.plate=(pts,th,o={})=>{ begin(o); const col=tint.set(o.c??0xffffff).clone(), edge=new THREE.Color(o.edge??o.c??0xffffff), k=pts.length; let area=0; for(let i=0;i<k;i++){ const p=pts[i],q=pts[(i+1)%k]; area+=p[0]*q[1]-q[0]*p[1]; } if(area<0)pts=pts.slice().reverse();
    const x0=Math.min(...pts.map(p=>p[0])),x1=Math.max(...pts.map(p=>p[0])),y0=Math.min(...pts.map(p=>p[1])),y1=Math.max(...pts.map(p=>p[1])), uv=p=>[(p[0]-x0)/(x1-x0||1),(p[1]-y0)/(y1-y0||1)];
    const inn=pts.map((p,i)=>{ const a=pts[(i+k-1)%k],c=pts[(i+1)%k]; let nx=(p[1]-a[1])/Math.hypot(p[0]-a[0],p[1]-a[1])+(c[1]-p[1])/Math.hypot(c[0]-p[0],c[1]-p[1]), ny=-(p[0]-a[0])/Math.hypot(p[0]-a[0],p[1]-a[1])-(c[0]-p[0])/Math.hypot(c[0]-p[0],c[1]-p[1]); const l=Math.hypot(nx,ny)||1, w=(o.bevel??.01)*(o.keen?o.keen(p,i):1); return [p[0]-nx/l*w,p[1]-ny/l*w]; });
    const tris=THREE.ShapeUtils.triangulateShape(inn.map(p=>new THREE.Vector2(p[0],p[1])),[]), ed=o.thin??.0015, tile=o.tile||'blade', sh=o.shade||(()=>1), sw=o.edgeShine??b.shine, was=b.shine;
    for(const s of [1,-1]){ const at=inn.map(p=>{ const q=uv(p); return put(p[0],p[1],s*th/2,0,0,s,q[0],q[1],tile,col,sh(q[0],q[1])); }); for(const t of tris)s>0?I.push(at[t[0]],at[t[1]],at[t[2]]):I.push(at[t[0]],at[t[2]],at[t[1]]);
      b.shine=sw; for(let i=0;i<k;i++){ const j=(i+1)%k,p=pts[i],q=pts[j],a=inn[i],c=inn[j]; let nx=q[1]-p[1],ny=p[0]-q[0]; const l=Math.hypot(nx,ny)||1, h=th/2-ed, w=Math.max(.0008,Math.hypot(p[0]-a[0],p[1]-a[1])), m=Math.hypot(h,w); nx=nx/l*h/m; ny=ny/l*h/m; const nz=s*w/m, up=uv(p),uq=uv(q); const e=[put(p[0],p[1],s*ed,nx,ny,nz,up[0],up[1],tile,edge,1.1),put(q[0],q[1],s*ed,nx,ny,nz,uq[0],uq[1],tile,edge,1.1),put(c[0],c[1],s*th/2,nx,ny,nz,uq[0],uq[1],tile,edge,.92),put(a[0],a[1],s*th/2,nx,ny,nz,up[0],up[1],tile,edge,.92)]; s>0?I.push(e[0],e[1],e[2],e[0],e[2],e[3]):I.push(e[0],e[2],e[1],e[0],e[3],e[2]); } b.shine=was; }
    return b; };
  b.geo=()=>{ const g=new THREE.BufferGeometry(); for(const [k,a,s] of [['position',P,3],['normal',N,3],['uv',T,2],['color',K,3],['feel',F,2],['bone',B,1]])g.setAttribute(k,new THREE.Float32BufferAttribute(a,s)); g.setIndex(I); return g; };
  return b; };
// Where a thing goes on the bench: a place, a lean, and a size.
HK.set=(x,y,z,rx=0,ry=0,rz=0,sx=1,sy=sx,sz=sx)=>new THREE.Matrix4().compose(new THREE.Vector3(x,y,z),new THREE.Quaternion().setFromEuler(new THREE.Euler(rx,ry,rz)),new THREE.Vector3(sx,sy,sz));
