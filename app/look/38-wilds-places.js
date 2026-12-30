// The wilds, fourth part: what stands in the wood. Giants, crystal, and a
// wonder straight ahead of each of the four gates; the graveyard and the Rain
// Oath given something that can be seen from the road. All of it goes into the
// forest's one batch.
const W=LOOK.wilds, {add,unit}=W.vec, S3=Math.sin, C3=Math.cos, TAU=Math.PI*2;
const mul=(c,k)=>[c[0]*k,c[1]*k,c[2]*k], AMBER=[1.2,.66,.24], CYAN=[.3,.95,1.05], VIOLET=[.8,.44,1.25], GREEN=[.45,1.05,.5], VOID=[.02,.018,.03];
const model=(name,far,make)=>{ W.models[name]={name,far,geo:[0,1,2].map(d=>{ const s=W.shape(); make(s,d); return s; })}; };
const both=f=>{ f(1); f(-1); };
// a flat shape cut from stone: outline from the foot round, thick along z
function plate(s,pts,z0,z1,o={}){ const c=o.c||[1,1,1], T=o.at||(p=>p), N=o.turn||(n=>n), H=Math.max(...pts.map(p=>p[1])), L=Math.min(...pts.map(p=>p[1])), n=pts.length, reg=o.reg||'slab', ti=o.tile||1.15, u=v=>Math.abs(((v/ti+.5)%2+2)%2-1), sh=p=>mul(c,.55+.55*(p[1]-L)/(H-L||1));
  const mid=o.mid||[0,(H+L)/2]; for(const [z,q] of[[z1,1],[z0,-1]]){ const m=s.put(T([mid[0],mid[1],z]),N([0,0,q]),reg,u(mid[0]),u(mid[1]),sh(mid)), r=pts.map(p=>s.put(T([p[0],p[1],z]),N(unit([p[0]*.3,(p[1]-mid[1])*.2,q])),reg,u(p[0]),u(p[1]),sh(p))); for(let i=0;i<n;i++)s.tri(m,r[i],r[(i+1)%n]); }
  for(let i=0;i<n;i++){ const a=pts[i],b=pts[(i+1)%n], e=N(unit([b[1]-a[1],a[0]-b[0],0])).map(v=>-v); s.quad(...[[a,z0],[b,z0],[b,z1],[a,z1]].map(([p,z],k)=>s.put(T([p[0],p[1],z]),e,reg,k%3?.3:0,u(p[1]+p[0]),mul(sh(p),1.12)))); } }
const flameOf=(s,x,y,z,r,h,c,g=1.9)=>s.tube([[x,y,z,r*.5],[x,y+h*.25,z,r],[x+r*.2,y+h*.6,z,r*.55],[x-r*.1,y+h,z,.01]],5,{reg:'crystal',tile:h,shade:k=>mul(c,1.15-.3*k),glow:g});
const mossy=(s,x,y,z,r,h=.3)=>s.ball(x,y,z,r,h,r*.9,7,2,{reg:'moss',half:true,lump:.22,low:[.6,.66,.55],high:[1,1,.88]});
const PALE=[1.16,1.18,1.2], BONEY=[1.18,1.1,.94];

// Bones of something nobody has a name for: a rib each side and the knuckle of
// the back over them. Eleven of these in a row and you are walking inside it.
model('ribs',1,(s,d)=>{ const n=[8,5,4][d], seg=[7,5,4][d]; both(q=>{ const l=[]; for(let i=0;i<=n;i++){ const f=i/n,a=-.35+f*1.75; l.push([q*(C3(a)*5.1-.1),S3(a)*8.2+1.6,-.9*S3(f*3),.16+.46*Math.pow(1-f,.7)+.1*S3(f*9)]); } s.tube(l,seg,{reg:'stem',tile:4,shade:k=>mul(BONEY,.5+.6*k)}); });
  s.ball(0,9.7,-.5,1.15,.8,1.0,[8,6,4][d],[4,3,2][d],{reg:'stem',lump:.18,low:mul(BONEY,.5),high:mul(BONEY,1.05)}); s.tube([[0,10,-.5,.5],[0,11.6,-.9,.3],[0,12.4,-1.5,.05]],[5,4,3][d],{reg:'stem',shade:()=>BONEY});
  if(!d){ both(q=>s.card([q*4.2,7.2,-.4],[1.6,0,.6],[0,-3.2,0],'vine',[q*.6,.2,.7],{flip:true,s0:.05,s1:.7})); both(q=>mossy(s,q*5,0,0,1.3,.4)); } });
model('skull',1,(s,d)=>{ const a=[10,7,5][d], b=[6,4,3][d], lo=mul(BONEY,.42), hi=mul(BONEY,1.08), bone={reg:'stem',lump:.08,low:lo,high:hi,rep:2};
  s.ball(0,2.1,-1.5,2.1,1.9,2.3,a,b,bone); s.tube([[0,2.0,-.6,1.75],[0,1.55,1.3,1.2],[0,1.2,3.0,.95],[0,1.0,4.0,.7],[0,.8,4.4,.1]],a,{reg:'stem',tile:4,lobe:t=>1+.09*C3(t*2),shade:k=>mul(BONEY,.95-.25*k)});
  both(q=>{ s.ball(q*1.22,2.45,.35,.66,.58,.62,[8,6,4][d],[5,3,2][d],{reg:'dead',low:VOID,high:VOID,lump:.05}); s.ball(q*1.34,2.45,.72,.26,.26,.26,5,3,{reg:'crystal',low:VIOLET,high:VIOLET,glow:2.2}); s.tube([[q*1.9,3.05,-.5,.3],[q*1.2,3.3,.75,.34],[q*.5,2.75,1.2,.2]],[5,4,3][d],{reg:'stem',shade:()=>BONEY}); s.ball(q*.34,1.75,3.75,.2,.26,.3,5,3,{reg:'dead',low:VOID,high:VOID});
    s.tube([[q*1.5,3.0,-2.0,.62],[q*3.2,4.2,-2.8,.55],[q*4.6,4.4,-1.8,.43],[q*5.1,3.4,-.4,.3],[q*4.8,2.4,.9,.17],[q*4.3,2.2,1.9,.03]].filter((_,i)=>d<2||i%2===1||!i),[7,5,4][d],{reg:'dead',tile:2,lobe:(t,k)=>1+.08*S3(k*40),shade:k=>mul([.95,.86,.76],.6+.5*k)});
    if(d<2)for(let i=0;i<6;i++){ const z=.9+i*.56, w=1.15-i*.11, h=(i===4?1.25:.62)+.1*(i%2); s.tube([[q*w,.95,z,.17],[q*(w+.05),.95-h*.6,z+.04,.11],[q*w,.95-h,z+.1,.01]],4,{reg:'stem',shade:()=>mul(BONEY,1.1)}); } }); if(d<2){ mossy(s,0,3.75,-1.8,1.5,.35); mossy(s,-1.6,0,-1.5,1.9,.5); } });

// The Lamp Saint, west: fifteen metres of stone in a cowl, holding a fire out
// to whoever comes through the gate.
model('saint',1,(s,d)=>{ const n=[16,10,6][d], st=k=>mul(PALE,k);
  s.slab(0,.2,0,8.6,1.8,8.6,{c:st(.8),top:[.94,.94]}); s.slab(0,1.6,0,6.8,1.1,6.8,{c:st(.95),top:[.92,.92]});
  s.tube([[0,2,0,3.0],[0,3.1,0,2.65],[0,6.6,-.1,2.0],[0,9.6,-.25,2.05],[0,11.3,-.15,1.85],[0,12.3,0,1.0]].filter((_,i)=>d<2||i!==1&&i!==4),n,{reg:'slab',tile:5,lobe:(t,k)=>1+(d<2?.12:0)*C3(t*7+k*2)*(1-k*.8),shade:k=>st(.52+.56*k)});
  s.tube([[0,11.5,-.15,1.35],[0,12.7,.08,1.5],[0,13.9,.02,1.3],[0,14.9,-.5,.62],[0,15.0,-1.3,.1]],[12,8,5][d],{reg:'slab',tile:4,shade:k=>mul([1.3,1.12,.95],1.05-.2*k)});
  s.ball(0,12.95,.82,.98,1.16,.74,[9,7,5][d],[6,4,3][d],{reg:'dead',low:VOID,high:VOID,lump:0}); both(q=>s.ball(q*.33,13.15,1.5,.17,.12,.1,5,3,{reg:'crystal',low:AMBER,high:AMBER,glow:2.4}));
  both(q=>{ s.tube([[q*1.5,11.2,-.1,.95],[q*2.2,9.1,.8,.92],[q*1.7,7.5,2.1,.86],[q*.85,7.0,3.0,1.05]],[9,6,4][d],{reg:'slab',tile:4,lobe:(t,k)=>1+.1*C3(t*4)*k,shade:k=>mul([1.25,1.05,.85],.95+.25*k)}); if(d<2){ s.tube([[q*1.0,6.9,3.0,1.0],[q*1.15,5.6,2.7,.7],[q*1.3,4.6,2.4,.08]],[7,5][d],{reg:'slab',shade:k=>st(.75-.2*k)}); s.ball(q*.62,7.25,3.7,.36,.3,.5,6,4,{reg:'slab',low:st(.6),high:st(1)}); } });
  s.turn(0,7.2,3.9,[[.3,-.7],[1.0,-.25],[1.5,.45],[1.35,.5],[.6,.25],[0,.2]],[12,8,6][d],'slab',{shade:k=>mul([1.3,1.15,1.0],.7+.4*k)});
  flameOf(s,0,7.4,3.9,.72,2.3,[1.15,.42,.1],1.0); if(d<2){ flameOf(s,.55,7.4,3.8,.36,1.4,[1.15,.42,.1],.9); flameOf(s,-.5,7.4,4.1,.38,1.6,[1.15,.42,.1],.9); }
  if(!d){ for(let i=0;i<9;i++){ const a=i*.7+.2,q=3.5; s.card([C3(a)*q,2.3,S3(a)*q],[-S3(a)*2,0,C3(a)*2],[C3(a)*.1,-1.7,S3(a)*.1],'ivy',[C3(a),.4,S3(a)],{flip:true,s1:.1}); } mossy(s,2.6,2,-2.2,1.5); mossy(s,-3.4,1,3.2,1.4); for(let i=0;i<9;i++){ const x=-3+i*.75; s.tube([[x,2.1,3.0,.09],[x,2.3+.25*(i%3),3.0,.08]],5,{reg:'stem',shade:()=>[1.2,1.1,.9]}); flameOf(s,x,2.32+.25*(i%3),3.0,.06,.26,AMBER,2.2); } } });

// For the dead. Stones first, then the grand ones.
const arched=(w,h)=>{ const p=[[-w,-.35],[-w,h*.62]]; for(let i=1;i<6;i++){ const a=Math.PI*(1-i/6); p.push([C3(a)*w,h*.62+S3(a)*h*.38]); } p.push([w,h*.62],[w,-.35]); return p; };
model('stone1',.5,(s,d)=>{ plate(s,arched(.45,1.5),-.17,.17,{c:PALE}); if(d<2){ for(const z of[-.18,.18]){ plate(s,[[-.045,.5],[-.045,1.2],[.045,1.2],[.045,.5]],z-.02,z+.02,{c:[.3,.3,.4]}); plate(s,[[-.2,.92],[-.2,1.01],[.2,1.01],[.2,.92]],z-.022,z+.022,{c:[.3,.3,.4]}); } mossy(s,.12,-.02,.1,.62,.24); } });
model('stone2',.6,(s,d)=>{ s.slab(0,.15,0,1.1,.7,.8,{c:mul(PALE,.8),top:[.8,.8]}); plate(s,[[-.2,.4],[-.13,1.6],[-.6,1.55],[-.6,1.95],[-.13,1.9],[-.17,2.55],[.17,2.55],[.13,1.9],[.6,1.95],[.6,1.55],[.13,1.6],[.2,.4]],-.13,.13,{c:PALE,mid:[0,1.75]}); if(d<2){ const r=[]; const n=d?8:12; for(let i=0;i<=n;i++)r.push([C3(i/n*TAU)*.44,1.75+S3(i/n*TAU)*.44,0,.075]); s.tube(r,4,{reg:'slab',shade:()=>PALE}); mossy(s,-.2,.42,.1,.4,.16); } });
model('stone3',.9,(s,d)=>{ s.slab(0,.2,0,1.9,.9,1.9,{c:mul(PALE,.75),top:[.9,.9]}); s.slab(0,.95,0,1.35,.7,1.35,{c:mul(PALE,.9),top:[.86,.86]}); s.slab(0,3.1,0,.95,3.8,.95,{c:PALE,c0:mul(PALE,.55),top:[.55,.55]}); s.tube([[0,4.9,0,.36],[0,5.7,0,.02]],4,{reg:'slab',shade:()=>PALE}); if(d<2){ mossy(s,.3,.6,.2,.8,.2); s.card([0,.9,.6],[1.5,0,0],[0,1.9,-.12],'ivy',[0,.3,1],{s1:.05}); } });
model('tomb',.7,(s,d)=>{ s.slab(0,.1,0,1.7,.5,2.9,{c:mul(PALE,.7)}); s.slab(0,.68,0,1.2,.75,2.3,{c:PALE}); s.slab(0,1.07,0,1.0,.05,2.1,{reg:'crystal',c:GREEN,c0:GREEN,glow:1.8}); s.slab(.34,1.2,.08,1.45,.2,2.6,{c:mul(PALE,1.05),ry:.2,rz:-.09}); if(d<2){ both(q=>{ for(let i=0;i<3;i++)s.slab(q*.62,.68,-.75+i*.75,.1,.6,.34,{c:mul(PALE,.55)}); }); mossy(s,-.7,.2,.9,.8,.3); } });
model('angel',1,(s,d)=>{ const st=k=>mul(PALE,k); s.slab(0,.25,0,2.6,1.1,2.6,{c:st(.75),top:[.9,.9]}); s.slab(0,1.2,0,1.8,.9,1.8,{c:st(.92),top:[.9,.9]});
  s.tube([[0,1.6,0,.82],[0,2.2,0,.7],[0,3.4,-.02,.44],[0,4.2,-.04,.46],[0,4.6,0,.36],[0,4.85,.04,.15]].filter((_,i)=>d<2||i%2===0||i===5),[12,8,5][d],{reg:'slab',lobe:(t,k)=>1+.12*C3(t*6)*(1-k),shade:k=>st(.62+.45*k)});
  s.ball(0,5.12,.14,.26,.33,.29,[8,6,4][d],[5,4,3][d],{reg:'slab',low:st(.65),high:st(1.05),lump:0}); if(d<2)s.ball(0,5.2,.0,.33,.36,.32,8,4,{reg:'slab',half:true,low:st(.5),high:st(.8),lump:.05});
  both(q=>{ s.tube([[q*.38,4.45,.02,.17],[q*.5,3.8,.25,.14],[q*.08,3.7,.58,.1]],[6,5,3][d],{reg:'slab',shade:()=>st(.95)});
    plate(s,[[.12,3.0],[.0,4.3],[.55,5.6],[1.25,6.7],[1.7,6.9],[1.78,6.2],[1.6,5.0],[1.3,3.9],[1.0,2.9],[.72,2.1],[.5,2.5]].map(p=>[p[0]*q,p[1]]),-.09,.07,{c:st(1.04),mid:[.7*q,4.3],at:p=>[p[0],p[1],p[2]-.38-Math.abs(p[0])*.38]});
    if(!d)for(let i=0;i<4;i++)s.tube([[q*(.25+i*.05),4.4-i*.3,-.42,.05],[q*(1.0+i*.1),4.9-i*.55,-.66,.07],[q*(1.55-i*.1),4.7-i*.75,-.9,.02]],3,{reg:'slab',shade:()=>st(.6)}); });
  s.tube([[0,3.75,.6,.05],[0,2.2,.95,.06]],4,{reg:'dead',shade:()=>[.4,.4,.5]}); s.ball(0,3.95,.62,.12,.2,.12,5,4,{reg:'crystal',low:CYAN,high:CYAN,glow:2}); if(d<2){ mossy(s,.6,1.6,.5,.6,.2); s.card([-.3,1.6,.92],[1.6,0,0],[0,-1.4,.2],'ivy',[0,.3,1],{flip:true,s1:.05}); } });
model('rail',.5,(s,d)=>{ const c=()=>[.26,.27,.36], t={reg:'dead',shade:c}; for(const y of d===2?[1]:[.22,1.02])s.tube([[-1.5,y,0,.035],[1.5,y,0,.035]],3,t); const n=[9,5,3][d]; for(let i=0;i<n;i++){ const x=-1.5+3*i/(n-1), h=1.32+.14*(i%2)+(i===0?.3:0); s.tube([[x,-.05,0,i?.03:.06],[x,h-.22,0,i?.028:.055],[x,h-.2,0,.075],[x+.03*S3(i*5),h+.06,0,.005]],3,t); } });
model('pier',.9,(s,d)=>{ s.slab(0,.7,0,1.25,2.0,1.25,{c:mul(PALE,.8),top:[.9,.9]}); s.slab(0,2.2,0,.95,1.2,.95,{c:PALE,top:[.88,.88]}); s.slab(0,2.9,0,1.3,.28,1.3,{c:mul(PALE,1.05),top:[.9,.9]}); s.ball(0,3.42,0,.26,.36,.26,6,4,{reg:'crystal',low:AMBER,high:mul(AMBER,1.2),glow:2,lump:0}); if(d<2)for(let i=0;i<4;i++){ const a=i*TAU/4+.78; s.tube([[C3(a)*.42,3.0,S3(a)*.42,.05],[C3(a)*.42,3.85,S3(a)*.42,.045]],3,{reg:'dead',shade:()=>[.25,.25,.34]}); } s.tube([[0,3.82,0,.66],[0,4.15,0,.34],[0,4.9,0,.02]],[6,5,4][d],{reg:'dead',shade:()=>[.36,.36,.5]}); });
model('candles',.35,(s,d)=>{ const n=[11,6,3][d]; for(let i=0;i<n;i++){ const a=i*2.4,q=.11+.09*Math.sqrt(i)*1.3,h=.14+.09*((i*7)%5), x=C3(a)*q,z=S3(a)*q; s.tube([[x,-.03,z,.06],[x,h,z,.045]],d?3:5,{reg:'stem',shade:()=>[1.15,1.05,.85],glow:k=>k*.35}); s.tube([[x,h,z,.01],[x,h+.05,z,.034],[x,h+.17,z,.003]],3,{reg:'crystal',shade:()=>AMBER,glow:2.6}); } });
// what the mausoleum was missing: a gable with a rose in it, and four pinnacles
model('crypt',1,(s,d)=>{ const st=k=>mul(PALE,k); plate(s,[[-4.3,4.4],[-3.9,5.1],[-1.7,6.9],[0,9.1],[1.7,6.9],[3.9,5.1],[4.3,4.4]],4.2,4.75,{c:st(1),mid:[0,5.4]}); plate(s,[[-3.9,4.5],[0,7.6],[3.9,4.5]],-4.1,-3.7,{c:st(.8),mid:[0,5.2]});
  const n=[14,9,6][d], r=[]; for(let i=0;i<=n;i++)r.push([C3(i/n*TAU)*.95,5.95+S3(i/n*TAU)*.95,4.8,.14]); s.tube(r,4,{reg:'slab',shade:()=>st(1.1)}); s.turn(0,5.95,4.78,[[0,0],[.9,0]],n,'crystal',{shade:()=>VIOLET,glow:1.7}); const at=s.data.P.length/3-(n+1)*2; for(let i=at;i<s.data.P.length/3;i++){ const x=s.data.P[i*3],z=s.data.P[i*3+2]-4.78; s.data.P[i*3+1]=5.95+z; s.data.P[i*3+2]=4.79; s.data.N[i*3]=0; s.data.N[i*3+1]=0; s.data.N[i*3+2]=1; }
  if(d<2)for(let i=0;i<4;i++){ const a=i*Math.PI/4; s.tube([[C3(a)*.9,5.95+S3(a)*.9,4.84,.045],[-C3(a)*.9,5.95-S3(a)*.9,4.84,.045]],3,{reg:'slab',shade:()=>st(.5)}); }
  for(const x of[-4.1,4.1])for(const z of[-3.9,4.4]){ s.slab(x,2.9,z,.95,6.6,.95,{c:st(.95),c0:st(.5),top:[.82,.82]}); s.slab(x,6.3,z,1.15,.35,1.15,{c:st(1.05)}); s.tube([[x,6.4,z,.55],[x,7.4,z,.26],[x,8.9,z,.02]],[6,4,4][d],{reg:'slab',shade:()=>st(.95)}); if(!d)for(let i=0;i<3;i++)both(q=>s.ball(x+q*(.42-i*.11),6.9+i*.5,z,.14,.12,.14,4,2,{reg:'slab',low:st(.7),high:st(1.1)})); }
  plate(s,[[-.12,9],[-.09,9.7],[-.42,9.68],[-.42,9.94],[-.09,9.92],[-.11,10.5],[.11,10.5],[.09,9.92],[.42,9.94],[.42,9.68],[.09,9.7],[.12,9]],4.36,4.6,{c:st(1.05),mid:[0,9.8]});
  both(q=>{ s.slab(q*2.35,1.1,5.0,.5,1.4,.5,{c:st(.9),top:[.8,.8]}); s.turn(q*2.35,1.85,5.0,[[.12,-.1],[.36,.12],[.32,.14],[0,.05]],7,'slab',{shade:()=>st(.8)}); flameOf(s,q*2.35,1.9,5,.2,.75,VIOLET,2.1); if(d<2)s.card([q*3.2,4.4,4.8],[2,0,0],[0,-2.8,.05],'ivy',[0,.3,1],{flip:true,s1:.1}); }); });

// A way through that has lost its wall. Ten metres between the piers.
model('arch',1,(s,d)=>{ const st=k=>mul(PALE,k), n=[7,5,3][d]; both(q=>{ s.slab(q*5.6,.6,0,2.2,3.2,2.2,{c:st(.75),top:[.9,.9]}); s.slab(q*5.6,4.0,0,1.7,4.2,1.7,{c:st(.95),top:[.9,.9]}); s.slab(q*5.6,6.2,0,2.1,.4,2.1,{c:st(1.05)});
    const top=q>0?1:.72; for(let i=0;i<n;i++){ const f=(i+.5)/n*top, g=f*1.05, x=q*(5.5-5.6*(1-C3(g*1.45))*1.18), y=6.2+S3(g*1.45)*5.0; s.slab(x,y,0,1.35-.2*f,5.6/n*1.25,1.3-.25*f,{c:st(.8+.25*f),rz:q*g*1.35,tile:2}); }
    s.slab(q*6.2,7.6,0,.7,2.6,.7,{c:st(.95),top:[.7,.7]}); s.tube([[q*6.2,8.9,0,.42],[q*6.2,10.6+q*.5,0,.02]],4,{reg:'slab',shade:()=>st(1)});
    if(d<2){ mossy(s,q*5.3,1.9,.4,1.1,.3); s.card([q*4.9,6.3,.7],[2.2,0,0],[0,-3.4,.1],'ivy',[0,.3,1],{flip:true,s1:.12}); s.card([q*2.6,9.6,0],[2.6,0,.2],[0,-2.4,0],'vine',[0,.3,1],{flip:true,s1:.8}); } }); if(d<2)s.slab(-2.9,.2,2.4,1.2,1.1,1.6,{c:st(.8),ry:.6,rz:.5}); });
// Water that will do you no harm, or says so.
model('fountain',1,(s,d)=>{ const n=[14,9,6][d], st=k=>mul(PALE,k); s.turn(0,0,0,[[2.7,-.4],[2.7,.45],[2.9,.7],[2.55,.78],[2.35,.5],[2.3,.1]],n,'slab',{strip:true,shade:k=>st(1.05-.3*k*0)}); s.turn(0,.52,0,[[0,0],[2.42,0]],n,'crystal',{shade:()=>[.2,.62,.8],glow:.85});
  s.tube([[0,0,0,.6],[0,.9,0,.34],[0,1.7,0,.5]],[8,6,4][d],{reg:'slab',shade:()=>st(.95)}); s.turn(0,1.7,0,[[.4,0],[1.15,.3],[1.25,.46],[1.05,.44],[0,.36]],n,'slab',{shade:()=>st(1)}); s.turn(0,2.1,0,[[0,0],[1.06,0]],n,'crystal',{shade:()=>[.25,.75,.95],glow:1.1});
  const l=[]; for(let i=0;i<=[14,9,5][d];i++){ const f=i/[14,9,5][d], a=f*9; l.push([C3(a)*.42*(1-f*.5),2.1+f*2.2,S3(a)*.42*(1-f*.5),.24-.1*f]); } const e=l[l.length-1]; l.push([e[0]*.2,e[1]+.35,e[2]+.35,.2],[e[0]*.2,e[1]+.3,e[2]+.85,.08]); s.tube(l,[7,5,4][d],{reg:'slab',shade:k=>mul([1.0,1.25,1.15],.7+.4*k)}); both(q=>s.ball(e[0]*.2+q*.13,e[1]+.44,e[2]+.52,.05,.05,.05,4,3,{reg:'crystal',low:CYAN,high:CYAN,glow:2.4}));
  if(d<2)for(let i=0;i<5;i++){ const a=i/5*TAU+.4; s.card([C3(a)*1.18,2.12,S3(a)*1.18],[-S3(a)*.34,0,C3(a)*.34],[C3(a)*.34,-1.58,S3(a)*.34],'crystal',[C3(a),.5,S3(a)],{lo:[.3,.8,1],hi:[.25,.6,.9],glow:.9}); } });
model('reeds',.45,(s,d)=>{ const n=[6,4,2][d]; for(let i=0;i<n;i++){ const a=i*2.4,q=.3*Math.sqrt(i); s.card([C3(a)*q,-.3,S3(a)*q],[-S3(a)*1.1,0,C3(a)*1.1],[C3(a)*.15,2.1+.3*(i%3),S3(a)*.15],'reed',unit([C3(a),.9,S3(a)]),{lo:[.45,.5,.5],hi:[1.05,1.1,.95],s1:.35}); } });
model('lilies',.45,(s,d)=>{ for(let i=0;i<[7,4,3][d];i++){ const a=i*2.4,q=.2+.62*Math.sqrt(i),r=.34+.12*(i%3),x=C3(a)*q,z=S3(a)*q; s.turn(x,.02+.004*i,z,[[0,0],[r*.7,.0],[r,.05]],[8,6,5][d],'moss',{shade:k=>mul([.7,1.0,.75],.8+.3*k)}); if(i%3===0)for(let k=0;k<(d?3:6);k++){ const b=k*1.05; s.tube([[x,.05,z,.05],[x+C3(b)*.14,.2,z+S3(b)*.14,.05],[x+C3(b)*.17,.33,z+S3(b)*.17,.004]],3,{reg:'crystal',shade:()=>[1.1,.8,1.15],glow:.75}); } } });

// ---------- where it may go ----------
const RIDE=[[[380,0],[402,9],[419,26],[433,45],[435,68]],[[0,-425],[-40,-438]],[[-169,-406],[-245,-366],[-288,-350],[-302,-344],[-311,-348.6],[-318.5,-347],[-319.6,-341],[-318,-334],[-318,-327],[-321,-318],[-331,-300],[-352,-264],[-406,-169]],[[4,-378],[23,-393],[40,-410],[57,-427]],[[-9,-384],[-28,-398],[-45,-415],[-63,-430]],[[0,380],[0,425]],[[0,-380],[0,-425]],[[-380,0],[-425,0]],[[380,0],[425,0]]];
const toRide=(x,z)=>{ let m=99; for(const l of RIDE)for(let i=1;i<l.length;i++){ const [a,b]=l[i-1],[c,d]=l[i],u=c-a,v=d-b,t=Math.max(0,Math.min(1,((x-a)*u+(z-b)*v)/(u*u+v*v))); m=Math.min(m,Math.hypot(x-a-u*t,z-b-v*t)); } return m; };
const inPlace=(x,z,r)=>CANON_SITE_CLEARINGS.some(c=>Math.hypot(x-c.x,z-c.z)<c.r+r);
const steep=(x,z,r)=>Math.max(Math.abs(terrainAt(x+r,z)-terrainAt(x-r,z)),Math.abs(terrainAt(x,z+r)-terrainAt(x,z-r)))/(2*r);
// o.in: it belongs to a clearing and may stand in one
const free=(x,z,r,o={})=>Math.hypot(x,z)>396&&W.glowOn(x,z)[3]>Math.min(7.6,r+1.6)&&toRide(x,z)>r+2.2&&!(o.in?false:inWildClearing(x,z,r))&&terrainAt(x,z)>-.12&&terrainAt(x,z)<15&&steep(x,z,2)<(o.steep||.5)&&!colliderBlocked(x,z,r);
// a tree that stood where something grander goes is taken up, roots, shadow and all
const fell=(x,z,r)=>{ FOREST.spots=FOREST.spots.filter(t=>{ if(Math.hypot(t.x-x,t.z-z)>r)return true; for(const c of collidersNearPoint(t.x,t.z).slice())if(c.r!==undefined&&Math.hypot(c.x-t.x,c.z-t.z)<.05){ const i=colliders.indexOf(c); if(i>=0)colliders.splice(i,1); for(const b of colliderGrid.values()){ const k=b.indexOf(c); if(k>=0)b.splice(k,1); } } return false; }); };
const axis=(x,z,r)=>Math.min(Math.abs(x),Math.abs(z))<9+r&&Math.hypot(x,z)<512;
const LIT={giant:['amber',7,.75],parasol:['cyan',7,.7],bell:['violet',5,.7],cyan:['cyan',4.5,.8],violet:['violet',4.5,.8],troop:['amber',2.4,.4]}, SOLID={giant:1.0,parasol:.8,bell:.6,cyan:.9,violet:.9,menhir:.95,log:0,rocks:1.3,stone1:.45,stone2:.5,stone3:.95,tomb:1.0,angel:1.4,fountain:2.9,skull:2.6};
const halos=W.halos=[], flames=W.flames=[], beams=W.beams=[];
const put=(kind,x,z,s=1,o={})=>{ W.put(kind,x,z,s,o); const l=LIT[kind], c=SOLID[kind]; if(l){ W.glowAt(x,z,l[1]*s,l[0],l[2]); if(kind!=='troop')halos.push([x,(o.y??terrainAt(x,z))+({giant:5.6,parasol:7,bell:3.6}[kind]||1.7)*s*(o.sy||1),z,{giant:4.6,parasol:4.6,bell:3}[kind]*s||2.6*s,l[0]]); } if(c&&!o.soft)addCollider(x,z,c*s); return true; };
const seed=(x,z,k)=>LOOK.seed(x,z,k);

// ---------- the four wonders ----------
// North: a ring of giants, the tallest of them at the back.
{ const cz=468; fell(0,cz,19); for(const [x,z,k,s] of[[0,cz+11,'parasol',1.75],[-11,cz+5,'giant',1.45],[11.5,cz+4,'giant',1.6],[-13,cz-7,'bell',1.6],[13,cz-8,'bell',1.45],[-5.5,cz+13.5,'bell',1.7],[7,cz+13,'parasol',1.15]])put(k,x,z,s,{ry:seed(x,z,1)*6});
  for(let i=0;i<13;i++){ const a=i/13*TAU+.2, x=C3(a)*8.2,z=cz+1+S3(a)*7.4; if(Math.abs(a-4.7)>.35&&W.glowOn(x,z)[3]>1)put('troop',x,z,.8+.6*seed(x,z,2)); } W.glowAt(0,cz+2,13,'cyan',.45); beams.push([0,cz+1,3.4,1.2]); put('candles',0,cz+2,1.4); flames.push([0,cz+2,.3]); }
// South: the long bones, up the hill, and what they belonged to at the foot.
{ fell(0,-478,21); fell(3,-498,14); const n=8; for(let i=0;i<n;i++){ const z=-464-i*5.4, x=.9*S3(i*.7), s=(1.12-.05*Math.abs(i-2)); W.put('ribs',x,z,s,{ry:(seed(x,z,1)-.5)*.16,rz:(seed(x,z,2)-.5)*.09,y:Math.min(terrainAt(x-4.8*s,z),terrainAt(x+4.8*s,z))-.5}); both(q=>addCollider(x+q*4.85*s,z,.62)); }
  put('skull',9.5,-452.5,1.15,{ry:.55,y:terrainAt(9.5,-452.5)-.45}); halos.push([10.5,2.6,-451,2.6,'violet']); W.glowAt(10,-451,6,'violet',.7); for(const [x,z,k,s] of[[-2.6,-466,'violet',.8],[2.9,-477,'violet',1.0],[-3.0,-489,'violet',1.15],[0,-503,'violet',2.1]])put(k,x,z,s,{ry:x}); beams.push([0,-475,3,1]); }
// West: the Lamp Saint.
{ const x=-466; fell(x,0,16); fell(-452,0,9); W.put('saint',x,0,1.12,{ry:Math.PI/2,y:terrainAt(x,0)-.5}); addBoxCollider(x,0,9.8,9.8,0); W.glowAt(x+7,0,15,'amber',.95); halos.push([x+4.6,9.0,0,7,'amber']); both(q=>{ put('pier',-452.5,q*6.4,1); addCollider(-452.5,q*6.4,.8); halos.push([-452.5,3.6,q*6.4,2.2,'amber']); W.glowAt(-452,q*6.4,6,'amber',.7); }); both(q=>put('hand',x-7,q*11,1.15)); }
// East: the grove's path goes in between crystal as tall as a house.
{ for(const [x,z,k,s] of[[455,-8.5,'violet',2.7],[459,16,'cyan',2.9],[471,-12,'cyan',1.7],[474,17,'violet',2.0],[449,-15,'violet',1.4],[450,20,'cyan',1.3],[466,12.5,'cyan',.9],[464,-6.5,'violet',.9]]){ fell(x,z,2.6*s); if(W.glowOn(x,z)[3]>1.6)put(k,x,z,s,{ry:x*z}); } beams.push([462,3,2.8,1.1]); }

// ---------- the Old Graveyard ----------
const G=WILD_SITES.graves;
{ const {cx,cz}=G; for(const t of G.stones)W.put('stone1',t.x,t.z,1,{sy:(t.h+.12)/1.42,ry:t.ry,rz:(seed(t.x,t.z,3)-.5)*.1,y:0});
  W.put('crypt',cx,cz-6,1,{ry:0,y:0}); for(const x of[-4.1,4.1])for(const z of[-3.9,4.4])addCollider(cx+x,cz-6+z,.55); both(q=>addCollider(cx+q*2.35,cz-1,.35)); halos.push([cx,6,cz-.9,3.4,'violet'],[cx-2.35,2.3,cz-.9,1.5,'violet'],[cx+2.35,2.3,cz-.9,1.5,'violet']); W.glowAt(cx,cz+1,9,'violet',.8);
  // railings on the wall, piers with a light in them at both ways in
  for(let i=0;i<8;i++){ const a=i/8*6.28,b=a+.7, p=[cx+C3(a)*15,cz+S3(a)*15],q=[cx+C3(b)*15,cz+S3(b)*15], mid=[cx+C3(a+.35)*13,cz+S3(a+.35)*13], way=[G.gap,G.backGap].some(g=>g&&Math.hypot(g[0]-mid[0],g[1]-mid[1])<1); const ry=-Math.atan2(q[1]-p[1],q[0]-p[0]), L=Math.hypot(q[0]-p[0],q[1]-p[1]);
    if(way)for(const e of[p,q]){ W.put('pier',e[0],e[1],1,{ry,y:0}); addCollider(e[0],e[1],.8); halos.push([e[0],3.5,e[1],2,'amber']); W.glowAt(e[0],e[1],6,'amber',.75); }
    else for(let k=0;k<Math.round(L/3);k++){ const f=(k+.5)/Math.round(L/3), x=p[0]+(q[0]-p[0])*f,z=p[1]+(q[1]-p[1])*f; W.put('rail',x,z,1,{ry:ry+(seed(x,z,4)-.5)*.05,rz:(seed(x,z,5)-.5)*.06,y:.98}); } }
  const clear=(x,z,r)=>toRide(x,z)>r+1.9&&W.glowOn(x,z)[3]>r+1&&!colliderBlocked(x,z,r)&&!G.stones.some(t=>Math.hypot(t.x-x,t.z-z)<r+.7)&&[G.gap,G.gapOut,G.backGap,G.backGapOut].every(g=>!g||Math.hypot(g[0]-x,g[1]-z)>r+2.6);
  // one angel within, and as many again as will stand without
  let set=0; for(let i=0;i<60&&set<2;i++){ const a=seed(i,1,1)*TAU,q=5+seed(i,2,1)*6,x=cx+C3(a)*q,z=cz+S3(a)*q; if(z>cz-1&&Math.hypot(x-cx,z-cz-4)>3.4&&clear(x,z,1.3)){ put('angel',x,z,set?.72:.95,{ry:Math.atan2(G.gapOut[0]-x,G.gapOut[1]-z),y:0}); halos.push([x,4,z,1.6,'cyan']); set++; } }
  let n=0; for(let i=0;i<620&&n<96;i++){ const a=seed(i,3,1)*TAU,q=17.4+seed(i,4,1)*25,x=cx+C3(a)*q,z=cz+S3(a)*q, r=seed(i,5,1), kind=q<22?(r<.6?'stone1':r<.8?'stone2':r<.92?'tomb':'stone3'):(r<.42?'stone1':r<.7?'stone2':r<.86?'stone3':r<.97?'tomb':'angel'), w={stone1:.5,stone2:.6,stone3:1.1,tomb:1.4,angel:1.5}[kind]; if(inPlace(x,z,w)||steep(x,z,1.5)>.4||terrainAt(x,z)<-.1||!clear(x,z,w))continue;
    put(kind,x,z,kind==='stone1'?1.05+.3*r:kind==='stone2'?1+.4*seed(i,6,1):1,{ry:-.35+(seed(i,7,1)-.5)*.5,rx:(seed(i,8,1)-.5)*.22,rz:(seed(i,9,1)-.5)*.26}); if(kind==='tomb'){ W.glowAt(x,z,3,'cyan',.35); halos.push([x,1.1+terrainAt(x,z),z,1.4,'green']); } if(n%5===0){ const X=x+.55,Z=z+.7; W.put('candles',X,Z,1); flames.push([X,Z,.3]); W.glowAt(X,Z,2.6,'amber',.6); } n++; }
  G.stones.forEach((t,i)=>{ if(i%3===0){ const x=t.x+S3(t.ry)*.45,z=t.z+C3(t.ry)*.45; W.put('candles',x,z,.9,{y:0}); flames.push([x,z,.25]); W.glowAt(x,z,2.8,'amber',.7); } });
  for(let i=0,k=0;i<80&&k<6;i++){ const a=seed(i,11,1)*TAU,q=18+seed(i,12,1)*9,x=cx+C3(a)*q,z=cz+S3(a)*q; if(!inPlace(x,z,1)&&clear(x,z,1.6)){ W.put('hand',x,z,.85+.4*seed(i,13,1),{}); addCollider(x,z,.7); k++; } }
  beams.push([cx+3,cz+6,2.6,1.1],[cx-7,cz-2,1.8,.8]); W.report={graves:n}; }

// ---------- the Rain Oath ----------
{ const [mx,mz]=RAIN.at(RAINOATH.mereS,0), R=RAINOATH.mereR, wet=RAINOATH.level; let k=0;
  for(let i=0;i<11;i++){ const a=i/11*TAU+.15,x=mx+C3(a)*(R+4),z=mz+S3(a)*(R+4); if(W.glowOn(x,z)[3]<2.6||colliderBlocked(x,z,1.4))continue; put('menhir',x,z,1.45+.55*seed(x,z,1),{ry:-a+(seed(x,z,2)-.5)*.3,rz:(seed(x,z,3)-.5)*.16}); W.glowAt(x-C3(a)*1.6,z-S3(a)*1.6,5,'cyan',.7); halos.push([x-C3(a)*1.3,3.6,z-S3(a)*1.3,2.4,'cyan'],[x+C3(a)*1.3,3.6,z+S3(a)*1.3,2.4,'cyan']); k++;
    const b=a+TAU/22,X=mx+C3(b)*(R+1.6),Z=mz+S3(b)*(R+1.6); if(W.glowOn(X,Z)[3]>2.2)put(i%3?'cyan':'violet',X,Z,.65+.5*seed(X,Z,2),{ry:b}); }
  for(let i=0;i<46;i++){ const a=i/46*TAU+seed(i,1,2)*.1,q=R-1.6+seed(i,2,2)*2,x=mx+C3(a)*q,z=mz+S3(a)*q; if(W.glowOn(x,z)[3]>1.4)W.put('reeds',x,z,.75+.5*seed(i,3,2),{y:wet-.05}); }
  for(let i=0;i<20;i++){ const a=seed(i,4,2)*TAU,q=9+seed(i,5,2)*9,x=mx+C3(a)*q,z=mz+S3(a)*q; if(terrainAt(x,z)<wet-.15&&Math.hypot(x-RAIN.cx,z-RAIN.cz)>7.4){ const [sx,sz]=RAIN.at(-15,0), l=Math.hypot(sx-RAIN.cx,sz-RAIN.cz), off=Math.abs((x-RAIN.cx)*(sz-RAIN.cz)-(z-RAIN.cz)*(sx-RAIN.cx))/l; if(off>2.4)W.put('lilies',x,z,.9+.7*seed(i,6,2),{y:wet+.03}); } }
  for(let i=0,c=0;i<50&&c<6;i++){ const a=seed(i,7,2)*TAU,q=R+9+seed(i,8,2)*6,x=mx+C3(a)*q,z=mz+S3(a)*q; if(W.glowOn(x,z)[3]>3.6&&toRide(x,z)>5&&!colliderBlocked(x,z,2)){ W.put('willow',x,z,.95+.35*seed(i,9,2)); addCollider(x,z,.9); c++; } }
  beams.push([RAIN.cx,RAIN.cz,3.4,1.9]); for(let s=RAINOATH.causeS0+1.5;s<RAINOATH.causeS1;s+=3.6)both(q=>{ const [x,z]=RAIN.at(s,q*1.28); W.put('candles',x,z,.8,{y:.7}); flames.push([x,z,1.0,1]); }); W.report.oath=k; }

// ---------- pond, stones, the Fallen Hall ----------
for(let i=0;i<34;i++){ const a=i/34*TAU,q=POND.r-.6+seed(i,1,3)*2,x=POND.x+C3(a)*q,z=POND.z+S3(a)*q; if(W.glowOn(x,z)[3]>1.6&&terrainAt(x,z)<.3)W.put('reeds',x,z,.8+.5*seed(i,2,3),{y:Math.max(POND.level-.1,terrainAt(x,z)-.1)}); if(i<13){ const b=seed(i,3,3)*TAU,r=4+seed(i,4,3)*10; W.put('lilies',POND.x+C3(b)*r,POND.z+S3(b)*r,1+.7*seed(i,5,3),{y:POND.level+.03}); } }
for(let i=0,k=0;i<60&&k<7;i++){ const a=seed(i,6,3)*TAU,q=POND.r+5+seed(i,7,3)*8,x=POND.x+C3(a)*q,z=POND.z+S3(a)*q; if(!inPlace(x,z,2)&&W.glowOn(x,z)[3]>4&&!colliderBlocked(x,z,1.5)&&terrainAt(x,z)>0){ put(['parasol','willow','bell','giant'][k%4],x,z,.8+.4*seed(i,8,3)); if(k%4===1)addCollider(x,z,.8); k++; } }
beams.push([-346,314,2.8,1]);
for(let i=0;i<16;i++){ const a=i/16*TAU,x=330+C3(a)*13.5,z=330+S3(a)*13.5; if(W.glowOn(x,z)[3]>1.4&&!colliderBlocked(x,z,.6))put('troop',x,z,.7+.5*seed(i,1,4)); } beams.push([330,330,3,1.2]); W.glowAt(330,330,14,'violet',.4);

// ---------- by the track ----------
const track=(a,q)=>[C3(a)*(WILD_TRACK_R+q),S3(a)*(WILD_TRACK_R+q)]; let made={};
for(const [deg,kind,q] of[[24,'arch',0],[118,'arch',0],[205,'arch',0],[292,'arch',0],[66,'fountain',8.5],[158,'fountain',8.5],[247,'fountain',8.5],[338,'fountain',8.5]])for(let i=0;i<14;i++){ const a=(deg+(i%2?-1:1)*Math.ceil(i/2)*1.6)*Math.PI/180,[x,z]=track(a,q);
  if(kind==='arch'){ const ends=[-5.8,5.8].map(e=>track(a,e)); if(ends.some(([u,v])=>inWildClearing(u,v,2)||steep(u,v,2)>.22||W.glowOn(u,v)[3]<2.6||toRide(u,v)<3.4)||Math.abs(terrainAt(...ends[0])-terrainAt(...ends[1]))>1.2)continue; for(const [u,v] of ends){ fell(u,v,4); addCollider(u,v,1.35); } W.put('arch',x,z,1.04,{ry:-a,y:Math.min(...ends.map(e=>terrainAt(...e)))-.35}); beams.push([x,z,2.4,.9]); }
  else { if(inWildClearing(x,z,4)||steep(x,z,2.5)>.3||W.glowOn(x,z)[3]<4.4)continue; fell(x,z,6); put('fountain',x,z,1,{ry:-a-Math.PI/2}); W.glowAt(x,z,7,'cyan',.85); halos.push([x,terrainAt(x,z)+2.4,z,3.2,'cyan']); }
  made[kind]=(made[kind]||0)+1; break; }

// ---------- and through the wood at large ----------
{ let n=0; const RINGS=[[402,430],[430,475],[475,555]]; for(let i=0;i<1500;i++){ const a=seed(i,1,6)*TAU, band=RINGS[i%3], q=band[0]+seed(i,2,6)*(band[1]-band[0]), x=C3(a)*q,z=S3(a)*q, r=seed(i,3,6), near=i%3===0;
    // giants keep to their own hollows, each with one colour of light
    const hollow=terrainNoise(x*.024+40,z*.024-17), kind=hollow>.2?(r<.3?'parasol':r<.45?'cyan':r<.75?'troop':r<.86?'log':'rocks'):hollow<-.22?(r<.28?'giant':r<.46?'bell':r<.8?'troop':r<.92?'log':'rocks'):hollow>.02?(r<.12?'violet':r<.3?'menhir':r<.6?'rocks':r<.8?'log':'troop'):(r<.1?'bell':r<.4?'log':r<.7?'rocks':'troop');
    const big={parasol:1,giant:1.1,bell:.9}[kind]; if(near&&big&&r>.2)continue; const s=big?.55+1.0*Math.pow(seed(i,4,6),1.6):kind==='menhir'?.6+.7*seed(i,4,6):.65+.7*seed(i,4,6), w=(big?big*1.6:{log:2.6,rocks:1.5,menhir:1.1,troop:.5}[kind]||1.2)*s;
    if(axis(x,z,w)||!free(x,z,w))continue; const ry=seed(i,5,6)*TAU; put(kind,x,z,s,{ry,rz:kind==='menhir'?(seed(i,6,6)-.5)*.3:0}); if(kind==='log')for(const e of[-2.6,-.9,.9,2.6])addCollider(x+C3(ry)*e*s,z-S3(ry)*e*s,.5*s); if(big&&s>.9)for(let k=0;k<3;k++){ const b=ry+k*2.1,u=x+C3(b)*3*s,v=z+S3(b)*3*s; if(free(u,v,.5))put('troop',u,v,.7+.4*seed(i,7+k,6)); } if(seed(i,8,6)<.1)beams.push([x+3,z+3,1.6+seed(i,9,6)*1.6,.7]); n++; }
  Object.assign(W.report,{strewn:n,...made,halos:halos.length,beams:beams.length,flames:flames.length}); }
