// The ground (r198): worn kerbs with a gutter of black water along every
// street, the foot of every wall gone to weeds, and what is left on the paving
// by carts, leaves, roots, fires and rain. It is all laid by where the streets,
// walls and doors are: wheels wear the avenues, moss keeps to the north side of
// things, weeds grow where nobody walks.
const S=LOOK.streets, {cloud,N4,N9,N22,N50,mix,hex,step,canvasOf,paint,texOf,mat}=S.paint, R=LOOK.report.streets, h=(x,z,k=0)=>LOOK.seed(x,z,k);
S.own.kerb=S.own.decal=S.own.weed=S.own.puddle=true;
// ---------- the kerb ----------
// Ten metres by a metre and a half: verge, kerbstones, their drop, the gutter.
{ const joints=[0]; while(joints[joints.length-1]<.93)joints.push(joints[joints.length-1]+.045+.05*h(joints.length,1,4)); joints.push(1);
  const t=texOf(paint(512,64,(u,v)=>{ const rag=(N50(u*2,v)-.5)*.14, a=cloud(u*2,v*.5), grit=(N50(u*3,v*1)-.5)*26; let p, al=255;
    if(v>.8+rag){ p=mix(hex(0x1d1a14),hex(0x3e4a26),step(.4,.6,a)); al=v>.93+rag?0:255; }
    else if(v>.46){ let i=0; while(joints[i+1]<u)i++; const q=Math.min(u-joints[i],joints[i+1]-u)*512, tone=h(i,2,5), top=Math.min((.8+rag-v),(v-.46))*64; p=mix(hex(0x4b4a55),hex(0x8d877c),tone*.7+a*.5); if(v>.7)p=mix(p,hex(0xb8b09c),.35); if(q<1.6||top<1.2)p=mix(p,hex(0x14141a),.85); else if(q<3)p=mix(p,hex(0x23232b),.4); p=mix(p,hex(0x46552b),step(.56,.66,N9(u*3,v))*.8); }
    else if(v>.36)p=mix(hex(0x101018),hex(0x2a2a33),a);
    else { const ed=v-.07-rag*.7; p=mix(hex(0x07090f),hex(0x141a26),step(.35,.7,a)); if(ed<0)al=0; else if(ed<.05)p=mix(hex(0x2a2a30),hex(0x4a4742),a); if(N22(u*2,v)>.8&&ed>.03)p=hex(h(u*90|0,v*20|0,2)<.5?0x6b3d1c:0x7a5a26); }
    return [p[0]+grit*(v>.46?1:.2),p[1]+grit*(v>.46?1:.2),p[2]+grit*(v>.46?1:.2),al]; }));
  t.wrapT=THREE.ClampToEdgeWrapping; S.kerbMat=mat(t,{alphaTest:.5,roughness:.8,emissive:0x182040,emissiveIntensity:.2,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2});
  // the water moves: bright flecks of sky slide along the gutter
  S.kerbMat.onBeforeCompile=s=>{ s.uniforms.uT=S.time; s.uniforms.uSky=S.sky; s.fragmentShader='uniform float uT; uniform vec3 uSky;\n'+s.fragmentShader.replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>
    { float g=smoothstep(.13,.17,vMapUv.y)*(1.-smoothstep(.31,.35,vMapUv.y)); vec2 q=vec2(vMapUv.x*90.,vMapUv.y*46.); q.x+=sin(q.y*1.7+uT*.6)*.8; float w=sin(q.x*.55-uT*1.9+sin(q.x*.21+uT*.7)*2.)*sin(q.y*1.3+q.x*.17+uT*.5); totalEmissiveRadiance+=uSky*g*(.16+1.5*smoothstep(.72,.8,w)); }`); }; }
{ const m={pos:[],nor:[],uv:[],idx:[]}, prof=[[.95,.015,.97],[.66,.2,.79],[.08,.212,.47],[.02,.14,.37],[-.46,.137,.06]], N=[[0,1,0],[.3,.95],[0,1],[-.7,.7],[0,1]]; let runs=0, metres=0;
  // a row of kerb at one place: across is (ax,az) pointing away from the road
  const row=(x,z,ax,az,u,s)=>{ const j=(h(x,z,1)-.5)*.16, y=(h(x,z,2)-.5)*.05, i=m.pos.length/3; prof.forEach((p,k)=>{ const o=p[0]+(k<4?j:0); m.pos.push(x+ax*o,p[1]+(k===1||k===2?y:0),z+az*o); m.nor.push(ax*(N[k][0]||0),N[k][1],az*(N[k][0]||0)); m.uv.push(u,p[2]); }); return i; };
  const join=(a,b,flip)=>{ for(let k=0;k<4;k++){ if(flip)m.idx.push(a+k,b+k+1,b+k,a+k,a+k+1,b+k+1); else m.idx.push(a+k,b+k,b+k+1,a+k,b+k+1,a+k+1); } };
  const flush=()=>{ if(m.idx.length){ S.lay('kerb',m); m.pos=[];m.nor=[];m.uv=[];m.idx=[]; } };
  const market=(x,z)=>Math.hypot(x,z-MARKET_Z)<31.4;
  const run=(pts,side)=>{ if(pts.length<2)return; let prev=-1,u=h(pts[0][0],pts[0][1],3); for(const p of pts){ const i=row(p[0],p[1],p[2],p[3],u); if(prev>=0)join(prev,i,side<0); prev=i; u+=p[4]/10; metres+=p[4]; } runs++; if(m.pos.length>9000)flush(); };
  ROAD_RECTS.forEach((r,i)=>{ if(Math.hypot(r.x1+r.ux*r.len/2,r.z1+r.uz*r.len/2)>384||r.len<4)return; const n=Math.max(2,Math.round(r.len/3.4)), st=r.len/n;
    for(const side of[-1,1]){ const ax=r.uz*side, az=-r.ux*side, off=r.w/2; let pts=[]; const at=t=>{ const x=r.x1+r.ux*t+ax*off, z=r.z1+r.uz*t+az*off; return [x,z,ax,az,st]; }, open=t=>{ const x=r.x1+r.ux*t+ax*(off+.35), z=r.z1+r.uz*t+az*(off+.35); return !market(x,z)&&!onOtherRoad(x,z,i,.12)&&!colliderBlocked(x,z,.02); };
      for(let k=0;k<=n;k++){ const t=k*st; if(open(t))pts.push(at(t)); else { // carry the kerb on to where the other street begins
          if(pts.length){ for(let q=st*.75;q>.4;q-=st*.25)if(open(t-st+q)){ const p=at(t-st+q); p[4]=q; pts.push(p); break; } } run(pts,side); pts=[]; } }
      run(pts,side); } });
  for(const [cx,cz,rad,out] of[[0,0,60,1],[0,0,53,-1],[0,MARKET_Z,31,1]]){ const n=Math.round(rad*2); let pts=[]; for(let k=0;k<=n;k++){ const a=k/n*Math.PI*2, ax=Math.cos(a)*out, az=Math.sin(a)*out, x=cx+Math.cos(a)*rad, z=cz+Math.sin(a)*rad, tx=x+ax*.4, tz=z+az*.4; const bad=onRoadRect(tx,tz)||colliderBlocked(tx,tz,.02)||(rad!==31&&Math.hypot(tx,tz-MARKET_Z)<31.4); if(!bad)pts.push([x,z,ax,az,Math.PI*2*rad/n]); if(bad||k===n){ run(pts,-out); pts=[]; } } }
  function onRoadRect(x,z){ return ROAD_RECTS.some(r=>{ if(x<r.minX||x>r.maxX||z<r.minZ||z>r.maxZ)return false; const t=Math.max(0,Math.min(r.len,(x-r.x1)*r.ux+(z-r.z1)*r.uz)); return Math.hypot(x-r.x1-r.ux*t,z-r.z1-r.uz*t)<r.w/2+.1; }); }
  flush(); R.kerb={runs,metres:Math.round(metres)}; }

// ---------- what lies on the ground ----------
// A sheet of eight by four, each a two-metre patch at thirty-two to the metre.
const SPOT={ruts:[0,0,2,1],gone:[2,0,1,1],patched:[3,0,1,1],moss:[4,0,1,1],leaves:[5,0,1,1],straw:[6,0,1,1],soot:[7,0,1,1],grate:[0,1,1,1],stain:[1,1,1,1],roots:[2,1,1,1],chalk:[3,1,1,1],hooves:[4,1,1,1],wax:[5,1,1,1],burst:[6,1,1,1],slabs:[7,1,1,1],grass:[0,2,1,1],earth:[1,2,1,1],grave:[2,2,1,1],plank:[3,2,1,1],bill0:[4,2,1,1],bill1:[5,2,1,1],bill2:[6,2,1,1],bill3:[7,2,1,1]};
S.spotUV=k=>{ const s=SPOT[k], e=.004; return [s[0]/8+e/2,1-(s[1]+s[3])/4+e,(s[0]+s[2])/8-e/2,1-s[1]/4-e]; };
{ const c=canvasOf(512,256), g=c.getContext('2d'), dab=(k,f)=>{ const s=SPOT[k], w=s[2]*64; g.putImageData(new ImageData(new Uint8ClampedArray((()=>{ const d=new Uint8ClampedArray(w*64*4); for(let y=0,i=0;y<64;y++)for(let x=0;x<w;x++,i+=4){ const p=f((x+.5)/w,1-(y+.5)/64); d[i]=p[0];d[i+1]=p[1];d[i+2]=p[2];d[i+3]=p[3]??255; } return d; })()),w,64),s[0]*64,s[1]*64); };
  const fade=(u,v,k=.3)=>{ const d=Math.max(Math.abs(u-.5),Math.abs(v-.5))*.5+Math.hypot(u-.5,v-.5)*.6+(N9(u,v)-.5)*k; return step(.5,.4,d); }, A=(p,a)=>[p[0],p[1],p[2],a*255], o=v=>v;
  const sett=(u,v,n)=>{ const row=Math.floor(v*n), x=u*n*.75+(row&1)*.5, i=Math.floor(x), e=Math.min(x-i,i+1-x,(v*n-row)*.9,(row+1-v*n)*.9); return [e,h(i,row,8)]; };
  dab('ruts',(u,v)=>{ const w=(N4(u,.5)-.5)*.08, d=Math.min(Math.abs(v-.24-w),Math.abs(v-.76-w)), k=step(.12,.05,d+(N22(u*2,v)-.5)*.06), lip=step(.17,.13,d)*step(.1,.13,d); return A(lip>.4?hex(0x6b6155):mix(hex(0x0b0b0e),hex(0x2c2620),cloud(u*2,v)),Math.max(k*.85,lip*.4)*step(0,.08,u)*step(1,.92,u)); });
  dab('gone',(u,v)=>{ const s=sett(u,v,7), hole=N9(u,v)*.6+(1-Math.hypot(u-.5,v-.5)*2)*.7, p=mix(hex(0x0d0b09),hex(0x3b3022),cloud(u*2,v*2)); if(hole<.38)return [0,0,0,0]; if(hole<.52)return s[0]<.1?[8,8,10,240]:A(mix(hex(0x55505a),hex(0x8a8376),s[1]),.95); return N22(u,v)>.74?hex(0x6e675c):p; });
  dab('patched',(u,v)=>{ const s=sett(u,v,4); if(Math.max(Math.abs(u-.5),Math.abs(v-.5))+(N9(u,v)-.5)*.12>.42)return [0,0,0,0]; return s[0]<.05?[14,14,18,255]:mix(mix(hex(0x5d5a52),hex(0x9a917d),s[1]),hex(0x2c2b30),step(.5,.75,cloud(u*2,v*2))*.7); });
  dab('moss',(u,v)=>{ const a=fade(u,v,.9); return A(mix(hex(0x1b2912),hex(0x6d8136),cloud(u*2,v*2)*1.4-.25),a*step(.36,.46,N22(u,v)+a*.2)); });
  const scatter=(k,n,len,wid,cols)=>{ const s=[]; for(let i=0;i<n;i++){ const a=h(i,11,k)*6.3, q=Math.pow(h(i,13,k),.6)*.44; s.push([.5+Math.cos(a)*q,.5+Math.sin(a)*q,h(i,17,k)*6.3,hex(cols[i%cols.length])]); } return (u,v)=>{ for(const p of s){ const dx=u-p[0],dy=v-p[1]; if(Math.abs(dx)>len||Math.abs(dy)>len)continue; const x=dx*Math.cos(p[2])+dy*Math.sin(p[2]), y=dy*Math.cos(p[2])-dx*Math.sin(p[2]); if(Math.abs(x)<len&&Math.abs(y)<wid*(1-Math.abs(x)/len*.7))return mix(p[3],[0,0,0,255],y<0?.32:0); } return [0,0,0,0]; }; };
  dab('leaves',scatter(1,60,.055,.028,[0x7a3d1a,0x9a6a24,0x5b2116,0x3f2c18,0x86702c])); dab('straw',scatter(2,90,.1,.009,[0xa88a42,0x7f6630,0xc4a85c]));
  dab('soot',(u,v)=>{ const a=fade(u,v,.6); return N50(u,v)>.88&&a>.5?hex(0x9a4a1c):A(mix(hex(0x060508),hex(0x23202a),cloud(u*2,v*2)),a*.92); });
  dab('grate',(u,v)=>{ const x=Math.abs(u-.5),y=Math.abs(v-.5); if(x>.4||y>.4)return [0,0,0,0]; if(x>.31||y>.31)return x>.385||y>.385?[12,12,16,255]:mix(hex(0x54525c),hex(0x8f8a80),cloud(u*3,v*3)); const b=(u*9)%1; return b<.42||Math.abs(y-.02)<.03?mix(hex(0x2a2e3a),hex(0x6d5a48),N22(u,v)):[90,28,6,255]; });
  dab('stain',(u,v)=>A(mix(hex(0x07090c),hex(0x26301c),cloud(u,v*2)),fade(u,v,.5)*.8));
  dab('roots',(u,v)=>{ let k=0; for(let i=0;i<6;i++){ const a=i*1.05+.3, x=(u-.5)*Math.cos(a)+(v-.5)*Math.sin(a), y=(v-.5)*Math.cos(a)-(u-.5)*Math.sin(a)+Math.sin(x*14+i)*.035; if(x>0&&x<.47)k=Math.max(k,1-Math.abs(y)/(.05*(1-x*1.7))); } return k>.05?mix(hex(0x171310),hex(0x6b5a44),k):Math.hypot(u-.5,v-.5)<.4&&N9(u,v)>.6?[10,9,8,190]:[0,0,0,0]; });
  dab('chalk',(u,v)=>{ const r=Math.hypot(u-.5,v-.5), a=Math.atan2(v-.5,u-.5), line=Math.abs(r-.43)<.012||Math.abs(r-.33)<.01||(r<.33&&Math.abs(Math.sin(a*3.5))*r<.014)||(r>.34&&r<.42&&Math.sin(a*23)*Math.sin(a*7)>.55); return line&&N22(u*2,v*2)>.36?[196,190,214,215]:[0,0,0,0]; });
  dab('hooves',(u,v)=>{ for(let i=0;i<9;i++){ const x=u-.12-.76*h(i,1,9),y=v-.12-.76*h(i,2,9),r=Math.hypot(x,y); if(r<.07&&r>.035&&y>-.03)return [16,13,10,235]; } return A(mix(hex(0x1b1712),hex(0x3d3326),cloud(u*2,v*2)),fade(u,v,.7)*.7); });
  dab('wax',(u,v)=>{ for(let i=0;i<14;i++){ const r=Math.hypot(u-.25-.5*h(i,1,12),v-.25-.5*h(i,2,12)); if(r<.05+.05*h(i,3,12))return mix(hex(0x8d7c5c),hex(0xe6d9b4),1-r*7); } return [0,0,0,0]; });
  dab('burst',(u,v)=>{ const r=Math.hypot(u-.5,v-.5), a=Math.atan2(v-.5,u-.5)+Math.sin(r*20)*.12; const w=Math.abs(Math.sin(a*4.5+Math.sin(a*2)))*r; return r<.48&&w<.03*(1.1-r*1.9)+.004?[6,4,16,255]:r<.2+.1*N9(u,v)?[14,10,28,220]:[0,0,0,0]; });
  dab('slabs',(u,v)=>{ const s=sett(u,v,3); if(s[1]>.62||Math.max(Math.abs(u-.5),Math.abs(v-.5))>.47)return [0,0,0,0]; return s[0]<.09?[0,0,0,0]:mix(mix(hex(0x3d3c44),hex(0x8a8474),cloud(u*2,v*2)),hex(0x3b4a26),step(.55,.7,N9(u,v))); });
  dab('grass',(u,v)=>{ const a=fade(u,v,1.1), b=N50(u*1.4,v*.35); return A(mix(hex(0x14170f),hex(0x6a6536),b*1.3-.2),a*step(.34,.5,N22(u,v)+a*.25)); });
  dab('earth',(u,v)=>A(mix(hex(0x100d0a),hex(0x43372a),cloud(u*2,v*2)),fade(u,v,.8)*.92)); dab('grave',(u,v)=>{ const k=1-Math.abs(u-.5)*2.6, a=Math.min(k*3,step(0,.06,v)*step(1,.94,v)*3); return A(mix(hex(0x18120d),hex(0x5a4731),cloud(u*2,v*2)*.8+k*.35),Math.max(0,Math.min(1,a+(N22(u,v)-.6)))); });
  dab('plank',(u,v)=>{ const x=(v*5)%1, i=Math.floor(v*5); if(u<.04+.07*h(i,4,3)||u>.96-.09*h(i,5,3))return [0,0,0,0]; return x<.1?[8,6,5,255]:mix(hex(0x2a1f15),hex(0x75614a),N22(u*.3+i*.3,v*2)*1.2-.1); });
  for(let k=0;k<4;k++)dab('bill'+k,(u,v)=>{ const torn=(N9(v+k*.3,u)-.5)*.16; if(u<.12+torn*.5||u>.88+torn||v<.06+torn*(k%2?2.2:.6)||v>.95)return [0,0,0,0]; let p=mix(hex(0x6e5d3f),hex(0xc9b685),cloud(u+k*.2,v)*1.3-.1); const ink=hex(k===2?0x6a1712:0x1d1712), X=(u-.5)*2, Y=(v-.55)*2;
    if(k===0&&v>.4){ const r=Math.hypot(X,Y-.25); if(r<.42&&!(Math.hypot(Math.abs(X)-.17,Y-.28)>.1&&r<.36&&!(Math.abs(X)<.03&&Y<.2&&Y>.05)))p=ink; } if(k===1&&v>.42){ const r=Math.hypot(X,Y-.25); if(r<.4&&Math.hypot(X-.18,Y-.33)>.36)p=ink; } if(k===2&&v>.42&&(Math.abs(X-Y+.25)<.09||Math.abs(X+Y-.25)<.09)&&Math.abs(X)<.42)p=ink; if(k===3&&v>.42){ if((Math.abs(X)<.05&&Y<.62)||(Math.abs(Y-.45)<.05&&Math.abs(X)<.34))p=ink; }
    if(v<.38&&v>.12&&(v*17)%1<.42&&u>.22&&u<.78-.2*h(Math.floor(v*17),k,6)&&N50(u*2,Math.floor(v*17)*.13)>.38)p=ink; if((v>.78&&v<.88)&&N22(u*2,k*.2)>.34&&u>.2&&u<.8)p=ink; return p; });
  { const im=g.createImageData(512,64), d=im.data; for(let y=0,i=0;y<64;y++)for(let x=0;x<512;x++,i+=4){ const u=x/512, v=1-(y+.5)/64, a=cloud(u*2,v*.3), edge=.62+(N22(u*2,.3)-.5)*.8; let p=mix(hex(0x0d0c0c),hex(0x37301f),a), on=v>1-edge*.9; const wet=N9(u*2,v*.3); if(wet>.55)p=mix(p,hex(0x5b6e2e),step(.55,.72,wet)); if(N50(u*4,v)>.83)p=hex(0x6d675f); d[i]=p[0];d[i+1]=p[1];d[i+2]=p[2]; d[i+3]=on?255*step(1-edge,1-edge*.55,v):0; } g.putImageData(im,0,192); }
  S.decalMat=mat(texOf(c,false),{transparent:true,depthWrite:false,roughness:.85,emissive:0x1a2140,emissiveIntensity:.12,polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-3}); }
// Laid flat: a patch of the sheet, w along ry's x and d along its z.
S.spots=0;
S.spot=(kind,x,z,w,d,ry=0,y)=>{ const uv=S.spotUV(kind), co=Math.cos(ry), si=Math.sin(ry), Y=y??(onRoad(x,z,-.1)?.139:.024), m={pos:[],nor:[],uv:[],idx:[0,1,2,0,2,3]}; for(const [a,b,u,v] of[[-1,1,uv[0],uv[1]],[1,1,uv[2],uv[1]],[1,-1,uv[2],uv[3]],[-1,-1,uv[0],uv[3]]]){ const lx=a*w/2,lz=b*d/2; m.pos.push(x+lx*co+lz*si,Y,z-lx*si+lz*co); m.nor.push(0,1,0); m.uv.push(u,v); } S.lay('decal',m); S.spots++; };
// Still water: an uneven disc that carries the sky (its shader is in 65).
S.puddles=0;
S.puddle=(x,z,r,sq=.6,ry=0,y,warm=0)=>{ const n=11, m={pos:[],nor:[],uv:[],idx:[]}, Y=y??(onRoad(x,z,-.1)?.145:.03), co=Math.cos(ry), si=Math.sin(ry); m.pos.push(x,Y,z); m.nor.push(0,1,0); m.uv.push(0,warm); for(let i=0;i<n;i++){ const a=-i/n*Math.PI*2, q=r*(.72+.5*h(x+i,z-i,6)), lx=Math.cos(a)*q, lz=Math.sin(a)*q*sq; m.pos.push(x+lx*co+lz*si,Y,z-lx*si+lz*co); m.nor.push(0,1,0); m.uv.push(1,warm); m.idx.push(0,1+i,1+(i+1)%n); } S.lay('puddle',m); S.puddles++; };

// ---------- the foot of the wall ----------
{ const c=canvasOf(512,256), g=c.getContext('2d'); let q=77; const rnd=()=>(q=(q*16807)%2147483647)/2147483647, px=(x,y,w,hh,col)=>{ g.fillStyle=col; g.fillRect(x|0,y|0,w,hh); };
  const blade=(x,foot,len,lean,cols,w=2)=>{ for(let i=0;i<len;i++){ const t=i/len; px(x+lean*t*t*len,foot-i,t>.7?1:w,1,cols[Math.min(cols.length-1,(t*cols.length)|0)]); } };
  const DRY=['#1a1a10','#3a3a1e','#6a6432','#a49a58'], GREEN=['#121a0e','#22341a','#3e5c28','#6d8a3c'], RUST=['#1c120c','#46301a','#7a4c24','#b07a38'];
  const leaf=(x,y,s,col,hi)=>{ px(x-s,y-s*.5,s*2,s,col); px(x-s*.5,y-s,s,s*2,col); px(x-s*.5,y-s,s,1,hi); };
  // two strips to run along walls: dry grass and nettles; moss, ivy and fallen stone
  for(let i=0;i<210;i++){ const x=rnd()*512; blade(x,63,8+rnd()*rnd()*46*(.45+N9(x/512,.2)),(rnd()-.5)*1.1,rnd()<.6?DRY:rnd()<.6?GREEN:RUST,rnd()<.35?3:2); }
  for(let i=0;i<46;i++){ const x=rnd()*512, y0=20+rnd()*22; blade(x,63,63-y0,(rnd()-.5)*.3,GREEN,2); for(let y=y0;y<60;y+=6)for(const s of[-1,1])leaf(x+s*4,y,2.5,rnd()<.5?'#2c421e':'#3f5a28','#6f8c3e'); }
  for(let x=0;x<512;x+=3){ const top=50-22*N9(x/512,.6)-10*N22(x/512,.1); for(let y=top;y<64;y+=2)if(rnd()<.9)px(x,y,3,2,rnd()<.2?'#586e2e':rnd()<.5?'#2b3a1a':'#18200f'); for(let k=0;k<3;k++)if(rnd()<.35)leaf(x,top-rnd()*18*N9(x/512,.8),2.5,rnd()<.5?'#26381c':'#3b5426','#66823a'); }
  g.save(); g.translate(0,64); g.drawImage(c,0,0,512,64,0,0,512,64); g.restore();
  g.clearRect(0,0,512,64); q=991; for(let i=0;i<230;i++){ const x=rnd()*512; blade(x,63,9+rnd()*rnd()*52*(.3+N9(x/512,.4)),(rnd()-.5)*1.2,rnd()<.72?DRY:rnd()<.5?RUST:GREEN,rnd()<.3?3:2); } for(let x=0;x<512;x+=2)px(x,60-3*rnd(),2,5,'#14140c');
  // eight single plants, 64 square
  const cell=i=>{ g.save(); g.beginPath(); g.rect(i*64,128,64,64); g.clip(); return i*64+32; };
  let X=cell(0); for(let i=0;i<34;i++)blade(X-14+rnd()*28,191,20+rnd()*40,(rnd()-.5)*.8,DRY); g.restore();
  X=cell(1); for(let i=0;i<22;i++)blade(X-12+rnd()*24,191,30+rnd()*32,(rnd()-.5)*.35,GREEN,3); for(let i=0;i<5;i++){ const x=X-12+i*6; px(x,134+rnd()*10,4,14,'#4a3320'); } g.restore();
  X=cell(2); for(let i=0;i<9;i++){ const a=(i-4)*.33; for(let t=0;t<1;t+=.025){ const x=X+Math.sin(a)*t*34,y=190-Math.sin(t*2.1)*46*Math.cos(a*.8); px(x,y,2,2,'#2c4018'); const l=9*(1-t)*Math.min(1,t*5); px(x-l,y+l*.3,l*2,1,t%.1<.05?'#4d6a2c':'#33491f'); } } g.restore();
  X=cell(3); for(let i=0;i<5;i++){ const x=X-16+i*8, y=140+rnd()*20; blade(x,191,191-y,(rnd()-.5)*.2,GREEN,2); px(x-3,y-4,8,7,'#3d2f3e'); px(x-2,y-7,6,4,'#8d5fa8'); for(let k=y+8;k<188;k+=8){ px(x-6,k,6,2,'#4a5a34'); px(x+2,k-3,6,2,'#4a5a34'); } } g.restore();
  X=cell(4); { const br=(x,y,a,l,w)=>{ if(l<4)return; const x2=x+Math.sin(a)*l,y2=y-Math.cos(a)*l; for(let t=0;t<=1;t+=1/l)px(x+(x2-x)*t,y+(y2-y)*t,w,w,w>2?'#2b221b':'#54463a'); br(x2,y2,a-.35-rnd()*.4,l*.72,Math.max(1,w-1)); br(x2,y2,a+.3+rnd()*.45,l*.7,Math.max(1,w-1)); }; br(X-1,190,0,16,4); } g.restore();
  X=cell(5); for(let i=0;i<120;i++){ const x=X-30+rnd()*60, y=128+rnd()*60*Math.pow(rnd(),.4)*(.4+.6*N4(x/64,.3)); leaf(x,y,3,rnd()<.5?'#22331a':'#314822',rnd()<.3?'#7d8f48':'#4f6c2e'); } g.restore();
  X=cell(6); for(let i=0;i<7;i++){ const x=X-15+i*5,y=150+rnd()*22; blade(x,191,191-y,(rnd()-.5)*.3,['#4c4636','#8a8062','#b9ac86'],2); px(x-3,y-2,8,2,'#d8cba0'); px(x-2,y-5,6,3,'#a86a3a'); } g.restore();
  X=cell(7); for(let i=0;i<6;i++){ const x=X-16+i*6,y=140+rnd()*20; blade(x,191,191-y,.25,GREEN,1); px(x+4,y,5,5,'#c9c4e6'); px(x+5,y+5,3,2,'#8f86cc'); } for(let i=0;i<14;i++)blade(X-14+rnd()*28,191,14+rnd()*14,(rnd()-.5)*1.4,GREEN,3); g.restore();
  // four mats of ivy for the wall, 128 by 64, thick above and thin below
  for(let m=0;m<4;m++){ g.save(); g.beginPath(); g.rect(m*128,192,128,64); g.clip(); for(let i=0;i<9;i++){ let x=m*128+10+rnd()*108; for(let y=255;y>194+rnd()*16;y--){ x+=(rnd()-.5)*2.2; px(x,y,1,1,'#2d241b'); } } for(let i=0;i<330;i++){ const u=rnd(), v=rnd(), x=m*128+u*128, y=192+v*64; if(N9(u+m*.31,v*.5+m*.2)*.9+.25-Math.abs(u-.5)*.75-Math.abs(v-.5)*.4<.32)continue; leaf(x,y,3,rnd()<.45?'#1d2d18':rnd()<.5?'#2d4422':'#3f3a1e',rnd()<.25?'#83924c':'#4a662d'); } g.restore(); }
  const t=texOf(c,false); t.generateMipmaps=true; S.weedMat=mat(t,{alphaTest:.4,side:THREE.DoubleSide,emissive:0x1b2a2c,emissiveIntensity:.3}); }
const CELLU=i=>[i/8+.002,.255,(i+1)/8-.002,.495];
// a crossed tuft
S.tuft=(x,z,kind,s,y=0)=>{ const [u0,v0,u1,v1]=CELLU(kind), a=h(x,z,9)*3.14, m={pos:[],nor:[],uv:[],idx:[]}, tall=s*(kind===1?1.35:1); for(let i=0;i<2;i++){ const c=Math.cos(a+i*1.5)*s*.5, d=Math.sin(a+i*1.5)*s*.5, o=m.pos.length/3, lx=(h(x,z,10+i)-.5)*.2*s; m.pos.push(x-c,y-.02,z-d,x+c,y-.02,z+d,x+c+lx,y+tall,z+d+lx,x-c+lx,y+tall,z-d+lx); for(let k=0;k<4;k++)m.nor.push(0,1,0); m.uv.push(u0,v0,u1,v0,u1,v1,u0,v1); m.idx.push(o,o+1,o+2,o,o+2,o+3); } S.lay('weed',m); };
{ const weed={pos:[],nor:[],uv:[],idx:[]}, foot={pos:[],nor:[],uv:[],idx:[]}; let sides=0, ivy=0;
  const quad=(m,P,n,uv)=>{ const o=m.pos.length/3; for(const p of P)m.pos.push(...p); for(let k=0;k<4;k++)m.nor.push(...n); m.uv.push(uv[0],uv[1],uv[2],uv[1],uv[2],uv[3],uv[0],uv[3]); m.idx.push(o,o+1,o+2,o,o+2,o+3); if(m.pos.length>7000){ S.lay(m===weed?'weed':'decal',m); m.pos=[];m.nor=[];m.uv=[];m.idx=[]; } };
  const walls=colliders.filter(c=>c.box&&!c.wall&&c.hw>1.6&&c.hd>1.6&&Math.hypot(c.x,c.z)<378&&Math.abs(c.x)<600).map(c=>({x:c.x,z:c.z,w:c.hw*2,d:c.hd*2,co:c.co,si:c.si})).concat(LANDMARK_LOTS.map(l=>({x:l.x,z:l.z,w:l.w,d:l.d,co:1,si:0})));
  for(const b of walls)for(let f=0;f<4;f++){ const along=f%2?b.d:b.w, out=(f%2?b.w:b.d)/2, nx=f===1?1:f===3?-1:0, nz=f===0?1:f===2?-1:0, tx=nz, tz=-nx; const P=(a,o,y)=>{ const lx=nx*(out+o)+tx*a, lz=nz*(out+o)+tz*a; return [b.x+lx*b.co+lz*b.si,y,b.z-lx*b.si+lz*b.co]; }, n=[nx*b.co+nz*b.si,.25,-nx*b.si+nz*b.co];
      const cuts=Math.max(1,Math.round(along/2.7)), len=along/cuts; let wild=.6;
      for(let i=0;i<cuts;i++){ const a0=-along/2+i*len, a1=a0+len, m=P((a0+a1)/2,.4,0), k=h(m[0],m[2],1); if(colliderBlocked(m[0],m[2],.08)||onRoad(m[0],m[2],.1))continue; const gap=S.doorGap(m[0],m[2]); if(gap<len/2+.75)continue; sides++;
        const lively=gap<6?.55:1, u=k*.7, uw=len/10, tall=(.5+.75*h(m[0],m[2],2))*lively, r=h(m[0],m[2],3)<.62?[.75,1]:[.5,.75]; quad(weed,[P(a0,.2,-.03),P(a1,.2,-.03),P(a1,.07,tall),P(a0,.07,tall)],n,[u,r[0]+.004,u+uw,r[1]-.004]);
        const wd=.7+.9*h(m[0],m[2],4); quad(foot,[P(a0,wd,.022),P(a1,wd,.022),P(a1,-.05,.022),P(a0,-.05,.022)],[0,1,0],[u*.9,.004,u*.9+len/12,.246]);
        if(gap>3.2&&h(m[0],m[2],5)<(f===0?.1:.2)){ const s=2.1+1.5*h(m[0],m[2],6), t=1.9+1.1*h(m[0],m[2],7), j=Math.floor(h(m[0],m[2],8)*4)/4, mid=(a0+a1)/2; quad(weed,[P(mid-s/2,.09,.05),P(mid+s/2,.09,.05),P(mid+s/2,.11,t),P(mid-s/2,.11,t)],n,[j+.002,.004,j+.248,.248]); ivy++; } } }
  for(const [k,m] of[['weed',weed],['decal',foot]])if(m.idx.length)S.lay(k,m);
  R.walls={sides,ivy}; }
// ---------- the open ground ----------
// Further from any street, longer grass; within reach of a door, none.
{ let tufts=0; for(let gx=-376;gx<=376;gx+=4.2)for(let gz=-376;gz<=376;gz+=4.2){ const rad=Math.hypot(gx,gz); if(rad>374||(Math.abs(gx)<52&&Math.abs(gz)<52))continue; const x=gx+(h(gx,gz,1)-.5)*4, z=gz+(h(gx,gz,2)-.5)*4, k=h(gx,gz,3); if(Math.hypot(x,z-MARKET_Z)<33||k>.72)continue; if(colliderBlocked(x,z,.4)||onRoad(x,z,.75))continue; const deep=!onRoad(x,z,3.2), gap=S.doorGap(x,z); if(gap<2)continue;
    const damp=cloud(x/180+.5,z/180+.5), kind=h(gx,gz,4); if(gap>3&&h(gx,gz,5)<.5)S.spot(kind<.55?'grass':kind<.8?'earth':damp>.5?'moss':'leaves',x,z,2.6+2*k,2.4+1.6*kind,k*6);
    const n=deep?2:k<.4?1:0; for(let i=0;i<n;i++){ const px=x+(h(x,z,20+i)-.5)*2.6, pz=z+(h(x,z,30+i)-.5)*2.6, q=h(px,pz,1); if(onRoad(px,pz,.5)||colliderBlocked(px,pz,.2))continue; const type=q<.4?0:q<.52?4:damp>.52?(q<.7?2:q<.82?1:q<.9?7:6):(q<.7?0:q<.86?3:4); S.tuft(px,pz,type,(type===4?1.1:.75)+.6*h(px,pz,2)*(deep?1.15:.7)); tufts++; } }
  R.tufts=tufts; }
// ---------- on the paving ----------
{ let grates=0; const seen=[];
  ROAD_RECTS.forEach((r,i)=>{ const mx=r.x1+r.ux*r.len/2, mz=r.z1+r.uz*r.len/2, rad=Math.hypot(mx,mz); if(rad>384||r.len<7)return; const ry=Math.atan2(-r.uz,r.ux), main=r.w>8, nx=r.uz, nz=-r.ux;
    for(let t=5;t<r.len-3;t+=6.5){ const s=(h(mx+t,mz,1)-.5), x=r.x1+r.ux*t+nx*s*(r.w-2.4), z=r.z1+r.uz*t+nz*s*(r.w-2.4), k=h(x,z,2), a=h(x,z,3); if(Math.hypot(x,z-MARKET_Z)<30&&k<.7)continue;
      // carts keep to two tracks down the middle of the ways from the gates
      if((main||r.w>7.5)&&k<.42)S.spot('ruts',r.x1+r.ux*t+nx*(a<.5?-1.5:1.5),r.z1+r.uz*t+nz*(a<.5?-1.5:1.5),6.4,2.3,ry);
      else if(k<.5)S.spot('gone',x,z,2+a,1.8+a,ry+(a<.5?0:Math.PI)); else if(k<.6)S.spot('patched',x,z,2.4,2+a*.8,ry); else if(k<.68)S.spot('leaves',r.x1+r.ux*t+nx*Math.sign(s)*(r.w/2-.8),r.z1+r.uz*t+nz*Math.sign(s)*(r.w/2-.8),2.6,1.6,ry); else if(k<.72)S.spot('straw',x,z,2.2,2,a*6); else if(k<.76)S.spot('hooves',x,z,2.2,2.2,a*6); else if(k<.79)S.spot('stain',x,z,3,2.4,a*6);
      // rain stands where the paving has sunk, mostly along the gutters
      if(h(x,z,4)<.34){ const e=h(x,z,5)<.62, q=Math.sign(s||1)*(r.w/2-1.2), px=e?r.x1+r.ux*t+nx*q:x, pz=e?r.z1+r.uz*t+nz*q:z; S.puddle(px,pz,.7+1.3*h(x,z,6),.42+.25*a,ry); } }
    // a drain where the gutters meet another street: a breath of the undercity
    for(const end of[0,1]){ const t=end?r.len-1.2:1.2, x=r.x1+r.ux*t+nx*(r.w/2-.95), z=r.z1+r.uz*t+nz*(r.w/2-.95); if(seen.some(s=>Math.hypot(s[0]-x,s[1]-z)<34)||colliderBlocked(x,z,.3))continue; seen.push([x,z]); S.spot('stain',x,z,2.6,2.2,ry); S.spot('grate',x,z,1.25,1.25,ry); S.glows.push([x,.2,z,1.5,0xff5a1c,.5,1]); if(grates%2===0)S.steams.push([x,.2,z,1.7,.3,0xb0a6b8]); grates++; } });
  R.grates=grates; }
