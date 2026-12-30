// ---- the press: a new Clapper every morning -----------------------------------------------
// All through the day it listens to what is done (feel). At the bell of the
// Working Watch it counts what has changed since the last one, picks what is
// worth a headline, gets some of it wrong and sets the page. Being in print is
// kept as two numbers: fame, which people like, and notoriety, which they
// remember.
Object.assign(Gazette,(()=>{
  const W_=Gazette.W, copy=v=>JSON.parse(JSON.stringify(v));
  L.FRESH.gazette={fame:0,noto:0,name:null,now:null,shelf:[],have:0,read:0,cut:[],used:{},y:{},snap:null,feud:null,serial:null,tips:null,leads:[],puz:{day:0},star:null,plant:null,kill:null,ad:null,suit:null,claim:null,was:[],free:1,ed:{},out:null,poll:{phase:'none'}};
  // The part of a life that is ours, with anything missing put back.
  let whole=null; function G(){ if(S.gazette&&S.gazette===whole)return whole; const g=S.gazette||(S.gazette={}), f=L.FRESH.gazette; for(const k in f)if(g[k]===undefined)g[k]=copy(f[k]); return whole=g; }
  // ---- words
  const ONES=['no','one','two','three','four','five','six','seven','eight','nine','ten','eleven','twelve','thirteen','fourteen','fifteen','sixteen','seventeen','eighteen','nineteen'], TENS=['','','twenty','thirty','forty','fifty','sixty','seventy','eighty','ninety'];
  const words=n=>{ n=Math.round(n); return n<0?String(n):n<20?ONES[n]:n<100?TENS[Math.floor(n/10)]+(n%10?'-'+ONES[n%10]:''):L.coin(n); };
  const NTH=['','first','second','third','fourth','fifth','sixth','seventh','eighth','ninth','tenth','eleventh','twelfth']; const nth=n=>NTH[n]||n+(n%10===1&&n%100!==11?'st':n%10===2&&n%100!==12?'nd':n%10===3&&n%100!==13?'rd':'th');
  const MEN=['Abel','Ambrose','Bertil','Cobb','Enoch','Fenwick','Gethin','Ivo','Leopold','Ned','Percival','Quentin','Septimus','Wilfred','Ezra','Goodwin'], LADIES=['Agnes','Clemency','Dorcas','Edda','Hester','Jessamy','Mabel','Morwen','Orla','Philippa','Rosalind','Tabitha','Ursula','Winnow','Hepzibah','Lettice'], FIRST=[...MEN,...LADIES], LAST=['Barrowgate','Bellweather','Catchpole','Cobbold','Cutwater','Dripley','Eelpie','Fothergale','Gantry','Grubb','Halfacre','Hogwood','Inkpen','Kettleby','Larkspittle','Muckle','Nethersole','Oddy','Pargeter','Quill-Marsh','Rusk','Scrimshank','Slopworth','Tidmarsh','Tuck','Underhay','Vinegar','Wagstaff','Whelk','Yellop'];
  const someone=(r,from=FIRST)=>L.pick(from,r)+' '+L.pick(LAST,r), wards=()=>Object.keys(L.WARDS).filter(w=>w!=='Citadel Ward'&&w!=='The Outer Gates');
  const SMALL=new Set(['a','an','the','of','in','to','by','for','from','and','or','at','on','as','its','with','off','into']);
  const titled=s=>s.split(' ').map((w,i,a)=>i&&w==='The'&&!/[.!?:;]$/.test(a[i-1])?'the':i&&SMALL.has(w)?w:w.replace(/^([“‘(]?)([a-z])/,(m,a,b)=>a+b.toUpperCase())).join(' ');
  const PLURAL=new Set(['tallow','beeswax','dyecloth','amber','greenleaf','emberleaf','boots','bandage']);
  const thing=id=>{ const n=L.item(id)?.name||id; return PLURAL.has(id)?'some '+n:/^(the|somebody)/.test(n)?n:(/^[aeiou]/i.test(n)?'an ':'a ')+n; };
  const withA=s=>/^(the|some|a|an) /.test(s)?s:(/^[aeiou]/i.test(s)?'an ':'a ')+s;
  // Sets a line of type: the choices in square brackets first, then the gaps. A
  // person has a whole name the first time and a surname after that, as in any
  // newspaper; {who!} insists.
  const inText=w=>['Cinder Market','South Road','North Ward'].includes(w)?'the '+w:w.replace(/^The (?=[A-Z])/,'the ');
  function fill(t,c,r){
    for(let i=0;i<9&&/\[[^[\]]*\|[^[\]]*\]/.test(t);i++)t=t.replace(/\[([^[\]]*\|[^[\]]*)\]/g,(m,a)=>L.pick(a.split('|'),r));
    const own={...c}, met={}, FROM={who:FIRST,who2:FIRST,man:MEN,lady:LADIES};
    const get=k=>{ if(own[k]===undefined){ if(FROM[k]){ let n,g=0; do n=someone(r,FROM[k]); while(g++<20&&Object.keys(FROM).some(q=>own[q]&&String(own[q]).split(' ').pop()===n.split(' ').pop())); own[k]=n; } else if(k==='surname')own[k]=(own.man||own.lady||get('who')).split(' ').pop(); else if(k==='ward')own[k]=L.pick(wards(),r); else if(k==='oward'){ const w=get('ward'); let g=0; do own[k]=L.pick(wards(),r); while(own[k]===w&&g++<20); } else { if(L.strict)throw new Error('no word for {'+k+'} in: '+t); return 'something'; } } return String(own[k]); };
    if(/\{\^?surname\}/.test(t))for(const k of ['man','lady'])if(new RegExp('\\{\\^?'+k+'\\}').test(t))get(k);
    return t.replace(/\{(\^?)(a )?(\w+)(!?)\}/g,(m,up,a,k,full)=>{ if(k==='HEAD')return get('head').toUpperCase(); let v=a?own[k+'A']||withA(get(k)):get(k); if(k==='ward'||k==='oward')v=inText(v); if(FROM[k]){ if(met[k]&&!full&&/^\S+ \S+$/.test(v))v=v.split(' ').pop(); met[k]=1; } return up?L.cap(v):v; });
  }
  // One line out of a drawer, and not one that was used lately. ks: how many.
  function draw(id,pool,r,k=1){ const g=G(), used=g.used[id]||(g.used[id]=[]), out=[], keep=Math.min(pool.length-1,Math.floor(pool.length*.8)); for(let n=0;n<k&&n<pool.length;n++){ let free=pool.map((_,i)=>i).filter(i=>!used.includes(i)&&!out.includes(i)); if(!free.length)free=pool.map((_,i)=>i).filter(i=>!out.includes(i)); const i=L.pick(free,r); out.push(i); used.push(i); while(used.length>keep)used.shift(); } return k===1?pool[out[0]]:out.map(i=>pool[i]); }
  // What was printed instead of the truth.
  const wrong=(n,r)=>{ const v=L.pick([n+2,n+3,n*3,n*2+1,n+7],r); return Math.max(2,v===n?n+1:v); };
  // ---- what you are called
  function epithet(r=L.rng(L.hash(S.seed,'called',S.day))){ const g=G(); if(g.name)return (g.poll.phase==='held'?'Councillor ':'')+g.name; const c=S.counts, C=W_.CALLED, rows=[['houses',c.houses/6],['graves',(c.graves||0)/4],['deaths',S.deaths/2],['deeds',Object.keys(S.deeds).length/2],['kept',S.kept/7],['fish',(c.fish||0)/9],['foes',(c.foes||0)/8],['strange',L.strange()/22],['kind',(c.gifts||0)/4],['rich',L.rank()/2.4]].filter(q=>q[1]>=1).sort((a,b)=>b[1]-a[1]); return rows.length&&r()<.72?L.pick(C[rows[0][0]],r):L.pick(W_.KNOWN,r); }
  // ---- being talked about
  const fame=by=>{ const g=G(); g.fame=L.clamp(g.fame+by*(by>0?1-g.fame/140:1),0,100); }, noto=by=>{ const g=G(); g.noto=L.clamp(g.noto+by*(by>0?1-g.noto/140:1),0,100); };
  const heard=()=>{ const g=G(), v=Math.max(g.fame,g.noto); return v<8?'Nobody has heard of you':v<22?'One or two people have heard of you':v<42?'People nudge each other':v<65?'Known by sight':v<85?'Known by everyone':'There is a song'; };
  // What a counter thinks of who is asking. Never enough to sell a thing back at a gain.
  const priceK=()=>{ const g=G(); return 1-.09*g.fame/100+.11*g.noto/100; };
  { const M=L.market, ask=M.ask; M.ask=(id,where)=>{ const p=ask(id,where); if(where==='board'||!S)return p; const it=L.item(id), v=Math.ceil(p*priceK()); return Math.max(it.cat==='tool'||it.cat==='mask'?1:M.offer(id,where)+1,v,1); };
    const buy=M.buy; M.buy=(id,n,where)=>{ if(where==='board')return buy(id,n,where); let got=0,spent=0; for(let i=0;i<n;i++){ const p=M.ask(id,where); if(p>S.coin||L.room(id)<1||!L.pay(p,'goods'))break; L.give(id,1); got++; spent+=p; if(L.item(id).cat!=='tool')M.push(id,p); } return {got,spent}; }; }
  // ---- listening
  const BAD=new Set(['robbed','pocket','evicted','lean','stole','home']), KIND=new Set(['gift','kindness','saved','shared']);
  function feel(kind,a,b,c){ if(!S||S.over)return; const g=G(), y=g.y; const add=(m,k,n=1)=>{ (y[m]||(y[m]={}))[k]=(y[m][k]||0)+n; };
    if(kind==='coin'&&b){ add('c',b,a); Gazette.star&&Gazette.star('coin',a,b); }
    else if(kind==='like'&&c&&(BAD.has(c)||KIND.has(c))){ const k=KIND.has(c)?'kind':c; add('n',k); (y.who||(y.who={}))[k]=a; }
    else if(kind==='heat'&&b>0)add('w',a,Math.round(b*10)/10);
    else if(kind==='item'&&b>0){ const it=L.item(a); if(it?.cat==='fish'&&!L.FISH[a]?.junk&&(!y.fish||it.base>L.item(y.fish).base))y.fish=a; Gazette.star&&Gazette.star('item',a,b); }
    else if(kind==='item')Gazette.star&&Gazette.star('item',a,b);
    else if(kind==='job'){ if(S.kept>(y.kept??g.snap?.kept??S.kept)){ y.title=a.title; y.jw=a.ward; } y.kept=S.kept; }
    else if(kind==='hurt')Gazette.star&&Gazette.star('hurt',a,b); }
  // The hook belongs to everybody, so it is wrapped and passed on, and only the
  // last wrapping listens.
  let turn=0; function attach(){ const me=++turn, was=L.hooks.changed; L.hooks.changed=(...q)=>{ was(...q); if(me===turn)try{ feel(...q); }catch(e){ if(L.strict)throw e; } }; }
  L.deaths.push(why=>{ G().y.why=why||'of nothing in particular'; });
  const snap=()=>({day:S.day,houses:S.counts.houses,graves:S.counts.graves,kept:S.kept,broken:S.broken,deaths:S.deaths,tolls:S.tolls,arrests:S.arrests,deeds:Object.keys(S.deeds).length,held:L.say_.held(),missed:S.debt.missed,clear:!!S.flags.cleared,grafts:Object.keys(S.grafts).length,runes:Object.keys(S.runes).length,deep:S.deep||0,foes:S.counts.foes||0,wins:S.counts.wins||0,hollow:Object.keys(S.hollow).length,mate:S.mate||null,seat:!!S.seat,chains:S.counts.chains||0,earned:S.earned,town:Gazette.WIRE.snap()});
  // ---- what happened: [kind, how much it is worth, what goes in the gaps]
  function events(){
    const g=G(), p=g.snap||snap(), y=g.y, out=[], d=k=>(S.counts[k]||0)-(p[k]||0), put=(k,w,c={})=>out.push([k,w,c]);
    const hot=Object.entries(y.w||{}).sort((a,b)=>b[1]-a[1])[0]?.[0], r=L.rng(L.hash(S.seed,'events',S.day)), ward=L.WARDS[hot]&&hot!=='Citadel Ward'?hot:undefined, who=k=>y.who?.[k];
    const n=d('houses'); if(n>0)put('robbed',36+Math.min(24,n*4),{n,ward,who:who('robbed')}); if(y.n?.pocket||y.c?.theft>0&&n<=0)put('pocket',25,{n:Math.max(1,y.n?.pocket||1),ward,who:who('pocket')});
    const v=d('graves'); if(v>0)put('graves',34+Math.min(20,v*3),{n:v}); if(S.arrests>p.arrests)put('arrest',50); if(S.tolls>p.tolls)put('toll',56,{ward}); else if(S.deaths>p.deaths)put('death',58,{why:y.why||'of nothing in particular',nth:nth(S.deaths)});
    const jobs=S.kept-p.kept; if(jobs>1)put('jobs',20+Math.min(26,jobs*5),{n:jobs,title:y.title?'“'+y.title+'”':'something with a ladder'}); else if(jobs===1)put('job',18,{title:y.title?'“'+y.title+'”':'something with a ladder'}); if(S.broken>p.broken)put('broke',15);
    const deeds=Object.keys(S.deeds), fresh=deeds.filter(k=>S.deeds[k].day===S.day-1||S.deeds[k].day===S.day).sort((a,b)=>S.deeds[b].price-S.deeds[a].price); if(fresh.length&&deeds.length>p.deeds){ const q=W.door(fresh[0]), pr=S.deeds[fresh[0]].price; put(q.kind==='shop'?'shop':'door',(q.kind==='shop'?60:40)+Math.min(20,pr/300)+(p.deeds?0:14),{place:q.called||q.name,ward:q.ward,n:pr,price:L.coin(pr),wprice:L.coin(wrong(pr,r)),money:true}); } else if(deeds.length<p.deeds)put('sold',22,{ward});
    if(y.n?.evicted)put('evict',59,{ward,who:undefined}); const nod=L.say_.held().filter(w=>!p.held.includes(w))[0]; if(nod)put('ward',66,{ward:nod}); const foes=d('foes'); if(foes>0)put('fight',24+Math.min(26,foes*4),{n:foes,ward});
    if(S.debt.missed>p.missed)put('debt',46,{nth:nth(S.debt.missed),next:nth(S.debt.missed+1)}); if(S.flags.cleared&&!p.clear)put('clear',90); if(Object.keys(S.grafts).length>p.grafts)put('graft',53); if(Object.keys(S.runes).length>p.runes)put('sign',31); if((S.deep||0)>p.deep)put('under',49,{depth:nth(S.deep),ward});
    if(y.fish&&L.item(y.fish).base>=12)put('fish',16+Math.min(40,L.item(y.fish).base/5),{item:L.item(y.fish).name,itemA:thing(y.fish)}); const wins=d('wins'); if(wins>0)put('race',34,{item:(S.beetles||[]).slice().sort((a,b)=>b.won-a.won)[0]?.name||'an unnamed beetle'}); const dice=Math.abs(y.c?.dice||0)+Math.abs(y.c?.bets||0); if(dice>18)put('gamble',14+Math.min(24,dice/12));
    if(y.n?.kind)put('kind',28+(n>0?0:6),{ward:undefined,who:who('kind')}); if(Object.keys(S.hollow).length>p.hollow)put('hollow',72,{ward}); const made=S.earned-p.earned; if(made>170*(1+L.rank()*.9))put('rich',37,{wprice:L.coin(wrong(made,r)),n:made,money:true}); if(S.mate&&S.mate!==p.mate)put('mate',61,{who:S.mate}); if(S.seat&&!p.seat)put('chair',300); if((S.counts.chains||0)>p.chains){ const c=Object.keys(L.story.CH).find(c=>L.story.st(c).end&&y.story!==c); put('chain',74,{item:'“'+(c?L.story.CH[c].name:'A Long Errand')+'”'}); }
    Gazette.WIRE.news(p,put); { const has=k=>out.findIndex(q=>q[0]===k), i=has('fight'); if(i>=0&&(has('pit')>=0||has('pitlost')>=0||has('champion')>=0)&&foes<=3*((S.pit?.won||0)+(S.pit?.lost||0)-(p.town?.pit||0)-(p.town?.pitlost||0)))out.splice(i,1); if(has('wed')>=0&&has('mate')>=0)out.splice(has('mate'),1); }   // a bout is not a brawl
    for(const q of g.out?[g.out]:[])put(q.k,q.w,q.c);
    if(S.day===1)put('arrival',200); if(!out.length)put('quiet',8); const news=S.mk.events.filter(e=>e.day===S.day&&W_.TRADE[e.id]).pop(); if(news)put('trade',21,{id:news.id}); if((out.every(q=>q[1]<24))&&S.day%4!==2)put('grand',23);
    const was=g.was.slice(-2); return out.map(q=>[q[0],q[1]*(was.includes(q[0])?q[0]==='grand'?.9:.62:1),q[2]]).sort((a,b)=>b[1]-a[1]); }
  // How much each kind of story does for a name: fame, notoriety.
  const WORTH={arrival:[2,0],robbed:[0,5],pocket:[0,3],graves:[0,4],arrest:[1,6],death:[3,0],toll:[3,0],jobs:[3,-1],job:[1,0],broke:[-1,1],door:[3,0],shop:[4,0],evict:[0,9],sold:[0,0],ward:[7,-2],fight:[2,4],debt:[0,2],clear:[9,-3],graft:[2,2],sign:[2,1],under:[4,0],fish:[3,0],race:[4,0],gamble:[1,1],kind:[4,-3],hollow:[0,10],rich:[4,2],quiet:[0,0],mate:[2,-1],chain:[5,0],office:[4,1],chair:[40,0]};
  const SECRET=new Set(['robbed','pocket','graves','hollow','heist','heistfail']), knownFor=()=>S.bounty>0||S.arrests>(G().snap?.arrests||0)||L.heat(L.WARDS&&Object.keys(S.heat).sort((a,b)=>S.heat[b]-S.heat[a])[0])>45;
  // ---- setting a story
  function story(ev,ctx,r,long){ if(ev[0]==='grand'){ const q=draw('GRAND',W_.GRAND,r), c={ward:L.pick(wards(),r),man:someone(r,MEN),lady:someone(r,LADIES),who:someone(r)}, all=fill([q[1],...q[2]].join('\n'),c,r).split('\n'); return {k:'grand',h:q[0],d:all[0],b:long?all.slice(1):all.slice(1,3)}; }
    if(ev[0]==='trade'){ const c={ward:L.pick(wards(),r)}; return {k:'trade',id:ev[2].id,h:W_.TRADE[ev[2].id],d:draw('TDECK',W_.TRADEDECK,r),b:[L.market.evt(ev[2].id).text,...draw('TRADED',W_.TRADED,r,long?4:2).map(t=>fill(t,c,r)),...(long?[draw('CLO',W_.CLOSE,r)]:[])]}; }
    const [k,,c0]=ev, T=Gazette.PLANTS?.[k]||W_.EVENTS[k], c={...ctx}; for(const q in c0)if(c0[q]!==undefined)c[q]=c0[q]; if(c.n!==undefined&&c.wn===undefined){ c.wrong=c.exact&&!c.n?0:wrong(c.n,r); c.true=c.n; c.wn=c.money?L.coin(c.wrong):words(c.wrong); c.n=c.money?L.coin(c.n):words(c.n); } if(c.ward===undefined)c.ward=L.pick(wards(),r);
    const g=(n,q=1)=>draw(k+n,T[n],r,q), f=t=>fill(t,{...c,who:undefined,...(c0.who?{who:c0.who}:{})},r), body=[fill(g('O'),c,r)]; const mids=[].concat(g('M',Math.min(long?3:1,T.M.length))); let named=false; for(const m of mids){ const holds=/\{\^?who\}/.test(m); body.push(holds&&!named?f(m):fill(m,{...c,who:undefined},r)); if(holds)named=true; }
    if(SECRET.has(k))body.push(fill(draw(knownFor()?'NAMED':'UNNAMED',knownFor()?W_.NAMED:W_.UNNAMED,r),c,r)); if(long&&!T.plain){ body.splice(2,0,fill(draw('WIT',W_.WITNESS,r),{ward:c.ward},r)); body.push(fill(draw('OFF',W_.OFFICIAL,r),{ward:c.ward},r)); } if(long)body.push(draw('CLO',W_.CLOSE,r));
    return {k,h:titled(fill(g('H'),c,r)),d:fill(g('D'),c,r),b:body,art:T.art,...(c.true!==undefined?{n:c.n,wn:c.wn}:{})}; }
  // ---- the market page
  // What a good is called in a sentence, and whether there is more than one of it.
  const GOOD={rye:['rye'],bread:['bread'],onions:['onions',1],saltfish:['salt fish'],cheese:['cheese'],cider:['cider'],honey:['honey'],tallow:['candles',1],beeswax:['beeswax tapers',1],lampoil:['lamp oil'],wool:['wool'],dyecloth:['dyed cloth'],silk:['silk'],nails:['nails',1],hinges:['hinges',1],plate:['breastplates',1],hide:['hides',1],harness:['harness'],psalter:['psalters',1],atlas:['atlases',1],violet:['violet draught'],amber:['amber salts',1],mercury:['mercury'],moonmilk:['moonmilk'],belldust:['bell dust'],banned:['burned books',1],greenleaf:['green emberleaf'],emberleaf:['cured emberleaf'],rosin:['rosin'],c_fish:['fish'],c_relic:['relics',1],c_organ:['whatever it is that the Assay buys'],c_loot:['household silver']};
  const goodName=id=>GOOD[id]?.[0]||L.item(id)?.name||id, goods=id=>({good:goodName(id),them:GOOD[id]?.[1]?'them':'it'});
  const willMove=id=>{ const x=S.mk.x[id]||0; return L.clamp(x*.8+(S.mk.next.g?.[id]||0),-1.5,1.7)-x; };
  function market(r){ const g=G(), rows=Object.keys(S.mk.next.g||{}).filter(id=>L.GOODS[id]?.cat!=='contraband').map(id=>{ const h=S.mk.hist[id]||[0,0]; return [id,Math.round((Math.exp(h[h.length-1]-(h[h.length-2]??h[h.length-1]))-1)*100)]; }).sort((a,b)=>Math.abs(b[1])-Math.abs(a[1]));
    const say=[], top=rows[0]; if(top&&top[1])say.push(fill(draw(top[1]>0?'UP':'DOWN',top[1]>0?W_.UP:W_.DOWN,r),{...goods(top[0]),pc:words(Math.abs(top[1]))},r)); say.push(draw('FLAT',W_.FLAT,r));
    // Four people with something to say about tomorrow, and only one of them
    // knows. It is the same one for three days running.
    const honest=L.hash(S.seed,'tip',Math.floor(S.day/3))%4, crew=W_.TIPSTERS.map((t,i)=>i).sort((a,b)=>L.unit(S.seed,'tm',Math.floor(S.day/3),a)-L.unit(S.seed,'tm',Math.floor(S.day/3),b)).slice(0,4);
    const all=rows.map(q=>q[0]).filter(id=>L.GOODS[id]).map(id=>[id,willMove(id)]).sort((a,b)=>Math.abs(b[1])-Math.abs(a[1])), best=all[0], rest=all.slice(1), tips=crew.map((t,i)=>{ let id,up; if(i===honest){ id=best[0]; up=best[1]>0; } else { const q=rest.splice(Math.floor(r()*Math.min(10,rest.length)),1)[0]; id=q[0]; up=q[1]<=0; } return {t,id,up,x:fill(draw(up?'TIPUP':'TIPDOWN',up?W_.TIPUP:W_.TIPDOWN,r),{...goods(id)},r)}; });
    const was=g.tips&&g.tips.day===S.day-1?fill(draw('TIPWAS',W_.TIPWAS,r),{right:W_.TIPSTERS[g.tips.t][0]},r):null; g.tips={day:S.day,t:crew[honest],id:best[0],up:best[1]>0};
    return {rows:rows.slice(0,7).map(q=>[L.cap(L.market.nameOf(q[0])),L.GOODS[q[0]]?L.coin(L.market.value(q[0])):'',q[1]]),say,was,tips:tips.map(q=>[W_.TIPSTERS[q.t][0],q.x])}; }
  // ---- advertisements that mean it. Each is a place in the city, for today.
  function leads(r){ const g=G(), out=[], gone=new Set(), rank=L.rank(), lift=1+rank*.5; const houses=W.houses().filter(d=>Math.hypot(d.x,d.z)<330&&d.ward!=='Citadel Ward'&&L.WARDS[d.ward]);
    const spot=()=>{ let d; do d=L.pick(houses,r); while(gone.has(d.key)); gone.add(d.key); return d; }, at=d=>({key:d.key,x:d.x,z:d.z,ward:d.ward,place:d.called||d.name}), add=(k,o)=>{ out.push({id:S.day+k,k,day:S.day,...o}); };
    const kinds={
      house:()=>{ const most=Math.max(260,Math.min(L.worth()*.7,240+rank*700)), pool=W.list.filter(d=>L.WARDS[d.ward]&&d.kind==='cell'&&!d.venue&&!d.grand&&!S.deeds[d.key]&&L.property.ask(d.key)<most&&!gone.has(d.key)); if(!pool.length)return; const d=L.pick(pool,r), price=Math.round(L.property.value(d.key)*(.6+r()*.08)); gone.add(d.key); add('house',{...at(d),price,h:'HOUSE',t:fill(draw('HOUSEAD',W_.HOUSEAD,r),{place:d.called||d.name,ward:d.ward,price:L.coin(price)},r)}); },
      buyer:()=>{ const mine=Object.keys(S.sat).filter(id=>{ const it=L.item(id); return it&&['relic','loot','fish','cloth','book','physic','iron'].includes(it.cat)&&it.base>10; }), pool=[...Object.keys(L.RELICS),...Object.keys(L.LOOT).filter(i=>!L.LOOT[i].coin),...Object.keys(L.GOODS).filter(i=>L.GOODS[i].cat!=='contraband'),...Object.keys(L.FISH).filter(i=>!L.FISH[i].junk&&!L.FISH[i].one)].filter(id=>L.item(id).base>8&&L.item(id).base<70+rank*90), id=mine.length&&r()<.4?L.pick(mine,r):L.pick(pool,r), d=spot(), who=someone(r), price=Math.round(Math.max(L.market.value(id),L.item(id).base)*(1.5+r()*.35)); add('buyer',{...at(d),who,item:id,price,h:'WANTED',t:fill(draw('BUYAD',W_.BUYAD,r),{who,place:d.called||d.name,ward:d.ward,price:L.coin(price),item:L.item(id).name,itemA:thing(id)},r)}); },
      cat:()=>{ const d=spot(), who=someone(r), cat=draw('CATS',W_.CATS,r), pay=Math.round((16+r()*10)*lift); let c=null; for(let i=0;i<60&&!c;i++){ const q=L.pick(houses,r), far=Math.hypot(q.x-d.x,q.z-d.z); if(far>30&&far<130)c=q; } c=c||L.pick(houses,r); add('cat',{...at(d),who,cat,pay,cx:c.x,cz:c.z,cward:c.ward,h:'LOST',t:fill(draw('CATAD',W_.CATAD,r),{who,cat,ward:c.ward,place:(d.called||d.name)+', '+d.ward,pay},r)}); },
      errand:()=>{ const E=draw('ERR',W_.ERRANDS.map(e=>e.id),r), e=W_.ERRANDS.find(q=>q.id===E), d=spot(), pay=Math.round((21+r()*13)*lift); add('errand',{...at(d),e:E,pay,h:e.h,t:fill(e.d,{place:d.called||d.name,ward:d.ward,pay},r)}); },
      found:()=>{ const i=draw('FOUND',W_.FOUND.map((_,i)=>i),r), F=W_.FOUND[i], d=spot(), who=someone(r), n=Math.floor(r()*F[2].length), loser=someone(r); add('found',{...at(d),who,f:i,right:n,h:'FOUND',t:fill(W_.FOUNDAD,{thing:F[0],who,place:d.called||d.name,ward:d.ward},r),hint:fill(W_.FOUNDLOST,{who:loser,thing:F[0],clue:inside(F[2][n])},r)}); } };
    const order=['errand',...Object.keys(kinds).filter(k=>k!=='errand').sort((a,b)=>L.unit(S.seed,'lead',S.day,a)-L.unit(S.seed,'lead',S.day,b))].slice(0,2+(r()<.6?1:0)); const had=g.leads.map(q=>q.k); if(r()<.35)order[0]='cat'; for(let i=1;i<order.length;i++)if(order[i]!=='buyer'&&had.includes(order[i])){ const o=Object.keys(kinds).find(k=>!order.includes(k)&&!had.includes(k)); if(o)order[i]=o; } for(const k of new Set(order))kinds[k](); return out; }
  // ---- the problem: a thief who moves as a knight does, and constables who see in straight lines
  const JUMPS=[[1,2],[2,1],[-1,2],[-2,1],[1,-2],[2,-1],[-1,-2],[-2,-1]], N=6;
  const seen=(p,x,y)=>p.men.some(([a,b])=>{ if(a===x&&b===y)return true; if(a!==x&&b!==y)return false; const dx=Math.sign(x-a),dy=Math.sign(y-b); for(let i=a+dx,j=b+dy;i!==x||j!==y;i+=dx,j+=dy)if(p.walls.some(w=>w[0]===i&&w[1]===j))return false; return true; });
  const open=(p,x,y)=>x>=0&&y>=0&&x<N&&y<N&&!p.walls.some(w=>w[0]===x&&w[1]===y)&&!seen(p,x,y);
  function solve(p){ const at=(x,y)=>y*N+x, dist={[at(...p.from)]:0}, ways={[at(...p.from)]:1}, q=[p.from]; for(let i=0;i<q.length;i++){ const [x,y]=q[i], d=dist[at(x,y)]; for(const [a,b] of JUMPS){ const u=x+a,v=y+b; if(!open(p,u,v))continue; const k=at(u,v); if(dist[k]===undefined){ dist[k]=d+1; ways[k]=ways[at(x,y)]; q.push([u,v]); } else if(dist[k]===d+1)ways[k]+=ways[at(x,y)]; } } const k=at(...p.to); return {n:dist[k]??-1,ways:ways[k]||0}; }
  function problem(day=S.day){ const r=L.rng(L.hash(S.seed,'problem',day)), want=3+Math.floor(r()*3); for(let t=0;t<900;t++){ const bag=[]; while(bag.length<9){ const q=[Math.floor(r()*N),Math.floor(r()*N)]; if(!bag.some(b=>b[0]===q[0]&&b[1]===q[1]))bag.push(q); } const p={from:bag[0],to:bag[1],men:bag.slice(2,2+(t<500?3:2)),walls:bag.slice(5,9)}; if(!open(p,...p.from)||!open(p,...p.to))continue; const s=solve(p); if(s.n===want&&s.ways<=2)return {...p,n:s.n}; } return {from:[0,0],to:[2,4],men:[[5,5]],walls:[[3,3]],n:2}; }
  const prize=p=>Math.round((4+p.n*2)*(1+L.rank()*.4));
  function solved(){ const g=G(); if(g.puz.day===S.day)return 0; g.puz={day:S.day}; const p=prize(problem()); L.earn(p,'puzzle'); S.counts.puzzles=(S.counts.puzzles||0)+1; return p; }
  // ---- the whole paper
  // What the sky means to do today, and from when; and what the almanac makes of tomorrow.
  const FROM=['','From the Market Watch.','From the Still Hours.','From the Ember Watch.'];
  function sky(){ const K=L.sky, p=K&&K.plan(S.day), line=p&&W_.SKY[p.id]; if(!line)return null; return line+(p.id!=='clear'&&FROM[p.a]?' '+FROM[p.a]:'')+' The almanac has '+K.ROWS[K.guess(S.day+1)].name.toLowerCase()+' for tomorrow.'; }
  function print(){
    const g=G(), r=L.rng(L.hash(S.seed,'clapper',S.day)), you=epithet(), c={you}, cal=L.calendar(S.day); let ev=events();
    if(g.kill&&g.kill.day===S.day-1)ev=ev.filter(e=>e[0]!==g.kill.k); if(!ev.length)ev=[['quiet',8,{}]];
    const planted=g.plant&&g.plant.day===S.day-1?g.plant:null, hust=Poll.news(r); if(planted)ev.unshift([planted.k,100,planted.c||{}]); for(const q of hust)ev.push([q.k,q.w,q.c]); ev.sort((a,b)=>b[1]-a[1]);
    const lead=story(ev[0],c,r,true), second=ev[1]&&ev[1][1]>18?story(ev[1],c,r,false):null; g.was=[...g.was,ev[0][0]].slice(-4);
    // what it does for you
    ev.slice(0,5).forEach((e,i)=>{ const w=WORTH[e[0]]; if(!w)return; const k=(i===0?1.25:i===1?.8:.4)*(SECRET.has(e[0])&&!knownFor()?.35:1); if(w[0])fame(w[0]*k); if(w[1])noto(w[1]*k); });
    const news=draw('CITY',W_.CITY,r,second?2:3).map(q=>[titled(q[0]),fill(q[1],{},r)]);
    const I={d:S.day,cal:cal.name,no:4117+S.day,you,lead,second,news,brief:draw('BRIEF',W_.BRIEF,r,6).map(t=>fill(t,{},r)),mk:market(r)};
    { const top=new Set([ev[0],second&&ev[1]]); Gazette.also(ev.filter(e=>!top.has(e)),r).forEach((t,i)=>I.brief[i*2]=t); }
    // yesterday's page
    const q=S.log.filter(m=>m.d===S.day-1&&m.m.length>24&&m.m.length<150&&!/^(Done|Paid|Dividends|Rents|Takings|Your bell|The Clapper)/.test(m.m)&&/\b(you|your)\b/i.test(m.m)); if(q.length)I.ledger=L.pick(q,r).m;
    I.court=draw('COURT',W_.COURT,r,3).map(q=>{ const ward=L.pick(wards(),r); return [fill(q[0],{ward},r),fill(q[1],{ward},r)]; }); if(S.arrests>(g.snap?.arrests||0))I.court.unshift(['The case of '+you,fill(draw('CYOU',W_.COURTYOU,r),{...c,n:words(2+Math.floor(r()*6))},r)]); if(g.suit&&g.suit.out)I.court.unshift([you+' v. this newspaper',g.suit.out]);
    I.obit=draw('OBIT',W_.OBIT,r,3).map(t=>fill(t,{},r)); if(S.deaths>(g.snap?.deaths||0))I.obit.unshift(fill(draw('OYOU',W_.OBITYOU,r),{...c,why:g.y.why||'of nothing in particular',nth:nth(S.deaths)},r));
    // letters: the quarrel of the week, one about you, and two about nothing
    const F=W_.FEUDS; if(!g.feud||g.feud.k>=F[g.feud.i].l.length)g.feud={i:draw('FEUD',F.map((_,i)=>i),r),k:0}; const f=F[g.feud.i]; I.letters=[[f.t+(g.feud.k?' (continued)':''),f.l[g.feud.k],g.feud.k%2?f.b:f.a]]; g.feud.k++; const Y=W_.LETTERSYOU, kind=g.noto>25&&g.noto>g.fame?'bad':g.fame>22?'good':'none'; if(kind==='none'?S.day%7===2:S.day%5!==1&&S.day%5!==3)I.letters.push(draw('LY'+kind,Y[kind],r).map(t=>fill(t,c,r))); { const who=someone(r), ward=L.pick(wards(),r); for(const q of draw('LET',W_.LETTERS,r,2))I.letters.push(q.map(t=>fill(t,{who,ward},r))); }
    const Z=W_.SERIALS; if(!g.serial||g.serial.k>=Z[g.serial.i].p.length)g.serial={i:draw('SER',Z.map((_,i)=>i),r),k:0}; const z=Z[g.serial.i]; I.serial=[z.t,z.by,g.serial.k+1,z.p.length,z.p[g.serial.k]]; g.serial.k++;
    // the back page
    g.leads=leads(r); I.leads=g.leads.map(q=>[q.h,q.t,q.id]); for(const q of g.leads)if(q.hint)I.brief.splice(1,0,q.hint); I.ads=draw('ADS',W_.ADS,r,8).map(q=>[q[0],fill(q[1],{},r)]); I.show=draw('DISP',W_.DISPLAY.map((_,i)=>i),r); if(g.ad&&g.ad.until>=S.day){ const A=W_.YOURAD[g.ad.k], q=g.ad.key?W.door(g.ad.key):null; I.yours=[fill(A[0],{...c,place:q?q.called||q.name:''},r),A[1],fill(A[2],{...c,ward:q?q.ward:''},r),A[3]]; }
    I.sky=sky()||draw('FORE',W_.FORECAST,r); I.hour=W_.SKYLAMP[cal.fair?'fair':cal.bones?'bones':cal.cup?'cup':cal.levy?'levy':'none']; I.ear=draw('EARS',W_.EARS,r);
    // the stars. One of these is yours, and is meant.
    const mine=L.hash(S.seed,'sign')%12, id=draw('PROPH',Object.keys(W_.PROPHECY),r); const others=W_.SIGNS.map((_,i)=>i).filter(i=>i!==mine).sort((a,b)=>L.unit(S.seed,S.day,'s',a)-L.unit(S.seed,S.day,'s',b)).slice(0,4); I.stars=[[mine,L.pick(W_.PROPHECY[id],r)],...others.map(i=>[i,draw('STARS',W_.STARS,r)])].sort((a,b)=>a[0]-b[0]); I.mine=mine; if(g.star&&g.star.done&&g.star.day===S.day-1)I.told=fill(draw('TOLD',W_.TOLDYOU,r),{sign:W_.SIGNS[mine]},r); g.star={id,day:S.day};
    I.sorry=[]; if(g.claim&&g.claim.day===S.day-1&&g.claim.n&&r()<.75)I.sorry.push(fill(draw('SORRYN',W_.SORRYN,r),g.claim,r)); if(g.sorry){ I.sorry.unshift(fill(draw('SORRYYOU',W_.SORRYYOU,r),c,r)); g.sorry=null; } I.sorry.push(...draw('SORRY',W_.SORRY,r,2).map(t=>fill(t,{},r)));
    I.poll=Poll.table();
    g.claim=['quiet','grand','trade'].includes(lead.k)?null:{day:S.day,k:lead.k,h:lead.h,n:lead.n,wn:lead.wn};
    g.now=I; g.cut.unshift([S.day,lead.h,!['quiet','grand','trade'].includes(lead.k)]); g.cut.length=Math.min(g.cut.length,40); g.y={}; g.snap=snap(); g.plant=null; g.kill=null; g.out=null; if(g.suit&&g.suit.out)g.suit={day:g.suit.day}; return I; }
  // ---- having one
  const hold=()=>{ const g=G(); if(!g.now||g.have===g.now.d)return false; g.shelf=[g.now,...g.shelf.filter(i=>i.d!==g.now.d)].slice(0,5); g.have=g.now.d; return true; };
  function buy(){ const g=G(); if(g.have===S.day)return 'have'; if(g.free){ g.free=0; hold(); return 'free'; } if(!L.pay(2,'paper'))return 'poor'; hold(); S.counts.papers=(S.counts.papers||0)+1; return 'ok'; }
  const latest=()=>G().shelf[0]||null, lead=id=>G().leads.find(q=>q.id===id&&q.day===S.day), live=()=>{ const g=G(); return g.have===S.day?g.leads.filter(q=>q.day===S.day&&!q.done):[]; };
  function begin(){ const g=G(); if(!g.snap)g.snap=snap(); if(!g.now||g.now.d!==S.day&&g.snap.day!==S.day)print(); return g.now; }
  L.mornings.push(()=>{ const g=G(); g.fame=Math.max(0,g.fame*.975-.15); g.noto=Math.max(0,g.noto*.95-.2); if(!g.snap)g.snap=snap(); Poll.morning(); print(); if(S.home&&S.deeds[S.home]&&!g.stopped){ hold(); L.note('The Clapper is on your step: “'+inside(g.now.lead.h)+'”. N opens it.'); } else L.note('The Clapper says “'+inside(g.now.lead.h)+'”. Two cinders, from anyone shouting it.'); });
  // Somebody else's words inside somebody else's words take the smaller marks.
  function inside(h){ return String(h).replace(/“/g,'‘').replace(/”/g,'’'); }
  // ---- acting on the leads
  function done(q){ q.done=true; S.counts.leads=(S.counts.leads||0)+1; }
  function takeHouse(id){ const q=lead(id); if(!q||q.done||S.deeds[q.key])return 'gone'; if(!L.pay(q.price,'deed'))return 'poor'; S.deeds[q.key]={day:S.day,price:q.price,mode:L.property.people(q.key)?'let':'empty',rent:1,cond:.68,mood:52,up:{},stash:{},pots:[]}; if(!S.home&&S.deeds[q.key].mode==='empty'){ S.home=q.key; S.deeds[q.key].mode='live'; } done(q); L.note('You bought '+L.property.name(q.key)+' out of the newspaper, for '+L.money(q.price)+'.'); return 'ok'; }
  function sellTo(id){ const q=lead(id); if(!q||q.done||!L.take(q.item))return false; L.earn(q.price,'advert'); done(q); L.note(q.who+' paid '+L.money(q.price)+' for '+thing(q.item)+', and would not say why.'); return true; }
  function errand(id,i){ const q=lead(id); if(!q||q.done)return null; const e=W_.ERRANDS.find(x=>x.id===q.e); let text=e.text, pay=q.pay; if(e.pick){ const c=e.pick[i]; if(!c)return null; text=c[3]; pay=Math.round(q.pay*c[1]); L.say_.raise(q.ward,c[2]*.5); if(c[4]==='taint')L.taint(4); } else L.say_.raise(q.ward,1.5); if(e.kind){ L.taint(-4); L.nerve(12); } L.earn(pay,'advert'); done(q); return {text,pay}; }
  function claim(id,i){ const q=lead(id); if(!q||q.done)return null; done(q); if(i!==q.right){ L.wanted(q.ward,4); return false; } L.give(W_.FOUND[q.f][1],1,{force:true}); return true; }
  function catHome(id){ const q=lead(id); if(!q||q.done||!q.got)return 0; L.earn(q.pay,'advert'); L.say_.raise(q.ward,3); L.nerve(6); done(q); S.counts.cats=(S.counts.cats||0)+1; return q.pay; }
  attach();
  return {G,feel,attach,fill,draw,words,nth,someone,wards,thing,goods,titled,epithet,heard,priceK,fame,noto,events,snap,print,begin,buy,hold,latest,live,lead,problem,solve,seen,open,JUMPS,N,prize,solved,takeHouse,sellTo,errand,claim,catHome,goodName,willMove,WORTH,knownFor,isFamous:()=>G().fame>=40};
})());
