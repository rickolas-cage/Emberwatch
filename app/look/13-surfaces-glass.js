// Windows and water. Every lit window in the city was the same card. There is
// now a sheet of twelve: plain quarries and diamonds, curtains, somebody
// standing there, bottles on a sill, a last candle, a house that has gone to
// bed, a pane with a stone through it, and a few that burn violet or green for
// reasons of their own. Which one a window gets is settled when the city is
// laid (49-surfaces-lay); one that was never told is the plain kind.
const W=40, H=56, COLS=4, ROWS=3, cv=(a,b)=>{ const s=Math.sin(a*91.7+b*47.3)*9137.13; return s-Math.floor(s); };
const mixc=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t], clamp=(v,a=0,b=1)=>v<a?a:v>b?b:v;
const GLOWS={ warm:[[70,22,10],[196,96,30],[255,190,92],[255,236,172]], rose:[[58,16,16],[170,62,38],[240,142,82],[255,214,160]], candle:[[14,10,18],[52,24,20],[168,78,26],[255,196,104]], night:[[8,11,24],[16,22,44],[30,42,76],[84,108,158]],
  violet:[[30,12,58],[92,46,168],[166,112,244],[232,206,255]], green:[[8,34,22],[28,104,58],[96,196,104],[214,250,170]], bare:[[70,70,76],[150,150,156],[214,214,218],[255,255,255]] };
const tone=(name,v)=>{ const g=GLOWS[name], u=clamp(v)*3, k=Math.min(2,Math.floor(u)); return mixc(g[k],g[k+1],u-k); };
// one window, at u and v of 0 to 1 from the bottom left
const cell={ glow:'warm', lead:'rect', cx:.5, cy:.62, spread:.95, low:.3 };
const has=(...c)=>(u,v)=>c.some(f=>f(u,v)), ball=(x,y,r,q=1)=>(u,v)=>((u-x)/r)**2+((v-y)*H/W/r/q)**2<1, slab=(x0,x1,y0,y1)=>(u,v)=>u>x0&&u<x1&&v>y0&&v<y1, wedge=(x,y0,y1,w)=>(u,v)=>v>y0&&v<y1&&Math.abs(u-x)<w*(y1-v)/(y1-y0);
const CELLS=[ {}, {lead:'diamond',cy:.5}, {curtain:.3,low:.4,cy:.45}, {glow:'rose',shade:has(ball(.6,.52,.13,1.15),ball(.6,.1,.27,1.15)),cy:.7},
  {lead:'diamond',shade:has(slab(.16,.27,0,.24),slab(.19,.24,.2,.32),slab(.4,.55,0,.16),slab(.72,.8,0,.28),slab(.745,.775,.2,.36))}, {glow:'candle',cx:.34,cy:.2,spread:.42,low:.12,shade:slab(.31,.37,0,.12)}, {glow:'night',cx:.1,cy:1,spread:1.1,low:.2,lead:'diamond'}, {glow:'night',cx:.8,cy:.9,spread:1.2,low:.15,hole:true},
  {glow:'violet',lead:'diamond',cy:.5}, {glow:'green',lead:'round',cy:.4}, {shutter:true,cy:.5}, {glow:'rose',lead:'diamond',shade:has(ball(.42,.42,.12,1.2),ball(.42,.02,.26,1.2),wedge(.42,.46,.82,.17),slab(.2,.64,.45,.49)),cy:.72} ];
function paintCell(d,stride,ox,oy,o,seed){ o={...cell,...o};
  for(let y=0;y<H;y++)for(let x=0;x<W;x++){ const u=(x+.5)/W, v=(y+.5)/H; let quarry, edge;
    if(o.lead==='diamond'){ const a=(x+y*.72)/8, b=(x-y*.72+400)/8; quarry=Math.floor(a)*7+Math.floor(b)*31; edge=Math.min(a-Math.floor(a),b-Math.floor(b))*8<1.05; }
    else if(o.lead==='round'){ const a=(x-2)%9-4.5, b=(y-2)%9-4.5, r=Math.hypot(a,b); quarry=Math.floor((x-2)/9)*7+Math.floor((y-2)/9)*31; edge=r>4.1; }
    else { quarry=Math.floor(x/9)*7+Math.floor(y/9)*31; edge=(x+1)%9===0||(y+1)%9===0; }
    const uneven=cv(quarry,seed), ripple=cv(Math.floor(x/2)+quarry,Math.floor(y/2)+seed)-.5, r=Math.hypot((u-o.cx)*.8,v-o.cy)/o.spread;
    let k=o.low+(1-o.low)*clamp(1-r*1.05)+(uneven-.5)*.26+ripple*.07; let c;
    if(o.curtain){ const w=o.curtain+.06*Math.sin(v*5+1), e=Math.min(u,1-u); if(e<w)k=k*.52*(.8+.28*Math.sin(e*70)); if(v>.86)k*=.6; }
    if(o.shade&&o.shade(u,v))k=k*.22+.03; c=tone(o.glow,k); if(o.glow==='bare')c=[c[0],c[0],c[0]];
    if(o.hole){ const a=Math.atan2(v-.42,u-.3), q=Math.hypot((u-.3)*W,(v-.42)*H); if(q<6.5+2.6*Math.sin(a*5+1)){ c=[5,6,12]; edge=false; } }
    if(o.shutter){ const leaf=u<.4||u>.6; if(leaf){ const s=(y%7)/7; c=mixc([26,17,14],[74,48,34],s*.8+.1*uneven); edge=false; } }
    if(edge)c=mixc(c,[16,12,14],.82);
    const post=Math.abs(x-W/2+.5)<1.6||Math.abs(y-Math.round(H*.6))<1.6, rim=x<3||y<3||x>=W-3||y>=H-3; if(!o.shutter&&post||rim)c=rim&&(x===2||y===2)?[58,40,30]:[30,20,17];
    const i=((oy+y)*stride+ox+x)*4; d[i]=c[0]; d[i+1]=c[1]; d[i+2]=c[2]; d[i+3]=255; } }
const glass=(data,w,h)=>{ const t=new THREE.DataTexture(data,w,h); t.colorSpace=THREE.SRGBColorSpace; t.magFilter=THREE.LinearFilter; t.minFilter=THREE.LinearMipmapLinearFilter; t.generateMipmaps=true; t.anisotropy=4; t.needsUpdate=true; return t; };
const one=(o,s)=>{ const d=new Uint8Array(W*H*4); paintCell(d,W,0,0,o,s); return glass(d,W,H); };
{ const d=new Uint8Array(W*COLS*H*ROWS*4); CELLS.forEach((o,i)=>paintCell(d,W*COLS,(i%COLS)*W,Math.floor(i/COLS)*H,o,i*3.1+1)); const sheet=glass(d,W*COLS,H*ROWS), m=MATS.window;
  m.map=m.emissiveMap=sheet; m.color.setHex(0xffffff); m.emissive.setHex(0xffffff);
  m.onBeforeCompile=s=>{ s.vertexShader='attribute vec4 aPane;\n'+s.vertexShader.replace('#include <uv_vertex>',`#include <uv_vertex>\n  vMapUv=(vMapUv+vec2(mod(aPane.x,${COLS}.0),floor(aPane.x/${COLS}.0+.01)))/vec2(${COLS}.0,${ROWS}.0); vEmissiveMapUv=vMapUv;`); };
  m.customProgramCacheKey=()=>'surface-window'; m.needsUpdate=true; }
const bare=one({glow:'bare',lead:'diamond',low:.42},5); for(const k of['violetpane','nightpane'])if(MATS[k]){ MATS[k].map=MATS[k].emissiveMap=bare; MATS[k].needsUpdate=true; }
{ const dim=one({glow:'night',lead:'diamond',cx:.2,cy:.95,spread:1.1,low:.24},9); MATS.leadglass=new THREE.MeshStandardMaterial({map:dim,emissive:0xffffff,emissiveMap:dim,emissiveIntensity:.35,roughness:.22,metalness:0}); }

// Water: a few broad ripples cut into flat bands of colour, cloud lying in it,
// and small hard glints on the side toward the moon.
const RIPPLES=`
uniform float uTime; uniform float uFlow; uniform sampler2D uNz;
uniform vec3 uDeep; uniform vec3 uSky; uniform vec3 uGlint; uniform vec3 uMoon;
varying vec3 vWorld; varying vec2 vUv;
#include <fog_pars_fragment>
void main(){
  vec2 p=vWorld.xz, run=vec2(vUv.x*.35,vUv.y*.9-uTime*.13);
  vec4 a=mix(texture2D(uNz,p/13.0+uTime*vec2(.006,.009)),texture2D(uNz,run),clamp(uFlow,0.0,1.0)*.8), b=texture2D(uNz,p.yx/5.1-uTime*vec2(.013,.007)), c=texture2D(uNz,p/2.3+uTime*vec2(.02,-.016));
  vec3 n=normalize(vec3((a.g-.5)*.34+(b.r-.5)*.3+(c.g-.5)*.16,1.0,(a.b-.5)*.34+(b.g-.5)*.3+(c.r-.5)*.16));
  vec3 view=normalize(cameraPosition-vWorld), r=reflect(-view,n);
  float fres=pow(1.0-max(dot(n,view),0.0),3.0), cloud=smoothstep(.4,.8,texture2D(uNz,r.xz/(abs(r.y)+.2)*.13+uTime*.0012).r), band=a.g*.45+b.r*.35+c.g*.2; band=floor(band*9.0+.5)/9.0;
  vec3 col=mix(uDeep*(.7+band*1.1),uSky*(.55+2.3*cloud)*(.75+band*.5),.16+fres*.84);
  float glint=smoothstep(.985,.996,dot(n,normalize(uMoon+view)));
  col+=uGlint*glint*.95+uSky*step(.655,band)*.5;
  gl_FragColor=vec4(col,.93);
  #include <colorspace_fragment>
  #include <fog_fragment>
}`;
for(const m of WATER_MATERIALS){ m.uniforms.uNz={value:LOOK.surfaces.noiseTex}; m.fragmentShader=RIPPLES; m.needsUpdate=true; }
LOOK.surfaces.panes=CELLS.length;
