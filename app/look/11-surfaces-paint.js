// The surface painter. Every texture in the city is worked out here once, at
// load: a height for each texel, a light laid across it from the upper left,
// and a short ramp of colours that runs cold in the shadows and warm where it
// is lit, the way a hand with eight pots of paint would do it. Nothing draws
// on the world's seeded stream.
const began=performance.now();
let seed=7; const rnd=()=>{ seed=(seed+0x6d2b79f5)|0; let t=Math.imul(seed^(seed>>>15),seed|1); t^=t+Math.imul(t^(t>>>7),t|61); return ((t^(t>>>14))>>>0)/4294967296; };
const ran=(a,b)=>a+(b-a)*rnd(), clamp=(v,a=0,b=1)=>v<a?a:v>b?b:v, step=(a,b,v)=>{ const t=clamp((v-a)/(b-a)); return t*t*(3-2*t); };

// ---- noise that tiles, laid down once and read by every painter ----
function noise(S,octs,salt){
  const out=new Float32Array(S*S); let sum=0;
  for(const [fx,fy,amp] of octs){ sum+=amp; seed=salt*7919+fx*31+fy; const L=new Float32Array(fx*fy); for(let i=0;i<L.length;i++)L[i]=rnd();
    const X0=new Int16Array(S),X1=new Int16Array(S),FX=new Float32Array(S); for(let x=0;x<S;x++){ const u=x*fx/S,i=Math.floor(u),t=u-i; X0[x]=i%fx; X1[x]=(i+1)%fx; FX[x]=t*t*(3-2*t); }
    for(let y=0;y<S;y++){ const v=y*fy/S,j=Math.floor(v),t=v-j,w=t*t*(3-2*t),A=(j%fy)*fx,B=((j+1)%fy)*fx;
      for(let x=0,k=y*S;x<S;x++,k++){ const a=X0[x],b=X1[x],f=FX[x],p=L[A+a]+(L[A+b]-L[A+a])*f,q=L[B+a]+(L[B+b]-L[B+a])*f; out[k]+=amp*(p+(q-p)*w); } } }
  for(let i=0;i<out.length;i++)out[i]/=sum; return out;
}
const FIELDS={}; for(const S of[128,256])FIELDS[S]={ broad:noise(S,[[4,4,1],[8,8,.6],[16,16,.3]],1), blot:noise(S,[[8,8,.8],[16,16,1],[32,32,.6]],2), mid:noise(S,[[S>>3,S>>3,1],[S>>2,S>>2,.8]],3),
  fine:noise(S,[[S>>2,S>>2,.6],[S>>1,S>>1,1]],4), wx:noise(S,[[S>>4,S>>4,1],[S>>3,S>>3,.5]],5), wy:noise(S,[[S>>4,S>>4,1],[S>>3,S>>3,.5]],6), run:noise(S,[[S>>3,2,1],[S>>2,4,.7],[S>>4,3,.6]],7) };

// ---- pots of paint ----
const pots=hex=>{ const c=hex.split(' ').map(h=>[parseInt(h.slice(0,2),16),parseInt(h.slice(2,4),16),parseInt(h.slice(4,6),16)]), N=24, out=new Uint8Array(N*3);
  for(let i=0;i<N;i++){ const u=i/(N-1)*(c.length-1),k=Math.min(c.length-2,Math.floor(u)),t=u-k; for(let j=0;j<3;j++)out[i*3+j]=Math.round(c[k][j]+(c[k+1][j]-c[k][j])*t); } return out; };
const RAMP={ field:'191522 2d2633 463b40 64544e 80695a 9c856f baa588 dccba8', ochre:'20171c 3a2a2a 57403a 77594a 947358 b08f6b cdb088 e8d5ae', blueish:'151826 262c3d 3c4559 565f73 717b8a 8f98a1 b0b6b8 d2d4cc',
  greyish:'12141f 1f2434 2f384e 445068 5c6a80 788799 98a5b0 c0c9ca', mauve:'181421 2a2438 40384f 5a5068 756a80 938798 b3a8b0 d6cec8',
  brick:'1b1019 331a22 50272b 6d3734 884b3f a2634f bd8265 dcac88', burnt:'120e18 22171f 35222a 4a2f33 604040 79574f 967266 b99a86', sandy:'241820 442c2c 654238 875c48 a5795a be9670 d6b58c ecd6b0',
  stone:'16141f 272438 3c384d 555064 706a7c 8d8690 aea7aa d4cdc4', damp:'10151d 1d262e 2d3a42 41515a 5a6c72 77888a 98a7a2 bfc9bd',
  oxblood:'150f19 281822 3d242c 533236 694441 835b50 a27d6b c6a891', plum:'140e1c 251a2d 3a2940 523a54 6b5068 86697c a48995 c5b0b4',
  slate:'0a0e1b 151c2e 222d45 32405a 465671 5f7089 8092a4 b0bfc6', slate2:'0c1220 182234 26384a 375060 4c6874 68838a 8aa2a2 b8cac2', shingle:'14100f 27201a 3b3024 524330 6a5840 857256 a49274 c7b897',
  verdi:'0c1a1e 153230 204d48 306a60 49887a 6ba893 97c8b0 c8e6d0', coppery:'17121a 2c211f 443229 5d4636 785e48 957a5e b39b7d d3c3a6',
  sett:'0c0d18 191b2a 282b3e 3a3e53 50556b 6b7084 8b90a0 b8bcc4', settwarm:'130f18 241e2a 38303c 504651 6b5f66 887c7e a79c98 cbc2b8',
  earth:'140f0e 241b17 372a21 4d3c2d 64503b 7d674c 98825f b8a37d', clay:'1a1012 30201c 48312a 624538 7c5b48 97755b b29371 d0b793', pebble:'16161d 292a33 40424c 5a5c66 767880 94959a b4b4b4 d6d4cc',
  turf:'0b1212 141f1c 1f2d26 2c3d2e 3d5038 526644 70805a 9da57f', straw:'1c1410 34281a 513f26 705935 8f7547 ab925d c8b07b e6d4a2',
  rock:'13131d 23232f 363644 4c4c5b 646470 80808a a09fa4 c8c5c2', moss:'0c110e 161e14 222b1a 313a21 444c2b 5c6238 7c7e4f a5a274',
  wood:'150d0b 261812 3a271b 513825 6a4c32 846243 a27f5b c6a57c', pale:'1a1310 30241c 49392b 64503c 80694f 9b8467 b8a184 d8c5a6', tarred:'0a0b12 14161f 20232e 2f333f 414651 575d66 747a80 9aa0a2',
  plaster:'2a2329 473c42 685a59 887770 a49380 beae95 d6c9ac ece2c8', thatch:'19120f 2f2417 4a3922 675031 846a43 9f855a bba277 d9c59a',
  iron:'0a0c13 141821 20262f 303842 444e58 5f6a74 86939c c2ced4', rust:'140e10 281a1a 3e2824 56392e 6e4c3a 8a654c aa8767 cdb193', brass:'1a1008 362210 583a18 7e5a24 a57c34 caa04c e9cb78 fff1b8',
  bone:'2a2020 4a3c36 6d5c4d 918068 b4a386 d2c3a4 e9dec2 f7f2de', bark:'0f0c0c 1c1716 2d2621 42382e 5a4d3d 746550 91816a b5a68b', ivy:'070e0c 0f1c16 192d20 26432b 375b35 4d7542 6d9254 9bb676',
  marble:'2a2a3a 48485c 6c6c80 908f9e b0adb7 cac7cb e0dddb f2efe8', wine:'170e18 2b1826 432536 5c3548 77495c 916374 ad8492 cbacb2', linen:'29221f 463c34 665a4c 867a66 a39781 bdb29a d5cbb3 ebe4d0', sack:'1e1613 372a20 53412f 6f5a41 8a7455 a48e6d bfaa88 d9c8a8' };
for(const k in RAMP)RAMP[k]=pots(RAMP[k]);

// ---- a sheet: height, value and which pot, then the light, then the bytes ----
let mix=.5;
function sheet(S,...ramps){ const n=S*S;
  // the odd ones are half way back to the common colour: a wall, not a quilt
  const near=mix, common=RAMP[ramps[0]]; return {S,H:new Float32Array(n),V:new Float32Array(n),T:new Uint8Array(n),ramps:ramps.map((k,i)=>i&&near?RAMP[k].map((v,j)=>v+(common[j]-v)*near):RAMP[k]),F:FIELDS[S]}; }
function finish(p,tex,{light=1,soft=.5,gain=1,lift=0}={}){
  const {S,H,V,T,ramps}=p, M=S-1, d=tex.image.data, N=23;
  for(let y=0,k=0;y<S;y++){ const up=((y+1)&M)*S, dn=((y-1)&M)*S, up2=((y+2)&M)*S;
    for(let x=0;x<S;x++,k++){ const r=(x+1)&M, l=(x-1)&M, h=H[k];
      let L=(h-H[up+x])*1.1+(H[dn+x]-h)*.55+(H[y*S+r]-H[y*S+l])*.4; if(L<0)L*=1+soft; else if(L>.16)L=.16+(L-.16)*.45;
      const shade=Math.max(0,H[up2+l]-h-.12)*.35;                              // what stands above throws a little shadow
      let v=(V[k]+L*light*.5-shade*light)*gain+lift, q=v*N+((x+y)&1?.14:-.14); q=q<0?0:q>N?N:Math.round(q); const R=ramps[T[k]], a=q*3, b=k*4;
      d[b]=R[a]; d[b+1]=R[a+1]; d[b+2]=R[a+2]; d[b+3]=h<=0?0:h>=1?255:h*255; } }
  tex.needsUpdate=true;
}
// Moss creeps along the joints and over the low spots of whatever is damp.
function mossy(p,ramp,amount,reach=.45){ const {H,V,T,F}=p, t=p.ramps.length; p.ramps.push(RAMP[ramp]);
  for(let i=0;i<H.length;i++){ const m=F.broad[i]*.75+F.mid[i]*.25-(1-amount), low=reach-H[i]; if(m>0&&low+m*1.6>.0&&F.fine[i]+m*2>.52){ T[i]=t; V[i]=.24+F.fine[i]*.34+m*.5; H[i]+=.1+F.fine[i]*.16; } } }
function crack(p,x,y,len,dx,dy,deep=.4,wander=.9){ const {S,H,V}=p, M=S-1; for(let i=0;i<len;i++){ const k=((y|0)&M)*S+((x|0)&M); H[k]-=deep; V[k]-=.14; x+=dx+ran(-wander,wander); y+=dy+ran(-wander,wander)*.6; } }

// ---- stones in courses ----
// rows: heights that add up to the sheet, in bands of a quarter so that the
// shader can slide one band along the next. Edges wander by `warp` texels.
function courses(p,o){
  const {S,H,V,T,F}=p, M=S-1, rows=o.rows, rowOf=new Uint8Array(S), y0=[], y1=[], plan=[]; let y=0;
  rows.forEach((h,r)=>{ y0.push(y); for(let i=0;i<h;i++)rowOf[y+i]=r; y+=h; y1.push(y);
    const at=new Uint8Array(S), s=[]; let x=Math.round(ran(0,S)), sum=0; while(sum<S){ let w=Math.round(ran(o.w[0],o.w[1])); if(rnd()<(o.long||0))w=Math.round(w*1.6); if(S-sum-w<o.w[0])w=S-sum;
      const odd=rnd(), pot=odd<(o.odd||0)?1+(rnd()*(o.pots-1)|0):0; s.push([x,w,ran(-o.vary,o.vary)+(rnd()<.07?-.14:0)+(rnd()<.06?.1:0),ran(.72,1),pot,ran(-1,1),ran(-1,1)]); for(let i=0;i<w;i++)at[(x+i)&M]=s.length-1; x=(x+w)&M; sum+=w; } plan.push({at,s}); });
  const {joint=1.5,bevel=3,round=3,warp=1.5,rough=.3,base=.5,jointV=.13}=o, quarter=S/4;
  for(let py=0,k=0;py<S;py++){ const q=py%quarter, keep=Math.min(1,Math.min(q,quarter-1-q)/5);
    for(let px=0;px<S;px++,k++){ const fx=px+(F.wx[k]-.5)*warp*4, fy=clamp(py+(F.wy[k]-.5)*warp*4*keep,0,S-.01), r=rowOf[fy|0], row=plan[r], s=row.s[row.at[Math.floor(fx)&M]];
      let lx=fx-s[0]; lx-=S*Math.floor(lx/S); const w=s[1], ly=fy-y0[r], h=y1[r]-y0[r], ex=Math.min(lx,w-lx), ey=Math.min(ly,h-ly); let d=Math.min(ex,ey);
      if(ex<round&&ey<round){ const a=round-ex,b=round-ey; d=round-Math.sqrt(a*a+b*b); } d+=(F.fine[k]-.5)*1.6;
      const e=(d-joint)/bevel; if(e<=0){ H[k]=.06+F.fine[k]*.1; V[k]=jointV+F.mid[k]*.1; T[k]=0; continue; }
      const f=e>=1?1:e*(2-e), u=lx/w-.5, v=ly/h-.5; T[k]=s[4];
      H[k]=f*s[3]*(1+rough*(F.mid[k]-.5))+(F.fine[k]-.5)*rough*.45+(u*s[5]+v*s[6])*.12;
      V[k]=base+s[2]+(F.blot[k]-.5)*.34+(F.mid[k]-.5)*(o.grain??.2)+v*.12-(1-f)*.1; } }
  return plan;
}
// ---- stones that never saw a mason: cells round scattered points ----
// cw, ch: cell size; `band` keeps each quarter of the sheet to itself.
function cells(p,o){
  const {S,H,V,T,F}=p, M=S-1, nx=Math.round(S/o.cw), ny=Math.round(S/o.ch), cw=S/nx, ch=S/ny, P=[], bands=o.band?ny/4:ny;
  for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){ const odd=rnd(); P.push([(i+.5+(j&1?.25:-.25)*(o.stagger??1)+ran(-.5,.5)*o.jit)*cw,(j+.5+ran(-.5,.5)*o.jit*(o.band?.7:1))*ch,ran(-o.vary,o.vary)+(rnd()<.08?-.13:0),ran(.62,1),odd<(o.odd||0)?1+(rnd()*(o.pots-1)|0):0,ran(-1,1),ran(-1,1),ran(.82,1.25)]); }
  const {joint=1.2,bevel=3,warp=1.2,rough=.3,base=.5,jointV=.12,asp=cw/ch}=o, quarter=S/4;
  for(let py=0,k=0;py<S;py++){ const q=py%quarter, keep=o.band?Math.min(1,Math.min(q,quarter-1-q)/5):1, b0=Math.floor(py/quarter)*bands;
    for(let px=0;px<S;px++,k++){ const fx=px+(F.wx[k]-.5)*warp*4, fy=py+(F.wy[k]-.5)*warp*4*keep, ci=Math.floor(fx/cw), cj=clamp(Math.floor(fy/ch),-1,ny);
      let d1=1e9,d2=1e9,best=null,bx=0,by=0;
      for(let j=cj-1;j<=cj+1;j++){ if(o.band&&(j<b0||j>=b0+bands))continue; const jj=(j+ny)%ny, oy=(j-jj)*ch;
        for(let i=ci-1;i<=ci+1;i++){ const ii=((i%nx)+nx)%nx, c=P[jj*nx+ii], dx=(fx-c[0]-(i-ii)*cw)/asp, dy=fy-c[1]-oy, d=(dx*dx+dy*dy)*c[7]; if(d<d1){ d2=d1; d1=d; best=c; bx=dx; by=dy; } else if(d<d2)d2=d; } }
      if(!best){ H[k]=0; V[k]=.1; continue; }
      let d=(Math.sqrt(d2)-Math.sqrt(d1))*.62; if(o.band)d=Math.min(d,Math.min(q,quarter-q)+.4); d+=(F.fine[k]-.5)*1.4;
      const e=(d-joint)/bevel; if(e<=0){ H[k]=.05+F.fine[k]*.1; V[k]=jointV+F.mid[k]*.1; continue; }
      const f=e>=1?1:e*(2-e); T[k]=best[4]; H[k]=f*best[3]*(1+rough*(F.mid[k]-.5))+(F.fine[k]-.5)*rough*.5+(bx*best[5]+by*best[6])*(o.tilt??.1)/ch*2;
      V[k]=base+best[2]+(F.blot[k]-.5)*.32+(F.mid[k]-.5)*(o.grain??.2)+by/ch*.16-(1-f)*.1; } }
}
// ---- things that lap: tiles, slates, shingles ----
// Each row hangs over the one below, so a tile's foot is lit and proud, and its
// head lies in the shadow of the next.
function lapped(p,o){
  const {S,H,V,T,F}=p, M=S-1, rh=o.row, rows=S/rh, plan=[];
  for(let r=0;r<rows;r++){ const at=new Uint8Array(S), s=[]; let x=Math.round((r&1)*o.w[0]*.5+ran(0,2)), sum=0; while(sum<S){ let w=Math.round(ran(o.w[0],o.w[1])); if(S-sum-w<o.w[0])w=S-sum; const odd=rnd();
      s.push([x&M,w,ran(-o.vary,o.vary)+(rnd()<.08?-.13:0)+(rnd()<.05?.1:0),rnd()<(o.broken||0)?ran(3,6):ran(0,o.drop),odd<(o.odd||0)?1+(rnd()*(o.pots-1)|0):0,ran(-.12,.12)]); for(let i=0;i<w;i++)at[(x+i)&M]=s.length-1; x+=w; sum+=w; } plan.push({at,s}); }
  const find=(r,x)=>{ const row=plan[(r+rows)%rows]; return row.s[row.at[Math.floor(x)&M]]; };
  for(let py=0,k=0;py<S;py++)for(let px=0;px<S;px++,k++){ const fx=px+(F.wx[k]-.5)*(o.warp??1.4), fy=py; let r=Math.floor(fy/rh), t=fy-r*rh, s=find(r,fx), lx=fx-s[0]; lx-=S*Math.floor(lx/S); let u=lx/s[1]*2-1;
      const foot=s[3]+o.curve*u*u*u*u+(o.curve?o.curve*.5*u*u:0)+u*s[5]*rh*.35+(F.mid[k]-.5)*(o.ragged||1); if(t<foot){ t+=rh; r--; s=find(r,fx); lx=fx-s[0]; lx-=S*Math.floor(lx/S); u=lx/s[1]*2-1; }
      const from=t-(t>=rh?0:foot), edge=(1-Math.abs(u))*s[1]*.5, gap=step(.2,1.5,edge+(F.fine[k]-.5)*.8), under=step(rh*1.15,rh*.55,t), lip=t<rh?step(3.6,0,from):0; T[k]=s[4];
      H[k]=gap*(.35+.6*under)*(o.curve?1-.35*u*u:1)+(F.fine[k]-.5)*(o.rough??.15); V[k]=(.16+(o.base??.34)*gap)*(.42+.58*under)+s[2]*gap+lip*.17*gap+(F.blot[k]-.5)*.26+(F.run[k]-.5)*(o.streak??.12)+(o.fibre?(F.run[(k*1+px*0)%F.run.length]-.5)*o.fibre:0); }
}
const band=(...q)=>[...q,...q,...q,...q];
const P={
  wall(t){ mix=.5; const p=sheet(256,'field','ochre','blueish','damp'); seed=11; cells(p,{cw:21.3,ch:16,jit:.8,band:true,vary:.13,odd:.42,pots:4,joint:1.3,bevel:4,warp:1.5,rough:.5,base:.5,grain:.26}); mossy(p,'moss',.36); finish(p,t,{light:1.05}); },
  wall2(t){ mix=.5; const p=sheet(256,'greyish','slate','mauve','damp'); seed=23; courses(p,{rows:band(15,20,12,17),w:[15,34],long:.12,vary:.12,odd:.34,pots:4,joint:1.3,bevel:3.4,round:4,warp:1.5,rough:.5,base:.48,grain:.24}); mossy(p,'moss',.3); finish(p,t); },
  brick(t){ mix=.5; const p=sheet(256,'brick','burnt','sandy','burnt'); seed=37; courses(p,{rows:band(6,7,6,6,7,6,7,6,6,7),w:[11,15],vary:.14,odd:.3,pots:4,joint:.75,bevel:1.7,round:1.4,warp:.75,rough:.5,base:.47,jointV:.1,grain:.16});
    for(let i=0;i<p.H.length;i++)if(p.F.broad[i]>.64&&p.F.mid[i]>.5){ p.V[i]-=.1; p.H[i]*=.6; } finish(p,t,{light:.8}); },
  stone(t){ mix=.5; const p=sheet(256,'stone','mauve','damp','field'); seed=41; courses(p,{rows:band(20,24,20),w:[22,44],vary:.1,odd:.26,pots:4,joint:1.1,bevel:3.2,round:3.4,warp:1.2,rough:.42,base:.52,grain:.24}); for(let i=0;i<14;i++)crack(p,ran(0,256),ran(0,256),ran(10,26),ran(-.4,.4),-1); mossy(p,'moss',.31,.3); finish(p,t); },
  roof(t){ mix=.5; const p=sheet(256,'oxblood','plum','burnt','field'); seed=53; lapped(p,{row:16,w:[10,13],curve:3.2,drop:1,vary:.09,odd:.2,pots:4,broken:.03}); mossy(p,'moss',.34,.7); finish(p,t,{light:.8}); },
  slate(t){ mix=.5; const p=sheet(256,'slate','slate2','mauve'); seed=59; lapped(p,{row:16,w:[11,19],curve:0,drop:2,vary:.09,odd:.24,pots:3,broken:.06,ragged:1.6}); mossy(p,'moss',.27,.7); finish(p,t,{light:.8}); },
  shingle(t){ mix=.5; const p=sheet(256,'shingle','pale','tarred'); seed=61; lapped(p,{row:16,w:[6,13],curve:0,drop:4,vary:.11,odd:.22,pots:3,broken:.08,ragged:2.4,fibre:.42,base:.36}); mossy(p,'moss',.42,.9); finish(p,t,{light:.8}); },
  copper(t){ mix=.2; const p=sheet(256,'verdi','coppery'), {S,H,V,T,F}=p; seed=67; const seam=S/8; for(let y=0,k=0;y<S;y++)for(let x=0;x<S;x++,k++){ const fx=x+(F.wx[k]-.5)*2, i=Math.floor(fx/seam), u=fx-i*seam, s=Math.min(u,seam-u), rib=step(2.6,1,s), lap=((y+(i&1)*32)%64), ly=step(0,2,lap)*step(64,62,lap), run=F.run[k]*.7+F.blot[k]*.3;
      const bare=run>.62&&F.mid[k]>.42; T[k]=bare?1:0; H[k]=.35+rib*.6-(1-ly)*.3+(F.blot[k]-.5)*.25; V[k]=.44+(run-.5)*.7+(F.fine[k]-.5)*.14+rib*.08-(1-ly)*.16-(bare?.12:0); } finish(p,t,{light:.8}); },
  cobble(t){ mix=.5; const p=sheet(256,'sett','settwarm','slate'); seed=71; cells(p,{cw:10.67,ch:9.5,jit:.62,vary:.12,odd:.36,pots:3,joint:.95,bevel:3.3,warp:.7,rough:.35,base:.47,jointV:.07,grain:.2,tilt:.14}); finish(p,t,{light:.95}); },
  city(t){ mix=.5; const p=sheet(256,'slate','sett','mauve'); seed=73; cells(p,{cw:32,ch:28,jit:.85,vary:.09,odd:.3,pots:3,joint:1.3,bevel:3,warp:1.6,rough:.45,base:.46,jointV:.08}); mossy(p,'moss',.3,.3); finish(p,t); },
  dirt(t){ mix=.35; const p=sheet(256,'earth','clay','pebble'), {S,H,V,T,F}=p, M=S-1; seed=79; for(let k=0;k<H.length;k++){ const m=F.broad[k], lump=F.blot[k]*.6+F.mid[k]*.4; T[k]=m*.6+F.mid[k]*.4>.54?1:0; H[k]=.15+step(.3,.7,lump)*.5+(F.fine[k]-.5)*.22; V[k]=.35+(m-.5)*.5+(step(.34,.64,lump)-.5)*.2+(F.mid[k]-.5)*.2; }
    for(let i=0;i<150;i++){ const cx=ran(0,S),cy=ran(0,S),r=rnd()<.12?ran(3.4,5.6):ran(1.2,2.9),b=ran(-.12,.06),q=ran(.6,1.1),e=ran(-.4,.4); for(let y=-7;y<=6;y++)for(let x=-7;x<=7;x++){ const u=x+y*e, k=(((cy+y)|0)&M)*S+(((cx+x)|0)&M), d=Math.sqrt(u*u*q+y*y/q)+(F.fine[k]-.5)*1.4; if(d<r){ T[k]=2; H[k]=.5+.4*Math.min(1,(r-d)*.55); V[k]=.38+b+(F.mid[k]-.5)*.3; } else if(d<r+1.3&&T[k]!==2){ H[k]*=.6; V[k]-=.08; } } }
    finish(p,t,{light:.8}); },
  // Turf: clumps of short strokes, light over dark, thick enough to be paint.
  ground(t){ mix=.2; const p=sheet(256,'turf','earth','moss','straw'), {S,H,V,T,F}=p, M=S-1; seed=83; for(let k=0;k<H.length;k++){ const m=F.broad[k]; T[k]=m<.4?1:0; H[k]=.2+F.blot[k]*.3; V[k]=.2+(F.blot[k]-.5)*.5+(m-.5)*.2; }
    for(let i=0;i<3400;i++){ const x=ran(0,S),y=ran(0,S),k0=(y|0)*S+(x|0), m=F.broad[k0]; if(m<.36&&rnd()<.75)continue; const n=3+rnd()*9*m|0, lean=ran(-.45,.45), pot=rnd()<.05?3:rnd()<.35?2:0, b=F.blot[k0]*.5+ran(-.1,.14); for(let j=0;j<n;j++){ const k=(((y+j)|0)&M)*S+(((x+lean*j)|0)&M); T[k]=pot; V[k]=.16+b*.6+j/n*.27; H[k]=.35+j/n*.5; if(j<n-2){ const k2=(k&~M)|((k+1)&M); T[k2]=pot; V[k2]=.1+b*.55+j/n*.2; H[k2]=.3+j/n*.35; } } }
    finish(p,t,{light:.35}); },
  // Rock: broken faces, each tipped its own way, with strata across them.
  rock(t){ mix=.55; const p=sheet(256,'rock','mauve','damp'), {S,V,H,F}=p; seed=89; cells(p,{cw:51.2,ch:28.4,jit:1,vary:.12,odd:.4,pots:3,joint:-1.2,bevel:5,warp:3,rough:.7,base:.46,jointV:.1,grain:.34,tilt:.42});
    for(let y=0,k=0;y<S;y++)for(let x=0;x<S;x++,k++){ const a=Math.sin((y+F.wy[k]*30+F.broad[k]*44)*Math.PI*2*9/S), c=step(.45,1,a); H[k]-=c*.3; V[k]+=-c*.13+step(.2,-.7,a)*.05+(F.run[k]-.5)*.26; } for(let i=0;i<12;i++)crack(p,ran(0,S),ran(0,S),ran(20,60),ran(-.7,.7),-1,.35,1.1); mossy(p,'moss',.34,.4); finish(p,t,{light:1}); },
  plaster(t){ mix=.1; const p=sheet(256,'plaster','field'), {S,H,V,T,F}=p; seed=97; for(let k=0;k<H.length;k++){ const m=F.broad[k], gone=m*.7+F.mid[k]*.3; H[k]=.7+(F.mid[k]-.5)*.3+(F.blot[k]-.5)*.3; V[k]=.5+(F.blot[k]-.5)*.4+(F.run[k]-.5)*.42+(F.fine[k]-.5)*.08; if(gone>.66){ const e=step(.66,.69,gone); H[k]-=.4*e; T[k]=1; V[k]=.4+(F.mid[k]-.5)*.4; } } for(let i=0;i<11;i++)crack(p,ran(0,S),ran(0,S),ran(16,60),ran(-.5,.5),-1,.4,1); finish(p,t,{light:.7}); },
  thatch(t){ mix=.2; const p=sheet(256,'thatch','moss','shingle'), {S,H,V,T,F}=p, M=S-1; seed=101; for(let k=0;k<H.length;k++){ const y=k/S|0, q=(y+F.wx[k]*9)%43; H[k]=.4+step(43,30,q)*.2; V[k]=.26+q/43*-.12+(F.broad[k]-.5)*.3; }
    for(let i=0;i<4600;i++){ const x=ran(0,S),y=ran(0,S),n=ran(5,17)|0,lean=ran(-.12,.12),k0=(y|0)*S+(x|0),q=(y+F.wx[k0]*9)%43,b=ran(.0,.34)-(q>30?.18:0)+(q<5?.12:0)+(F.broad[k0]-.5)*.35, pot=F.broad[k0]>.62&&rnd()<.6?1:rnd()<.12?2:0, h=ran(.4,.9); for(let j=0;j<n;j++){ const k=(((y+j)|0)&M)*S+(((x+lean*j)|0)&M); T[k]=pot; H[k]=h-j/n*.2; V[k]=.4+b-j/n*.14; } } finish(p,t,{light:.4}); },
  // Planks run up the sheet, eight to its width, as the beams' measure expects.
  wood(t){ mix=.2; const p=sheet(128,'wood','pale','shingle'), {S,H,V,T,F}=p, B=[]; seed=103; for(let i=0;i<8;i++)B.push([ran(-.1,.1),rnd()*S|0,rnd()<.25?1+(rnd()*2|0):0,ran(0,16),ran(0,S),ran(.8,1)]);
    for(let y=0,k=0;y<S;y++)for(let x=0;x<S;x++,k++){ const b=B[x>>4], u=x&15, kx=u-b[3], ky=((y-b[4]+S*1.5)%S-S/2)*.4, kn=Math.sqrt(kx*kx+ky*ky), bend=Math.max(0,1-kn/9), g=F.run[((y+b[1])&127)*S+((x+(bend*bend*5|0))&127)], ring=kn<7?Math.sin(kn*2.2)*.12*(1-kn/7):0, e=Math.min(u+.5,15.5-u);
      const gap=step(.3,1.9,e+(F.fine[k]-.5)); T[k]=b[2]; H[k]=gap*b[5]*(.75+(g-.5)*.9+ring)+(F.fine[k]-.5)*.12; V[k]=.12+gap*(.34+b[0])+(g-.5)*.75*gap+ring-(kn<1.8?.2:0)+(F.blot[k]-.5)*.18; } finish(p,t,{light:.7}); },
  cloth(t){ const p=sheet(128,'wine'), {S,H,V,F}=p; for(let y=0,k=0;y<S;y++)for(let x=0;x<S;x++,k++){ const fold=Math.sin((x+F.wx[k]*16)*Math.PI*2*5/S)*.5+Math.sin((x+F.wy[k]*20)*Math.PI*2*2/S)*.5; H[k]=.5+fold*.3+((x+y)&1?.05:-.05); V[k]=.42+fold*.13+(F.blot[k]-.5)*.3+(F.run[k]-.5)*.2+(y&3?0:-.05); } finish(p,t,{light:.5}); },
  dark(t){ mix=.5; const p=sheet(128,'tarred','iron'), {H,V,T,F}=p; for(let k=0;k<H.length;k++){ T[k]=F.blot[k]>.55?1:0; H[k]=.5+(F.mid[k]-.5)*.7+(F.fine[k]-.5)*.3; V[k]=.3+(F.blot[k]-.5)*.42+(F.fine[k]-.5)*.16; } finish(p,t,{light:.7}); },
  iron(t){ mix=.2; const p=sheet(128,'iron','rust'), {S,H,V,T,F}=p; seed=107; cells(p,{cw:9.1,ch:9.1,jit:1,vary:.07,joint:-2,bevel:6,warp:.8,rough:.3,base:.42,grain:.24,tilt:.16}); for(let k=0;k<H.length;k++)if(F.blot[k]*.6+F.fine[k]*.4>.6){ T[k]=1; V[k]=.36+F.fine[k]*.3; H[k]-=.12; } finish(p,t,{light:.8}); },
  brass(t){ mix=.2; const p=sheet(128,'brass','verdi'), {H,V,T,F}=p; seed=109; cells(p,{cw:10.6,ch:10.6,jit:1,vary:.06,joint:-2,bevel:7,warp:.8,rough:.2,base:.5,grain:.2,tilt:.14}); for(let k=0;k<H.length;k++)if(F.blot[k]*.7+F.mid[k]*.3>.64){ T[k]=1; V[k]=.4+F.fine[k]*.3; } finish(p,t,{light:.8}); },
  bone(t){ mix=.2; const p=sheet(128,'bone','field'), {S,H,V,F}=p; seed=113; for(let k=0;k<H.length;k++){ H[k]=.6+(F.run[k]-.5)*.7+(F.fine[k]-.5)*.2; V[k]=.56+(F.run[k]-.5)*.5+(F.blot[k]-.5)*.4-(F.mid[k]>.72?.22:0); } for(let i=0;i<9;i++)crack(p,ran(0,S),ran(0,S),ran(10,40),ran(-.2,.2),-1,.4,.5); finish(p,t,{light:.7}); },
  bark(t){ mix=.2; const p=sheet(128,'bark','moss'), {S,H,V,T,F}=p; for(let y=0,k=0;y<S;y++)for(let x=0;x<S;x++,k++){ const a=Math.abs(Math.sin((x+F.wx[k]*26)*Math.PI*8/S)), r=step(.12,.5,a)*step(.1,.3,Math.abs(((y+F.wy[k]*40+((x+F.wx[k]*26)*8/S|0)*23)%42)/42-.03)+.06); H[k]=r*(.6+F.run[k]*.6)+(F.fine[k]-.5)*.2; V[k]=.1+r*.36+(F.run[k]-.5)*.5+(F.blot[k]-.5)*.2; T[k]=0; } mossy(p,'moss',.42,.9); finish(p,t); },
  // Leaves laid over one another, pointed at the foot, a pale rib down each.
  ivy(t){ mix=.2; const p=sheet(128,'ivy','moss'), {S,H,V,T}=p, M=S-1; seed=127; H.fill(.05); V.fill(.05); for(let i=0;i<430;i++){ const cx=ran(0,S),cy=ran(0,S),r=ran(3.6,6.6),a=ran(-.7,.7),c=Math.cos(a),s=Math.sin(a),b=ran(-.12,.12)+i/430*.16,h=.25+i/430*.6,pot=rnd()<.2?1:0; for(let y=-8;y<=8;y++)for(let x=-8;x<=8;x++){ const u=(x*c+y*s)/r, v=(-x*s+y*c)/r, w=v>.35?Math.sqrt(Math.max(0,1-(v-.35)*(v-.35)*2.6)):(v+1.1)*.69; if(v<-1.05||v>.95||Math.abs(u)>w*.95)continue; const k=(((cy+y)|0)&M)*S+(((cx+x)|0)&M), rib=Math.abs(u)<.13; H[k]=h+(1-Math.abs(u))*.16; V[k]=.34+b+v*.12+(rib?.16:0)-(u>0?.07:0); T[k]=pot; } } finish(p,t,{light:.8}); },
  moss(t){ mix=.5; const p=sheet(128,'moss','turf'), {H,V,T,F}=p; seed=131; cells(p,{cw:14.2,ch:12.8,jit:1,vary:.08,odd:.35,pots:2,joint:-1,bevel:8,warp:2.6,rough:.7,base:.42,jointV:.12,grain:.3}); for(let k=0;k<H.length;k++){ V[k]+=(F.fine[k]-.5)*.5; H[k]+=(F.fine[k]-.5)*.4; } finish(p,t); },
  marble(t){ mix=.5; const p=sheet(128,'marble','mauve'), {S,H,V,F}=p; seed=137; for(let k=0;k<H.length;k++){ const q=Math.abs(F.broad[k]*.7+F.mid[k]*.3-.5), vein=step(.035,.0,q); H[k]=.6-vein*.12+(F.fine[k]-.5)*.05; V[k]=.54+(F.blot[k]-.5)*.4-vein*.26; } finish(p,t,{light:.5}); },
  tar(t){ mix=.5; const p=sheet(128,'tarred','slate'), {H,V,F}=p; for(let k=0;k<H.length;k++){ H[k]=.4+(F.blot[k]-.5)*1.2+(F.run[k]-.5)*.5; V[k]=.16+(F.blot[k]-.5)*.2+(F.mid[k]>.7?.3:0); } finish(p,t,{light:1}); },
  rope(t){ const p=sheet(128,'sack'), {S,H,V,F}=p; for(let y=0,k=0;y<S;y++)for(let x=0;x<S;x++,k++){ const a=((x+y)%16)/16; H[k]=Math.sin(a*Math.PI)*.9; V[k]=.16+H[k]*.36+(F.fine[k]-.5)*.3; } finish(p,t,{light:.7}); },
  linen(t){ weave(t,'linen',.42,4,.4); }, sacking(t){ weave(t,'sack',.46,8,.8); },
  straw(t){ mix=.2; const p=sheet(128,'straw','thatch'), {S,H,V,T}=p, M=S-1; seed=139; V.fill(.16); H.fill(.1); for(let i=0;i<1500;i++){ let x=ran(0,S),y=ran(0,S); const a=ran(0,6.28),c=Math.cos(a),s=Math.sin(a),n=ran(7,22),b=ran(-.15,.2),h=ran(.3,.9),pot=rnd()<.3?1:0; for(let j=0;j<n;j++){ const k=((y|0)&M)*S+((x|0)&M); H[k]=h; V[k]=.46+b; T[k]=pot; x+=c; y+=s; } } finish(p,t,{light:.5}); }
};
function weave(t,ramp,base,w,k0){ const p=sheet(128,ramp), {S,H,V,F}=p; for(let y=0,k=0;y<S;y++)for(let x=0;x<S;x++,k++){ const a=(x/w*2|0)&1, b=(y/w*2|0)&1; H[k]=.5+(a^b?.25:-.05)*k0+(F.mid[k]-.5)*.4; V[k]=base+(a^b?.05:-.05)*k0+(F.blot[k]-.5)*.34+(F.fine[k]-.5)*.16; } finish(p,t,{light:.5}); }
const took={}; for(const k in P){ const a=performance.now(); P[k](TX[k]); took[k]=Math.round(performance.now()-a); }
LOOK.surfaces={fields:FIELDS,noise,ramps:RAMP,sheet,finish};
LOOK.report.surfaces={paintMs:Math.round(performance.now()-began),took};
