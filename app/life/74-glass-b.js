// ---- behind the counter ------------------------------------------------------------------
// Two minutes with the door open. What is on the shelves is yours, or the shop's at
// what it cost; what people will give for it is theirs, and shows in their face.
L.trade=(()=>{
  const C=L.clamp, st=()=>S.glass.trade, PITCH=()=>Math.round(5*(1+L.rank()*.5)), PER_DAY=2, SECS=120;
  const stall=k=>k==='stall', slots=k=>stall(k)?6:9;
  const place=k=>stall(k)?'the pitch by the well':L.property.name(k);
  const door=k=>stall(k)?{ward:'Cinder Market'}:W.door(k);
  // How much money walks past in a day. It has other things to spend itself on.
  const pool=k=>Math.round((stall(k)?30*(1+L.rank()*.45):L.property.takings(k)*1.7+16)*(1+st().rep*.004));
  const left=()=>{ const t=st(); return Math.max(0,PER_DAY-(t.day===S.day?t.n:0)); };
  const share=()=>[1,.55][PER_DAY-left()]??0;
  // What there is to put out. src: sat, stash, own (the shop's, at cost), glass.
  function goods(k){ const out=[], D=stall(k)?null:S.deeds[k]; for(const p of L.glass.crate())out.push({src:'glass',pid:p.id,n:1}); if(D)for(const p of L.glass.where('home:'+k))out.push({src:'glass',pid:p.id,n:1});
    for(const id in S.sat){ const it=L.item(id); if(!it||it.cat==='tool'||it.cat==='organ')continue; out.push({src:'sat',id,n:S.sat[id]}); } if(D)for(const id in D.stash||{}){ const it=L.item(id); if(it&&it.cat!=='tool'&&it.cat!=='organ')out.push({src:'stash',id,n:D.stash[id]}); }
    if(D)for(const id of L.SHOP_GOODS[door(k).trade_]||[])out.push({src:'own',id,n:12}); return out; }
  const piece=q=>q.src==='glass'?L.glass.get(q.pid):null;
  const name=q=>q.src==='glass'?(piece(q)?.n||'a gap'):L.item(q.id).name;
  // Over a counter a thing is worth a little more than it is on the board.
  function worth(q,k){ if(q.src==='glass'){ const p=piece(q); return p?L.glass.value(p):0; } const w=L.wardOf(door(k).ward), it=L.item(q.id); return Math.max(1,L.market.value(q.id)*1.12*(w.dear.includes(it.cat)?1.16:w.cheap.includes(it.cat)?.92:1)); }
  const cost=q=>q.src==='own'?Math.max(1,L.market.value(q.id)*.68):0;
  const price=(q,k)=>Math.max(1,Math.round(worth(q,k)*(q.up||1.25)));
  const have=q=>q.src==='glass'?!!piece(q)&&q.n>0:q.src==='sat'?L.count(q.id)>0&&q.n>0:q.src==='own'?q.n>0:q.n>0;
  // One of it goes: into a bag, or up a sleeve.
  function part(q,k){ if(!have(q))return false; if(q.src==='glass'){ L.glass.drop(q.pid); q.n=0; return true; } if(q.src==='sat')L.take(q.id); else if(q.src==='stash'){ const D=S.deeds[k]; if(!D?.stash?.[q.id]){ q.n=0; return false; } if(--D.stash[q.id]<=0)delete D.stash[q.id]; } q.n--; return true; }
  // ---- who comes
  const ODD=[
    ['Have you anything that has been under water?',q=>q.src!=='glass'&&(L.item(q.id).cat==='fish'||['saltfish','drownedcoin'].includes(q.id))||q.src==='glass'&&['float','vessel'].includes(piece(q)?.t)],
    ['I want something I can look through and not see him.',q=>q.src==='glass'||['decanter','violet'].includes(q.id)],
    ['Something for a man who has everything. He is very ill.',q=>q.src!=='glass'&&['physic','relic'].includes(L.item(q.id).cat)],
    ['What have you got that a dog would not eat? I have a specific dog.',q=>q.src==='glass'||!['food','fish','leather'].includes(L.item(q.id).cat)],
    ['I need to keep a very small fire.',q=>q.src==='glass'?['jar','lamp'].includes(piece(q)?.t):L.item(q.id).cat==='light'],
    ['Something warm. Not for me. I am always warm.',q=>q.src!=='glass'&&['cloth','light','leather'].includes(L.item(q.id).cat)],
    ['A present for my mother. She does not like me.',q=>q.src==='glass'&&(piece(q)?.q.all<60||piece(q)?.t==='eye')||['toy','burned','banned','psalter'].includes(q.id)],
    ['Have you got anything heavier than it looks?',q=>q.src!=='glass'&&L.item(q.id).wt>=2||q.src==='glass'&&piece(q)?.th>38],
    ['Anything that keeps. I would like one thing that keeps.',q=>q.src!=='glass'&&!['fish','organ'].includes(L.item(q.id).cat)&&q.id!=='bread'] ];
  const LOOKS={ in:['Just looking.','Do you mind if I look?','Is it always this quiet?','I am waiting for the rain to stop.','My sister said to come. She did not say why.','You are not the old one.'], none:['Not today.','It is all very shiny.','I had one. It was enough.','I will come back.','I only came in to see who you were.'], dear:['For that?','Is there a ladder that goes with that price?','I was going to buy a house instead.','No. Goodness, no.'], cheap:['Is something wrong with it?','I will take it before you wake up.','That will do nicely.'] };
  function crowd(k,seed){ const r=L.rng(L.hash(S.seed,'crowd',k,S.day,left(),seed||0)), t=st(), n=Math.round((stall(k)?8:10)+t.rep*.04), folk=W.folk?W.folk():[], out=[]; let at=2.5;
    if(t.back.length){ const b=t.back[0]; out.push({kind:'back',who:b.who,back:b,at,r:r()}); at+=11; }
    for(let i=0;out.length<n;i++){ const u=r(), kind=u<.60?'buyer':u<.73?'odd':u<.87&&out.filter(q=>q.kind==='thief').length<2?'thief':u<.93?'credit':'buyer', known=folk.length&&r()<.4, f=known?L.pick(folk,r):null; let who=f?f.name:L.pick(['a carter','a woman with a list','a boy sent by someone','a man with one glove','somebody’s aunt','a sexton off duty','a bride','a person in a good coat','a lamplighter','two people in one shawl'],r); if(out.some(q=>q.who===who))who=L.pick(['a tall man','a late customer','a woman counting under her breath','someone in a wet hat'],r); out.push({kind:i===0&&kind!=='buyer'?'buyer':kind,who,known:!!f,fem:/woman|aunt|bride/.test(who)||!/\bman\b|boy/.test(who)&&r()<.5,elder:r()<.25,keen:C(.2+r()*.8+t.rep*.002,0,1.1),calm:.7+r()*.6,odd:Math.floor(r()*ODD.length),at,r:r(),purse:.7+r()*.9}); at+=7+r()*8-Math.min(3,t.rep*.03); }
    return out.filter(q=>q.at<SECS-12); }
  // What they walk over to. Glass is looked at first; dear things by people in coats.
  function drawn(c,list,k){ const live=list.filter(have); if(!live.length)return null; if(c.kind==='odd')return null; const r=L.rng(L.hash('drawn',c.who,c.at|0,S.day)); return L.weighted(live,r,q=>(q.src==='glass'?1.6+(piece(q).q.all/60):1)*(price(q,k)<20*c.purse*(1+L.rank())?1.5:.8)/(1+Math.max(0,(q.up||1.25)-1.5)*1.4)); }
  // ---- the haggle. mood turns on its own clock: keen, unsure, sour. Asking for more
  // while they are keen moves them most of the way; while they are sour, to the door.
  const MOODS=['unsure','keen','unsure','sour'];
  // pool_: what is left to spend in the street. Glass takes only half its price out of that (spend), so it may ask for twice.
  function haggle(c,q,k,pool_){ if(q.src==='glass'&&pool_!==undefined)pool_*=2; const v=worth(q,k), ask=price(q,k), most=Math.min(v*(.86+c.keen*.62)*(1+st().rep*.0015),pool_??1e9), h={c,q,k,ask,most,offer:0,pat:1,mood:'unsure',i:Math.floor(c.r*4),at:0,turn:1.1,t:0,moves:0,over:null,talked:0};
    if(ask>v*2.1||ask>most*2.3){ h.over='dear'; return h; } if(ask<=most*.84){ h.offer=ask; h.over='flat'; return h; }
    h.offer=Math.max(1,Math.min(ask,most)*(.56+c.r*.14)); h.mood=MOODS[h.i]; return h; }
  function pass(h,dt){ if(h.over)return h; h.t+=dt; h.at+=dt; h.pat-=dt*.038/h.c.calm; if(h.at>=h.turn){ h.at=0; h.i=(h.i+1)%4; h.mood=MOODS[h.i]; h.turn={keen:1.15,unsure:.95,sour:1.25}[h.mood]*(.8+L.unit(h.c.who,h.i,h.t|0)*.5); } if(h.pat<=0)h.over='left'; return h; }
  function move(h,what){ if(h.over)return null; h.moves++; const top=Math.min(h.ask,h.most), gap=top-h.offer;
    if(what==='take'){ h.over='sold'; return 'sold'; } if(what==='no'){ h.over='sent'; return 'sent'; }
    if(what==='more'){ if(h.mood==='keen'){ h.offer+=gap*.52; h.pat-=.07; h.at=0; h.i=(h.i+1)%4; h.mood=MOODS[h.i]; return 'up'; } if(h.mood==='unsure'){ h.offer+=gap*.13; h.pat-=.21; return 'bit'; } h.pat-=.46; return 'huff'; }
    if(what==='talk'){ if(h.talked>=3){ h.pat-=.14; return 'bored'; } h.talked++; if(h.mood==='sour'){ h.pat=Math.min(1,h.pat+.2); h.at=0; h.i=0; h.mood='unsure'; return 'calmed'; } if(h.mood==='unsure'){ h.most*=1.05; h.at=0; h.i=1; h.mood='keen'; return 'warmed'; } h.pat-=.1; h.i=2; h.mood='unsure'; return 'wasted'; }
    return null; }
  // ---- what a sale does
  function sale(q,k,paid,who,known){ const t=st(), p=piece(q), c=cost(q), n=name(q), q_=p?p.q.all:60, bad=p&&(q_<42||p.raw||p.crack), dear=paid>worth(q,k)*1.32; const kind=p?p.t:null, mk=p&&p.mk; if(!part(q,k))return null; paid=Math.round(paid); if(c)L.pay(Math.min(S.coin,c),'stock'); L.earn(paid,'counter'); if(q.src!=='glass'&&q.src!=='own')L.market.push(q.id,-paid*.5); t.took+=paid; t.served++; repute(.8+(p&&q_>75?1:0)); S.counts.sold=(S.counts.sold||0)+1; if(q.src!=='glass'&&q.src!=='own'&&L.isHot(q.id))L.wanted(door(k).ward,2.5); if(known)L.like(who,2,'trade'); if(mk&&q_>70)L.glass.fame(.5); if((bad||dear&&L.unit(S.seed,who,S.tick)<.3)&&t.back.length<3)t.back.push({who,n,paid,bad:!!bad}); return {paid,cost:Math.round(c),n,kind}; }
  const repute=by=>{ const t=st(); t.rep=C(t.rep+by,0,100); return t.rep; };
  function lend(q,k,who,amt,known){ const n=name(q), dear=+(amt/Math.max(1,worth(q,k))).toFixed(2); if(!part(q,k))return false; st().pays.push({who,amt:Math.round(amt),n,due:S.day+1+Math.floor(L.unit(who,S.day)*2),known:!!known,dear}); if(known)L.like(who,6,'credit'); repute(1.5); return true; }
  const will=p=>C(.66-Math.max(0,(p.dear||1)-1)*.4+(p.known?L.standing(p.who)*.004+.08:0)+st().rep*.002,.3,.97);
  // ---- opening and shutting
  function rent(){ if(st().stall===S.day)return 'have'; if(!L.pay(PITCH(),'pitch'))return 'poor'; st().stall=S.day; return 'ok'; }
  const may=k=>left()<=0?'shut':stall(k)&&st().stall!==S.day?'rent':!stall(k)&&!S.deeds[k]?'none':'ok';
  function open(k){ if(may(k)!=='ok')return null; const t=st(), p=Math.round(pool(k)*share()); if(t.day!==S.day){ t.day=S.day; t.n=0; } t.n++; return {k,pool:p,start:p,made:0,cost:0,sold:0,lost:0,caught:0,gone:0,said:[]}; }
  // Glass has its own money, or half of it does.
  const spend=(ss,q,paid)=>{ ss.pool=Math.max(0,ss.pool-paid*(q.src==='glass'?.5:1)); };
  function shut(ss){ const t=st(); t.best=Math.max(t.best,ss.made-ss.cost); S.counts.sessions=(S.counts.sessions||0)+1; return ss.made-ss.cost; }
  L.mornings.push(()=>{ const t=S.glass?.trade; if(!t)return; const keep=[]; for(const p of t.pays){ if(p.due>S.day){ keep.push(p); continue; } if(L.unit(S.seed,'pays',p.who,S.day)<will(p)){ const more=Math.round(p.amt*1.1); L.earn(more,'credit'); L.note(L.cap(p.who)+' paid what they owed for the '+p.n.toLowerCase()+': '+L.money(more)+'. They had wrapped it.'); if(p.known)L.like(p.who,3,'paid'); } else { L.note(L.cap(p.who)+' has moved, or says so through the door. You are out '+L.money(p.amt)+'.'); if(p.known)L.like(p.who,-6,'owed'); } } t.pays=keep; });
  L.marks.LIST.push(['serve1','Mind the shop','Stand behind a counter until it shuts',()=>(S.counts.sessions||0)>=1,15],['serve50','Regulars','Serve sixty people yourself',()=>(S.glass?.trade?.served||0)>=60,260]);
  return {SECS,PER_DAY,PITCH,ODD,LOOKS,MOODS,slots,place,pool,left,share,goods,piece,name,worth,cost,price,have,part,crowd,drawn,haggle,pass,move,sale,repute,lend,will,rent,may,open,spend,shut,door};
})();
