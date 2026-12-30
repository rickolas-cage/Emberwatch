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
  // hp, dmg, speed, reach, see: as they say. wind: how long a plain blow is held up.
  // poise: how much of a beating before it loses its footing. guards: how often it
  // has its guard up in time. keeps: the distance it likes. moves: what it can do.
  //   [name, seconds held up, share of dmg, reach, tell, more]
  // tell a: can be blocked. r: goes through a block, so be elsewhere. v: comes from
  // over there. more: how the arm goes (as), leap (metres covered), from and to
  // (the distance it is tried at), ring (hits all round it), then (what follows),
  // rest (how long it is open afterwards), odds, shove, shot.
  const FOES={
    gnawer: {name:'gnawer',          hp:10, dmg:5, speed:7.4,reach:1.1,wind:.35,see:9, from:1,odds:9, run:true,pack:2,cost:1.2,poise:.1,small:true,
      moves:[['bite',.34,1,1.1,'a',{as:'leap',leap:1.7,to:2.6,rest:.6}]]},
    drowned:{name:'drowned man',     hp:44, dmg:11,speed:3.7,reach:1.7,wind:.62,see:10,from:1,odds:10,body:true,poise:2.3,
      moves:[['claw',.62,1,1.8,'a',{as:'over',odds:3}],['clutch',.95,1.35,1.5,'r',{as:'grab',leap:2.6,from:1.4,to:3.8,rest:1.1,odds:1.4,holds:true}]]},
    choir:  {name:'chorister',       hp:34, dmg:0, speed:0,  reach:9,  wind:1,  see:14,from:3,odds:5, sings:true,poise:1},
    sexton: {name:'under-sexton',    hp:88, dmg:20,speed:3.2,reach:2.1,wind:.85,see:9, from:3,odds:5, body:true,has:'relic',cost:1.8,poise:4,
      moves:[['spade',.85,1,2.2,'a',{as:'over',odds:3}],['reap',.72,.75,2.5,'a',{as:'side',shove:5,odds:2}],['earth',.6,0,5.5,'v',{as:'throw',shot:'dirt',from:2.4,to:6,odds:1.2}]]},
    glazed: {name:'glazed watchman', hp:70, dmg:17,speed:5.7,reach:2.6,wind:.6, see:13,from:5,odds:6, body:true,has:'halberd',poise:3.2,guards:.5,dry:true,
      moves:[['point',.55,1,3.1,'a',{as:'thrust',leap:.9,to:3.7,odds:3}],['sweep',.8,1.2,2.8,'a',{as:'side',shove:4,odds:2}],['drop',.95,1.5,2.7,'r',{as:'over',leap:1.4,from:1.8,to:4.2,rest:1,odds:1.2}]]},
    founder:{name:'bell-founder',    hp:125, dmg:27,speed:4.3,reach:2.3,wind:.8, see:12,from:7,odds:6, body:true,has:'bellshard',cost:1.8,poise:6.2,
      moves:[['swing',.78,.95,2.5,'a',{as:'side',shove:5,odds:3}],['pour',1.05,1.3,3.1,'r',{as:'slam',ring:3.1,rest:1.05,odds:1.6}],['rush',.8,.9,1.8,'a',{as:'ram',leap:5.5,from:3.2,to:7.5,shove:7,odds:2}]]},
    underbell:{name:'the Under-Bell',tall:2.7,wide:.95,hp:440,dmg:24,speed:4.2,reach:3.0,wind:.95,see:40,from:99,odds:0,boss:true,poise:18,dry:true,
      moves:[['stroke',.9,1,3.2,'a',{as:'side',shove:6,odds:3}],['drop',1.2,1.25,4.4,'r',{as:'slam',ring:4.4,rest:1.2,odds:1.8}],['swing out',.95,.9,2.4,'a',{as:'ram',leap:6.5,from:4,to:10,shove:8,odds:2}],['knell',1.5,0,8,'v',{as:'call',knell:true,from:3,to:12,odds:1,rest:.9}]]},
    bottler:{name:'man with bottles',hp:32, dmg:9, speed:4.7,reach:1.6,wind:.5, see:15,from:1,odds:4, body:true,keeps:7,poise:1.5,
      moves:[['bottle',.72,1,13,'v',{as:'throw',shot:'bottle',from:3,to:13,rest:.7,odds:4}],['shove',.5,.6,1.7,'a',{as:'thrust',shove:6,to:1.9}]]},
    doorman:{name:'doorman',         hp:72, dmg:15,speed:3.5,reach:1.9,wind:.7, see:10,from:2,odds:4, body:true,cost:1.5,poise:3.8,door:3,
      moves:[['answer',.72,1,1.7,'a',{as:'ram',leap:3,from:1.2,to:4.4,shove:8,rest:1.15,odds:3}],['slam',.8,1.2,2.1,'a',{as:'over',rest:1,odds:2}]]},
    paperhound:{name:'hound made of final demands',hp:28,dmg:9,speed:8.2,reach:1.2,wind:.4,see:14,from:3,odds:4,run:true,pack:1,cost:1.3,poise:.8,sheds:'paper',dodges:.3,small:true,
      moves:[['pounce',.46,1,1.2,'a',{as:'leap',leap:4.2,from:1.7,to:5,rest:.75,odds:3}],['snap',.32,.7,1.3,'a',{as:'leap',leap:.8,to:1.7}]]},
    crier:  {name:'parish crier',    hp:40, dmg:4, speed:4.4,reach:1.4,wind:1.7,see:16,from:4,odds:2.6,body:true,keeps:9,poise:1.2,
      moves:[['oyez',1.7,0,20,'v',{as:'call',calls:2,from:0,to:18,rest:1.2,again:13,odds:3}],['bawl',.7,.6,4.4,'r',{as:'call',knell:true,shove:7,to:4,odds:2,again:4}]]},
    wick:   {name:'wick',            hp:32, dmg:14,speed:6.1,reach:1.5,wind:.5, see:13,from:6,odds:4, poise:1.2,sheds:'wax',flares:true,
      moves:[['touch',.55,1,1.5,'r',{as:'grab',leap:2.4,to:3.6,rest:.7,burns:2}]]},
    lintel: {name:'lintel',          tall:2.5,wide:.6,hp:175,dmg:30,speed:3,  reach:2.5,wind:.9, see:11,from:7,odds:3.4,cost:2,poise:10,sheds:'stone',sort:{cut:.6,pierce:.55,blunt:1.15},heavy:true,has:'relic',body:true,nocut:true,
      moves:[['swat',.85,.85,2.7,'a',{as:'side',shove:8,odds:3}],['settle',1.15,1.25,3.5,'r',{as:'slam',ring:3.5,rest:1.3,odds:2}],['coping',1,.8,14,'v',{as:'throw',shot:'stone',from:5,to:14,odds:2}]]},
    // and four that came up with the damp
    lout:   {name:'culvert lout',    tall:1.85,wide:.55,hp:96,dmg:19,speed:4.1,reach:2.1,wind:.8,see:11,from:2,odds:4,body:true,cost:1.7,poise:4.6,
      moves:[['pipe',.82,1,2.3,'a',{as:'over',shove:4,odds:3}],['backhand',.66,.75,2.2,'a',{as:'side',shove:7,odds:2}],['both hands',1.1,1.3,2.7,'r',{as:'slam',ring:2.7,rest:1.2,odds:1.2}]]},
    lodger: {name:'slow lodger',     tall:1.75,wide:.7,hp:130,dmg:17,speed:1.5,reach:1.9,wind:.9,see:9,from:3,odds:2.6,cost:1.8,poise:9,sort:{cut:.5,pierce:.6,blunt:1.3},heavy:true,has:'relic',body:true,nocut:true,
      moves:[['bump',.95,1,1.9,'a',{as:'ram',leap:1.9,to:3.4,shove:8,rest:1.3,odds:3}],['settle',1.2,1.2,2.8,'r',{as:'slam',ring:2.8,rest:1.4,odds:1.5}],['spit',.8,0,7,'v',{as:'throw',shot:'dirt',from:2.6,to:7,odds:1.4}]]},
    parson: {name:'damp parson',     tall:1.95,hp:40,dmg:9,speed:2.7,reach:1.6,wind:.8,see:10,from:1,odds:4,poise:1.8,
      moves:[['blessing',1.1,1,2.6,'r',{as:'slam',ring:2.6,rest:1.3,odds:3}],['lesson',.6,.8,1.7,'a',{as:'over',odds:2}]]},
    trunk:  {name:'left luggage',    tall:1.05,wide:.5,hp:48,dmg:16,speed:4.6,reach:1.4,wind:.5,see:2.7,from:2,odds:2.2,cost:1.3,poise:3,still:true,sheds:'wood',sort:{pierce:.7},has:'relic',body:true,nocut:true,
      moves:[['bite',.5,1,1.4,'a',{as:'leap',leap:2.6,to:3.6,rest:.95,odds:3}],['snap',.34,.6,1.5,'a',{as:'leap',leap:.6,to:1.6,odds:2}]]},
    // and what walks about upstairs
    cutthroat:{name:'cutthroat',     hp:54, dmg:11,speed:5.6,reach:1.8,wind:.5, see:22,from:99,odds:0,body:true,street:true,poise:2,craven:.3,dodges:.22,
      moves:[['stab',.5,1,1.9,'a',{as:'thrust',leap:.5,odds:3}],['twice',.52,.65,1.9,'a',{as:'side',then:'stab2',odds:2}],['stab2',.24,.75,1.9,'a',{as:'thrust',leap:.6,odds:0}],['lunge',.62,1.3,1.6,'r',{as:'thrust',leap:3,from:2,to:4.4,rest:1,odds:1.3}]]},
    glove:  {name:'man in grey gloves',hp:74,dmg:14,speed:5.2,reach:1.9,wind:.5,see:24,from:99,odds:0,body:true,street:true,nocut:true,poise:3,guards:.4,dodges:.12,
      moves:[['left',.42,.6,1.9,'a',{as:'thrust',then:'right',odds:3}],['right',.28,.8,1.9,'a',{as:'side',then:'boot',odds:0}],['boot',.5,.9,2.1,'r',{as:'kick',shove:8,rest:1,odds:1}]]},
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
    // One room, one big one. Anything standing next to it is only keeping it company.
    const pool=Object.keys(FOES).filter(k=>FOES[k].odds&&FOES[k].from<=depth); let budget=3.4+depth*1.5; rooms.slice(1).forEach(q=>{ const n=r()<.2?0:1+(r()<.3+depth*.05?1:0); let big=false; for(let k=0;k<n&&budget>0;k++){ const id=L.weighted(big?pool.filter(f=>(FOES[f].cost||1)<1.5):pool,r,f=>FOES[f].odds*(FOES[f].from>=depth-2?1.5:1)); const p=free(q); if(!p)continue; const pack=FOES[id].pack?FOES[id].pack+Math.floor(r()*2):1; for(let m=0;m<pack;m++)foes.push({k:id,x:p.x+(m%2)*.35,y:p.y+(m>1?.35:0)}); big=big||(FOES[id].cost||1)>=1.5; budget-=FOES[id].cost||1; } });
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
    if(r()<.012+d*.005)out.push([L.pick(['cudgel','cleaver','boathook','handbow'],r),1]); if(r()<.05)out.push(r()<.5?['throwknife',2]:['bolt',3]);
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
