// Street level (r198): the bench, the paints and the rules for standing things
// in the street. What is built with them is in the 26 to 29 files, what moves
// in 65. Tables there name every piece and where it stands; this file only
// refuses a spot that has been taken, and says so in the report.
const S=LOOK.streets={ bins:{}, glows:[], flames:[], steams:[], sways:[], solids:0, refused:[], time:{value:0}, sky:{value:new THREE.Color(0x2a3a78)}, reach:{value:95} };
const R=LOOK.report.streets={};
const h=(x,z,k=0)=>LOOK.seed(x,z,k);

// ---------- paints ----------
// Value noise that wraps, for pictures that tile.
const lattice=(n,salt)=>{ const a=new Float32Array(n*n); let q=(salt*48271+11)%2147483647; for(let i=0;i<n*n;i++)a[i]=(q=(q*16807)%2147483647)/2147483647; return (u,v)=>{ u=((u%1)+1)%1*n; v=((v%1)+1)%1*n; const i=u|0,j=v|0,f=u-i,g=v-j,s=f*f*(3-2*f),t=g*g*(3-2*g),i1=(i+1)%n,j1=((j+1)%n)*n,j0=(j%n)*n; const p=a[j0+i%n],q1=a[j0+i1],r=a[j1+i%n],w=a[j1+i1]; return p+(q1-p)*s+(r-p)*t+(p-q1-r+w)*s*t; }; };
const N4=lattice(4,3),N9=lattice(9,7),N22=lattice(22,13),N50=lattice(50,29);
const cloud=(u,v)=>N4(u,v)*.42+N9(u,v)*.3+N22(u,v)*.18+N50(u,v)*.1;
const mix=(a,b,t)=>{ t=t<0?0:t>1?1:t; return [a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t,(a[3]??255)+((b[3]??255)-(a[3]??255))*t]; };
const hex=c=>[c>>16&255,c>>8&255,c&255,255];
const step=(a,b,x)=>{ x=(x-a)/(b-a); x=x<0?0:x>1?1:x; return x*x*(3-2*x); };
const canvasOf=(w,hh)=>{ const c=document.createElement('canvas'); c.width=w; c.height=hh; return c; };
// A picture from a function of (u across, v up), 0 to 1.
const paint=(w,hh,fn,into)=>{ const c=into||canvasOf(w,hh), g=c.getContext('2d'), im=g.createImageData(w,hh), d=im.data; for(let y=0,i=0;y<hh;y++)for(let x=0;x<w;x++,i+=4){ const p=fn((x+.5)/w,1-(y+.5)/hh,x,y); d[i]=p[0]; d[i+1]=p[1]; d[i+2]=p[2]; d[i+3]=p[3]??255; } g.putImageData(im,0,0); return c; };
const texOf=(c,wrap=true)=>{ const t=new THREE.CanvasTexture(c); t.colorSpace=THREE.SRGBColorSpace; if(wrap)t.wrapS=t.wrapT=THREE.RepeatWrapping; t.magFilter=THREE.NearestFilter; t.minFilter=THREE.LinearMipmapLinearFilter; t.anisotropy=4; return t; };
const mat=(t,o={})=>new THREE.MeshStandardMaterial({map:t,roughness:.95,metalness:0,...o});
S.paint={cloud,N4,N9,N22,N50,mix,hex,step,canvasOf,paint,texOf,mat};
// Old carved stone, for things with a shape of their own: no courses in it, soot
// run down from above, lichen, and moss where the damp stays.
{ const dark=hex(0x2b2c36),mid=hex(0x74727a),pale=hex(0xb4ad9c),moss=hex(0x3d4d2a),rust=hex(0x5b4130);
  const t=texOf(paint(128,128,(u,v)=>{ const a=cloud(u,v), b=cloud(u*1+.37,v*.5+.2), run=N22(u*1,v*.12); let p=mix(mid,pale,step(.42,.66,a)); p=mix(p,dark,step(.56,.36,a)*.75); p=mix(p,dark,step(.62,.86,run)*.55); p=mix(p,moss,step(.58,.68,b)*.8); p=mix(p,rust,step(.7,.8,N9(u+.5,v))*.35); const g=(N50(u*2,v*2)-.5)*34; return [p[0]+g,p[1]+g,p[2]+g]; }));
  MATS.carved=mat(t,{emissive:0x1b2036,emissiveIntensity:.32}); }
{ const t=texOf(paint(64,128,(u,v)=>{ const ridge=Math.abs(Math.sin((u*7+N9(u,v)*1.6)*Math.PI)); const p=mix(hex(0x17130f),hex(0x54483c),ridge*(.45+.7*cloud(u,v))); return mix(p,hex(0x4f6136),step(.62,.75,cloud(u+.3,v*.7))*.7); }));
  MATS.bark=MATS.bark||mat(t,{emissive:0x161a2a,emissiveIntensity:.3}); }
{ const t=texOf(paint(64,64,(u,v)=>{ const a=cloud(u,v); let p=mix(hex(0x14161e),hex(0x4a4f5c),step(.36,.72,a)); p=mix(p,hex(0x6b3a1f),step(.55,.7,cloud(v+.3,u))*.75); return N50(u,v)>.86?mix(p,hex(0x8b93a6),.5):p; }));
  MATS.iron=MATS.iron||mat(t,{roughness:.55,metalness:.35,emissive:0x141a30,emissiveIntensity:.35}); }
{ const t=texOf(paint(64,64,(u,v)=>{ const a=cloud(u,v); return mix(mix(hex(0x4c4030),hex(0xcdbf9b),step(.3,.6,a)),hex(0x32281f),step(.7,.9,N22(u,v))*.7); }));
  MATS.bone=MATS.bone||mat(t,{emissive:0x26231c,emissiveIntensity:.3}); }
{ const t=texOf(paint(64,64,(u,v)=>{ const a=cloud(u,v); return mix(hex(0x3a2508),hex(0xc79a3c),step(.34,.7,a)); })); MATS.brass=MATS.brass||mat(t,{roughness:.45,metalness:.45,emissive:0x2a1c08,emissiveIntensity:.5}); }
// Crystal: dark at the root, lit from inside toward the point, with bright edges.
{ const t=texOf(paint(32,64,(u,v)=>{ const e=Math.abs(((u*3)%1)-.5)*2, k=.25+.6*v+.25*(N9(u,v)-.5); const p=mix([40,40,60],[230,235,255],k); return e>.86?mix(p,[255,255,255],.6):p; }));
  S.crystal=(c,e=.55)=>new THREE.MeshStandardMaterial({map:t,emissiveMap:t,color:c,emissive:c,emissiveIntensity:e,roughness:.25,metalness:.05});
  MATS.crystalViolet=S.crystal(0x8b4dff,.62); MATS.crystalCyan=S.crystal(0x2fb6e6,.55); }
// Toadstools: caps on the left half (spotted, darker to the rim), stems and
// gills on the right, and the gills give a little light of their own.
{ const spots=[]; for(let i=0;i<15;i++)spots.push([h(i,3,1),.12+.8*h(i,5,2),.028+.05*h(i,7,3)]);
  const cap=(u,v)=>{ let p=mix(hex(0x3c0f12),hex(0xa8341d),v*.8+.45*(cloud(u,v)-.5)); for(const s of spots){ let dx=Math.abs(u-s[0]); dx=Math.min(dx,1-dx); const d=Math.hypot(dx*(1.25-v)*1.8,(v-s[1])*.8); if(d<s[2])p=d>s[2]*.72?hex(0x5c4a38):mix(hex(0xb9a37e),hex(0xe4d6b0),N22(u,v)); } return p; };
  const stem=(u,v)=>{ if(v<.5){ const k=Math.abs(Math.sin(u*Math.PI*6+N9(u,v)*2)); return mix(hex(0x4d4434),hex(0xb5a582),.35+.45*k*cloud(u,v)+v*.5); } const g=Math.abs(((u*22)%1)-.5)*2; return mix(hex(0x274f49),hex(0x9fe0c0),g*(1.25-v)); };
  const c=paint(256,128,(u,v)=>u<.5?cap(u*2,v):stem(u*2-1,v)), e=paint(128,64,(u,v)=>u<.5?[6,3,4]:v>.5?stem(u*2-1,v).map((q,i)=>i<3?q*.75:255):[8,8,7]);
  const et=texOf(e,false); MATS.toadstool=new THREE.MeshStandardMaterial({map:texOf(c,false),emissive:0xffffff,emissiveMap:et,emissiveIntensity:.75,roughness:.8}); }

// ---------- the bench ----------
// kitAt's boxes and turned shapes, and with them limbs that bend, flat cards,
// lumps of rock, faces, crystals and people cut in stone. `solid`, `glow`,
// `flame` and `steam` are given in the piece's own coordinates.
const TAU=Math.PI*2, cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]], less=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]], unit=v=>{ const l=Math.hypot(...v)||1; return [v[0]/l,v[1]/l,v[2]/l]; };
S.bench=(x,y,z,ry=0)=>{
  const b=kitAt(x,y,z,ry), co=Math.cos(ry), si=Math.sin(ry), seed=k=>h(x+k*.37,z-k*.61,k), kitFlame=b.flame, kitDone=b.done;
  const W=(p)=>[x+p[0]*co+p[2]*si,y+p[1],z-p[0]*si+p[2]*co], D=n=>[n[0]*co+n[2]*si,n[1],-n[0]*si+n[2]*co];
  const part=k=>b.parts[k]||(b.parts[k]={pos:[],nor:[],uv:[],idx:[]});
  const put=(m,p,n,u,v)=>{ const w=W(p),d=D(n); m.pos.push(w[0],w[1],w[2]); m.nor.push(d[0],d[1],d[2]); m.uv.push(u,v); return m.pos.length/3-1; };
  b.seed=seed; b.at=W;
  // a bent limb through [x,y,z,radius] points, round and smooth
  b.limb=(k,pts,seg=6,o={})=>{ const m=part(k), tile=o.tile||1.6; let up=null, len=0, prev=null;
    pts.forEach((p,i)=>{ const a=pts[Math.max(0,i-1)], c=pts[Math.min(pts.length-1,i+1)], t=unit(less(c,a)); if(!up)up=Math.abs(t[1])>.9?[1,0,0]:[0,1,0]; const s=unit(cross(t,up)); up=unit(cross(s,t)); if(i)len+=Math.hypot(...less(p,pts[i-1]));
      const row=[]; for(let j=0;j<=seg;j++){ const q=j/seg*Math.PI*2, c1=Math.cos(q), s1=Math.sin(q), n=[s[0]*c1+up[0]*s1,s[1]*c1+up[1]*s1,s[2]*c1+up[2]*s1]; row.push(put(m,[p[0]+n[0]*p[3],p[1]+n[1]*p[3],p[2]+n[2]*p[3]],n,j/seg*(o.rep||1),len/tile)); }
      if(prev)for(let j=0;j<seg;j++)m.idx.push(prev[j],row[j+1],prev[j+1],prev[j],row[j],row[j+1]); prev=row; });
    return b; };
  // a flat piece: four corners, and the part of the picture it wears [u0,v0,u1,v1]
  b.card=(k,q,uv=[0,0,1,1],n)=>{ const m=part(k), nn=n||unit(cross(less(q[1],q[0]),less(q[3],q[0]))), [u0,v0,u1,v1]=uv; const i=[put(m,q[0],nn,u0,v0),put(m,q[1],nn,u1,v0),put(m,q[2],nn,u1,v1),put(m,q[3],nn,u0,v1)]; m.idx.push(i[0],i[1],i[2],i[0],i[2],i[3]); return b; };
  // a grid of points, smooth over the whole of it: hulls, faces, shells
  b.skin=(k,nu,nv,fn,o={})=>{ const m=part(k), g=[], P=[]; for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++)P.push(fn(i/nu,j/nv)); const at=(i,j)=>P[j*(nu+1)+i], wrapU=o.wrap;
    for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++){ const l=wrapU&&i===0?at(nu-1,j):at(Math.max(0,i-1),j), r=wrapU&&i===nu?at(1,j):at(Math.min(nu,i+1),j), d=at(i,Math.max(0,j-1)), u=at(i,Math.min(nv,j+1)); let n=cross(less(r,l),less(u,d)); if(Math.hypot(...n)<1e-6)n=[0,j?1:-1,0]; if(o.flip)n=n.map(q=>-q); g.push(put(m,at(i,j),unit(n),i/nu*(o.ru||1),j/nv*(o.rv||1))); }
    for(let j=0;j<nv;j++)for(let i=0;i<nu;i++){ const a=g[j*(nu+1)+i], c=g[j*(nu+1)+i+1], e=g[(j+1)*(nu+1)+i+1], f=g[(j+1)*(nu+1)+i]; if(o.flip)m.idx.push(a,e,c,a,f,e); else m.idx.push(a,c,e,a,e,f); } return b; };
  b.rock=(k,r,hh,lx,ly,lz,i=0)=>{ const p=seed(i)*6; return b.turned(k,[[r*.94,0],[r,hh*.3],[r*.78,hh*.72],[r*.36,hh*.97],[0,hh]],7,lx,ly,lz,{phase:p,sq:[1,.75+.4*seed(i+1)],lump:(a,y)=>1+.13*Math.sin(a*3+p)+.09*Math.sin(a*5-p+y*4)}); };
  b.crystal=(k,r,len,lx,ly,lz,lean,turn)=>{ const t=[Math.sin(turn)*Math.sin(lean),Math.cos(lean),Math.cos(turn)*Math.sin(lean)], L=v=>[t[0]*v,t[2]*v]; return b.turned(k,[[r*.8,0],[r,len*.34*Math.cos(lean),...L(len*.34)],[r*.86,len*.72*Math.cos(lean),...L(len*.72)],[0,len*Math.cos(lean),...L(len)]],5,lx,ly,lz,{facet:true,phase:turn,uv:(u,y)=>[u,Math.max(0,y/len)]}); };
  // somebody cut in stone: a robe that falls in folds, a hood, two arms. `bow`
  // bends the head and back forward; the hands go where they are told.
  b.figure=(k,lx,ly,lz,s,o={})=>{ const bow=o.bow||0, w=o.wide||1, p=seed(3)*6, fold=(a,y)=>1+(.15*Math.sin(a*5+p)+.07*Math.sin(a*3-p))*Math.max(0,1-y/(1.3*s)), f=v=>v*s, z1=f(.05+.2*bow), z2=f(.08+.42*bow), yh=f(1.62-.24*bow);
    b.turned(k,[[f(.46*w),0],[f(.41*w),f(.12)],[f(.3*w),f(.55)],[f(.25*w),f(.95),0,z1*.35],[f(.29*w),f(1.2),0,z1*.7],[f(.27*w),f(1.36),0,z1],[f(.13),f(1.47),0,z1*1.1],[f(.08),f(1.52),0,z1*1.2]],14,lx,ly,lz,{sq:[1,.78],lump:fold});
    if(o.head!==0){ const hy=ly+yh, hz=lz+z2; b.turned(k,[[0,f(-.17),0,f(.05)],[f(.1),f(-.12),0,f(.04)],[f(.135),f(-.01),0,f(.02)],[f(.125),f(.09)],[f(.06),f(.17),0,f(-.03)],[0,f(.19),0,f(-.04)]],8,lx,hy,hz,{r:[bow*.9,0,0],sq:[.92,1.05]});
      if(o.hood!==0)b.turned(k,[[f(.25),f(-.24),0,f(-.03)],[f(.2),f(-.12),0,f(-.05)],[f(.185),f(.04),0,f(-.05)],[f(.15),f(.16),0,f(-.07)],[f(.05),f(.27),0,f(-.13)],[0,f(.29),0,f(-.17)]],9,lx,hy,hz,{r:[bow*.9,0,0],arc:[.62,Math.PI*2-.62]}); }
    for(const side of[-1,1]){ const q=o[side<0?'left':'right']; if(!q)continue; const sh=[lx+side*f(.25*w),ly+f(1.32),lz+z1], hand=[lx+f(q[0]),ly+f(q[1]),lz+f(q[2])], el=[(sh[0]+hand[0])/2+side*f(.13),(sh[1]+hand[1])/2-f(.12),(sh[2]+hand[2])/2-f(.03)];
      b.limb(k,[[...sh,f(.1)],[...el,f(.095)],[hand[0]*.75+el[0]*.25,hand[1]*.75+el[1]*.25,hand[2]*.75+el[2]*.25,f(.12)],[hand[0]*.92+el[0]*.08,hand[1]*.92+el[1]*.08,hand[2]*.92+el[2]*.08,f(.045)],[...hand,f(.055)],[hand[0]+(hand[0]-el[0])*.18,hand[1]+(hand[1]-el[1])*.18,hand[2]+(hand[2]-el[2])*.18,f(.02)]],6); }
    return b; };
  // a great face: an egg, and laid on it brows, a nose, shut lids, a mouth that
  // `sad` pulls down, and a beard if it was a king's. `r` turns it.
  b.face=(k,rad,lx,ly,lz,o={})=>{ const [rx,qy,rz]=o.r||[0,0,0], sad=o.sad??.6, q=o.fine?1:0; const rot=p=>{ let [a,c,d]=p; let s=Math.sin(rz),t=Math.cos(rz); [a,c]=[a*t-c*s,a*s+c*t]; s=Math.sin(rx);t=Math.cos(rx); [c,d]=[c*t-d*s,c*s+d*t]; s=Math.sin(qy);t=Math.cos(qy); [a,d]=[a*t+d*s,-a*s+d*t]; return [a*rad+lx,c*rad+ly,d*rad+lz]; };
    const on=(x,y,r,out=0)=>{ const z=Math.sqrt(Math.max(0,1-(x/.8)**2-(y/1.1)**2))*.86; return [...rot([x,y,z+out]),r*rad]; }, line=(key,L,seg=5)=>b.limb(key,L.map(p=>on(...p)),seg);
    b.skin(k,q?16:10,q?10:6,(u,v)=>{ const a=(u-.5)*TAU, h=(v-.5)*Math.PI, c=Math.cos(h); return rot([Math.sin(a)*c*.8,Math.sin(h)*1.1,Math.cos(a)*c*(Math.cos(a)<0?.95:.86)]); },{ru:2,rv:2,wrap:true});
    for(const s of[-1,1]){ line(k,[[s*.07,.3+sad*.12,.09,.02],[s*.28,.42+sad*.05,.13,.02],[s*.5,.36-sad*.08,.12,0],[s*.66,.2-sad*.1,.05,0]]); line(k,[[s*.13,.15,.06,-.03],[s*.31,.19,.17,-.05],[s*.5,.12-sad*.05,.07,-.04]],6); line('dark',[[s*.13,.1,.025,.03],[s*.31,.045,.035,.1],[s*.51,.05-sad*.05,.02,.03]],4); line(k,[[s*.62,.02,.05,0],[s*.45,-.14,.13,-.02],[s*.36,-.34,.05,-.02]],5); }
    line(k,[[0,.36,.07,.02],[0,.18,.1,.06],[0,-.04,.14,.12],[0,-.13,.17,.12],[0,-.19,.05,.04]],6); const m=x=>-.4-sad*.55*x*x; line(k,[[-.3,m(.36),.03,0],[-.12,m(.1),.085,.03],[0,m(.05)-.0,.075,.04],[.12,m(.1),.085,.03],[.3,m(.36),.03,0]]); line('dark',[[-.32,m(.4)-.05,.02,.02],[0,m(0)-.07,.045,.05],[.32,m(.4)-.05,.02,.02]],4); line(k,[[-.24,m(.3)-.11,.03,0],[0,m(0)-.15,.09,.03],[.24,m(.3)-.11,.03,0]]);
    if(o.beard){ for(let i=-4;i<=4;i++){ const x=i*.15, w=seed(i+40)*.12-.06; line(k,[[x,-.52-Math.abs(i)*-.05,.1,.02],[x*1.15+w,-.75,.13,.12],[x*1.1-w,-1,.1,.3],[x*.95+w,-1.12,.02,.42]],5); } for(const s of[-1,1])line(k,[[0,-.25,.08,.06],[s*.2,-.32,.1,.07],[s*.42,-.5,.08,.05],[s*.5,-.72,.02,.08]]); } else line(k,[[-.12,-.76,.05,-.02],[0,-.78,.16,-.04],[.12,-.76,.05,-.02]]);
    return b; };
  // a skull small enough to be one of many
  b.skull=(lx,ly,lz,s,turn=0)=>{ const c=Math.cos(turn), q=Math.sin(turn), P=(a,d)=>[lx+a*c+d*q,lz-a*q+d*c]; b.turned('bone',[[0,0],[s*.55,s*.12],[s*.62,s*.55],[s*.8,s*.95],[s*.66,s*1.42],[0,s*1.6]],7,lx,ly,lz,{sq:[.9,1.05],r:[0,turn,0]}); for(const e of[-1,1]){ const p=P(e*s*.3,s*.68); b.box('dark',s*.32,s*.34,s*.22,p[0],ly+s*.84,p[1],{r:[0,turn,0]}); } const n=P(0,s*.72); b.box('dark',s*.13,s*.2,s*.12,n[0],ly+s*.5,n[1],{r:[0,turn,0]}); return b; };
  // a ring lying flat, or stood on its edge
  b.ring=(k,rad,r,lx,ly,lz,o={})=>{ const n=o.n||12, a0=o.from||0, a1=o.to??Math.PI*2, tilt=o.tilt||[0,0], pts=[]; for(let i=0;i<=n;i++){ const a=a0+(a1-a0)*i/n; let p=o.up?[Math.cos(a)*rad,Math.sin(a)*rad,0]:[Math.cos(a)*rad,0,Math.sin(a)*rad]; if(tilt[0]){ const s=Math.sin(tilt[0]),c=Math.cos(tilt[0]); p=[p[0],p[1]*c-p[2]*s,p[1]*s+p[2]*c]; } if(tilt[1]){ const s=Math.sin(tilt[1]),c=Math.cos(tilt[1]); p=[p[0]*c+p[2]*s,p[1],-p[0]*s+p[2]*c]; } pts.push([p[0]+lx,p[1]+ly,p[2]+lz,r]); } return b.limb(k,pts,o.seg||5); };
  // a chain hanging from a to c, sagging by `sag`: a dark cord thick enough to see
  b.chain=(a,c,sag,r=.035,k='iron',n=7)=>{ const pts=[]; for(let i=0;i<=n;i++){ const t=i/n; pts.push([a[0]+(c[0]-a[0])*t,a[1]+(c[1]-a[1])*t-sag*4*t*(1-t),a[2]+(c[2]-a[2])*t,r*(i%2?1.25:.8)]); } return b.limb(k,pts,4); };
  // a cage to hang: six bars that belly out, three hoops, a hook. Its top at ly
  b.cage=(lx,ly,lz,s=1)=>{ for(let i=0;i<7;i++){ const a=i/7*Math.PI*2, c=Math.cos(a), q=Math.sin(a), P=(r,y)=>[lx+c*r*s,ly+y*s,lz+q*r*s,.028*s]; b.limb('iron',[P(.05,0),P(.3,-.2),P(.42,-.7),P(.4,-1.3),P(.26,-1.75)],4); } for(const [r,y] of[[.31,-.2],[.43,-.85],[.27,-1.74]])b.ring('iron',r*s,.035*s,lx,ly+y*s,lz,{n:9,seg:4}); b.turned('iron',[[.27*s,0],[0,.02]],7,lx,ly-1.76*s,lz); return b; };
  // an old candle, run down over its own foot
  b.candle=(lx,ly,lz,s=1,lit=true)=>{ const r=.045*s, q=s*(.16+.2*h(lx*9+x,lz*9+z,5)); b.turned('bone',[[r*2,0],[r*1.05,.05*s],[r*.95,q],[0,q-.01]],4,lx,ly,lz); if(lit)b.flame(lx,ly+q,lz,.16*s); return b; };
  b.flame=(lx,ly,lz,s=.2,c=0)=>{ const w=W([lx,ly,lz]); S.flames.push([w[0],w[1],w[2],s,c]); return b; };
  b.realFlame=kitFlame;
  b.glow=(lx,ly,lz,size,color=0xffa040,k=.5,flat=0)=>{ const w=W([lx,ly,lz]); S.glows.push([w[0],w[1],w[2],size,color,k,flat]); return b; };
  b.steam=(lx,ly,lz,size=1.4,k=.3,color=0x9fb0d8)=>{ const w=W([lx,ly,lz]); S.steams.push([w[0],w[1],w[2],size,k,color]); return b; };
  b.solid=(lx,lz,r)=>{ const w=W([lx,0,lz]); addCollider(w[0],w[2],r).street=true; S.solids++; return b; };
  b.block=(lx,lz,w,d)=>{ const p=W([lx,0,lz]); addBoxCollider(p[0],p[2],w,d,ry).street=true; S.solids++; return b; };
  // a lantern seen from the ground: a painted pane each side under a bent cap
  b.small=(lx,ly,lz,s)=>b.box('fire',s*.8,s*1.15,s*.8,lx,ly+s*.62,lz,{pane:true,skip:[2,3],top:[1.12,1.12]}).turned('dark',[[0,-.02],[s*.62,0],[s*.6,s*.1]],4,lx,ly,lz,{phase:Math.PI/4,facet:true}).turned('dark',[[s*.86,0],[s*.4,s*.32],[s*.12,s*.62],[0,s*.72]],4,lx,ly+s*1.18,lz,{phase:Math.PI/4,facet:true});
  // an old lantern on a hook: iron and a warm pane, its light with it
  b.lamp=(lx,ly,lz,s=.3,color=0xffa040)=>{ b.small(lx,ly-s*1.6,lz,s); return b.glow(lx,ly-s*.9,lz,s*7,color,.42); };
  b.done=()=>{ for(const k in b.parts)if(S.own[k]){ const m=b.parts[k]; if(m.idx.length)S.lay(k,m); m.idx=[]; } kitDone(); };
  return b;
};
// Some paints are laid by us, not in the city's batches: they lie flat, or are
// clear in places, and must cast no shadow.
S.own={};
S.lay=(k,m)=>{ const g=new THREE.BufferGeometry(); g.setAttribute('position',new THREE.Float32BufferAttribute(m.pos,3)); g.setAttribute('normal',new THREE.Float32BufferAttribute(m.nor,3)); g.setAttribute('uv',new THREE.Float32BufferAttribute(m.uv,2)); g.setIndex(m.idx); (S.bins[k]||(S.bins[k]=[])).push(g); };

// ---------- may it stand here? ----------
const doors=[]; for(const d of interiorDoors)if(Math.abs(d.outsideX)<600)doors.push([d.outsideX,d.outsideZ]); for(const h of pendingHomes)if(h.record&&Math.abs(h.record.outsideX)<600)doors.push([h.record.outsideX,h.record.outsideZ]); for(const f of CITY_FRONTS)doors.push([f.x+Math.sin(f.ry)*f.d*.5,f.z+Math.cos(f.ry)*f.d*.5]); for(const a of CITY_PLAN.anchors)doors.push([a.x,a.z]);
const grid=new Map(); for(const d of doors){ const k=Math.floor(d[0]/8)+','+Math.floor(d[1]/8); (grid.get(k)||grid.set(k,[]).get(k)).push(d); }
S.doorGap=(x,z)=>{ let m=99; const i=Math.floor(x/8), j=Math.floor(z/8); for(let a=i-1;a<=i+1;a++)for(let c=j-1;c<=j+1;c++)for(const d of grid.get(a+','+c)||[])m=Math.min(m,Math.hypot(d[0]-x,d[1]-z)); return m; };
S.fits=(id,x,z,r,o={})=>{ const why=colliderBlocked(x,z,r)?'taken':!o.road&&onRoad(x,z,Math.min(r,o.pad??r)+.15)?'road':S.doorGap(x,z)<r+(o.door??1.5)?'door':''; if(why)S.refused.push(id+' '+x+','+z+' '+why); return !why; };
