// The citadel of Vaneth. It has been added to for nine hundred years by people
// who did not speak to each other, and it leans.
{
const K=LOOK.keep, {INK,GLASS,bench,tower,lancet,needle,hat,fire,lamp,chain,cage,banner,gargoyle,hooded,scaffold,flyer,bridge,ivy,halo}=K, TAU=Math.PI*2;
const RED=[.78,.17,.2], PLUM=[.42,.24,.62], ASH=[.6,.55,.52]; K.CLOTH={RED,PLUM,ASH};
// ---- walls, for here and for the city --------------------------------------
// One stretch of wall in its own frame: +x along it, +z out. o.walk: how far
// out the parapet stands over the face.
const wallRun=K.wallRun=(B,x1,z1,x2,z2,H,o={})=>{ const len=Math.hypot(x2-x1,z2-z1), nx=(z2-z1)/len, nz=-(x2-x1)/len, out=o.flip?-1:1, ry=Math.atan2(nx*out,nz*out), S=k=>LOOK.seed((x1+x2)/2,(z1+z2)/2,k), base=o.y||0, ink=o.ink||INK.stone;
  B.in((x1+x2)/2,base,(z1+z2)/2,ry,b=>{ const L=len/2+.06, top=H+.9, foot=o.foot??1.75;
    const prof=[[foot,0],[1.24,3.2],[1.1,H-2.3],[1.95,H-.8],[1.95,top]], u=S(1)*4; let run=0;
    for(let i=0;i<prof.length-1;i++){ const [a,y]=prof[i],[c,Y]=prof[i+1], d=Math.hypot(c-a,Y-y); b.sheet('keep',[[-L,y,a],[L,y,a],[L,Y,c],[-L,Y,c]],[u,run/12,u+len/12,(run+d)/12],i===2?INK.soot:ink); run+=d; }
    b.sheet('keep',[[-L,top,1.95],[L,top,1.95],[L,top,-1.08],[-L,top,-1.08]],[u,0,u+len/12,.25],INK.pale); if(!o.noBack)b.sheet('keep',[[L,0,-1.08],[-L,0,-1.08],[-L,top,-1.08],[L,top,-1.08]],[u,0,u+len/12,top/12],ink);
    b.box('keep',len+.1,.32,.3,0,3.15,1.22,{ink:INK.pale,soft:.1,skip:[0,1,5]});
    const n=Math.max(1,Math.round(len/2.0)); for(let i=0;i<n;i++){ const x=-len/2+len*(i+.5)/n; b.box('keep',.62,1.5,.85,x,H-2.25,1.35,{ink:INK.pale,shift:[0,.25],top:[1,1.3],skip:[2,3,5]}); }
    const g=Math.max(1,Math.round(len/2.45)); for(let i=0;i<g;i++){ const q=S(20+i), x=-len/2+len*(i+.5)/g; if(q<(o.ruin??.07))continue; const h=q<.2?.55:1.35+q*.5; b.box('keep',1.32,h,.72,x,top-.05,1.5,{top:[.62+q*.2,.55],r:[(S(40+i)-.5)*.1,0,(S(60+i)-.5)*.12],ink:q>.85?INK.pale:ink,skip:[3]}); }
    if(o.dress)o.dress(b,len,H,S); }); return B; };
// an arrow slit with somebody up behind it
const slit=K.slit=(b,x,y,z,c,h=1.7)=>{ b.sheet('keepglow',[[x-.15,y,z],[x+.15,y,z],[x+.15,y+h,z],[x-.15,y+h,z]],[.77,.02,.98,.23],c); b.box('keep',.85,.24,.3,x,y-.28,z,{ink:INK.pale}); b.box('keep',.75,.34,.3,x,y+h,z,{top:[.6,1],ink:INK.pale}); for(const s of[-1,1])b.box('keep',.17,h,.22,x+s*.25,y,z,{ink:INK.soot}); };
// ---- the keep ----------------------------------------------------------------
{ const B=bench(0,0,0), half=(x,z)=>[x*Math.SQRT2,z*Math.SQRT2];
  // the hall storey in the same stone as what stands on it, the door left clear
  for(const s of[-1,1]){ B.box('keep',15.2,7.5,.4,s*9.95,0,14.32,{soft:.05}); B.box('keep',.4,7.5,28.8,s*17.32,0,0,{soft:.05}); for(const x of[-13,-6.5,0,6.5,13])if(s<0)B.box('keep',1.5,7.2,1.2,x,0,-14.6,{top:[.8,.35],shift:[0,.35],ink:INK.pale}); for(const z of[-8,0,8])B.box('keep',1.2,7.2,1.5,s*17.6,0,z,{top:[.35,.8],shift:[-s*.35,0],ink:INK.pale}); B.box('keep',1.7,9,1.5,s*10.8,0,14.6,{top:[.8,.4],shift:[0,-.3],ink:INK.pale}); }
  B.box('keep',35,7.5,.4,0,0,-14.32,{soft:.05}); B.box('keep',4.8,4.3,.4,0,3.2,14.32,{soft:.05});
  const ring=(y,x,z)=>{ const [a,b]=half(x,z); return [y,a,0,0,b]; };
  B.loft('keep',[ring(7,17.9,14.9),ring(7.7,17.9,14.9),ring(8.6,16,13),ring(23,15.6,12.6),ring(23.2,16.3,13.3),ring(23.9,16.3,13.3),ring(24.4,15.3,12.3),ring(39,14.7,11.7),ring(40,16,13),ring(41,16,13)],{seg:4,soft:.12,foot:true});
  // the front: a slab between two towers, a rose in it, and a gable over
  B.box('keep',22.4,33.5,2.6,0,7.5,13,{top:[.97,1],soft:.08});
  for(const s of[-1,1])for(const x of[7.3,11]){ B.box('keep',1.5,33,1.5,s*x,7.5,14.5,{top:[.7,.5],shift:[0,-.35],ink:INK.pale}); needle(B,s*x,40,14.1,.62,x>9?9:7,{}); }
  { const G=[[-12.2,40.4],[12.2,40.4],[0,58]], z=14.3; B.sheet('keep',[[-12.2,40.4,z],[12.2,40.4,z],[.01,58,z],[-.01,58,z]],[0,3.4,2,4.8],INK.stone); B.sheet('keep',[[12.2,40.4,11.7],[-12.2,40.4,11.7],[-.01,58,11.7],[.01,58,11.7]],[0,3.4,2,4.8],INK.stone);
    for(const s of[-1,1]){ B.limb('keep',[[s*12.9,39.8,13],[s*6.4,49.2,13],[0,58.6,13]],[1.25,1.1,1.0],{seg:4,soft:.2,ink:INK.pale}); for(let i=1;i<6;i++){ const t=i/6; B.limb('keep',[[s*mix(12.9,0,t),mix(39.8,58.6,t)+.7,13],[s*mix(12.9,0,t)+s*.5,mix(39.8,58.6,t)+1.9,13.1],[s*mix(12.9,0,t)+s*1.25,mix(39.8,58.6,t)+1.9,13.1]],[.45,.36,.2],{seg:4,ink:INK.pale}); } }
    needle(B,0,57.6,13,.8,9); B.in(0,47.4,14.36,0,b=>roseAt(b,2.5,.6)); }
  // the great rose, in a deep pointed recess
  function roseAt(b,R,k){ const n=24, P=Array.from({length:n+1},(_,i)=>{ const a=TAU*i/n; return [Math.cos(a)*R,Math.sin(a)*R,0]; }); b.fan('keepglow',[0,0,0],P,[.75,.75],P.map(p=>[.75+p[0]/R*.247,.75+p[1]/R*.247]),[2.1*k,2*k,2.2*k]);
    for(const [q,w,z] of[[1.03,.075,.25],[1.15,.09,.7]])b.limb('keep',Array.from({length:25},(_,i)=>{ const a=TAU*i/24; return [Math.cos(a)*R*q,Math.sin(a)*R*q,z*Math.min(1,R/5)]; }),Array(25).fill(R*w),{seg:4,soft:.3,ink:q>1.1?INK.stone:INK.pale});
    if(R>4)for(let i=0;i<12;i++){ const a=TAU*i/12; b.limb('keep',[[Math.cos(a)*R*.2,Math.sin(a)*R*.2,.18],[Math.cos(a)*R*.99,Math.sin(a)*R*.99,.18]],[.13,.17],{seg:4,ink:INK.stone}); } }
  K.rose=roseAt; B.in(0,27,14.42,0,b=>roseAt(b,6.1,.62)); halo(B,[0,27,17],46,[.62,.2,.5],.34);
  B.limb('keep',[[-6.9,19,14.6],[-7.1,29,14.8],[-5.2,34.6,14.8],[0,38.8,14.8],[5.2,34.6,14.8],[7.1,29,14.8],[6.9,19,14.6]],Array(7).fill(.55),{seg:4,soft:.3,ink:INK.pale});
  // below it a row of the old watch, hooded, and five lights
  for(let i=-2;i<=2;i++)lancet(B,i*2.75,9.1,14.35,1.45,5.4,i%2?GLASS.violet:GLASS.rose,{d:.45}); B.box('keep',15.4,.55,1.5,0,15.5,14.6,{ink:INK.pale});
  for(let i=-3;i<=3;i++)B.in(i*2.05,16,14.9,(i%2)*.06,b=>{ b.loft('keep',[[0,.72,0,0,.55],[1.6,.5,0,0,.4],[2.55,.6,0,0,.42],[2.9,.34],[3.3,.36,0,.06],[3.75,.2],[4.1,.02,0,-.1]],{seg:7,ink:INK.bone}); b.sheet('keepglow',[[-.12,3.1,.4],[.12,3.1,.4],[.1,3.36,.38],[-.1,3.36,.38]],[.8,.05,.95,.2],[.9,.42,.16]); });
  // the door: three arches one inside the other and a gable on their backs
  for(const s of[-1,1]){ B.box('keep',1.7,7.4,2.4,s*4.5,0,15.5,{top:[.86,.9],ink:INK.stone}); needle(B,s*4.5,7.2,15.7,.62,8.2); addBoxCollider(s*4.5,15.5,1.7,2.4,0); }
  for(let i=0;i<3;i++){ const w=3.7-i*.42, z=16.3-i*.62, y=9.6-i*.5; B.limb('keep',[[-w,3.6-i*.1,z],[-w,5.2,z],[-w*.72,7.6,z],[0,y,z],[w*.72,7.6,z],[w,5.2,z],[w,3.6-i*.1,z]],Array(7).fill(.3),{seg:4,soft:.4,ink:i%2?INK.stone:INK.pale}); if(i<2)for(const s of[-1,1])B.loft('keep',[[0,.42,s*w,z],[.5,.26,s*w,z],[3.4,.22,s*w,z],[3.75,.4,s*w,z]],{seg:6,ink:INK.pale}); }
  B.sheet('keep',[[-4.6,7.3,16.2],[4.6,7.3,16.2],[.01,13.6,16.2],[-.01,13.6,16.2]],[0,.5,.8,1.1]); B.sheet('keeplead',[[-5.2,7,16.5],[0,13.9,16.5],[0,13.9,14],[-5.2,7,14]].reverse(),[0,0,.3,.9]); B.sheet('keeplead',[[5.2,7,16.5],[0,13.9,16.5],[0,13.9,14],[5.2,7,14]],[0,0,.3,.9]);
  B.fan('keepglow',[0,6,14.56],[[-2.7,3.7,14.56],[2.7,3.7,14.56],[2.8,5.2,14.56],[1.9,7.1,14.56],[0,8.6,14.56],[-1.9,7.1,14.56],[-2.8,5.2,14.56],[-2.7,3.7,14.56]],[.75,.62],[[.55,.5],[.95,.5],[.97,.6],[.9,.72],[.75,.86],[.6,.72],[.53,.6],[.55,.5]],[1.5,1.2,1]); halo(B,[0,6.5,17],15,[1,.5,.2],.4); needle(B,0,13.2,15.4,.5,4.6);
  // lead over the nave, and lights down its flanks
  for(const s of[-1,1]){ const e=[s*14.6,41,12], r=[0,55.5,12]; const q=[[e[0],41,s*12],[e[0],41,-s*12],[0,55.5,-s*12],[0,55.5,s*12]]; B.sheet('keeplead',q,[0,0,2.7,2.3],INK.lead); for(let i=0;i<4;i++)B.in(s*11.4,43.4,-8.5+i*5.6,s*Math.PI/2,b=>{ b.box('keep',2,2.6,2.6,0,0,-.4); b.sheet('keeplead',[[-1.4,2.4,1.1],[0,4.8,1.1],[0,4.8,-3],[-1.4,2.4,-3]].reverse(),[0,0,.3,.3]); b.sheet('keeplead',[[1.4,2.4,1.1],[0,4.8,1.1],[0,4.8,-3],[1.4,2.4,-3]],[0,0,.3,.3]); lancet(b,0,.5,.92,.8,2.2,GLASS.amber,{t:.14}); });
    for(let i=0;i<4;i++)B.in(s*15.5,0,-7.2+i*4.4,s*Math.PI/2,b=>{ lancet(b,0,10.5,.42,1.7,9,i%2?GLASS.violet:GLASS.rose); lancet(b,0,26,.1,1.5,8.5,i===2?GLASS.amber:GLASS.violet); }); }
  B.in(0,0,-12.7,Math.PI,b=>{ for(let i=-2;i<=2;i++){ lancet(b,i*4.3,10.5,.35,1.9,9.5,i%2?GLASS.rose:GLASS.violet); lancet(b,i*4.3,26,.05,1.6,9,i?GLASS.violet:GLASS.amber); if(i<2)b.box('keep',1.2,31,1.5,i*4.3+2.15,8,.6,{top:[.7,.4],shift:[0,-.4],ink:INK.pale}); } });
  for(const [x,z,r] of[[-15.8,14.2,-.5],[15.8,14.2,.5],[-16.2,-13,-2.5],[16.2,-13,2.5]])gargoyle(B,x,40.6,z,r,1.7); for(const s of[-1,1]){ gargoyle(B,s*4.5,14.6,15.9,0,.55); gargoyle(B,s*7.3,24,15,s*.25,.95); }
  for(const s of[-1,1])banner(B,s*9.15,38,14.55,2.5,20,s<0?RED:PLUM,{n:7});
  B.done(); }
// four corner towers, no two the same age. They start on corbels over the
// hall's own corners, so the lanes under them keep their width.
[[-14.6,11.6,56,4.5,3.5,24,[-.8,.6],GLASS.violet],[14.6,11.6,44,4.7,3.8,17,[.9,.3],GLASS.amber],[14.6,-11.6,66,4.3,3.2,25,[.8,-1.2],GLASS.rose],[-14.6,-11.6,40,4.8,4.1,0,[-.6,-.4],GLASS.amber]].forEach(([x,z,h,r,r1,cap,lean,glass],i)=>{ const B=bench(x,0,z);
  B.loft('keep',[[2.6,.4,-Math.sign(x)*-.6,Math.sign(z)*.6],[4.6,3.3],[7.2,4.0],[8.2,r*1.12]],{seg:8,top:false,ink:INK.soot});
  tower(B,{y:8,h:h-8,r,r1,crown:cap?'hat':'spikes',hat:cap,lean,glass,id:i,sheer:true,bands:[.22,.5,.78],ribs:2,bend:[[-3,1],[2.4,1.6],[2.6,-2.4],[0,0]][i]}); if(!cap)fire(B,lean[0],h+1.6,lean[1],1.7); B.done(); });
// the great tower over the crossing, open at the top like a lantern
{ const B=bench(0,0,-1), y0=40, h=36; tower(B,{y:y0,h,r:8.7,r1:6.9,lean:[1.1,-.8],crown:'spikes',glass:GLASS.violet,odd:GLASS.amber,lights:2,lit:.8,bands:[.3,.5,.84],sheer:true,id:9});
  const cx=1.1, cz=-.8, T=y0+h+2.8;
  for(let k=0;k<4;k++){ const a=k*Math.PI/2; B.in(Math.sin(a)*7.35+.5,61.3,Math.cos(a)*7.35-.3,a,b=>{ // the moon clock: one hand for the watch, one for the hour in it
      const P=(R,n=24)=>Array.from({length:n+1},(_,i)=>[Math.sin(TAU*-i/n)*-R,Math.cos(TAU*i/n)*R,0]).reverse(); const face=P(3.5); b.box('keep',8.6,8.6,1.1,0,-4.3,-.35,{ink:INK.stone,soft:.1}); b.fan('keepglow',[0,0,.32],face.map(p=>[p[0],p[1],.32]),[.87,.12],face.map(p=>[.87+p[0]*.03,.12+p[1]*.03]),[.78,.95,1.45]); b.limb('keep',P(3.8).map(p=>[p[0],p[1],.35]),Array(25).fill(.42),{seg:4,ink:INK.bronze}); b.limb('keep',P(2.35).map(p=>[p[0],p[1],.36]),Array(25).fill(.07),{seg:4,ink:INK.void});
      for(let i=0;i<12;i++){ const q=TAU*i/12; b.box('keep',i%3?.16:.34,i%3?.55:.95,.12,Math.sin(q)*(i%3?2.62:2.48),Math.cos(q)*(i%3?2.62:2.48),.34,{r:[0,0,-q],ink:INK.void}); } b.box('keep',.42,2.5,.14,0,0,.42,{r:[0,0,-2.1],top:[.2,1],ink:INK.void}); b.box('keep',.28,3.2,.14,0,0,.5,{r:[0,0,.52],top:[.2,1],ink:INK.void}); needle(b,-3.9,3.9,.1,.3,3,{knobs:false}); needle(b,3.9,3.9,.1,.3,3,{knobs:false}); }); }
  for(let j=0;j<8;j++){ const a=TAU*(j+.5)/8, x=cx+Math.sin(a)*5.2, z=cz+Math.cos(a)*5.2; B.loft('keep',[[T-.4,1.15,x,z],[T+.8,.72,x,z],[T+7.4,.62,x,z],[T+8.4,1.2,x,z]],{seg:5}); const b=TAU*(j+1.5)/8; B.limb('keep',[[x,T+6.6,z],[mix(x,cx+Math.sin(b)*5.2,.5),T+9,mix(z,cz+Math.cos(b)*5.2,.5)],[cx+Math.sin(b)*5.2,T+6.6,cz+Math.cos(b)*5.2]],[.4,.4,.4],{seg:4,ink:INK.pale}); }
  // the Ember itself: what the city is named for, burning where all can see it
  B.loft('keep',[[T-.4,3.4,cx,cz],[T+.7,2.2,cx,cz],[T+1.4,2.7,cx,cz]],{seg:8,ink:INK.bronze}); for(let j=0;j<5;j++){ const a=j*1.26; K.tongue(B,cx+Math.sin(a)*(j?1.1:0),T+1.2,cz+Math.cos(a)*(j?1.1:0),j?1.0:1.7,j?4.4:7.2,[1.9,1.4,1.1]); } halo(B,[cx,T+4,cz],62,[1,.42,.13],.62);
  B.loft('keep',[[T+8.2,6.9,cx,cz],[T+9.2,7.1,cx,cz],[T+10,6.2,cx,cz]],{seg:8,foot:true,ink:INK.pale});
  const Y=T+10, SP=t=>[cx+Math.sin(t*3.1)*.9*t-1.1*t*t,cz-1.4*t*t], R=[[0,5.7],[.05,4.9],[.18,3.55],[.36,2.35],[.56,1.4],[.76,.7],[.92,.28],[1,.05]], H=34;
  B.loft('keep',R.map(([t,q])=>[Y+t*H,q,...SP(t)]),{seg:8,soft:.3}); for(let j=0;j<8;j++){ const a=Math.PI/8+TAU*j/8; for(let i=1;i<8;i++){ const t=i/8.6, r=mix(4.9,.2,Math.pow(t,.62)), p=SP(t); B.box('keep',.34*(1.3-t),1.05*(1.4-t),1.15*(1.3-t),p[0]+Math.sin(a)*(r+.15),Y+t*H,p[1]+Math.cos(a)*(r+.15),{r:[.7,a,0],top:[.4,.4],ink:INK.pale}); }
    if(j%2===0)B.in(cx+Math.sin(TAU*(j+1)/8)*4.35,0,cz+Math.cos(TAU*(j+1)/8)*4.35,TAU*(j+1)/8,b=>{ lancet(b,0,Y+1.4,.1,1.1,3.8,GLASS.amber,{t:.2}); b.box('keep',2.1,.8,1.6,0,Y+5.1,-.5,{top:[.1,.4],ink:INK.pale}); }); needle(B,cx+Math.sin(a)*6.4,T+9.6,cz+Math.cos(a)*6.4,.6,9.5); }
  { const p=SP(1); B.loft('keep',[[Y+H-.4,.12,...p],[Y+H+.6,.55,...p],[Y+H+1.2,.12,...p],[Y+H+4.4,.02,...p]],{seg:6,ink:INK.bronze}); halo(B,[p[0],Y+H+1,p[1]],9,[.6,.75,1.4],.7); }
  K.crown={x:cx,y:Y+9,z:cz-1}; B.done(); }
// ---- the towers beside it --------------------------------------------------------
{ const B=bench(31.6,0,-17); tower(B,{h:68,r:5.1,r1:3.7,lean:[1.6,-1],hat:29,bend:[3.4,-2.2],glass:GLASS.rose,odd:GLASS.moon,bands:[.18,.42,.72],id:21,ribs:2}); addCollider(31.6,-17,6.2); for(let j=0;j<4;j++){ const a=.4+j*Math.PI/2; hat(B,Math.sin(a)*5.6+.6,52,Math.cos(a)*5.6-.4,1.25,7,{seg:6,bend:[.4,.2]}); B.loft('keep',[[42,.2,Math.sin(a)*4.3+.6,Math.cos(a)*4.3-.4],[46,1.3,Math.sin(a)*5.6+.6,Math.cos(a)*5.6-.4],[52.2,1.2,Math.sin(a)*5.6+.6,Math.cos(a)*5.6-.4]],{seg:6}); B.in(Math.sin(a)*6.75+.6,0,Math.cos(a)*6.75-.4,a,b=>slit(b,0,47.6,0,GLASS.amber,2.2)); } banner(B,0,40,5.4,2.2,15,RED,{n:6}); B.done(); }
{ const B=bench(-31.6,0,-17); tower(B,{h:55,r:5.1,r1:4.3,lean:[-1.4,-.6],crown:'broken',glass:GLASS.amber,bands:[.2,.48,.74],id:22,ribs:2}); addCollider(-31.6,-17,6.2); scaffold(B,-1.2,43.5,3.9,0,9,13,2.4,{sheet:true}); scaffold(B,-5.2,44,-.6,-Math.PI/2,8,11,2.2); for(const z of[-3.5,3.5])B.limb('wood',[[-4.6,44,z],[-8.6,44.1,z*.9]],[.2,.16],{seg:4});
  B.limb('wood',[[-1.4,54,-.6],[-1.2,64,-.4]],[.32,.22],{seg:5}); B.limb('wood',[[2.6,60.4,-1],[-1.2,63.6,-.4],[-9.4,66.4,.9]],[.2,.24,.14],{seg:5}); chain(B,[-9.2,66.2,.9],[-9.2,52,.9],0,.9); B.box('keep',1.9,1.5,1.6,-9.2,50.4,.9,{r:[.1,.4,.08]}); lamp(B,-1.4,57.8,3.4,.5); fire(B,1.6,55.6,-1.4,.9); B.done(); }
// buttress piers on the bailey side of the lanes, and what they throw across
for(const s of[-1,1])for(const [z,h] of[[-1,25],[14.4,21]]){ const B=bench(s*29.3,0,z); B.box('keep',3.8,h*.55,2.3,0,0,0,{top:[.9,.88]}); B.box('keep',3.0,h*.45,1.9,-s*.1,h*.55,0,{top:[.86,.86],ink:INK.stone}); B.box('keep',4.0,.6,2.5,0,h*.55-.3,0,{ink:INK.pale}); B.box('keep',3.6,.8,2.5,-s*.1,h,0,{ink:INK.pale}); needle(B,-s*.1,h+.6,0,1.0,11,{lean:[s*.4,0]}); lancet(B,0,h*.2,1.12,1.1,4,GLASS.dim); gargoyle(B,s*1.7,h*.55,0,s*Math.PI/2,.9); addBoxCollider(s*29.3,z,3.9,2.4,0);
  flyer(B,[-s*1.6,h-2.4,0],[-s*13.9,h+7.5,z>9?-2.6:0],1.2,1.9); flyer(B,[-s*1.7,h*.55-1,0],[-s*13.6,h*.55+6.4,z>9?-2.4:0],1.1,1.6); B.done(); }
// ways between the towers for people who would rather not go down
{ const B=bench(0,0,0); bridge(B,[31.8,33,-20.5],[47.6,31,-46],3.0,4.2); bridge(B,[-31.9,38.5,-20.5],[-47.8,37,-45.8],3.0,4.2,GLASS.violet); B.done(); }
{ const B=bench(0,0,0); bridge(B,[17.6,50,-13],[28.4,51.2,-16.6],2.6,3.8,GLASS.rose); bridge(B,[-16.2,42,9.4],[-30,43.6,-12.8],2.8,4,GLASS.amber); for(const [b,g] of[[[-13.6,64,10.6],6],[[14.6,52,11],8],[[31.5,74,-16.4],7],[[-32,57,-16],7]]){ const d=unitTo([1.1,77.4,-1.8],b,7.4); chain(B,d,b,g,1.9); const m=[mix(d[0],b[0],.5),mix(d[1],b[1],.5)-g,mix(d[2],b[2],.5)]; lamp(B,m[0],m[1]-4.2,m[2],.85,GLASS.moon,{halo:12}); B.limb('dark',[[m[0],m[1],m[2]],[m[0],m[1]-1.2,m[2]]],[.09,.09],{seg:3}); } B.done(); }
function unitTo(a,b,r){ const d=Math.hypot(b[0]-a[0],b[2]-a[2]); return [a[0]+(b[0]-a[0])/d*r,a[1],a[2]+(b[2]-a[2])/d*r]; }
function mix(a,b,t){ return a+(b-a)*t; }
// ---- the curtain -----------------------------------------------------------------
{ const R=49, H=11, inside=(b,len,h,S)=>{ for(let i=0;i<3;i++){ const x=-len/2+len*(i+.5)/3; if(S(80+i)<.7)slit(b,x,6,1.18,GLASS.amber); } if(S(90)<.45)ivy(b,(S(91)-.5)*len*.6,0,1.35,0,4+S(92)*5,8.5); if(S(93)<.4)gargoyle(b,(S(94)-.5)*len*.5,H-1.2,2.1,0,.8); };
  const side=(x1,z1,x2,z2,n)=>{ for(let i=0;i<n;i++){ const B=bench(0,0,0), a=i/n, b=(i+1)/n; wallRun(B,x1+(x2-x1)*a,z1+(z2-z1)*a,x1+(x2-x1)*b,z1+(z2-z1)*b,H,{dress:inside,ruin:.12}); B.done(); } };
  side(R,-R,-R,-R,7); side(R,R,R,-R,7); side(-R,-R,-R,R,7); side(-R,R,-6,R,3); side(6,R,R,R,3);
  [[R,-R,55,4.7,3.3,'hat',30,GLASS.violet],[-R,-R,62,4.7,3.4,'spikes',0,GLASS.amber],[R,R,36,3.5,2.9,'hat',22,GLASS.amber],[-R,R,31,4.8,4,'broken',0,GLASS.rose]].forEach(([x,z,h,r,r1,crown,cap,glass],i)=>{ const B=bench(x,0,z); tower(B,{h,r,r1,crown,hat:cap,glass,id:30+i,ribs:2,lean:[Math.sign(x)*.7,Math.sign(z)*.5]}); addCollider(x,z,r+.5>4.5?5.3:3.7); if(crown==='spikes')fire(B,-.7,h+1.7,-.5,1.6); if(crown==='broken'){ scaffold(B,1.5,15,-4,Math.PI,8,12,2.2,{sheet:true}); for(const q of[-3,3])B.limb('wood',[[q+1.5,14.6,-3],[q+1.5,14.8,-6.8]],[.2,.16],{seg:4}); lamp(B,1.5,22,-6.6,.4); } banner(B,Math.sign(x)*0,h*.62,z>0?r*1.05:-r*1.05-.2,2,9,i%2?PLUM:RED); B.done(); });
  // the gatehouse: two crooked towers, a brow between them, teeth in the arch
  const B=bench(0,0,R); for(const s of[-1,1]){ tower(B,{x:s*6.1,h:s<0?24:21,r:2.95,r1:2.5,lean:[s*.5,.2],hat:s<0?13:11,glass:GLASS.amber,lights:2,id:40+s,ribs:2,bend:[s*1.4,.8]}); banner(B,s*6.2,17.5,3.35,1.7,9,RED); }
  B.box('keep',9.6,7.2,3.4,0,7,0,{soft:.1}); B.box('keep',10.4,.6,4.2,0,14,0,{ink:INK.pale}); for(let i=-2;i<=2;i++){ B.box('keep',1.2,1.7,3.8,i*2.1,14.5,0,{top:[.6,.7]}); B.box('keep',.7,1.3,.9,i*2.1,12.7,1.8,{shift:[0,.3],ink:INK.soot}); }
  for(const z of[1.75,-1.75])B.limb('keep',[[-3.1,3.4,z],[-3,5.4,z],[-1.7,7.4,z],[0,8.6,z],[1.7,7.4,z],[3,5.4,z],[3.1,3.4,z]],Array(7).fill(.42),{seg:4,ink:INK.pale});
  B.sheet('keep',[[-3,5.4,1.68],[-1.7,7.4,1.68],[-3,8,1.68],[-3.4,6,1.68]].reverse(),[0,0,.2,.2]); B.sheet('keep',[[3,5.4,1.68],[3.4,6,1.68],[3,8,1.68],[1.7,7.4,1.68]],[0,0,.2,.2]);
  for(let i=-3;i<=3;i++)B.limb('dark',[[i*.78,8.4-Math.abs(i)*.4,.2],[i*.78,5.9-Math.abs(i)*.18,.2],[i*.78,5.2-Math.abs(i)*.18,.2]],[.11,.12,.01],{seg:4}); for(const y of[6.4,7.2])B.box('dark',5,.16,.16,0,y,.2);
  B.in(0,11,1.75,0,b=>roseMini(b,1.35)); for(const s of[-1,1])gargoyle(B,s*3.1,10.2,2.1,s*.2,.8);
  function roseMini(b,R){ const P=Array.from({length:17},(_,i)=>{ const a=TAU*i/16; return [Math.cos(a)*R,Math.sin(a)*R,0]; }); b.fan('keepglow',[0,0,0],P,[.75,.75],P.map(p=>[.75+p[0]/R*.247,.75+p[1]/R*.247]),[1.5,1.4,1.5]); b.limb('keep',P.map(p=>[p[0]*1.1,p[1]*1.1,.2]),Array(17).fill(.2),{seg:4,ink:INK.pale}); }
  B.done();
  // two of the Tall Ones stand on the wall beside it and hold their lamps over
  // the road; two more wait inside
  for(const s of[-1,1]){ const D=bench(s*16.5,0,R+.9); D.loft('keep',[[5.6,.3,0,-.8],[8.4,2.3,0,-.3],[10.6,3.6],[11.4,3.7],[11.7,3.3]],{seg:8,ink:INK.pale}); hooded(D,0,11.6,0,-s*.12,.98,{ink:INK.stone}); D.done(); const C=bench(s*11.2,0,30); C.box('keep',5,1.5,5,0,0,0,{top:[.9,.9],ink:INK.pale}); hooded(C,0,1.45,0,-s*.5,.66,{arms:'sword',ink:INK.stone}); C.done(); addBoxCollider(s*11.2,30,5,5,0); }
  for(const s of[-1,1])for(const z of[23.6,40]){ const D=bench(s*6.6,0,z); D.loft('keep',[[0,.85],[.5,.62],[1.3,.5],[1.6,.72]],{seg:6,ink:INK.pale}); fire(D,0,1.55,0,.55); D.done(); addCollider(s*6.6,z,.7); } }
// the ranges against the curtain
[[-30,-42,0,0],[30,-42,0,1],[42,-2,-1,0],[42,26,-1,0],[-42,-2,1,0],[-42,26,1,0],[-31,40,2,0],[31,40,2,0]].forEach(([x,z,q,chapel],i)=>{ const B=bench(x,0,z,q*Math.PI/2), h=chapel?10:7.2+(i%3)*.8, rise=chapel?9:6.4, w=12,d=8, g=i%3?GLASS.amber:GLASS.violet; B.box('keep',w,h,d,0,0,0,{soft:.06,top:[.98,.97]}); B.box('keep',w+.7,.5,d+.7,0,h-.2,0,{ink:INK.pale});
  const kink=(LOOK.seed(x,z,5)-.5)*1.2; for(const s of[1,-1]){ const e=d/2+.7; B.sheet('keeplead',s>0?[[-w/2-.5,h+.1,e],[w/2+.5,h+.1,e],[w/2+.5,h+rise,0],[-w/2-.5,h+rise+kink,0]]:[[w/2+.5,h+.1,-e],[-w/2-.5,h+.1,-e],[-w/2-.5,h+rise+kink,0],[w/2+.5,h+rise,0]],[0,0,w/9,.9]); B.sheet('keep',s>0?[[w/2,h,d/2],[w/2,h,-d/2],[w/2,h+rise,-.01],[w/2,h+rise,.01]]:[[-w/2,h,-d/2],[-w/2,h,d/2],[-w/2,h+rise+kink,.01],[-w/2,h+rise+kink,-.01]],[0,.6,.66,1.1]);
    for(let k=-1;k<=1;k++){ if(s>0||chapel){ B.in(k*3.9,0,s*d/2,s>0?0:Math.PI,b=>lancet(b,0,h*.3,.1,1.15,h*.5,LOOK.seed(x+k,z,s+3)<.7?g:GLASS.dim)); } } for(let k=0;k<4;k++){ B.box('keep',.8,h*.92,1.1,-w/2+w*k/3,0,s*(d/2+.25),{top:[.8,.4],shift:[0,-s*.3],ink:INK.pale}); if(k===0||k===3)needle(B,-w/2+w*k/3,h-.2,s*(d/2+.2),.34,3.6); } }
  if(chapel){ B.loft('keep',[[h+rise-2,1.2],[h+rise+3,1.0]],{seg:6}); hat(B,0,h+rise+3,0,1.2,9,{bend:[.7,.4]}); } else { B.box('keep',1.3,rise+3.4,1.3,w*.28,h,-1.6,{top:[.8,.8],r:[0,0,.03]}); B.box('keep',1.6,.4,1.6,w*.28-.1,h+rise+3.2,-1.6,{ink:INK.pale}); }
  B.done(); });
// ---- the orrery round the spire --------------------------------------------------
// Three bronze rings and four small moons, turning once in four minutes. Its
// own two meshes, since it moves.
{ const own={}, kept=binTarget; binTarget=own; const B=bench(0,0,0), ringOf=(R,tilt,ry,w)=>B.in(0,0,0,ry,b=>{ const P=Array.from({length:41},(_,i)=>{ const a=TAU*i/40; return [Math.cos(a)*R,0,Math.sin(a)*R]; }); b.limb('keep',P,Array(41).fill(w),{seg:4,soft:.5,ink:INK.bronze,side:[0,1,0]}); for(let i=0;i<12;i++){ const a=TAU*i/12; b.box('keep',.3,1.1,.3,Math.cos(a)*R,-.55,Math.sin(a)*R,{r:[0,-a,0],ink:INK.bronze}); } },1,tilt);
  ringOf(12.5,.42,0,.3); ringOf(10.4,-.5,1.1,.26); ringOf(14.6,.16,2.3,.24);
  for(const [R,tilt,ry,a,s,c] of[[12.5,.42,0,.6,1.5,GLASS.moon],[10.4,-.5,1.1,2.4,1.0,GLASS.rose],[14.6,.16,2.3,4.2,1.2,GLASS.gold],[14.6,.16,2.3,1.1,.8,GLASS.ice]])B.in(0,0,0,ry,b=>b.loft('keepglow',[[-s,.02],[-s*.7,s*.7],[0,s],[s*.7,s*.7],[s,.02]].map(q=>[q[0]+0,q[1],Math.cos(a)*R,Math.sin(a)*R]),{seg:8,ink:c.map(v=>v*.7)}),1,tilt);
  B.done(); binTarget=kept; const G=new THREE.Group(); G.position.set(K.crown.x,K.crown.y+4,K.crown.z);
  for(const k in own){ const g=own[k][0]; if(k==='keepglow'){ const u=g.attributes.uv; for(let i=0;i<u.count;i++)u.setXY(i,.8+.15*(i%2),.05+.15*((i>>1)%2)); } const o=new THREE.Mesh(g,MATS[k]); o.name='citadel-orrery'; o.onBeforeRender=()=>{ G.rotation.y=K.clock.value*TAU/240; G.rotation.x=.12*Math.sin(K.clock.value*.05); }; G.add(o); } scene.add(G); K.orrery=G; }
}
