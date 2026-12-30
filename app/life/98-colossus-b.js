// ---- Old Tarry: how it walks -----------------------------------------------------------------
// It is told where to put its feet, never where its body goes: each step looks for
// a yard, a street or a bit of verge wide enough to stand in, and the rest of it
// follows from the legs. It has never yet stood on a house. It is very careful.
Tarry.gait=(()=>{
  const {V,clamp,lerp,smooth,K,HIP,THIGH,SHIN,ANKLE,UPPER,FORE,STEP,BEAT,seg}=Tarry, SOLE=ANKLE;
  // ---- where there is room for a foot. Two paces to a square, read once.
  const N=470, H=N/2, blocked=new Uint8Array(N*N), room=new Uint8Array(N*N); let row=0, surveyed=false;
  function survey(rows=10){ if(surveyed)return true; for(let n=0;n<rows&&row<N;n++,row++)for(let i=0;i<N;i++)blocked[row*N+i]=P.colliderBlocked((i-H)*2+1,(row-H)*2+1,.3)?1:0;
    if(row<N)return false; const D=room, at=(i,j)=>i<0||j<0||i>=N||j>=N?30:D[j*N+i];      // paces to the nearest wall, near enough
    for(let i=0;i<N*N;i++)D[i]=blocked[i]?0:30; for(let j=0;j<N;j++)for(let i=0;i<N;i++){ const k=j*N+i; if(D[k])D[k]=Math.min(D[k],at(i-1,j)+2,at(i,j-1)+2,at(i-1,j-1)+3,at(i+1,j-1)+3); } for(let j=N-1;j>=0;j--)for(let i=N-1;i>=0;i--){ const k=j*N+i; if(D[k])D[k]=Math.min(D[k],at(i+1,j)+2,at(i,j+1)+2,at(i+1,j+1)+3,at(i-1,j+1)+3); }
    surveyed=true; return true; }
  const cell=(x,z)=>{ const i=Math.floor(x/2+H),j=Math.floor(z/2+H); return i<0||j<0||i>=N||j>=N?-1:j*N+i; };
  const roomAt=(x,z)=>{ const c=cell(x,z); return c<0?30:room[c]; };
  // How high a foot has to be to clear what is there.
  const over=(x,z)=>{ const c=cell(x,z); if(c<0||!blocked[c])return 2.5; const r=Math.hypot(x,z); return r>232&&r<248?17:r>372&&r<388?20:12; };
  // ---- the pose: a handful of numbers, and the body worked out from them
  const pose=()=>({x:0,y:0,z:0,yaw:0,pitch:0,roll:0,tp:0,tr:0,ty:0,hy:0,hp:0,hr:0,feet:[{x:0,y:0,z:0,yaw:0,pitch:0},{x:0,y:0,z:0,yaw:0,pitch:0}],arms:[{a:0,o:.12,e:.35,on:0,x:0,y:0,z:0},{a:0,o:.12,e:.35,on:0,x:0,y:0,z:0}]});
  const Q=pose(), qp=new THREE.Quaternion(), qt=new THREE.Quaternion(), qh=new THREE.Quaternion(), q1=new THREE.Quaternion(), q2=new THREE.Quaternion(), e=new THREE.Euler(0,0,0,'YXZ'), M=new THREE.Matrix4();
  const a=V(),b=V(),c=V(),d=V(),f=V(),n=V(),X=V(),Y=V(),Z=V(), pel=V(), tor=V(), neck=V(), lamp=V(), tip=V(), chainAt=V(), knee=[V(),V()], hips=[V(),V()];
  const turn=(q,x,y,z)=>q.setFromEuler(e.set(x,y,z));
  // A bone from p to q (its own y runs back up it), facing as near to hint as it can.
  function bone(m,p,q,hint){ Y.subVectors(p,q).normalize(); X.crossVectors(Y,hint).normalize(); Z.crossVectors(X,Y); M.makeBasis(X,Y,Z); m.position.copy(p); m.quaternion.setFromRotationMatrix(M); }
  // Two bones and the joint between them, which goes toward pole.
  function reach(m1,m2,l1,l2,p,q,pole,out){ d.subVectors(q,p); let l=d.length(); d.multiplyScalar(1/l); l=Math.min(l,l1+l2-.02); const k=(l1*l1-l2*l2+l*l)/(2*l), h=Math.sqrt(Math.max(0,l1*l1-k*k)); f.copy(pole).addScaledVector(d,-pole.dot(d)).normalize(); out.copy(p).addScaledVector(d,k).addScaledVector(f,h); n.copy(p).addScaledVector(d,l); bone(m1,p,out,pole); bone(m2,out,n,pole); return n; }
  function apply(){
    turn(qp,Q.pitch,Q.yaw,Q.roll); pel.set(Q.x,Q.y,Q.z); seg.pelvis.position.copy(pel); seg.pelvis.quaternion.copy(qp);
    turn(q1,Q.tp,Q.ty,Q.tr); qt.copy(qp).multiply(q1); tor.set(0,2.8*K,0).applyQuaternion(qp).add(pel); seg.torso.position.copy(tor); seg.torso.quaternion.copy(qt);
    neck.set(0,26*K,0).applyQuaternion(qt).add(tor); turn(q1,Q.hp,Q.hy,Q.hr); qh.copy(qt).multiply(q1); seg.head.position.copy(neck); seg.head.quaternion.copy(qh); lamp.set(0,14*K,0).applyQuaternion(qh).add(neck);
    for(let i=0;i<2;i++){ const s=i?-1:1, F=Q.feet[i], ft=i?seg.footR:seg.footL; a.set(s*9.4*K,-3*K,0).applyQuaternion(qp).add(pel); hips[i].copy(a); b.set(F.x,F.y+SOLE,F.z); c.set(Math.sin(F.yaw)*.6+Math.sin(Q.yaw)*.4,.12,Math.cos(F.yaw)*.6+Math.cos(Q.yaw)*.4); if(Q.pole)c.copy(Q.pole); const at=reach(i?seg.thighR:seg.thighL,i?seg.shinR:seg.shinL,THIGH,SHIN,a,b,c,knee[i]); ft.position.copy(at); turn(ft.quaternion,F.pitch,F.yaw,F.roll||0);
      const A=Q.arms[i], up=i?seg.armUR:seg.armUL, fo=i?seg.armFR:seg.armFL; a.set(s*16.4*K,23.4*K,0).applyQuaternion(qt).add(tor);
      turn(q1,A.a,0,s*A.o); q2.copy(qt).multiply(q1); up.position.copy(a); up.quaternion.copy(q2); b.set(0,-UPPER,0).applyQuaternion(q2).add(a); turn(q1,-A.e,0,-s*A.o*.6); q2.multiply(q1); fo.position.copy(b); fo.quaternion.copy(q2); 
      if(A.on>0){ q1.copy(up.quaternion); q2.copy(fo.quaternion); c.set(-Math.sin(Q.yaw)*.5+s*Math.cos(Q.yaw)*.6,-.6,-Math.cos(Q.yaw)*.5-s*Math.sin(Q.yaw)*.6); b.set(A.x,A.y,A.z); reach(up,fo,UPPER,FORE,a,b,c,X2); const k=smooth(A.on); up.quaternion.slerpQuaternions(q1,QA.copy(up.quaternion),k); fo.quaternion.slerpQuaternions(q2,QB.copy(fo.quaternion),k); fo.position.set(0,-UPPER,0).applyQuaternion(up.quaternion).add(a); }
      if(i)tip.set(0,-14.8*K,1.2*K).applyQuaternion(fo.quaternion).add(fo.position); else { seg.handL.position.set(0,-14*K,0).applyQuaternion(fo.quaternion).add(fo.position); seg.handL.quaternion.copy(fo.quaternion); } }
    chainAt.set(-3.5*K,-1*K,-5.6*K).applyQuaternion(qp).add(pel); }
  const X2=V(), QA=new THREE.Quaternion(), QB=new THREE.Quaternion();
  // ---- the walk
  const R0=253; const W={on:false,u:0,rate:0,pause:0,steps:[],n0:0,mode:'off',dir:1,x:0,z:0,yaw:0,left:0,a:0,sway:0,impact:0,imp:0,bx:0,bz:0,turnTo:0,stay:false,speed:0};
  // The next place the middle of it wants to be.
  function ahead(){ const r=Math.hypot(W.x,W.z)||1, ox=W.x/r, oz=W.z/r; let hx,hz;
    if(W.stay&&W.mode==='out')W.mode='round';
    if(W.mode==='in'){ hx=-ox; hz=-oz; if(r<R0+STEP*2.9)W.mode='round'; }
    if(W.mode==='round'){ const e=clamp((r-R0)/52,-1,1); hx=-oz*W.dir*(1-Math.abs(e)*.7)-ox*e; hz=ox*W.dir*(1-Math.abs(e)*.7)-oz*e; if(!W.stay&&--W.left<=0)W.mode='out'; }
    if(W.mode==='out'){ hx=ox; hz=oz; }
    if(W.mode==='to'){ hx=W.tx-W.x; hz=W.tz-W.z; }
    let t=Math.atan2(hx,hz)-W.yaw; t=Math.atan2(Math.sin(t),Math.cos(t)); W.yaw+=clamp(t,-.46,.46); const l=W.mode==='to'?Math.min(STEP,Math.hypot(hx,hz)):STEP; W.x+=Math.sin(W.yaw)*l; W.z+=Math.cos(W.yaw)*l; }
  function place(){ ahead(); const i=W.count++, side=i%2?-1:1, sx=Math.cos(W.yaw)*side*5.8, sz=-Math.sin(W.yaw)*side*5.8, nx=W.x+sx, nz=W.z+sz; let best=1e9, bx=nx, bz=nz;
    for(let dx=-14;dx<=14;dx+=2)for(let dz=-14;dz<=14;dz+=2){ const x=nx+dx, z=nz+dz, g=roomAt(x,z), off=dx*dx+dz*dz, across=(dx*sx+dz*sz)/5.8; const cost=off*.5+(g<5?(5-g)*46:0)+(across<-4?(-4-across)*14:0); if(cost<best){ best=cost; bx=x; bz=z; } }
    return {x:bx,z:bz,y:E.terrainAt(bx,bz),yaw:W.yaw,side,up:0}; }
  function lift(p,q){ let h=5; for(let k=1;k<12;k++){ const t=k/12, x=lerp(p.x,q.x,t), z=lerp(p.z,q.z,t), g=over(x,z)+E.terrainAt(x,z)-lerp(p.y,q.y,t), s=Math.pow(Math.sin(Math.PI*t),.7); h=Math.max(h,g/Math.max(.42,s)); } return Math.min(24,h+1); }
  // Set down at a distance, coming in toward a, going round dir, for this many steps.
  function begin(o){ Object.assign(W,{on:true,u:0,rate:0,mode:o.mode||'in',dir:o.dir||1,x:o.x,z:o.z,yaw:o.yaw,left:o.left||40,count:0,stay:false,impact:0,imp:0}); W.steps=[]; for(let i=0;i<3;i++)W.steps.push(place()); W.n0=0; W.bx=(W.steps[0].x+W.steps[1].x)/2; W.bz=(W.steps[0].z+W.steps[1].z)/2; W.vyaw=W.steps[1].yaw; W.landed=false; W.steps[2].up=lift(W.steps[0],W.steps[2]); Q.pole=null; Q.pitch=Q.roll=Q.tp=Q.tr=Q.ty=0; figure(0,0); }
  const halt=v=>{ W.pause=v?1:0; };
  const onStep=[];
  // k runs 0..1 from one footfall to the next. steps[0] is behind and about to lift, [1] has just
  // landed, [2] is where the foot behind is going.
  function walk(t,dt){
    if(!W.on)return; const k0=W.u; let want=1; if(W.pause)want=k0<.15?clamp((.12-k0)*14,0,1):1; W.rate+=(want-W.rate)*Math.min(1,dt*(want<W.rate?20:1.1)); W.u+=dt/BEAT*W.rate*(W.haste||1);
    if(!W.landed&&W.u>.955){ W.landed=true; const s=W.steps[2]; W.impact=1; W.imp=0; for(const g of onStep)g(s); }
    if(W.u>=1){ W.u-=1; W.landed=false; W.steps.shift(); W.steps.push(place()); W.steps[2].up=lift(W.steps[0],W.steps[2]); }
    figure(t,dt); }
  function figure(t,dt){ const k=W.u, [p,s,q]=W.steps, e_=k-.085*Math.sin(6.2832*k);
    const x=lerp((p.x+s.x)/2,(s.x+q.x)/2,e_), z=lerp((p.z+s.z)/2,(s.z+q.z)/2,e_), g=1-Math.exp(-dt*3.4), ox=W.bx, oz=W.bz; W.bx+=(x-W.bx)*(dt?g:1); W.bz+=(z-W.bz)*(dt?g:1); if(dt)W.speed+=(Math.hypot(W.bx-ox,W.bz-oz)/dt-W.speed)*Math.min(1,dt*3);
    let yw=lerp(0,Math.atan2(Math.sin(q.yaw-s.yaw),Math.cos(q.yaw-s.yaw)),e_)+s.yaw-W.vyaw; yw=Math.atan2(Math.sin(yw),Math.cos(yw)); W.vyaw+=yw*(dt?Math.min(1,dt*1.6):1);
    const swing=smooth(clamp((k-.15)/.81,0,1)), mid=Math.sin(Math.PI*clamp((k-.05)/.9,0,1)), sd=s.side, lift_=Math.sin(Math.PI*swing), Lf=sd>0?1:0;
    W.imp+=dt; const jolt=W.impact*Math.exp(-W.imp*3.4)*Math.cos(W.imp*13);
    // the foot in the air
    const F=Q.feet[Lf], T=Q.feet[1-Lf]; F.x=lerp(p.x,q.x,swing); F.z=lerp(p.z,q.z,swing); F.y=lerp(p.y,q.y,swing)+Math.pow(lift_,.7)*q.up; F.yaw=p.yaw+Math.atan2(Math.sin(q.yaw-p.yaw),Math.cos(q.yaw-p.yaw))*swing; F.pitch=swing<.35?swing/.35*.5:(1-(swing-.35)/.65)*.5-.18*Math.sin(Math.PI*clamp((swing-.6)/.4,0,1)); if(k<.15)F.pitch=0;
    T.x=s.x; T.y=s.y; T.z=s.z; T.yaw=s.yaw; T.pitch=0;
    // the weight goes over the foot that is down
    const lx=Math.cos(W.vyaw), lz=-Math.sin(W.vyaw); Q.x=W.bx+lx*sd*2.1*mid; Q.z=W.bz+lz*sd*2.1*mid; Q.yaw=W.vyaw+sd*.07*Math.cos(Math.PI*k); Q.roll=-sd*.045*mid+jolt*.012*sd; Q.pitch=.03;
    let y=Math.min(s.y,p.y)*.5+(s.y+lerp(p.y,q.y,swing))*.25+HIP+1.5*mid-1-jolt*.9; const legs=THIGH+SHIN-.25; for(let i=0;i<2;i++){ const ft=Q.feet[i], h=i?-1:1, hx=Q.x+lx*h*9.4*K, hz=Q.z+lz*h*9.4*K, r2=(hx-ft.x)**2+(hz-ft.z)**2; y=Math.min(y,ft.y+SOLE+3*K+Math.sqrt(Math.max(30,legs*legs-r2))); }
    W.y=W.y===undefined||!dt?y:W.y+(y-W.y)*Math.min(1,dt*9); Q.y=W.y;
    Q.tp=.05+.03*Math.cos(6.2832*k)+jolt*.012+(W.bow||0); Q.ty=-sd*.09*Math.cos(Math.PI*k)+(W.look||0); Q.tr=sd*.05*mid-jolt*.01*sd;
    for(let i=0;i<2;i++){ const A=Q.arms[i], h=i?-1:1, f_=(h===sd?-1:1)*Math.cos(Math.PI*k); A.a=lerp(A.a,f_*.24*W.rate-.04,Math.min(1,dt*2.4)||1); A.e=lerp(A.e,.3+Math.max(0,-f_)*.25,Math.min(1,dt*2.4)||1); A.o=.16+.03*Math.sin(t*.4+i); } W.k=k; W.mid=mid; W.sd=sd; W.jolt=jolt; }
  return {survey,ready:()=>surveyed,roomAt,over,blocked,room,N,Q,pose,apply,W,begin,halt,walk,onStep,place,lamp,tip,chainAt,neck,tor,pel,qt,qh,qp,knee,R0};
})();
