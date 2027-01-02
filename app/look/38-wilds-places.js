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

W.halos=VANETH.halos;
W.flames=VANETH.flames;
W.beams=VANETH.beams;
const place={model:W.put,light:W.glowAt,solid:addCollider};
W.report={halos:W.halos.length,flames:W.flames.length,beams:W.beams.length};
for(const [op,...args] of VANETH.wood){
  place[op](...args);
  if(op==='model')W.report[args[0]]=(W.report[args[0]]||0)+1;
}
