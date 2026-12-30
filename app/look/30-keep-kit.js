// The citadel, the walls and the great buildings: the bench they are cut on.
// Everything here lands in the city's own batches, one material for all the
// stone, one for the leads, one for whatever shines.
const K=LOOK.keep={tris:0,calls:0,clock:{value:0}};
const TAU=Math.PI*2;
{
  // Painted by hand on a canvas: a course is lit along its top, dark along its
  // foot, and no two blocks agree about their colour.
  const seeded=s=>()=>{ s=(s+0x6d2b79f5)>>>0; let t=s; t=Math.imul(t^(t>>>15),t|1); t^=t+Math.imul(t^(t>>>7),t|61); return ((t^(t>>>14))>>>0)/4294967296; };
  const board=(w,h=w)=>{ const c=document.createElement('canvas'); c.width=w; c.height=h; return [c,c.getContext('2d')]; };
  const rgb=(c,d=0,a=1)=>'rgba('+c.slice(0,3).map(v=>Math.max(0,Math.min(255,Math.round(v+d)))).join()+','+a+')';
  const finish=(c,repeat)=>{ const t=new THREE.CanvasTexture(c); t.colorSpace=THREE.SRGBColorSpace; if(repeat)t.wrapS=t.wrapT=THREE.RepeatWrapping; t.magFilter=THREE.LinearFilter; t.minFilter=THREE.LinearMipmapLinearFilter; t.anisotropy=4; return t; };
  // soft stains that run over the edge and come back on the other side
  const stains=(x,S,r,n,list,lo,hi,squash=1)=>{ for(let i=0;i<n;i++){ const R=lo+(hi-lo)*r(), px=r()*S, py=r()*S, c=list[r()*list.length|0], a=c[3]*(.5+r()*.5);
      for(const ox of[-S,0,S])for(const oy of[-S,0,S]){ if(px+ox<-R||px+ox>S+R||py+oy<-R*squash||py+oy>S+R*squash)continue; x.save(); x.translate(px+ox,py+oy); x.scale(1,squash); const g=x.createRadialGradient(0,0,0,0,0,R); g.addColorStop(0,rgb(c,0,a)); g.addColorStop(.55,rgb(c,0,a*.6)); g.addColorStop(1,rgb(c,0,0)); x.fillStyle=g; x.fillRect(-R,-R,R*2,R*2); x.restore(); } } };
  function stoneCloth(){ const S=512,[c,x]=board(S), r=seeded(40961), hues=[[112,104,118],[98,96,116],[124,112,112],[90,88,104],[106,108,112],[118,104,104]];
    x.fillStyle='rgb(30,26,38)'; x.fillRect(0,0,S,S);
    const rows=[26,22,30,24,20,28,26,24,32,22,26,24,28,22,30,26,24,28,22,28]; let y=0;
    const put=(a,b,w,h,f)=>{ x.fillStyle=f; const u=((a%S)+S)%S; x.fillRect(u,b,w,h); if(u+w>S)x.fillRect(u-S,b,w,h); };
    for(let k=0;y<S;k++){ const h=Math.min(rows[k%rows.length],S-y); let px=r()*40|0, end=px+S;
      while(px<end){ let w=26+r()*36|0; if(end-px-w<24)w=end-px; const base=hues[r()*hues.length|0], d=(r()-.5)*34-(r()<.1?26:0)+(r()<.08?22:0);
        put(px+1,y+1,w-2,h-2,rgb(base,d)); put(px+2,y+1,w-4,3,rgb(base,d+30)); put(px+1,y+2,2,h-4,rgb(base,d+14)); put(px+2,y+h-4,w-4,3,rgb(base,d-32)); put(px+w-3,y+3,2,h-5,rgb(base,d-20));
        for(let i=0;i<5;i++)put(px+4+r()*(w-14),y+5+r()*(h-11),2+r()*9,1+r()*3,rgb(base,d+(r()<.55?-18:16)));
        if(r()<.5)put(px+1,y+1,3+r()*3,3,'rgb(34,30,42)'); if(r()<.5)put(px+w-6,y+h-5,5,4,'rgb(30,26,38)');
        if(r()<.14){ let cx=px+6+r()*(w-12); for(let q=2;q<h-2;q++){ put(cx,y+q,2,1,'rgb(38,34,46)'); cx+=(r()*3|0)-1; } }
        px+=w; } y+=h; }
    stains(x,S,r,34,[[20,16,34,.34],[34,30,52,.3],[70,84,52,.26],[150,140,150,.16],[96,70,58,.2]],30,110,.8);
    stains(x,S,r,26,[[18,16,28,.42],[58,72,44,.26]],7,16,7);           // what the rain has run down
    return finish(c,true); }
  function leadCloth(){ const S=512,[c,x]=board(S), r=seeded(7717), hues=[[66,74,92],[58,70,84],[74,72,92],[54,78,82],[70,64,84]];
    x.fillStyle='rgb(18,18,28)'; x.fillRect(0,0,S,S); const H=32, W=32;
    for(let row=S/H;row>=-1;row--)for(let i=-1;i<=S/W;i++){ const k=((i+S/W)%(S/W)), q=seeded(((row+S/H)%(S/H))*97+k*31+5), base=hues[q()*hues.length|0], d=(q()-.5)*30-(q()<.08?34:0), px=i*W+(row&1?W/2:0), py=row*H, drop=q()*5;
      x.beginPath(); x.moveTo(px+1,py-6); x.lineTo(px+W-1,py-6); x.lineTo(px+W-1,py+H*.55+drop); x.quadraticCurveTo(px+W*.5,py+H*1.12+drop,px+1,py+H*.55+drop); x.closePath();
      const g=x.createLinearGradient(0,py-6,0,py+H+drop); g.addColorStop(0,rgb(base,d-34)); g.addColorStop(.45,rgb(base,d)); g.addColorStop(.86,rgb(base,d+26)); g.addColorStop(1,rgb(base,d-20)); x.fillStyle=g; x.fill(); x.strokeStyle='rgba(14,14,24,.85)'; x.lineWidth=2; x.stroke(); }
    stains(x,S,r,22,[[64,112,98,.26],[20,18,34,.4],[96,70,56,.22]],24,90,1.5);
    return finish(c,true); }
  // One sheet for all that shines. Left half: a leaded lancet in greys, to be
  // stained by the vertex. Top right: the rose. Below it a flame, a plain
  // glow, and a strip of small panes.
  function lightCloth(){ const S=512,[c,x]=board(S), r=seeded(911); x.fillStyle='#000'; x.fillRect(0,0,S,S);
    for(let y=0;y<S;y+=16)for(let i=0;i<16;i+=1){ const v=120+r()*110; x.fillStyle=rgb([v,v*(.9+r()*.12),v*(.86+r()*.2)]); x.fillRect(i*16,y,16,16); }
    { const g=x.createRadialGradient(128,300,20,128,280,300); g.addColorStop(0,'rgba(255,255,255,.55)'); g.addColorStop(1,'rgba(0,0,0,.5)'); x.fillStyle=g; x.fillRect(0,0,256,S); }
    x.strokeStyle='#050408'; x.lineWidth=3; for(let k=-20;k<40;k++){ x.beginPath(); x.moveTo(-10,k*26); x.lineTo(266,k*26+150); x.moveTo(-10,k*26+150); x.lineTo(266,k*26); x.stroke(); }
    x.lineWidth=13; x.beginPath(); x.moveTo(128,150); x.lineTo(128,S); x.stroke(); x.lineWidth=8; for(const y of[210,330,450]){ x.beginPath(); x.moveTo(0,y); x.lineTo(256,y); x.stroke(); }
    x.lineWidth=12; for(const cx of[64,192]){ x.beginPath(); x.moveTo(cx-64,240); x.quadraticCurveTo(cx-50,170,cx,140); x.quadraticCurveTo(cx+50,170,cx+64,240); x.stroke(); } x.beginPath(); x.arc(128,104,34,0,TAU); x.stroke();
    // the rose: twelve petals of ember round a pale heart, cobalt between
    const X=384,Y=128,R=127, seg=(a0,a1,r0,r1,f)=>{ x.fillStyle=f; x.beginPath(); x.arc(X,Y,r1,a0,a1); x.arc(X,Y,r0,a1,a0,true); x.closePath(); x.fill(); };
    x.save(); x.beginPath(); x.arc(X,Y,R,0,TAU); x.clip(); x.fillStyle='#0a0612'; x.fillRect(256,0,256,256);
    for(let k=0;k<24;k++){ const a=k/24*TAU, b=(k+1)/24*TAU, o=r()*30-15; seg(a,b,96,126,k%2?rgb([70,54,214],o):rgb([150,40,170],o)); seg(a,b,58,94,k%2?rgb([232,70,46],o):rgb([255,140,52],o)); }
    for(let k=0;k<12;k++){ const a=k/12*TAU; seg(a,a+TAU/12,26,56,k%2?'rgb(255,190,88)':'rgb(214,44,58)'); x.fillStyle=k%2?'rgb(255,222,140)':'rgb(120,96,255)'; x.beginPath(); x.arc(X+Math.cos(a+TAU/24)*77,Y+Math.sin(a+TAU/24)*77,9,0,TAU); x.fill(); }
    x.fillStyle='rgb(255,238,190)'; x.beginPath(); x.arc(X,Y,22,0,TAU); x.fill(); x.strokeStyle='#06040a';
    for(const [q,w] of[[24,6],[57,7],[95,8],[126,6]]){ x.lineWidth=w; x.beginPath(); x.arc(X,Y,q,0,TAU); x.stroke(); }
    for(let k=0;k<24;k++){ const a=k/24*TAU; x.lineWidth=k%2?3:7; x.beginPath(); x.moveTo(X+Math.cos(a)*(k%2?57:24),Y+Math.sin(a)*(k%2?57:24)); x.lineTo(X+Math.cos(a)*127,Y+Math.sin(a)*127); x.stroke(); } x.restore();
    { const g=x.createLinearGradient(0,512,0,384); g.addColorStop(0,'rgb(255,226,150)'); g.addColorStop(.35,'rgb(255,158,46)'); g.addColorStop(.75,'rgb(222,66,14)'); g.addColorStop(1,'rgb(90,14,8)'); x.fillStyle=g; x.fillRect(256,384,128,128); for(let i=0;i<40;i++){ x.fillStyle=r()<.5?'rgba(255,214,120,.3)':'rgba(150,30,8,.3)'; x.fillRect(256+r()*118,384+r()*110,6+r()*10,10+r()*22); } }
    x.fillStyle='#fff'; x.fillRect(384,384,128,128); for(let i=0;i<60;i++){ x.fillStyle=rgb([0,0,20],0,.05+r()*.13); x.fillRect(390+r()*100,390+r()*100,8+r()*22,6+r()*18); }
    for(let i=0;i<8;i++)for(let j=0;j<4;j++){ const v=170+r()*80; x.fillStyle=rgb([v,v,v]); x.fillRect(256+i*32+3,256+j*32+3,26,26); }
    const t=finish(c); return t; }
  function rag(){ const [c,x]=board(128,256), r=seeded(313); x.fillStyle='rgb(150,140,140)'; x.fillRect(0,0,128,256);
    for(let i=0;i<900;i++){ x.fillStyle=r()<.5?'rgba(40,30,40,.16)':'rgba(220,205,200,.1)'; x.fillRect(r()*128,r()*256,1+r()*2,6+r()*30); }
    x.fillStyle='rgba(30,22,34,.5)'; x.fillRect(0,0,9,256); x.fillRect(119,0,9,256); x.fillRect(0,0,128,10);
    // a flame in a ring, for the city
    x.strokeStyle='rgb(236,206,150)'; x.fillStyle='rgb(236,206,150)'; x.lineWidth=6; x.beginPath(); x.arc(64,92,34,0,TAU); x.stroke(); x.beginPath(); x.moveTo(64,58); x.quadraticCurveTo(92,92,72,116); x.quadraticCurveTo(76,96,62,88); x.quadraticCurveTo(62,106,54,116); x.quadraticCurveTo(38,92,64,58); x.fill();
    for(let k=0;k<4;k++)x.fillRect(24,146+k*12,80,4);
    x.globalCompositeOperation='destination-out'; for(let i=0;i<9;i++){ const w=6+r()*16,h=24+r()*66,px=i*15-4+r()*8; x.beginPath(); x.moveTo(px,258); x.lineTo(px+w*.5+r()*5,258-h); x.lineTo(px+w,258); x.fill(); }
    for(let i=0;i<4;i++){ x.beginPath(); x.ellipse(20+r()*88,120+r()*90,2+r()*4,5+r()*10,r(),0,TAU); x.fill(); }
    const t=finish(c); t.wrapS=THREE.ClampToEdgeWrapping; return t; }
  function creeper(){ const S=128,[c,x]=board(S), r=seeded(5501); for(let i=0;i<620;i++){ const v=r(), px=r()*S, py=r()*S, q=3.4+r()*3.8; x.fillStyle=rgb([20,30,26],0); x.beginPath(); x.arc(px+.6,py+1.4,q*.86,0,7); x.fill(); x.fillStyle=rgb(v<.55?[52,72,46]:v<.93?[72,92,54]:[92,72,58],(1-i/620)*-30+r()*18); x.beginPath(); x.moveTo(px,py-q); x.lineTo(px+q*.8,py); x.lineTo(px+q*.3,py+q); x.lineTo(px-q*.5,py+q*.7); x.lineTo(px-q*.8,py-q*.2); x.fill(); }
    return finish(c,true); }
  // The skyline has to stand clear of the fog: whatever the fog does to the
  // rest of the city, a third of the tall stone's own dark comes back through
  // it with height, and most of a window's light.
  const standing=(m,rate,vertex='')=>{ m.onBeforeCompile=s=>{ s.uniforms.uKeepClock=K.clock;
      s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vKeep;uniform float uKeepClock;\n'+(vertex?'attribute float sway;':'')).replace('#include <begin_vertex>','#include <begin_vertex>\n'+vertex+'\nvKeep=(modelMatrix*vec4(transformed,1.)).xyz;');
      s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vKeep;uniform float uKeepClock;')
        .replace('#include <map_fragment>',m.userData.map||'#include <map_fragment>')
        .replace('#include <fog_fragment>','vec3 keepOwn=gl_FragColor.rgb;\n#include <fog_fragment>\n#ifdef USE_FOG\ngl_FragColor.rgb=mix(gl_FragColor.rgb,keepOwn,'+rate+');\n#endif'); };
    m.customProgramCacheKey=()=>'keep'+rate+vertex+(m.userData.map||''); m.onBeforeRender=()=>{ K.clock.value=performance.now()/1000%3600; }; return m; };
  const far='smoothstep(60.,240.,vFogDepth)';
  const broad='#include <map_fragment>\n{ vec3 b=texture2D(map,vKeep.xz*.0113+vKeep.y*vec2(.0071,.0163)).rgb; float l=dot(b,vec3(.34)); diffuseColor.rgb*=.62+l*2.6; }';
  const stone=new THREE.MeshStandardMaterial({map:stoneCloth(),vertexColors:true,roughness:.92,metalness:0}); stone.userData.map=broad;
  const lead=new THREE.MeshStandardMaterial({map:leadCloth(),vertexColors:true,roughness:.62,metalness:.18}); lead.userData.map=broad;
  for(const m of[stone,lead]){ m.emissive=new THREE.Color(0x5a52a0); m.emissiveMap=m.map; m.emissiveIntensity=.055; }
  MATS.keep=standing(stone,'.55*smoothstep(10.,46.,vKeep.y)*'+far); MATS.keeplead=standing(lead,'.55*smoothstep(10.,46.,vKeep.y)*'+far);
  const shine=new THREE.MeshBasicMaterial({map:lightCloth(),vertexColors:true,side:THREE.DoubleSide}); shine.userData.map='#include <map_fragment>\nif(vMapUv.x>.5&&vMapUv.x<.75&&vMapUv.y<.25){ float f=sin(uKeepClock*9.+vKeep.x*3.1+vKeep.y*1.7)+sin(uKeepClock*5.3+vKeep.z*2.3); diffuseColor.rgb*=.9+.11*f; }';
  MATS.keepglow=standing(shine,'.72');
  const cloth=new THREE.MeshStandardMaterial({map:rag(),vertexColors:true,side:THREE.DoubleSide,alphaTest:.5,roughness:1,emissive:0x40304c,emissiveIntensity:.1});
  MATS.keepcloth=standing(cloth,'.4*'+far,'{ float t=uKeepClock*1.5+position.x*.31+position.z*.27; float g=sway*sway; transformed.x+=(sin(t+position.y*.42)*.5+sin(t*.43)*.6)*g; transformed.z+=(cos(t*.8+position.y*.5)*.5+sin(t*.37)*.4)*g; transformed.y+=abs(sin(t*.43))*.22*g; }');
  MATS.keepivy=standing(new THREE.MeshStandardMaterial({map:creeper(),vertexColors:true,alphaTest:.4,side:THREE.DoubleSide,roughness:1}),'0.');
}
// ---- the bench ------------------------------------------------------------
const TILE={keep:12,keeplead:9,wood:1.6,dark:2,keepcloth:1,keepivy:2.2}, TINTED={keep:1,keeplead:1,keepglow:1,keepcloth:1,keepivy:1};
const unit=v=>{ const l=Math.hypot(v[0],v[1],v[2])||1; return [v[0]/l,v[1]/l,v[2]/l]; };
const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]], sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]], mix=(a,b,t)=>a+(b-a)*t;
const ripple=(x,y,z)=>.5+.25*Math.sin(x*.37+Math.sin(z*.23+y*.11)*1.7)+.25*Math.sin(z*.31+y*.19+Math.sin(x*.17)*2.1);
// Colours are multipliers on the painted cloth. Kept few.
const INK={stone:[.92,.9,1],pale:[1.35,1.28,1.3],bone:[1.7,1.56,1.36],soot:[.4,.38,.5],moss:[.62,.86,.52],rust:[1.25,.72,.5],void:[.05,.04,.08],lead:[1,1,1],green:[.7,1.15,1],bronze:[1.5,1.1,.55],plum:[1.05,.72,1.05]};
const GLASS={violet:[1.05,.45,2.1],rose:[2,.55,1.2],amber:[2.1,1.12,.36],ember:[2.3,.6,.16],moon:[.95,1.25,2],green:[.45,1.7,.75],ice:[.5,1.5,2.1],gold:[2.2,1.5,.5],dim:[.7,.38,.14]};
K.INK=INK; K.GLASS=GLASS;
function bench(x,y,z,ry=0,s=1){
  const bins={}, m=new THREE.Matrix4().compose(new THREE.Vector3(x,y,z),new THREE.Quaternion().setFromEuler(new THREE.Euler(0,ry,0)),new THREE.Vector3(s,s,s)); let e=m.elements, scale=s, M=m; const stack=[];
  const bin=k=>bins[k]||(bins[k]={P:[],N:[],U:[],C:[],S:[],I:[]});
  let ink=INK.stone;
  const vert=(k,o,p,n,u,v,c,sway=0)=>{
    const wx=e[0]*p[0]+e[4]*p[1]+e[8]*p[2]+e[12], wy=e[1]*p[0]+e[5]*p[1]+e[9]*p[2]+e[13], wz=e[2]*p[0]+e[6]*p[1]+e[10]*p[2]+e[14];
    const nx=(e[0]*n[0]+e[4]*n[1]+e[8]*n[2])/scale, ny=(e[1]*n[0]+e[5]*n[1]+e[9]*n[2])/scale, nz=(e[2]*n[0]+e[6]*n[1]+e[10]*n[2])/scale;
    o.P.push(wx,wy,wz); o.N.push(nx,ny,nz); o.U.push(u,v);
    if(TINTED[k]){ let r=c[0],g=c[1],b=c[2];
      if(k==='keep'||k==='keeplead'){ const q=ripple(wx,wy,wz); let f=.74+.5*q; if(ny>.55)f*=1.2; else if(ny<-.35)f*=.42; const foot=Math.max(0,1-wy/5); f*=1-.34*foot;
        const damp=Math.min(1,foot*.7+(ny>.4?.35*q:0)+(q>.8?.3:0)); r*=f*(1-.34*damp); g*=f*(1+.05*damp); b*=f*(1-.42*damp); }
      o.C.push(r,g,b); }
    if(k==='keepcloth')o.S.push(sway);
    return o.P.length/3-1; };
  const B={
    get m(){ return M; },
    ink(c){ ink=typeof c==='string'?INK[c]:c; return B; },
    // everything drawn inside fn stands on a frame of its own
    in(px,py,pz,ry,fn,s=1,rx=0,rz=0){ stack.push([M,e,scale]); const q=new THREE.Matrix4().compose(new THREE.Vector3(px,py,pz),new THREE.Quaternion().setFromEuler(new THREE.Euler(rx,ry,rz,'YXZ')),new THREE.Vector3(s,s,s)); M=new THREE.Matrix4().multiplyMatrices(M,q); e=M.elements; scale*=s; fn(B); [M,e,scale]=stack.pop(); return B; },
    // rings [y, r, ox, oz, rz] from the foot up; each face keeps its own plane
    // but its corners are bent toward the round, so no edge is a razor's
    loft(k,rings,o={}){ const seg=o.seg||8, rot=o.rot??(seg===4?Math.PI/4:Math.PI/seg), soft=o.soft??.45, b=bin(k), t=TILE[k]||4, c=o.ink?(typeof o.ink==='string'?INK[o.ink]:o.ink):ink, a0=o.from??0, arc=o.arc??TAU, fold=o.fold||0, u0=(o.slide||0);
      const at=(q,j)=>{ const a=rot+a0+arc*j/seg, w=fold?1+fold*(j%2?-1:1)*(q[5]??1):1, r=q[1]*w, rz=(q[4]??q[1])*w; return [(q[2]||0)+Math.sin(a)*r,q[0],(q[3]||0)+Math.cos(a)*rz]; };
      let run=0; const foot=rings[0][0]+(o.lift||0);
      for(let i=0;i<rings.length-1;i++){ const lo=rings[i], hi=rings[i+1], rise=Math.hypot(hi[0]-lo[0],hi[1]-lo[1]);
        for(let j=0;j<seg;j++){ const p=[at(lo,j),at(lo,j+1),at(hi,j+1),at(hi,j)]; let n=cross(sub(p[1],p[0]),sub(p[3],p[0])); if(lo[1]<1e-3)n=cross(sub(p[2],p[0]),sub(p[3],p[0])); n=unit(n);
          const w0=Math.hypot(p[1][0]-p[0][0],p[1][2]-p[0][2])/2, w1=Math.hypot(p[2][0]-p[3][0],p[2][2]-p[3][2])/2, mid=u0+(j+.5)*(o.pitch||Math.max(w0,w1)*2), us=[mid-w0,mid+w0,mid+w1,mid-w1];
          const id=p.map((q,h)=>{ const ring=h<2?lo:hi, d=unit([q[0]-(ring[2]||0),0,q[2]-(ring[3]||0)]), nn=unit([mix(n[0],d[0],soft),n[1],mix(n[2],d[2],soft)]); return vert(k,b,q,nn,us[h]/t,(foot+run+(h<2?0:rise))/t,o.fade?c.map(v=>v*mix(o.fade[0],o.fade[1],(ring[0]-rings[0][0])/(rings[rings.length-1][0]-rings[0][0]||1))):c); });
          if(lo[1]>1e-3)b.I.push(id[0],id[1],id[2]); if(hi[1]>1e-3||lo[1]<=1e-3)b.I.push(id[0],id[2],id[3]); }
        run+=rise; }
      const lid=(q,up)=>{ const n=[0,up,0], h=vert(k,b,[q[2]||0,q[0],q[3]||0],n,(q[2]||0)/t,(q[3]||0)/t,c); const ids=[]; for(let j=0;j<=seg;j++){ const p=at(q,j); ids.push(vert(k,b,p,n,p[0]/t,p[2]/t,c)); } for(let j=0;j<seg;j++)up>0?b.I.push(h,ids[j],ids[j+1]):b.I.push(h,ids[j+1],ids[j]); };
      if(o.top!==false&&rings[rings.length-1][1]>.02)lid(rings[rings.length-1],1); if(o.foot)lid(rings[0],-1); return B; },
    // a block standing on y; o.top narrows its head, o.r leans it about its middle foot
    box(k,w,h,d,px,y,pz,o={}){ const b=bin(k), t=TILE[k]||4, c=o.ink?(typeof o.ink==='string'?INK[o.ink]:o.ink):ink, [tx,tz]=o.top||[1,1], soft=o.soft??.22, sh=o.shift||[0,0]; let R=null;
      if(o.r){ R=new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(o.r[0],o.r[1],o.r[2],'YXZ')).elements; }
      const turn=v=>R?[R[0]*v[0]+R[4]*v[1]+R[8]*v[2],R[1]*v[0]+R[5]*v[1]+R[9]*v[2],R[2]*v[0]+R[6]*v[1]+R[10]*v[2]]:v;
      const at=(i,j,l)=>{ const u=j>0?[tx,tz]:[1,1], p=turn([i*w/2*u[0]+(j>0?sh[0]:0),j>0?h:0,l*d/2*u[1]+(j>0?sh[1]:0)]); return [p[0]+px,p[1]+y,p[2]+pz]; };
      const F=[[[1,-1,1],[1,-1,-1],[1,1,-1],[1,1,1],d,h],[[-1,-1,-1],[-1,-1,1],[-1,1,1],[-1,1,-1],d,h],[[-1,1,1],[1,1,1],[1,1,-1],[-1,1,-1],w,d],[[-1,-1,-1],[1,-1,-1],[1,-1,1],[-1,-1,1],w,d],[[-1,-1,1],[1,-1,1],[1,1,1],[-1,1,1],w,h],[[1,-1,-1],[-1,-1,-1],[-1,1,-1],[1,1,-1],w,h]], hu=o.u??(px*.37+pz*.61), long=Math.max(w,h,d);
      F.forEach((f,fi)=>{ if(o.skip&&o.skip.includes(fi))return; const q=f.slice(0,4).map(v=>at(...v)), n=unit(cross(sub(q[1],q[0]),sub(q[3],q[0]))), side=fi!==2&&fi!==3, v0=side?y:0; let uv=[[0,0],[f[4],0],[f[4],f[5]],[0,f[5]]];
        if(k==='wood'&&f[4]===long&&f[5]!==long)uv=[[0,0],[0,f[4]],[f[5],f[4]],[f[5],0]];
        const id=q.map((p,i)=>{ const a=turn([f[i][0],f[i][1],f[i][2]]); return vert(k,b,p,unit([mix(n[0],a[0],soft),mix(n[1],a[1],soft*.6),mix(n[2],a[2],soft)]),(uv[i][0]+hu)/t,(uv[i][1]+v0)/t,c); }); b.I.push(id[0],id[1],id[2],id[0],id[2],id[3]); }); return B; },
    // a limb: rings swept along a line of points, radii at each
    limb(k,pts,rad,o={}){ const seg=o.seg||6, b=bin(k), t=TILE[k]||4, c=o.ink?(typeof o.ink==='string'?INK[o.ink]:o.ink):ink, n=pts.length, soft=o.soft??.7, flat=o.flat||1; let side=o.side||null; const R=[];
      for(let i=0;i<n;i++){ const d=unit(sub(pts[Math.min(n-1,i+1)],pts[Math.max(0,i-1)])); let u=side||(Math.abs(d[1])>.9?[1,0,0]:[0,1,0]); let a=unit(cross(u,d)); const h=cross(d,a); side=h; R.push([a,h,d]); }
      let run=0; for(let i=0;i<n-1;i++){ const len=Math.hypot(...sub(pts[i+1],pts[i])); const at=(q,j)=>{ const a=TAU*j/seg, [A,H]=R[q], s=Math.cos(a)*rad[q], y=Math.sin(a)*rad[q]*flat; return [[pts[q][0]+A[0]*s+H[0]*y,pts[q][1]+A[1]*s+H[1]*y,pts[q][2]+A[2]*s+H[2]*y],unit([A[0]*s+H[0]*y,A[1]*s+H[1]*y,A[2]*s+H[2]*y])]; };
        for(let j=0;j<seg;j++){ const q=[at(i,j),at(i,j+1),at(i+1,j+1),at(i+1,j)], f=unit(cross(sub(q[1][0],q[0][0]),sub(q[3][0],q[0][0]))), g=rad[i]<1e-3?unit(cross(sub(q[2][0],q[0][0]),sub(q[3][0],q[0][0]))):f, w=TAU*Math.max(rad[i],rad[i+1])/seg;
          const id=q.map(([p,d],h)=>vert(k,b,p,unit([mix(g[0],d[0],soft),mix(g[1],d[1],soft),mix(g[2],d[2],soft)]),(j+(h===1||h===2?1:0))*w/t,(run+(h<2?0:len))/t,c)); b.I.push(id[0],id[1],id[2],id[0],id[2],id[3]); } run+=len; }
      const cap=(i,up)=>{ if(rad[i]<.02)return; const d=R[i][2], nn=d.map(v=>v*up), h=vert(k,b,pts[i],nn,0,0,c), ids=[]; for(let j=0;j<=seg;j++){ const a=TAU*j/seg,[A,H]=R[i],s=Math.cos(a)*rad[i],y=Math.sin(a)*rad[i]*flat; ids.push(vert(k,b,[pts[i][0]+A[0]*s+H[0]*y,pts[i][1]+A[1]*s+H[1]*y,pts[i][2]+A[2]*s+H[2]*y],nn,.1,.1,c)); } for(let j=0;j<seg;j++)up>0?b.I.push(h,ids[j],ids[j+1]):b.I.push(h,ids[j+1],ids[j]); };
      cap(0,-1); cap(n-1,1); return B; },
    // a flat sheet by its four corners, foot left first; uv [u0,v0,u1,v1]
    sheet(k,q,uv=[0,0,1,1],c=ink,sway=null,nn=null){ const b=bin(k), n=nn||unit(cross(sub(q[1],q[0]),sub(q[3],q[0]))), U=[[uv[0],uv[1]],[uv[2],uv[1]],[uv[2],uv[3]],[uv[0],uv[3]]]; const id=q.map((p,i)=>vert(k,b,p,n,U[i][0],U[i][1],c,sway?sway[i]:0)); b.I.push(id[0],id[1],id[2],id[0],id[2],id[3]); return B; },
    // a fan of points in a plane facing n
    fan(k,mid,pts,uvm,uvs,c=ink,n=[0,0,1]){ const b=bin(k), h=vert(k,b,mid,n,uvm[0],uvm[1],c), ids=pts.map((p,i)=>vert(k,b,p,n,uvs[i][0],uvs[i][1],c)); for(let i=0;i<ids.length-1;i++)b.I.push(h,ids[i],ids[i+1]); return B; },
    done(){ for(const k in bins){ const b=bins[k]; if(!b.I.length)continue; const g=new THREE.BufferGeometry(); g.setAttribute('position',new THREE.Float32BufferAttribute(b.P,3)); g.setAttribute('normal',new THREE.Float32BufferAttribute(b.N,3)); g.setAttribute('uv',new THREE.Float32BufferAttribute(b.U,2));
        if(TINTED[k])g.setAttribute('color',new THREE.Float32BufferAttribute(b.C,3)); if(k==='keepcloth')g.setAttribute('sway',new THREE.Float32BufferAttribute(b.S,1));
        g.setIndex(b.I); collect(k,g); K.tris+=b.I.length/3; delete bins[k]; } return B; } };
  return B; }
K.bench=bench;
// ---- parts ----------------------------------------------------------------
const halos=[]; K.halos=halos;
// Lamps set close together share their brightness out, or a church front with a
// dozen of them burns white from the side.
K.settle=()=>{ const n=halos.map(a=>halos.reduce((q,b)=>q+(Math.hypot(a[0]-b[0],a[1]-b[1],a[2]-b[2])<a[3]*.75?1:0),0)); halos.forEach((h,i)=>{ const k=1/(1+.34*(n[i]-1)); h[4]*=k; h[5]*=k; h[6]*=k; }); };
const spot=(B,p)=>new THREE.Vector3(...p).applyMatrix4(B.m);
// a soft round of light hung in the air, all of them one draw
const halo=K.halo=(B,p,size,c,k=1)=>{ const w=spot(B,p); halos.push([w.x,w.y,w.z,size,c[0]*k,c[1]*k,c[2]*k]); };
// a pointed light with its stone round it, facing +z, standing on y
const lancet=K.lancet=(B,x,y,z,w,h,c,o={})=>{ const hw=w/2, sp=y+h-w*.95, top=y+h, arch=[[-hw,y],[hw,y],[hw,sp],[hw*.78,mix(sp,top,.48)],[hw*.42,mix(sp,top,.8)],[0,top],[-hw*.42,mix(sp,top,.8)],[-hw*.78,mix(sp,top,.48)],[-hw,sp]];
  const u=q=>[.01+(q[0]/w+.5)*.48,(q[1]-y)/h*.99+.004], cy=y+h*.45; B.fan('keepglow',[0+x,cy,z+.03],arch.concat([arch[0]]).map(q=>[q[0]+x,q[1],z+.03]),u([0,cy]),arch.concat([arch[0]]).map(u),c);
  if(o.plain)return B; const t=o.t||Math.max(.14,w*.17), d=o.d||.34, ink=o.ink||INK.pale;
  const ring=[[hw,y],[hw,sp],[hw*.78,mix(sp,top,.48)],[0,top],[-hw*.78,mix(sp,top,.48)],[-hw,sp],[-hw,y]], big=ring.map(q=>[q[0]+Math.sign(q[0])*t,q[1]+(q[0]===0?t*1.5:q[1]>sp?t*.6:0)]);
  for(let i=0;i<ring.length-1;i++){ const a=ring[i],b=ring[i+1],A=big[i],C=big[i+1]; B.sheet('keep',[[A[0]+x,A[1],z+d],[C[0]+x,C[1],z+d],[b[0]+x,b[1],z+d*.8],[a[0]+x,a[1],z+d*.8]],[A[0]/12,A[1]/12,a[0]/12,C[1]/12],ink,null,[0,0,1]);
    B.sheet('keep',[[a[0]+x,a[1],z+d*.8],[b[0]+x,b[1],z+d*.8],[b[0]+x,b[1],z],[a[0]+x,a[1],z]],[0,0,.1,.03],INK.soot); B.sheet('keep',[[A[0]+x,A[1],z],[C[0]+x,C[1],z],[C[0]+x,C[1],z+d],[A[0]+x,A[1],z+d]],[0,0,.1,.03],INK.stone); }
  B.box('keep',w+t*3.4,t*1.2,d*1.7,x,y-t*1.2,z+d*.5,{ink,top:[.94,.8]}); return B; };
// a crocketed needle on a little gabled block
const needle=K.needle=(B,x,y,z,r,h,o={})=>{ const b=h*.34, ink=o.ink; B.loft('keep',[[y,r*1.5,x,z],[y+b*.12,r*1.4,x,z],[y+b*.85,r*1.28,x,z],[y+b,r*1.75,x,z]],{seg:4,rot:o.rot??Math.PI/4,soft:.2,ink});
  const lx=o.lean?o.lean[0]:0, lz=o.lean?o.lean[1]:0; B.loft('keep',[[y+b,r*1.4,x,z],[y+mix(b,h,.3),r*.82,x+lx*.1,z+lz*.1],[y+mix(b,h,.66),r*.4,x+lx*.45,z+lz*.45],[y+h,.02,x+lx,z+lz]],{seg:4,rot:o.rot??Math.PI/4,soft:.3,ink});
  if(o.knobs!==false)for(const t of[.28,.62]){ const s=r*(1-t)*.95, yy=y+mix(b,h,t); B.box('keep',s*2.3,r*.36,s*2.3,x+lx*t*t,yy,z+lz*t*t,{top:[.5,.5],r:[0,.78,0],ink}); } return B; };
// a witch's hat for a tower: wide in the brim, hollow in the flank, and never
// quite sure which way is up
const hat=K.hat=(B,x,y,z,r,h,o={})=>{ const [bx,bz]=o.bend||[0,0], seg=o.seg||8, k=o.key||'keeplead', kink=o.kink??.35; const at=t=>[x+bx*t*t+kink*r*Math.sin(t*5.2)*t*.22,z+bz*t*t+kink*r*Math.cos(t*4.1)*t*.16];
  const R=[[-.035,1.32],[0,1.3],[.07,1.02],[.22,.72],[.42,.45],[.64,.25],[.84,.11],[1,.03]].map(([t,q])=>[y+h*t,r*q,...at(Math.max(0,t))]); B.loft(k,R,{seg,soft:.4,foot:true,ink:o.ink||INK.lead,rot:o.rot});
  const [tx,tz]=at(1); B.loft('dark',[[y+h*.97,r*.03+.1,tx,tz],[y+h*1.02,.26,tx,tz],[y+h*1.05,.1,tx,tz],[y+h*1.05+r*.7,.03,tx,tz]],{seg:4}); return B; };
// a tower: battered foot, ribs that end in needles, lights, a corbelled crown
const tower=K.tower=(B,o)=>{ const {x=0,z=0,y=0,h,r}=o, r1=o.r1??r*.8, seg=o.seg||8, [lx,lz]=o.lean||[0,0], ink=o.ink||INK.stone, S=k=>LOOK.seed(x+(o.id||0)*3.7+B.m.elements[12],z+B.m.elements[14],k), at=t=>[x+lx*t*t,z+lz*t*t], rad=t=>mix(r,r1,Math.pow(t,.8));
  const rings=[]; if(y<9&&!o.sheer)rings.push([y,r*1.24,x,z],[y+r*.7,r*1.06,...at(.02)]); const band=o.bands||[.33,.66]; rings.push([y+(y<9&&!o.sheer?r*.75:0),rad(0),x,z]);
  for(const t of band){ const q=rad(t), p=at(t), Y=y+h*t; rings.push([Y,q,...p],[Y+.12*r*.6,q*1.1,...p],[Y+.3*r*.6,q*1.1,...p],[Y+.44*r*.6,q*.985,...p]); }
  const T=at(1), Y=y+h, crown=o.crown||'hat'; if(crown!=='broken'){ rings.push([Y-r1*.9,rad(.96),...at(.97)],[Y-r1*.1,r1*1.26,...T],[Y+r1*.42,r1*1.3,...T]); } else rings.push([Y,r1,...T]);
  B.loft('keep',rings,{seg,ink,soft:o.soft??.4,top:crown!=='broken'||undefined});
  const rot=Math.PI/seg; if(o.ribs!==false)for(let j=0;j<seg;j+=o.ribs||1){ const a=rot+TAU*j/seg, P=(t,q)=>{ const p=at(t); return [p[0]+Math.sin(a)*q,y+h*t,p[1]+Math.cos(a)*q]; }; const w=r*.13; B.limb('keep',[P(0,rad(0)*(y<9?1.16:1)),P(.12,rad(.1)*1.02),P(.55,rad(.55)*1.02),P(.93,rad(.95)*1.03)],[w*1.5,w*1.1,w,w*.9],{seg:4,soft:.2,ink:INK.pale}); }
  const c=o.glass||GLASS.amber, lev=o.lights??Math.max(1,Math.round(h/11)); for(let q=0;q<lev;q++)for(let j=0;j<seg;j++){ if(S(q*11+j)>(o.lit??.42))continue; const t=(q+.55)/(lev+.1), a=TAU*(j+1)/seg, p=at(t), R=rad(t)*Math.cos(Math.PI/seg), w=Math.min(1.5,r*.3); B.in(p[0]+Math.sin(a)*R,0,p[1]+Math.cos(a)*R,a,b=>lancet(b,0,y+h*t,0,w,w*3.1,S(q*7+j*3)<.16?(o.odd||GLASS.violet):c,{t:.16,d:.28})); }
  if(crown==='broken'){ // the shell stands in teeth, each its own height
    for(let j=0;j<seg;j++){ const a=TAU*(j+1)/seg, q=S(60+j), H=q*r1*2.4+.5; B.box('keep',TAU*r1/seg*.98,H,r1*.28,T[0]+Math.sin(a)*r1*.86,Y-.2,T[1]+Math.cos(a)*r1*.86,{r:[0,a,0],top:[.35+S(70+j)*.5,.8],shift:[(S(80+j)-.5)*r1*.3,0],ink}); } }
  else { const top=Y+r1*.42, n=seg; for(let j=0;j<n*2;j++){ const a=TAU*(j+.5)/(n*2); B.box('keep',r1*.17,r1*.5,r1*.3,T[0]+Math.sin(a)*r1*1.12,Y-r1*.62,T[1]+Math.cos(a)*r1*1.12,{r:[0,a,0],ink:INK.soot,skip:[2]}); }
    for(let j=0;j<n;j++){ const a=TAU*(j+1)/n; if(crown==='spikes'||crown==='open')needle(B,T[0]+Math.sin(a+rot)*r1*1.18,top-.1,T[1]+Math.cos(a+rot)*r1*1.18,r1*.12,r1*1.5,{rot:a+rot}); B.box('keep',r1*.52,r1*(.4+S(40+j)*.22),r1*.2,T[0]+Math.sin(a)*r1*1.12,top-.05,T[1]+Math.cos(a)*r1*1.12,{r:[0,a,0],top:[.72,.6],ink}); }
    if(crown==='hat'){ const hh=o.hat||r1*3.6; B.loft('keep',[[top-.1,r1*.94,...T],[top+r1*.75,r1*.9,...T]],{seg,ink:INK.soot,top:false}); for(let j=0;j<seg;j+=2){ const a=TAU*(j+1)/seg; B.in(T[0]+Math.sin(a)*r1*.86,0,T[1]+Math.cos(a)*r1*.86,a,b=>b.sheet('keepglow',[[-r1*.13,top+.05,0],[r1*.13,top+.05,0],[r1*.13,top+r1*.5,0],[-r1*.13,top+r1*.5,0]],[.77,.02,.98,.23],c.map(v=>v*.8))); }
      hat(B,T[0],top+r1*.7,T[1],r1*1.02,hh,{bend:o.bend||[(S(1)-.5)*r1*1.8,(S(2)-.5)*r1*1.8],seg,ink:o.leadInk}); } }
  if(o.fire){ fire(B,T[0],Y+r1*.42,T[1],r1*.55,o.fire===true?undefined:o.fire); } return {top:[T[0],Y+r1*.42,T[1]]}; };
// an iron basket of flame
const fire=K.fire=(B,x,y,z,r,c=[1.5,1.25,1.1])=>{ B.loft('dark',[[y,r*.35,x,z],[y+r*.5,r*.3,x,z],[y+r*.7,r*.85,x,z],[y+r*1.15,r*1.05,x,z]],{seg:6,foot:true}); for(let j=0;j<6;j++){ const a=TAU*j/6; B.box('dark',r*.12,r*.55,r*.12,x+Math.sin(a)*r,y+r*1.1,z+Math.cos(a)*r,{r:[-.25,a,0],top:[.4,.4]}); }
  const s=LOOK.seed(x*3+B.m.elements[12],z*3+B.m.elements[14],9); for(let j=0;j<4;j++){ const a=s*6+TAU*j/4, q=j?.42:0, h=r*(j?1.5:2.5); tongue(B,x+Math.sin(a)*r*q,y+r*.8,z+Math.cos(a)*r*q,r*(j?.42:.6),h,c); }
  halo(B,[x,y+r*2,z],r*9,[1,.46,.14],.55); return B; };
const tongue=K.tongue=(B,x,y,z,r,h,c)=>{ const R=[[0,.5],[.22,1],[.55,.62],[.82,.22],[1,.01]]; for(const a of[0,Math.PI/3,Math.PI*2/3])for(let i=0;i<4;i++){ const [t,q]=R[i],[T,Q]=R[i+1], sx=Math.sin(a),cz=Math.cos(a), w=.1*h*Math.sin(t*4), W=.1*h*Math.sin(T*4); B.sheet('keepglow',[[x-sx*r*q+w,y+h*t,z-cz*r*q],[x+sx*r*q+w,y+h*t,z+cz*r*q],[x+sx*r*Q+W,y+h*T,z+cz*r*Q],[x-sx*r*Q+W,y+h*T,z-cz*r*Q]],[.51,.005+t*.235,.74,.005+T*.235],c); } };
// a lantern a man could stand in: r half its width
const lamp=K.lamp=(B,x,y,z,r,c=GLASS.amber,o={})=>{ B.loft('dark',[[y-r*.25,r*.5,x,z],[y,r*1.25,x,z],[y+r*.16,r*1.25,x,z]],{seg:6,foot:true}); for(let j=0;j<6;j++){ const a=Math.PI/6+TAU*j/6; B.box('dark',r*.14,r*2.3,r*.14,x+Math.sin(a)*r*1.05,y+r*.1,z+Math.cos(a)*r*1.05,{r:[0,a,0]}); }
  const b0=[.77,.02,.98,.23]; for(let j=0;j<6;j++){ const a=TAU*(j+1)/6; B.in(x+Math.sin(a)*r*.86,y,z+Math.cos(a)*r*.86,a,q=>q.sheet('keepglow',[[-r*.5,r*.15,0],[r*.5,r*.15,0],[r*.5,r*2.3,0],[-r*.5,r*2.3,0]],b0,c)); }
  B.loft('dark',[[y+r*2.35,r*1.4,x,z],[y+r*2.6,r*1.2,x,z],[y+r*3.2,r*.3,x,z],[y+r*3.6,r*.12,x,z]],{seg:6,foot:true}); halo(B,[x,y+r*1.2,z],r*(o.halo||8),[c[0]*.5,c[1]*.5,c[2]*.5],o.k??.6); return B; };
// links between two points, sagging
const chain=K.chain=(B,a,b,sag,link=.9,o={})=>{ const len=Math.hypot(...sub(b,a))+sag*.8, n=Math.max(2,Math.round(len/(link*.8))), P=t=>[mix(a[0],b[0],t),mix(a[1],b[1],t)-sag*4*t*(1-t),mix(a[2],b[2],t)], w=link*.3, g=link*.13;
  for(let i=0;i<n;i++){ const p=P(i/n), q=P((i+1)/n), d=unit(sub(q,p)), L=link*.56, up=Math.abs(d[1])>.95?[1,0,0]:[0,1,0], s0=unit(cross(d,up)), u0=cross(s0,d), s=i%2?s0:u0, m=[(p[0]+q[0])/2,(p[1]+q[1])/2,(p[2]+q[2])/2], at=(k,h)=>[m[0]+d[0]*k+s[0]*h,m[1]+d[1]*k+s[1]*h,m[2]+d[2]*k+s[2]*h];
    B.limb('dark',[at(-L,0),at(-L*.55,w),at(L*.55,w),at(L,0)],[g,g,g,g],{seg:3}); B.limb('dark',[at(-L,0),at(-L*.55,-w),at(L*.55,-w),at(L,0)],[g,g,g,g],{seg:3}); } return B; };
// an iron cage on a chain; what it held is not in it any more, mostly
const cage=K.cage=(B,x,y,z,r,h,drop,o={})=>{ B.limb('dark',[[x,y,z],[x,y-drop,z]],[.05,.05],{seg:3}); const b=y-drop-h; for(const [t,q] of[[0,1],[.62,1],[.02,.6]])B.loft('dark',[[b+h*t,r*q,x,z],[b+h*t+.09,r*q,x,z]],{seg:8,foot:true,top:t<.1}); for(let j=0;j<8;j++){ const a=TAU*j/8; B.limb('dark',[[x+Math.sin(a)*r,b,z+Math.cos(a)*r],[x+Math.sin(a)*r,b+h*.66,z+Math.cos(a)*r],[x+Math.sin(a)*r*.5,b+h*.92,z+Math.cos(a)*r*.5],[x,b+h,z]],[.05,.05,.05,.05],{seg:3}); }
  if(o.bones){ B.loft('keep',[[b+.1,r*.55,x,z],[b+h*.24,r*.42,x,z],[b+h*.32,r*.2,x,z]],{seg:6,ink:INK.bone}); B.loft('keep',[[b+h*.3,.12,x+.05,z],[b+h*.36,.24,x+.08,z],[b+h*.46,.25,x+.1,z],[b+h*.52,.1,x+.05,z]],{seg:6,ink:INK.bone}); } if(o.glow)lamp(B,x,b+.15,z,r*.42,o.glow,{halo:10}); return B; };
// a long torn banner, its head at y, hanging down the +z face
const banner=K.banner=(B,x,y,z,w,h,c,o={})=>{ B.box('wood',w+.7,.2,.2,x,y,z); const n=o.n||5; for(let i=0;i<n;i++){ const t=i/n,T=(i+1)/n; B.sheet('keepcloth',[[x-w/2,y-h*T,z],[x+w/2,y-h*T,z],[x+w/2,y-h*t,z],[x-w/2,y-h*t,z]],[.02,1-T,.98,1-t],c,[T*(o.free??.9),T*(o.free??.9),t*(o.free??.9),t*(o.free??.9)]); } return B; };
// a squatting thing with folded wings, looking down along +z
const gargoyle=K.gargoyle=(B,x,y,z,ry,s=1,o={})=>B.in(x,y,z,ry,b=>{ const c=o.ink||INK.stone; b.limb('keep',[[0,-.5,-.9],[0,.15,-.2],[0,.55,.7],[0,.75,1.5]],[.5,.78,.62,.36],{seg:6,ink:c}); b.limb('keep',[[0,.7,1.3],[0,.92,1.75],[0,.74,2.35],[0,.62,2.72]],[.34,.46,.32,.16],{seg:6,ink:c});
  b.limb('keep',[[0,.6,1.85],[0,.36,2.2],[0,.3,2.5]],[.22,.17,.06],{seg:4,ink:INK.soot}); for(const q of[-1,1]){ b.limb('keep',[[q*.24,1.15,1.7],[q*.55,1.7,1.45],[q*.5,2.1,1.0]],[.14,.1,.01],{seg:4,ink:INK.pale}); b.limb('keep',[[q*.5,.3,.5],[q*.78,-.15,1.15],[q*.5,-.62,1.2]],[.24,.17,.15],{seg:4,ink:c}); b.limb('keep',[[q*.55,-.2,-.5],[q*.95,.1,.05],[q*.7,-.65,.25]],[.32,.24,.16],{seg:4,ink:c});
    b.sheet('keep',[[q*.3,.3,-.3],[q*1.5,-.4,-1.2],[q*2.0,1.5,-1.3],[q*.5,2.3,-.5]],[0,0,.2,.2],INK.soot); b.sheet('keep',[[q*1.5,-.4,-1.2],[q*.3,.3,-.3],[q*.5,2.3,-.5],[q*2.0,1.5,-1.3]],[0,0,.2,.2],INK.soot);
    b.fan('keepglow',[q*.2,1.02,2.12],[[q*.2-.08,.98,2.13],[q*.2+.08,.98,2.13],[q*.2+.05,1.1,2.08],[q*.2-.08,.98,2.13]],[.8,.1],[[.8,.1],[.85,.1],[.85,.15],[.8,.1]],o.eyes||[1.5,.5,.12],[0,.4,.9]); } },s);
// The Tall Ones: hooded, faceless, a lamp between the hands. Eighteen metres
// before scale, looking along +z.
const hooded=K.hooded=(B,x,y,z,ry,s=1,o={})=>B.in(x,y,z,ry,b=>{ const c=o.ink||INK.stone; const bow=o.bow??.9;
  b.loft('keep',[[0,3.5,0,0,3.1,1.1],[1.4,3.0,0,0,2.7,1],[6,2.35,0,0,2.0,.8],[10.2,2.25,0,.1,1.7,.5],[12.4,2.7,0,.2,1.6,.2],[13.5,2.1,0,.35,1.4,.1],[14.3,1.2,0,.5,1.1,0]],{seg:16,fold:.075,soft:.5,ink:c,fade:[.72,1.15],top:false});
  b.loft('keep',[[12.9,2.3,0,.25,1.75],[13.8,1.75,0,.55*bow,1.6],[15,1.55,0,.8*bow,1.6],[16.3,1.35,0,.75*bow,1.45],[17.3,.85,0,.35*bow,1.0],[18,.35,0,-.35,.5],[18.3,.04,0,-.9,.1]],{seg:10,soft:.6,ink:c});
  { const f=.8*bow+1.52; b.fan('keep',[0,14.9,f+.05],[0,1,2,3,4,5,6,7,8,9,10].map(i=>{ const a=TAU*i/10; return [Math.sin(a)*.82,14.85+Math.cos(a)*1.25,f+.12-.12*Math.cos(a)*bow]; }),[0,0],Array(11).fill([.02,.02]),INK.void); b.limb('keep',Array.from({length:12},(_,i)=>{ const a=TAU*i/11; return [Math.sin(a)*1.0,14.9+Math.cos(a)*1.45,f+.08]; }),Array(12).fill(.24),{seg:4,ink:INK.pale});
    if(o.eyes!==null)for(const q of[-1,1])b.sheet('keepglow',[[q*.32-.13,14.95,f+.16],[q*.32+.13,14.95,f+.16],[q*.32+.13,15.1,f+.16],[q*.32-.13,15.1,f+.16]],[.8,.05,.95,.2],o.eyes||[1.2,.62,.24]); }
  const arms=o.arms||'lamp';
  for(const q of[-1,1]){ const P=arms==='lamp'?[[q*2.2,12.6,.2],[q*2.9,9.8,1.4],[q*1.0,9.6,3.9]]:arms==='raise'?[[q*2.2,12.6,.2],[q*4.3,13.6,1.0],[q*5.6,17.4,1.6]]:[[q*2.2,12.6,.2],[q*2.75,8.6,1.2],[q*.55,7.2,2.6]];
    b.limb('keep',P,[.95,.95,1.15],{seg:7,ink:c}); const [ex,ey,ez]=P[2]; if(arms!=='raise'){ b.limb('keep',[[ex,ey,ez],[ex*1.05,ey-2.6,ez-.5]],[1.0,.12],{seg:5,ink:INK.soot}); }
    b.limb('keep',arms==='raise'?[[ex,ey,ez],[ex+q*.2,ey+1.1,ez+.1],[ex+q*.1,ey+2,ez+.2]]:[[ex,ey,ez],[ex*.6,ey+.15,ez+.7],[ex*.12,ey+.3,ez+1.0]],[.5,.42,.2],{seg:5,ink:INK.bone}); if(arms==='raise')fire(b,ex+q*.1,ey+1.9,ez+.2,1.0); }
  if(arms==='lamp'){ chain(b,[0,10,4.9],[0,8.4,4.9],0,.6); lamp(b,0,5.6,4.9,.78,o.lamp||GLASS.amber,{halo:11,k:.8}); }
  if(arms==='sword'){ b.box('keep',.9,8.2,.28,0,-.2,2.9,{r:[0,0,0],top:[1.15,1],ink:INK.pale}); b.box('keep',3.2,.5,.5,0,7.9,2.9,{ink:INK.bone}); b.box('keep',.45,1.8,.45,0,8.4,2.9,{ink:INK.soot}); } },s);
// poles lashed up a wall that nobody has finished mending
const scaffold=K.scaffold=(B,x,y,z,ry,w,h,d,o={})=>B.in(x,y,z,ry,b=>{ const n=Math.max(1,Math.round(h/3.2)), S=k=>LOOK.seed(x+B.m.elements[12],z+B.m.elements[14]+h,k), H=h/n; for(const sx of[-1,0,1])for(const sz of[0,1]){ const px=sx*w/2,pz=sz*d; b.limb('wood',[[px+(S(sx+3)-.5)*.3,0,pz],[px+(S(sx+7)-.5)*.5,h+.7+S(sx+sz*5)*1.6,pz+(S(sz)-.5)*.4]],[.17,.11],{seg:5}); }
  for(let k=1;k<=n;k++){ const Y=k*H; for(const sz of[0,1])b.limb('wood',[[-w/2-.6,Y-.15,sz*d],[w/2+.6,Y-.05+(S(k+20)-.5)*.5,sz*d]],[.1,.08],{seg:4}); for(let q=0;q<3;q++)if(S(k*5+q)>.22)b.box('wood',w*(.7+S(k+q)*.35),.1,d*.31,(S(k*3+q)-.5)*.8,Y,d*(.18+q*.32),{r:[0,(S(k+q*9)-.5)*.1,(S(k*7+q)-.5)*.05]}); b.limb('wood',[[(k%2?-1:1)*w/2,Y-H,d+.1],[(k%2?1:-1)*w/2,Y,d+.1]],[.08,.07],{seg:4}); }
  if(o.sheet)b.sheet('keepcloth',[[-w*.45,h*.35,d+.2],[w*.2,h*.42,d+.25],[w*.25,h*.8,d+.15],[-w*.48,h*.83,d+.15]],[.05,.3,.95,1],[.75,.68,.62],[.5,.6,.05,.05]); },1);
// a raked arm of stone from a pier to a wall
const flyer=K.flyer=(B,a,b,t,deep,o={})=>{ const n=7, P=[]; for(let i=0;i<=n;i++){ const q=i/n; P.push([mix(a[0],b[0],q),mix(a[1],b[1],q)+Math.sin(q*Math.PI)*.4,mix(a[2],b[2],q)]); } const d=unit([b[0]-a[0],0,b[2]-a[2]]), s=[-d[2]*t/2,0,d[0]*t/2], und=i=>{ const q=i/n; return deep*(.42+1.15*Math.pow(Math.abs(q-.42)*1.6,2.1)); }, c=o.ink||INK.stone;
  for(let i=0;i<n;i++){ const p=P[i],q=P[i+1],pu=p[1]-und(i),qu=q[1]-und(i+1), L=(x,y,k)=>[x[0]+s[0]*k,y,x[2]+s[2]*k], u=[i*2/12,p[1]/12,(i+1)*2/12,p[1]/12+.2]; B.sheet('keep',[L(p,pu,1),L(q,qu,1),L(q,q[1],1),L(p,p[1],1)],u,c); B.sheet('keep',[L(q,qu,-1),L(p,pu,-1),L(p,p[1],-1),L(q,q[1],-1)],u,c); B.sheet('keep',[L(p,p[1],1.25),L(q,q[1],1.25),L(q,q[1],-1.25),L(p,p[1],-1.25)],u,INK.pale); B.sheet('keep',[L(p,pu,-1),L(q,qu,-1),L(q,qu,1),L(p,pu,1)],u,INK.soot);
    if(i%2)B.box('keep',.5,.9,.5,p[0],p[1]-.1,p[2],{top:[.1,.1]}); } return B; };
// a covered way between two towers, lit from inside
const bridge=K.bridge=(B,a,b,w,h,c=GLASS.amber)=>{ const len=Math.hypot(b[0]-a[0],b[2]-a[2]), ry=Math.atan2(b[0]-a[0],b[2]-a[2]), drop=(b[1]-a[1])/len, n=Math.max(4,Math.round(len/3.6)); B.in(a[0],a[1],a[2],ry,q=>{ for(let i=0;i<n;i++){ const z0=i/n*len,z1=(i+1)/n*len,t=(i+.5)/n, y0=z0*drop,y1=z1*drop, und=k=>-1.2-4.2*Math.pow(Math.abs(k-.5)*2,2.4), u=[z0/12,0,z1/12,.4];
      for(const s of[1,-1]){ const x=s*w/2, A=[x,y0+und(i/n),z0],C=[x,y1+und((i+1)/n),z1],D=[x,y1+h,z1],E=[x,y0+h,z0]; q.sheet('keep',s>0?[C,A,E,D]:[A,C,D,E],s>0?[u[2],u[1],u[0],u[3]]:u,INK.stone); q.sheet('keeplead',s>0?[[x*1.25,y1+h-.2,z1],[x*1.25,y0+h-.2,z0],[0,y0+h+w*.75,z0],[0,y1+h+w*.75,z1]]:[[x*1.25,y0+h-.2,z0],[x*1.25,y1+h-.2,z1],[0,y1+h+w*.75,z1],[0,y0+h+w*.75,z0]],[z0/9,0,z1/9,.3],INK.lead);
        q.in(x,mix(y0,y1,.5)+h*.22,mix(z0,z1,.5),s*Math.PI/2,k=>lancet(k,0,0,0,.8,h*.62,LOOK.seed(a[0]+i,s,3)<.75?c:GLASS.dim,{t:.14,d:.2})); if(i&&i%2===0)needle(q,x*1.05,y0+h-.6,z0,.22,2.2,{knobs:false}); }
      q.sheet('keep',[[-w/2,y0+und(i/n),z0],[w/2,y0+und(i/n),z0],[w/2,y1+und((i+1)/n),z1],[-w/2,y1+und((i+1)/n),z1]].reverse(),u,INK.soot); } }); return B; };
// creeper over a wall face, a lumpy sheet hanging from y down to the foot
const ivy=K.ivy=(B,x,y,z,ry,w,h,id=0)=>B.in(x,0,z,ry,b=>{ const n=Math.max(2,Math.round(w/1.6)); const T=i=>y+h*(.45+.55*LOOK.seed(x+i*2.3,z+id,i)), P=i=>[-w/2+w*i/n,.08+.3*LOOK.seed(x-i,z,i+4)]; for(let i=0;i<n;i++){ const [a,p]=P(i),[c,q]=P(i+1), s=.75+.5*LOOK.seed(x,z+i,2); b.sheet('keepivy',[[a,y,p],[c,y,q],[c,T(i+1),.05],[a,T(i),.05]],[a/2.2,0,c/2.2,(T(i)-y)/2.2],[s,s,s*.95]); } });
