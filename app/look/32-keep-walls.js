// The two rings of wall. The line, the walk along the top and every collider
// are citadelWall's; this is the stone over them, segment for segment.
{
const K=LOOK.keep, {INK,GLASS,CLOTH,bench,tower,fire,lamp,cage,chain,banner,gargoyle,scaffold,ivy,wallRun,slit,hat}=K, TAU=Math.PI*2;
const clearRound=K.clearRound=(x,z,r)=>{ if(onRoad(x,z,r))return false; for(let j=0;j<10;j++){ const a=TAU*j/10; if(colliderAt(x+Math.sin(a)*r,z+Math.cos(a)*r))return false; } return true; };
function colliderAt(x,z){ return collidersNearPoint(x,z).some(c=>!c.wall&&colliderContains(c,x,z,.2)); }
// a timber gallery hung out over the drop
const hoarding=(b,x,H,w)=>{ const y=H-1.9, d=2.1, z=1.5; b.box('wood',w,.22,d+.6,x,y,z+d/2); b.box('wood',w,2.1,.2,x,y+.2,z+d+.1,{r:[.06,0,0]}); for(const s of[-1,1])b.box('wood',.2,3.4,d,x+s*w/2,y+.2,z+d/2); const n=Math.round(w/1.7); for(let i=0;i<=n;i++){ const X=x-w/2+w*i/n; b.limb('wood',[[X,y-2.4,1.2],[X+.05,y+.1,z+d+.1]],[.17,.14],{seg:4}); b.box('wood',.2,3.5,.2,X,y+.1,z+d+.2,{r:[0,0,(i%2-.5)*.05]}); }
  b.sheet('keeplead',[[x-w/2-.5,y+3.3,z+d+1.1],[x+w/2+.5,y+3.2,z+d+1.1],[x+w/2+.3,y+6.2,z-.6],[x-w/2-.3,y+6.4,z-.6]],[0,0,w/9,.45]); b.sheet('wood',[[x+w/2+.5,y+3.15,z+d+1.1],[x-w/2-.5,y+3.25,z+d+1.1],[x-w/2-.3,y+6.3,z-.6],[x+w/2+.3,y+6.1,z-.6]],[0,0,1,3]); b.sheet('keepglow',[[x-w*.42,y+2.35,z+d],[x+w*.42,y+2.35,z+d],[x+w*.42,y+3.1,z+d],[x-w*.42,y+3.1,z+d]],[.52,.27,.98,.48],[.8,.38,.12]); };
// where a stone from an engine landed, and nobody has had the money since
const scar=(b,x,y,r,S)=>{ const n=9, P=Array.from({length:n+1},(_,i)=>{ const a=TAU*(i%n)/n, q=r*(.62+.5*S(140+i%n)); return [x+Math.cos(a)*q,y+Math.sin(a)*q*1.2,1.29]; }); b.fan('keep',[x,y,1.29],P,[.02,.02],P.map(()=>[.03,.03]),INK.void); for(let i=0;i<n;i++)b.box('keep',.75,.45,.5,P[i][0],P[i][1]-.2,1.2,{r:[.2*(S(150+i)-.5),0,S(160+i)*3],top:[.7,.6],ink:i%3?INK.stone:INK.pale}); };
const ring=(R,H,outer)=>{ const seg=Math.max(160,Math.round(R*.67)), gap=(GATE_HALF_WIDTH/R)*180/Math.PI, tall=outer?1:.86; let n=0;
  const gate=deg=>[0,90,180,270].some(g=>Math.min(Math.abs(deg-g),360-Math.abs(deg-g))<gap);
  for(let i=0;i<seg;i++){ const a0=i/seg*TAU,a1=(i+1)/seg*TAU, mid=(a0+a1)/2, deg=(mid*180/Math.PI)%360; if(gate(deg))continue; const B=bench(0,0,0), T=i%8===0;
    wallRun(B,Math.cos(a0)*R,Math.sin(a0)*R,Math.cos(a1)*R,Math.sin(a1)*R,H,{ruin:.1,ink:LOOK.seed(i,R,1)<.16?INK.rust.map((v,q)=>(v+INK.stone[q]*2)/3):INK.stone,dress:(b,len,h,S)=>{
      const kind=S(100); if(!T){ for(const s of[-1,1])if(S(101+s)<.42)slit(b,s*len*.27,h*.48,1.2,S(104)<.12?GLASS.violet:GLASS.amber);
        if(kind<.13)hoarding(b,0,h,len*.86); else if(kind<.23)scar(b,(S(105)-.5)*3,h*.45,1.5+S(106)*.8,S); else if(kind<.62){ const w=1.7+S(107)*2.4,H1=1.6+S(108)*2.6,x=(S(109)-.5)*(len-w),y=3.6+S(110)*(h-9); b.box('keep',w,H1,.1,x,y,1.22,{ink:[INK.pale,INK.rust,INK.moss,INK.bone][S(111)*4|0].map(v=>v*.82),soft:.02,u:S(112)*9,skip:[5]}); }
        if(i%2)b.box('keep',1.7,h-2.7,1.0,len*.5-.2,0,1.42,{top:[.7,.55],shift:[0,-.22],ink:INK.pale});
        if(S(113)<.34)ivy(b,(S(114)-.5)*len*.5,0,1.45,0,3+S(115)*5,h*(.5+S(116)*.4)); if(S(117)<.3)ivy(b,(S(118)-.5)*len*.5,0,-1.12,Math.PI,3+S(119)*6,h*.8,3);
        if(S(120)<.05){ b.limb('wood',[[0,h+.4,1.2],[.1,h+1.1,4.4]],[.17,.12],{seg:4}); cage(b,.1,h+1,4.2,.75,2.5,2.2+S(121)*2,{bones:S(122)<.6}); }
        if(S(123)<.1)banner(b,0,h-2.6,1.55,1.9,6.5,S(124)<.5?CLOTH.RED:CLOTH.PLUM); if(i%6===3){ b.limb('dark',[[0,h-3.6,-1.1],[0,h-3.4,-2.0]],[.07,.06],{seg:3}); lamp(b,0,h-5.1,-1.95,.3,GLASS.amber,{halo:14,k:.5}); } } }});
    if(T){ const out=1.7, x=Math.cos(mid)*(R+out), z=Math.sin(mid)*(R+out), q=k=>LOOK.seed(x,z,k), wide=clearRound(x+Math.cos(mid)*1.5,z+Math.sin(mid)*1.5,3.4), roll=(n*3+(outer?0:2))%7, D=bench(wide?x:Math.cos(mid)*(R+.2),0,wide?z:Math.sin(mid)*(R+.2),-mid+Math.PI/2), r=wide?3.75:2.7, h=H+(8+q(1)*9)*tall, crown=roll===2?'broken':roll===5?'spikes':'hat';
      tower(D,{h,r,r1:r*.86,crown,hat:(9+q(2)*8)*tall,lean:[(q(3)-.5)*1.4,(q(4)-.5)*1.2],glass:roll===4?GLASS.violet:GLASS.amber,lights:2,lit:.34,ribs:4,id:n,bands:[.55]}); if(wide)addCollider(x,z,4.1).wall=true;
      // a tower set back into the wall still has a foot, unless a street or a door is up against it
      else { const fx=Math.cos(mid)*(R+.2), fz=Math.sin(mid)*(R+.2); if(!onRoad(fx,fz,3)&&!interiorDoors.some(q=>Math.hypot(q.outsideX-fx,q.outsideZ-fz)<4.6)&&!pendingHomes.some(h=>h.record&&Math.hypot(h.record.outsideX-fx,h.record.outsideZ-fz)<4.6))addCollider(fx,fz,3).wall=true; }
      if(crown==='spikes')fire(D,0,h+r*.42,0,r*.42); if(crown==='broken')scaffold(D,0,H+1.4,r*.8,0,r*2.1,h-H+1,1.7,{sheet:roll===2}); if(roll===0||roll===3)banner(D,0,H+4,r*1.12,1.8,9,roll?CLOTH.RED:CLOTH.PLUM); if(roll===6)for(const s of[-1,1])gargoyle(D,s*r*.8,H+2.2,r*.8,s*.7,.95); D.done(); n++; }
    B.done(); }
  return n; };
K.wallTowers=ring(CITY_RADIUS,12,false)+ring(OUTER_WALL_R,14,true);
}
