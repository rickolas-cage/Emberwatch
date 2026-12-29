// ---- underneath the city ------------------------------------------------------------
// Nine courses of it, each cut fresh for each descent. A course is a square of
// tiles, 1 for floor; rooms, passages between them, and one or two loops so that
// there is more than one way to be followed.
L.under=(()=>{
  const N=25, LAST=9;
  const COURSE=[null,
    ['The Drains','What the city says goodbye to.'],['The Lower Drains','Somebody has been sleeping here. Something has been waking them.'],
    ['The Ossuary','They ran out of graveyard in the plague year, and went on being tidy.'],['The Long Ossuary','The shelves have names. Some are yours to be.'],
    ['The Drowned Street','There was a Vaneth before this one. It has kept its shop signs.'],['The Drowned Market','The stalls are laid out. The prices are very old.'],
    ['The Bell Works','They cast it here, and it was no good, and they buried it.'],['The Slag Halls','It is warm. It should not be warm.'],
    ['The Root','You can hear it breathing in.']];
  const FOES={
    gnawer: {name:'gnawer',          hp:10, dmg:5, speed:7.4,reach:1.1,wind:.35,see:9, from:1,odds:9, run:true},
    drowned:{name:'drowned man',     hp:30, dmg:11,speed:3.7,reach:1.7,wind:.62,see:10,from:1,odds:10,body:true},
    choir:  {name:'chorister',       hp:26, dmg:0, speed:0,  reach:9,  wind:1,  see:14,from:3,odds:5, sings:true},
    sexton: {name:'under-sexton',    hp:62, dmg:20,speed:3.2,reach:2.1,wind:.85,see:9, from:3,odds:5, body:true,has:'relic'},
    glazed: {name:'glazed watchman', hp:48, dmg:17,speed:5.7,reach:2.6,wind:.6, see:13,from:5,odds:6, body:true,has:'halberd'},
    founder:{name:'bell-founder',    hp:88, dmg:27,speed:4.3,reach:2.3,wind:.8, see:12,from:7,odds:6, body:true,has:'bellshard'},
    underbell:{name:'the Under-Bell',hp:330,dmg:30,speed:4.2,reach:3.0,wind:.95,see:40,from:99,odds:0,boss:true},
    // and what walks about upstairs
    cutthroat:{name:'cutthroat',     hp:34, dmg:11,speed:5.6,reach:1.8,wind:.5, see:22,from:99,odds:0,body:true,street:true},
    glove:  {name:'man in grey gloves',hp:52,dmg:14,speed:5.2,reach:1.9,wind:.5,see:24,from:99,odds:0,body:true,street:true},
    runner: {name:'thief',           hp:20, dmg:0, speed:8.7,reach:0,  wind:1,  see:14,from:99,odds:0,body:true,street:true,flees:true}
  };
  function make(seed,depth){
    const r=L.rng(L.hash(seed,'under',depth)), g=Array.from({length:N},()=>new Uint8Array(N)), rooms=[];
    const want=7+Math.min(5,Math.floor(depth/2)+Math.floor(r()*3));
    for(let t=0;t<220&&rooms.length<want;t++){ const w=3+Math.floor(r()*4), h=3+Math.floor(r()*4), x=1+Math.floor(r()*(N-w-2)), y=1+Math.floor(r()*(N-h-2));
      if(rooms.some(q=>x<q.x+q.w+1&&q.x<x+w+1&&y<q.y+q.h+1&&q.y<y+h+1))continue;
      rooms.push({x,y,w,h,cx:x+Math.floor(w/2),cy:y+Math.floor(h/2)}); for(let i=x;i<x+w;i++)for(let j=y;j<y+h;j++)g[j][i]=1; }
    const dig=(a,b)=>{ let x=a.cx,y=a.cy; const first=r()<.5; const go=(tx,ty)=>{ while(x!==tx||y!==ty){ if(x!==tx)x+=Math.sign(tx-x); else y+=Math.sign(ty-y); g[y][x]=g[y][x]||2; } }; if(first){ go(b.cx,y); go(b.cx,b.cy); } else { go(x,b.cy); go(b.cx,b.cy); } };
    const tied=[rooms[0]], left=rooms.slice(1); while(left.length){ let best=null; for(const a of tied)for(const b of left){ const d=Math.abs(a.cx-b.cx)+Math.abs(a.cy-b.cy); if(!best||d<best.d)best={a,b,d}; } dig(best.a,best.b); tied.push(best.b); left.splice(left.indexOf(best.b),1); }
    for(let i=0;i<2;i++){ const a=L.pick(rooms,r),b=L.pick(rooms,r); if(a!==b)dig(a,b); }
    // The way on is as far from the ladder as the course allows.
    const start=rooms[0], D=flood(g,start.cx,start.cy); const far=rooms.slice(1).sort((a,b)=>D[b.cy][b.cx]-D[a.cy][a.cx]); const down=depth<LAST?far[0]:null, den=depth===LAST?far[0]:null;
    // Pillars, in rooms with space for them.
    const props=[]; for(const q of rooms){ if(q.w>=5&&q.h>=5&&r()<.6){ for(const [i,j] of [[1,1],[q.w-2,1],[1,q.h-2],[q.w-2,q.h-2]])props.push({k:'pillar',x:q.x+i,y:q.y+j}); } }
    const taken=new Set([start.cx+','+start.cy,down?down.cx+','+down.cy:'']); props.forEach(p=>taken.add(p.x+','+p.y));
    const free=q=>{ for(let t=0;t<30;t++){ const x=q.x+Math.floor(r()*q.w),y=q.y+Math.floor(r()*q.h); if(taken.has(x+','+y))continue; taken.add(x+','+y); return {x,y}; } return null; };
    const caches=[], foes=[]; const KIND=depth<3?['heap','sack','grate']:depth<5?['niche','niche','heap']:depth<7?['stall','sack','chest']:['crucible','chest','heap'];
    rooms.forEach((q,i)=>{ if(q===start)return; const n=1+(r()<.55?1:0)+(q===far[1]?1:0); for(let k=0;k<n;k++){ const p=free(q); if(p)caches.push({i:caches.length,...p,k:L.pick(KIND,r),good:q===far[1]&&k===0}); } });
    const pool=Object.keys(FOES).filter(k=>FOES[k].odds&&FOES[k].from<=depth); let budget=3.4+depth*1.5; rooms.slice(1).forEach(q=>{ const n=r()<.2?0:1+(r()<.3+depth*.05?1:0); for(let k=0;k<n&&budget>0;k++){ const id=L.weighted(pool,r,f=>FOES[f].odds*(FOES[f].from>=depth-2?1.5:1)); const p=free(q); if(!p)continue; const pack=id==='gnawer'?2+Math.floor(r()*2):1; for(let m=0;m<pack;m++)foes.push({k:id,x:p.x+(m%2)*.35,y:p.y+(m>1?.35:0)}); budget-=id==='gnawer'?1.2:id==='sexton'||id==='founder'?1.8:1; } });
    if(den)foes.push({k:'underbell',x:den.cx,y:den.cy});
    const torches=rooms.filter(q=>q!==start&&r()<.4).map(q=>({x:q.cx,y:q.y,c:depth>6?1:0}));
    return {N,depth,seed,g,rooms,start:{x:start.cx,y:start.cy},down:down&&{x:down.cx,y:down.cy},den:den&&{x:den.cx,y:den.cy},caches,foes,props,torches};
  }
  function flood(g,x,y){ const D=g.map(row=>Array(row.length).fill(-1)), q=[[x,y]]; D[y][x]=0; for(let i=0;i<q.length;i++){ const [a,b]=q[i]; for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]]){ const u=a+dx,v=b+dy; if(g[v]?.[u]&&D[v][u]<0){ D[v][u]=D[b][a]+1; q.push([u,v]); } } } return D; }
  // What a heap has in it. Deeper is better, and stranger.
  function cache(lv,c){
    const r=L.rng(L.hash(lv.seed,'cache',lv.depth,c.i)), d=lv.depth, out=[]; let coin=r()<.55?Math.round((2+r()*6)*(1+d*.42)):0;
    const luck=r()+(c.good?.32:0)+d*.022, relics=Object.keys(L.RELICS);
    if(luck>1.065-d*.056)out.push([L.weighted(relics,r,id=>L.RELICS[id].odds*Math.pow(L.RELICS[id].base/60,Math.min(.9,(d-1)*.11))),1]);
    if(r()<.03+d*.02)out.push([L.weighted(Object.keys(L.DEEP),r,id=>id==='kingtooth'?(d>5?1:0):id==='underlily'?(d>2?2:0):id==='wetpage'?3:4),1]);
    if(r()<.03+d*.008)out.push(['o_'+L.weighted(Object.keys(L.ORGANS),r,id=>L.ORGANS[id].odds*(L.ORGANS[id].base>50?1+d*.2:1)),1]);
    if(r()<.3)out.push([L.pick(['lampoil','bandage','lampoil','tallow','cider','picks'],r),1]);
    if(r()<.012+d*.005)out.push([L.pick(['cudgel','cleaver','boathook'],r),1]);
    if(c.good&&r()<.05+d*.02)out.push([d>6&&r()<.5?'bellhammer':d>3&&r()<.4?'bellmask':'pigmask',1]);
    if(c.good&&!out.length)coin+=Math.round(14+d*16);
    // Twice in one day there is less, because the one who was here before you was you.
    const wear=Math.pow(.45,lv.worn||0); return {coin:Math.round(coin*wear),items:wear<1?out.filter(()=>r()<wear):out};
  }
  // How long a can lasts, in breaths, and the stub everybody starts with.
  const OIL=95, STUB=70;
  // Where a rope still hangs: every third course, once you have stood on it.
  const landings=()=>[1,4,7].filter(d=>d===1||(S.deep||0)>=d);
  return {N,LAST,COURSE,FOES,OIL,STUB,make,flood,cache,landings};
})();
