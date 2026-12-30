// ---- glass you can look at --------------------------------------------------------------
// One material for every piece in the city, hot or cold. It has no idea what is behind
// it: the bright rim, the window that lies over its shoulder and the light gathered on
// the far side are all worked out from which way the surface faces. Hot, it shines by
// itself, and stops being clear.
const Glasswork=(()=>{
  const G=L.glass, C=L.clamp, V3=THREE.Vector3;
  const VERT='attribute float aHeat; attribute vec4 aTint; varying vec3 vN,vV; varying vec2 vUv; varying float vHeat; varying vec4 vTint; void main(){ vec4 p=modelViewMatrix*vec4(position,1.0); vN=normalMatrix*normal; vV=-p.xyz; vUv=uv; vHeat=aHeat; vTint=aTint; gl_Position=projectionMatrix*p; }';
  const FRAG=`varying vec3 vN,vV; varying vec2 vUv; varying float vHeat; varying vec4 vTint;
uniform sampler2D map; uniform vec3 body,key,fill; uniform float bodyD,fume,thick,inner,dim;
vec3 fire(float t){ vec3 c=mix(vec3(.10,.004,.0),vec3(.62,.05,.004),smoothstep(.28,.52,t)); c=mix(c,vec3(1.35,.26,.016),smoothstep(.48,.74,t)); c=mix(c,vec3(2.0,.74,.08),smoothstep(.72,.92,t)); return mix(c,vec3(2.6,1.7,.62),smoothstep(.92,1.05,t)); }
float pane(vec2 p,vec2 c,vec2 s){ vec2 d=abs(p-c); return step(d.x,s.x)*step(d.y,s.y); }
void main(){
  vec3 n=normalize(vN), v=normalize(vV); float face=step(0.0,dot(n,v)); if(face<.5)n=-n; float nv=clamp(dot(n,v),0.0,1.0), rim=pow(1.0-nv,2.4); vec3 r=reflect(-v,n);
  vec4 t=texture2D(map,vUv); vec3 col=body; float d=bodyD, frost=0.0; if(t.a>.97){ frost=1.0; } else if(t.a>.02){ col=mix(body,t.rgb,min(1.0,t.a*1.35)); d=max(d,t.a); } if(vTint.a>0.0){ col=vTint.rgb; d=vTint.a; frost=0.0; }
  float thru=clamp(dot(n,normalize(vec3(.42,-.62,.5)))*.62+.42,0.0,1.0); thru*=thru; float path=clamp(thick/(nv+.2),0.0,1.0);
  vec3 kw=mix(key,vec3(dot(key,vec3(.34))),.45), lit=fill*(.22+.5*rim)+kw*(.045+.95*thru*thru)+vec3(1.9,.72,.2)*inner*(.35+.65*nv);
  float lm=dot(col,vec3(.3,.55,.15)); vec3 deep=pow(max(vec3(.0),mix(vec3(lm),col,1.4)),vec3(1.3))*(1.35/(.5+1.9*lm)); vec3 g=mix(vec3(.12,.18,.20),deep,clamp(d*1.9,0.0,1.0))*lit;
  if(fume>.0){ vec3 ir=.5+.5*cos(6.2832*(nv*1.15+vUv.y*.7+vec3(.0,.34,.67))); g=mix(g,(ir*ir*1.3+col*.3)*(key*.7+fill),fume*(.30+.45*rim)); }
  float a=clamp(d*(.80+.35*path)*step(.1,d)+rim*(.22+.5*d)+.03+fume*.30,0.0,.96);
  if(frost>.5){ g=vec3(.72,.74,.78)*(fill*1.1+key*(.35+.6*thru)); a=.8; }
  vec2 q=r.xy/(1.0+max(r.z,-.75)); float side=mix(.35,1.0,face);
  float w=pane(q,vec2(-.36,.40),vec2(.15,.19)); w*=step(.016,abs(q.x+.36))*step(.02,abs(q.y-.42));
  vec3 s=key*(w*2.3+pane(q,vec2(.60,.12),vec2(.028,.34))*.9)*side*(1.0-frost*.85)+vec3(1.0,.42,.12)*pane(q,vec2(-.05,-.66),vec2(.26,.035))*.7*side+(fill*1.9+key*.5)*pow(1.0-nv,3.6)*side;
  vec3 o=g*a+s*(1.0-smoothstep(.45,.9,vHeat)*.75); a=clamp(a+max(s.r,s.b)*.62,0.0,1.0);
  float h=smoothstep(.29,.50,vHeat); if(h>0.0){ vec3 e=fire(vHeat)*(.40+.72*nv*nv+.22*max(0.0,n.y)); if(d>.12)e*=mix(vec3(1.0),mix(vec3(.42),col*1.25,.5),(1.0-smoothstep(.62,1.05,vHeat))*.75*d+.12*d); e+=s*.35; o=mix(o,e,h); a=mix(a,1.0,h); }
  gl_FragColor=vec4(1.0-exp(-o*dim*1.5/max(a,.03)),a);
  #include <colorspace_fragment>
  gl_FragColor.rgb*=a;
}`;
  const rgb=id=>new THREE.Color((G.RODS[id]||G.RODS.clear).c), MOOD={fire:[[.80,.55,.36],[.17,.12,.17]],night:[[.55,.46,.36],[.15,.14,.30]],shop:[[.78,.60,.40],[.17,.15,.22]]};
  function material(o={}){ const m=MOOD[o.mood||'shop']; return new THREE.ShaderMaterial({vertexShader:VERT,fragmentShader:FRAG,transparent:true,premultipliedAlpha:true,side:THREE.DoubleSide,forceSinglePass:false,uniforms:{map:{value:null},body:{value:rgb('clear')},key:{value:new V3(...m[0])},fill:{value:new V3(...m[1])},bodyD:{value:.03},fume:{value:0},thick:{value:.2},inner:{value:0},dim:{value:1}}}); }
  // ---- what is in the glass: a strip of colour, ninety-six by sixty-four, that goes
  // once round and from foot to lip
  const TW=96, TH=64, BAYER=[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5], h2=(a,b,c)=>{ let h=(a*374761393+b*668265263+c*2147483647)|0; h=Math.imul(h^(h>>>13),1274126177); return ((h^(h>>>16))>>>0)/4294967296; };
  const STAMPS=[null,['..###..','.#####.','.#####.','.#####.','#######','...#...'],['..###..','.##....','##.....','##.....','.##....','..###..'],['..###..','.#...#.','#..#..#','.#...#.','..###..'],['...#...','..##...','..###..','.##.##.','.#...#.','..###..'],['.##....','#..#...','#..####','#..#.##','.##....'],['##...##','#######','.##.##.','..###..','.#.#.#.']];
  function strip(layers,mark,into,flip){ const px=into||new Uint8Array(TW*TH*4); px.fill(0); const L_=(layers||[]).map(l=>({...l,q:G.RODS[l.c]||G.RODS.clear}));
    for(let y=0;y<TH;y++)for(let x=0;x<TW;x++){ const u=(x+.5)/TW, v0=(y+.5)/TH; let cr=0,cg=0,cb=0,a=0; for(const l of L_){ let v=v0; if(l.rk>.04){ const s=(u*7)%1; v+=l.rk*.15*(Math.abs(s-.5)*4-1); } if(v<l.a-.02||v>l.b+.02)continue; let hit=0; const strong=l.q.thick?.94:.78;
          if(l.k==='f'){ const cu=Math.floor(u*24),cv=Math.floor(v*18), hu=h2(cu,cv,l.s), fx=(u*24)%1-.5-(h2(cv,cu,l.s+3)-.5)*.5, fy=((v*18)%1+1)%1-.5; if(hu<l.d*.95&&fx*fx+fy*fy<.05+.16*l.d*h2(cu,cv,l.s+9))hit=strong; }
          else if(l.k==='c'){ const f=(((u+v*(l.tw||0)*.55)*l.n)%1+1)%1; if(f<.18+.3*l.d)hit=strong; }
          else if(l.k==='d'){ const mid=(l.a+l.b)/2, k=mid<.5?1-(v-l.a)/Math.max(.05,l.b-l.a):(v-l.a)/Math.max(.05,l.b-l.a); if(k*1.25*(.55+l.d*.6)>(BAYER[(y%4)*4+x%4]+.5)/16)hit=strong*.92; }
          if(hit){ const c=l.q.c; cr=c>>16&255; cg=c>>8&255; cb=c&255; a=hit; } }
        const i=((flip?TH-1-y:y)*TW+x)*4; px[i]=cr; px[i+1]=cg; px[i+2]=cb; px[i+3]=Math.round(a*255); }
    if(mark>0&&STAMPS[mark]){ const s=STAMPS[mark], ox=66, oy=13; s.forEach((row,j)=>{ for(let i=0;i<7;i++)if(row[i]==='#')for(let q=0;q<2;q++){ const k=((oy+(s.length-1-j)*2+q)*TW+ox+i)*4; for(const e of [k])px[e]=px[e+1]=px[e+2]=px[e+3]=255; } }); }
    return px; }
  function texture(px){ const t=new THREE.DataTexture(px,TW,TH,THREE.RGBAFormat); t.colorSpace=THREE.SRGBColorSpace; t.magFilter=t.minFilter=THREE.NearestFilter; t.wrapS=THREE.RepeatWrapping; t.needsUpdate=true; return t; }
  // ---- the skin of it. A shape is {z,r,w,T,x,y,o,open,ft}: lists up the middle line.
  const COS={}, SIN={}, ring=n=>{ if(!COS[n]){ COS[n]=[]; SIN[n]=[]; for(let j=0;j<=n;j++){ COS[n].push(Math.cos(j/n*6.28318)); SIN[n].push(Math.sin(j/n*6.28318)); } } };
  // Everything goes in flat lists first: P place, N facing, U strip, H heat, T own colour, I faces.
  function skin(s,bits,seg,B,opt={}){ ring(seg); const co=COS[seg], si=SIN[seg], n=s.z.length, start=B.p; let R=0; for(let i=0;i<n;i++)R=Math.max(R,s.r[i]);
    const at=f=>{ const q=C(f,0,1)*(n-1), a=Math.floor(q), b=Math.min(n-1,a+1), k=q-a, m=l=>l?l[a]+(l[b]-l[a])*k:0; return {z:m(s.z),r:m(s.r),T:m(s.T),x:m(s.x),y:m(s.y),w:m(s.w)}; };
    for(const b of bits||[])knob(b,s,at,R,B); const body=B.i;
    const wall=(inner)=>{ const v0=B.p; for(let i=0;i<n;i++){ const a=Math.max(0,i-1), b=Math.min(n-1,i+1); let tz=s.z[b]-s.z[a], tr=s.r[b]-s.r[a]; const l=Math.hypot(tz,tr)||1; tz/=l; tr/=l; const w=s.w[i], rr=inner?Math.max(.004,s.r[i]-Math.min(w,s.r[i]*.7)):s.r[i], z=inner?Math.max(s.z[i],s.z[0]+w*(1-i/n)):s.z[i], x=s.x?s.x[i]:0, y=s.y?s.y[i]:0, o=s.o?s.o[i]:0, T=s.T?s.T[i]:0, g=inner?-1:1, jag=opt.jag&&i===n-1?opt.jag:0;
          for(let j=0;j<=seg;j++)B.v(x+co[j]*rr*(1+o),z+(jag?(h2(j%seg,3,7)-.6)*jag*.16:0),y+si[j]*rr*(1-o),co[j]*tz*g,-tr*g,si[j]*tz*g,j/seg,i/(n-1),T); }
        for(let i=0;i<n-1;i++)for(let j=0;j<seg;j++){ const a=v0+i*(seg+1)+j,b=a+seg+1; if(inner)B.f(a,a+1,b,b,a+1,b+1); else B.f(a,b,a+1,a+1,b,b+1); } return v0; };
    const inn=s.open?wall(true):0, out=wall(false); if(s.open)for(let j=0;j<seg;j++){ const a=out+(n-1)*(seg+1)+j, b=inn+(n-1)*(seg+1)+j; B.f(a,b,a+1,a+1,b,b+1); } }
  // Tubes and lumps, for whatever has been stuck on.
  const _a=new V3(),_b=new V3(),_t=new V3(),_u=new V3(),_n=new V3();
  function tube(B,path,rad,tint,T,seg=6){ const v0=B.p, n=path.length; ring(seg); _u.set(0,1,0); for(let i=0;i<n;i++){ const a=path[Math.max(0,i-1)], b=path[Math.min(n-1,i+1)]; _t.set(b[0]-a[0],b[1]-a[1],b[2]-a[2]).normalize(); if(Math.abs(_t.dot(_u))>.93)_u.set(.8,.1,.6).normalize(); _a.crossVectors(_t,_u).normalize(); _b.crossVectors(_a,_t).normalize(); _u.copy(_b); const r=rad(i/(n-1)); for(let j=0;j<=seg;j++){ const c=COS[seg][j], s=SIN[seg][j]; _n.copy(_a).multiplyScalar(c).addScaledVector(_b,s); B.v(path[i][0]+_n.x*r,path[i][1]+_n.y*r,path[i][2]+_n.z*r,_n.x,_n.y,_n.z,0,0,T,tint); } } for(let i=0;i<n-1;i++)for(let j=0;j<seg;j++){ const a=v0+i*(seg+1)+j,b=a+seg+1; B.f(a,a+1,b,b,a+1,b+1); } }
  function lump(B,c,d,r,flat,tint,T){ const v0=B.p, A=5, S_=9; ring(S_); _t.set(...d).normalize(); _u.set(0,1,0); if(Math.abs(_t.y)>.9)_u.set(1,0,0); _a.crossVectors(_t,_u).normalize(); _b.crossVectors(_a,_t).normalize(); for(let i=0;i<=A;i++){ const th=i/A*Math.PI, y=Math.cos(th), q=Math.sin(th); for(let j=0;j<=S_;j++){ const e=COS[S_][j]*q, f=SIN[S_][j]*q; _n.copy(_a).multiplyScalar(e).addScaledVector(_b,f); const px=c[0]+(_n.x+_t.x*y*flat)*r, py=c[1]+(_n.y+_t.y*y*flat)*r, pz=c[2]+(_n.z+_t.z*y*flat)*r; _n.addScaledVector(_t,y/flat).normalize(); B.v(px,py,pz,_n.x,_n.y,_n.z,0,0,T,tint); } } for(let i=0;i<A;i++)for(let j=0;j<S_;j++){ const a=v0+i*(S_+1)+j,b=a+S_+1; B.f(a,b,a+1,a+1,b,b+1); } }
  const TINT={}, tintOf=id=>TINT[id]||(TINT[id]=(()=>{ const c=rgb(id); return [c.r,c.g,c.b,id==='clear'?.16:G.RODS[id]?.thick?.95:.72]; })()), WHITE=[.86,.83,.74,.95], INK=[.004,.003,.008,.97];
  function knob(b,s,at,R,B){ const q=at(b.z), ca=Math.cos(b.a), sa=Math.sin(b.a), k=b.s||1, T=q.T, tint=tintOf(b.c), base=e=>[q.x+ca*(q.r+e),q.z,q.y+sa*(q.r+e)], out=(e,up,side=0)=>[q.x+ca*(q.r+e)-sa*side,q.z+up,q.y+sa*(q.r+e)+ca*side];
    if(b.k==='prunt'){ lump(B,base(.0),[ca,.1,sa],.13*k,.62,tint,T); return; }
    if(b.k==='eye'){ lump(B,base(-.02),[ca,.05,sa],.21*k,.55,WHITE,T); lump(B,base(.065*k),[ca,.05,sa],.125*k,.5,b.c==='clear'||b.c==='milk'?tintOf('cobalt'):[tint[0],tint[1],tint[2],.95],T); lump(B,base(.105*k),[ca,.05,sa],.062*k,.55,INK,T); return; }
    if(b.k==='foot'){ const f=at(.05), rr=Math.max(f.r,R*.55)*1.12*k, path=[]; for(let i=0;i<=20;i++)path.push([f.x+Math.cos(i/20*6.2832)*rr,s.z[0]+.03,f.y+Math.sin(i/20*6.2832)*rr]); tube(B,path,()=>.055,tint,T); return; }
    if(b.k==='wrap'){ const path=[]; for(let i=0;i<=54;i++){ const f=i/54, p=at(C(b.z+.10-f*.20,0,1)), a=b.a+f*6.2832*3.2; path.push([p.x+Math.cos(a)*(p.r+.012),p.z,p.y+Math.sin(a)*(p.r+.012)]); } tube(B,path,f=>.034*k*Math.min(1,f*14+.3,(1-f)*14+.3),tint,T,5); return; }
    if(b.k==='handle'){ const path=[]; if(b.z<.13){ const h=.42*k; for(let i=0;i<=12;i++){ const f=i/12, a=f*Math.PI; path.push([q.x+ca*Math.cos(a)*.15*k,s.z[0]-Math.sin(a)*h+.05,q.y+sa*Math.cos(a)*.15*k]); } tube(B,path,()=>.05*k,tint,T); return; } const lo=at(Math.max(.04,b.z-.38)); for(let i=0;i<=14;i++){ const f=i/14, a=f*Math.PI, e=Math.sin(a), r=q.r+(lo.r-q.r)*f+e*.36*k, z=q.z+(lo.z-q.z)*f+Math.sin(a*.5)*Math.cos(a*.5)*.24*k; path.push([q.x+ca*r,z,q.y+sa*r]); } tube(B,path,f=>.058*k*(1-.25*Math.sin(f*Math.PI)),tint,T); return; }
    if(b.k==='stem'){ const path=[]; for(let i=0;i<=9;i++){ const f=i/9; path.push(out(-.05+f*.42*k,f*.66*k)); } tube(B,path,f=>.062*k*(f>.86?1+(f-.86)*9:1),tint,T,8); return; }
    if(b.k==='horn'){ const path=[]; for(let i=0;i<=9;i++){ const f=i/9; path.push(out(-.02+.30*k*Math.sin(f*1.5),.56*k*f*f)); } tube(B,path,f=>.085*k*(1-f)+.006,tint,T); return; }
    if(b.k==='tentacle'){ const path=[], w=(h2(Math.round(b.a*100),5,1)-.5), low=b.z<.35; for(let i=0;i<=20;i++){ const f=i/20, cur=f*f*4.6, reach=.62*k*(Math.sin(Math.min(1.57,f*2.2))*.75+.22*f)-.12*k*(1-Math.cos(cur))*f, up=(low?-1:1)*(-.18*k*Math.sin(f*3.1))+(low?0:.1*f)+.16*k*Math.sin(cur)*f*1.4; path.push(out(reach,Math.max(up,s.z[0]-q.z+.03),w*.5*f+.10*Math.sin(f*5+b.a)*f)); } tube(B,path,f=>.088*k*(1-f*.86),tint,T); if(k>.6)for(let i=2;i<17;i+=3)lump(B,[path[i][0],path[i][1]-.05*k*(1-i/22),path[i][2]],[0,-1,0],.026*k,.6,WHITE,T); } }
  // Lists that grow into a geometry once, or are written over every frame.
  class Bag{ constructor(v=2600,f=5200){ this.size(v,f); this.p=0; this.i=0; }
    size(v,f){ this.cap=v; this.capF=f; this.P=new Float32Array(v*3); this.N=new Float32Array(v*3); this.U=new Float32Array(v*2); this.H=new Float32Array(v); this.T=new Float32Array(v*4); this.I=new Uint16Array(f*3); }
    grow(){ const o={P:this.P,N:this.N,U:this.U,H:this.H,T:this.T,I:this.I}; this.size(this.cap*2,this.capF*2); for(const k in o)this[k].set(o[k]); this.grown=true; }
    v(x,y,z,a,b,c,u,v,h,t){ if(this.p>=this.cap)this.grow(); const p=this.p++, i=p*3, j=p*4; this.P[i]=x; this.P[i+1]=y; this.P[i+2]=z; this.N[i]=a; this.N[i+1]=b; this.N[i+2]=c; this.U[p*2]=u; this.U[p*2+1]=v; this.H[p]=h; if(t){ this.T[j]=t[0]; this.T[j+1]=t[1]; this.T[j+2]=t[2]; this.T[j+3]=t[3]; } else this.T[j+3]=0; }
    f(...a){ if(this.i+6>this.capF*3)this.grow(); for(const q of a)this.I[this.i++]=q; }
    clear(){ this.p=this.i=0; } }
  const WORK=new Bag(6000,11000);
  function bake(B){ const g=new THREE.BufferGeometry(); g.setAttribute('position',new THREE.BufferAttribute(B.P.slice(0,B.p*3),3)); g.setAttribute('normal',new THREE.BufferAttribute(B.N.slice(0,B.p*3),3)); g.setAttribute('uv',new THREE.BufferAttribute(B.U.slice(0,B.p*2),2)); g.setAttribute('aHeat',new THREE.BufferAttribute(B.H.slice(0,B.p),1)); g.setAttribute('aTint',new THREE.BufferAttribute(B.T.slice(0,B.p*4),4)); g.setIndex(new THREE.BufferAttribute(B.I.slice(0,B.i),1)); return g; }
  // A kept piece, as numbers, back into a shape.
  function unpack(P){ const n=P.p.length, z=P.h.map(v=>v/200), r=P.p.map(v=>v/200), R=Math.max(...r), H=Math.max(...z), w=Array(n).fill(C(P.th/100*R,.015,.3)), x=[], y=[], o=[]; for(let i=0;i<n;i++){ const k=Math.pow(z[i]/Math.max(.01,H),1.6)*P.ln*(.25+R); x.push(Math.cos(P.la)*k); y.push(Math.sin(P.la)*k); o.push(P.ov*Math.sin(Math.min(1,z[i]/H)*3)); } return {z,r,w,T:null,x,y,o,open:!!P.op}; }
  const glowTex=Prop.canvas(64,64,g=>{ g.fillStyle='#000'; g.fillRect(0,0,64,64); const r=g.createRadialGradient(32,32,1,32,32,30); r.addColorStop(0,'rgb(255,200,120)'); r.addColorStop(.3,'rgb(130,66,20)'); r.addColorStop(.65,'rgb(34,13,3)'); r.addColorStop(1,'rgb(0,0,0)'); g.fillStyle=r; g.fillRect(0,0,64,64); }).t; glowTex.magFilter=THREE.LinearFilter;
  const haloMat=new THREE.SpriteMaterial({map:glowTex,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,opacity:.55,fog:false}), coreMat=Prop.glow(0xffb255), core=new THREE.IcosahedronGeometry(1,0);
  const lid=P=>P.t==='bell';
  // A piece to put somewhere: stands on its own foot (a bell, on its mouth). size is
  // metres to a hand. lit puts an ember in what can hold one.
  function piece(P,o={}){ const size=o.size||.2, s=unpack(P), B=WORK; B.clear(); skin(s,P.bits,o.seg||20,B,{jag:P.jg>.3?P.jg:0}); const geo=bake(B), m=material(o), u=m.uniforms, tex=texture(strip(P.col,P.mk)); u.map.value=tex; u.body.value=rgb(P.bc); u.bodyD.value=P.bc==='clear'?.035:G.RODS[P.bc]?.thick?.92:.64; u.fume.value=P.fu||0; u.thick.value=C(P.th/90,.08,.5);
    const mesh=new THREE.Mesh(geo,m), g=new THREE.Group(), H=Math.max(...s.z), R=Math.max(...s.r); mesh.scale.setScalar(size); let y=0; if(lid(P)){ mesh.rotation.x=Math.PI; y=H*size; mesh.position.y=y; } if(!P.ft&&!lid(P)&&!P.op&&P.t!=='creature')mesh.rotation.z=.0; if(P.t==='creature')mesh.position.y=.09*size; if(['float','eye'].includes(P.t)&&o.rest!==false){ mesh.rotation.z=1.15; mesh.position.set(H*size*.42,R*size,0); }
    mesh.renderOrder=3; g.add(mesh); if((P.t==='jar'||P.t==='lamp')&&o.lit!==false){ const e=new THREE.Mesh(core,coreMat), hl=new THREE.Sprite(haloMat); e.scale.setScalar(R*size*.2); e.position.y=(P.t==='jar'?.2*H:.42*H)*size; hl.position.copy(e.position); hl.scale.setScalar(R*size*4.2); hl.renderOrder=4; e.renderOrder=2; g.add(e,hl); u.inner.value=.55; g.userData.ember=e; }
    if(P.crack){ const c=new THREE.Line(new THREE.BufferGeometry().setFromPoints(Array.from({length:9},(_,i)=>{ const f=i/8, k=Math.round(f*(s.z.length-1)), a=.9+Math.sin(i*2.3)*.28; return new V3((Math.cos(a)*s.r[k]*1.02+s.x[k])*size,s.z[k]*size+mesh.position.y*(lid(P)?0:1),(Math.sin(a)*s.r[k]*1.02+s.y[k])*size); })),new THREE.LineBasicMaterial({color:0xe8f4ff,transparent:true,opacity:.8})); c.renderOrder=4; g.add(c); }
    g.userData.glass={mesh,mat:m,tex,geo,H:H*size,R:R*size}; return g; }
  function free(g){ if(!g)return; g.parent?.remove(g); const q=g.userData.glass; if(q){ q.geo.dispose(); q.mat.dispose(); q.tex.dispose(); } g.traverse(c=>{ if(c.isLine){ c.geometry.dispose(); c.material.dispose(); } }); }
  // The same thing flat, for paper: a small picture, kept once drawn.
  const icons=new Map(); function icon(P,w=56,h=64){ const key=(P.id||P.n)+'|'+w+'|'+(P.mk||0)+(P.crack||0)+(P.rib||0); if(icons.has(key))return icons.get(key); const c=document.createElement('canvas'); c.width=w; c.height=h; draw(c.getContext('2d'),P,0,0,w,h); const u=c.toDataURL(); if(icons.size>160)icons.clear(); icons.set(key,u); return u; }
  function draw(g,P,ox,oy,w,h){ const s=unpack(P), px=strip(P.col,P.mk), H=Math.max(...s.z,.1), R=Math.max(...s.r,.1), lim=P.bits.length?1.5:1.12, k=Math.min((h-6)/H/(P.t==='creature'?1.25:1.06),(w-4)/(2*R*lim)), cx=ox+w/2, by=oy+h-3-(P.t==='creature'?6:0), im=g.getImageData(ox,oy,w,h), D=im.data, bc=G.RODS[P.bc]||G.RODS.clear, up=lid(P);
    const dot=(x,y,r,gg,b,a)=>{ x=Math.round(x-ox); y=Math.round(y-oy); if(x<0||y<0||x>=w||y>=h)return; const i=(y*w+x)*4, A=D[i+3]/255, o=a+A*(1-a); for(const [q,v] of [[0,r],[1,gg],[2,b]])D[i+q]=(v*a+D[i+q]*A*(1-a))/Math.max(.001,o); D[i+3]=o*255; };
    const bitsAt=front=>{ for(const b of P.bits){ const z=b.z*(s.z.length-1), a=Math.floor(z), r=s.r[a]*k, y=up?by-(H-s.z[a])*k:by-s.z[a]*k, f=Math.sin(b.a)>-.2; if(f!==front&&b.k!=='wrap')continue; const c=G.RODS[b.c].c, x=cx+Math.cos(b.a)*r, sg=Math.cos(b.a)>=0?1:-1, C3=[c>>16&255,c>>8&255,c&255]; const line=(fn,n,t)=>{ for(let i=0;i<=n;i++){ const [X,Y,q]=fn(i/n); for(let e=-t;e<=t;e++)for(let d=-t;d<=t;d++)if(e*e+d*d<=t*t*(q||1))dot(X+e,Y+d,...C3,.9); } };
        if(b.k==='eye'){ for(let e=-4;e<=4;e++)for(let d=-4;d<=4;d++){ const q=e*e+d*d; if(q<=17)dot(x*.6+cx*.4+e,y+d,...(q<3?[8,6,12]:q<8?C3:[232,226,206]),1); } } else if(b.k==='prunt')line(()=>[x,y],1,2); else if(b.k==='wrap'){ if(front)for(let j=0;j<3;j++)line(q=>[cx+(q*2-1)*r,y+j*3-q*2],Math.ceil(r*2),1); } else if(b.k==='foot'){ if(front)line(q=>[cx+(q*2-1)*s.r[2]*k*1.2,by-1],30,1); }
        else if(b.k==='handle')line(q=>up?[cx+(q*2-1)*3,by-H*k-Math.sin(q*3.14)*7+1]:[cx+sg*(r-1+Math.sin(q*3.14)*.36*k),y+q*.42*H*k*.8],22,1); else if(b.k==='stem')line(q=>[cx+sg*(r+q*.42*k),y-q*.62*k],20,1); else if(b.k==='horn')line(q=>[x+sg*Math.sin(q*1.5)*.3*k,y-q*q*.5*k,1-q*.8],18,2); else line(q=>[x+sg*(Math.sin(Math.min(1.57,q*2.2))*.5+.1*Math.sin(q*9))*k,y+Math.sin(q*4)*.12*k,1-q*.8],26,2); } };
    bitsAt(false); for(let Y=0;Y<=H*k;Y++){ const zz=(up?H-Y/k:Y/k); let i=1; while(i<s.z.length-1&&s.z[i]<zz)i++; const f=C((zz-s.z[i-1])/Math.max(.001,s.z[i]-s.z[i-1]),0,1), r=(s.r[i-1]+(s.r[i]-s.r[i-1])*f)*k, off=(s.x[i])*k, vv=(i-1+f)/(s.z.length-1); for(let X=-Math.floor(r);X<=r;X++){ const n=X/Math.max(1,r), rim=Math.pow(Math.abs(n),5), u=((Math.asin(C(n,-1,1))/3.1416+.5)*.5+.45)%1, t=(Math.min(TH-1,Math.floor(vv*TH))*TW+Math.floor(u*TW))*4, ta=px[t+3]/255, base=ta>0?[px[t],px[t+1],px[t+2]]:[bc.c>>16&255,bc.c>>8&255,bc.c&255], sh=.45+.5*C(.55+n*.45-(vv-.5)*.3,0,1)+rim*.5; const a=ta>.97?.8:ta>0?.88:(P.bc==='clear'?.16:.62)+rim*.6; dot(cx+X+off,by-Y,Math.min(255,base[0]*sh+rim*50),Math.min(255,base[1]*sh+rim*50),Math.min(255,base[2]*sh+rim*60),Math.min(1,a)); if(n>-.68&&n<-.42&&vv>.45&&vv<.72&&r>4)dot(cx+X+off,by-Y,255,244,220,.8); } } bitsAt(true); g.putImageData(im,ox,oy); }
  const pic=(P,w,h)=>'<img alt="" width="'+(w||56)+'" height="'+(h||64)+'" class="glass-pic" src="'+icon(P,w,h)+'">';
  return {material,strip,texture,skin,Bag,bake,unpack,piece,free,icon,pic,draw,rgb,TW,TH,MOOD,glowTex,haloMat,coreMat,core};
})();
