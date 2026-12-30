// ---- the sky, and what it does to people ---------------------------------------------
// Every day has a weather of its own, settled the day before it comes. It is
// worked out from the life's seed and nothing else, so the almanac can be asked
// about any day; the almanac is only right about three times in four.
// from: the first day it can come. span: the watches it holds, first and last.
// prices: what it does to the board that morning. hush: how much of your noise
// is left. sight: how far off you can be picked out. light: how lit you seem.
L.sky=(()=>{
  const ROWS={
    clear:   {name:'A clear night',  w:2.4, span:[[0,3]],prices:{},text:'Nothing falls on anybody. The moon does its rounds.',does:'Nothing. Enjoy it.',omen:['Clear, they say.','Nothing coming. Look at it.']},
    downpour:{name:'Downpour',       w:9,  span:[[0,2],[1,2],[1,3]],prices:{saltfish:-.12,wool:.14,hide:.12},hush:.32,sight:.72,light:.8,text:'The gutters run, the fires go out, and nobody can hear you.',does:'Rain hides footsteps and washes what is said about you off the wards, a little every bell. The gutters bring things down. The brook fishes well. The courses under the city carry more water: slower going, and more washed into the corners.',omen:['My knee says rain. Proper rain.','Get your washing in tonight.']},
    storm:   {name:'Thunderstorm',   w:7,  span:[[1,2],[1,3],[2,3]],prices:{lampoil:.12,belldust:.15},hush:.6,sight:.85,light:.85,text:'Count from the flash. Work under the thunder. Do not hold anything long and made of iron.',does:'A flash shows you to everyone; the thunder after it covers any noise at all. It strikes the high places, and leaves something fused at the foot of them. It is fond of long iron.',omen:['The milk has turned and the cat is under the bed. Thunder.','My teeth hum before a storm. They are humming.']},
    fog:     {name:'Thick fog',      w:9,  span:[[1,3],[2,3],[1,2]],prices:{beeswax:.16,lampoil:.14},hush:.85,sight:.4,light:.55,text:'Nobody can see far. That includes you, and it includes the other things.',does:'Watchmen, witnesses and thieves lose you at half the distance. Some of what stands in it is not anyone. A market is held in it, after the Market Watch, that is not held anywhere else.',omen:['You will not see your own feet tomorrow.','Fog. My sister got lost in it going upstairs.']},
    ash:     {name:'Ashfall',        w:7,  span:[[0,1],[0,2],[1,2]],prices:{iron:-.2,cloth:.14,violet:.16},hush:.7,sight:.8,light:.75,text:'The forges have opened everything at once. Everyone is the same grey.',does:'Everyone looks alike, so half of what you do goes down as nobody. It gets on the chest: nerve goes, slowly, unless your face is covered. Hot clinker comes down with it, and the Scriptorium buys it.',omen:['The forges are banking up. Ash tomorrow.','Shut your windows. Westreach is clearing its flues.']},
    frost:   {name:'Hard frost',     w:9,  span:[[0,3],[1,3],[0,2]],prices:{lampoil:.2,tallow:.12,wool:.2,cider:.12},hush:1.1,sight:1.1,light:1,text:'The cobbles are glass and the brook will hold you.',does:'You slide, and so does whoever is after you. The brook, the pond and the mere bear weight; cut a hole and the fish are good. What you have caught keeps another day. Bone skates change everything.',omen:['The geese went over low. Frost.','It will bite tomorrow. Oil your hinges.']},
    gale:    {name:'Gale',           w:7,  span:[[0,2],[1,3],[1,2]],prices:{silk:-.1,nails:.16,rye:.1},hush:.5,sight:1,light:1,text:'Hold on to your hat. Do not hold on to other people’s, or do.',does:'It pushes you, for you or against. Noise blows away. So do hats, letters, washing and, now and then, a purse.',omen:['Tie down what you like. It is going to blow.','The weathercock on the hall has come off already.']},
    embers:  {name:'Ember wind',     w:7,  span:[[0,2],[1,3],[1,2]],prices:{cider:.14,honey:.12},text:'Warm air from nowhere, with sparks in it. People are kind for no reason and prices wander.',does:'Nerve comes back a third faster and people warm to you half as easily again. Every bell, prices wander off a little without news.',omen:['It will be a soft night tomorrow. You will like people.','The sparks are coming. My mother met my father in the sparks.']},
    moths:   {name:'Moth night',     w:7,  span:[[1,3],[1,2],[2,3]],prices:{silk:.22,wool:-.16},hush:.9,sight:.85,light:.5,text:'They have come in off the hills for the lamps, thousands of them, and they are very large.',does:'They cover the lamps, and you are harder to see. The Scriptorium buys them whole. A moth net helps; so does being slow.',omen:['There were three on my window last night, looking in. More tomorrow.','Hide your good coat. Moths.']},
    redmoon: {name:'Red moon',       w:5,from:4,span:[[2,3],[1,3]],prices:{relic:.26,organ:.16},hush:1,sight:1,light:1.05,text:'The graves have not settled. Anyone with a knife is feeling lucky.',does:'Every grave is full again, and some are getting up. What comes up has something on it. Knives are bolder and hit harder.',omen:['The moon had a ring on it like a cut finger. Stay in tomorrow.','My gran used to bar the door from outside. Red moon.']},
    nobells: {name:'No bells',       w:4,from:4,span:[[1,3],[2,3]],prices:{book:.12},hush:1.7,sight:1,light:.95,text:'The hour turned and nothing rang. Nobody knows why. Every step you take can be heard.',does:'No bell, no handbell, and no Toller. Sound carries twice as far. The rope is still hanging in the Cathedral of Hours, and nobody has pulled it.',omen:['The ringers have all had the same dream and will not say.','It is going to be quiet tomorrow. I do not mean calm.']},
    aurora:  {name:'Green aurora',   w:5,from:2,span:[[2,3],[1,3]],prices:{violet:-.14,amber:-.1,book:.14},hush:1,sight:1,light:1,text:'The sky has come undone. The old signs are wide awake, and words cost half.',does:'Words cost half the nerve. Signs that only show at one watch show at any. Even wrong words hurt less to try.',omen:['Green tomorrow. The archivists are taking their shoes off.','The compass in the shop has been going round all day. Green sky.']}
  };
  const IDS=Object.keys(ROWS);
  // What goes with what. A fair gets the weather it paid for, mostly.
  const FIT={ fair:{downpour:0,storm:0,ash:.3,fog:.2,redmoon:0,nobells:0,embers:3,moths:2.5,aurora:2,clear:2}, bones:{fog:3,redmoon:3,frost:1.6,nobells:0,downpour:.3,storm:.5,embers:.3,ash:.3}, cup:{downpour:0,storm:0,nobells:0,fog:0,redmoon:.2,embers:3,aurora:2,moths:2}, levy:{ash:2.5,downpour:2,frost:2,embers:.2,aurora:.3} };
  const EV={
    hooded:{name:'the lamps are out',w:3,no:['aurora']},
    meteor:{name:'something fell',w:3,wants:['clear','frost','aurora','embers']},
    bell:  {name:'a bell has got loose',w:3,wants:['gale','clear','moths','embers']},
    flood: {name:'the low wards are under water',w:3,wants:['downpour']}
  };
  let memo={seed:null,days:[]};
  function make(day,past){
    const r=L.rng(L.hash(S.seed,'sky',day)), cal=L.calendar(day), feast=cal.fair?'fair':cal.bones?'bones':cal.cup?'cup':cal.levy?'levy':null;
    // The odd thing that happens once: on a plain day, not two running, and never
    // the same thing twice until the others have had their turn.
    let ev=null; if(!feast&&day>1&&(day===2||r()<.62)){ const had=past.filter(p=>p.ev).map(p=>p.ev).slice(-(Object.keys(EV).length-1)), pool=Object.keys(EV).filter(e=>!had.includes(e)&&(day>2||e!=='flood')); ev=L.weighted(pool,r,e=>EV[e].w); }
    const last=past.slice(-7).map(p=>p.id); let pool=IDS.filter(id=>!last.includes(id)&&day>=(ROWS[id].from||1)); const e=EV[ev];
    if(e){ const fit=pool.filter(id=>e.wants?e.wants.includes(id):!e.no.includes(id)); if(fit.length)pool=fit; else ev=null; }
    const id=day===1?'embers':L.weighted(pool,r,i=>ROWS[i].w*(feast&&FIT[feast][i]!==undefined?FIT[feast][i]:1)||.0001);
    const [a,b]=day===1?[0,2]:L.pick(ROWS[id].span,r); return {day,id,a,b,ev}; }
  // Every day from the first, because each depends on the ones before it.
  function plan(day){ day=Math.max(1,Math.floor(day)||1); if(memo.seed!==S.seed)memo={seed:S.seed,days:[]}; while(memo.days.length<day)memo.days.push(make(memo.days.length+1,memo.days)); return memo.days[day-1]; }
  const mine=()=>{ const q=S.weather||(S.weather={}); if(!q.got||!q.seen){ const f=JSON.parse(JSON.stringify(L.FRESH.weather)); for(const k in f)if(q[k]===undefined||q[k]===null&&f[k])q[k]=f[k]; } return q; };
  // What it is doing now: what was made to happen, or what was going to.
  function now(){ if(!S)return 'clear'; const f=mine().force; if(f&&f.day===S.day&&ROWS[f.id])return f.id; const p=plan(S.day); return S.watch>=p.a&&S.watch<=p.b?p.id:'clear'; }
  const is=id=>now()===id;
  const event=()=>{ if(!S)return null; const f=mine().ev; if(f&&f.day===S.day)return f.id; return plan(S.day).ev; };
  // Where the odd thing is, when it is a ward that has it.
  const PLACES={hooded:['Old Vaneth','Eastreach','North Ward','South Road','West Wall','Lower Vaneth'],flood:['Lower Vaneth','Westreach','West Wall','Eastreach']};
  const place=(day,ev)=>{ const p=PLACES[ev||(day===S.day?event():plan(day).ev)]; return p?p[L.hash(S.seed,'where',day)%p.length]:null; };
  const NEWS={hooded:d=>'Somebody went round '+place(d,'hooded')+' in the night with a ladder. Every lamp in it has a sack over it.',meteor:()=>'The astronomers at the Moon Archive have asked everyone to stay in this evening, and have gone out.',bell:()=>'A church bell came off its beam in the night and left. It has been seen.',flood:d=>'The drains have come up in '+place(d,'flood')+'. People’s cellars are out in the street.'};
  // The almanac's word on a day. A storm-glass is never wrong.
  function guess(day,truth=.76,salt='almanac'){ const p=plan(day), r=L.rng(L.hash(S.seed,salt,day)); if(salt==='almanac'&&L.has('stormglass'))return p.id; if(r()<truth)return p.id; const pool=IDS.filter(i=>i!==p.id&&day>=(ROWS[i].from||1)); return L.weighted(pool,r,i=>ROWS[i].w); }
  // What one person says tomorrow will do. The old are usually right.
  const says=(name,elder)=>{ const id=guess(S.day+1,elder?.9:.62,'says'+name); return {id,line:ROWS[id].omen[L.hash(S.seed,name,S.day)%2]}; };
  function force(id,ev){ const q=mine(); q.force=id&&ROWS[id]?{id,day:S.day}:null; if(ev!==undefined)q.ev=ev&&EV[ev]?{id:ev,day:S.day}:null; return now(); }
  const row=id=>ROWS[id]||ROWS.clear, k=(name,other=1)=>{ if(!S)return other; const v=ROWS[now()][name]; return v===undefined?other:v; };
  // ---- mornings and bells
  const cats=['relic','organ','fish','loot'];
  function price(id,by){ const X=S.mk.x, one=q=>{ if(X[q]===undefined)return; X[q]=L.clamp(X[q]+by,-1.5,1.7); const h=S.mk.hist[q]; if(h&&h.length)h[h.length-1]=Math.round(X[q]*1000)/1000; }; if(L.GOODS[id])one(id); else if(cats.includes(id))one('c_'+id); else for(const g in L.GOODS)if(L.GOODS[g].cat===id)one(g); }
  const WHEN=['from the Working Watch','from the Market Watch','from the Still Hours','from the Ember Watch'];
  function morning(){
    const q=mine(), y=plan(S.day-1), p=plan(S.day); q.force=null; q.ev=null; q.hour=null; q.got={};
    // a cold night keeps a fish
    if(y.id==='frost'||p.id==='frost'&&p.a===0)for(const id in S.age)S.age[id]=Math.max(0,S.age[id]-1);
    for(const id in ROWS[p.id].prices)price(id,ROWS[p.id].prices[id]);
    if(p.ev==='flood')for(const [id,by] of [['rye',.2],['wool',.12]])price(id,by); if(p.ev==='hooded')price('lampoil',.22);
    if(p.ev)L.note(NEWS[p.ev](S.day)); q.bellAt=null;
    const g=guess(S.day+1); q.said={day:S.day+1,id:g};
    L.note((p.id==='clear'?'Clear today. ':ROWS[p.id].name+' today, '+WHEN[p.a]+'. ')+'The almanac has '+ROWS[g].name.toLowerCase()+' for tomorrow'+(L.has('stormglass')?', and so has the storm-glass.':'.')); }
  // The Cup sweep: one ticket in eight pays seven times over.
  function sweep(c){ const q=mine(); if(!q.sweep||q.sweep.day!==S.day)q.sweep={day:S.day,t:[]}; q.sweep.t.push(Math.round(c)); q.got.sweep=q.sweep.t.length; }
  function draw(){ const q=mine(), w=q.sweep; if(!w)return 0; q.sweep=null; let won=0; w.t.forEach((c,i)=>{ if(L.unit(S.seed,'sweep',w.day,i,S.tick)<.125)won+=c*7; }); if(won){ L.earn(won,'bets'); L.note('Your ticket came up in the Cup sweep: '+L.money(won)+'.'); L.say('They are shouting a number, and it is yours. '+L.money(won)+'.',5200); } else L.say('They are shouting a number. It is somebody else’s.',3600); return won; }
  let was=null;
  function bell(id,asleep){ const w=now(), q=mine(); if(q.sweep&&(id==='ember'||q.sweep.day!==S.day))draw(); if(!asleep&&w!=='clear'&&!q.seen[w])q.seen[w]=S.day;
    if(w==='downpour')for(const v in S.heat){ S.heat[v]=Math.max(0,S.heat[v]-5); if(!S.heat[v])delete S.heat[v]; }
    if(w==='embers'){ const r=L.rng(L.hash(S.seed,'drift',S.tick)); for(const g in L.GOODS)price(g,L.gauss(r)*.05); }
    if(w==='redmoon'&&q.up!==S.day){ q.up=S.day; S.graves={}; L.hooks.changed('graves'); }
    if(w==='nobells')S.toller=0; else if(was==='nobells'&&S.toller===0&&!S.flags.quiet)S.toller=1; was=w; }
  L.FRESH.weather={seen:{},got:{},force:null,ev:null,hour:null,said:null,star:null,sweep:null,bellAt:null,struck:0,ice:0,walked:0,star_:0,hours:0,up:0};
  L.mornings.push(morning); L.bells.push(bell);
  // ---- what it leaves lying about. Relics, so far as the Scriptorium is concerned.
  const LEFT={
    lampmoth:    {name:'lamp moth',          base:12, wt:.1,text:'As big as a glove, and as warm. It has pictures of eyes on it, and they are better than most eyes.'},
    clinker:     {name:'clinker with a light in it',base:9,wt:.6,text:'It fell out of the sky over Westreach and has not finished burning.'},
    thunderstone:{name:'thunderstone',       base:120,wt:1, text:'Roof lead, sand and somebody’s chimney, in one piece, in the shape of the lightning.'},
    stariron:    {name:'lump of star iron',  base:310,wt:4, text:'Older than the city. It is still a little warm, and so are you, if you stand near it.'},
    strawman:    {name:'straw constable',    base:34, wt:.5,text:'First prize. It has a whistle, and an expression.'}
  };
  for(const id in LEFT)L.ITEMS[id]={...LEFT[id],id,cat:'relic'};
  const KIT={
    stormglass:{name:'storm-glass',wt:.6,price:78,sold:['apothecary','bookseller'],single:true,text:'Camphor and spirits in a sealed tube. It is never wrong about tomorrow, and it looks sorry.'},
    skates:    {name:'bone skates',wt:1,price:44,sold:['saddler'],single:true,text:'Shin of ox, waxed cord. In a frost you go where you look, half as fast again.'},
    mothnet:   {name:'moth net',wt:.6,price:17,sold:['draper'],single:true,text:'Muslin on a hoop. Lamp moths take it well.'}
  };
  for(const id in KIT){ L.TOOLS[id]=KIT[id]; L.ITEMS[id]={...KIT[id],id,cat:'tool',base:KIT[id].price}; }
  L.MASKS.bonemask={name:'white mask',price:26,sold:[],heat:.85,text:'Plain, with two holes. Everyone in the Bone Night walk has one, and they are all the same face.'}; L.ITEMS.bonemask={wt:.3,...L.MASKS.bonemask,id:'bonemask',cat:'mask',base:26};
  // ---- the stalls in the fog. Each of them once a night, and none of them for coin alone.
  const FOG=[
    {id:'year', ask:'a year you were keeping for later',give:k=>'“One year, unused,” and '+L.money(Math.round(110*k)),can:()=>(S.bloodCut||0)<=45,go:k=>{ S.bloodCut=(S.bloodCut||0)+6; S.blood=Math.min(S.blood,L.bloodMax()); L.earn(Math.round(110*k),'fog'); return 'They hold it up to the lantern. You remember it as mostly rain.'; }},
    {id:'blood',ask:'thirty-five blood, in a jar they have brought',give:()=>'a wet page and two of red mend',can:()=>S.blood>42,go:()=>{ S.blood-=35; L.give('wetpage',1,{force:true}); L.give('redmend',2,{force:true}); return 'It does not hurt. The jar is labelled with somebody else’s name.'; }},
    {id:'guilt',ask:'a stranger’s guilt, taken off their hands',give:k=>L.money(Math.round(85*k)),can:()=>S.taint<=70,go:k=>{ L.taint(18); L.earn(Math.round(85*k),'fog'); return 'It was about a dog. You will be thinking about the dog for some time.'; }},
    {id:'nerve',ask:'forty of your nerve, wound on to a card',give:()=>'three things about tomorrow, all of them true',can:()=>S.nerve>=45,go:()=>{ L.nerve(-40); const m=[1,2,3].map(i=>L.market.rumour('fog'+i+S.tick,1)), t=plan(S.day+1); S.weather.said={day:S.day+1,id:t.id,sure:true}; return L.cap(L.listing(m.map(q=>q.name+' '+(q.up?'up':'down'))))+'. And '+ROWS[t.id].name.toLowerCase()+', whatever the almanac says.'; }},
    {id:'supper',ask:'the last three meals you ate',give:k=>L.money(Math.round(48*k)),can:()=>S.belly>=50,go:k=>{ S.belly=6; L.earn(Math.round(48*k),'fog'); return 'They eat them in front of you, standing up, with their eyes shut.'; }},
    {id:'relic',ask:'any relic you are carrying',give:()=>'another one, under a cloth',can:()=>!!worst(),go:()=>{ const id=worst(); L.take(id); const r=L.rng(L.hash(S.seed,'cloth',S.tick,S.day)), got=L.weighted(Object.keys(L.RELICS),r,i=>L.RELICS[i].odds); L.give(got,1,{force:true}); return 'Under the cloth: '+L.item(got).name+'. “No,” they say, before you ask.'; }},
    {id:'friend',ask:'the good opinion of the person who thinks best of you',give:()=>'a lock that has never been turned: three phials of vitriol',can:()=>!!best(),go:()=>{ const n=best(); L.like(n,-60,'sold'); L.give('vitriol',3,{force:true}); return n+' will pass you tomorrow and wonder who you remind them of.'; }},
    {id:'fish', ask:'one fish, any fish, wet',give:()=>'five cans of lamp oil',can:()=>!!fish(),go:()=>{ L.take(fish()); L.give('lampoil',5,{force:true}); return 'They put it under their coat, and it settles.'; }},
    {id:'cup',  ask:'',coin:k=>Math.round(95*k),give:()=>'a dead man’s cup, which the Toller respects',can:()=>true,go:()=>{ L.give('deadmans',1,{force:true}); return '“One careful owner,” they say.'; }}
  ];
  const worst=()=>Object.keys(S.sat).filter(i=>L.item(i).cat==='relic').sort((a,b)=>L.market.value(a)-L.market.value(b))[0], best=()=>Object.keys(S.standing).filter(n=>S.standing[n]>=35).sort((a,b)=>S.standing[b]-S.standing[a])[0], fish=()=>Object.keys(S.sat).filter(i=>L.item(i).cat==='fish').sort((a,b)=>L.market.value(a)-L.market.value(b))[0];
  const scale=()=>1+L.rank()*.5;
  const stalls=()=>{ const r=L.rng(L.hash(S.seed,'fogstalls',S.day)), left=FOG.slice(), out=[]; while(out.length<5)out.push(left.splice(Math.floor(r()*left.length),1)[0]); return out; };
  const took=id=>!!mine().got['fog_'+id];
  function deal(id){ const q=stalls().find(f=>f.id===id); if(!q||took(id)||!q.can())return null; const c=q.coin?q.coin(scale()):0; if(c&&!L.pay(c,'fog'))return null; mine().got['fog_'+id]=S.day; S.counts.fogdeals=(S.counts.fogdeals||0)+1; return q.go(scale()); }
  // ---- the hours. On the night with no bells one person can say what time it is.
  function toll(watch){ const q=mine(); if(!is('nobells')||q.hour)return false; q.hour={day:S.day,watch}; q.hours++; q.force={id:'clear',day:S.day}; S.toller=1; L.note('You rang the hour yourself. The city believed you.'); return true; }
  // How many of a thing you may still pick up today: moths, clinker, what blows past.
  const left=(what,most)=>Math.max(0,most-(mine().got[what]||0)), use=what=>{ const g=mine().got; g[what]=(g[what]||0)+1; };
  // ---- what the rest of the life feels of it
  const wanted=L.wanted, like=L.like, nerve=L.nerve;
  L.wanted=(ward,by)=>wanted(ward,by>0&&S&&is('ash')?by*.55:by);
  L.like=(name,by,why)=>like(name,by>0&&S&&is('embers')?by*1.5:by,why);
  L.nerve=by=>nerve(by>0&&S&&is('embers')?by*1.33:by);
  // Under a green sky every sign is awake, and a word asks half. Read where it is
  // asked for, so there is nothing to put back.
  for(const id in L.SPELLS){ const own=L.SPELLS[id].nerve; Object.defineProperty(L.SPELLS[id],'nerve',{enumerable:true,configurable:true,get:()=>S&&is('aurora')?Math.round(own*.5):own}); }
  for(const id in L.RUNES){ const own=L.RUNES[id].watch; if(own)Object.defineProperty(L.RUNES[id],'watch',{enumerable:true,configurable:true,get:()=>S&&is('aurora')?undefined:own}); }
  // More comes down the drains when it rains.
  const cache=L.under.cache; L.under.cache=(lv,c)=>{ const h=cache(lv,c); if(S&&is('downpour')&&!lv.worn){ const r=L.rng(L.hash(lv.seed,'wash',c.i)); if(r()<.35)h.coin+=Math.round((3+r()*7)*(1+lv.depth*.3)); if(r()<.09)h.items.push([L.pick(['ring','spoons','drownedcoin','candlestick'].filter(L.item),r),1]); } return h; };
  L.under.FOES.riser={name:'one who got up',hp:26,dmg:10,speed:3.4,reach:1.7,wind:.66,see:20,from:99,odds:0,body:true,street:true,has:'relic'};
  L.marks.LIST.push(
    ['w_eight','Weather eye','Be out under eight kinds of weather',()=>Object.keys(S.weather?.seen||{}).length>=8,120],
    ['w_struck','Iron in hand','Be struck by lightning, and get up',()=>!!S.weather?.struck,90],
    ['w_ice','Walked on the water','Cross the brook without a bridge',()=>!!S.weather?.ice,30],
    ['w_walk','The same face','Walk with the white masks to the graveyard, on Bone Night',()=>!!S.weather?.walked,80],
    ['w_star','Still warm','Dig up something that fell',()=>!!S.weather?.star_,100],
    ['w_hour','What time it is','Ring the hour on the night with no bells',()=>!!S.weather?.hours,140]);
  return {ROWS,IDS,EV,place,sweep,draw,plan,now,is,k,row,event,guess,says,force,price,stalls,took,deal,scale,toll,left,use,mine};
})();
