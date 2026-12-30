// The wilds, first part: the paint and the clay. One painted sheet holds every
// bark, leaf, cap and stone past the wall, so the whole forest is one material
// and one draw; and a small bench (shape) that models with it.
const W=LOOK.wilds={on:true}, SW=1024, SH=512;
let q=90731; const rnd=()=>(q=(q*16807)%2147483647)/2147483647, rr=(a,b)=>a+(b-a)*rnd();
const PAD=5;
const R=W.regions={ bark:[0,0,128,512], dead:[128,0,96,512], clump:[224,0,224,224], leaf:[224,224,160,160], rock:[224,384,128,128], gill:[352,384,128,128], capA:[480,384,128,128], capB:[608,384,128,128],
  stem:[384,224,96,160], bough:[448,0,256,224], fern:[704,0,96,224], grass:[800,0,128,128], vine:[928,0,96,224], ivy:[800,128,128,96], thorn:[480,224,160,160], reed:[640,224,64,160], crystal:[704,224,96,160],
  rune:[800,224,96,160], sprout:[896,224,128,96], web:[896,320,128,64], slab:[736,384,144,128], moss:[880,384,144,128] };
const css=(c,a=1)=>`rgba(${c[0]|0},${c[1]|0},${c[2]|0},${a})`, mix=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t];
const cvs=document.createElement('canvas'); cvs.width=SW; cvs.height=SH; const g=cvs.getContext('2d',{willReadFrequently:true});
const inside=(name,fn)=>{ const [x,y,w,h]=R[name]; g.save(); g.beginPath(); g.rect(x,y,w,h); g.clip(); g.translate(x,y); fn(w,h); g.restore(); };
const fill=(c,w,h)=>{ g.fillStyle=css(c); g.fillRect(0,0,w,h); };
// one dab of the brush: a leaf, a scale of bark, a tuft of moss
const dab=(x,y,l,w,a,c,al=1)=>{ g.save(); g.translate(x,y); g.rotate(a); g.fillStyle=css(c,al); g.beginPath(); g.moveTo(-l/2,0); g.quadraticCurveTo(0,-w,l/2,0); g.quadraticCurveTo(0,w,-l/2,0); g.fill(); g.restore(); };
const blot=(x,y,r,c,al)=>{ const k=g.createRadialGradient(x,y,0,x,y,r); k.addColorStop(0,css(c,al)); k.addColorStop(1,css(c,0)); g.fillStyle=k; g.fillRect(x-r,y-r,2*r,2*r); };
// the same stroke again a sheet's height above and below, so a trunk's paint meets itself
const wrapY=(h,y,r,fn)=>{ fn(y); if(y-r<0)fn(y+h); if(y+r>h)fn(y-h); };

const trunk=(name,base,dark,lit,o)=>inside(name,(w,h)=>{ fill(base,w,h);
  for(let i=0;i<26;i++){ const x=rnd()*w,y=rnd()*h,r=rr(18,46),c=rnd()<.5?dark:lit; wrapY(h,y,r,v=>blot(x,v,r,c,.35)); }
  // long plates of bark, each with a dark seam and a lit left edge
  const n=o.plates; for(let i=0;i<n;i++){ let x=(i+rr(-.2,.2))*w/n; const lean=rr(-.12,.12); for(let y=-10;y<h+10;){ const l=rr(o.long*.6,o.long*1.4), wob=rr(-3,3), pw=w/n*rr(.55,.85);
      g.fillStyle=css(dark,.9); g.beginPath(); g.moveTo(x-1.5,y); g.quadraticCurveTo(x+wob-3,y+l/2,x+lean*l,y+l+2); g.lineTo(x+lean*l+2.6,y+l); g.quadraticCurveTo(x+wob+2.4,y+l/2,x+2,y-2); g.fill();
      g.strokeStyle=css(lit,rr(.35,.8)); g.lineWidth=rr(1,2.4); g.beginPath(); g.moveTo(x+4,y+3); g.quadraticCurveTo(x+wob+4.6,y+l/2,x+lean*l+4,y+l-3); g.stroke();
      g.strokeStyle=css(dark,.5); g.lineWidth=1.4; g.beginPath(); g.moveTo(x+pw*.6,y+rr(0,l*.4)); g.lineTo(x+pw*.6+rr(-3,3),y+l*rr(.5,.9)); g.stroke(); y+=l*rr(.8,1); } }
  for(let i=0;i<o.cracks;i++){ const x=rnd()*w,y=rnd()*h; wrapY(h,y,8,v=>dab(x,v,rr(8,22),rr(1,2.6),rr(-.3,.3),dark,.8)); }
  for(let i=0;i<o.moss;i++){ const x=rnd()*w,y=rnd()*h,r=rr(7,20); wrapY(h,y,r,v=>{ blot(x,v,r,[52,74,38],.55); }); for(let k=0;k<9;k++){ const a=rnd()*6.28,d=rnd()*r*.8,m=mix([44,66,34],[112,132,66],rnd()); wrapY(h,y,r+4,v=>dab(x+Math.cos(a)*d,v+Math.sin(a)*d,rr(3,6),rr(1.4,2.6),a,m,.85)); } }
  for(let i=0;i<o.lichen;i++){ const x=rnd()*w,y=rnd()*h,r=rr(2,7); wrapY(h,y,r,v=>{ g.fillStyle=css([150,160,138],.42); g.beginPath(); g.ellipse(x,v,r,r*.7,0,0,7); g.fill(); g.fillStyle=css([192,198,170],.4); g.beginPath(); g.ellipse(x-1,v-1,r*.5,r*.35,0,0,7); g.fill(); }); }
});
trunk('bark',[74,62,54],[24,18,20],[136,118,98],{plates:7,long:70,cracks:80,moss:22,lichen:26});
trunk('dead',[128,122,116],[52,46,50],[196,190,174],{plates:5,long:110,cracks:70,moss:4,lichen:14});

// Leaves in three tones, dark ones first and the lit ones up and to the left.
const leaves=(w,h,n,shape)=>{ const tone=[[24,38,30],[46,68,42],[82,106,58],[134,150,84]];
  for(let t=0;t<4;t++)for(let i=0;i<n*[1,1,.7,.32][t];i++){ const p=shape(t); if(!p)continue; const c=mix(tone[t],tone[Math.min(3,t+1)],rnd()*.6); dab(p[0]-t*1.6,p[1]-t*2.2,rr(9,17),rr(3.4,6),rr(0,6.28),c); } };
inside('clump',(w,h)=>{ const lobes=[]; for(let i=0;i<11;i++){ const a=i*2.4,d=Math.sqrt(i/11)*w*.31; lobes.push([w/2+Math.cos(a)*d,h/2+Math.sin(a)*d*.86,rr(.14,.2)*w]); }
  leaves(w,h,430,t=>{ const l=lobes[(rnd()*lobes.length)|0],a=rnd()*6.28,d=Math.sqrt(rnd())*l[2]*(t<2?1:.82); const x=l[0]+Math.cos(a)*d,y=l[1]+Math.sin(a)*d; return x<10||y<10||x>w-10||y>h-10?null:[x,y+(t<1?4:0)]; }); });
inside('leaf',(w,h)=>{ fill([30,46,34],w,h); leaves(w,h,330,()=>[rr(-6,w+6),rr(-6,h+10)]); });
inside('moss',(w,h)=>{ fill([48,60,36],w,h); for(let i=0;i<30;i++)blot(rnd()*w,rnd()*h,rr(12,34),rnd()<.5?[26,36,26]:[92,108,56],.5); for(let i=0;i<620;i++)dab(rnd()*w,rnd()*h,rr(3,7),rr(1.2,2.6),rr(-2,-1),mix([38,54,30],[136,148,76],rnd()*rnd()),.9); });
inside('rock',(w,h)=>{ fill([104,104,110],w,h); for(let i=0;i<34;i++)blot(rnd()*w,rnd()*h,rr(8,30),rnd()<.5?[52,50,62]:[168,166,160],.5);
  for(let i=0;i<46;i++){ const x=rnd()*w,y=rnd()*h,a=rr(-.5,.5),l=rr(12,38); dab(x,y,l,rr(1.6,4),a,[44,42,54],.75); dab(x-1,y-3,l*.8,rr(1,2.4),a,[190,188,178],.6); }
  for(let i=0;i<14;i++){ const x=rnd()*w,y=rnd()*h; for(let k=0;k<9;k++)dab(x+rr(-9,9),y+rr(-6,6),rr(3,7),2,rr(0,3),mix([60,78,46],[120,134,72],rnd()),.75); }
  for(let i=0;i<20;i++){ g.fillStyle=css([176,180,150],.5); g.beginPath(); g.ellipse(rnd()*w,rnd()*h,rr(1.5,5),rr(1.5,4),0,0,7); g.fill(); } });
inside('slab',(w,h)=>{ fill([112,110,112],w,h); for(let i=0;i<30;i++)blot(rnd()*w,rnd()*h,rr(10,34),rnd()<.55?[66,62,72]:[160,156,146],.45);
  for(let i=0;i<26;i++){ const x=rnd()*w; g.fillStyle=css([48,46,56],rr(.12,.3)); g.fillRect(x,rr(-20,h*.6),rr(2,7),rr(30,h)); }
  for(let i=0;i<30;i++)dab(rnd()*w,rnd()*h,rr(5,16),rr(1,2.4),rr(-1.6,1.6),[52,50,60],.7); for(let i=0;i<16;i++){ const x=rnd()*w,y=h-rnd()*rnd()*h; for(let k=0;k<10;k++)dab(x+rr(-9,9),y+rr(-6,6),rr(3,7),2,rr(0,3),mix([54,72,42],[118,132,70],rnd()),.8); } });

// Round paint: a cap seen from above, its gills from below.
const disc=(name,fn)=>inside(name,(w,h)=>{ g.translate(w/2,h/2); fn(w/2); });
disc('gill',r=>{ g.fillStyle=css([150,132,108]); g.fillRect(-r,-r,2*r,2*r); for(let i=0;i<84;i++){ const a=i/84*6.283, k=i%3===0; g.strokeStyle=css(k?[74,54,50]:i%3===1?[232,216,180]:[178,156,124],1); g.lineWidth=k?2.4:3; g.beginPath(); g.moveTo(Math.cos(a)*r*(k?.16:.3),Math.sin(a)*r*(k?.16:.3)); g.lineTo(Math.cos(a+.03)*r*1.42,Math.sin(a+.03)*r*1.42); g.stroke(); } blot(0,0,r*.5,[60,40,40],.8); });
const cap=(name,base,dark,lit,spots)=>disc(name,r=>{ const k=g.createRadialGradient(-r*.15,-r*.15,0,0,0,r*1.3); k.addColorStop(0,css(lit)); k.addColorStop(.45,css(base)); k.addColorStop(1,css(dark)); g.fillStyle=k; g.fillRect(-r,-r,2*r,2*r);
  for(let i=0;i<70;i++){ const a=rnd()*6.28,d=rr(.15,1.25)*r; dab(Math.cos(a)*d,Math.sin(a)*d,rr(10,30),rr(1,3),a,rnd()<.5?dark:lit,.35); }
  if(spots)for(let i=0;i<34;i++){ const a=i*2.4,d=Math.sqrt((i+.6)/34)*r*1.08,s=rr(4,8.5)*(1.1-d/r*.45),x=Math.cos(a)*d,y=Math.sin(a)*d; g.fillStyle=css([44,24,26],.65); g.beginPath(); g.ellipse(x+1.4,y+1.8,s,s*.8,a,0,7); g.fill(); g.fillStyle=css([196,184,152]); g.beginPath(); g.ellipse(x,y,s*.94,s*.74,a,0,7); g.fill(); g.fillStyle=css([240,232,204]); g.beginPath(); g.ellipse(x-1,y-1.4,s*.55,s*.4,a,0,7); g.fill(); }
  else for(let i=0;i<5;i++){ g.strokeStyle=css(i%2?lit:dark,.5); g.lineWidth=rr(2,5); g.beginPath(); for(let a=0;a<=6.4;a+=.2){ const d=r*(.28+i*.2)+Math.sin(a*5+i)*3; g.lineTo(Math.cos(a)*d,Math.sin(a)*d); } g.stroke(); } });
cap('capA',[128,46,38],[62,20,28],[186,84,52],true);
cap('capB',[118,108,122],[56,46,72],[186,176,170],false);
inside('stem',(w,h)=>{ fill([168,154,130],w,h); for(let i=0;i<90;i++){ const x=rnd()*w,y=rnd()*h; dab(x,y,rr(18,60),rr(1,3),1.57+rr(-.08,.08),rnd()<.5?[104,88,78]:[220,210,182],.6); } for(let i=0;i<14;i++)blot(rnd()*w,rnd()*h,rr(8,20),[92,74,72],.4); });

// A bough hangs from the top middle of its patch: needles off a spine and off
// its side sprays, a ragged lower edge, frost on the tips.
inside('bough',(w,h)=>{ const spray=(x,y,a,l,t)=>{ const n=l/2.6; for(let i=0;i<n;i++){ const f=i/n,px=x+Math.cos(a)*l*f,py=y+Math.sin(a)*l*f; for(const s of[-1,1]){ const c=[[22,38,36],[42,66,54],[78,104,76],[146,164,120]][t], nl=(1-f*.55)*rr(11,19)*[1.15,1,.85,.6][t]; g.strokeStyle=css(mix(c,[60,88,66],rnd()*.3)); g.lineWidth=t<2?2.6:1.7; g.beginPath(); g.moveTo(px,py); g.lineTo(px+Math.cos(a+s*.62)*nl,py+Math.sin(a+s*.62)*nl); g.stroke(); } } };
  for(let t=0;t<4;t++)for(let i=0;i<9;i++){ const a=1.57+(i-4)*.27+rr(-.05,.05), l=h*rr(.72,.88)*(1-Math.abs(i-4)*.03); const x0=w/2+(i-4)*5; if(t<3||i%2===0)spray(x0,2+t,a,t===3?l*.98:l,t); if(t<3)for(const f of[.45,.7])spray(x0+Math.cos(a)*l*f,Math.sin(a)*l*f,a+(i%2?.5:-.5),l*.28,t); } });
inside('fern',(w,h)=>{ for(let t=0;t<3;t++)for(let i=0;i<30;i++){ const f=i/30,y=h-6-f*(h-14),x=w/2+Math.sin(f*2.2)*5, l=(w*.47)*Math.sin(Math.PI*Math.min(1,f*.86+.14))*(1-f*.25), c=[[26,44,30],[56,84,44],[112,136,70]][t]; for(const s of[-1,1])dab(x+s*l*.5-t,y-l*.2-t*1.4,l*[1,.95,.7][t],[4.6,3.4,1.5][t],s*-.42,mix(c,[70,96,48],rnd()*.3)); } g.strokeStyle=css([92,84,50]); g.lineWidth=2.2; g.beginPath(); g.moveTo(w/2,h); g.quadraticCurveTo(w/2+8,h/2,w/2+4,10); g.stroke(); });
inside('grass',(w,h)=>{ for(let i=0;i<64;i++){ const x=rr(.24,.76)*w,l=h*rr(.4,.96),b=(x/w-.5)*w*.9+rr(-12,12),t=i/64, c=mix([28,40,28],t>.7?[150,150,84]:[86,102,54],t); g.strokeStyle=css(c); g.lineWidth=rr(1.8,4); g.beginPath(); g.moveTo(x,h); g.quadraticCurveTo(x+b*.2,h-l*.6,x+b,h-l); g.stroke(); } });
inside('reed',(w,h)=>{ for(let i=0;i<22;i++){ const x=rr(.25,.75)*w,l=h*rr(.5,.97),b=rr(-14,14),c=mix([34,46,32],[132,130,76],i/22); g.strokeStyle=css(c); g.lineWidth=rr(1.6,3.4); g.beginPath(); g.moveTo(x,h); g.quadraticCurveTo(x+b*.2,h-l*.6,x+b,h-l); g.stroke(); if(i%5===0){ g.strokeStyle=css([84,54,38]); g.lineWidth=5.5; g.lineCap='round'; g.beginPath(); g.moveTo(x+b*.82,h-l*.86); g.lineTo(x+b*.96,h-l*.97); g.stroke(); g.lineCap='butt'; } } });
inside('vine',(w,h)=>{ for(let i=0;i<34;i++){ const x=rr(.06,.94)*w,l=h*rr(.35,.97)*(1-Math.abs(x/w-.5)*.6),c=mix([34,48,38],[122,136,92],i/34); g.strokeStyle=css(c); g.lineWidth=rr(1.4,3.4); g.beginPath(); g.moveTo(x,0); g.bezierCurveTo(x+rr(-5,5),l*.3,x+rr(-7,7),l*.6,x+rr(-4,4),l); g.stroke(); for(let k=0;k<7;k++)dab(x+rr(-4,4),rnd()*l,rr(4,9),2.2,1.57+rr(-.6,.6),c,.9); } });
inside('ivy',(w,h)=>{ for(let t=0;t<3;t++)for(let i=0;i<60;i++){ const a=rnd()*6.28,d=Math.sqrt(rnd()),x=w/2+Math.cos(a)*d*w*.43,y=h/2+Math.sin(a)*d*h*.42; dab(x-t,y-t*1.4,rr(8,14)*[1.1,.9,.6][t],rr(3,5),rr(0,6.28),[[26,40,28],[58,78,42],[126,136,74]][t]); } });
inside('thorn',(w,h)=>{ for(let t=0;t<2;t++)for(let i=0;i<20;i++){ let x=rr(.1,.9)*w,y=h,a=-1.57+rr(-.5,.5); g.strokeStyle=css(t?[104,74,62]:[40,28,34]); g.lineWidth=t?2:4.4; g.beginPath(); g.moveTo(x,y); for(let k=0;k<13;k++){ a+=rr(-.42,.42)+(y<h*.3?.22*Math.sign(Math.cos(a)):0); x+=Math.cos(a)*11; y+=Math.sin(a)*11; if(x<5||x>w-5||y<5)break; g.lineTo(x,y); if(k%2){ const s=rnd()<.5?1:-1; g.lineTo(x+Math.cos(a+s*1.3)*6,y+Math.sin(a+s*1.3)*6); g.lineTo(x,y); } } g.stroke(); }
  for(let i=0;i<70;i++)dab(rr(.1,.9)*w,rr(.12,.98)*h,rr(6,11),rr(2.4,4),rr(0,6.28),mix([44,56,38],[108,112,62],rnd())); for(let i=0;i<15;i++){ const x=rr(.12,.88)*w,y=rr(.2,.9)*h; g.fillStyle=css([134,30,38]); g.beginPath(); g.arc(x,y,3.1,0,7); g.fill(); g.fillStyle=css([236,150,140]); g.fillRect(x-1.5,y-1.8,1.5,1.5); } });
inside('crystal',(w,h)=>{ const k=g.createLinearGradient(0,h,0,0); k.addColorStop(0,'#5a5a72'); k.addColorStop(.4,'#b4bcd0'); k.addColorStop(1,'#ffffff'); g.fillStyle=k; g.fillRect(0,0,w,h); for(let i=0;i<22;i++){ const x=rnd()*w; g.fillStyle=css(rnd()<.5?[70,72,104]:[255,255,255],rr(.1,.4)); g.beginPath(); g.moveTo(x,rr(0,h)); g.lineTo(x+rr(3,16),rr(0,h)); g.lineTo(x+rr(-8,8),rr(0,h)); g.fill(); } g.fillStyle='rgba(255,255,255,.8)'; g.fillRect(3,0,3,h); });
// marks cut in the standing stones: no alphabet anybody knows
inside('rune',(w,h)=>{ g.lineCap='round'; for(let n=0;n<4;n++){ const cy=(n+.5)*h/4, pts=[]; for(let i=0;i<4;i++)pts.push([w/2+rr(-.2,.2)*w,cy+(i-1.5)*8]); for(const [lw,c] of[[7,[90,90,120]],[3.6,[255,255,255]]]){ g.strokeStyle=css(c); g.lineWidth=lw; g.beginPath(); pts.forEach(p=>g.lineTo(...p)); g.stroke(); g.beginPath(); if(n%2){ g.arc(w/2,cy,11,.6,4.4); } else { g.moveTo(pts[1][0]-11,pts[1][1]+5); g.lineTo(pts[2][0]+11,pts[2][1]-7); } g.stroke(); } } g.lineCap='butt'; });
inside('sprout',(w,h)=>{ for(let i=0;i<9;i++){ const x=(i+.7)*w/9.6,l=h*rr(.35,.8),r=rr(7,12); g.strokeStyle=css([186,172,144]); g.lineWidth=4; g.beginPath(); g.moveTo(x+rr(-4,4),h); g.quadraticCurveTo(x+rr(-5,5),h-l/2,x,h-l); g.stroke(); g.fillStyle=css([92,74,96]); g.beginPath(); g.ellipse(x,h-l+1,r,r*.8,0,Math.PI,0); g.fill(); g.fillStyle=css([176,150,170]); g.beginPath(); g.ellipse(x-1.5,h-l-1,r*.7,r*.45,0,Math.PI,0); g.fill(); g.fillStyle=css([240,226,196]); g.fillRect(x-r,h-l,2*r,2.4); } });

// The bare parts of a cut-out keep a leaf's colour under their clear alpha, or
// every edge would mip to black.
const img=g.getImageData(0,0,SW,SH).data, under={clump:[38,56,38],bough:[36,58,48],fern:[50,74,42],grass:[66,78,46],reed:[78,80,52],vine:[66,80,58],ivy:[50,68,40],thorn:[52,46,40],rune:[200,200,230],sprout:[150,130,130],web:[0,0,0]};
for(const k in under){ const [x,y,w,h]=R[k], c=under[k]; for(let j=y;j<y+h;j++)for(let i=x;i<x+w;i++){ const o=(j*SW+i)*4, a=img[o+3]; if(a<250){ const t=a/255; img[o]=c[0]+(img[o]-c[0])*t; img[o+1]=c[1]+(img[o+1]-c[1])*t; img[o+2]=c[2]+(img[o+2]-c[2])*t; } } }
const sheet=new THREE.DataTexture(new Uint8Array(img.buffer),SW,SH,THREE.RGBAFormat); sheet.colorSpace=THREE.SRGBColorSpace; sheet.wrapT=THREE.RepeatWrapping; sheet.magFilter=THREE.LinearFilter; sheet.minFilter=THREE.LinearMipmapLinearFilter; sheet.generateMipmaps=true; sheet.anisotropy=4; sheet.needsUpdate=true;
W.sheet=sheet; W.sheetCanvas=()=>{ const c=document.createElement('canvas'); c.width=SW; c.height=SH; c.getContext('2d').putImageData(new ImageData(new Uint8ClampedArray(img),SW,SH),0,0); return c; };

// What everything out there is drawn with. aux.x is how far the wind moves a
// point, aux.y how much it glows. The foot of whatever is far off goes into
// the mist, which takes its colour from the sky.
const U=W.uniforms={ uT:{value:0}, uWind:{value:1}, uMist:{value:new THREE.Color(0x24305e)}, uLift:{value:new THREE.Color(0x141c38)}, uMistK:{value:1}, uGlow:{value:1} };
W.paint=function(o={}){
  const m=new THREE.MeshLambertMaterial({map:sheet,vertexColors:true,alphaTest:.42,side:THREE.DoubleSide,...o.material});
  m.onBeforeCompile=s=>{ Object.assign(s.uniforms,U);
    s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nattribute vec2 aux; uniform float uT,uWind; varying float vGlow,vFoot;')
      .replace('#include <begin_vertex>',`#include <begin_vertex>
      vGlow=aux.y; vFoot=position.y;
      { vec3 at=vec3(0.);
      #ifdef USE_BATCHING
        at=batchingMatrix[3].xyz; vFoot=position.y*length(batchingMatrix[1].xyz);
      #elif defined(USE_INSTANCING)
        at=instanceMatrix[3].xyz; vFoot=position.y*length(instanceMatrix[1].xyz);
      #endif
        float ph=at.x*.05+at.z*.07; float gust=(sin(uT*.6+ph)+.6*sin(uT*1.37+ph*2.3+position.y*.3))*uWind;
        transformed.x+=aux.x*gust*.34; transformed.z+=aux.x*gust*.2; transformed.y+=aux.x*.12*sin(uT*2.1+position.x*1.7+position.z*1.3+ph)*uWind; }`);
    s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nuniform vec3 uMist,uLift; uniform float uMistK,uGlow; varying float vGlow,vFoot;')
      .replace('#include <normal_fragment_begin>','vec3 normal=normalize(vNormal); vec3 nonPerturbedNormal=normal;')
      .replace('#include <emissivemap_fragment>','totalEmissiveRadiance+=diffuseColor.rgb*(uLift+vGlow*uGlow);')
      .replace('#include <fog_fragment>',`{ float mk=smoothstep(14.,95.,vFogDepth)*exp(-max(0.,vFoot)*.22)*.8*uMistK*(1.-min(1.,vGlow)*.6); gl_FragColor.rgb=mix(gl_FragColor.rgb,uMist,mk); }\n#include <fog_fragment>`); };
  m.customProgramCacheKey=()=>'wilds-paint'; return m; };

// The bench. Rings along a line make a trunk, a lumpy ball a mass of leaves, a
// card a spray of them; every piece carries its own shade and its own sway.
const V3=(a,b,k)=>[a[0]+b[0]*k,a[1]+b[1]*k,a[2]+b[2]*k], sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]], cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]], unit=v=>{ const l=Math.hypot(...v)||1; return [v[0]/l,v[1]/l,v[2]/l]; };
W.vec={add:V3,sub,cross,unit};
W.shape=function(){
  const P=[],N=[],T=[],C=[],A=[],I=[];
  const uvOf=(reg,u,v)=>{ const [x,y,w,h]=R[reg], tall=reg==='bark'||reg==='dead', p=tall?2:PAD; return [(x+p+(w-2*p)*u)/SW, tall?v:(y+p+(h-2*p)*v)/SH]; };
  const put=(p,n,reg,u,v,c,sway=0,glow=0)=>{ P.push(p[0],p[1],p[2]); N.push(n[0],n[1],n[2]); const t=uvOf(reg,u,v); T.push(t[0],t[1]); C.push(c[0],c[1],c[2]); A.push(sway,glow); return P.length/3-1; };
  const tri=(a,b,c)=>I.push(a,b,c), quad=(a,b,c,d)=>I.push(a,b,c,a,c,d);
  const S={put,tri,quad,count:()=>I.length/3,
    // line: [x,y,z,r] from the foot; o.lobe(angle,k) swells it; o.reg its paint; o.shade(k) its light
    tube(line,seg,o={}){ const reg=o.reg||'bark', tall=reg==='bark'||reg==='dead', rows=[]; let run=o.v0||0;
      line.forEach((p,j)=>{ const a=line[Math.max(0,j-1)], b=line[Math.min(line.length-1,j+1)], d=unit(sub(b,a)); let side=Math.abs(d[1])>.8?[1,0,0]:[0,1,0]; const x=unit(cross(side,d)), z=cross(d,x), k=j/(line.length-1), row=[];
        if(j)run+=Math.hypot(...sub(p,line[j-1]))/(tall?6:o.tile||3);
        const c=o.shade?o.shade(k,p):[1,1,1], sway=o.sway?o.sway*k*k:0, glow=o.glow?(typeof o.glow==='function'?o.glow(k):o.glow):0;
        for(let i=0;i<=seg;i++){ const t=i/seg*Math.PI*2, q=p[3]*(o.lobe?o.lobe(t,k,p):1), n=[x[0]*Math.cos(t)+z[0]*Math.sin(t),x[1]*Math.cos(t)+z[1]*Math.sin(t),x[2]*Math.cos(t)+z[2]*Math.sin(t)];
          const u=Math.abs((i/seg*2*(o.wrap||1))%2-1), v=tall?run:Math.abs((run%2+2)%2-1); row.push(put([p[0]+n[0]*q,p[1]+n[1]*q,p[2]+n[2]*q],n,reg,u,v,c,(o.sway0||0)+sway,glow)); }
        rows.push(row); });
      for(let j=0;j<rows.length-1;j++)for(let i=0;i<seg;i++)quad(rows[j][i],rows[j][i+1],rows[j+1][i+1],rows[j+1][i]);
      return S; },
    // a lumpy ball: o.from is where its light is reckoned from, so that a crown
    // of several shades as one mass; o.low and o.high its colours below and above
    ball(x,y,z,rx,ry,rz,seg,rings,o={}){ const reg=o.reg||'leaf', low=o.low||[.5,.5,.55], high=o.high||[1,1,1], rows=[], from=o.from||[x,y-ry*.4,z], top=o.half?Math.PI*.62:Math.PI;
      for(let j=0;j<=rings;j++){ const f=j/rings*top, row=[]; for(let i=0;i<=seg;i++){ const t=(i%seg)/seg*Math.PI*2+(j%2)*.4*(o.twist??1), l=1+(o.lump??.16)*Math.sin(t*3+x*2+j*1.7)*Math.sin(f*2+z)+(o.lump??.16)*.8*Math.sin(t*2-j*2.3+y);
          const p=[x+Math.sin(f)*Math.cos(t)*rx*l,y+Math.cos(f)*ry*l,z+Math.sin(f)*Math.sin(t)*rz*l], n=unit(sub(p,from)), k=Math.max(0,Math.min(1,(p[1]-y+ry)/(2*ry)));
          const c=[low[0]+(high[0]-low[0])*k,low[1]+(high[1]-low[1])*k,low[2]+(high[2]-low[2])*k]; const u=o.flat?.5+.48*Math.sin(f/top*1.57)*Math.cos(t):Math.abs((i/seg*2*(o.rep||1))%2-1), v=o.flat?.5+.48*Math.sin(f/top*1.57)*Math.sin(t):Math.abs((j/rings*(o.repV||1))%2-0);
          row.push(put(p,n,reg,u,Math.min(1,v),c,o.sway||0,o.glow||0)); } rows.push(row); }
      for(let j=0;j<rings;j++)for(let i=0;i<seg;i++){ if(j)tri(rows[j][i],rows[j][i+1],rows[j+1][i]); if(j<rings-1||o.half)tri(rows[j][i+1],rows[j+1][i+1],rows[j+1][i]); }
      return S; },
    // a flat spray: its middle foot at p, across r, up h (vectors); n is how it takes the light
    card(p,r,h,reg,n,o={}){ const lo=o.lo||[.6,.6,.62], hi=o.hi||[1,1,1], s0=o.s0||0, s1=o.s1??.4, gl=o.glow||0, fl=o.flip; const a=V3(p,r,-.5), b=V3(p,r,.5), v0=fl?0:1, v1=fl?1:0;
      quad(put(a,n,reg,0,v0,lo,s0,gl),put(b,n,reg,1,v0,lo,s0,gl),put(V3(b,h,1),n,reg,1,v1,hi,s1,gl),put(V3(a,h,1),n,reg,0,v1,hi,s1,gl)); return S; },
    // rings of [radius, height] turned about (x,z), painted from above or below as a disc
    turn(x,y,z,rings,seg,reg,o={}){ const rm=o.rm||Math.max(...rings.map(r=>r[0])), rows=rings.map(([r,h],j)=>{ const a=rings[Math.max(0,j-1)],b=rings[Math.min(rings.length-1,j+1)], nr=(h!==undefined?-(b[1]-a[1])*(o.in?1:-1):0), nh=(b[0]-a[0])*(o.in?1:-1); const row=[]; for(let i=0;i<=seg;i++){ const t=i/seg*Math.PI*2, w=1+(o.wob||0)*Math.sin(t*3+x)*(r/rm)+(o.wob||0)*.7*Math.sin(t*2+1); const dip=(o.dip||0)*Math.sin(t*2+x*3)*(r/rm)**2, k=r/rm, c=o.shade?o.shade(k,h):[1,1,1];
          row.push(put([x+Math.cos(t)*r*w+(o.lx||0)*h,y+h+dip,z+Math.sin(t)*r*w+(o.lz||0)*h],unit([Math.cos(t)*nr,nh||.01,Math.sin(t)*nr]),reg,o.strip?Math.abs((i/seg*4)%2-1):.5+.49*k*Math.cos(t),o.strip?j/(rings.length-1):.5+.49*k*Math.sin(t),c,o.sway||0,o.glow?(typeof o.glow==='function'?o.glow(k):o.glow):0)); } return row; });
      for(let j=0;j<rows.length-1;j++)for(let i=0;i<seg;i++)quad(rows[j][i],rows[j][i+1],rows[j+1][i+1],rows[j+1][i]); return S; },
    // the box of the bench, with its edges let in; for worked stone
    slab(x,y,z,w,h,d,o={}){ const reg=o.reg||'slab', ry=o.ry||0, rz=o.rz||0, rx=o.rx||0, co=Math.cos(ry),si=Math.sin(ry), tp=o.top||[1,1], c=o.c||[1,1,1], c0=o.c0||[c[0]*.62,c[1]*.64,c[2]*.66];
      const at=(i,j,k)=>{ const s=j>0?tp:[1,1]; let a=i*w/2*s[0],b=j*h/2,e=k*d/2*s[1]; [a,b]=[a*Math.cos(rz)-b*Math.sin(rz),a*Math.sin(rz)+b*Math.cos(rz)]; [b,e]=[b*Math.cos(rx)-e*Math.sin(rx),b*Math.sin(rx)+e*Math.cos(rx)]; return [x+a*co+e*si,y+b,z-a*si+e*co]; };
      for(const f of[[[-1,-1,1],[1,-1,1],[1,1,1],[-1,1,1],w,h],[[1,-1,-1],[-1,-1,-1],[-1,1,-1],[1,1,-1],w,h],[[1,-1,1],[1,-1,-1],[1,1,-1],[1,1,1],d,h],[[-1,-1,-1],[-1,-1,1],[-1,1,1],[-1,1,-1],d,h],[[-1,1,1],[1,1,1],[1,1,-1],[-1,1,-1],w,d]]){ const q=f.slice(0,4).map(e=>at(...e)), n=unit(cross(sub(q[1],q[0]),sub(q[3],q[0]))), mid=[x,y,z], tile=o.tile||3, uu=Math.min(1,f[4]/tile), vv=Math.min(1,f[5]/tile), du=(1-uu)*LOOK.seed(x*3,z*3,f[4]*9|0), dv=1-vv;
        const b=q.map((p,i)=>{ const m=unit(sub(p,mid)); return put(p,unit([n[0]*1.6+m[0],n[1]*1.6+m[1],n[2]*1.6+m[2]]),reg,du+(i===1||i===2?uu:0),dv+(i<2?vv:0),i<2&&f!==0&&q[0][1]<y?c0:c,0,o.glow||0); }); quad(...b); }
      return S; },
    // the same model again somewhere else in this one
    add(o,x,y,z,ry=0,s=1,c=[1,1,1]){ const d=o.data, co=Math.cos(ry),si=Math.sin(ry), b=P.length/3; for(let i=0;i<d.P.length;i+=3){ const a=d.P[i]*s,h=d.P[i+1]*s,e=d.P[i+2]*s; P.push(x+a*co+e*si,y+h,z-a*si+e*co); N.push(d.N[i]*co+d.N[i+2]*si,d.N[i+1],-d.N[i]*si+d.N[i+2]*co); C.push(d.C[i]*c[0],d.C[i+1]*c[1],d.C[i+2]*c[2]); } for(const v of d.T)T.push(v); for(const v of d.A)A.push(v); for(const v of d.I)I.push(b+v); return S; },
    data:{P,N,T,C,A,I},
    done(){ const f=(a,n)=>new THREE.BufferAttribute(new Float32Array(a),n), m=new THREE.BufferGeometry(); m.setAttribute('position',f(P,3)); m.setAttribute('normal',f(N,3)); m.setAttribute('uv',f(T,2)); m.setAttribute('color',f(C,3)); m.setAttribute('aux',f(A,2)); m.setIndex(I); return m; } };
  return S; };
