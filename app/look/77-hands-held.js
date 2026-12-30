// ---- what goes in them ---------------------------------------------------------------------------
// Everything held is built round the grip, running up +y, its edge toward +z. Big, tapered,
// a little crooked, and used.
const HB=LOOK.handkit, UP_=HB.set(0,0,0,-Math.PI/2), FLAT=HB.set(0,0,0,0,-Math.PI/2,0), D=Math.PI/180;
const ash=0x6b4a2e, oak=0x4c3220, steel=0xb2b8c8, bright=0xf0f3ff, iron=0x5b5e70, brass=0xc48e42, bronze=0x9a6a34, hide=0x54361f, oxblood=0x5c2028, bone=0xcbb994;
const shadeUp=(u,t,ny)=>.66+.34*(ny*.5+.5), sq=THREE.MathUtils.lerp;
const up=(b,rings,seg,o)=>b.loft(rings,seg,{m:UP_,...o});
// a crooked stick: from y0 to y1, radii given by a few stops, wandering as it goes
const stick=(b,y0,y1,stops,wob,o={})=>{ const n=o.n||12, q=[]; for(let i=0;i<=n;i++){ const t=i/n, y=y0+(y1-y0)*t, k=t*(stops.length-1), j=Math.min(stops.length-2,Math.floor(k)), r=sq(stops[j],stops[j+1],k-j), off=Math.abs(y)<.07?.15:Math.min(1,Math.abs(y)*3); q.push([y,Math.sin(y*7+(o.ph||0))*wob*off,Math.cos(y*5.3+(o.ph||0)*2)*wob*off,r,r*(o.flat||.94)]); } return up(b,q,o.seg||8,{tile:'wood',c:ash,rep:2,shade:shadeUp,...o}); };
const band=(b,y,r,h,o={})=>up(b,[[y-h/2,o.x||0,o.y||0,r*.92,r*.92],[y-h/2+h*.12,o.x||0,o.y||0,r,r],[y+h/2-h*.12,o.x||0,o.y||0,r,r],[y+h/2,o.x||0,o.y||0,r*.92,r*.92]],o.seg||9,{tile:'iron',c:iron,shine:.7,rep:2,...o});
const spike=(b,m,r,l,o={})=>b.loft([[0,0,0,r,r],[l*.25,0,0,r*.8,r*.8],[l,0,0,.0006,.0006]],o.seg||5,{m,tile:'plain',c:steel,shine:.85,...o});
const wrap=(b,y0,y1,r,o={})=>up(b,[[y0-.004,0,0,r*.8,r*.8],[y0,0,0,r*1.12,r*1.12],[y0+.012,0,0,r,r],[(y0+y1)/2,0,0,r*1.05,r*1.05],[y1-.012,0,0,r,r],[y1,0,0,r*1.12,r*1.12],[y1+.004,0,0,r*.8,r*.8]],9,{tile:'wrap',c:hide,rep:2,shade:shadeUp,...o});
const MAKE={
  fists(){},
  // Ash root with the bark on, swollen like a bad knee, and everything the saddler had left over driven into it.
  cudgel(b){ stick(b,-.13,.42,[.026,.021,.022,.026,.034],.006); wrap(b,-.075,.085,.0255); band(b,-.125,.031,.02,{tile:'brass',c:brass});
    up(b,[[.38,.004,0,.032,.030],[.45,.006,.004,.050,.047],[.52,0,.007,.066,.060],[.60,-.006,.004,.076,.071],[.68,-.004,-.003,.072,.069],[.735,.002,-.002,.052,.050],[.76,.004,0,.022,.020],[.763,.004,0,.001,.001]],10,{tile:'wood',c:0x7a5636,rep:2,shade:shadeUp,lump:(a,t)=>1+.10*Math.sin(a*3+t*7)+.06*Math.sin(a*5-t*11)});
    band(b,.475,.062,.032); band(b,.655,.081,.030);
    for(let i=0;i<9;i++){ const a=i*2.4, y=.525+(i%3)*.043, r=.066; spike(b,HB.set(Math.cos(a)*r,y,Math.sin(a)*r,0,Math.PI/2-a,0).multiply(HB.set(0,0,0,(i%2-.5)*.3)),.0095,.046+.012*(i%3),{c:i%4?steel:0x8c5a3a}); }
    b.block(.03,.05,.006,.0,.42,.034,{m:HB.set(.02,0,0,0,.6,.35),tile:'cloth',c:oxblood,edge:.1}); },
  // Broad as a door, and it has been sharpened by somebody in a hurry.
  cleaver(b){ up(b,[[-.105,0,0,.018,.022],[-.095,0,0,.026,.031],[-.075,0,-.002,.021,.026],[-.02,0,0,.019,.023],[.05,0,.001,.0215,.026],[.075,0,0,.023,.028]],9,{tile:'bone',c:bone,sq:2.6,rep:2,shade:shadeUp,caps:true}); band(b,-.03,.0235,.007,{tile:'brass',c:brass,shine:.8}); band(b,.03,.0245,.007,{tile:'brass',c:brass,shine:.8});
    up(b,[[.072,0,0,.024,.032],[.082,0,-.002,.030,.040],[.105,0,-.006,.027,.042],[.118,0,-.008,.016,.040]],10,{tile:'brass',c:brass,shine:.8,sq:3,caps:true});
    const o=[[-.045,.105],[.022,.105],[.040,.140],[.112,.152],[.138,.20],[.141,.30],[.137,.40],[.124,.47],[.096,.528],[.045,.508],[-.028,.512],[-.052,.49],[-.046,.38],[-.052,.24]];
    b.plate(o,.017,{m:FLAT,tile:'blade',c:0x9aa0b2,shine:.8,edge:bright,edgeShine:.95,bevel:.03,keen:p=>p[0]>.09?1:.22,shade:(u,v)=>.74+.3*u});
    b.block(.0205,.020,.30,0,0,0,{m:HB.set(0,.34,-.037,-Math.PI/2),tile:'iron',c:iron,shine:.6}); for(const y of [.18,.46])b.ball(.012,0,y,-.030,{tile:'brass',c:brass,shine:.8,n:4});
    b.loft([[-.0115,0,0,.021,.021],[.0115,0,0,.021,.021]],9,{m:HB.set(0,.455,.045,0,Math.PI/2),tile:'plain',c:0x0c0b12,caps:true,capShade:.6}); b.loft([[-.0105,0,0,.027,.027],[.0105,0,0,.027,.027]],9,{m:HB.set(0,.455,.045,0,Math.PI/2),tile:'plate',c:steel,shine:.8,caps:false}); },
  // A river tool. The rust is the river's; the notches are somebody's.
  boathook(b){ stick(b,-.95,1.34,[.021,.024,.022,.022,.025,.023,.027],.013,{n:22,c:0x5f5140}); wrap(b,-.09,.10,.027); wrap(b,.36,.50,.0275); up(b,[[1.12,.006,.004,.030,.030],[1.16,.006,.004,.034,.034],[1.26,.006,.004,.033,.033],[1.30,.004,.004,.029,.029]],9,{tile:'rope',c:0xa8926a,rep:2,shade:shadeUp}); band(b,-.93,.03,.05);
    up(b,[[1.28,0,0,.030,.030],[1.31,0,0,.040,.040],[1.36,0,0,.036,.036],[1.40,0,0,.028,.028],[1.52,.002,0,.020,.022],[1.66,0,0,.011,.013],[1.76,0,0,.0008,.0008]],8,{tile:'iron',c:0x84889c,shine:.75,rep:2});
    b.plate([[.0,1.365],[.055,1.375],[.115,1.355],[.158,1.300],[.165,1.225],[.140,1.160],[.108,1.135],[.118,1.180],[.124,1.235],[.106,1.285],[.070,1.313],[.0,1.318]],.032,{m:FLAT,tile:'iron',c:0x8a8ea2,shine:.8,edge:bright,edgeShine:.9,bevel:.013}); b.plate([[-.0,1.40],[-.062,1.455],[-.075,1.44],[-.04,1.372],[0,1.35]],.026,{m:FLAT,tile:'iron',c:0x8a8ea2,shine:.8,edge:bright,bevel:.01});
    b.block(.012,.10,.004,.03,1.10,.02,{m:HB.set(0,0,0,0,0,.1),tile:'cloth',c:0x3d5a52}); b.block(.010,.14,.004,.034,1.07,-.01,{m:HB.set(0,0,0,0,0,.16),tile:'cloth',c:0x34504a}); },
  // Northwatch issue: a crescent as long as your arm, a beak behind it, and the Watch's red.
  halberd(b){ stick(b,-.98,1.30,[.024,.026,.025,.025,.026,.026,.028],.006,{n:18,c:oak,flat:1.1}); wrap(b,-.09,.10,.0285,{c:oxblood}); wrap(b,.38,.52,.029,{c:oxblood}); band(b,-.95,.034,.08,{tile:'brass',c:brass});
    for(const s of [-1,1])b.block(.006,.36,.026,s*.0265,1.02,0,{tile:'iron',c:iron,shine:.7}); band(b,.86,.036,.026,{tile:'brass',c:brass,shine:.8});
    up(b,[[1.18,0,0,.030,.034],[1.21,0,0,.042,.050],[1.25,0,0,.036,.044],[1.47,0,0,.034,.042],[1.51,0,0,.042,.050],[1.54,0,0,.030,.034],[1.60,0,0,.022,.030],[1.72,0,0,.020,.034],[1.80,0,0,.012,.022],[1.98,0,0,.0008,.0008]],8,{tile:'plate',c:steel,shine:.88,sq:2.4,rep:2});
    b.plate([[.03,1.30],[.085,1.285],[.150,1.205],[.205,1.115],[.262,1.185],[.292,1.28],[.300,1.375],[.290,1.475],[.258,1.575],[.200,1.655],[.150,1.555],[.085,1.47],[.03,1.455]],.030,{m:FLAT,tile:'engraved',c:0xa6acc0,shine:.85,edge:bright,edgeShine:.97,bevel:.042,keen:p=>p[0]>.19?1:.25});
    b.plate([[-.03,1.44],[-.075,1.452],[-.150,1.42],[-.205,1.335],[-.160,1.365],[-.10,1.355],[-.03,1.315]],.030,{m:FLAT,tile:'plate',c:steel,shine:.88,edge:bright,edgeShine:.95,bevel:.014});
    for(let i=0;i<7;i++){ const a=i/7*6.283; b.loft([[0,0,0,.010,.006],[.07,.004,0,.014,.007],[.15+.03*(i%3),.0,0,.003,.003]],5,{m:HB.set(Math.cos(a)*.034,1.165,Math.sin(a)*.034,Math.PI/2+Math.sin(a)*.2,0,Math.cos(a)*.18),tile:'cloth',c:i%2?0x7a2630:0x561a26,shade:(u,t)=>1.1-.5*t}); } },
  // A whole bell on the end of a beam. It was cast for this and not for ringing.
  bellhammer(b){ up(b,[[-.30,0,0,.030,.030],[-.2,0,0,.026,.026],[0,0,0,.0245,.0245],[.3,0,0,.027,.027],[.62,0,0,.032,.032]],8,{tile:'iron',c:0x4c4f62,shine:.55,rep:2}); wrap(b,-.10,.11,.030,{c:0x3a2c44}); wrap(b,.27,.43,.031,{c:0x3a2c44}); band(b,-.30,.042,.05,{tile:'brass',c:brass,shine:.8}); b.ball(.036,0,-.345,0,{m:null,tile:'brass',c:brass,shine:.85,n:6});
    b.block(.13,.155,.15,0,.70,0,{tile:'iron',c:0x5a5d72,shine:.7}); for(const s of [-1,1])for(const y of [.655,.745])b.ball(.013,s*.064,y,.045,{tile:'plain',c:0xf2d79a,shine:.8,n:4}); band(b,.605,.048,.05,{tile:'brass',c:brass,shine:.8});
    const bell=[[-.20,0,0,.060,.060],[-.19,0,0,.078,.078],[-.13,0,0,.088,.088],[-.06,0,0,.095,.095],[.04,0,0,.104,.104],[.11,0,0,.121,.121],[.17,0,0,.148,.148],[.205,0,0,.168,.168],[.22,0,0,.172,.172],[.232,0,0,.166,.166],[.232,0,0,.140,.140],[.15,0,0,.10,.10],[.02,0,0,.08,.08]];
    b.loft(bell,16,{m:HB.set(0,.70,.03),tile:'brass',c:0xb27c3a,shine:.86,rep:4,cap0:true,shade:(u,t,ny)=>(.72+.28*(ny*.5+.5))*(t>.8?.25:1)}); for(const [z,r] of [[-.115,.0935],[.02,.106],[.135,.134]])b.loft([[z-.010,0,0,r*.97,r*.97],[z-.006,0,0,r+.006,r+.006],[z+.006,0,0,r+.009,r+.009],[z+.011,0,0,r*1.0,r*1.0]],16,{m:HB.set(0,.70,.03),tile:'brass',c:0xe0aa58,shine:.9,rep:4});
    for(let i=0;i<8;i++){ const a=i/8*6.283; b.block(.020,.034,.012,0,0,0,{m:HB.set(Math.sin(a)*.112,.70+Math.cos(a)*.112,.105,0,0,-a),tile:'crystal',c:0xffc46a,glow:.75,edge:.1}); }
    b.loft([[.05,0,0,.012,.012],[.17,0,0,.02,.02],[.20,0,0,.042,.042],[.235,0,0,.046,.046],[.262,0,0,.02,.02]],9,{m:HB.set(0,.70,.03),tile:'iron',c:0x6a6d80,shine:.7,cap1:true}); },
  // Walnut, brass, and a bow no longer than your forearm.
  handbow(b){ b.loft([[-.13,0,.050,.018,.026],[-.10,0,.042,.024,.036],[-.05,0,.018,.021,.030],[.02,0,.004,.022,.027],[.10,0,.002,.028,.031],[.30,0,0,.034,.030],[.42,0,0,.036,.028],[.455,0,0,.028,.022]],10,{m:HB.set(0,0,0,-Math.PI/2),tile:'wood',c:0x6a3c22,sq:2.8,rep:2,caps:true,shade:shadeUp});
    b.block(.036,.40,.008,0,.25,.030,{tile:'brass',c:brass,shine:.85}); b.block(.012,.42,.012,0,.25,.035,{tile:'plain',c:0x1a1218}); band(b,.40,.044,.03,{tile:'brass',c:brass,shine:.85}); b.block(.05,.03,.05,0,.185,.03,{tile:'iron',c:iron,shine:.75}); b.loft([[0,0,0,.006,.005],[.05,0,.012,.006,.005],[.10,0,.002,.004,.004]],6,{m:HB.set(0,.06,-.045,-Math.PI*.42),tile:'iron',c:iron,shine:.7});
    const pts=[]; for(let i=0;i<=8;i++){ const u=i/4-1; pts.push([u*.275,.455-.085*u*u-(Math.abs(u)>.9?-.02:0)]); } for(let i=0;i<8;i++){ const [x0,y0]=pts[i],[x1,y1]=pts[i+1], l=Math.hypot(x1-x0,y1-y0), a=Math.atan2(y1-y0,x1-x0), k0=1-Math.abs(i/4-1)*.55, k1=1-Math.abs((i+1)/4-1)*.55; b.loft([[-l*.04,0,0,.014*k0,.024*k0],[l*1.04,0,0,.014*k1,.024*k1]],8,{m:HB.set(x0,y0,.022).multiply(new THREE.Matrix4().makeRotationZ(a)).multiply(HB.set(0,0,0,0,Math.PI/2,0)),tile:'plate',c:steel,shine:.88,sq:3,caps:true}); }
    for(const s of [-1,1])b.ball(.013,s*.272,.392,.022,{tile:'brass',c:brass,shine:.85,n:4}); b.loft([[-.05,0,0,.006,.022],[.0,0,0,.006,.026]],8,{m:HB.set(0,.50,.02,Math.PI/2),tile:'iron',c:iron,shine:.7,caps:true}); },
  string1(b){ b.loft([[-.5,0,0,.0035,.0035],[.5,0,0,.0035,.0035]],5,{m:HB.set(0,0,0,0,Math.PI/2),tile:'rope',c:0xe8dcb8,rep:2}); },
  bolt(b){ up(b,[[.17,0,0,.0075,.0075],[.47,0,0,.0075,.0075]],6,{m:HB.set(0,0,.052,-Math.PI/2),tile:'wood',c:0x9a7a4c,caps:true}); spike(b,HB.set(0,.465,.052,-Math.PI/2),.015,.075); for(const a of [0,2.1,4.2])b.block(.002,.09,.026,0,0,0,{m:HB.set(Math.sin(a)*.014,.215,.052+Math.cos(a)*.014,0,a,0),tile:'cloth',c:0x9a2f2c,edge:.05}); },
  // The reel it hangs from: brass cheeks, a bone spool, and thread that is not thread.
  plumb(b){ b.loft([[-.045,0,0,.012,.012],[.12,0,0,.012,.012]],8,{m:HB.set(0,-.02,0,-Math.PI/2),tile:'bone',c:bone,caps:true}); for(const y of [.035,.105]){ up(b,[[y-.006,0,0,.048,.048],[y-.003,0,0,.055,.055],[y+.003,0,0,.055,.055],[y+.006,0,0,.048,.048]],14,{tile:'brass',c:brass,shine:.88,caps:true}); }
    up(b,[[.041,0,0,.036,.036],[.070,0,0,.040,.040],[.099,0,0,.036,.036]],12,{tile:'rope',c:0xb8a0ff,glow:.35,rep:2}); band(b,-.055,.022,.02,{tile:'brass',c:brass,shine:.85}); b.ball(.02,0,.125,0,{tile:'crystal',c:0xc7b2ff,glow:.7,n:5}); },
  // The walking staff: root wood that grew round what it holds.
  staff(b){ stick(b,-1.05,.40,[.017,.021,.023,.021,.022,.026,.030],.012,{n:20,c:0x5a4032}); wrap(b,-.095,.105,.0275,{c:0x4a2f4a}); up(b,[[-1.05,0,0,.03,.03],[-.95,0,0,.027,.027]],8,{tile:'brass',c:brass,shine:.8});
    band(b,.135,.031,.018,{tile:'brass',c:brass,shine:.85}); band(b,.36,.036,.022,{tile:'brass',c:brass,shine:.85});
    up(b,[[.34,.002,0,.028,.028],[.39,0,0,.037,.034],[.42,0,0,.034,.036],[.45,0,0,.02,.02]],9,{tile:'wood',c:0x5a4032,rep:2,shade:shadeUp,lump:(a,t)=>1+.12*Math.sin(a*3+t*5),cap1:true});
    for(let i=0;i<4;i++){ const a=i/4*6.283+.5, q=[]; for(let j=0;j<=7;j++){ const t=j/7, r=.018+.062*Math.sin(Math.min(1,t*1.25)*Math.PI*.62)-(t>.8?(t-.8)*.17:0), tw=a+t*1.1; q.push([.40+t*(.235+.03*(i%2)),Math.cos(tw)*r,Math.sin(tw)*r,.0135*(1-t*.78),.0135*(1-t*.78)]); } up(b,q,6,{tile:'wood',c:i%2?0x634736:0x4e372b,shade:shadeUp,cap1:true}); }
    b.loft([[0,0,0,.0008,.0008],[.030,0,0,.019,.019],[.085,.002,0,.030,.028],[.125,0,0,.022,.022],[.178,.003,0,.0008,.0008]],6,{m:HB.set(0,.435,0,-Math.PI/2),tile:'crystal',c:0xffffff,glow:2,shine:.12});
    for(const [a,l,c] of [[.4,.11,0x7d2a3a],[1.3,.075,0x8a7a4a]]){ b.loft([[0,0,0,.0022,.0022],[l,.004,0,.0022,.0022]],4,{m:HB.set(Math.cos(a)*.033,.352,Math.sin(a)*.033,Math.PI/2),tile:'rope',c:0xa08a68}); b.ball(.010,Math.cos(a)*.035,.352-l,Math.sin(a)*.035,{tile:'plain',c,shine:.35,n:4}); b.loft([[0,0,0,.004,.002],[.03,0,0,.013,.003],[.075,.004,0,.001,.001]],5,{m:HB.set(Math.cos(a)*.036,.342-l,Math.sin(a)*.036,Math.PI/2),tile:'cloth',c:a<1?0x2c2a4c:0x50362a}); } },
  // Split cane, a brass reel, and a cork worn to one person's hand.
  rod(b){ up(b,[[-.24,0,0,.014,.014],[-.235,0,0,.021,.021],[-.21,0,0,.021,.021],[-.20,0,0,.017,.017]],8,{tile:'brass',c:brass,shine:.8}); up(b,[[-.20,0,0,.017,.017],[-.10,0,0,.022,.022],[0,0,0,.020,.020],[.12,0,0,.022,.022],[.20,0,0,.014,.014]],9,{tile:'leather',c:0xa87a4e,rep:2,shade:shadeUp});
    stick(b,.19,2.05,[.0125,.011,.0095,.008,.006,.0035],.004,{n:16,c:0x9a6e36,seg:6}); for(const y of [.24,.62,1.02,1.40,1.72,2.03]){ const r=.0135-.004*y; band(b,y,r,.022,{tile:'cloth',c:oxblood,shine:0,seg:7}); if(y>.3)b.loft([[-.0025,0,0,.010,.010],[.0025,0,0,.010,.010]],8,{m:HB.set(0,y,-r-.008,Math.PI/2),tile:'brass',c:brass,shine:.85}); }
    b.loft([[-.022,0,0,.030,.030],[-.018,0,0,.040,.040],[-.010,0,0,.040,.040],[-.008,0,0,.026,.026],[.008,0,0,.026,.026],[.010,0,0,.040,.040],[.018,0,0,.040,.040],[.022,0,0,.030,.030]],12,{m:HB.set(0,-.155,-.062,0,Math.PI/2),tile:'brass',c:brass,shine:.88,caps:true}); b.block(.012,.05,.018,0,-.155,-.028,{tile:'iron',c:iron,shine:.7}); b.block(.008,.012,.034,.030,-.135,-.070,{tile:'bone',c:bone}); },
  // One good boot: a steel toe, hobnails you can read, and a knee behind it.
  boot(b){ b.loft([[-.15,0,-.004,.030,.022],[-.135,0,.0,.052,.040],[-.08,0,.004,.062,.052],[0,0,.010,.058,.060],[.06,0,.014,.060,.066],[.10,0,.012,.056,.060]],12,{tile:'leather',c:0x4a3020,sq:2.6,rep:2,caps:true,shade:shadeUp});
    b.loft([[-.158,0,.0,.026,.018],[-.142,0,.003,.056,.044],[-.085,0,.008,.067,.055],[-.078,0,.008,.062,.05]],12,{tile:'plate',c:steel,shine:.88,sq:2.6,cap0:true,arc:[-20*D,200*D]});
    b.loft([[-.155,0,0,.045,.012],[-.09,0,0,.068,.014],[.0,0,0,.052,.014],[.05,0,0,.060,.016],[.115,0,0,.060,.016]],12,{m:HB.set(0,-.052,0),tile:'leather',c:0x1a120e,sq:4,caps:true}); for(let i=0;i<9;i++)b.ball(.008,(i%3-1)*.030,-.068,-.115+Math.floor(i/3)*.045+(i>5?.06:0),{tile:'plain',c:steel,shine:.8,n:3,seg:6});
    b.loft([[.0,0,0,.057,.060],[.10,0,0,.060,.066],[.24,0,.006,.074,.082],[.34,0,.006,.082,.088],[.35,0,.006,.092,.098],[.375,0,.006,.092,.098]],12,{m:HB.set(0,.01,.045,-1.35),tile:'leather',c:0x43291a,rep:2,shade:shadeUp});
    b.loft([[.02,0,0,.060,.064],[.12,0,0,.066,.074],[.30,0,.006,.082,.092],[.36,0,.006,.078,.088]],12,{m:HB.set(0,.01,.045,-1.35),tile:'engraved',c:0xa6acc0,shine:.88,arc:[20*D,160*D],rep:1}); for(const y of [.11,.25])b.loft([[y-.012,0,.002,.075+y*.06,.080+y*.06],[y+.012,0,.002,.077+y*.06,.082+y*.06]],12,{m:HB.set(0,.01,.045,-1.35),tile:'leather',c:0x6a4a2c});
    b.ball(.10,0,.43,-.05,{tile:'plate',c:steel,shine:.88,n:6,seg:10}); b.loft([[0,0,0,.085,.090],[.25,0,0,.10,.105],[.6,0,0,.125,.125]],12,{m:HB.set(0,.43,-.04,.15),tile:'cloth',c:0x2a2340,rep:2,shade:shadeUp}); }
};
MAKE.string2=MAKE.string1;
const mats=HB.material(false); const made={};
const get=id=>{ if(made[id])return made[id]; const b=HB.bench(); MAKE[id]?.(b); const m=new THREE.Mesh(b.P.length?b.geo():new THREE.BufferGeometry(),mats); m.frustumCulled=false; m.renderOrder=20; m.receiveShadow=true; return made[id]=m; };
LOOK.held={get,MAKE,mat:mats,steel,bright,brass};
