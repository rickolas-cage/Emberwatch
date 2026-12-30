// The Cinder Market's stalls (r199). Thirty-four of them stood here as clean
// red-and-white boxes. They keep their places, their counters' height and their
// colliders; the rest is built again: crooked posts, faded canvas that sags
// between its poles, a lamp each, and goods in heaps. No two rows in one colour.
const S=LOOK.streets, R=LOOK.report.streets, {cloud,N9,N22,N50,mix,hex,step,canvasOf,paint,texOf,mat}=S.paint, h=(x,z,k=0)=>LOOK.seed(x,z,k), TAU=Math.PI*2;
// ---------- cloth ----------
// Four canvases, each the size of one stall. The lowest quarter is the hanging
// edge, torn into tongues; the rest is the roof, with its poles showing through.
{ const base=[[0x5e2f2a,0x9a8a6c],[0x46523a,0x5b6245],[0x39405e,0x847d78],[0x7a5a30,0x86714c]].map(p=>p.map(hex)), soot=hex(0x14121a), bone=hex(0xb3a27e);
  const patches=[]; for(let i=0;i<26;i++)patches.push([i%4,h(i,1,1),.3+.62*h(i,2,2),.035+.05*h(i,3,3),.05+.07*h(i,4,4),(h(i,5,5)*4)|0]);
  const c=paint(512,256,(u,v)=>{ const n=Math.min(3,Math.floor(u*4)), a=u*4-n, wob=(N9(a+n*.3,v)-.5)*.03, bands=[9,0,13,0][n], stripe=bands&&Math.floor((a+wob)*bands)%2, dirt=cloud(a+n*.27,v), run=N22(a+n*.31,v*.16);
    let p=mix(base[n][stripe?1:0],base[n][1],bands?0:step(.4,.62,dirt)*.8); p=mix(p,bone,step(.55,.8,N22(a,v+.3))*.22);
    for(const q of patches){ if(q[0]!==n)continue; const dx=Math.abs(a-q[1]), dy=Math.abs(v-q[2]); if(dx<q[3]&&dy<q[4]){ p=mix(base[q[5]][0],bone,.22); if(dx>q[3]-.012||dy>q[4]-.018)p=N50(a*3,v*3)>.5?bone:soot; } }
    const rib=Math.abs(((a*3)%1)-.5)*2; p=mix(p,soot,(v>.25?.42*step(.55,1,rib)+.3*step(.55,.3,v):.1)+.55*step(.52,.8,run)+.3*step(.55,.3,dirt)); if(Math.abs(v-.25)<.012)p=soot;
    const g=(N50(a*4,v*4)-.5)*26; const tongue=Math.abs(((a*9+n*.4)%1)-.5)*2, end=.02+.13*tongue*tongue+.09*N22(a*2,.2); return [p[0]+g,p[1]+g,p[2]+g,v<end||(v>.3&&dirt<.262)?0:255]; });
  const t=texOf(c,false); MATS.canvas=mat(t,{side:THREE.DoubleSide,alphaTest:.5,emissive:0x9a6a48,emissiveMap:t,emissiveIntensity:.1}); }
// ---------- goods ----------
// Above, thirty-two plain paints, dark at the foot and light at the shoulder;
// below, eight heaps seen from in front, every apple with its own light side.
const WARE=['madder','ochre','moss','onion','turnip','squash','crust','cheese', 'fish','meat','plum','garlic','hide','paper','copper','wax', 'clay','teal','sage','slip','soot','pewter','blue','rust', 'rmadder','rindigo','rmoss','rochre','rviolet','rbone','rblack','vial'],
  WCOL=[0x8a2f22,0xb08a3a,0x58703a,0xa8743a,0x9a86a0,0xb4662a,0x9a6a38,0xc0a052,0x7f93a0,0x7a2c2a,0x4a2c50,0xc4b898,0x5a3a26,0xb8a884,0xa8623a,0xcfc09a,0x9a5434,0x2f6a68,0x6a7a4c,0xb0a080,0x3a3a44,0x7a808c,0x3c5488,0x7a4024,0x6a262a,0x2c365c,0x3e4c30,0x7e5e30,0x4a355c,0x8a7d64,0x26242e,0x8a5cff];
const HEAP=['apples','greens','onions','shrooms','fishes','plums','loaves','skulls'];
{ const c=paint(256,256,(u,v)=>{ if(v<.5)return [16,12,12]; const i=Math.floor(u*8), j=3-Math.min(3,Math.floor((v-.5)*8)), a=u*8-i, b=(v-.5)*8%1, n=j*8+i, base=hex(WCOL[n]), cl=j===3; let p=mix(mix(base,[12,10,18],.62),base,step(0,.55,b+.25*(N22(u*2,v*2)-.5))); p=mix(p,[255,240,205],step(.72,.9,b)*.3*(1-Math.abs(a-.35)*1.6));
      if(cl&&i<7&&Math.abs(((b*5)%1)-.5)>.38)p=mix(p,[14,12,18],.45); if(j===2&&(i===3||i===6)&&Math.abs(b-.6)<.07)p=mix(p,hex(0x3a2a22),.75); const g=(N50(u*3,v*3)-.5)*24; return [p[0]+g,p[1]+g,p[2]+g]; });
  const g=c.getContext('2d'); let q=4711; const rnd=()=>(q=(q*16807)%2147483647)/2147483647, css=(col,k)=>{ const r=hex(col); return `rgb(${r[0]*k|0},${r[1]*k|0},${r[2]*k|0})`; };
  const lump=(x,y,r,col,sx=1)=>{ for(const [k,d,o] of[[.22,1.18,0],[.55,1,0],[.95,.74,-.16],[1.45,.3,-.38]]){ g.fillStyle=css(col,k); g.beginPath(); g.ellipse(x+o*r,y+o*r,r*d*sx,r*d,0,0,TAU); g.fill(); } };
  HEAP.forEach((name,n)=>{ const X=(n%4)*64, Y=128+(n>>2)*64; g.save(); g.beginPath(); g.rect(X,Y,64,64); g.clip(); g.fillStyle='#120d10'; g.fillRect(X,Y,64,64); const col=[[0x8a2f22,0x9a5a2a],[0x48602e,0x63753a],[0xa8743a,0x8a5430],[0xb09a76,0x7a4a34],[0x7f93a0,0x566a7a],[0x4a2c50,0x33304e],[0xa0703c,0x7f522a],[0xb8a884,0x968464]][n], r=[6,11,6,7,5,4.5,9,8][n], sx=n===4?2.3:n===6?1.5:1;
    for(let y=-2;y<70;y+=r*1.25)for(let x=-6;x<72;x+=r*1.8*sx)lump(X+x+(rnd()-.5)*r+(y/r%2)*r*.7,Y+y+(rnd()-.5)*r*.7,r*(.8+.35*rnd()),col[rnd()*2|0],sx), n===7&&(g.fillStyle='#16100f',g.fillRect(X+x-3|0,Y+y|0,3,3),g.fillRect(X+x+2|0,Y+y|0,3,3)); g.restore(); });
  const t=texOf(c,false), glow=canvasOf(256,256), e=glow.getContext('2d'); e.globalAlpha=.24; e.drawImage(c,0,0); e.globalAlpha=1; e.drawImage(c,224,96,32,32,224,96,32,32);
  const et=texOf(glow,false); MATS.wares=mat(t,{emissive:0xffffff,emissiveMap:et,emissiveIntensity:.5,color:0xbdb0a4,roughness:.85,side:THREE.DoubleSide}); }
const ware=(name,top=1)=>{ const n=Math.max(0,WARE.indexOf(name)), i=n%8, j=n>>3; return (u,y)=>[(i+.12+.76*Math.abs(u*2-1))/8,1-(j+1-.08-.84*Math.min(1,Math.max(0,y/top)))/8]; };
const heapUV=name=>{ const n=HEAP.indexOf(name), i=n%4, j=n>>2; return [i/4+.008,.5-(j+1)/4+.008,(i+1)/4-.008,.5-j/4-.008]; };

// ---------- one stall ----------
S.stall=(trade,X,Z,ry)=>{ const b=S.bench(X,0,Z,ry), k=i=>b.seed(i+50), tone=trade==='cloth'?(k(1)<.5?2:0):trade==='pots'?(k(1)<.6?3:1):k(1)<.45?1:k(1)<.75?0:3;
  // the last patch laid, and the part of the picture it is to wear
  const wear=(key,make,[u0,v0,u1,v1])=>{ const from=b.parts[key]?b.parts[key].uv.length:0; make(); const uv=b.parts[key].uv; for(let i=from;i<uv.length;i+=2){ uv[i]=u0+(u1-u0)*uv[i]; uv[i+1]=v0+(v1-v0)*uv[i+1]; } };
  const cloth=(nu,nv,fn,rect,o)=>wear('canvas',()=>b.skin('canvas',nu,nv,fn,o),[tone/4+.002+.246*rect[0],rect[1],tone/4+.002+.246*rect[2],rect[3]]);
  const set=(name,rings,seg,x,y,z,o={})=>b.turned('wares',rings,seg,x,y,z,{uv:ware(name,o.top||rings.reduce((m,r)=>Math.max(m,r[1]),0)),...o});
  const heap=(name,w,d,x,y,z,up,tilt=0)=>wear('wares',()=>b.skin('wares',5,3,(u,v)=>{ const a=(u-.5)*w, c=(.5-v)*d, e=Math.min(1,4.2*Math.min(u,1-u,v,1-v)); return [x+a,y+up*Math.sqrt(e)*(.8+.35*k(u*31+v*7))+(.5-v)*-tilt*d,z+c]; }),heapUV(name));
  const wob=(i,a)=>(k(i)-.5)*a, F=2.52+.12*k(2), B=3.0+.35*k(3), H=.95;
  // four posts that were branches, a rail before and behind
  for(const s of[-1,1]){ b.limb('wood',[[s*2.2,0,1.02,.085],[s*2.2+wob(5+s,.1),1.3,1.0,.062],[s*2.18,F+.06,.98,.07]],5); b.limb('wood',[[s*2.2,0,-1.36,.09],[s*2.2+wob(9+s,.14),1.6,-1.38,.065],[s*2.16,B+.08,-1.36,.07]],5); b.limb('wood',[[s*2.17,F,1.62,.04],[s*2.17,(F+B)/2,-.2,.05],[s*2.17,B,-1.45,.045]],4); }
  b.limb('wood',[[-2.42,F-.02,.98,.045],[0,F-.1,.99,.055],[2.42,F,.98,.045]],4); b.limb('wood',[[-2.4,B,-1.36,.05],[0,B-.09,-1.36,.06],[2.4,B-.02,-1.36,.05]],4);
  // canvas: a lean-to that sags, or a ridge like a wagon's
  const hood=k(4)<.38, sag=(u)=>.15*Math.abs(Math.sin(u*Math.PI*3))+.05*Math.sin(u*5+k(6)*6);
  const roof=hood?(u,v)=>{ const a=v*Math.PI*.92+.06, w=(u-.5)*4.75; return [w,F-.04+Math.sin(a)*.95*(1-.06*Math.abs(Math.sin(u*Math.PI*3)))+(B-F)*.5*v,1.62*Math.cos(a)+.05]; }:(u,v)=>{ const w=(u-.5)*4.75; return [w,F+(B+.06-F)*Math.pow(v,.86)-sag(u)*Math.sin(Math.PI*Math.min(1,v+.12)),1.64-3.14*v]; };
  cloth(9,hood?7:4,roof,[0,.25,1,1]);
  const edge=(at,out,len)=>cloth(9,1,(u,v)=>{ const p=roof(u,at); return [p[0],p[1]-len*(1-v)*(.9+.2*k(u*17)),p[2]+out*(1-v)*.1]; },[0,0,1,.25]);
  edge(0,1,.46); if(!hood)edge(1,-1,.34);
  // the counter: boards of any height, a thick crooked top, cloth thrown over
  for(let i=0;i<9;i++){ const x=-2.02+i*.505, up=.8+.1*k(20+i); b.box('wood',.47,up,.05,x,up/2,1.03+.02*(i%2),{r:[0,0,wob(30+i,.035)],skip:[3,5]}); } b.box('wood',4.62,.085,.72,0,H-.03,.785,{r:[0,0,wob(11,.012)]}); for(const s of[-1,1])b.box('wood',.07,.86,.55,s*2.24,.43,.78,{skip:[2,3]});
  { const x=wob(12,1.7), w=1.5+.8*k(13); cloth(4,3,(u,v)=>{ const q=1-v; return q<.4?[x+(u-.5)*w,H+.025,.5+q*1.65]:[x+(u-.5)*w*(1+.06*q),H+.02-(q-.4)*1.05,1.165+.03*Math.sin(u*14+k(3)*5)*(q-.3)]; },[.1,0,.6,.7]); }
  // the rack behind, two shelves on uprights
  for(const s of[-1,1])b.box('wood',.09,1.85,.5,s*1.66,.92,-1.28,{skip:[2,3]}); for(const [y,d] of[[.62,.62],[1.2,.52],[1.8,.44]])b.box('wood',3.46,.06,d,0,y,-1.3,{r:[0,0,wob(y*9,.012)]});
  // light: one lantern on a hook inside, and what it throws on the paving
  const lx=(k(14)<.5?-1:1)*(1.2+.5*k(15)); b.chain([lx,F-.06,.95],[lx,F-.2,.93],0,.014,'iron',2); b.lamp(lx,F-.18,.93,.25,k(16)<.16?0x9a6cff:0xffa040); b.glow(lx*.5,.17,1.9,2.3,0xff9a42,.22,1);
  const tray=(name,x,w,up)=>{ b.box('wood',w,.17,.52,x,H+.1,.74,{r:[.2,0,0],top:[1.1,1.1],skip:[3]}); heap(name,w*.98,.52,x,H+.17,.745,up,.2); };
  const bunch=(x,name,n=4)=>{ const y=F-.12; b.limb('rope',[[x,y,.72,.01],[x,y-.2,.72,.012]],3); for(let i=0;i<n;i++){ const a=i/n*TAU+k(x*3); set(name,[[0,-.36],[.055,-.24,Math.sin(a)*.05,Math.cos(a)*.05],[.03,-.06],[.012,0]].map(r=>[r[0],r[1]+.36,r[2]||0,r[3]||0]),4,x+Math.sin(a)*.045,y-.56,.72+Math.cos(a)*.045); } };
  if(trade==='produce'){ const kind=k(40), list=kind<.36?['apples','greens','onions','plums']:kind<.62?['fishes','fishes','plums','loaves']:kind<.84?['shrooms','onions','greens','shrooms']:['loaves','apples','loaves','onions'];
    list.forEach((n,i)=>tray(n,-1.62+i*1.08+wob(41+i,.12),.84+.1*k(45+i),.13+.09*k(48+i)));
    for(const [i,x] of[[0,-1.2],[1,-.2],[2,.85]]){ heap(list[(i+1)%4],.74,.5,x,1.24,-1.28,.2); b.box('wood',.78,.15,.52,x,1.29,-1.28,{top:[1.08,1.08],skip:[2,3]}); }
    for(let i=0;i<4;i++)set(['cheese','squash','crust','squash'][i],[[.1,0],[.19,.07],[.18,.16],[.06,.22],[0,.2]],8,-1.3+i*.85,1.83,-1.3,{lump:i%2?a=>1+.1*Math.cos(a*6):undefined});
    const w=b.at([-1.05,0,-1.2]), w2=b.at([-.2,0,-1.25]); kitSack(w[0],0,w[2],.25,.56); kitSack(w2[0],0,w2[2],.23,.5); const w3=b.at([.85,0,-1.2]); kitBarrel(w3[0],0,w3[2],.27,.6,false);
    if(kind<.62&&kind>=.36){ for(let i=0;i<6;i++){ const x=-1.5+i*.36; set('fish',[[0,0],[.035,.03],[.075,.2],[.05,.38],[.02,.44],[.07,.52]],5,x,F-.72+.05*(i%2),.7,{sq:[.45,1]}); } }
    else if(kind<.84&&kind>=.62){ b.turned('toadstool',[[.12,0],[.08,.3],[.07,.62]],7,1.86,H+.02,.72,{uv:(u,y)=>[.5+.5*u,.45*Math.min(1,y)]}).turned('toadstool',[[.07,.6],[.36,.52],[.4,.58],[.3,.76],[.12,.86],[0,.87]],9,1.86,H+.02,.72,{uv:(u,y)=>[u*.5,Math.max(0,(y-.55)/.33)]}); b.glow(1.86,H+.5,.75,.9,0x6fe0b0,.2); for(const x of[-1.4,-.7,.1])bunch(x,k(x)<.5?'moss':'sage'); }
    else for(const x of[-1.5,-.9,-.2,.5,1.3])if(Math.abs(x-lx)>.3)bunch(x,['onion','garlic','moss','madder','garlic'][(x*3+7|0)%5],5); }
  else if(trade==='cloth'){ const dyes=['rmadder','rindigo','rmoss','rochre','rviolet','rbone','rblack'], dye=i=>dyes[(k(60+i)*7)|0];
    const bolt=(n,x,y,z,len,r,turn=0)=>set(n,[[r*.3,0],[r,.015],[r*1.03,len*.5],[r,len-.015],[r*.3,len]],7,x,y,z,{r:[Math.PI/2,turn,0],top:len});
    for(let i=0;i<7;i++)bolt(dye(i),-1.85+i*.36+wob(70+i,.06),H+.13+(i%2?.02:0),.46,.56,.1+.03*k(80+i),wob(90+i,.25)); for(let i=0;i<4;i++)bolt(dye(i+9),-1.65+i*.36,H+.34,.5,.5,.1,wob(99+i,.3));
    for(let y=0;y<3;y++)for(let i=0;i<9;i++){ if(k(i*7+y*3+100)<.14)continue; bolt(dye(i+y*9+20),-1.44+i*.36,[.76,1.34,1.92][y],-1.5,.42,.11); }
    // lengths hung from the back rail, and a front one to walk round
    const hang=(n,x,w,y,len,z)=>{ const fn=ware(n), from=b.parts.wares?b.parts.wares.uv.length:0; b.skin('wares',5,3,(u,v)=>[x+(u-.5)*w*(1-.12*v),y-len*(1-v),z+.06*Math.sin(u*15+x*3)*(1.1-v)]); const uv=b.parts.wares.uv; for(let i=from;i<uv.length;i+=2){ const p=fn(.5+uv[i]*.45,.12+.86*uv[i+1]); uv[i]=p[0]; uv[i+1]=p[1]; } };
    for(let i=0;i<4;i++)hang(dye(i+50),-1.62+i*1.05+wob(110+i,.2),.62,B-.12,.95+.35*k(120+i),-1.02); hang(dye(61),lx>0?-1.75:1.75,.5,F-.14,1.3,.62);
    // a row of masks, on every third draper's front beam
    if(k(130)<.36)for(let i=0;i<4;i++){ const x=-.95+i*.55; if(Math.abs(x-lx)<.3)continue; b.limb('rope',[[x,F-.1,.8,.01],[x,F-.24,.8,.01]],3); b.face(['bone','carved','brass','bone'][i],.17,x,F-.42,.8,{sad:[-.5,.8,.1,1][i],r:[.1,wob(131+i,.5),0]}); }
    else for(let i=0;i<3;i++){ const x=.2+i*.5; set('hide',[[.1,0],[.13,.08],[.05,.2],[.09,.26]],6,x,F-.42,.72,{sq:[1,.5]}); } }
  else { const glaze=['clay','teal','sage','slip','soot','blue','rust','copper'], g=i=>glaze[(k(i)*8)|0];
    const jar=(n,x,y,z,s)=>set(n,[[.09*s,0],[.17*s,.1*s],[.2*s,.24*s],[.14*s,.38*s],[.07*s,.44*s],[.1*s,.5*s],[.07*s,.5*s],[.05*s,.4*s]],9,x,y,z,{top:.5*s}), bowl=(n,x,y,z,s)=>set(n,[[.07*s,0],[.09*s,.02*s],[.19*s,.12*s],[.17*s,.12*s],[.05*s,.04*s],[0,.04*s]],9,x,y,z,{top:.13*s}), jug=(n,x,y,z,s)=>{ jar(n,x,y,z,s*.9); b.limb('wares',[[x+.17*s,y+.16*s,z,.02],[x+.29*s,y+.28*s,z,.022],[x+.1*s,y+.42*s,z,.02]],4); const uv=b.parts.wares.uv, f=ware(n)(.6,.6); for(let i=uv.length-30;i<uv.length;i+=2){ uv[i]=f[0]; uv[i+1]=f[1]; } };
    for(let i=0;i<6;i++){ const x=-1.9+i*.72+wob(140+i,.14), t=k(150+i); if(t<.4)jar(g(160+i),x,H+.02,.72,1+.35*k(170+i)); else if(t<.7){ for(let j=0;j<3;j++)bowl(g(180+i),x,H+.02+j*.075,.78,1.1-.05*j); } else jug(g(190+i),x,H+.02,.74,1); }
    for(let y=0;y<3;y++)for(let i=0;i<6;i++){ const x=-1.4+i*.56, t=k(200+i+y*9); if(t<.12)continue; if(y===1&&t>.72){ for(let j=0;j<3;j++)set('vial',[[.035,0],[.06,.04],[.055,.12],[.02,.16],[.025,.21],[0,.21]],6,x-.13+j*.13,1.23,-1.2); b.glow(x,1.34,-1.15,.55,0x8a5cff,.22); } else (t<.5?jar:t<.7?jug:bowl)(g(230+i+y*7),x,[.65,1.23,1.83][y],-1.3,(y?.8:1)*(.85+.3*t)); }
    for(const x of[-1.15,-.35,.5])jar(g(260+x*9),x,0,-1.15,1.25);
    for(let i=0;i<4;i++){ const x=-1.4+i*.62; if(Math.abs(x-lx)<.28)continue; b.limb('iron',[[x,F-.1,.72,.01],[x,F-.24,.72,.012]],3); set(['copper','pewter','soot','copper'][i],[[.02,0],[.15,.02],[.16,.09],[.13,.09],[.11,.04]],8,x,F-.42,.72,{r:[1.25,0,0],top:.1}); } }
  b.done(); };
if(CINDER_MARKET.byTrade){ let n=0; for(const trade in CINDER_MARKET.byTrade)for(const p of CINDER_MARKET.byTrade[trade]){ S.stall(trade,p.x,p.z,p.ry); n++; } R.stalls=n; }
