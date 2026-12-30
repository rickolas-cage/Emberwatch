// Every piece of masonry and roofing is told, just before the city is merged,
// what it belongs to: where its wall starts and stops, and which house it is.
// The surface shader does the rest. Roofs are sorted here as well, so that a
// quarter has its own: slate under the citadel, tile round the market, mossy
// shingle in the poor west, a green copper here and there where there is money.
const CELL=12, lots=new Map(), put=(x,z,i)=>{ const k=Math.floor(x/CELL)+','+Math.floor(z/CELL); (lots.get(k)||(lots.set(k,[]),lots.get(k))).push(i); };
CITY_LOTS.forEach((l,i)=>put(l.x,l.z,i));
const h01=(a,b)=>{ const s=Math.sin(a*127.1+b*311.7)*43758.5453; return s-Math.floor(s); };
function lotAt(x,z){ const cx=Math.floor(x/CELL),cz=Math.floor(z/CELL); let best=-1,near=1.35; for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++)for(const q of lots.get((cx+i)+','+(cz+j))||[]){ const l=CITY_LOTS[q],c=Math.cos(l.ry||0),s=Math.sin(l.ry||0),dx=x-l.x,dz=z-l.z, d=Math.max(Math.abs(dx*c-dz*s)/((l.w||8)/2+.6),Math.abs(dx*s+dz*c)/((l.d||8)/2+.6)); if(d<near){ near=d; best=q; } } return best; }
const roofOf=(x,z,id)=>{ const r=Math.hypot(x,z), a=Math.atan2(x,z)/Math.PI, t=h01(id,7.3), t2=h01(id,1.9);
  const home=r<105?'slate':Math.abs(a)<.27?'roof':a>0?(a<.7?'slate':'roof'):(a>-.76?'shingle':'slate'); if(t<(r<125?.16:.05))return 'copper'; return t<.7?home:['roof','slate','shingle'][t2*3|0]; };
const centre=g=>{ if(!g.boundingBox)g.computeBoundingBox(); const b=g.boundingBox; return [(b.min.x+b.max.x)/2,(b.min.z+b.max.z)/2,b]; };
let moved=0, stamped=0;
if(bins.roof){ const keep=[]; for(const g of bins.roof){ const [x,z]=centre(g), l=lotAt(x,z), k=roofOf(x,z,l>=0?l:2000+Math.floor(x/11)*37+Math.floor(z/11)); if(k==='roof')keep.push(g); else { collect(k,g); moved++; } } bins.roof=keep; if(!keep.length)delete bins.roof; }
for(const k of['wall','wall2','brick','stone','roof','slate','shingle','copper','thatch','plaster','rock','marble']){ if(!bins[k])continue; for(const g of bins[k]){ const [x,z,b]=centre(g), l=lotAt(x,z), n=g.attributes.position.count, tall=b.max.y-b.min.y>2.1&&Math.max(b.max.x-b.min.x,b.max.z-b.min.z)>2.4, a=new Int16Array(n*4);
    const foot=Math.round(Math.max(-1600,Math.min(1600,tall&&b.min.y<60?(l>=0?0:b.min.y):l>=0?0:b.min.y>3?-1600:Math.max(b.min.y,-2)))*20), top=tall?Math.round(Math.min(1600,b.max.y)*20):32000, id=Math.round((l>=0?h01(l,3.7):h01(Math.floor(x/14),Math.floor(z/14)))*32767);
    for(let i=0;i<n;i++){ a[i*4]=foot; a[i*4+1]=top; a[i*4+2]=id; a[i*4+3]=l>=0?3:2; } g.setAttribute('aLay',new THREE.BufferAttribute(a,4)); stamped++; } }
// Which window each one is. Nobody has gone to bed on the ground floor, since
// that is where the light on the paving comes from.
const UP=[0,1,1,2,2,3,4,5,6,6,6,7,10,11,0,1], LOW=[0,1,1,2,2,3,4,4,5,10,0,1,11];
for(const g of bins.window||[]){ const [x,z,b]=centre(g), t=h01(x*1.3+b.min.y,z*1.7), odd=h01(z*2.3-b.min.y,x*.9), l=b.min.y<2.6?LOW:UP, pane=odd<.018?8:odd<.034?9:l[Math.floor(t*l.length)], n=g.attributes.position.count, a=new Uint8Array(n*4); for(let i=0;i<n;i++)a[i*4]=pane; g.setAttribute('aPane',new THREE.BufferAttribute(a,4)); }
Object.assign(LOOK.report.surfaces,{roofsMoved:moved,stamped,lots:CITY_LOTS.length});
