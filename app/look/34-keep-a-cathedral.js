// The Cathedral of Hours, from the street. The model keeps its plan, its door
// and its bells; what goes on here is what nine centuries of donors paid for.
{
const K=LOOK.keep, {INK,GLASS,bench,lancet,needle,hat,gargoyle,hooded,flyer,ivy,halo,tongue}=K, TAU=Math.PI*2, SQ=Math.SQRT2;
const B=bench(CATHEDRAL.x,0,CATHEDRAL.z), PALE=INK.pale, lit=[.87,.12];
// a clock as big as a cart: one tells the hour, the other how long is left
const dial=K.dial=(b,y,z,R,c,turn)=>{ const P=(q,n=20)=>Array.from({length:n+1},(_,i)=>[Math.cos(TAU*i/n)*q,y+Math.sin(TAU*i/n)*q,z]); b.fan('keepglow',[0,y,z+.06],P(R).map(p=>[p[0],p[1],z+.06]),lit,Array(21).fill([.82,.07]),c);
  b.limb('keep',P(R*1.06),Array(21).fill(R*.13),{seg:4,soft:.3,ink:PALE,side:[0,0,1]}); for(let i=0;i<12;i++){ const a=TAU*i/12, g=i%3?.8:.74; b.box('keep',R*(i%3?.05:.1),R*(i%3?.16:.28),.08,Math.sin(a)*R*g,y+Math.cos(a)*R*g,z+.08,{r:[0,0,-a],ink:INK.void}); }
  for(const [q,l,w] of[[turn,.82,.1],[turn*.37+2,.55,.15]])b.box('keep',R*w,R*l,.08,0,y,z+.14,{r:[0,0,-q],top:[.25,1],ink:INK.void}); };
const course=(x,z,y,r)=>B.loft('keep',[[y,r],[y+.16,r+.62],[y+.5,r+.62],[y+.72,r]].map(([v,q])=>[v,q*1,x,z]),{seg:4,soft:.12,top:false,ink:PALE});
for(const s of[-1,1]){ const x=s*7, z=12.5; for(const [y,r] of[[8.9,3.98],[17.1,3.92],[23.6,3.86]])course(x,z,y,r);
  for(const i of[-1,1])for(const j of[-1,1]){ needle(B,x+i*2.75,23.2,z+j*2.75,.52,s<0?9:7.5); if(j>0)gargoyle(B,x+i*2.7,22.7,z+2.7,i*.7,.62); }
  for(let k=0;k<4;k++)B.in(x,0,z,k*Math.PI/2,b=>{ for(const i of[-1,1])lancet(b,i*1.2,18.1,2.78,1.5,4.9,s<0?GLASS.amber:GLASS.violet,{t:.2}); if(k===0||k===(s>0?1:3))dial(b,13,2.98,1.75,s<0?[1.05,.62,.24]:[.34,.4,.98],s<0?1.1:4.3); });
  hat(B,x,25,z,3.3,s<0?33:25,{bend:s<0?[-1.5,.9]:[1.9,-.4],kink:.12,ink:INK.green}); for(let k=0;k<4;k++){ const a=k*Math.PI/2; B.in(x,0,z,a,b=>{ b.box('keep',1.5,2.6,1.6,0,26,2.6,{top:[.8,.8]}); lancet(b,0,26.3,3.36,.8,2,GLASS.amber,{t:.14}); b.box('keeplead',1.9,1.9,1.9,0,28.6,2.6,{top:[.05,.5],ink:INK.green}); }); }
  // a saint nobody has claimed, with a light at the feet to be on the safe side
  B.loft('keep',[[3.1,.15,x,15.3],[4.1,1.0,x,15.6],[4.4,1.05,x,15.6]],{seg:6,ink:PALE}); hooded(B,x,4.4,15.95,s*-.1,.2,{ink:INK.bone}); halo(B,[x,4.9,17],5,[1,.5,.18],.6); for(const q of[-.6,-.25,.62])tongue(B,x+q,4.4,16.35,.07,.34,[1.7,1.3,1]);
  B.limb('keep',[[x-1.35,6.6,15.7],[x-1.1,8,16],[x,9.4,16.1],[x+1.1,8,16],[x+1.35,6.6,15.7]],Array(5).fill(.24),{seg:4,ink:PALE});
  // the flank: a pier, a needle on it, and the arm it leans on the nave with
  for(const q of[7.5,4,-3,-6.5]){ needle(B,s*10.9,11.6,q,.42,6.2); flyer(B,[s*10.9,11.9,q],[s*5.5,16,q],.6,.8); }
  B.sheet('keeplead',s>0?[[5.95,17.1,9.4],[5.95,17.1,-9],[0,23.6,-9],[0,23.6,9.4]]:[[-5.95,17.1,-9],[-5.95,17.1,9.4],[0,23.6,9.4],[0,23.6,-9]],[0,0,2,1],INK.green);
  ivy(B,s*9.75,0,-5,s*Math.PI/2,5,8,s); ivy(B,s*9.75,0,6,s*Math.PI/2,3.4,6,s+3); }
for(let i=0;i<13;i++)B.box('keep',.3,i%2?1.2:.8,.55,0,23.5,-8.4+i*1.4,{top:[.2,.2],ink:INK.soot});
// the front between the towers: the rose, the company over it, the gable
B.in(0,12,15.86,0,b=>K.rose(b,2.35,.85)); halo(B,[0,12,17.6],20,[.75,.3,.5],.42);
B.box('keep',8.2,.45,1.1,0,15.15,15.85,{ink:PALE,top:[1,.8]}); for(let i=-2;i<=2;i++)hooded(B,i*1.5,15.55,16,i*.05,.125,{ink:INK.bone});
for(const s of[-1,1]){ B.limb('keep',[[s*4.3,16.6,15.7],[s*2.2,20.1,15.7],[0,24,15.7]],[.4,.36,.34],{seg:4,soft:.2,ink:PALE}); for(let i=1;i<5;i++)B.box('keep',.4,.5,.5,s*4.3*(1-i/5),16.6+7.4*i/5+.2,15.7,{top:[.4,.5],r:[0,0,s*.5],ink:PALE}); }
needle(B,0,23.6,15.7,.42,5.4);
// the door: three arches, a gable of its own, and candles down both sides
for(let i=0;i<3;i++){ const w=2.35+i*.42, y=5.9+i*.55, z=16.35+i*.2; B.limb('keep',[[-w,3.3,z-.5],[-w,4.2,z],[-w*.7,5.1+i*.45,z],[0,y,z],[w*.7,5.1+i*.45,z],[w,4.2,z],[w,3.3,z-.5]],Array(7).fill(.2),{seg:4,ink:i%2?INK.stone:PALE}); }
for(const s of[-1,1]){ B.limb('keep',[[s*3.9,6,16.4],[0,10.2,16.5]],[.3,.26],{seg:4,ink:PALE}); needle(B,s*3.9,5.4,16.3,.3,4.4);
  for(let i=0;i<8;i++){ const q=k=>LOOK.seed(i*7.3+s,k,5), x=s*(2.5+q(1)*1.7), z=15.95+q(2)*.55, h=.16+q(3)*.55; B.loft('keep',[[-.05,.13,x,z],[h*.5,.08,x,z],[h,.07,x,z]],{seg:5,ink:INK.bone}); tongue(B,x,h,z,.055,.26,[1.8,1.35,1.05]); } halo(B,[s*3.2,.8,16.9],5.5,[1,.5,.18],.75); }
needle(B,0,10,16.4,.24,2.6); halo(B,[0,3.4,16.6],9,[1,.52,.2],.55);
// round the apse
for(let k=1;k<5;k++){ const a=Math.PI+k*Math.PI/5, c=Math.cos(a), n=Math.sin(a); needle(B,c*6.6,11.4,-9+n*6.6,.4,5.6); }
ivy(B,0,0,-14.75,Math.PI,4,9,9);
B.done();
}
