// The interface's mason's yard. Every frame, plate and page is carved here as a
// little height map in stone, iron, gilt or parchment, lit from the top left,
// and knocked down to a short ramp of colours a material. They are painted small
// and shown at twice the size, so the grain is the same as the city's.
const KIT=LOOK.kit={}, RAMP={
  1:['#07060a','#100f16','#1b1a23','#292831','#3b3a43','#54525a','#75716f','#a19a8a'],            // stone
  2:['#050506','#0d0e12','#181a20','#272a31','#3b4048','#596069','#878d90','#c9cbc2'],            // iron
  3:['#170a04','#331a08','#5c360f','#8a5a19','#b98329','#dcae47','#f5d77c','#fff3c0'],            // gilt
  4:['#4a321b','#745431','#9a7a4c','#b99a68','#cfb381','#dec697','#e9d6ab','#f3e6c4'],            // parchment
  5:['#0b0404','#1a0a08','#2b120d','#401c14','#582a1c','#733a27','#945236','#b87650'],            // leather
  6:['#120103','#36060c','#660c14','#97161b','#c92c25','#f0573a','#ff9a6c','#ffe6cc'],            // red gem, blood, wax
  7:['#0b0418','#1d0c3c','#371a68','#552f9a','#7b50cb','#a77ff0','#d2b6ff','#f6ecff'],            // violet gem
  8:['#02100c','#06281e','#0c4634','#17694c','#2b9268','#57bd87','#9be4b0','#e4ffe6'],            // green gem
  9:['#1b1512','#3a2f27','#5f5140','#86755a','#ab9a77','#cbbb95','#e2d5b1','#f7efd4'],            // bone
  10:['#0a0606','#190f0b','#2b1b12','#402a1b','#583c26','#745235','#947049','#b8946a'],           // wood
  11:['#030209','#070613','#0d0b1d','#15122b','#1e1a3b','#2a254f','#3b356a','#5a5391'] };         // night
const rgb=c=>c.length<7?[255,255,255]:[1,3,5].map(i=>parseInt(c.slice(i,i+2),16)), RGB={}; for(const k in RAMP)RGB[k]=RAMP[k].map(rgb);
const hash=(x,y,s)=>{ let h=(x*374761393+y*668265263+s*2147483647)|0; h=Math.imul(h^h>>>13,1274126177); return ((h^h>>>16)>>>0)/4294967296; };
// Value noise that repeats every `per` cells, so an edge can be laid end to end.
const noise=(x,y,cell,per,s)=>{ x/=cell; y/=cell; const n=Math.max(1,Math.round(per/cell)),X=Math.floor(x),Y=Math.floor(y),u=x-X,v=y-Y,a=u*u*(3-2*u),b=v*v*(3-2*v),w=q=>((q%n)+n)%n,h=(i,j)=>hash(w(i),w(j),s); return (h(X,Y)*(1-a)+h(X+1,Y)*a)*(1-b)+(h(X,Y+1)*(1-a)+h(X+1,Y+1)*a)*b; };
const DITHER=[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5];
KIT.noise=noise; KIT.hash=hash;
class Relief{
  constructor(w,h,o={}){ this.w=w; this.h=h; this.z=new Float32Array(w*h).fill(-99); this.m=new Uint8Array(w*h); this.o=o; this.ox=o.ox||0; this.oy=o.oy||0; }
  put(x,y,z,m){ if(x<0||y<0||x>=this.w||y>=this.h)return; const i=y*this.w+x; if(z>=this.z[i]){ this.z[i]=z; this.m[i]=m; } }
  cut(f){ for(let y=0;y<this.h;y++)for(let x=0;x<this.w;x++)if(f(x+.5,y+.5)){ this.z[y*this.w+x]=-99; this.m[y*this.w+x]=0; } return this; }
  each(f){ for(let y=0;y<this.h;y++)for(let x=0;x<this.w;x++){ const r=f(x+.5,y+.5); if(r)this.put(x,y,r[0],r[1]); } return this; }
  // A dome; flat makes it a button rather than a ball. Turned by a.
  ball(cx,cy,rx,ry,z,m,up=Math.min(rx,ry),a=0){ const c=Math.cos(a),s=Math.sin(a),R=Math.ceil(Math.max(rx,ry))+1; for(let y=Math.floor(cy-R);y<=cy+R;y++)for(let x=Math.floor(cx-R);x<=cx+R;x++){ const dx=x+.5-cx,dy=y+.5-cy,u=(dx*c+dy*s)/rx,v=(dy*c-dx*s)/ry,q=1-u*u-v*v; if(q>0)this.put(x,y,z+Math.sqrt(q)*up,m); } return this; }
  // A limb from a to b, r0 thick at one end and r1 at the other.
  limb(ax,ay,bx,by,r0,r1,z,m,up=1){ const L=(bx-ax)**2+(by-ay)**2||1e-6,R=Math.max(r0,r1)+1; for(let y=Math.floor(Math.min(ay,by)-R);y<=Math.max(ay,by)+R;y++)for(let x=Math.floor(Math.min(ax,bx)-R);x<=Math.max(ax,bx)+R;x++){ const px=x+.5,py=y+.5,t=Math.max(0,Math.min(1,((px-ax)*(bx-ax)+(py-ay)*(by-ay))/L)),r=r0+(r1-r0)*t,d=Math.hypot(px-ax-(bx-ax)*t,py-ay-(by-ay)*t); if(d<r)this.put(x,y,z+Math.sqrt(1-(d/r)**2)*r*up,m); } return this; }
  // A gothic mask with horns, a gem in its brow and something to say.
  beast(cx,cy,k,flip=1,gem=6,m=1,z=9){ const B=(x,y,rx,ry,h,q=m,up)=>this.ball(cx+x*k*flip,cy+y*k,rx*k,ry*k,z+h*k,q,up===undefined?Math.min(rx,ry)*k:up*k);
    for(const s of [-1,1]){ this.limb(cx+s*5*k,cy-6*k,cx+s*10*k,cy-10*k,2.6*k,1.8*k,z,m); this.limb(cx+s*10*k,cy-10*k,cx+s*10.5*k,cy-15*k,1.8*k,.5*k,z,m); this.limb(cx+s*7*k,cy-1*k,cx+s*12*k,cy-3.5*k,2.4*k,.6*k,z-1,m); }
    B(0,-1,8,8.5,0); B(0,-5,7.4,2.6,2.4); for(const s of [-1,1]){ B(s*3.8,-4,3.4,1.8,4.6); B(s*3.6,-1.1,2.2,1.5,6.6,11,0); B(s*3.6,-1.1,1.15,.95,9.5,gem,1); B(s*5.2,2.6,2.6,2.4,2.8); }
    B(0,1.6,2.6,3,5.4); for(const s of [-1,1])B(s*1.2,3.2,.8,.7,9.2,11,0); B(0,6.2,5.4,3.2,2.2); B(0,6.4,4.2,1.6,7.4,11,0); for(const s of [-1,1]){ this.limb(cx+s*3*k,cy+5*k,cx+s*3.2*k,cy+8.6*k,1.1*k,.3*k,z+9*k,9); this.limb(cx+s*1*k,cy+5*k,cx+s*1*k,cy+6.8*k,.7*k,.3*k,z+9*k,9); } B(0,-8.6,1.9,2.1,4,gem); return this; }
  rivet(x,y,r=1.7,m=2,z=9){ return this.ball(x,y,r,r,z,m); }
  gem(x,y,r,m=6,z=8){ return this.ball(x,y,r+1.7,r+1.7,z,3,1.8).ball(x,y,r+.4,r+.4,z+1.4,11,0).ball(x,y,r,r,z+1.6,m,r*.8); }
  shade(more){ const {w,h,z,m,o}=this,own=more&&Object.fromEntries(Object.entries(more).map(([k,v])=>[k,v.map(rgb)])),out=new Uint8ClampedArray(w*h*4),per=o.per||w,seed=o.seed||1,wear=o.wear===undefined?1:o.wear, at=(x,y)=>{ x=x<0?0:x>=w?w-1:x; y=y<0?0:y>=h?h-1:y; return z[y*w+x]; };
    for(let y=0;y<h;y++)for(let x=0;x<w;x++){ const i=y*w+x,k=m[i]; if(!k){ // the shadow a frame drops on whatever it stands on
        if(o.drop){ let s=0; for(let d=1;d<=o.drop;d++)if(x-d>=0&&y-d>=0&&m[(y-d)*w+x-d]||y-d>=0&&m[(y-d)*w+x]||x-d>=0&&m[y*w+x-d]){ s=1-(d-1)/o.drop; break; } out[i*4+3]=s*150; } continue; }
      const X=x-this.ox,Y=y-this.oy,c=Math.max(z[i],-9),e=q=>Math.max(-3.4,Math.min(3.4,c-Math.max(q,c-5))), g=e(at(x-1,y))*.55+e(at(x,y-1))*.75-e(at(x+1,y))*.42-e(at(x,y+1))*.6;
      const n=(noise(X,Y,8,per,seed)-.5)*1.7+(noise(X,Y,3,per,seed+5)-.5)*1.1+(hash(((X%per)+per)%per|0,Y|0,seed+9)-.5)*.6, base={1:3.5,2:3,3:3.6,4:5.4,5:2.9,6:3.2,7:3.2,8:3.2,9:4.8,10:3,11:1.6,12:4.1,13:3,14:2.6,15:4,16:3.4}[k];
      let v=base+g*(k===3||k>=6&&k<9?1.15:k===1?1.12:.95)+n*wear*(k===3?.7:k===4?.62:k>=6&&k<9?.15:1)+(o.sheen||0)*(1-y/h); if(o.tone)v+=o.tone(x,y,k,c);
      v+=(DITHER[(x&3)+(y&3)*4]/16-.47)*.95; const q=(own&&own[k]||RGB[k])[Math.max(0,Math.min(7,Math.round(v)))]; out[i*4]=q[0]; out[i*4+1]=q[1]; out[i*4+2]=q[2]; out[i*4+3]=o.alpha?o.alpha(x,y,k):255; }
    return {w,h,data:out}; }
}
KIT.Relief=Relief;
// Kept off the graphics card: reading one back from there waits for the whole city's shaders.
const SOFT={willReadFrequently:true};
KIT.canvas=(im,k=1)=>{ const c=document.createElement('canvas'); c.width=im.w; c.height=im.h; c.getContext('2d',SOFT).putImageData(new ImageData(im.data,im.w,im.h),0,0); if(k===1)return c; const b=document.createElement('canvas'); b.width=im.w*k; b.height=im.h*k; const g=b.getContext('2d',SOFT); g.imageSmoothingEnabled=false; g.drawImage(c,0,0,b.width,b.height); return b; };
const edge=(x,y,w,h)=>Math.min(x,y,w-x,h-y);
// ---- the pieces. Sizes are in painted pixels; the page shows them doubled. ----
const PIECES=KIT.pieces={
  // The great frame: dogtooth stone, a gilt bead inside, a beast at each corner. Cut at 44.
  slab(){ const W=152,r=new Relief(W,W,{seed:3,per:64,ox:44,oy:44,drop:4,wear:1.1});
    r.each((x,y)=>{ const d=edge(x,y,W,W); if(d>12)return null; const u=(x<y===(x<W-y)?y:x)-44, chip=noise(x-44,y-44,4,64,21); if(d<1)return [chip>.72?-99:1,1]; if(d<3)return [2+d*1.4-(chip>.7?2:0),1]; if(d<8.4){ const p=((u%16)+16)%16-8, t=2.9-Math.abs(p)*.62-Math.abs(d-5.6)*.85; return [5.4+Math.max(0,t)*2.3-(Math.abs(p)>7.2?2:0),1]; } if(d<9.4)return [2,1]; if(d<11.6)return [6.4-Math.abs(d-10.5)*1.6+(((u%4)+4)%4<1?-1:0),3]; return [1,1]; });
    for(const [cx,cy,sx,sy] of [[0,0,1,1],[W,0,-1,1],[0,W,1,-1],[W,W,-1,-1]]){ const X=q=>cx+sx*q,Y=q=>cy+sy*q; r.each((x,y)=>{ const a=(x-cx)*sx,b=(y-cy)*sy; if(a>38||b>38||a<0||b<0)return null; const d=Math.min(a,b); const e=26-Math.hypot(Math.max(0,a-3),Math.max(0,b-3)); const arm=d<13.4&&Math.max(a,b)<37-Math.abs(d-6.6)*.9; if(e<0&&!arm)return null; const rim=e>=0?Math.min(e,d):Math.min(d,13.4-d,(37-Math.abs(d-6.6)*.9-Math.max(a,b))*.7); return [7+Math.min(2.4,rim*.9),2]; });
      r.rivet(X(31),Y(6.6),2,3,9.4).rivet(X(6.6),Y(31),2,3,9.4); r.beast(X(13.6),Y(sy>0?15:13),.86,1,6,sy>0?1:1,10); }
    return r.shade(); },
  // A smaller frame with its own dark ground, for anything said in passing. Cut at 14.
  plate(){ const W=60,r=new Relief(W,W,{seed:8,per:32,ox:14,oy:14,drop:2,alpha:(x,y,k)=>k===11?232:255}); r.each((x,y)=>{ const d=edge(x,y,W-2,W-2); if(d<0)return null; if(d<1)return [1,2]; if(d<4)return [5.4-Math.abs(d-2.5)*1.5,2]; if(d<5)return [1.4,2]; return [1.2,11]; });
    for(const [x,y] of [[4,4],[W-6,4],[4,W-6],[W-6,W-6]]){ r.each((a,b)=>{ const q=Math.abs(a-x)+Math.abs(b-y); return q<6.6?[6+Math.min(2,(6.6-q)*.8),2]:null; }).ball(x,y,2,2,8,3); } return r.shade(); },
  // Buttons: a dressed slab, the same with the gilt caught by the light, and one pressed in. Cut at 9.
  btn(){ return slabButton(1,2,0); }, btnHot(){ return slabButton(1,3,1); }, btnOn(){ return slabButton(5,3,-.4); }, btnGo(){ return slabButton(8,3,-.9); }, btnBad(){ return slabButton(6,2,-1.6); },
  // A torn sheet. Cut at 18.
  note(){ const W=100,r=new Relief(W,W,{seed:12,per:64,ox:18,oy:18,drop:3,wear:.9,tone:(x,y)=>{ const d=edge(x,y,W-3,W-3); return -Math.max(0,5-d)*.42-(noise(x-18,y-18,16,64,44)>.7?.7:0); }}); r.each((x,y)=>{ const u=x<y===(x<W-3-y)?y:x,d=edge(x,y,W-3,W-3)-noise(u-18,x+y>W?70:10,4,64,31)*2.4-noise(u-18,x+y>W?40:20,2,64,32)*1.1; return d<0?null:[Math.min(2,d*.8),4]; }); return r.shade(); },
  // The ledger's boards: tooled leather, brass caps, and the edge of a thick block of pages. Cut at 40.
  book(){ const W=144,r=new Relief(W,W,{seed:17,per:64,ox:40,oy:40,drop:4}); r.each((x,y)=>{ const d=edge(x,y,W,W); if(d<10){ if(d<1)return [1,5]; const t=Math.abs(d-6.2)<.8; return t?[4.6,3]:[4+Math.min(2,d*.7)-(d>8.5?2:0),5]; } const R=Math.min(W-x,W-y)-10,L=Math.min(x,y)-10; if(R<7&&R>=0)return [2.4-(Math.floor(R)%2)*1.3-R*.05,4]; if(L<1.5)return [.4,4]; return null; });
    for(const [cx,cy,sx,sy] of [[0,0,1,1],[W,0,-1,1],[0,W,1,-1],[W,W,-1,-1]]){ r.each((x,y)=>{ const a=(x-cx)*sx,b=(y-cy)*sy; if(a<0||b<0||a+b>34)return null; const scallop=34-a-b-Math.abs(Math.sin((a-b)*.28))*3; return scallop<0?null:[8+Math.min(2,Math.min(scallop,a,b)*.7),3]; }).gem(cx+sx*9,cy+sy*9,3.4,7,10).rivet(cx+sx*23,cy+sy*5,1.5,3,10).rivet(cx+sx*5,cy+sy*23,1.5,3,10); } return r.shade(); },
  // Tiles
  slate(){ const W=128,r=new Relief(W,W,{seed:23,per:W,wear:.62,tone:()=>-2.1}); r.each((x,y)=>{ const row=Math.floor(y/32),off=row%2*32,u=((x+off)%64+64)%64,v=y%32, d=Math.min(u,64-u,v,32-v)+noise(x,y,5,W,7)*1.5; return [d<1.7?1:2.4,1]; }); return r.shade(); },
  page(){ const W=192,r=new Relief(W,W,{seed:29,per:W,wear:.55,tone:(x,y)=>{ const s=noise(x,y,48,W,50),t=noise(x,y,24,W,51); return (s-.5)*1.5+(t>.72?-.8:0)-.15+(hash(x|0,y|0,61)>.996?-2.2:0); }}); r.each((x,y)=>[1+noise(x,y,6,W,3)*.5,4]); return r.shade(); },
  hide(){ const W=96,r=new Relief(W,W,{seed:37,per:W,tone:()=>-1.1}); r.each((x,y)=>[1+noise(x,y,4,W,33)*1.6,5]); return r.shade(); },
  // Small things
  seal(){ const r=new Relief(26,26,{seed:41,drop:2,wear:.7}); r.each((x,y)=>{ const a=Math.atan2(y-12,x-12),q=11-Math.hypot(x-12,y-12)+Math.sin(a*5+1)*.9+Math.sin(a*3)*.6; return q<0?null:[1+Math.min(3,q*1.1),6]; }).each((x,y)=>{ const d=Math.hypot(x-12,y-12); return d<7.6?[d<6.6?2.4:1.2,6]:null; }); r.cut(()=>false); for(const s of [-1,1])r.limb(12-3.4,12-3.4*s,12+3.4,12+3.4*s,1.7,1.7,5.4,6,2); return r.shade(); },
  crest(){ const r=new Relief(112,38,{seed:43,drop:3}); for(const s of [-1,1]){ for(const [x,y,t] of [[52,8,4.4],[43,15,3.6],[33,20,3],[22,22,2.2]])r.limb(56+s*4,17,56+s*x,y,3.4,.6,5,2,1).limb(56+s*6,19,56+s*x*.92,y+5,3,.5,3,1,1); r.ball(56+s*14,17,3,3,8,3); } r.beast(56,18,1.05,1,7,1,9); return r.shade(); },
  bar(){ const r=new Relief(64,9,{seed:47,per:64}); r.each((x,y)=>[y<1||y>8?1:y<2.4||y>6.6?4:y>3&&y<6?3+Math.max(0,3-Math.abs(((x%16)-8))*.8)*.9:1.5,y>3&&y<6&&Math.abs(x%16-8)<3?3:1]); return r.shade(); },
  // The rail along the foot of the view, and the piers at its ends.
  rail(){ const r=new Relief(64,14,{seed:53,per:64,tone:(x,y)=>-y*.05}); r.each((x,y)=>{ const w=noise(x,0,4,64,3)*.8; if(y<w)return null; if(y<2)return [3,1]; if(y<4.6)return [6.5-Math.abs(y-3.2)*1.5,3]; if(y<5.6)return [2,1]; const p=((x%16)+16)%16-8; return [5+Math.max(0,3.4-Math.abs(p)*.7-Math.abs(y-10)*.8)*1.2-(Math.abs(p)>7.3?1.6:0),1]; }); return r.shade(); },
  pierL(){ return pier(196,false); }, pierR(){ return pier(160,true); },
  niche(){ const W=66,H=76,r=new Relief(W,H,{seed:59,drop:2}); const arch=(x,y,g)=>{ const cx=(W-2)/2,hw=23.5-g,top=33,yb=H-9-g; if(y>yb||Math.abs(x-cx)>hw)return false; if(y>=top)return true; const R=hw*1.15; return Math.hypot(x-(cx-hw+R),y-top)<R&&Math.hypot(x-(cx+hw-R),y-top)<R; };
    r.each((x,y)=>{ const d=edge(x,y,W-2,H-2); if(d<0)return null; if(arch(x,y,0))return null; const near=arch(x,y,-2.4),near2=arch(x,y,-4); if(near)return [7+(arch(x,y,-1.2)?-1:.8),3]; if(near2)return [3,1]; if(d<1)return [1.5,1]; if(d<3)return [3+d*1.2,1]; return [6-(noise(x,y,5,W,3)>.72?1.4:0),1]; });
    r.gem(8,9,2.6,7,8).gem(W-10,9,2.6,7,8).beast((W-2)/2,H-9,.6,1,6,1,10); return r.shade(); },
  vial(){ const W=18,H=58,r=new Relief(W,H,{seed:61}); const glass=(x,y,g)=>Math.abs(x-9)<5.2-g&&y>12+g&&y<50-g; r.each((x,y)=>{ if(glass(x,y,0))return null; if(glass(x,y,-1.6))return [4+Math.max(0,1.6-Math.abs(Math.abs(x-9)-6))*1.4,2]; return null; }); r.limb(9,2,9,7,2.2,3.4,6,3).each((x,y)=>Math.abs(x-9)<8.4-(y<9?(9-y)*.8:0)&&y>=7&&y<13?[6+2-Math.abs(y-10)*.7,2]:Math.abs(x-9)<8.4-(y>54?(y-54):0)&&y>=49&&y<57?[6+2-Math.abs(y-52)*.6,2]:null).rivet(3.4,10,1.2,3,9).rivet(14.6,10,1.2,3,9).ball(9,53,2.6,2.2,9,3); return r.shade(); },
  dial(){ const W=66,r=new Relief(W,W,{seed:67,drop:2}); const c=32; r.each((x,y)=>{ const d=Math.hypot(x-c,y-c); if(d>31)return null; if(d>28.6)return [3+(31-d)*1.3,2]; if(d>26.4)return [7-Math.abs(d-27.5)*1.6,3]; if(d>25.6)return [2,2]; return null; }); for(let i=0;i<4;i++){ const a=i*Math.PI/2+Math.PI/4; r.rivet(c+Math.cos(a)*28.6,c+Math.sin(a)*28.6,2.4,3,8); } r.beast(c,6.5,.52,1,6,1,10); return r.shade(); },
  purse(){ const r=new Relief(24,24,{seed:71,drop:2}); r.ball(11,14.5,9,7.6,2,5,5).limb(6,6,16,6,1.8,1.8,6,3).limb(7.5,2.4,11,6,1.6,2.2,4,5).limb(14.5,2.4,11,6,1.6,2.2,4,5).ball(16,19,3.2,2.6,8,3).ball(19,16,3,2.4,6,3).ball(6,20,2.8,2.2,7,3); return r.shade(); },
  band(){ const W=186,H=26,r=new Relief(W,H,{seed:73,drop:2}); r.each((x,y)=>{ const d=edge(x,y,W-2,H-2); if(d<0)return null; const hole=x>14&&x<W-16&&y>5&&y<H-7; if(hole)return null; const rim=x>12.4&&x<W-14.4&&y>3.4&&y<H-5.4; if(rim)return [6,3]; if(Math.min(x,W-2-x)+Math.min(y,H-2-y)<4)return null; return [3+Math.min(3,d*1.2),2]; }); r.gem(7,H/2-1,3,6,8).gem(W-9,H/2-1,3,6,8); r.limb((W-2)/2,0,(W-2)/2,6.5,2.2,.4,9,3); return r.shade(); } };
// Blood run in from the edges of the sight, and the dark that comes in with fear.
PIECES.gore=()=>edges(6,(x,y,W,H)=>{ const n=noise(x,y,18,W,81)*.6+noise(x,y,6,W,82)*.4, d=Math.min(x,W-x)*.8+n*0, t=Math.min(d,(H-y)*.9,y*1.25-(noise(x,7,5,W,83)**3)*34); return (5+n*17-t)/12; });
PIECES.dread=()=>edges(7,(x,y,W,H)=>{ const cx=x-W/2,cy=(y-H/2)*1.7,a=Math.atan2(cy,cx),r=Math.hypot(cx,cy), claw=noise(a*20+90,r*.06,2.2,200,84)*30+noise(a*60+300,3,2,400,85)*12; return (r-96+claw)/34-.5; });
function edges(k,f){ const W=200,H=112,D=new Uint8ClampedArray(W*H*4),C=RGB[k===6?6:11]; for(let y=0;y<H;y++)for(let x=0;x<W;x++){ const v=f(x+.5,y+.5,W,H),i=(y*W+x)*4; if(v<=0)continue; const q=Math.min(1,v)+(DITHER[(x&3)+(y&3)*4]/16-.5)*.5, c=C[k===6?(v>.12&&v<.3?3:v>.6?1:2):v>.5?0:2]; D[i]=c[0]; D[i+1]=c[1]; D[i+2]=c[2]; D[i+3]=q>.75?235:q>.42?180:q>.15?110:0; } return {w:W,h:H,data:D}; }
function slabButton(face,rim,up){ const W=48,H=36,r=new Relief(W,H,{seed:face*7+2,per:30,ox:9,oy:9,wear:.75,tone:(x,y,k)=>k===face?up-(y/H)*.9-(k===1?.5:0):0}); r.each((x,y)=>{ const d=edge(x,y,W,H); if(d<1)return [Math.min(x,W-x)+Math.min(y,H-y)<2.2?-99:1,2]; if(d<3)return [4.4-Math.abs(d-2)*1.4,rim]; if(d<4)return [1.6,face]; return [Math.min(3.4,1.8+(d-4)*.8),face]; }); return r.shade(); }
function pier(W,right){ const H=33,r=new Relief(W,H,{seed:79,per:64,drop:0,tone:(x,y)=>-Math.max(0,y-22)*.06}); r.each((x0,y)=>{ const x=right?W-x0:x0, top=x>W-30?2+Math.max(0,(x-(W-30)))*.62:2, t=y-top-noise(x,0,4,64,3)*.7; if(t<0)return null; if(t<1.6)return [3+t,1]; if(t<4)return [7-Math.abs(t-2.8)*1.5,3]; if(t<5)return [2,1]; const seam=((x%49)<1.2)?-1.6:0; return [5+seam-(noise(x,y,5,64,9)>.74?1.2:0),1]; }); const e=q=>right?W-q:q; r.beast(e(W-19),21,.66,1,7,1,9); return r.shade(); }
// Everything is handed to the stylesheet as --k-name. The first ones are wanted
// at once; the rest are carved a piece at a time once the city is up.
KIT.make=name=>{ if(!KIT.done[name]){ const url=KIT.canvas(PIECES[name](),2).toDataURL(); KIT.done[name]=1; document.documentElement.style.setProperty('--k-'+name,'url('+url+')'); } };
KIT.done={};
if(typeof document!=='undefined'){ const t=performance.now(); for(const n of ['btn','btnHot','plate','rail','pierL','pierR','band','dial'])KIT.make(n); LOOK.report.kit={first:Math.round(performance.now()-t)};
  const rest=Object.keys(PIECES).filter(n=>!KIT.done[n]); const next=()=>{ const n=rest.shift(); if(!n)return; const a=performance.now(); KIT.make(n); LOOK.report.kit[n]=Math.round(performance.now()-a); setTimeout(next,30); }; setTimeout(next,60);
  KIT.all=()=>{ while(rest.length)KIT.make(rest.shift()); }; }
