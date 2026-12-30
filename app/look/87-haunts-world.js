// Things that move in the dark: knowing the city. Over the first half minute
// the finished roofs and walls are read, a few hundred triangles a frame, for
// two things: how high it is everywhere (a two metre grid, which answers "can
// it be seen from here"), and where exactly a bird or a statue could stand.
const H=LOOK.haunts, {TAU,sin,cos,hyp,max,min,clamp,rnd,any,wrap}=H.kit;
const GN=460, GC=2, GH=GN*GC/2, high=new Float32Array(GN*GN), cell=(x,z)=>{ const i=Math.floor((x+GH)/GC),j=Math.floor((z+GH)/GC); return i<0||j<0||i>=GN||j>=GN?-1:i+j*GN; };
const perches=[], W=H.world={ready:false,perches,high,spires:[]};
const SOFT=/^city-(cloth|linen|sacking|straw|foliage|fire|window|amber|arcane|violetpane|wood|dark)$|sign|stall|lamp|sconce|keg|festoon|banner|lantern|frame|pole|shrub|awning|flame|glow|smoke/;
const add=(x,z,ry,kind,f,y=0)=>perches.push({x,z,y,ry,kind,f,used:false});
// eaves three to a front, the ridge, and the lamps
CITY_FRONTS.forEach((f,i)=>{ const co=cos(f.ry),si=sin(f.ry); for(const u of[-.34,.04,.36]){ const o=f.d*.5+.16; add(f.x+co*f.w*u+si*o,f.z-si*f.w*u+co*o,f.ry,'eave',f); } add(f.x,f.z,f.ry,'ridge',f); f.eave=f.ridge=0; });
for(const l of CITY_LANTERNS)if(!l.removed)add(l.x,l.z,rnd(TAU),'lamp',l);
const head=new Int32Array(GN*GN).fill(-1), next=new Int32Array(perches.length); perches.forEach((p,k)=>{ const c=cell(p.x,p.z); if(c<0){ next[k]=-1; return; } next[k]=head[c]; head[c]=k; });
let jobs=null, at=0, tri=0;
function begin(){ jobs=[]; scene.traverse(o=>{ if(!o.isMesh||o.isInstancedMesh||o.isSkinnedMesh||!/^(city|landmark)-/.test(o.name)||!o.geometry?.index&&!o.geometry?.attributes.position)return; const p=o.geometry.attributes.position; if(!p||p.isInterleavedBufferAttribute)return;
    o.updateMatrixWorld(); const e=o.matrixWorld.elements, flat=Math.abs(e[0]-1)+Math.abs(e[5]-1)+Math.abs(e[12])+Math.abs(e[13])+Math.abs(e[14])<1e-4; if(!flat)return; jobs.push({p:p.array,i:o.geometry.index?.array||null,n:o.geometry.index?o.geometry.index.count:p.count,solid:!SOFT.test(o.name)}); }); }
function survey(ms){ if(W.ready)return; if(!jobs){ begin(); return; } const stop=performance.now()+ms;
  while(at<jobs.length){ const {p,i,n,solid}=jobs[at];
    while(tri<n){ const lim=min(n,tri+900);
      for(;tri<lim;tri+=3){ let a=i?i[tri]:tri,b=i?i[tri+1]:tri+1,c=i?i[tri+2]:tri+2; if(a===b)continue; a*=3;b*=3;c*=3;
        const ay=p[a+1],by=p[b+1],cy=p[c+1]; if(ay<1.6&&by<1.6&&cy<1.6)continue;
        const ax=p[a],az=p[a+2],bx=p[b],bz=p[b+2],cx=p[c],cz=p[c+2], x0=min(ax,bx,cx),x1=max(ax,bx,cx),z0=min(az,bz,cz),z1=max(az,bz,cz); if(x0<-GH||z0<-GH||x1>=GH||z1>=GH)continue;
        const i0=Math.floor((x0+GH)/GC),i1=Math.floor((x1+GH)/GC),j0=Math.floor((z0+GH)/GC),j1=Math.floor((z1+GH)/GC), D=(bz-cz)*(ax-cx)+(cx-bx)*(az-cz), one=i0===i1&&j0===j1;
        for(let j=j0;j<=j1;j++)for(let q=i0;q<=i1;q++){ const g=q+j*GN;
          if(solid){ let y; if(one)y=max(ay,by,cy); else { const px=clamp((q+.5)*GC-GH,x0,x1),pz=clamp((j+.5)*GC-GH,z0,z1); if(Math.abs(D)<1e-5)y=min(max(ay,by),max(by,cy),max(ay,cy)); else { const u=((bz-cz)*(px-cx)+(cx-bx)*(pz-cz))/D,v=((cz-az)*(px-cx)+(ax-cx)*(pz-cz))/D,w=1-u-v; y=u<-.35||v<-.35||w<-.35?0:clamp(u*ay+v*by+w*cy,min(ay,by,cy),max(ay,by,cy)); } } if(y>high[g])high[g]=y; }
          for(let k=head[g];k>=0;k=next[k]){ const P=perches[k]; if(P.x<x0||P.x>x1||P.z<z0||P.z>z1||Math.abs(D)<1e-6)continue; const u=((bz-cz)*(P.x-cx)+(cx-bx)*(P.z-cz))/D,v=((cz-az)*(P.x-cx)+(ax-cx)*(P.z-cz))/D; if(u<-.001||v<-.001||u+v>1.001)continue; const y=u*ay+v*by+(1-u-v)*cy; if(y>P.y)P.y=y; } } }
      if(performance.now()>stop)return; }
    tri=0; at++; }
  finish(); }
const near=new Map(), NC=32;
function finish(){ jobs=null; for(let k=perches.length-1;k>=0;k--){ const p=perches[k]; if(p.y<2.4){ perches.splice(k,1); continue; } if(p.kind==='eave')p.f.eave=max(p.f.eave,p.y); else if(p.kind==='ridge')p.f.ridge=p.y; const c=Math.floor(p.x/NC)+','+Math.floor(p.z/NC); (near.get(c)||near.set(c,[]).get(c)).push(p); }
  // the tall things bats care for: a local top, well above what is about it
  for(let j=8;j<GN-8;j+=2)for(let i=8;i<GN-8;i+=2){ let y=0,X=0,Z=0; for(let a=0;a<2;a++)for(let b=0;b<2;b++){ const v=high[i+a+(j+b)*GN]; if(v>y){ y=v; X=i+a; Z=j+b; } } if(y<19)continue; const x=(X+.5)*GC-GH,z=(Z+.5)*GC-GH, was=W.spires.find(s=>hyp(s.x-x,s.z-z)<34); if(was){ if(y>was.y)Object.assign(was,{x,y,z}); } else W.spires.push({x,y,z}); }
  H.LAMPS=CITY_LANTERNS.filter(l=>l.lit&&!l.removed).map(l=>({x:l.x,z:l.z,y:3.1})); W.ready=true; H.onReady?.(); }
W.survey=survey;
W.top=(x,z)=>{ const c=cell(x,z); return c<0?0:high[c]; };
W.around=(x,z,r0,r1,ok)=>{ const out=[]; for(let i=Math.floor((x-r1)/NC);i<=Math.floor((x+r1)/NC);i++)for(let j=Math.floor((z-r1)/NC);j<=Math.floor((z+r1)/NC);j++)for(const p of near.get(i+','+j)||[]){ const d=hyp(p.x-x,p.z-z); if(d>=r0&&d<=r1&&(!ok||ok(p,d)))out.push(p); } return out; };
// Is there open air between two points? Roofs are read off the grid.
W.clear=(ax,ay,az,bx,by,bz,skip=3)=>{ const d=hyp(bx-ax,bz-az), n=Math.ceil(d/1.6); for(let i=1;i<n;i++){ const k=i/n; if(k*d<1.2||(1-k)*d<skip)continue; if(W.top(ax+(bx-ax)*k,az+(bz-az)*k)>ay+(by-ay)*k+.1)return false; } return true; };
// ---- where the player is, and what they can see
const E=H.eye={x:0,y:0,z:0,fx:0,fy:0,fz:-1};
H.look=()=>{ const e=camera.matrixWorld.elements; E.x=camera.position.x;E.y=camera.position.y;E.z=camera.position.z; const cp=cos(camera.rotation.x); E.fx=-sin(camera.rotation.y)*cp;E.fz=-cos(camera.rotation.y)*cp;E.fy=sin(camera.rotation.x); };
W.facing=(x,y,z)=>{ const a=x-E.x,b=y-E.y,c=z-E.z,l=Math.sqrt(a*a+b*b+c*c)||1; return (a*E.fx+b*E.fy+c*E.fz)/l; };      // 1 dead ahead, about .55 at the edge of the picture
W.sees=(x,y,z,skip)=>W.clear(E.x,E.y,E.z,x,y,z,skip);
W.hidden=(x,y,z)=>W.facing(x,y,z)<.42||!W.sees(x,y,z);
W.ground=(x,z)=>surfaceAt(x,z,E.y-1.7);
W.open=(x,z,r=.5)=>!colliderBlocked(x,z,r);
W.yawTo=(x,z,tx=E.x,tz=E.z)=>Math.atan2(tx-x,tz-z);
// a stretch of street: {x,z,ux,uz,w,len} whose middle is r0..r1 away and to be seen
W.street=(r0,r1,len,o={})=>{ const out=[]; for(const r of ROAD_RECTS){ if(r.len<len+2||E.x<r.minX-r1||E.x>r.maxX+r1||E.z<r.minZ-r1||E.z>r.maxZ+r1)continue; for(let t=len/2+1;t<=r.len-len/2-1;t+=max(5,r.len/24)){ const x=r.x1+r.ux*t,z=r.z1+r.uz*t,d=hyp(x-E.x,z-E.z); if(d<r0||d>r1)continue; const g=W.ground(x,z); if(o.front&&W.facing(x,g+1,z)<o.front)continue; if(!o.blind&&!W.sees(x,g+1.2,z,1))continue; out.push({x,z,ux:r.ux,uz:r.uz,w:r.w,len,road:r}); } }
  return out.length?any(out):null; };
W.route=(a,b)=>{ const p=navFindPath(a[0],a[1],b[0],b[1]); return p?[a,...p]:null; };
// a way walked by its length
W.track=pts=>{ const L=[0]; for(let i=1;i<pts.length;i++)L.push(L[i-1]+hyp(pts[i][0]-pts[i-1][0],pts[i][1]-pts[i-1][1])); const len=L[L.length-1]; return {len,pts,at(s,out={}){ s=clamp(s,0,len); let i=1; while(i<L.length-1&&L[i]<s)i++; const k=(s-L[i-1])/((L[i]-L[i-1])||1),a=pts[i-1],b=pts[i]; out.x=a[0]+(b[0]-a[0])*k; out.z=a[1]+(b[1]-a[1])*k; out.yaw=Math.atan2(b[0]-a[0],b[1]-a[1]); return out; }}; };
// corners taken wide, as anything with weight takes them
W.round=(pts,times=2)=>{ for(;times--;){ const q=[pts[0]]; for(let i=0;i<pts.length-1;i++){ const a=pts[i],b=pts[i+1]; q.push([a[0]*.75+b[0]*.25,a[1]*.75+b[1]*.25],[a[0]*.25+b[0]*.75,a[1]*.25+b[1]*.75]); } q.push(pts[pts.length-1]); pts=q; } return pts; };
W.windows=f=>{ const co=cos(f.ry),si=sin(f.ry),out=[]; for(const w of CITY_WINDOWS){ const dx=w.x-f.x,dz=w.z-f.z; if(Math.abs(dx)+Math.abs(dz)>f.w+f.d||w.y===undefined)continue; const u=dx*co-dz*si,v=dx*si+dz*co; if(Math.abs(u)<f.w*.55&&Math.abs(v-f.d*.5)<.6&&Math.abs(wrap(w.ry-f.ry))<.2)out.push({x:w.x,y:w.y,z:w.z,ry:w.ry,u}); } return out.sort((a,b)=>Math.round(a.y-b.y)||a.u-b.u); };
// ---- when to keep out of the way
H.away=()=>!!activeInterior||Math.abs(player.x)>M*.5-6||Math.abs(player.z)>M*.5-6||player.y>70;
H.busy=()=>{ if(H.away()||anyOverlayOpen())return true; const X=window.EMBER?.life; if(!X)return false; try{ return X.Arenas?.here()!=='street'||X.Foes?.list.some(f=>f.hp>0&&hyp(f.x-player.x,f.z-player.z)<60)||!!X.Ext?.isBusy()||!!X.Festival?.crowded()||!!X.Tarry?.night.v; }catch{ return false; } };
