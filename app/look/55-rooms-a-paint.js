// The surfaces every inside wears: sixteen painted layers in one texture, so
// that a whole room, stone, timber, cloth and bones, is a single draw call.
// Each layer is a height first and a colour second; the light on its edges is
// painted from the height, always from the upper left, as the old hands did it.
const N=256, NAMES=['flag','rubble','ashlar','brick','plank','timber','plaster','rock','bone','old','cloth','grain','books','glass','rug','mud'];
// metres a layer covers before it repeats
const TILE=[4.2,3.6,4.4,3,2.4,2.2,5,5,1.8,4.4,2.4,1.8,1.6,1.1,1.6,4.5];
const hash=(x,y,k)=>{ let h=Math.imul(x|0,374761393)+Math.imul(y|0,668265263)+Math.imul(k|0,2147483647); h=Math.imul(h^(h>>>13),1274126177); return ((h^(h>>>16))>>>0)/4294967296; };
const mod=(a,n)=>((a%n)+n)%n, clamp=(v,a=0,b=1)=>v<a?a:v>b?b:v, step=(a,b,v)=>{ const t=clamp((v-a)/(b-a)); return t*t*(3-2*t); }, mix=(a,b,t)=>a+(b-a)*t;
function value(x,y,p,k,py=p){ const i=Math.floor(x), j=Math.floor(y), u=x-i, v=y-j, s=u*u*(3-2*u), t=v*v*(3-2*v), a=mod(i,p), b=mod(j,py), c=mod(i+1,p), d=mod(j+1,py);
  return mix(mix(hash(a,b,k),hash(c,b,k),s),mix(hash(a,d,k),hash(c,d,k),s),t); }
// noise that joins up at the edges; p is how many lumps go across
function fbm(u,v,p,k,o=3){ let a=.5, s=0, n=0; for(let i=0;i<o;i++){ s+=a*value(u*p,v*p,p,k+i*17); n+=a; a*=.5; p*=2; } return s/n; }
// the nearest and second nearest of a jittered set of points
const near={d1:0,d2:0,id:0,x:0,y:0};
function cells(u,v,px,py,k,jit=.86){ const x=u*px, y=v*py, i=Math.floor(x), j=Math.floor(y); let d1=9, d2=9;
  for(let b=-1;b<2;b++)for(let a=-1;a<2;a++){ const cx=mod(i+a,px), cy=mod(j+b,py), qx=i+a+.5+(hash(cx,cy,k)-.5)*jit, qy=j+b+.5+(hash(cx,cy,k+1)-.5)*jit, dx=x-qx, dy=y-qy, d=Math.sqrt(dx*dx+dy*dy);
    if(d<d1){ d2=d1; d1=d; near.id=hash(cx,cy,k+2); near.x=dx; near.y=dy; } else if(d<d2)d2=d; }
  near.d1=d1; near.d2=d2; return near; }
const rgb=h=>[(h>>16)&255,(h>>8)&255,h&255], pickMix=(list,t)=>{ const f=clamp(t,0,.9999)*(list.length-1), i=Math.floor(f), k=f-i, a=list[i], b=list[Math.min(i+1,list.length-1)]; return [mix(a[0],b[0],k),mix(a[1],b[1],k),mix(a[2],b[2],k)]; };
// a course of blocks: which block, and how far in from its edges
function course(u,v,rows,cols,k,vary=.28){ const y=v*rows, r=Math.floor(y), n=cols, off=(r%2)*.5+hash(r,3,k)*.3, x=mod(u*n+off,n), c=Math.floor(x), cut=q=>q+(hash(mod(q,n),r,k+5)-.5)*vary; let q=c; if(x<cut(c))q=c-1; else if(x>=cut(c+1))q=c+1; const a=cut(q), b=cut(q+1);
  return {id:hash(mod(q,n),r,k+9), id2:hash(mod(q,n),r,k+10), dx:Math.min(x-a,b-x), dy:Math.min(y-r,r+1-y), x:(x-a)/(b-a), y:y-r, r}; }
const PAL={
  flag:[[0x54,0x46,0x36],[0x8a,0x76,0x58],[0xb8,0xa0,0x78],[0x93,0x8c,0x7c],[0xc6,0xb0,0x88]].map(c=>c),
  stone:[rgb(0x5c5b5e),rgb(0x84827f),rgb(0xa5a199),rgb(0x757a7e),rgb(0xb3aca0)],
  brick:[rgb(0x4e3a32),rgb(0x6e5144),rgb(0x856654),rgb(0x5d4b45),rgb(0x977a63)],
  wood:[rgb(0x4a2f1d),rgb(0x6d4629),rgb(0x8a5c36),rgb(0x5b3a24),rgb(0xa06f43)]
};
// Every layer answers a height 0..1 and a colour for a point. s is how hard the
// painted relief is, and the fourth number how the wet or the polish takes light.
const PAINT={
  flag(u,v){ const w=(fbm(u,v,5,3)-.5)*.06, c=cells(u+w,v-w,6,6,11,.8), e=c.d2-c.d1, id=c.id, m=fbm(u,v,14,21), big=fbm(u,v,4,29,2), h=step(.03,.3,e)*(.74+.26*step(1,.1,c.d1)), k=pickMix(PAL.flag,id*.8+m*.25), t=(.5+.9*step(.3,.7,m))*(.8+.4*big);
    const crack=id>.62&&Math.abs(c.x*Math.cos(id*40)+c.y*Math.sin(id*40)+(m-.5)*.3)<.018?.45:1; return [h*(.86+.14*m)*(crack<1?.8:1),k[0]*t*crack,k[1]*t*crack,k[2]*t*crack,.2,.12,.1]; },
  rubble(u,v){ const w=(fbm(u,v,6,5)-.5)*.05, c=cells(u+w,(v+w),7,9,31,.84), e=c.d2-c.d1, id=c.id, m=fbm(u,v,16,41), h=step(.02,.34,e)*(.55+.45*step(.9,.05,c.d1)), k=pickMix(PAL.stone,id*.85+m*.2), t=(.55+.8*step(.28,.72,m))*(.86+.3*fbm(u,v,3,47,2)); return [h*(.8+.2*m),k[0]*t,k[1]*t,k[2]*t,.12,.11,.11]; },
  ashlar(u,v){ const c=course(u,v+(fbm(u,v,4,63,2)-.5)*.012,8,5,61), m=fbm(u,v,18,65), big=fbm(u,v,3,67,2), e=Math.min(c.dx*1.5,c.dy)+(m-.5)*.12, chip=step(.62,.8,fbm(u,v,9,71))*.5, h=step(.03,.17,e)*(1-chip*.6), k=pickMix(PAL.stone,c.id*.8+big*.25), t=(.62+.6*step(.25,.75,m))*(.78+.44*big)*(1-.22*step(.5,1,c.y)*c.id2); return [h*(.9+.1*m),k[0]*t,k[1]*t,k[2]*t,.1,.09,.1]; },
  brick(u,v){ const c=course(u,v+(fbm(u,v,5,83,2)-.5)*.012,14,7,81,.12), m=fbm(u,v,24,85), big=fbm(u,v,3,87,2), gone=c.id2<.05, e=Math.min(c.dx*2.1,c.dy)+(m-.5)*.16, h=step(.05,.24,e)*(gone?.1:.8+.2*c.id2), k=pickMix(PAL.brick,c.id*.85+big*.2), t=(.62+.62*m)*(.74+.5*big)*(gone?.35:1); return [h,k[0]*t,k[1]*t,k[2]*t,.1,.09,.08]; },
  plank(u,v){ const n=7, y=v*n, r=Math.floor(y), f=y-r, sh=hash(r,1,91), cut=mod(u*2+sh*2,2), end=Math.min(cut%1,1-cut%1), g=fbm(u,v*1,4,93,1), grain=value(u*7,v*n*9+g*4,7,95,n*9)*.6+value(u*19,v*n*22,19,96,n*22)*.4, e=Math.min(f,1-f), gap=step(.02,.12,e)*step(.004,.02,end), id=hash(r,Math.floor(cut)+5,97), k=pickMix(PAL.wood,id*.6+grain*.45), knot=cells(u,v,4,n,99,.5), kn=step(.16,.03,knot.d1)*(knot.id>.7?1:0), t=(.5+.85*grain)*(1-.55*kn)*(.8+.3*fbm(u,v,5,98,2));
    const nail=end<.05&&end>.018&&(Math.abs(f-.25)<.05||Math.abs(f-.75)<.05)?.3:1; return [gap*(.8+.2*grain),k[0]*t*nail,k[1]*t*nail,k[2]*t*nail,.06,.05,.05]; },
  timber(u,v){ const g=fbm(u,v,3,103,2), ring=value(u*3,v*16+g*4,3,105,16)*.55+value(u*8,v*44+g*6,8,106,44)*.45, crack=step(.76,.86,value(u*3,v*30+g*4,3,107,30)), k=pickMix(PAL.wood,.1+ring*.75), knot=cells(u,v,2,3,109,.7), kn=knot.id>.5?step(.34,.02,knot.d1):0, t=(.55+.8*ring)*(1-.75*crack)*(1-.5*kn)*(.8+.4*g); return [clamp(.55+.4*ring-crack*.55-kn*.2),k[0]*t,k[1]*t,k[2]*t,.05,.04,.04]; },
  plaster(u,v){ const a=fbm(u,v,3,113,4), b=fbm(u,v,9,117), c=cells(u+(b-.5)*.1,v+(a-.5)*.1,4,4,119,1), crack=step(.035,.0,c.d2-c.d1)*step(.4,.6,a), bare=step(.63,.68,fbm(u,v,4,121)), drip=step(.55,.8,value(u*24,v*2,24,123,2)), t=(.72+.4*step(.3,.7,b))*(.78+.4*a)*(1-.2*drip), k=bare?[112,88,66]:[186,176,156]; return [clamp(.8-bare*.5-crack*.6),k[0]*t*(1-crack*.6),k[1]*t*(1-crack*.6),k[2]*t*(1-crack*.62),.08,.07,.07]; },
  rock(u,v){ const w=fbm(u,v,4,131)-.5, c=cells(u+w*.16,v+w*.12,4,5,133,1), id=c.id, f=fbm(u+c.id*.31,v,9,135), slant=clamp(.5+(c.x*Math.cos(id*6.3)+c.y*Math.sin(id*6.3))*.8), h=clamp(step(0,.16,c.d2-c.d1)*.35+slant*.5+f*.3), k=pickMix(PAL.stone,f*.6+id*.3), t=(.42+.75*slant)*(.62+.7*step(.25,.75,f)); return [h,k[0]*t,k[1]*t*.98,k[2]*t,.08,.08,.09]; },
  // one row of skulls to two courses of long bones, ends out
  bone(u,v){ const y=v*4, r=Math.floor(y), f=y-r, dirt=.55+.6*fbm(u,v,12,141); let h=0, l=0; if(f<.52){ const n=8, x=u*n+(r%2)*.5, i=mod(Math.floor(x),n), q=(x-Math.floor(x)-.5)*2+(hash(i,r,143)-.5)*.16, w=(f/.52-.5)*2+(hash(i,r,144)-.5)*.14; const dome=q*q/.74+(w-.16)*(w-.16)/.62, jaw=Math.abs(q)<.46&&w<-.2&&w>-.92; if(dome<1){ h=Math.sqrt(1-dome); l=1; } if(jaw){ h=Math.max(h,.55); l=.86; }
        for(const s of [-1,1]){ const ex=q-s*.34, ey=w+.06; if(ex*ex/.062+ey*ey/.075<1){ h=.05; l=.1; } } if(Math.abs(q)<.1&&w<-.24&&w>-.46){ h=.1; l=.16; } if(jaw&&w<-.6&&Math.abs(mod(q*7,1)-.5)>.36){ h*=.5; l*=.4; } }
    else { const rows=2, n=16, g=(f-.52)/.48*rows, j=Math.floor(g), x=u*n+(j%2)*.5, i=mod(Math.floor(x),n), q=(x-Math.floor(x)-.5)*2.1, w=(g-j-.5)*2.1, d=q*q+w*w; if(d<1){ h=Math.sqrt(1-d)*.8; l=.72+.3*hash(i,j+r*9,145); if(d<.14){ h*=.5; l*=.45; } } }
    const t=l*dirt; return [h,26+188*t,20+168*t,14+128*t,.07,.06,.05]; },
  // cut by nobody who left a name: slabs taller than a man, ruled with grooves
  old(u,v){ const c=course(u,v,3,2,151,.2), m=fbm(u,v,14,153), big=fbm(u,v,3,155,2), e=Math.min(c.dx*.9,c.dy*.8)+(m-.5)*.03; let h=step(.01,.06,e), g=1; const x=(c.x-.5)*2, y=(c.y-.5)*2, kind=Math.floor(c.id*4), line=q=>step(.05,.02,Math.abs(q));
    if(e>.09){ if(kind===0){ const d=Math.hypot(x*1.3,y); g=1-Math.max(line(d-.3),line(d-.52),line(d-.74),line(d-.04)); if(d<.74&&d>.52)g=Math.min(g,1-line(mod(Math.atan2(y,x)*12/6.283,1)-.5)); } else if(kind===1){ g=1-Math.max(line(mod(y*2.5+Math.abs(mod(x*3,2)-1)*.8,1)-.5)*step(.95,.8,Math.abs(x)),0); } else if(kind===2){ const d=Math.abs(x*.9)+Math.abs(y); g=1-Math.max(line(d-.72),line(d-.5)*(Math.abs(y)>.1?1:0),line(Math.hypot(x,y)-.16)); } else { g=1-line(mod(x*4,1)-.5)*step(.3,.36,hash(Math.floor(x*4),Math.floor(c.y*7),157)); } }
    h*=mix(.35,1,g); const t=(.6+.6*m)*(.72+.5*big)*mix(.5,1,g), k=pickMix(PAL.stone,c.id*.4+big*.3); return [h,k[0]*t*.92,k[1]*t,k[2]*t*1.05,.08,.09,.1]; },
  cloth(u,v){ const f=.5+.5*Math.sin((u*4+(fbm(u,v,3,163,2)-.5)*.5)*6.283), g=.5+.5*Math.sin((u*9+v+fbm(u,v,4,165,2))*6.283), m=fbm(u,v,10,167), w=((Math.floor(u*128)+Math.floor(v*128))%2)*.08, t=(.42+.62*f*.7+.3*g*.5+w)*(.75+.4*m); return [f*.8,205*t,200*t,195*t,.5,.5,.5]; },
  grain(u,v){ const a=fbm(u,v,5,173,3), b=value(u*6,v*40,6,175,40), t=.62+.42*step(.25,.75,a)+.22*(b-.5); return [.4+.6*a,198*t,194*t,188*t,.4,.4,.4]; },
  books(u,v){ const rows=4, y=v*rows, r=Math.floor(y), f=y-r, n=22, x=u*n, i=Math.floor(x), c=hash(i,r,181), q=x-i, tall=.58+.34*hash(i,r,182), lean=hash(i,r,183)>.93, gone=hash(Math.floor(i/3),r,184)<.1, base=[[0x6e,0x2a,0x22],[0x2c,0x44,0x3a],[0x7a,0x55,0x26],[0x33,0x36,0x58],[0x58,0x4a,0x3c],[0x4a,0x24,0x3c],[0x8a,0x7a,0x5a]][Math.floor(c*7)]; if(gone||f>tall||lean&&q>f/tall)return [0,16,12,10,.05,.05,.05]; const e=Math.min(q,1-q), band=Math.abs(f-tall*.8)<.025||Math.abs(f-tall*.22)<.025, t=step(0,.25,e)*(.55+.5*fbm(u,v,14,185))*(1.1-.3*f); return [step(0,.3,e)*.8+.2,band?170*t:base[0]*1.5*t,band?132*t:base[1]*1.5*t,band?66*t:base[2]*1.5*t,.04,.04,.04]; },
  glass(u,v){ const a=fbm(u,v,4,191), b=fbm(u,v,11,193), s=cells(u,v,9,9,195,1), bub=step(.12,.05,s.d1)*(s.id>.7?1:0), t=clamp(.5+.55*step(.25,.7,a)+.25*(b-.5)+bub*.3,0,1.05); return [.5+.4*b,240*t,240*t,240*t,1,1,1]; },
  rug(u,v){ const x=mod(u*4,1)-.5, y=mod(v*4,1)-.5, d=Math.abs(x)+Math.abs(y), r=Math.hypot(x,y), a=Math.atan2(y,x), leaf=r<.3+.1*Math.cos(a*4), t=(leaf?r<.1?.5:1.15:d>.43?.95:.52)*(.78+.4*fbm(u,v,9,201))*(.9+.1*((Math.floor(v*128))%2)); return [.5,200*t,196*t,190*t,.5,.5,.5]; },
  mud(u,v){ const a=fbm(u,v,4,211,4), c=cells(u,v,13,13,213,1), peb=c.id>.55?step(.42,.2,c.d1):0, pool=step(.42,.36,a), m=fbm(u,v,17,215), h=pool?0:clamp(.35+.35*a+peb*.45), t=(.45+.7*m)*(.7+.5*a), k=peb&&!pool?pickMix(PAL.stone,c.id):[96,82,66]; return [h,k[0]*t*(pool?.35:1),k[1]*t*(pool?.38:1),k[2]*t*(pool?.45:1),.1,.1,.1]; }
};
// how hard each layer's relief is painted, and how much a lamp glints on it
const RELIEF=[1.5,1.6,1.1,1.3,.8,.7,.7,1.7,1.5,1.4,.35,.4,.7,.3,.2,1.3], SHINE=[.75,.3,.4,.5,.2,.22,.06,.45,.2,.75,.03,.5,.2,.6,.02,.8];
const data=new Uint8Array(N*N*4*NAMES.length), H=new Float32Array(N*N);
// a layer is painted a band at a time: rows a to b, and its relief with the last
function paint(i,a=0,b=N){ const f=PAINT[NAMES[i]], at=i*N*N*4, S=RELIEF[i];
  for(let y=a;y<b;y++)for(let x=0;x<N;x++){ const q=f((x+.5)/N,(y+.5)/N), k=y*N+x, o=at+k*4; H[k]=q[0]; data[o]=clamp(q[1],0,255); data[o+1]=clamp(q[2],0,255); data[o+2]=clamp(q[3],0,255); }
  if(b===N)for(let y=0;y<N;y++)for(let x=0;x<N;x++){ const k=y*N+x, o=at+k*4, l=H[y*N+(x+N-1)%N], r=H[y*N+(x+1)%N], d=H[((y+N-1)%N)*N+x], u=H[((y+1)%N)*N+x], h=H[k];
    // lit from above and to the left, dark in the joints
    const lit=1+S*clamp((l-r)*-.45+(d-u)*.8,-.62,.75), deep=mix(1-.72*Math.min(1,S),1,step(0,.45,h)); const t=lit*deep; data[o]=clamp(data[o]*t,0,255); data[o+1]=clamp(data[o+1]*t,0,255); data[o+2]=clamp(data[o+2]*t,0,255); data[o+3]=clamp(h*255,0,255); } }
const map=new THREE.DataArrayTexture(data,N,N,NAMES.length); map.format=THREE.RGBAFormat; map.type=THREE.UnsignedByteType; map.colorSpace=THREE.SRGBColorSpace; map.wrapS=map.wrapT=THREE.RepeatWrapping; map.minFilter=THREE.LinearMipmapLinearFilter; map.magFilter=THREE.LinearFilter; map.generateMipmaps=true; map.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy());
// A band a frame once the city is up; all that is left at once if a room is wanted first.
const BAND=32, LAST=NAMES.length*N/BAND; let next=0;
const more=()=>{ const i=Math.floor(next*BAND/N), a=next*BAND%N; paint(i,a,a+BAND); if(++next===LAST)map.needsUpdate=true; };
const idle=()=>{ if(next<LAST)more(); else { const i=LIFE_HOOKS.frame.indexOf(idle); if(i>=0)LIFE_HOOKS.frame.splice(i,1); } };
LIFE_HOOKS.frame.push(idle);
LOOK.rooms={NAMES,TILE,SHINE,map,layer:Object.fromEntries(NAMES.map((n,i)=>[n,i])),ready(){ while(next<LAST)more(); },hash,fbm,clamp,mix,step};
LIFE_HOOKS.rooms=LOOK.rooms;
