// ---- the street, talking to itself -----------------------------------------------------------
// Things heard and mostly not seen: a crier at the well, a dog two streets off and the
// dog that disagrees with it, somebody's shutter, bolts going home at the start of the
// Still Hours, and after that, if you stand close enough to a wall, snoring. Each comes
// from a place, and the place is a real one: a door, a roof, a person, a gutter.
const Voices=(()=>{
  const out_=new Set(), on_=()=>on()&&S.music&&S.music.street!==false&&Music.running();
  // One of them, once. o: how loud, how far it carries, through a wall or not.
  function play(id,at,o={}){ const I=L.tones.INST[id]; if(!I||!I.cry||!Music.running()||out_.size>7)return false; const s=Music.get(id,0,Math.floor(Math.random()*3)); if(!s)return false; const X=P.sound, c=X.ctx, src=c.createBufferSource(), g=c.createGain(), lp=c.createBiquadFilter(), w=c.createGain(); let p=null; src.buffer=s.b; src.playbackRate.value=(o.rate||1)*(.94+Math.random()*.12); g.gain.value=o.v??.4; lp.type='lowpass'; lp.frequency.value=o.lp||9000; w.gain.value=o.room??.35; src.connect(lp); lp.connect(g); if(at){ p=P.soundPanner(at.x,at.y??1.6,at.z,o.ref||5,o.roll||1.1,true); g.connect(p); p.connect(X.master); } else g.connect(X.master); g.connect(w); const far=at?Math.min(1,(o.ref||5)/Math.max(1,dist(at.x,at.z))):1; w.gain.value*=Math.sqrt(far); w.connect(X.verb); src.start(c.currentTime+(o.in||0)); const n={}; out_.add(n); src.onended=()=>{ out_.delete(n); for(const q of [src,lp,g,w,p])if(q)q.disconnect(); }; return true; }
  const r=Math.random, about=(d0,d1,y=1.6)=>{ const a=r()*6.283, d=d0+r()*(d1-d0); return {x:player.x+Math.cos(a)*d,y,z:player.z+Math.sin(a)*d}; };
  // A door so far away: tried for, not searched for.
  function door(d0,d1,fits){ const D=World.inside; for(let i=0;i<60;i++){ const d=D[r()*D.length|0], q=dist(d.x,d.z); if(q>=d0&&q<=d1&&(!fits||fits(d)))return d; } return null; }
  let close=[], closeAt=-9; function doors(){ if(P.now()-closeAt>2.5){ closeAt=P.now(); close=World.inside.filter(d=>Math.abs(d.x-player.x)<16&&Math.abs(d.z-player.z)<16); } return close; }
  // What the crier has to say is true. It is the only thing about him that is.
  function news(){ const c=L.calendar(S.day), n=L.calendar(S.day+1), rows=Object.keys(L.GOODS).filter(g=>L.GOODS[g].cat!=='contraband').map(g=>{ const h=S.mk.hist[g]||[0,0]; return [g,h[h.length-1]-(h[h.length-2]??0)]; }).sort((a,b)=>Math.abs(b[1])-Math.abs(a[1]))[0], price=rows?L.cap(L.market.nameOf(rows[0]))+(rows[1]>=0?' is UP. ':' is DOWN. '):''; return '“Day '+S.day+', and all of it bad. '+price+(c.name?'Tonight, '+c.name+'. ':n.name?'Tomorrow, '+n.name+'. ':'Nothing is on tonight. ')+(S.debt.amt>0&&S.debt.due-S.day<=1?'And the Assay is collecting.”':'That is the news.”'); }
  let said=-1; const well=E.market.well;
  // [how often in seconds, when, what]. Each keeps its own time.
  const LOT=[
    {every:[46,40],when:w=>w<2&&dist(well.x,well.z)<95,go(){ const at={x:well.x-4,y:1.9,z:well.z-5}; play('crier',at,{v:.62,ref:9,room:.5}); if(dist(at.x,at.z)<26&&said!==S.tick){ said=S.tick; say(news(),6500); } }},
    {every:[13,16],when:(w,h)=>h&&w!==2,go(w,h){ const at={x:h.dx+(r()-.5)*6,y:1.6,z:h.dz+(r()-.5)*6}; play(r()<.62?'laugh':r()<.5?'murmur':'cheer',{x:h.x,y:1.6,z:h.z},{v:.4,lp:900,ref:6}); if(w===3&&r()<.4)play('drunk',at,{v:.4,ref:5,in:1.5}); }},
    {every:[9,9],when:w=>w!==2,go(){ // two people standing together have something to say
      let a=null; for(const v of E.villagers){ if(v.indoors||!v.g.visible)continue; const g=v.g.position; if(Math.abs(g.x-player.x)>11||Math.abs(g.z-player.z)>11)continue; if(a&&Math.hypot(a.x-g.x,a.z-g.z)<3.2){ play(r()<.86?'murmur':'laugh',{x:g.x,y:1.6,z:g.z},{v:.24,ref:2.6}); return; } a=g; } }},
    {every:[24,34],when:()=>true,go(w){ const a=about(55,105), n=L.strange()>30&&r()<.5; const b=n?about(18,30):a; if(play('dog',b,{v:.6,ref:14,room:.6})&&r()<.6){ const o=about(60,110); play('dog',o,{v:.5,ref:14,rate:.8,in:1.3+r()*1.5,room:.6}); } }},
    {every:[38,50],when:w=>w>1,go(){ const d=door(12,34); if(d)play(r()<.6?'cat':'row',{x:d.x,y:5.5,z:d.z},{v:.4,ref:7}); }},
    {every:[22,30],when:()=>true,go(w){ const d=door(8,30); if(d)play('shutter',{x:d.x,y:3.4,z:d.z},{v:.34+st().rain*.2,ref:6}); }},
    {every:[4,5],when:(w)=>w===2&&P.watchClock().k<.09,go(){ const d=door(3,26,q=>q.kind!=='shop'||r()<.5); if(d)play('bolt',{x:d.x,y:1.2,z:d.z},{v:.5,ref:5}); }},
    {every:[3.8,1.4],when:w=>w===2||w===3&&P.watchClock().k>.8,go(){ const d=doors().filter(q=>q.kind!=='shop'&&!q.vacant&&!q.venue&&dist(q.x,q.z)<8&&L.unit(S.seed,'snore',q.key)<.34).sort((a,b)=>dist(a.x,a.z)-dist(b.x,b.z))[0]; if(d)play('snore',{x:d.x,y:2.2,z:d.z},{v:.42,ref:2.2,lp:950,rate:.85+L.unit(d.key)*.35,room:.1}); }},
    {every:[30,36],when:w=>w<2,go(){ const a=about(24,48); if(E.onRoad(a.x,a.z,0))play('cart',a,{v:.42,ref:8}); }},
    {every:[52,60],when:w=>w<2&&dist(well.x,well.z)>60,go(){ const d=door(9,36,q=>q.kind==='shop'); if(d)play('wares',{x:d.x,y:1.7,z:d.z},{v:.34,ref:6}); }}
  ], WILD=[{every:[34,40],when:()=>true,go(){ play('owl',about(20,60,7),{v:.4,ref:10,room:.5}); }},{every:[80,90],when:()=>true,go(){ play('howl',about(110,200),{v:.6,ref:26,room:.8}); }}];
  const st=()=>Music.st;
  for(const q of [...LOT,...WILD])q.at=0;
  // ---- gutters. It goes on raining a little, off the roofs, for a few minutes after it stops.
  let wet=0; const spouts=[]; let spoutAt=-9;
  function gutters(t,dt){ const rain=P.rainLevel(); wet=rain>.15?Math.min(1,wet+dt*.05*rain):Math.max(0,wet-dt/210); if(wet<.05||rain>.4)return; if(t-spoutAt>3){ spoutAt=t; for(const s of spouts)s.live=false; let n=0; for(const d of doors()){ if(n>=3)break; if(dist(d.x,d.z)>11)continue; n++; let s=spouts.find(q=>q.key===d.key); if(!s){ s={key:d.key,x:d.x+(L.unit(d.key)-.5)*3,z:d.z+(L.unit(d.key,2)-.5)*3,rate:.7+L.unit(d.key,3)*.7,gap:.5+L.unit(d.key,4)*1.1,at:t}; spouts.push(s); } s.live=true; } for(let i=spouts.length-1;i>=0;i--)if(!spouts[i].live)spouts.splice(i,1); }
    for(const s of spouts)if(t>s.at){ s.at=t+s.gap/(.35+wet*.65)*(.92+r()*.16); play('drop',{x:s.x,y:.3,z:s.z},{v:.2,ref:2,rate:s.rate,room:.2}); } }
  let next=0, warmed=false, last=0;
  P.hooks.frame.push(t=>{ if(t<next&&t>next-2)return; const dt=Math.min(1,t-last); last=t; next=t+.2; if(!on_())return; const q=st(), w=watchId()==='labour'?0:watchId()==='market'?1:watchId()==='still'?2:3; if(!warmed){ warmed=true; for(const id of ['murmur','dog','shutter','laugh','cat','crier','bolt','snore','drop','cart','wares','drunk'])Music.want(id,0,0); }
    if(P.interior()||Arenas.here()!=='street')return; gutters(t,dt); const loud=/chase|fight|toller|giant|pit/.test(Music.where()||''); if(loud)return;
    const h=Music.houses.find(o=>dist(o.dx,o.dz)<38), wild=player.x*player.x+player.z*player.z>400*400; for(const o of wild?WILD:LOT){ if(!o.at||o.at>t+400){ o.at=t+r()*o.every[0]; continue; } if(t<o.at)continue; o.at=t+(o.when(w,h)?o.every[0]+r()*o.every[1]:4+r()*4); if(o.when(w,h)&&out_.size<5)o.go(w,h); } });
  Ext.out.Voices={play,get wet(){ return wet; },set wet(v){ wet=v; },LOT,news};
  return {play};
})();
