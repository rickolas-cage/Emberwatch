// ---- the arm ------------------------------------------------------------------------------------
// A gauntlet of blued plate over leather, a flared cuff and a dark sleeve. The right is
// built round a stick held at the origin: fingers run to -z, the thumb's side is +y and the
// back of the hand +x. The left is the same one in a mirror. Every finger joint is a bone.
const K_=LOOK.handkit, rad=Math.PI/180;
const STEEL=0xaeb4c6, DARKSTEEL=0x6f7690, BRASS=0xc08a3e, HIDE=0x4a3226, WOOL=0x2a2340, EDGE=0xe4e8f6;
const under=(u,t,ny)=>.62+.38*(ny*.5+.5);
const FING=[[.041,-.047,.0152,[.045,.031,.029]],[.0143,-.052,.0158,[.049,.035,.031]],[-.0125,-.049,.0152,[.045,.032,.029]],[-.0375,-.041,.0132,[.036,.026,.025]]];
const KX=.037, WRIST=[.031,0,.080], THUMB=[.012,.041,.040], TLEN=[.036,.036,.032];
// o: steel, the colour of the plate; matt, if it is no longer steel; wool, of the sleeve; bare, the colour of the fingers if
// they have come through the glove; naked, no glove at all.
function buildArm(o={}){
  const b=K_.bench(), pale=o.bare, ST=o.steel||STEEL, nude=o.naked, nail=nude?0xd8b49a:0x120c14, MT=o.matt?'bone':'plate', SH=o.matt?.10:.88, SJ=o.matt?.10:.95, JT=o.matt?0xe6d9b8:EDGE;
  // palm and its three lames
  b.loft([[-.055,KX-.001,.001,.013,.047],[-.045,KX-.002,.001,.019,.053],[-.01,.034,0,.0225,.055],[.035,.032,0,.022,.049],[.07,.031,0,.024,.040],[.09,.031,0,.026,.037]],12,{bone:1,tile:nude?'skin':'leather',c:nude?pale:HIDE,sq:2.8,rep:2,cap0:true,shade:under});
  if(nude)b.loft([[.05,.030,0,.024,.041],[.10,.031,.001,.0245,.032],[.15,.031,.001,.029,.034],[.22,.031,.001,.036,.041]],12,{bone:1,tile:'skin',c:pale,shade:under});
  const lame=(z0,z1,x,rx0,ry0,rx1,ry1,tile,c,extra={})=>b.loft([[z0,x,0,rx0-.004,ry0-.003],[z0+.002,x,0,rx0+.0015,ry0+.001],[z0+.009,x,0,rx0,ry0],[(z0+z1)/2,x,0,(rx0+rx1)/2+.0025,(ry0+ry1)/2+.001],[z1,x,0,rx1,ry1]],12,{bone:1,arc:[-96*rad,96*rad],sq:2.5,tile,c,shine:SH,shade:u=>.72+.28*Math.sin(u*Math.PI),...extra});
  if(!nude){ lame(.034,.088,.031,.030,.052,.031,.043,MT,ST); lame(-.006,.044,.032,.031,.058,.0295,.052,MT,ST); lame(-.058,.006,.034,.026,.057,.0305,.0585,'engraved',ST); }
  // knuckles: a cop on each, and a little brass
  FING.forEach(([y,z,r,L],f)=>{ const B=2+f*3;
    b.ball(r*(nude?1.02:1.16),KX+(nude?.001:.004),y,z,{bone:1,tile:nude?'skin':'plate',c:nude?pale:JT,shine:nude?0:SJ,n:5,seg:8});
    L.forEach((l,k)=>{ const q=r*(1-.13*k), e=r*(1-.13*(k+1)), last=k===2;
      b.loft(last?[[-l*.96,-.003,0,.001,.001],[-l*.8,-.002,0,e*.55,e*.6],[-l*.4,-.001,0,e*.86,e*.86],[.002,0,0,q*.86,q*.88]]:[[-l,0,0,e*.84,e*.86],[-l*.5,0,0,q*.8,q*.84],[.002,0,0,q*.86,q*.88]],7,{bone:B+k,tile:nude?'skin':pale?'flesh':'leather',c:pale||0x3a2820,shade:under});
      if(pale){ if(last)b.loft([[-l*(nude?1.0:1.5),-.002,0,.0008,.0008],[-l*.95,.001,0,e*.32,e*.5],[-l*.6,.003,0,e*.55,e*.6]],6,{bone:B+k,tile:'plain',c:nail,shine:.3}); }
      else { b.loft(last?[[-l*1.1,-.001,0,.0012,.0012],[-l*.86,.0005,0,e*.72,e*.74],[-l*.4,.001,0,e*1.05,e*1.03],[.004,.001,0,q*1.1,q*1.06]]:[[-l+.005,.001,0,e*1.04,e*1.03],[-l*.55,.0012,0,q*.98,q*1.0],[.003,.001,0,q*1.12,q*1.08],[.0055,.001,0,q*.9,q*.9]],8,{bone:B+k,arc:[-112*rad,112*rad],tile:MT,c:ST,shine:SH,shade:u=>.66+.34*Math.sin(u*Math.PI)}); }
      if(!last)b.ball(e*(pale?.93:1.14),.0015,0,-l,{bone:B+k,tile:pale?'skin':'plate',c:pale||JT,shine:pale?0:SJ,n:4,seg:7}); }); });
  // thumb
  b.ball(.0225,.017,.034,.040,{bone:1,tile:nude?'skin':'leather',c:nude?pale:HIDE,shade:under});
  TLEN.forEach((l,k)=>{ const q=.0178-.002*k, e=q-.002, last=k===2, B=14+k;
    b.loft(last?[[-l*.96,0,0,.001,.001],[-l*.75,0,0,e*.7,e*.72],[.002,0,0,q*.9,q*.9]]:[[-l,0,0,e*.88,e*.88],[.002,0,0,q*.92,q*.92]],7,{bone:B,tile:nude?'skin':pale?'flesh':'leather',c:pale||0x3a2820,shade:under});
    if(!pale)b.loft(last?[[-l*1.08,0,0,.0012,.0012],[-l*.8,.0005,0,e*.8,e*.8],[.004,.001,0,q*1.12,q*1.08]]:[[-l+.005,.001,0,e*1.05,e*1.04],[.003,.001,0,q*1.12,q*1.08],[.0055,.001,0,q*.9,q*.9]],8,{bone:B,arc:[-112*rad,112*rad],tile:MT,c:ST,shine:SH,shade:u=>.66+.34*Math.sin(u*Math.PI)});
    else if(last)b.loft([[-l*1.2,0,0,.001,.001],[-l*.6,.003,0,e*.5,e*.6]],6,{bone:B,tile:'plain',c:nail,shine:.3});
    if(!last)b.ball(e*1.12,.001,0,-l,{bone:B,tile:pale?'skin':'plate',c:pale||JT,shine:pale?0:SJ,n:4,seg:7}); });
  if(!nude){
  // the cuff: a bell that runs back to a point over the forearm, a rolled rim, dark inside
  const back=(p,a,t)=>{ const k=Math.max(0,t-.25)/.75; p[2]+=k*(.030*Math.cos(a)+.012*Math.cos(a*3)); };
  b.loft([[-.012,0,0,.030,.040],[-.006,0,0,.034,.044],[.0,0,0,.0335,.0435],[.02,0,0,.0345,.043]],14,{bone:0,sq:2.3,tile:'brass',c:BRASS,shine:.8,rep:4});
  b.loft([[.014,0,0,.037,.0455],[.018,0,0,.039,.047],[.055,0,0,.043,.051],[.105,0,0,.057,.064],[.142,0,0,.074,.080]],18,{bone:0,sq:2.2,tile:'engraved',c:ST,shine:SH,rep:4,v0:.04,v1:.96,warp:(p,a,t)=>{ back(p,a,t); const r=1+.10*Math.pow(Math.max(0,Math.cos(a)),14); p[0]*=r; },shade:(u,t,ny)=>.8+.2*t});
  b.loft([[.137,0,0,.0725,.0785],[.139,0,0,.078,.084],[.146,0,0,.082,.088],[.155,0,0,.0815,.0875],[.159,0,0,.076,.082],[.155,0,0,.071,.077]],18,{bone:0,sq:2.2,tile:'brass',c:BRASS,shine:.85,rep:8,warp:(p,a)=>{ back(p,a,1); const r=1+.10*Math.pow(Math.max(0,Math.cos(a)),14); p[0]*=r; }});
  b.loft([[.155,0,0,.0715,.0775],[.09,0,0,.047,.052]],18,{bone:0,sq:2.2,tile:'leather',c:0x1c1220,warp:(p,a,t)=>{ if(t<.5)back(p,a,1); }});
  for(let i=0;i<8;i++){ const a=(i+.5)/8*Math.PI*2, k=.030*Math.cos(a)+.012*Math.cos(a*3); b.ball(.0055,Math.cos(a)*.066,Math.sin(a)*.0725,.124+k*.8,{bone:0,tile:'plain',c:0xf2d79a,shine:.7,n:3,seg:6}); }
  }
  // the sleeve: two folds of dark wool, strapped
  b.loft([[.085,0,0,nude?.040:.044,nude?.044:.049],[.13,.001,0,.050,.055],[.165,.002,.001,.0465,.052],[.20,.002,0,.056,.061],[.235,.003,.002,.0515,.057],[.29,.004,0,.062,.066],[.34,.004,0,.059,.064],[.42,.005,0,.070,.074],[.62,.008,0,.082,.086]],12,{bone:0,tile:'cloth',c:o.wool||WOOL,rep:2,shade:(u,t,ny)=>(.55+.45*(ny*.5+.5))*(.8+.2*Math.sin(t*19)),lump:(a,t)=>1+.05*Math.sin(a*3+t*9)});
  for(const z of [.245]){ b.loft([[z,.003,.001,.0555,.0605],[z+.003,.003,.001,.0595,.0645],[z+.021,.003,.001,.0605,.0655],[z+.024,.003,.001,.0565,.0615]],12,{bone:0,tile:'leather',c:0x5a3a26,rep:4,shade:under}); b.block(.012,.034,.030,.0625,.004,z+.012,{bone:0,tile:'brass',c:BRASS,shine:.85}); }
  return b.geo(); }
// spread; index, middle, ring, little finger (three joints each); thumb: swing, lift, two
// curls, and a roll that brings it round to meet the fingers
const POSE={
  rest: [.05, .42,.55,.35, .50,.62,.4, .58,.68,.45, .66,.72,.5, .35,.55,.30,.35],
  grip: [0,   1.22,1.42,.85, 1.26,1.45,.85, 1.28,1.45,.85, 1.26,1.40,.85, 1.50,.42,.72,.72,3.0],
  fist: [0,   1.42,1.62,1.1, 1.45,1.62,1.1, 1.46,1.62,1.1, 1.42,1.6,1.1, .50,.58,.55,.45],
  claw: [.22, .06,.62,.55, -.02,.58,.52, .02,.62,.55, .12,.70,.6, .05,.80,.25,.45],
  cup:  [.10, .42,.42,.3, .40,.42,.3, .42,.45,.3, .5,.48,.32, .45,.75,.2,.3],
  thrust:[.32,-.22,.18,.16, -.26,.14,.14, -.22,.18,.16, -.14,.26,.2, -.25,1.05,.05,.12],
  point:[.04, .02,.06,.05, 1.3,1.5,1.0, 1.35,1.55,1.0, 1.3,1.5,1.0, 1.1,.1,.6,.6],
  sign: [.10, .05,.10,.08, .02,.10,.08, 1.25,1.5,1.0, 1.3,1.5,1.0, 1.15,.2,.7,.5]
};
const V=()=>new THREE.Vector3(), M=()=>new THREE.Matrix4();
const x_=V(),y_=V(),z_=V(),t_=V(),m1=M(),m2=M(),m3=M(),mp=M();
const mirrored=g=>{ const q=new THREE.BufferGeometry(); for(const k in g.attributes)q.setAttribute(k,g.attributes[k]); const i=g.index.array.slice(); for(let k=0;k<i.length;k+=3){ const t=i[k]; i[k]=i[k+1]; i[k+1]=t; } return q.setIndex(new THREE.BufferAttribute(i,1)); };
class Arm{
  constructor(side,geo,o={}){ this.side=side; const g=geo; this.geo=side<0?mirrored(g):g;
    this.mat=K_.material(true,o); this.mesh=new THREE.Mesh(this.geo,this.mat); this.mesh.frustumCulled=false; this.mesh.renderOrder=20; this.mesh.receiveShadow=true;
    this.now=POSE.rest.slice(); this.want=POSE.rest; this.rate=9; this.pos=V(); this.f=V().set(0,0,-1); this.p=V().set(-side,0,0); this.elbow=V().set(side*.52,-.75,.12); this.root=M(); this.tremble=0; }
  wear(geo){ this.mesh.geometry=this.geo=this.side<0?mirrored(geo):geo; }
  pose(name,rate){ this.want=typeof name==='string'?POSE[name]:name; if(rate)this.rate=rate; }
  // An open hand: which way the fingers run and which way the palm looks.
  open(px,py,pz,f,p){ this.pos.set(px,py,pz); z_.copy(f).normalize().negate(); x_.copy(p).addScaledVector(z_,-p.dot(z_)).normalize().negate(); y_.crossVectors(z_,x_); if(this.side<0)y_.negate(); this.root.makeBasis(x_,y_,z_).setPosition(this.pos); }
  // A closed one, round something that runs along `axis` (the thumb's way): the wrist
  // turns to wherever the elbow is, as a wrist does.
  hold(px,py,pz,axis,turn=0){ this.pos.set(px,py,pz); y_.copy(axis).normalize(); z_.copy(this.elbow).sub(this.pos); z_.addScaledVector(y_,-z_.dot(y_)).normalize(); if(turn)z_.applyAxisAngle(y_,turn); x_.crossVectors(y_,z_); if(this.side<0)x_.negate(); this.root.makeBasis(x_,y_,z_).setPosition(this.pos); }
  finish(t,dt){ const a=this.now,w=this.want,k=1-Math.exp(-this.rate*dt), B=this.mat.bones, S=this.side; for(let i=0;i<18;i++)a[i]=(a[i]||0)+((w[i]||0)-(a[i]||0))*k;
    B[1].copy(this.root);
    const tr=this.tremble; let q=1;
    for(let f=0;f<4;f++){ const [y,z,,L]=FING[f], i=2+f*3, live=Math.sin(t*1.3+f*1.1)*.025+(tr?Math.sin(t*31+f*2.4)*.05*tr:0); m1.makeRotationFromEuler(eu.set((1.5-f)*a[0]*.42,a[q]+live,0,'XYZ')).setPosition(KX,y,z); mp.multiplyMatrices(this.root,m1); B[i].copy(mp); q++;
      for(let j=0;j<2;j++){ m1.makeRotationY(a[q]+live*.7).setPosition(0,0,-L[j]); mp.multiply(m1); B[i+1+j].copy(mp); q++; } }
    m1.makeRotationFromEuler(eu.set(a[14],a[13],a[17],'YXZ')).setPosition(THUMB[0],THUMB[1],THUMB[2]); mp.multiplyMatrices(this.root,m1); B[14].copy(mp); for(let j=0;j<2;j++){ m1.makeRotationY(a[15+j]).setPosition(0,0,-TLEN[j]); mp.multiply(m1); B[15+j].copy(mp); }
    // the forearm, from the wrist back to the elbow, rolling with the hand
    t_.set(WRIST[0],WRIST[1],WRIST[2]).applyMatrix4(this.root); z_.copy(this.elbow).sub(t_).normalize(); x_.setFromMatrixColumn(this.root,0); x_.addScaledVector(z_,-x_.dot(z_)).normalize(); y_.crossVectors(z_,x_); if(S<0)y_.negate(); B[0].makeBasis(x_,y_,z_).setPosition(t_); }
}
const eu=new THREE.Euler();
LOOK.arms={buildArm,Arm,POSE,FING,KX,THUMB,TLEN};
