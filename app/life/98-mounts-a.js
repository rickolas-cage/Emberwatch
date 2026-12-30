// ---- a beetle the size of a horse, to look at ----------------------------------------------------
// Built in chunks, painted by the corner, and stood on its own feet: six legs, three down
// at a time, each foot put on the ground and left there until its turn comes round.
const MountKit=(()=>{
  const V3=THREE.Vector3, col=new THREE.Color(), {clamp}=L;
  // A heap of triangles with a colour each, and what turns it into something to draw.
  function heap(){ const p=[],c=[]; const H={
      tri(a,b,d,h){ col.setHex(h); p.push(...a,...b,...d); for(let i=0;i<3;i++)c.push(col.r,col.g,col.b); return H; },
      quad(a,b,d,e,h){ return H.tri(a,b,d,h).tri(a,d,e,h); },
      // rings of points, joined up
      loft(rings,paint,closed=true,caps=[1,1]){ const n=rings[0].length; for(let i=0;i<rings.length-1;i++)for(let j=0;j<(closed?n:n-1);j++){ const k=(j+1)%n; H.quad(rings[i][j],rings[i+1][j],rings[i+1][k],rings[i][k],paint(i,j)); } if(closed)[[rings[0],0,caps[0]],[rings[rings.length-1],1,caps[1]]].forEach(([r,end,on])=>{ if(!on)return; const m=r.reduce((a,q)=>[a[0]+q[0]/n,a[1]+q[1]/n,a[2]+q[2]/n],[0,0,0]); for(let j=0;j<n;j++){ const k=(j+1)%n; end?H.tri(m,r[k],r[j],paint(rings.length-2,j)):H.tri(m,r[j],r[k],paint(0,j)); } }); return H; },
      // a tapered bar from a to b, and a bent run of them
      bar(a,b,ra,rb,h,sides=5){ const d=new V3(b[0]-a[0],b[1]-a[1],b[2]-a[2]).normalize(),u=new V3(0,1,0); if(Math.abs(d.y)>.9)u.set(1,0,0); const x=new V3().crossVectors(d,u).normalize(),y=new V3().crossVectors(x,d); const ring=(q,r)=>Array.from({length:sides},(_,i)=>{ const t=-i/sides*6.283; return [q[0]+(x.x*Math.cos(t)+y.x*Math.sin(t))*r,q[1]+(x.y*Math.cos(t)+y.y*Math.sin(t))*r,q[2]+(x.z*Math.cos(t)+y.z*Math.sin(t))*r]; }); return H.loft([ring(a,ra),ring(b,rb)],()=>h); },
      run(pts,rs,h,sides=5){ for(let i=1;i<pts.length;i++)H.bar(pts[i-1],pts[i],rs[i-1],rs[i],typeof h==='function'?h(i):h,sides); return H; },
      box(x,y,z,w,g,d,h,top=1){ const a=w/2,b=d/2,s=g/2, q=[[-a,-s,-b],[a,-s,-b],[a,-s,b],[-a,-s,b],[-a*top,s,-b*top],[a*top,s,-b*top],[a*top,s,b*top],[-a*top,s,b*top]].map(v=>[v[0]+x,v[1]+y,v[2]+z]); H.quad(q[3],q[2],q[1],q[0],h).quad(q[4],q[5],q[6],q[7],h).quad(q[0],q[1],q[5],q[4],h).quad(q[1],q[2],q[6],q[5],h).quad(q[2],q[3],q[7],q[6],h).quad(q[3],q[0],q[4],q[7],h); return H; },
      ball(x,y,z,rx,ry,rz,h,n=7,m=5){ const R=[]; for(let i=0;i<=m;i++){ const t=i/m*Math.PI,s=Math.max(.02,Math.sin(t)); R.push(Array.from({length:n},(_,j)=>{ const a=j/n*6.283; return [x+Math.cos(a)*rx*s,y+Math.cos(t)*ry,z+Math.sin(a)*rz*s]; })); } return H.loft(R,typeof h==='function'?h:()=>h,true,[0,0]); },
      mirror(){ const n=p.length; for(let i=0;i<n;i+=9){ p.push(-p[i],p[i+1],p[i+2],-p[i+6],p[i+7],p[i+8],-p[i+3],p[i+4],p[i+5]); for(let k=0;k<9;k++)c.push(c[i+k]); } return H; },
      geo(){ const g=new THREE.BufferGeometry(); g.setAttribute('position',new THREE.Float32BufferAttribute(p,3)); g.setAttribute('color',new THREE.Float32BufferAttribute(c,3)); g.computeVertexNormals(); g.computeBoundingSphere(); return g; } }; return H; }
  const matt=new THREE.MeshStandardMaterial({vertexColors:true,flatShading:true,roughness:.82,side:THREE.DoubleSide}), hard=new THREE.MeshStandardMaterial({vertexColors:true,flatShading:true,roughness:.34,metalness:.22,side:THREE.DoubleSide}), glassy=new THREE.MeshStandardMaterial({vertexColors:true,flatShading:true,roughness:.12,metalness:.35,side:THREE.DoubleSide}), lit=new THREE.MeshBasicMaterial({vertexColors:true}), wing=new THREE.MeshBasicMaterial({vertexColors:true,transparent:true,opacity:.42,side:THREE.DoubleSide,depthWrite:false});
  // A little of its own colour in the dark, and the edge of the sky down one side of it.
  for(const [m,own,edge] of [[matt,.075,.05],[hard,.085,.11],[glassy,.1,.2]]){ m.onBeforeCompile=q=>{ q.uniforms.uRim={value:new THREE.Vector2(own,edge)}; q.fragmentShader='uniform vec2 uRim;\n'+q.fragmentShader; q.fragmentShader=q.fragmentShader.replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\nfloat rimK=pow(1.-abs(dot(normal,normalize(vViewPosition))),2.6); totalEmissiveRadiance+=vColor.rgb*uRim.x+(vColor.rgb*.6+vec3(.16,.17,.34))*rimK*uRim.y;'); }; m.customProgramCacheKey=()=>'beetle'; }
  // w, h, l: the shell. hump: the shield behind the head. leg: thigh and shin. out: how wide it stands.
  const SHAPE={
    midden:{w:.86,h:.74,l:1.72,hump:[.84,.6,.78],head:.42,leg:[.82,1.0],out:.98,thick:1.25,shell:[0x6f5638,0x4b3a26,0x8a6c44],hump_:0x5d472e,under:0x2a2119,legs:0x44331f,eye:0xffc46a},
    stag:  {w:.78,h:.68,l:1.78,hump:[.76,.55,.74],head:.44,leg:[.88,1.1],out:1.04,thick:1,shell:[0x8a3a20,0x5c2414,0xb2562c],hump_:0x5a2415,under:0x231310,legs:0x35190f,eye:0xffd98a},
    wick:  {w:.74,h:.62,l:1.86,hump:[.8,.42,.7],head:.34,leg:[.84,1.06],out:1.0,thick:.85,shell:[0x3f6a50,0x2a4a3a,0xd6bb72],hump_:0xc9a860,under:0x1d2620,legs:0x33402f,eye:0xd8ff9a,tail:0xdcff86},
    ram:   {w:.94,h:.8,l:1.74,hump:[.96,.74,.86],head:.46,leg:[.9,1.06],out:1.1,thick:1.4,shell:[0x4a4452,0x322e3a,0x6a5a62],hump_:0x7c4326,under:0x1d1a20,legs:0x2c2730,eye:0xff9a5a},
    salt:  {w:.64,h:.55,l:1.84,hump:[.5,.44,.62],head:.5,leg:[1.06,1.34],out:1.12,thick:.8,shell:[0xd9c79a,0x4a4152,0xefe2bd],hump_:0x9a7f58,under:0x3a2f2a,legs:0x6a5136,eye:0x7af0e0},
    jewel: {w:.8,h:.7,l:1.9,hump:[.74,.54,.72],head:.4,leg:[.92,1.14],out:1.04,thick:.92,shell:[0x2aa77c,0x2a62b8,0xd0a03c],hump_:0x2b8f9c,under:0x15242c,legs:0x7a5a22,eye:0xfff0b0,glossy:true}
  };
  const PAINT={soot:[0x2e2c33,0x1d1c22,0x4a4650],ox:[0x7c1f1c,0x541411,0xa8392c],tide:[0x2d5c8c,0x1e3f66,0x5a93bd],moss:[0x56763a,0x3a5328,0x86a35a],bone:[0xd8d0ba,0xa59c86,0xf1ead6],plum:[0x6a3a78,0x48265a,0x9a63a8],gilt:[0xd6a63a,0x9c7220,0xf6d878],glass:[0x1a1622,0x100d18,0x7a5cc0]};
  const mix=(a,b,k)=>{ const f=s=>Math.round((a>>s&255)+((b>>s&255)-(a>>s&255))*k); return f(16)<<16|f(8)<<8|f(0); };
  const geos=new Map(), keep=(k,f)=>{ let g=geos.get(k); if(!g)geos.set(k,g=f()); return g; };
  // Along the shell: how wide and how high, front to back.
  const ALONG=[[0,.66,.66],[.1,.9,.9],[.3,1,1],[.52,.99,.98],[.73,.86,.84],[.9,.58,.54],[1,.16,.2]];
  const HINGE=.18, BELLY=.72;
  function shellGeo(breed,shell,mark,side){ return keep(['s',breed,shell,mark,side].join(),()=>{ const Q=SHAPE[breed], C=PAINT[shell]||Q.shell, H=heap(), n=6, own=!PAINT[shell], hy=BELLY+Q.h*.82;
      const at=(u,W,T,j)=>{ const a=j/n*1.72, bump=j===2||j===4?1.022:1; return [side*(Math.pow(Math.max(0,Math.sin(Math.min(a,1.57))),.8)*Q.w*W*bump-(a>1.57?(a-1.57)*.3:0)+.012)-side*HINGE,BELLY+Math.pow(Math.max(0,Math.cos(a)),.72)*Q.h*T*bump+(a>1.57?-(a-1.57)*.55:0)-hy,u*Q.l]; };
      const rows=ALONG.map(([u,W,T])=>Array.from({length:n+1},(_,j)=>at(u,W,T,j)));
      const paint=(i,j)=>{ let h=i>=5?C[1]:j%2?C[0]:mix(C[0],C[1],.38); if(j===n-1||j===n-2&&i===0)h=C[2];
        if(own&&breed==='jewel')h=j===n-1?0xf0c860:mix(mix(0x36c488,0x2f6fd0,i/5),0xd8a83c,(j%2)*.42); if(own&&breed==='salt')h=[1,3].includes(i)&&j<n-1||j===0?C[1]:C[0]; if(own&&breed==='wick'&&(j===n-1||i===5))h=C[2]; if(own&&breed==='ram'&&j<n-1)h=mix(C[0],0x7c4326,j===0?.7:j%2*.16);
        const pale=mix(C[2],0xfff2d0,.5); if(mark==='bars'&&i%2&&j<n-1)h=pale; if(mark==='spots'&&((i===1&&j===2)||(i===3&&j===1)||(i===3&&j===4)||(i===4&&j===2)||(i===2&&j===4)))h=0x16121a; if(mark==='eyes'&&i===2&&(j===2||j===3))h=pale; if(mark==='eyes'&&(i===1||i===3)&&(j===2||j===3)||mark==='eyes'&&i===2&&(j===1||j===4))h=0x17131b; if(mark==='hazard'&&(i+j)%2&&j<n-1)h=0xd8a02c; return h; };
      for(let i=0;i<rows.length-1;i++)for(let j=0;j<n;j++){ const q=[rows[i][j],rows[i+1][j],rows[i+1][j+1],rows[i][j+1]]; side>0?H.quad(...q,paint(i,j)):H.quad(q[3],q[2],q[1],q[0],paint(i,j)); } return H.geo(); }); }
  function bodyGeo(breed,shell){ return keep('b'+breed+','+shell,()=>{ const Q=SHAPE[breed], H=heap(), C=PAINT[shell]||Q.shell, hp=PAINT[shell]?mix(C[0],C[1],.55):Q.hump_, rim=PAINT[shell]?C[2]:mix(Q.hump_,0xffe0a0,.35), U=Q.under;
      // what is under the shell: plates, and soft between them
      const ring=(z,w,h,y)=>Array.from({length:9},(_,i)=>{ const a=i/9*6.283+.35; return [Math.cos(a)*w,y+Math.sin(a)*h,z]; }); const R=[]; for(let i=0;i<=7;i++){ const u=i/7,k=Math.sin((.2+u*.72)*Math.PI*.98); R.push(ring(u*Q.l*.96-.02,Q.w*.9*Math.max(.16,k)*(i%2?1:.94),Q.h*.52*Math.max(.18,k)*(i%2?1:.93),BELLY+Q.h*.08)); } H.loft(R,i=>i%2?U:mix(U,Q.legs,.6));
      // the shield behind the head, in five rings, with a pale lip
      const [pw,ph,pl]=Q.hump, P0=[[.04,.86,.8],[-.1,1,1],[-.42*pl/.74,1.02,1.04],[-.72*pl,.84,.86],[-pl,.5,.62]]; const pr=P0.map(([z,w,h])=>Array.from({length:10},(_,i)=>{ const a=i/10*6.283-.314, s=Math.sin(a), up=s>0?ph*h*.78:.3*h; return [Math.cos(a)*pw*w,BELLY+.1+s*up,z]; })); H.loft(pr,(i,j)=>i===0||i===3?rim:j<5&&j%2?hp:j<5?mix(hp,C[1],.35):U);
      // a neck of sorts, folded like a bellows
      H.loft([0,1,2,3].map(i=>Array.from({length:8},(_,j)=>{ const a=j/8*6.283+.393,r=(i%2?.9:1)*(1-i*.06); return [Math.cos(a)*Q.head*.86*r,BELLY+.2+i*.07+Math.sin(a)*.27*r,-pl+.18-i*.13]; })),i=>i%2?mix(U,Q.legs,.5):U);
      // breastbone, and where the legs go in
      H.box(0,BELLY-.24,-.02,Q.w*.9,.26,1.5,U,1.15); for(const s of [-1,1])for(const [x,y,z] of HIPS(Q))H.ball(s*x*.92,y,z,.17*Q.thick,.15,.2*Q.thick,Q.legs,6,4);
      // the saddle: blanket, seat, pommel, two bags, a bedroll
      const top=BELLY+Q.h*.86; const cloth=[0x7a2f36,0x9a6a2c]; for(const s of [-1,1]){ H.quad([0,top+.075,-.32],[0,top+.095,.42],[s*Q.w*.62,top-.13,.42],[s*Q.w*.66,top-.15,-.32].map(v=>v),cloth[0]); H.quad([s*Q.w*.66,top-.15,-.32],[s*Q.w*.62,top-.13,.42],[s*(Q.w+.06),top-.5,.36],[s*(Q.w+.07),top-.5,-.26],cloth[0]); H.quad([s*(Q.w+.06),top-.5,.36],[s*(Q.w+.065),top-.58,.34],[s*(Q.w+.075),top-.58,-.24],[s*(Q.w+.07),top-.5,-.26],cloth[1]); H.quad([s*Q.w*.66,top-.15,-.32],[s*(Q.w+.07),top-.5,-.26],[s*(Q.w+.06),top-.5,.36],[s*Q.w*.62,top-.13,.42],cloth[0]); }
      const L1=0x5a3a22,L2=0x3d2716; H.box(0,top+.13,.06,.46,.13,.6,L1,.86); H.box(0,top+.24,.34,.44,.2,.11,L2,.8); H.box(0,top+.2,-.24,.13,.16,.11,L2,.7); H.ball(0,top+.3,-.24,.055,.045,.055,0xc89a3c,6,4);
      for(const s of [-1,1]){ H.box(s*(Q.w*.78+.1),top-.12,.62,.2,.34,.44,L1,.94); H.box(s*(Q.w*.78+.115),top+.02,.62,.21,.1,.46,L2,.96); H.box(s*(Q.w*.78+.21),top-.1,.62,.02,.07,.07,0xc89a3c); H.bar([s*(Q.w*.7),top-.1,.02],[s*(Q.w+.13),top-.72,-.04],.025,.022,L2,4); H.box(s*(Q.w+.14),top-.78,-.04,.13,.04,.2,0x8d8f94); }
      H.bar([-.34,top+.13,.56],[.34,top+.13,.56],.105,.105,0x6d6a4a,7); for(const x of [-.2,.2])H.bar([x-.02,top+.13,.56],[x+.02,top+.13,.56],.112,.112,L2,7);
      return H.geo(); }); }
  const HIPS=Q=>[[Q.w*.5,BELLY-.1,-.62],[Q.w*.62,BELLY-.13,-.02],[Q.w*.58,BELLY-.12,.62]], RESTS=Q=>[[Q.out*1.06,0,-1.42],[Q.out*1.3,0,-.02],[Q.out*1.12,0,1.46]];
  // Head, jaws and horns. Forward is -z. Where the lanterns hang goes with them.
  function headGeo(breed,shell){ return keep('h'+breed+','+shell,()=>{ const Q=SHAPE[breed], C=PAINT[shell]||Q.shell, k=Q.head, H=heap(), hc=PAINT[shell]?C[1]:mix(Q.hump_,Q.under,.35), horn=PAINT[shell]?mix(C[1],0x120d10,.35):mix(Q.legs,0x120c0a,.2), tip=mix(horn,0xe8d8b0,.45);
      const ring=(z,w,h,y)=>Array.from({length:8},(_,i)=>{ const a=i/8*6.283+.393; return [Math.cos(a)*w,y+Math.sin(a)*h,z]; }); H.loft([ring(.08,k*.92,.26,0),ring(-.14,k,.3,.02),ring(-.4,k*.88,.25,-.01),ring(-.62,k*.5,.13,-.07)],(i,j)=>j<4&&i===1?mix(hc,C[2],.25):hc);
      const jaw=breed==='salt'?.62:.3; H.run([[.16,-.12,-.56],[.27,-.16,-.56-jaw*.55],[.06,-.17,-.56-jaw]],[.07,.055,.012],horn,5); // jaws, one side; the other below
      if(breed==='stag')H.run([[.24,.02,-.5],[.52,.16,-.86],[.62,.36,-1.3],[.44,.56,-1.68],[.2,.62,-1.86]],[.115,.105,.09,.07,.02],i=>i>3?tip:horn,6).run([[.6,.3,-1.2],[.34,.36,-1.32]],[.07,.015],tip,5).run([[.5,.5,-1.56],[.6,.72,-1.72]],[.06,.012],tip,5).run([[.45,.12,-.76],[.28,.16,-.92]],[.06,.012],tip,5);
      if(breed==='ram')H.run([[.34,.1,-.3],[.6,.34,-.62],[.62,.62,-1.0],[.5,.86,-1.24]],[.12,.1,.075,.015],i=>i>2?tip:horn,6);
      if(breed==='midden')for(let i=0;i<4;i++)H.box(.09+i*.15,.0,-.7+i*.075,.13,.07,.24,i%2?horn:hc,.8);
      if(breed==='jewel')H.run([[.12,.24,-.32],[.17,.5,-.52],[.1,.74,-.6]],[.06,.045,.01],0xe0b04a,5).run([[.27,.18,-.24],[.42,.4,-.42],[.42,.6,-.52]],[.05,.035,.01],0xe0b04a,5);
      if(breed==='wick')H.run([[.2,.2,-.34],[.3,.44,-.56],[.27,.6,-.74]],[.05,.035,.014],Q.shell[2],5);
      if(breed==='salt')H.run([[.27,-.16,-.86],[.13,-.13,-.86]],[.035,.008],tip,4);
      H.mirror(); if(breed==='ram')H.run([[0,.16,-.42],[0,.4,-.92],[0,.8,-1.42],[0,1.18,-1.62],[0,1.36,-1.62]],[.17,.14,.1,.07,.02],i=>i>3?tip:horn,7).run([[0,1.02,-1.55],[.2,1.2,-1.78]],[.06,.012],tip,5).run([[0,1.02,-1.55],[-.2,1.2,-1.78]],[.06,.012],tip,5); if(breed==='midden')H.run([[0,.2,-.3],[0,.42,-.5],[0,.56,-.52]],[.12,.09,.02],horn,6); if(breed==='jewel')H.ball(0,.3,-.26,.08,.09,.08,0x9a3ad0,6,4);
      // the bit, and the rings the reins go through
      H.bar([-.36,-.1,-.6],[.36,-.1,-.6],.022,.022,0xb9a060,4); for(const s of [-1,1]){ H.box(s*.38,-.1,-.6,.04,.13,.13,0xc8a24a); H.bar([s*.38,-.08,-.58],[s*k*.95,.16,-.02],.018,.018,0x3d2716,4); } return H.geo(); }); }
  const eyeGeo=breed=>keep('e'+breed,()=>{ const Q=SHAPE[breed],k=Q.head,H=heap(), big=breed==='salt'?1.75:breed==='jewel'?1.2:1; H.ball(k*.86,.1,-.28,.105*big,.12*big,.13*big,(i,j)=>i<2&&j<4?mix(Q.eye,0xffffff,.45):i<3?Q.eye:mix(Q.eye,0x201008,.55),7,5); return H.mirror().geo(); });
  const LAMPAT={midden:[.52,.56,-.62],stag:[.62,.2,-1.3],wick:[.46,.64,-.78],ram:[.62,.5,-1.0],salt:[.52,.6,-.5],jewel:[.54,.68,-.62]};
  const lampGeo=hex=>keep('l'+hex,()=>{ const H=heap(); H.box(0,-.2,0,.15,.19,.15,hex); return H.geo(); }), cageGeo=()=>keep('cage',()=>{ const H=heap(),m=0x2a2420; H.box(0,-.085,0,.2,.035,.2,m,.5); H.box(0,-.31,0,.19,.03,.19,m); for(const [x,z] of [[-.085,-.085],[.085,-.085],[-.085,.085],[.085,.085]])H.box(x,-.2,z,.022,.22,.022,m); H.bar([0,0,0],[0,-.08,0],.012,.012,m,4); return H.geo(); });
  const poleGeo=(breed,s)=>keep('pole'+breed+s,()=>{ const at=LAMPAT[breed],k=SHAPE[breed].head; return heap().run([[s*k*.7,.1,-.2],[s*(at[0]+.06),at[1]*.55,-.34],[s*(at[0]+.05),at[1]+.07,at[2]+.12],[s*at[0],at[1]+.02,at[2]]],[.034,.028,.024,.014],0x2d2830,5).geo(); });
  const bellGeo=()=>keep('bells',()=>{ const H=heap(); for(const s of [-1,1])for(let i=0;i<4;i++){ H.ball(s*(.5+i*.115),-.03-i*.085,0,.05,.055,.05,0xe0b347,6,4); H.box(s*(.5+i*.115),-.085-i*.085,0,.035,.02,.035,0x6a4a16); } return H.geo(); });
  const thigh=breed=>keep('t'+breed,()=>{ const Q=SHAPE[breed],k=Q.thick,H=heap(),a=Q.leg[0]; H.run([[0,0,0],[0,a*.3,0],[0,a*.75,0],[0,a,0]],[.1*k,.165*k,.14*k,.09*k],i=>i===2?mix(Q.legs,0xffd8a0,.12):Q.legs,6); H.ball(0,a,0,.11*k,.11*k,.11*k,mix(Q.legs,0xffd8a0,.22),6,4); return H.geo(); });
  const shin=breed=>keep('n'+breed,()=>{ const Q=SHAPE[breed],k=Q.thick,H=heap(),b=Q.leg[1],c=mix(Q.legs,0x0c0808,.25); H.run([[0,0,0],[0,b*.35,0],[0,b*.8,0]],[.085*k,.115*k,.06*k],Q.legs,5); H.run([[0,b*.8,0],[0,b*.99,0]],[.062*k,.045*k],c,5); for(let i=0;i<3;i++)H.run([[0,b*(.3+i*.2),0],[.0,b*(.36+i*.2),.15*k]],[.035,.008],c,4); H.run([[0,b*.96,0],[.08,b,.09]],[.03,.008],c,4).run([[0,b*.96,0],[-.08,b,.09]],[.03,.008],c,4); return H.geo(); });
  const FEEL={midden:[.56,.62,1],stag:[.66,.78,1],wick:[.66,.95,2],ram:[.54,.6,1],salt:[.95,1.25,0],jewel:[.84,1.2,3]};
  const feeler=(breed,n)=>keep('f'+breed+n,()=>{ const Q=SHAPE[breed],[a,b,kind]=FEEL[breed],H=heap(),c=mix(Q.legs,0xffd8a0,.15); if(!n)H.run([[0,0,0],[0,.02,-a]],[.05,.034],c,5); else { H.run([[0,0,0],[0,.03,-b*.6],[0,.0,-b]],[.034,.026,.016],i=>i>1?mix(c,0xffe0a0,.3):c,4); if(kind===1)for(let i=0;i<3;i++)H.box(.05,0,-b+.02+i*.075,.13,.025,.05,mix(c,0xe0a050,.45)); if(kind===2)for(let i=0;i<6;i++)for(const s of [-1,1])H.bar([0,.01,-.12-i*b*.14],[s*(.2-i*.02),.03,-.2-i*b*.14],.012,.005,Q.shell[2],3); if(kind===3)H.ball(0,0,-b,.05,.05,.075,0xf0c860,6,4); } return H.geo(); });
  const wingGeo=side=>keep('w'+side,()=>{ const H=heap(), c=0xcfe0ff,d=0x8a7fc0, P=[[0,0,0],[.5,.02,-.1],[1.35,.04,.25],[1.72,.02,.85],[1.5,0,1.35],[.8,-.02,1.3],[.2,-.02,.7]].map(p=>[p[0]*side,p[1],p[2]]), m=[.8*side,.05,.6]; for(let i=0;i<P.length;i++)H.tri(m,P[i],P[(i+1)%P.length],i%2?c:d); return H.geo(); });
  const tailGeo=breed=>keep('g'+breed,()=>{ const Q=SHAPE[breed],H=heap(); for(let i=0;i<3;i++)H.ball(0,BELLY+Q.h*(.02+i*.03),Q.l*(.84+i*.105),Q.w*(.6-i*.13),Q.h*(.42-i*.08),.17,i%2?mix(Q.tail,0xffffff,.4):Q.tail,8,5); return H.geo(); });
  let halo=null; const haloTex=()=>halo||(halo=Prop.canvas(32,32,g=>{ const q=g.createRadialGradient(16,16,1,16,16,16); q.addColorStop(0,'rgba(255,255,255,.75)'); q.addColorStop(.35,'rgba(255,255,255,.22)'); q.addColorStop(1,'rgba(255,255,255,0)'); g.fillStyle=q; g.fillRect(0,0,32,32); }).t);
  const halos=new Map(), haloMat=hex=>halos.get(hex)||halos.set(hex,new THREE.SpriteMaterial({map:haloTex(),color:hex,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,fog:false})).get(hex);
  // ---- one of them, whole
  const TRIPOD=[0,.5,.5,0,0,.5], ORDER=[[0,-1],[0,1],[1,-1],[1,1],[2,-1],[2,1]];
  const v1=new V3(),v2=new V3(),v3=new V3(),v4=new V3(),m4=new THREE.Matrix4(),m5=new THREE.Matrix4();
  const piece=(g,m,up)=>{ const o=new THREE.Mesh(g,m); o.receiveShadow=true; o.castShadow=false; up.add(o); return o; };
  function make(look){ const g=new THREE.Group(), body=new THREE.Group(), K={g,body,look:null,x:0,y:0,z:0,yaw:0,ph:Math.random(),bob:0,lean:0,nod:0,openK:0,chew:Math.random()*9,feet:null,t:0,scale:1}; g.add(body); g.rotation.order='YXZ'; body.rotation.order='YXZ'; scene.add(g);
    function dress(q){ const key=[q.breed,q.shell,q.mark,q.lamp,q.bell].join(); if(K.look===key)return K; K.look=key; K.breed=q.breed; body.clear(); for(const f of K.feet||[]){ g.remove(f.a); g.remove(f.b); } const Q=K.Q=SHAPE[q.breed], own=q.shell||'own', shiny=Q.glossy||own==='glass'||own==='gilt'?glassy:hard;
      piece(bodyGeo(q.breed,own),matt,body); K.hy=BELLY+Q.h*.82; K.shells=[-1,1].map(s=>{ const m=piece(shellGeo(q.breed,own,q.mark||'plain',s),shiny,body); m.position.set(s*HINGE,K.hy,.02); m.rotation.order='YXZ'; return m; });
      K.wings=[-1,1].map(s=>{ const m=piece(wingGeo(s),wing,body); m.position.set(s*.2,BELLY+Q.h*.62,.12); m.visible=false; m.rotation.order='YXZ'; m.renderOrder=2; return m; });
      K.head=new THREE.Group(); K.head.rotation.order='YXZ'; K.head.position.set(0,BELLY+.4,-Q.hump[2]-.12); body.add(K.head); piece(headGeo(q.breed,own),matt,K.head); piece(eyeGeo(q.breed),lit,K.head);
      K.feel=[-1,1].map(s=>{ const a=new THREE.Group(),b=new THREE.Group(); a.rotation.order=b.rotation.order='YXZ'; a.position.set(s*Q.head*.52,.17,-.5); b.position.set(0,.02,-FEEL[q.breed][0]); piece(feeler(q.breed,0),matt,a); piece(feeler(q.breed,1),matt,b); a.add(b); K.head.add(a); return {a,b,s,y:0,p:0,vy:0,vp:0,y2:0,p2:0}; });
      if(Q.tail){ K.tail=piece(tailGeo(q.breed),lit,body); const h=new THREE.Sprite(haloMat(Q.tail)); h.scale.setScalar(1.6); h.position.set(0,BELLY+.24,Q.l*1.02); body.add(h); K.tailHalo=h; } else K.tail=K.tailHalo=null;
      K.lamps=[]; const lamp=L.mounts.LANTERNS[q.lamp]; if(lamp&&lamp.hex){ const at=LAMPAT[q.breed]; for(const s of [-1,1]){ const l=new THREE.Group(); l.position.set(s*at[0],at[1],at[2]); piece(cageGeo(),matt,l); piece(lampGeo(lamp.hex),lit,l); if(at[1]>.52)piece(poleGeo(q.breed,s),matt,K.head); const h=new THREE.Sprite(haloMat(lamp.hex)); h.scale.setScalar(1.05); h.position.y=-.2; l.add(h); K.head.add(l); K.lamps.push(l); } K.lampHex=lamp.hex; } else K.lampHex=0;
      if(q.bell==='brass'){ const b=piece(bellGeo(),matt,body); b.position.set(0,BELLY+Q.h*.84,-.34); K.bells=b; } else K.bells=null;
      const hips=HIPS(Q),rests=RESTS(Q); K.feet=ORDER.map(([n,s],i)=>{ const a=piece(thigh(q.breed),matt,g),b=piece(shin(q.breed),matt,g); return {hip:new V3(s*hips[n][0],hips[n][1],hips[n][2]),rest:new V3(s*rests[n][0],0,rests[n][2]),at:new V3(),from:new V3(),up:false,sw:0,a,b,s,off:TRIPOD[i],set:false}; }); return K; }
    K.dress=dress; dress(look);
    K.show=v=>{ g.visible=v; }; K.gone=()=>{ scene.remove(g); };
    // Put somewhere, feet and all.
    K.stand=(x,y,z,yaw)=>{ K.x=x; K.y=y; K.z=z; K.yaw=yaw; for(const f of K.feet)f.set=false; };
    // q: x y z yaw vx vz om air open dash want; near: worth doing the feet for.
    K.pose=(q,dt,t,near=true)=>{ K.t=t; K.x=q.x; K.y=q.y; K.z=q.z; K.yaw=q.yaw; const Q=K.Q, vx=q.vx||0,vz=q.vz||0,sp=Math.hypot(vx,vz),om=q.om||0, air=(q.air||0)>.02, wild=q.x*q.x+q.z*q.z>144400;
      let px=0,pr=0; if(!air&&(wild||q.y>.05)){ const s=Math.sin(q.yaw),c=Math.cos(q.yaw), f=P.surfaceAt(q.x-s*1.1,q.z-c*1.1,q.y+.6),b=P.surfaceAt(q.x+s*1.1,q.z+c*1.1,q.y+.6),r=P.surfaceAt(q.x+c*.9,q.z-s*.9,q.y+.6),l=P.surfaceAt(q.x-c*.9,q.z+s*.9,q.y+.6); px=clamp(Math.atan2(f-b,2.2),-.6,.6); pr=clamp(Math.atan2(r-l,1.8),-.5,.5); } else if(air)px=clamp((q.vy||0)*.035,-.3,.3);
      K.px=(K.px||0)+(px-(K.px||0))*Math.min(1,dt*9); K.pr=(K.pr||0)+(pr-(K.pr||0))*Math.min(1,dt*9);
      const lean=clamp(om*sp*.0115,-.36,.36); K.lean+=(lean-K.lean)*Math.min(1,dt*7);
      g.position.set(q.x,q.y,q.z); g.rotation.set(K.px,q.yaw,K.pr);
      const stride=clamp(.95+sp*.135,.95,3.9), rate=sp/stride+Math.min(1.1,Math.abs(om)*.5)*(sp<3?1:.2), walking=rate>.12&&!air; K.ph+=rate*dt; const w=Math.min(1,sp/6), pa=K.ph*6.2832; K.rate=rate;
      K.bob=walking?(Math.sin(pa*2)*.045*w-(q.dash?.07:0)):Math.sin(t*1.6+K.chew)*.012; const acc=clamp((sp-(K.was||0))/Math.max(dt,.004),-22,22); K.was=sp; K.acc=(K.acc||0)+(acc-(K.acc||0))*Math.min(1,dt*6);
      body.position.set(0,K.bob+(q.land?-.12:0),0); body.rotation.set(K.acc*.006+Math.sin(pa*2+.8)*.014*w,0,K.lean+Math.sin(pa)*.034*w); body.updateMatrix(); g.updateMatrix();
      // head: into the bend, up when it is pleased with itself
      const turn=clamp(q.want===undefined||q.want===null?om*.22:L.mounts.turnTo(q.yaw,q.want)*.55,-.5,.5); K.turn=(K.turn||0)+(turn-(K.turn||0))*Math.min(1,dt*8); const graze=q.graze||0; K.head.rotation.set(Math.sin(pa*2+1.6)*.05*w+Math.sin(t*.8+K.chew)*.03-graze*.5+(q.dash?.1:0),K.turn+Math.sin(t*.43+K.chew)*.12*(1-w),Math.sin(pa+.6)*.03*w-K.lean*.3);
      for(const f of K.feel){ const wantY=-f.s*(.42+(1-w)*.25*Math.sin(t*(.9+f.s*.13)+K.chew+f.s))-om*.2, wantP=.52-w*.16+K.acc*.018+(1-w)*.22*Math.sin(t*1.7+f.s*1.9+K.chew)+(air?-.1:0); f.vy+=((wantY-f.y)*70-f.vy*7.5)*dt; f.vp+=((wantP-f.p)*70-f.vp*6.5+Math.cos(pa*2)*w*9)*dt; f.y=clamp(f.y+f.vy*dt,-1.5,1.5); f.p=clamp(f.p+f.vp*dt,-1.2,1.6); f.y2+=(f.y-f.y2)*Math.min(1,dt*7); f.p2+=(f.p-f.p2)*Math.min(1,dt*7); f.a.rotation.set(f.p,f.y,0); f.b.rotation.set(-.5+(f.p2-f.p)*1.6,(f.y2-f.y)*1.8-f.s*.12,0); }
      for(const l of K.lamps){ l.rotation.set(-K.head.rotation.x-K.px+Math.sin(t*3+K.chew)*.05-K.acc*.02,0,-K.lean-K.pr+Math.sin(pa)*.12*w); }
      // shells and wings
      K.openK+=((q.open||0)-K.openK)*Math.min(1,dt*14); const o=K.openK, buzz=o>.05?Math.sin(t*71+K.chew):0; K.shells.forEach((m,i)=>{ const s=i?1:-1; m.rotation.set(-.62*o+buzz*.02*o,s*.95*o,s*.42*o); m.position.y=K.hy+.05*o; }); K.wings.forEach((m,i)=>{ const s=i?1:-1; m.visible=o>.12; if(m.visible){ m.rotation.set(-.12,s*.15,s*(.2+Math.sin(t*88+i*.4)*.62)*o); m.scale.set(o,1,o); } });
      if(K.tail){ const k=.86+.14*Math.sin(t*1.9+K.chew)+(q.dash?.2:0); K.tailHalo.scale.setScalar(1.55*k+(q.dash?.25:0)); }
      if(!near){ for(const f of K.feet){ v1.copy(f.hip).applyMatrix4(body.matrix); v2.copy(f.rest); v2.z+=Math.sin(pa+f.off*6.28)*.5*w; v2.y=Math.max(0,Math.cos(pa+f.off*6.28))*.3*w; bend(f,Q); } return; }
      m5.copy(g.matrix).invert(); const duty=clamp(.62-sp*.008,.44,.62), T=rate>0?1/rate:1; let lifted=0; for(const f of K.feet)if(f.up)lifted++;
      for(const f of K.feet){ v3.copy(f.rest).applyMatrix4(g.matrix); v3.y=wild||q.y>.05?P.surfaceAt(v3.x,v3.z,q.y+.6):0; if(!f.set||Math.abs(f.at.x-v3.x)>4||Math.abs(f.at.z-v3.z)>4){ f.at.copy(v3); f.set=true; f.up=false; f.sw=0; }
        if(air){ f.up=true; f.sw=0; v4.copy(f.rest); v4.x*=.86; v4.z=v4.z*.72+.22; v4.y=.42+Math.sin(t*9+f.off*6.28)*.05-(q.vy<-2?.25:0); v4.applyMatrix4(g.matrix); f.at.lerp(v4,Math.min(1,dt*13)); if(f.at.distanceTo(v4)>1.2)f.at.copy(v4); f.air=true; }
        else if(walking){ if(f.air){ f.air=false; f.at.copy(v3); f.from.copy(v3); } const p=(K.ph+f.off)%1; if(p<duty){ if(f.up){ f.up=false; f.at.y=wild||q.y>.05?P.surfaceAt(f.at.x,f.at.z,q.y+.6):0; if(q.step)q.step(f); } v4.subVectors(f.at,v3); v4.y=0; const d=v4.length(); if(d>1.02){ v4.multiplyScalar(1.02/d); f.at.x=v3.x+v4.x; f.at.z=v3.z+v4.z; } } else { if(!f.up){ f.up=true; f.from.copy(f.at); } const k=(p-duty)/(1-duty), e=k*k*(3-2*k), reach=Math.min(1,duty*T*sp*.5)/Math.max(sp,.01); f.at.x=f.from.x+(v3.x+vx*reach-f.from.x)*e; f.at.z=f.from.z+(v3.z+vz*reach-f.from.z)*e; f.at.y=v3.y+Math.sin(k*Math.PI)*(.24+w*.2); } }
        else { if(f.air){ f.air=false; f.up=false; f.at.copy(v3); } if(f.sw>0){ f.sw=Math.max(0,f.sw-dt/.24); const e=1-f.sw; f.at.x=f.from.x+(v3.x-f.from.x)*e; f.at.z=f.from.z+(v3.z-f.from.z)*e; f.at.y=v3.y+Math.sin(e*Math.PI)*.2; if(!f.sw)f.up=false; } else if(f.up){ f.from.copy(f.at); f.sw=1; } else if(lifted<3&&((f.at.x-v3.x)**2+(f.at.z-v3.z)**2>.1||Math.random()<dt*.045)){ f.up=true; f.sw=1; f.from.copy(f.at); lifted++; } }
        v1.copy(f.hip).applyMatrix4(body.matrix); v2.copy(f.at).applyMatrix4(m5); bend(f,Q); } };
    return K; }
  // Two bones from a hip (v1) to a foot (v2), knee up and out.
  const kn=new V3(),dr=new V3(),pl=new V3();
  function bend(f,Q){ const [a,b]=Q.leg; dr.subVectors(v2,v1); let d=dr.length(); dr.multiplyScalar(1/Math.max(d,.001)); const reach=Math.min(d,(a+b)*.985); d=Math.max(reach,Math.abs(a-b)+.05); const c=clamp((a*a+d*d-b*b)/(2*a*d),-1,1), s=Math.sqrt(1-c*c); pl.set(f.s*.42,1,0); pl.addScaledVector(dr,-pl.dot(dr)).normalize(); kn.copy(v1).addScaledVector(dr,a*c).addScaledVector(pl,a*s);
    f.a.position.copy(v1); dr.subVectors(kn,v1).normalize(); aim(f.a,dr,f.s); f.b.position.copy(kn); dr.subVectors(v2,kn); const lb=dr.length(); dr.multiplyScalar(1/Math.max(lb,.001)); aim(f.b,dr,f.s); f.b.scale.set(1,lb/b,1); }
  // Its long side along d, its spines to the back.
  const ax=new V3(),az=new V3(); function aim(o,d,s){ ax.set(0,0,1); az.crossVectors(ax,d); if(az.lengthSq()<.0004)az.set(1,0,0); az.normalize(); ax.crossVectors(az,d); m4.makeBasis(az,d,ax); o.quaternion.setFromRotationMatrix(m4); }
  return {make,heap,SHAPE,PAINT,matt,lit,haloMat,keep,mix,BELLY,geos,seat:breed=>BELLY+SHAPE[breed].h*.86+.2};
})();

Ext.out.MountKit=MountKit;
