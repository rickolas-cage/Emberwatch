// The wilds, second part: what grows. Every kind is modelled three times over,
// close, middling and far off, all in one batch; which of the three is drawn
// is settled twice a second from where you stand.
const W=LOOK.wilds, {add,sub,cross,unit}=W.vec, S3=Math.sin, C3=Math.cos;
const dice=n=>{ let q=(n*7919+13)%2147483647; return ()=>(q=(q*16807)%2147483647)/2147483647; };
const MODELS=W.models={}, model=(name,far,make)=>{ MODELS[name]={name,far,geo:[0,1,2].map(d=>{ const s=W.shape(); make(s,d,dice(name.length*131+name.charCodeAt(0))); return s; })}; };
const mul=(c,k)=>[c[0]*k,c[1]*k,c[2]*k];

// Bark: dark at the foot and up in the crown, a green damp on the lowest part.
const barkShade=(lit=1)=>(k,p)=>{ const y=p[1], damp=Math.max(0,1-y/2.2); return mul([1-damp*.35,1-damp*.05,1-damp*.4],lit*(.62+.5*Math.min(1,y/3))*(1-.35*Math.max(0,k-.6)/.4)); };
const flare=(n,a,deep=.32)=>(t,k,p)=>1+deep*Math.exp(-Math.max(0,p[1])/1.0)*(.55+Math.cos(t*n+a))+.07*Math.sin(t*3+p[1]*1.3);
function roots(s,d,r,n,rad,reach){ if(d)return; for(let i=0;i<n;i++){ const a=i/n*6.283+r()*.6, l=reach*(.7+r()*.6), w=(r()-.5)*1.1; const at=(k,y,q)=>[C3(a+w*k)*l*k+C3(a)*rad*.4,y,S3(a+w*k)*l*k+S3(a)*rad*.4,q];
  s.tube([at(0,1.25*rad+.5,rad*.42),at(.28,.55*rad+.14,rad*.36),at(.6,.1,rad*.24),at(1,-.35,rad*.08)],5,{shade:(k)=>mul([.72,.8,.66],1-.2*k)}); } }

// The black pine: a mast with a skirt of boughs to every storey.
function skirts(s,d,r,o){ const n=[o.tiers,Math.ceil(o.tiers*.75),4][d], seg=[8,6,5][d];
  for(let i=0;i<n;i++){ const f=i/(n-1||1), y=o.y0+(o.y1-o.y0)*Math.pow(f,.92), rad=(o.r0+(o.r1-o.r0)*Math.pow(f,.8))*(.88+.24*r())*(d===2?1.12:1), drop=o.droop*rad*(d===2?1.5:1)*(.85+r()*.3)+.35, tw=r()*6, lx=(r()-.5)*.5*(1-f), lz=(r()-.5)*.5*(1-f);
    const ring=(k,yy,c,sw)=>{ const row=[]; for(let j=0;j<=seg;j++){ const t=(j%seg)/seg*6.283+tw, jag=k>.5?1+.2*S3((j%seg)*2.4+i*1.9):1, q=rad*k*jag; row.push([[C3(t)*q+lx,yy-(k>.9?.22*rad*Math.max(0,S3((j%seg)*3.1+i)):0),S3(t)*q+lz],unit([C3(t),.55+.5*(1-k),S3(t)]),c,sw]); } return row; };
    const lift=o.lit*(.8+.35*f), A=ring(.07,y+drop*.55,mul([.3,.33,.38],lift),.02), B=ring(.58,y+drop*.12,mul([.62,.66,.68],lift),.12), C=ring(1,y-drop*.45,mul([1.12,1.16,1.05],lift),.3);
    const rows=d===2?[A,C]:[A,B,C], vs=d===2?[.02,.97]:[.02,.55,.98];
    for(let a=0;a<rows.length-1;a++)for(let j=0;j<seg;j++){ const p=(q,u,v)=>s.put(q[0],q[1],'bough',u,v,q[2],q[3]); s.quad(p(rows[a][j],a?.02:.36,vs[a]),p(rows[a][j+1],a?.98:.64,vs[a]),p(rows[a+1][j+1],.98,vs[a+1]),p(rows[a+1][j],.02,vs[a+1])); } } }
model('pine',1,(s,d,r)=>{ const H=17; s.tube([[0,-.8,0,.62],[0,.1,0,.55],[.05,1.2,.02,.42],[.12,H*.45,-.05,.3],[.05,H*.97,0,.05]].filter((_,i)=>d<2||i!==1&&i!==3),[9,6,4][d],{lobe:d<2?flare(5,1):null,shade:barkShade()}); roots(s,d,r,5,.5,1.5);
  if(!d)for(let i=0;i<7;i++){ const a=r()*6.28,y=1.6+r()*2.6,l=.5+r()*1.1; s.tube([[C3(a)*.3,y,S3(a)*.3,.05],[C3(a)*(.3+l),y+l*.15,S3(a)*(.3+l),.012]],3,{reg:'dead'}); }
  skirts(s,d,r,{tiers:9,y0:4.0,y1:H-1.1,r0:3.7,r1:.55,droop:.42,lit:1}); });
model('spire',1,(s,d,r)=>{ const H=23; s.tube([[0,-.8,0,.66],[0,.1,0,.6],[-.05,1.5,.05,.44],[.1,H*.5,.1,.28],[0,H*.98,0,.04]].filter((_,i)=>d<2||i!==1&&i!==3),[9,6,4][d],{lobe:d<2?flare(4,2):null,shade:barkShade(.9)}); roots(s,d,r,4,.55,1.6);
  skirts(s,d,r,{tiers:12,y0:5.4,y1:H-1,r0:2.7,r1:.4,droop:.78,lit:.86});
  if(!d)for(let i=0;i<7;i++){ const a=r()*6.28,y=5+r()*7,q=1.5+r()*.7; s.card([C3(a)*q,y,S3(a)*q],[-S3(a)*.9,0,C3(a)*.9],[0,-2.2-r()*1.6,0],'vine',[C3(a),.2,S3(a)],{flip:true,s0:.1,s1:.7,lo:[.7,.75,.7],hi:[.95,1,.9]}); } });
// A mast: bare for fourteen metres, then a few flat shelves of needles. These
// are the pillars of the old wood, and the path runs between them.
model('mast',1,(s,d,r)=>{ const H=27; s.tube([[0,-1,0,1.25],[0,.05,0,1.12],[.06,.9,.03,.92],[.12,2.6,.02,.76],[.32,8,-.12,.66],[.05,15,.18,.5],[.2,H*.9,.05,.12]].filter((_,i)=>d===0||(d===1?i!==1:i===0||i===3||i===6)),[11,7,4][d],{lobe:d<2?flare(6,.6,.42):null,shade:barkShade(.86),wrap:2}); roots(s,d,r,6,1.0,2.7);
  const n=[7,6,4][d]; for(let i=0;i<n;i++){ const f=i/(n-1), a=i*2.4+.4, y=13.5+f*(H-14.5), l=(3.9-2.7*f)*(.85+r()*.4), x=C3(a)*l*.72,z=S3(a)*l*.72;
    if(d<2)s.tube([[.1,y-1.1,.05,.2-.1*f],[x*.6,y-.5,z*.6,.12],[x,y,z,.04]],[5,3][d],{shade:()=>[.5,.5,.5]});
    s.ball(x,y+.2,z,2.5-1.3*f,.75,2.5-1.3*f,[8,6,4][d],[3,3,2][d],{lump:.22,low:[.32,.36,.42],high:[.98,1.06,.92],from:[0,y-3,0],sway:.12});
    if(d<2)for(let k=0;k<[5,3][d];k++){ const t=k/[5,3][d]*6.283+i, q=2.1-1.0*f; s.card([x+C3(t)*q,y-.35,z+S3(t)*q],[-S3(t)*2.3,0,C3(t)*2.3],[C3(t)*1.5,-.75,S3(t)*1.5],'bough',unit([C3(t),1,S3(t)]),{flip:true,s0:.12,s1:.35,lo:[.6,.64,.66],hi:[1,1.05,.95]}); } }
  if(!d)for(let i=0;i<9;i++){ const a=r()*6.28,y=4+r()*9,l=.6+r()*1.5; s.tube([[C3(a)*.55,y,S3(a)*.55,.09],[C3(a)*(.6+l),y+.1+r()*.4,S3(a)*(.6+l),.015]],3,{reg:'dead',shade:()=>[.75,.72,.7]}); if(i%2)s.card([C3(a)*(.6+l*.6),y+.1,S3(a)*(.6+l*.6)],[C3(a)*l*.9,.1,S3(a)*l*.9],[0,-1.6-r()*1.4,0],'vine',[-S3(a),.2,C3(a)],{flip:true,s0:.05,s1:.7}); } });

// The oaks: a swollen twisted foot, five limbs that cannot agree, and a crown
// in clumps with the sky showing between them.
function oak(s,d,r,o){ const H=o.trunk, tw=o.twist, B=o.bole; const line=[[0,-.9,0,B*1.5],[0,.05,0,B*1.32],[.1*tw,.9,.05,B],[.38*tw,2.3,-.2*tw,B*.82],[.2*tw,H*.72,.26*tw,B*.8],[-.12*tw,H,.1,B*.7]];
  s.tube(line.filter((_,i)=>d===0||(d===1?i!==1:i===0||i===2||i===5)),[11,7,4][d],{lobe:d<2?flare(5,o.a||0,.5):null,shade:barkShade(),wrap:2}); roots(s,d,r,7,B,2.6);
  const top=line[5], n=o.limbs, crown=[top[0],H+2.6,top[2]], clumps=[];
  for(let i=0;i<n;i++){ const a=i/n*6.283+r()*.7, l=o.spread*(.75+.5*r()), up=o.rise*(.6+.9*r()), k1=r()-.5, k2=r()-.5; const p1=[top[0]+C3(a)*l*.3,H+up*.18,top[2]+S3(a)*l*.3], p2=[top[0]+C3(a+k1*.7)*l*.68,H+up*.42+k2*.8,top[2]+S3(a+k1*.7)*l*.68], p3=[top[0]+C3(a+k1*.5)*l,H+up,top[2]+S3(a+k1*.5)*l];
    if(d<2)s.tube([[top[0]*.9,H-.5,top[2]*.9,B*.5],[...p1,B*.4],[...p2,B*.26],[...p3,B*.08]].filter((_,j)=>d===0||j!==1),[6,4][d],{shade:k=>mul([.78,.76,.76],1-.4*k)});
    if(!d){ const e=a+(k1>0?-1:1)*.9, m=l*.5; s.tube([[...p1,B*.24],[p1[0]+C3(e)*m*.6,p1[1]+.9,p1[2]+S3(e)*m*.6,B*.15],[p1[0]+C3(e)*m,p1[1]+1.1+k2,p1[2]+S3(e)*m,B*.05]],5,{shade:()=>[.6,.6,.62]}); if(o.leafy)clumps.push([p1[0]+C3(e)*m,p1[1]+1.6+k2,p1[2]+S3(e)*m,1.5+r()*.5]); else { r(); } } else r();
    clumps.push([...p3,1.9+r()*.9]); }
  if(!o.leafy)return; clumps.push([crown[0],H+o.rise+.8,crown[2],2.5]);
  clumps.forEach(([x,y,z,q],i)=>{ s.ball(x,y+.3,z,q*1.12,q*.66,q*1.12,[8,6,4][d],[4,3,2][d],{lump:.2,rep:2,low:[.3,.33,.4],high:[1.06,1.1,.9],from:[(x+crown[0])/2,y-2.6,(z+crown[2])/2],sway:.14});
    const m=[6,3,0][d]; for(let k=0;k<m;k++){ const t=k/m*6.283+i, e=q*(.78+.25*S3(k*3+i)), low=k%2; const px=x+C3(t)*e, pz=z+S3(t)*e, w=q*1.3, py=y-(low?.95:.25)*q*.62; s.card([px,py,pz],[-S3(t)*w,0,C3(t)*w],[C3(t)*w*.42,w*.86,S3(t)*w*.42],'clump',unit([C3(t)*.8+(x-crown[0])*.12,.7,S3(t)*.8+(z-crown[2])*.12]),{s0:.14,s1:.24,lo:low?[.45,.5,.55]:[.7,.74,.72],hi:[1.05,1.08,.9]}); } });
  if(!d)for(let i=0;i<o.vines;i++){ const c=clumps[(r()*clumps.length)|0],a=r()*6.28,q=c[3]*.7; s.card([c[0]+C3(a)*q,c[1]-c[3]*.25,c[2]+S3(a)*q],[-S3(a)*1.1,0,C3(a)*1.1],[0,-1.8-r()*2,0],'vine',[C3(a),.2,S3(a)],{flip:true,s0:.14,s1:.8,lo:[.75,.8,.75],hi:[1,1,.9]}); } }
model('oak',1,(s,d,r)=>oak(s,d,r,{trunk:5.2,bole:.86,twist:1,limbs:5,spread:5.2,rise:3.6,leafy:true,vines:6}));
model('elder',1,(s,d,r)=>{ oak(s,d,r,{trunk:6.4,bole:1.25,twist:-1.5,limbs:6,spread:6.8,rise:4.4,leafy:true,vines:12,a:2});
  // a hollow in its bole that might be a mouth, and two that might be eyes
  if(d<2){ const at=(a,y,rad)=>[C3(a)*rad,y,S3(a)*rad]; for(const [a,y,w,h,q] of[[.1,1.75,.62,.95,1.2],[-.34,3.15,.26,.32,1.0],[.5,3.3,.3,.26,1.02]]){ const p=at(a,y,q), t=[-S3(a),0,C3(a)], c=s.put(add(p,[C3(a),0,S3(a)],-.05),[C3(a),0,S3(a)],'dead',.3,0,[.03,.02,.03]); let last=null,first=null; for(let i=0;i<=9;i++){ const e=i/9*6.283, k=1+.2*S3(e*3+y); const v=s.put(add(add(p,t,C3(e)*w*k),[0,1,0],S3(e)*h*k),[C3(a),0,S3(a)],'dead',.5,i/9*.2,[.09,.07,.07]), b=s.put(add(add(add(p,t,C3(e)*w*k*1.35),[0,1,0],S3(e)*h*k*1.25),[C3(a),0,S3(a)],-.12),unit([C3(a)+t[0]*C3(e),S3(e),S3(a)+t[2]*C3(e)]),'bark',.3+.4*(i%2),i/9*.2,[.95,.88,.8]); if(last){ s.tri(c,last[0],v); s.quad(last[0],last[1],b,v); } last=[v,b]; } }
    for(let i=0;i<5;i++){ const y=1.1+i*.75+r()*.3, a=2.4+i*.5, q=1.12-y*.05, x=C3(a)*q, z=S3(a)*q; s.turn(x,y,z,[[0,.16],[.3,.13],[.44,.02],[.34,-.05],[0,-.1]],d?5:7,'capB',{shade:k=>mul([1,.72,.5],.7+.4*k)}); } } });
// A dead one, all wrist and fingers.
model('hand',1,(s,d,r)=>{ s.tube([[0,-.8,0,1.0],[0,.05,0,.86],[.15,1,.05,.6],[.42,2.8,-.1,.46],[.2,4.4,.12,.52],[.1,5.3,.1,.5]].filter((_,i)=>d===0||(d===1?i!==1:i%2===0)||i===5),[9,6,4][d],{reg:'dead',lobe:d<2?flare(5,0,.4):null,shade:barkShade(.8)}); if(!d)for(let i=0;i<5;i++){ const a=i*1.3; s.tube([[C3(a)*.3,.8,S3(a)*.3,.26],[C3(a)*1.1,.12,S3(a)*1.1,.17],[C3(a+.3)*1.9,-.3,S3(a+.3)*1.9,.04]],4,{reg:'dead',shade:()=>[.6,.62,.58]}); }
  for(let i=0;i<5;i++){ const a=-1.3+i*.62+(i===0?-.7:0), b=.35*(r()-.5), l=i===0?2.6:3.4+r()*1.6; let x=.1+C3(a)*.3*.4,z=.1+S3(a)*.4; const pts=[[x,5,z,.3]]; for(let k=1;k<=4;k++){ const f=k/4; pts.push([.1+C3(a+b*f)*l*(.36*f+.3*S3(f*2.6)),5+l*(1.02*f-.2*f*f),.1+S3(a+b*f)*l*(.36*f+.3*S3(f*2.6)),.27*(1-f)+(k===2?.09:.03)]); } s.tube(d===2?[pts[0],pts[2],pts[4]]:pts,[6,4,3][d],{reg:'dead',shade:k=>mul([.86,.84,.86],.75+.35*k)});
    if(!d)for(let k=0;k<3;k++){ const p=pts[2+(k%2)], e=a+(k-1)*1.2, m=.7+r()*.8; s.tube([[p[0],p[1],p[2],.08],[p[0]+C3(e)*m,p[1]+m*.6,p[2]+S3(e)*m,.012]],3,{reg:'dead'}); } } });
model('willow',1,(s,d,r)=>{ oak(s,d,r,{trunk:4.2,bole:.8,twist:1.3,limbs:5,spread:3.8,rise:3.2,leafy:true,vines:0,a:1}); const n=[22,12,7][d]; for(let i=0;i<n;i++){ const a=i/n*6.283+r()*.3,q=3.2+r()*2.4,w=d===2?3.4:1.9,y=7.4-q*.24; s.card([C3(a)*q,y,S3(a)*q],[-S3(a)*w,0,C3(a)*w],[C3(a)*.5,-4.2-r()*2.2,S3(a)*.5],'vine',unit([C3(a),.5,S3(a)]),{flip:true,s0:.1,s1:1.1,lo:[.6,.68,.66],hi:[1.15,1.2,1.0]}); } });

// The giants: a bent stem with a torn collar, a cap you could shelter a cart
// under, and a light in the gills of its own.
function toadstool(s,d,r,o){ const {h,cap,stem,x=0,z=0,ry=0}=o, lean=o.lean??.12*h, a=o.a??r()*6.28, tx=x+C3(a)*lean, tz=z+S3(a)*lean, seg=[13,9,6][d], g=o.gill, gl=o.glow??1.3;
  s.tube([[x,-.5,z,stem*1.7],[x,.15*h*.4,z,stem*1.35],[x+C3(a)*lean*.12,h*.32,z+S3(a)*lean*.12,stem*.9],[x+C3(a)*lean*.5,h*.68,z+S3(a)*lean*.5,stem*.78],[tx,h*.97,tz,stem*.95]].filter((_,i)=>d<2||i!==1&&i!==3),[8,6,4][d],{reg:'stem',tile:3,shade:k=>mul([1,.94,.86],.45+.4*k),glow:k=>.35*gl*Math.max(0,k-.55)});
  const y=h, D=o.deep??.5, br=[[0,cap*D],[cap*.3,cap*D*.94],[cap*.62,cap*D*.66],[cap*.88,cap*D*.26],[cap,-cap*.05],[cap*.965,-cap*.1]].filter((_,i)=>d<2||i%2===0||i===4);
  s.turn(tx,y,tz,br,seg,o.top||'capA',{wob:.05,dip:o.dip??.07*cap,shade:k=>mul(o.tint||[1,1,1],1.08-.35*k*k)});
  s.turn(tx,y,tz,[[cap*.965,-cap*.1],[cap*.6,cap*.03],[stem*.7,cap*.1]].slice(0,d===2?3:3),seg,'gill',{in:true,rm:cap,wob:.05,dip:o.dip??.07*cap,shade:()=>g,glow:k=>gl*(1.15-.6*k)});
  if(!d&&o.collar!==false)s.turn(x+C3(a)*lean*.62,h*.76,z+S3(a)*lean*.62,[[stem*.8,.1],[stem*1.7,-.12*h*.3-.1],[stem*2.0,-.3*h*.16-.24]],9,'stem',{wob:.12,strip:true,shade:k=>mul([1.05,.98,.9],.75)});
  if(!d&&o.fringe)for(let i=0;i<9;i++){ const t=i/9*6.283,q=cap*.95; s.card([tx+C3(t)*q,y-cap*.06,tz+S3(t)*q],[-S3(t)*cap*.6,0,C3(t)*cap*.6],[0,-cap*(.28+.2*r()),0],'vine',[C3(t),.3,S3(t)],{flip:true,s0:.02,s1:.35,lo:mul(g,.6),hi:mul(g,.8),glow:.35}); } }
const AMBER=[1.15,.62,.22], CYAN=[.28,.95,1.0], VIOLET=[.78,.42,1.2], GREEN=[.5,1.0,.4];
model('giant',1,(s,d,r)=>{ toadstool(s,d,r,{h:6.6,cap:3.9,stem:.62,gill:AMBER,glow:1.2,fringe:true}); toadstool(s,d,r,{h:2.7,cap:1.5,stem:.27,x:2.1,z:1.3,gill:AMBER,glow:1.1,deep:.62}); if(d<2){ toadstool(s,d,r,{h:1.3,cap:.62,stem:.13,x:-1.5,z:1.2,gill:AMBER,deep:.8,collar:false}); toadstool(s,d,r,{h:.8,cap:.42,stem:.1,x:-1.1,z:1.8,gill:AMBER,deep:.8,collar:false}); } });
model('parasol',1,(s,d,r)=>{ toadstool(s,d,r,{h:8.2,cap:3.3,stem:.44,gill:CYAN,glow:1.25,deep:.3,top:'capB',tint:[.62,.66,1.05],fringe:true,lean:1.3}); toadstool(s,d,r,{h:5.1,cap:2.2,stem:.32,x:-1.7,z:.9,gill:CYAN,glow:1.25,deep:.34,top:'capB',tint:[.6,.7,1.05],a:3.4}); if(d<2)toadstool(s,d,r,{h:1.7,cap:.8,stem:.14,x:1.3,z:1.4,gill:CYAN,deep:.4,top:'capB',tint:[.6,.7,1.05],collar:false}); });
model('bell',1,(s,d,r)=>{ const c={top:'capB',tint:[1.05,.62,1.1],gill:VIOLET,deep:1.15}; toadstool(s,d,r,{...c,h:4.4,cap:1.55,stem:.3,fringe:true}); toadstool(s,d,r,{...c,h:3.1,cap:1.15,stem:.22,x:1.5,z:-.6,a:.2}); if(d<2){ toadstool(s,d,r,{...c,h:1.9,cap:.72,stem:.15,x:-1.0,z:-1.0,collar:false}); toadstool(s,d,r,{...c,h:1.1,cap:.45,stem:.1,x:.4,z:1.2,collar:false}); } });
model('troop',.42,(s,d,r)=>{ for(let i=0;i<[9,6,4][d];i++){ const a=i*2.4,q=.25+.28*Math.sqrt(i)*1.1,h=.35+r()*.95; toadstool(s,Math.min(2,d+1),r,{h,cap:h*(.42+.2*r()),stem:.05+h*.06,x:C3(a)*q,z:S3(a)*q,gill:i%3?AMBER:GREEN,deep:.6,collar:false,glow:1}); } });

// Stone, crystal, and what has fallen down.
const crystals=(name,col)=>model(name,1,(s,d,r)=>{ const n=[9,7,4][d]; for(let i=0;i<n;i++){ const a=i*2.4+r(), q=i?.35+.2*i*.55:0, h=(i?1.1+r()*1.7:3.7)*(i<4?1.15:.8), w=.17+h*.085, t=i?.18+r()*.42:.05, ax=C3(a)*S3(t),az=S3(a)*S3(t),ay=C3(t), at=(k,l)=>[C3(a)*q+ax*h*k,-.3+ay*h*k,S3(a)*q+az*h*k,l];
    s.tube([at(0,w*.8),at(.2,w),at(.78,w*.8),at(1,.01)],[6,5,4][d],{reg:'crystal',tile:h,shade:k=>mul(col,.42+.7*k),glow:k=>.16+.62*k*k}); }
  if(d<2)for(let i=0;i<5;i++){ const a=i*1.3,q=.9+r()*.5; s.ball(C3(a)*q,.05,S3(a)*q,.5+r()*.3,.34,.45,6,3,{reg:'rock',half:true,low:mul(col,.35),high:[.8,.8,.85]}); } });
crystals('cyan',[.16,.74,.98]); crystals('violet',[.56,.25,1.08]);
model('rocks',.7,(s,d,r)=>{ for(const [x,z,q,h] of[[0,0,1.5,1.35],[1.6,.5,.95,.8],[-1.2,1.0,.8,.55],[.7,-1.4,.6,.4]].slice(0,[4,3,2][d])){ s.ball(x,-.1,z,q,h*1.25,q*.85,[8,6,5][d],[4,3,2][d],{reg:'rock',half:true,lump:.2,low:[.5,.5,.58],high:[1.05,1.05,1.05],repV:1}); if(d<2)s.ball(x-.05,h*.52,z,q*.72,h*.66,q*.6,[7,5][d],2,{reg:'moss',half:true,lump:.24,low:[.6,.66,.55],high:[1,1,.9]}); } });
model('menhir',1,(s,d,r)=>{ const h=4.4; s.tube([[0,-.6,0,.98],[.03,.8,0,.92],[.1,2.4,.05,.82],[.2,3.7,.02,.62],[.34,h,.06,.2]].filter((_,i)=>d<2||i!==1&&i!==3),[8,6,4][d],{reg:'rock',tile:2.2,wrap:2,lobe:(t)=>.86+.18*Math.cos(t*2)+.05*S3(t*5),shade:k=>mul([1.02,.98,.9],.55+.6*k)});
  if(d<2){ const w=.72; s.card([.93,.9,0],[0,0,w],[-.02,2.2,0],'rune',[1,0,0],{lo:[.1,.7,.95],hi:[.3,.45,1.1],glow:.85,s1:0}); s.card([-.72,.9,.1],[0,0,-w],[.12,2.1,0],'rune',[-1,0,0],{lo:[.1,.7,.95],hi:[.3,.45,1.1],glow:.85,s1:0}); s.ball(0,-.05,0,1.5,.35,1.4,[8,6][d],2,{reg:'moss',half:true,lump:.2}); } });
model('log',.55,(s,d,r)=>{ const L=7.4; s.tube([[-L/2,.35,0,.6],[-L*.2,.42,.15,.56],[L*.15,.4,-.05,.5],[L/2,.32,.2,.4]].filter((_,i)=>d<2||i%3===0),[9,6,4][d],{lobe:t=>1+.06*S3(t*4),shade:()=>[.72,.76,.68]}); for(const e of[-1,1]){ const q=e<0?.58:.39,c=s.put([e*L/2+e*.02,e<0?.35:.32,e<0?0:.2],[e,0,0],'dead',.5,0,[.22,.17,.15]); let l=null; for(let i=0;i<=7;i++){ const t=i/7*6.283,v=s.put([e*L/2+e*.03,(e<0?.35:.32)+S3(t)*q,(e<0?0:.2)+C3(t)*q],[e,0,0],'dead',.8,.1,[.9,.8,.66]); if(l!==null)s.tri(c,l,v); l=v; } }
  if(d<2){ s.ball(-.8,.72,0,2.2,.38,.5,8,2,{reg:'moss',half:true,lump:.25}); for(let i=0;i<4;i++){ const a=1+r()*1.2,x=-2.6+i*1.5; s.tube([[x,.6,.1,.13],[x+.4,.6+S3(a)*1.2,.1+C3(a)*1.4,.02]],4,{reg:'dead'}); } for(let i=0;i<(d?3:8);i++){ const x=-2.8+i*.8+r()*.4; toadstool(s,2-(d?0:1),r,{h:.32+r()*.45,cap:.2+r()*.2,stem:.05,x,z:.46+r()*.2,gill:AMBER,deep:.7,collar:false}); } } });
// Undergrowth big enough to stand on its own: briars, bracken, a round bush.
model('briar',.32,(s,d,r)=>{ const n=[9,6,3][d]; for(let i=0;i<n;i++){ const a=i/n*6.283,q=d===2?.2:.55+.35*r(),w=2.3+r()*.9; s.card([C3(a)*q,-.15,S3(a)*q],[-S3(a)*w,0,C3(a)*w],[C3(a)*.5,1.7+r()*.7,S3(a)*.5],'thorn',unit([C3(a),.9,S3(a)]),{lo:[.45,.45,.5],hi:[1,1,.95],s1:.1}); } });
model('bracken',.3,(s,d,r)=>{ const n=[13,8,4][d]; for(let i=0;i<n;i++){ const a=i*2.4,l=1.0+r()*.9,w=.62,e=.55+.5*r(); const p=[C3(a)*.12,-.08,S3(a)*.12], m=add(p,[C3(a)*l*e*.55,l*.72,S3(a)*l*e*.55],1), t=[-S3(a)*w,0,C3(a)*w], up=unit([C3(a)*-.4,1,S3(a)*-.4]); const q=(c,k,v,sh,sw)=>s.put(add(c,t,k),up,'fern',k+.5,v,sh,sw), lo=[.45,.5,.5], mi=[.85,.9,.8], hi=[1.15,1.15,.9]; const a0=q(p,-.5,1,lo,0),a1=q(p,.5,1,lo,0),b0=q(m,-.5,.48,mi,.12),b1=q(m,.5,.48,mi,.12); s.quad(a0,a1,b1,b0); const n2=add(m,[C3(a)*l*e*.8,l*-.02,S3(a)*l*e*.8],1), c0=q(n2,-.5,.02,hi,.35),c1=q(n2,.5,.02,hi,.35); s.quad(b0,b1,c1,c0); } });
model('bush',.36,(s,d,r)=>{ for(const [x,z,q] of[[0,0,1.25],[1.1,.4,.85],[-.7,.8,.75]].slice(0,[3,2,1][d])){ s.ball(x,q*.42,z,q,q*.72,q,[8,6,4][d],[4,3,2][d],{lump:.2,rep:2,low:[.35,.38,.42],high:[1,1.05,.9],from:[0,-.6,0],sway:.06}); for(let k=0;k<[5,3,0][d];k++){ const t=k*1.3+x,w=q*1.35; s.card([x+C3(t)*q*.75,-.1,z+S3(t)*q*.75],[-S3(t)*w,0,C3(t)*w],[C3(t)*w*.3,w*.95,S3(t)*w*.3],'clump',unit([C3(t),.8,S3(t)]),{lo:[.5,.54,.56],hi:[1.05,1.08,.92],s1:.12}); } } });

// Every wood keeps its own colours: moss, ink, sea-green, and now and then one
// that has gone to rust or to bone.
const TINTS=[[.74,.76,.66],[.52,.58,.84],[.5,.7,.78],[.86,.8,.56],[.5,.5,.74],[.68,.72,.68]], RUST=[1.25,.62,.36], BONE=[1.05,1.0,.92];
W.batch=[];                         // {x,z,kind,s,sy,ry,tint,y} for everything the wood holds besides trees
W.put=(kind,x,z,s=1,o={})=>{ W.batch.push({kind,x,z,s,...o}); };
W.sowForest=function(){
  const spots=FOREST.spots, old=CANON_TREES, all=[], wood=(t,k)=>LOOK.seed(t.x,t.z,k);
  spots.forEach((t,i)=>{ const a=(Math.atan2(t.z,t.x)+Math.PI*2)%(Math.PI*2), depth=Math.hypot(t.x,t.z)-forestEdgeAt(a), roll=wood(t,1), stand=terrainNoise(t.x*.021+9,t.z*.021-4), big=(t.h-2)/6.2; let kind,s;
    if(t.shrub){ kind=roll<.34?'bracken':roll<.62?'bush':roll<.88?'briar':'rocks'; s=.7+wood(t,2)*.7; }
    else { kind=depth<14&&roll<.3?(roll<.1?'hand':'oak'):stand>.24?(roll<.55?'mast':roll<.8?'spire':'elder'):stand<-.3?(roll<.5?'oak':roll<.66?'elder':roll<.8?'hand':'pine'):roll<.4?'pine':roll<.72?'spire':roll<.86?'mast':roll<.95?'oak':'hand'; s=.62+.62*big+wood(t,2)*.16; }
    all.push({kind,x:t.x,z:t.z,s,sy:t.shrub?1:.9+wood(t,3)*.28,ry:t.ry,y:terrainAt(t.x,t.z)-(t.shrub?0:.12),tree:!t.shrub,i}); });
  // the trees that places have set for themselves keep the height they asked for
  const high={pine:17,spire:23,oak:11.5,hand:9}, names=['pine','spire','oak','hand']; for(const t of old){ const kind=names[t.kind]||'pine', s=t.h*1.18/high[kind]; all.push({kind,x:t.x,z:t.z,s,sy:1,ry:t.ry,y:t.foot,tint:t.tint?mul([.62,.72,.6],1):null,tree:true,kept:true}); }
  for(const b of W.batch)all.push({sy:1,ry:LOOK.seed(b.x,b.z,8)*6.283,y:terrainAt(b.x,b.z)-.06,...b});
  return all; };
W.plantForest=function(all){
  const names=Object.keys(MODELS), geos=names.map(n=>MODELS[n].geo.map(s=>s.done())); let nv=0,ni=0; for(const t of geos)for(const m of t){ nv+=m.attributes.position.count; ni+=m.index.count; }
  const mesh=new THREE.BatchedMesh(all.length,nv,ni,W.paint()), ids={}; names.forEach((n,i)=>ids[n]=geos[i].map(m=>mesh.addGeometry(m)));
  const m=new THREE.Matrix4(), e=new THREE.Euler(), qq=new THREE.Quaternion(), p=new THREE.Vector3(), s=new THREE.Vector3(), c=new THREE.Color(), N=all.length, X=new Float32Array(N), Z=new Float32Array(N), far=new Float32Array(N), lod=new Int8Array(N).fill(-2), near=new Float32Array(N);
  all.forEach((t,i)=>{ const M_=MODELS[t.kind]; t.id=mesh.addInstance(ids[t.kind][2]); mesh.setMatrixAt(t.id,m.compose(p.set(t.x,t.y,t.z),qq.setFromEuler(e.set(t.rx||0,t.ry,t.rz||0,'YXZ')),s.set(t.s,t.s*t.sy,t.s)));
    const roll=LOOK.seed(t.x,t.z,5), leafy=t.tree||['bracken','bush','briar'].includes(t.kind); const k=t.tint||(leafy?(roll<.035?RUST:roll<.05?BONE:TINTS[(LOOK.seed(t.x*.13,t.z*.13,6)*3+roll*3)|0]):[.9+roll*.2,.9+roll*.2,.95+roll*.1]); const g=.86+.3*LOOK.seed(t.x,t.z,7); mesh.setColorAt(t.id,c.setRGB(k[0]*g,k[1]*g,k[2]*g));
    X[i]=t.x; Z[i]=t.z; far[i]=M_.far; near[i]=(t.tree||t.s>1.2?1:.8)*Math.max(.7,Math.min(1.3,t.s)); FOREST.kinds[t.kind]=(FOREST.kinds[t.kind]||0)+1; mesh.setVisibleAt(t.id,false); });
  mesh.name='forest'; mesh.frustumCulled=false; mesh.receiveShadow=true; mesh.castShadow=false; mesh.sortObjects=false; scene.add(mesh); FOREST.mesh=mesh;
  const idOf=all.map(t=>ids[t.kind]), slot=all.map(t=>t.id);
  FOREST.tick=()=>{ FOREST.cut=Math.min(430,2.35/Math.max(1e-4,scene.fog?scene.fog.density:.0054)+12); const cx=camera.position.x, cz=camera.position.z, cut=FOREST.cut; let n=0;
    for(let i=0;i<N;i++){ const dx=X[i]-cx, dz=Z[i]-cz, D=Math.sqrt(dx*dx+dz*dz), q=D/near[i], l=D>cut*far[i]?-1:q<W.close?0:q<W.mid?1:2; if(l>=0)n++; if(l!==lod[i]){ const id=slot[i]; if((l<0)!==(lod[i]<0)||lod[i]===-2)mesh.setVisibleAt(id,l>=0); if(l>=0)mesh.setGeometryIdAt(id,idOf[i][l]); lod[i]=l; } }
    FOREST.visible=n; };
  FOREST.tick(); return mesh; };
W.close=46; W.mid=120;
LOOK.report.wilds={tris:Object.fromEntries(Object.values(MODELS).map(m=>[m.name,m.geo.map(s=>s.count())]))};
