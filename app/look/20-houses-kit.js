// The houses of Vaneth, from the first floor up. main keeps the ground floors,
// the doors and everything else a foot can touch; HOUSES says where each one
// stands, and the 2x-houses files raise the rest: leaning storeys on brackets,
// steep sagging roofs, chimneys that have thought better of it.
// This one holds the paints and the bench the others work at.
const H=LOOK.houses={};
const S=LOOK.seed;
// ---------- paints ----------
// Four sheets, each a wrapped canvas painted a texel at a time: shingles and
// daub in near-white, coloured by the vertex so one material does every roof;
// framed timber panels and gables; and the lit glass.
const noise=(S0,seed)=>{ const g=new Float32Array(S0*S0); let q=seed; for(let i=0;i<g.length;i++){ q=(q*16807)%2147483647; g[i]=q/2147483647; } return (u,v)=>{ u*=S0; v*=S0; const a=Math.floor(u),b=Math.floor(v),f=u-a,k=v-b,s=f*f*(3-2*f),t=k*k*(3-2*k), at=(i,j)=>g[((j%S0+S0)%S0)*S0+(i%S0+S0)%S0]; return (at(a,b)*(1-s)+at(a+1,b)*s)*(1-t)+(at(a,b+1)*(1-s)+at(a+1,b+1)*s)*t; }; };
const roll=seed=>()=>(seed=(seed*16807)%2147483647)/2147483647;
function sheet(W,HH,paint,opt={}){
  const c=document.createElement('canvas'); c.width=W; c.height=HH; const g=c.getContext('2d'), img=g.createImageData(W,HH), d=img.data;
  const buf={W,H:HH,d,set(x,y,r,gg,b){ if(y<0||y>=HH)return; const i=(y*W+((x%W)+W)%W)*4; d[i]=r; d[i+1]=gg; d[i+2]=b; d[i+3]=255; },mul(x,y,k){ if(y<0||y>=HH)return; const i=(y*W+((x%W)+W)%W)*4; d[i]*=k; d[i+1]*=k; d[i+2]*=k; }};
  paint(buf); g.putImageData(img,0,0); const t=new THREE.CanvasTexture(c); t.colorSpace=THREE.SRGBColorSpace; t.wrapS=t.wrapT=THREE.RepeatWrapping; t.anisotropy=4; if(opt.near!==false)t.magFilter=THREE.NearestFilter; return t; }
const n8=noise(8,911), n16=noise(16,3557), n5=noise(5,7411);
// Shingles, 24 to the row at 6 m the sheet: each with a lit lip and the dark
// of the next one's lap, some slipped, some gone, moss where the wet sits.
const shingles=sheet(256,256,b=>{ const r=roll(4409); const rows=20, rh=256/rows;
  for(let j=0;j<rows;j++){ let x=(j%2)*6; const y0=Math.round(j*rh), y1=Math.round((j+1)*rh); while(x<256+(j%2)*6){ const w=Math.min(9+Math.floor(r()*8),256+(j%2)*6-x), slip=r()<.1?3:r()<.3?1:0, gone=r()<.035, tone=.66+r()*.3, warm=(r()-.5)*.1, foot=y1-1+slip;
      for(let a=0;a<w;a++)for(let y=y0;y<y1;y++){ const t=(y-y0)/(y1-y0), u=(x+a)/256, v=y/256, m=n8(u,v)*.6+n16(u,v)*.4; let k=gone?.24:tone*(.62+.5*t)*(.74+.5*m); if(a===0||a===w-1)k*=.6; if(!gone&&a===1)k*=1.16; if(y===y0)k*=.42; if(y>=foot-2&&!gone&&y1-y<4)k*=1.28; if((a*7+y*3+x)%11===0)k*=.86;
        const moss=Math.max(0,n8(u+.3,v+.6)*1.7-1.05)*(1.1-t*.4); b.set(x+a,y,255*k*(1+warm)*(1-moss*.45),255*k*(1+moss*.12),255*k*(1-warm)*(1-moss*.6)); }
      x+=w; } } });
// Daub: rubbed, stained from above, cracked, and here and there fallen off the
// laths. 6 m the sheet.
function daub(u,v,seed=0){ let k=.7+.34*(n5(u+seed,v)-.5)+.3*(n16(u,v+seed)-.5); const run=n16(u*2,.13+v*.25+seed); k*=1-Math.max(0,run-.6)*1.1; return k; }
const plaster=sheet(256,256,b=>{ const r=roll(8111);
  for(let y=0;y<256;y++)for(let x=0;x<256;x++){ const u=x/256,v=y/256; let k=daub(u,v)*1.12; const bare=n8(u+.5,v+.2)*.75+n16(u,v)*.25; let c=[k,k*.965,k*.9];
      if(bare>.735){ const lath=(y%7)<2; k=lath?.2:.4+.14*n16(u*3,v*9); c=[k*1.02,k*.86,k*.68]; } else if(bare>.71)c=c.map(q=>q*1.22); else if(((x*13+y*7)%29)===0)c=c.map(q=>q*.9);
      b.set(x,y,255*Math.min(1,c[0]),255*Math.min(1,c[1]),255*Math.min(1,c[2])); }
  for(let i=0;i<9;i++){ let x=r()*256|0,y=r()*256|0; for(let j=0;j<18+r()*34;j++){ b.mul(x,(y+j)%256,.5); b.mul(x+1,(y+j)%256,1.12); x+=(r()*3|0)-1; } } });
// Old oak: long grain, checks, a pale worn edge.
const oak=sheet(128,128,b=>{ for(let y=0;y<128;y++)for(let x=0;x<128;x++){ const u=x/128,v=y/128, g=n16(u*4,v*.5), f=n8(u*8,v); let k=.5+.42*(g-.5)+.3*(f-.5); if(n16(u*6+.3,v*.8)>.8)k*=.45; if((x*5+(y>>3))%17===0)k*=1.3; b.set(x,y,255*k*1.05,255*k*.88,255*k*.72); } });
// The frame sheet. Below, eight panels 2.5 m square, each a way of bracing a
// wall; above, two gables a whole house wide. Timber is painted with a lit top
// or left edge and a shadow thrown on the daub, so it reads as standing proud.
const frames=sheet(512,512,b=>{
  const wood=new Float32Array(512*512), lit=new Float32Array(512*512);
  const stroke=(x0,y0,x1,y1,w0,w1,box)=>{ const L=Math.hypot(x1-x0,y1-y0)||1, ux=(x1-x0)/L, uy=(y1-y0)/L, R=Math.max(w0,w1)+4;
    for(let y=Math.max(box[1],Math.floor(Math.min(y0,y1)-R));y<Math.min(box[3],Math.max(y0,y1)+R);y++)for(let x=Math.max(box[0],Math.floor(Math.min(x0,x1)-R));x<Math.min(box[2],Math.max(x0,x1)+R);x++){
      const t=(x-x0)*ux+(y-y0)*uy; if(t<-1||t>L+1)continue; const s=-(x-x0)*uy+(y-y0)*ux, w=w0+(w1-w0)*t/L+1.1*(n16(x/90,y/90)-.5)*2, i=y*512+x;
      if(Math.abs(s)<=w){ const up=(s*(ux>=0?1:-1)); wood[i]=1; lit[i]=up<-w+2?1.75:up>w-2?.5:.92+.25*Math.sin(s*2.1+t*.06)+.2*(n16(t/60,s/9)-.5); } else if(!wood[i]&&Math.abs(s)<w+4&&(s*(ux>=0?1:-1))>0)lit[i]=.52; } };
  const curve=(pts,w,box)=>{ for(let i=0;i<pts.length-1;i++)stroke(...pts[i],...pts[i+1],w,w,box); };
  const P=(c,r)=>{ const X=c*128,Y=256+r*128; return {box:[X,Y,X+128,Y+128],p:(u,v)=>[X+u*128,Y+128-v*128]}; };
  const edge=(q,posts=true)=>{ const l=(a,c,w)=>stroke(...q.p(...a),...q.p(...c),w,w,q.box); l([0,.03],[1,.03],6); l([0,.97],[1,.97],6); if(posts){ l([.02,0],[.02,1],5); l([.98,0],[.98,1],5); } return l; };
  { const l=edge(P(0,0)); l([.06,.06],[.94,.94],4); l([.94,.06],[.06,.94],4); }                                    // a saltire
  { const l=edge(P(1,0)); l([0,.5],[1,.5],4.5); l([.04,.06],[.46,.48],3.6); l([.96,.06],[.54,.48],3.6); l([.5,.5],[.5,.97],3.6); l([.5,.06],[.5,.4],3); }   // a V under a rail
  { const l=edge(P(2,0)); for(const u of[.2,.4,.6,.8])l([u,0],[u+.015,1],3.4); l([0,.55],[1,.53],3); }               // close studs
  { const q=P(3,0), l=edge(q); curve([q.p(.04,.06),q.p(.14,.42),q.p(.36,.7),q.p(.62,.84),q.p(.96,.93)],4.2,q.box); curve([q.p(.96,.06),q.p(.86,.42),q.p(.64,.7),q.p(.38,.84),q.p(.04,.93)],4.2,q.box); }  // two bent braces
  { const l=edge(P(0,1)); for(const u of[-.3,.05,.4])l([u,.05],[u+.5,.55],3.2); l([0,.52],[1,.54],4); for(const u of[.25,.6,.95,1.3])l([u,.55],[u-.45,.97],3.2); }   // herringbone
  { const q=P(1,1), l=edge(q); const o=[]; for(let i=0;i<=8;i++){ const a=i/8*Math.PI*2; o.push(q.p(.5+.3*Math.sin(a),.5+.3*Math.cos(a))); } curve(o,3.6,q.box); l([.5,0],[.5,.2],3.4); l([.5,.8],[.5,1],3.4); l([0,.5],[.2,.5],3.4); l([.8,.5],[1,.5],3.4); }   // a ring
  { const l=edge(P(2,1)); l([.06,.04],[.5,.93],4); l([.94,.04],[.5,.93],4); l([.25,.45],[.75,.45],3.6); }              // an A
  { const l=edge(P(3,1)); l([.5,0],[.49,1],4.5); l([.05,.96],[.3,.66],3.6); l([.95,.96],[.7,.66],3.6); }             // plain, with knees
  for(const g of[0,1]){ const box=[g*256,0,g*256+256,256], p=(u,v)=>[g*256+u*256,256-v*256], l=(a,c,w,k=w)=>stroke(...p(...a),...p(...c),w,k,box);
    l([0,.02],[1,.02],7); if(!g){ l([.5,0],[.5,1],6,4); l([.08,.02],[.5,.52],5); l([.92,.02],[.5,.52],5); l([.24,.33],[.76,.33],5.5); l([.36,.62],[.64,.62],4.5); l([.3,.02],[.3,.33],4); l([.7,.02],[.7,.33],4); }
    else { l([.18,.3],[.82,.3],6); l([.32,.58],[.68,.58],5); for(const u of[.14,.28,.42,.58,.72,.86])l([u,.02],[u,.3],4); l([.4,.3],[.34,.58],4); l([.6,.3],[.66,.58],4); l([.5,.58],[.5,1],5,4); const o=[]; for(let i=0;i<=6;i++)o.push(p(.24+.52*i/6,.04+.24*Math.sin(Math.PI*i/6))); for(let i=0;i<6;i++)stroke(...o[i],...o[i+1],3.6,3.6,box); } }
  for(let y=0;y<512;y++)for(let x=0;x<512;x++){ const i=y*512+x, u=x/256, v=y/256; if(wood[i]){ const k=.25*lit[i]; b.set(x,y,255*Math.min(1,k*1.12),255*Math.min(1,k*.88),255*Math.min(1,k*.7)); }
    else { let k=daub(u*.8,v*.8,.37)*1.12*(lit[i]||1); const bare=n8(u*.7+.1,v*.7+.4)*.7+n16(u,v)*.3; let c=[k,k*.965,k*.9]; if(bare>.745){ k=(y%7)<2?.17:.36; c=[k*1.02,k*.86,k*.68]; } b.set(x,y,255*Math.min(1,c[0]),255*Math.min(1,c[1]),255*Math.min(1,c[2])); } } });
// The glass. Eight lights, each a pointed window 64 by 128 with its own frame:
// four warm, one violet, one sick green, one dark with the sky in it, one
// boarded over. The arch is cut by the geometry; the sheet carries it too.
const glass=sheet(256,256,b=>{ const r=roll(6121);
  const arch=(u,v)=>{ const x=Math.abs(u-.5)*2; return v<.56?1-x:Math.min(1-x,(1-(v-.56)/.44)-x*x*.55-x*.35+.02); };
  const PAL=[[[255,206,120],[255,138,42]],[[255,188,96],[206,84,20]],[[255,222,150],[240,150,60]],[[190,84,26],[92,30,10]],[[206,160,255],[104,60,214]],[[170,238,140],[44,120,64]],[[58,74,116],[16,20,40]],[[40,32,28],[22,17,15]]];
  for(let c=0;c<8;c++){ const X=(c%4)*64, Y=(c>>2)*128, [hi,lo]=PAL[c]; const kind=c%3;
    const tones=[]; for(let i=0;i<80;i++)tones.push(.74+r()*.34);
    for(let y=0;y<128;y++)for(let x=0;x<64;x++){ const u=(x+.5)/64, v=1-(y+.5)/128, e=arch(u,v); let col;
      if(e<.13)col=e<.05?[14,10,9]:[46,34,26];
      else if(c===7){ const t=(y+((x*.3)|0))%22; const k=t<2?.35:.8+.4*n16(u,v*3); col=[74*k,54*k,40*k]; }
      else { const a=x+y*.5, d=x-y*.5+128; let lead, id; if(kind===0){ lead=(a%13)<1.6||(d%13)<1.6; id=(Math.floor(a/13)*5+Math.floor(d/13)*11); } else if(kind===1){ lead=(x%12)<1.6||(y%16)<1.8; id=Math.floor(x/12)*5+Math.floor(y/16)*7; } else { lead=(x%16)<1.6||((y+(x>>4)%2*10)%20)<1.8; id=Math.floor(x/16)*7+Math.floor(y/20)*3; }
        const bar=Math.abs(u-.5)<.035||Math.abs(v-.56)<.016; const g=Math.max(0,1-Math.hypot((u-.5)*1.5,(v-.36)*1.25)*1.25), k=tones[id%80];
        col=lead||bar?(c===6?[8,8,14]:[lo[0]*.22,lo[1]*.18,lo[2]*.2]):hi.map((q,i)=>(lo[i]+(q-lo[i])*Math.min(1,g*1.25))*k);
        if(c===1&&!lead&&!bar&&(u<.3||u>.7))col=col.map(q=>q*.5);                                   // curtains
        if(c===6&&!lead&&!bar&&(x*2+y)%64>44)col=[94,112,164]; }
      b.set(X+x,Y+y,Math.min(255,col[0]),Math.min(255,col[1]),Math.min(255,col[2])); } } });
{ const tinted=t=>{ const m=sm(t); m.vertexColors=true; return m; };
  MATS.hroof=tinted(shingles); MATS.hroof.side=THREE.DoubleSide; MATS.hdaub=tinted(plaster); MATS.hframe=tinted(frames); MATS.hbeam=tinted(oak);
  MATS.hglass=new THREE.MeshStandardMaterial({color:0x5a5048,map:glass,emissive:0xffffff,emissiveMap:glass,emissiveIntensity:1.05*LAMP_GLOW,roughness:.6,metalness:0});
  MATS.hcloth=tinted(TX.linen); MATS.hcloth.side=THREE.DoubleSide; }
H.tint=h=>{ const c=new THREE.Color(h); return [c.r,c.g,c.b]; };
const WHITE=[1,1,1], TINTED=new Set(['hroof','hdaub','hframe','hbeam','hcloth']);
// metres of a wall to one turn of its sheet
const TILE={hroof:6,hdaub:6,hframe:1,hbeam:2.4,hcloth:1.6,wood:1.6,dark:2,hglass:1};
// ---------- the bench ----------
// Works in a house's own frame: x along the front, y up, z out of the door.
// Every point goes through `warp`, which is where a house leans, so whatever
// is nailed to a wall leans with it. Faces are given anticlockwise as seen
// from outside. One bench a house, one geometry a material.
const X=new Float64Array(64),Y=new Float64Array(64),Z=new Float64Array(64),U=new Float64Array(64),V=new Float64Array(64);
// What a bench writes into: number arrays big enough for a house, used over
// again by the next one, so that three hundred houses leave nothing to clear up.
const SHEAVES=[];
const sheaf=c=>{ const m=SHEAVES.pop()||{p:new Float32Array(3<<13),n:new Float32Array(3<<13),u:new Float32Array(2<<13),c:new Float32Array(3<<13),i:new Uint32Array(3<<14),v:0,k:0,tint:false}; m.v=m.k=0; m.tint=c; return m; };
const room=(m,v,k)=>{ if((m.v+v)*3>m.p.length)for(const a of['p','n','u','c']){ const b=new Float32Array(m[a].length*2); b.set(m[a]); m[a]=b; } if(m.k+k>m.i.length){ const b=new Uint32Array(m.i.length*2); b.set(m.i); m.i=b; } };
H.bench=(x0,z0,ry,warp)=>{
  const co=Math.cos(ry), si=Math.sin(ry), parts={};
  const part=k=>parts[k]||(parts[k]=sheaf(TINTED.has(k)));
  const W=p=>{ const q=warp?warp(p[0],p[1],p[2]):p; return [x0+q[0]*co+q[2]*si,q[1],z0-q[0]*si+q[2]*co]; };
  let tris=0;
  const B={x0,z0,ry,world:W,get tris(){ return tris; },
    // a flat face of three or more corners, fanned. o.uv its corners on the
    // sheet, or metres are laid from the first edge; o.s a shade a corner; o.up
    // turns it to face the sky whichever way it was given.
    face(k,pts,o={}){
      const m=part(k), N=pts.length, s=o.s, uv=o.uv;
      for(let i=0;i<N;i++){ const p=pts[i], q=warp?warp(p[0],p[1],p[2]):p; X[i]=x0+q[0]*co+q[2]*si; Y[i]=q[1]; Z[i]=z0-q[0]*si+q[2]*co; }
      let nx=0,ny=0,nz=0; for(let i=1;i<Math.min(N,4)-1;i++){ const ax=X[i]-X[0],ay=Y[i]-Y[0],az=Z[i]-Z[0],bx=X[i+1]-X[0],by=Y[i+1]-Y[0],bz=Z[i+1]-Z[0], cx=ay*bz-az*by,cy=az*bx-ax*bz,cz=ax*by-ay*bx,l=Math.sqrt(cx*cx+cy*cy+cz*cz)||1; nx+=cx/l; ny+=cy/l; nz+=cz/l; }
      { const l=Math.sqrt(nx*nx+ny*ny+nz*nz)||1; nx/=l; ny/=l; nz/=l; }
      if(uv)for(let i=0;i<N;i++){ U[i]=uv[i][0]; V[i]=uv[i][1]; }
      else { const t=TILE[k]||TEX_TILE, a=pts[0], b=pts[1], L=Math.hypot(b[0]-a[0],b[1]-a[1],b[2]-a[2])||1, ex=(b[0]-a[0])/L, ey=(b[1]-a[1])/L, ez=(b[2]-a[2])/L, ou=o.ou!==undefined?o.ou:(Math.abs(a[0]*ex+a[2]*ez)+x0*.37)%8, ov=o.ov!==undefined?o.ov:a[1], grain=k==='hbeam'||k==='wood';
        for(let i=0;i<N;i++){ const p=pts[i], dx=p[0]-a[0],dy=p[1]-a[1],dz=p[2]-a[2], g=dx*ex+dy*ey+dz*ez, hx=dx-g*ex,hy=dy-g*ey,hz=dz-g*ez, h=Math.sqrt(hx*hx+hy*hy+hz*hz); if(grain){ U[i]=(h+ov)/t; V[i]=(g+ou)/t; } else { U[i]=(g+ou)/t; V[i]=(h+ov)/t; } } }
      const back=o.up?ny<0:o.down?ny>0:false; if(back){ nx=-nx; ny=-ny; nz=-nz; }
      if(o.n){ nx=o.n[0]*co+o.n[2]*si; ny=o.n[1]; nz=-o.n[0]*si+o.n[2]*co; }
      room(m,N,N*3); const b=m.v, c=o.c||WHITE, {p,n,u,c:C,i:I}=m; for(let j=0;j<N;j++){ const i=back?N-1-j:j, q=m.v*3, w=m.v*2; p[q]=X[i]; p[q+1]=Y[i]; p[q+2]=Z[i]; n[q]=nx; n[q+1]=ny; n[q+2]=nz; u[w]=U[i]; u[w+1]=V[i]; if(m.tint){ const v=s?s[i]:1; C[q]=c[0]*v; C[q+1]=c[1]*v; C[q+2]=c[2]*v; } m.v++; }
      for(let i=1;i<N-1;i++){ I[m.k++]=b; I[m.k++]=b+i; I[m.k++]=b+i+1; } tris+=N-2; return B; },
    // a timber from a to b lying on a surface that faces n: width w0 swelling
    // to w1, standing `out` proud. Two faces make a rounded back, three a flat.
    beam(k,a,b,n,w0,w1,out,o={}){
      const e=[b[0]-a[0],b[1]-a[1],b[2]-a[2]], L=Math.hypot(...e)||1; e[0]/=L; e[1]/=L; e[2]/=L;
      const s=[e[1]*n[2]-e[2]*n[1],e[2]*n[0]-e[0]*n[2],e[0]*n[1]-e[1]*n[0]], at=(p,w,h)=>[p[0]+s[0]*w+n[0]*h,p[1]+s[1]*w+n[1]*h,p[2]+s[2]*w+n[2]*h];
      const c=o.c, ou=(a[0]*3.1+a[1]*1.7+w0*9)%5, hi=s[1]>-.15?1.05:.72, lo=s[1]>-.15?.72:1.05, f=(p,q,r,t,v)=>B.face(k,[t,r,q,p],{c,s:[v,v,v,v],ou});
      const a0=at(a,w0,-.03),a1=at(a,-w0,-.03),b0=at(b,w1,-.03),b1=at(b,-w1,-.03);
      if(o.flat){ const g=.72, A=at(a,w0*g,out),A2=at(a,-w0*g,out),C=at(b,w1*g,out),C2=at(b,-w1*g,out); f(b0,a0,A,C,hi*.95); f(C,A,A2,C2,.95); f(C2,A2,a1,b1,lo*.95); if(o.cap){ B.face(k,[a0,A,A2,a1],{c,s:[.6,.6,.6,.6]}); B.face(k,[b1,C2,C,b0],{c,s:[.8,.8,.8,.8]}); } }
      else { const A=at(a,0,out), C=at(b,0,out); f(b0,a0,A,C,hi); f(C,A,a1,b1,lo); }
      return B; },
    // a box that may taper: o.top scales its top, o.skip leaves faces off
    // (0 right, 1 left, 2 top, 3 underside, 4 front, 5 back)
    box(k,cx,y0,cz,w,h,d,o={}){
      const [tx,tz]=o.top||[1,1], sx=o.sx||0, sz=o.sz||0, a=(i,j,l)=>{ const q=j?[tx,tz]:[1,1]; let x=i*w/2*q[0]+(j?sx:0), z=l*d/2*q[1]+(j?sz:0); if(o.ry){ const s=Math.sin(o.ry),t=Math.cos(o.ry); [x,z]=[x*t+z*s,-x*s+z*t]; } return [cx+x,y0+(j?h:0),cz+z]; };
      const F=[[[1,0,1],[1,0,-1],[1,1,-1],[1,1,1]],[[-1,0,-1],[-1,0,1],[-1,1,1],[-1,1,-1]],[[-1,1,1],[1,1,1],[1,1,-1],[-1,1,-1]],[[-1,0,-1],[1,0,-1],[1,0,1],[-1,0,1]],[[-1,0,1],[1,0,1],[1,1,1],[-1,1,1]],[[1,0,-1],[-1,0,-1],[-1,1,-1],[1,1,-1]]], v=[.8,.8,1.1,.45,1,.8];
      F.forEach((f,i)=>{ if(o.skip&&o.skip.includes(i))return; B.face(k,f.map(q=>a(...q)),{c:o.c,s:[v[i],v[i],v[i],v[i]],uv:o.uv}); }); return B; },
    // rings of [radius, height, off x, off z], smooth round, n-sided
    turned(k,cx,cz,rings,n,o={}){
      const m=part(k), t=TILE[k]||TEX_TILE, ph=o.phase||0, a0=o.arc?o.arc[0]:0, a1=o.arc?o.arc[1]:Math.PI*2, c=o.c||WHITE, P=(r,i)=>{ const a=a0+(a1-a0)*i/n+ph; return [cx+Math.sin(a)*r[0]+(r[2]||0),r[1],cz+Math.cos(a)*r[0]+(r[3]||0)]; };
      let v=0; for(let j=0;j<rings.length-1;j++){ const r=rings[j], q=rings[j+1], dv=Math.hypot(q[0]-r[0],q[1]-r[1]), ny=(r[0]-q[0])/dv, nr=(q[1]-r[1])/dv, b=m.v, shade=o.s?[o.s[j],o.s[j+1]]:[1,1], ru=Math.max(r[0],q[0])*(a1-a0)/t;
        room(m,n*2+2,n*6); for(let i=0;i<=n;i++){ const a=a0+(a1-a0)*i/n+ph; for(const [g,h,w] of[[r,0,shade[0]],[q,1,shade[1]]]){ const p=W(P(g,i)); const at=m.v++*3; m.p.set(p,at); const lx=Math.sin(a)*nr, lz=Math.cos(a)*nr; m.n[at]=lx*co+lz*si; m.n[at+1]=ny; m.n[at+2]=-lx*si+lz*co; m.u[at/3*2]=ru*i/n; m.u[at/3*2+1]=(v+h*dv)/t; if(m.tint){ m.c[at]=c[0]*w; m.c[at+1]=c[1]*w; m.c[at+2]=c[2]*w; } }
          if(i<n){ const e=b+i*2; if(r[0]>.001){ m.i[m.k++]=e; m.i[m.k++]=e+2; m.i[m.k++]=e+3; tris++; } if(q[0]>.001){ m.i[m.k++]=e; m.i[m.k++]=e+3; m.i[m.k++]=e+1; tris++; } } }
        v+=dv; } return B; },
    // a plane to hang things on: u runs to the right as you look at it
    wall(ox,oz,nx,nz){ const ux=nz, uz=-nx; return {n:[nx,0,nz],at:(u,y,out=0)=>[ox+ux*u+nx*out,y,oz+uz*u+nz*out]}; },
    done(){ for(const k in parts){ const m=parts[k]; delete parts[k]; if(m.k){ const g=new THREE.BufferGeometry(), a=(b,n)=>new THREE.BufferAttribute(b.slice(0,m.v*n),n); g.setAttribute('position',a(m.p,3)); g.setAttribute('normal',a(m.n,3)); g.setAttribute('uv',a(m.u,2)); if(m.tint)g.setAttribute('color',a(m.c,3));
        g.setIndex(new THREE.BufferAttribute(m.v>65535?m.i.slice(0,m.k):Uint16Array.from(m.i.subarray(0,m.k)),1)); collect(k,g); } SHEAVES.push(m); } return tris; } };
  return B; };
