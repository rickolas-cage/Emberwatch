// ---- the Pit ------------------------------------------------------------------------------
// Under the Cinder and Keg there is a ring of sand with six rows of people round
// it. Eighteen nights, one after another; seven of them have a name on them. All
// that is arithmetic about it is here: the ladder, purses, odds, what the crowd
// thinks of you, who remembers you, whose sign you are wearing, and what a man
// in grey gloves would rather happened.
L.FRESH.pit={rung:0,won:0,lost:0,rep:22,wins:{},tries:{},day:0,n:0,done:{},rivals:[],sign:null,signDay:0,fix:null,fixDay:0,gloves:0,spite:0,live:null,loans:[],heal:[0,0],bet:[0,0],own:0,voice:1,fame:[],seen:0,below:0,watched:0,thrown:0};
L.pit=(()=>{
  // An older life may have some of this and not all of it.
  const whole=new WeakSet(), copy=v=>JSON.parse(JSON.stringify(v));
  const st=()=>{ if(!S.pit||typeof S.pit!=='object')S.pit={}; if(!whole.has(S.pit)){ for(const k in L.FRESH.pit)if(S.pit[k]===undefined)S.pit[k]=copy(L.FRESH.pit[k]); whole.add(S.pit); } return S.pit; };
  // Nights on the ladder. foes: rows of [kind, how many], one row to a wave.
  // rule: what is wrong with tonight. death: nobody rings the bell to save you.
  const NIGHTS=[
    {id:'kitchen', name:'The Kitchen Problem',  purse:24,  foes:[[['rat',4]],[['rat',5]]],               text:'Something has been at the flour. There are nine of it. The kitchen would like it to be the Pit’s problem.'},
    {id:'ladder',  name:'Two Men and a Ladder', purse:36,  tough:1.15, foes:[[['brawler',1],['ladder',1]]],          text:'They came to mend the roof. They were not paid. They have kept the ladder.'},
    {id:'agnes',   name:'Mutton Agnes',         purse:95,  champ:'agnes',  text:'Cook of this house for nineteen years. She has heard what you said about the stew.'},
    {id:'swan',    name:'It Is Only a Swan',    purse:54,  foes:[[['swan',1]]],                          text:'It is only a swan. People keep saying that, from further and further back.'},
    {id:'cudgels', name:'Cudgel Night',         purse:74,  rule:'cudgels', foes:[[['brawler',2]],[['brawler',1],['knife',1]]], text:'Everybody gets a cudgel and nobody gets anything else. You are lent one at the gate.'},
    {id:'long',    name:'Mr Long',              purse:180, champ:'long',   text:'Nine feet tall in his coat. Has never been seen to take it off, sit down, or eat with only one spoon.'},
    {id:'lights',  name:'Lights Out',           purse:108, rule:'dark',    foes:[[['knife',2]],[['brawler',2]]], text:'The lamps are put out. They each wear a bell on one ankle, to be fair to you.'},
    {id:'rope',    name:'One Rope',             purse:130, rule:'rope',    tough:1.3, foes:[[['brawler',2],['knife',1]]],   text:'Four people, one rope. Where one of you goes in a hurry, everybody goes.'},
    {id:'ottoline',name:'Dame Ottoline Carapace',purse:320,champ:'ottoline',text:'Of a very old family. She does not walk. She has a beetle for that, and he is called Bishop.'},
    {id:'drains',  name:'The Drains Are Up',    purse:165, rule:'flood',   foes:[[['net',1],['eel',2]],[['net',1],['eel',3]]], text:'It has rained, and the ring is the lowest part of the city that anybody admits to.'},
    {id:'sashes',  name:'Reds and Blues',       purse:205, rule:'teams',   foes:[[['brawler',2],['knife',1],['ladder',1]],[['net',1],['brawler',1]]], mates:['brawler','knife'], text:'Four in red, and two more who are late. Three in blue, and you are one of the blues. The other two have asked if you are any good.'},
    {id:'wenna',   name:'The Lock-Keeper',      purse:500, champ:'wenna',  text:'Wenna Sluice. She has kept the city’s water out for thirty years and nobody has ever said thank you.'},
    {id:'queue',   name:'The Queue',            purse:260, foes:[[['brawler',1]],[['net',1],['knife',1]],[['swan',1]],[['ladder',1],['knife',1]]], text:'They have been told to form a line. The line is about four waves long, and there is a swan in it.'},
    {id:'corrow',  name:'Old Corrow',           purse:700, champ:'corrow', text:'He trained the Lock-Keeper. He trained the one before her. He watched you beat her, and he has notes.'},
    {id:'hog',     name:'What Was Behind the Kitchen',purse:360,death:true,foes:[[['hog',1]]], text:'It went in there as a piglet, eleven years ago, and they built a wall in front of it. To the death; it has not been told there is another kind.'},
    {id:'tallow',  name:'Brother Tallow',       purse:980, champ:'tallow', text:'The chapel stopped lighting him, so he came here. He burns at both ends and at most of the places between.'},
    {id:'grudge',  name:'Everyone You Have Met',purse:500, rule:'grudge',  tough:1.15, foes:[[['brawler',2],['net',1]],[['knife',2],['net',1]],[['ladder',1],['brawler',1],['knife',1]]], text:'A benefit night, for the people you have put on their backs. They get first go.'},
    {id:'voice',   name:'The Owner of the Pit', purse:2600,champ:'voice',  death:true, text:'Nobody has seen the owner. The Voice says the owner is very much looking forward to it. To the death.'}
  ];
  const at=id=>NIGHTS.findIndex(n=>n.id===id), night=id=>id==='special'?special():NIGHTS[at(id)];
  const CHAMPS={agnes:'Mutton Agnes',long:'Mr Long',ottoline:'Dame Ottoline Carapace',wenna:'Wenna Sluice, the Lock-Keeper',corrow:'Old Corrow',tallow:'Brother Tallow',voice:'The Voice'};
  const TITLES=['Fresh Straw','Kitchen Help','Known to Ladders','Fed','Known to Swans','Handy','Not Nothing','Half a Name','Tied Up in It','A Name','Damp','Second Bill','First Bill','Held Over','Taught','By Request','Unlit','Everybody’s Fault','The House'];
  const title=()=>TITLES[Math.min(st().rung,TITLES.length-1)];
  const beaten=id=>(st().wins[id]||0)>0;
  const next=()=>NIGHTS[st().rung]||null;
  // One more thing on the slate each night, for people who have done the rest.
  const RULES=['dark','rope','flood','cudgels','teams'];
  function special(){ const r=L.rng(L.hash(S.seed,'special',S.day)), top=st().rung, rule=L.pick(RULES,r), pool=['brawler','knife','ladder','net'], m=Math.min(4,2+Math.floor(top/6)), row=()=>[[L.pick(pool,r),1],[L.pick(pool,r),1+(top>9&&r()<.5?1:0)]];
    const foes=[]; for(let i=0;i<Math.max(1,m-1);i++)foes.push(row()); if(rule==='flood')foes[0].push(['eel',2]); if(r()<.3&&rule!=='rope')foes.push([['swan',1]]);
    return {id:'special',name:'Tonight Only: '+L.pick({dark:['The Lamplighters’ Holiday','Find Your Own Feet'],rope:['The Family Rope','Close Friends'],flood:['Wash Night','Somebody Left It Running'],cudgels:['Sticks','A Simple Evening'],teams:['Two Sorts of Person','Pick a Side']}[rule],r),rule,foes,mates:rule==='teams'?['brawler','net']:undefined,purse:Math.round(40+top*17),text:'Made up this morning, out of who was still standing.'}; }
  // ---- money
  const LIMIT=3, today=()=>{ const q=st(); if(q.day!==S.day){ q.day=S.day; q.n=0; q.done={}; } return q; };
  const left=()=>Math.max(0,LIMIT-today().n), scale=()=>1+L.rank()*.12;
  // The first time is what the slate says. After that people have seen it, and
  // twice in one night they have only just seen it.
  function purse(id){ const n=night(id), q=today(); if(!n)return 0; const again=id==='special'?1:beaten(id)?(n.champ?.45:.4):1; return Math.round(n.purse*scale()*again*Math.pow(.5,q.done[id]||0)); }
  const swell=v=>v<20?.85:1+Math.max(0,(v-40)/60)*.5;
  const open=id=>id==='special'?st().rung>=4:at(id)<=st().rung;
  // What they give you against yourself. The House writes everything down.
  function chance(id){ const q=st(), n=night(id), w=id==='special'?Math.floor(q.won/4):q.wins[id]||0, l=(q.tries[id]||0)-w; return L.clamp((n.champ?.5:.6)+w*.2-Math.max(0,l)*.06,.34,.94); }
  const odds=id=>Math.min(id==='special'?1.3:9,Math.floor(.9/chance(id)*100)/100);
  // She takes money on you until she has seen you do it. After that there is only
  // tonight's extra, once a night, and she is careful with it.
  const backs=id=>{ const q=st(); return id==='special'?!(today().done.bet):!beaten(id); };
  const stakeMost=id=>Math.round((15+Math.max(0,id==='special'?st().rung:at(id))*9)*(1+L.rank()*.25));
  const stakes=id=>{ if(!backs(id))return []; const m=stakeMost(id); return [...new Set([Math.max(5,Math.round(m/4)),Math.round(m/2),m])]; };
  // ---- the crowd: 0 to 100, and everything you do in front of them
  const MOODS=[[88,'They are chanting'],[70,'They are on their feet'],[50,'They have put their drinks down'],[32,'They are watching'],[18,'They are talking to each other'],[0,'They have brought cabbages']];
  const mood=v=>MOODS.find(m=>v>=m[0])[1];
  const crowd=()=>({v:L.clamp(26+st().rep*.32,18,62),last:[],taunts:[],away:0,quiet:0,close:0,peak:0,low:100,t:0});
  function please(c,what,o={}){ const was=c.v; let by=0;
    if(what==='hit'){ const same=c.last.filter(s=>s===o.style).length; by=2.3*[1,.6,.3,.12,.05][Math.min(4,same)]; c.last.push(o.style); if(c.last.length>5)c.last.shift(); if(c.close>c.t-2.2)by*=1.7; c.quiet=0; }
    else if(what==='close'){ if(c.t-c.close<.8)return 0; c.close=c.t; by=4; }
    else if(what==='taunt'){ c.taunts=c.taunts.filter(q=>c.t-q<26); by=8*Math.pow(.55,c.taunts.length)*(o.brave?1.7:1); c.taunts.push(c.t); c.quiet=0; }
    else if(what==='hurt')by=o.n>14?1.5:.5;
    else if(what==='down')by=5+(o.style?6:0);
    else if(what==='show')by=o.n||6;
    else if(what==='shame')by=-(o.n||6);
    c.v=L.clamp(c.v+by,0,100); c.peak=Math.max(c.peak,c.v); return c.v-was; }
  // Standing off costs you slowly, and running away quickly.
  function wait(c,dt,o){ c.t+=dt; c.quiet+=dt; if(o.far>8.5&&!o.calm)c.away+=dt; else c.away=Math.max(0,c.away-dt*2); let by=0; if(c.away>2.6)by-=4.2; if(c.quiet>7&&!o.calm)by-=1.3; if(c.v>40)by-=.5+(c.v-40)*.035; c.v=L.clamp(c.v+by*dt,0,100); c.low=Math.min(c.low,c.v); return c.v; }
  // ---- people who fight here for a living, or did
  const NAMES=['Gaffer Tine','Ned Copperas','Bess Hollin','Wide Tobin','Ivo Strake','Mags Underhay','The Second Pellow','Dolly Garth','Cuthbert Nail','Hanno the Reasonable','Sal Tarrow','Quiet Bertrand','Lame Ansty','Jessamy Crook','Black Pudding Jack','Orrin Half-Past','Tib Mallow','Widow Skene','Fennel Rudge','Percy Drains'];
  const FEM=/Bess|Mags|Dolly|Sal|Jessamy|Tib|Widow/;
  function person(i,kind){ const name=NAMES[i%NAMES.length]; return {name,kind:kind||['brawler','knife','ladder','net'][L.hash('kind',name)%4],fem:FEM.test(name)}; }
  // Tonight's opponents by name: somebody with a grudge first, if anyone has one.
  function draw(id,r=Math.random){ const n=night(id), out=[], used=new Set(), q=st(), sore=q.rivals.filter(v=>v.sore).sort((a,b)=>b.n-a.n); let g=n.rule==='grudge'?9:(q.won>3&&r()<.62?1:0);
    for(const wave of n.foes||[]){ const row=[]; for(const [k,c] of wave)for(let i=0;i<c;i++){ if(['rat','swan','eel','hog'].includes(k)){ row.push({kind:k}); continue; } const v=g>0&&sore.find(s=>!used.has(s.name)); if(v){ g--; used.add(v.name); row.push({name:v.name,kind:v.kind,fem:v.fem,rival:v.n,tough:1+Math.min(.5,v.n*.12)}); continue; } let p,t=0; do{ p=person(Math.floor(r()*NAMES.length),k); }while((used.has(p.name)||q.rivals.some(s=>s.name===p.name))&&++t<60); used.add(p.name); row.push(p); } out.push(row); } return out; }
  function remember(p){ if(!p.name)return; const q=st(); let v=q.rivals.find(s=>s.name===p.name); if(!v){ if(q.rivals.length>=8)q.rivals.splice(q.rivals.findIndex(s=>!s.sore)>=0?q.rivals.findIndex(s=>!s.sore):0,1); v={name:p.name,kind:p.kind,fem:!!p.fem,n:0,day:S.day,sore:true}; q.rivals.push(v); } v.n++; v.day=S.day; if(v.n>=4){ v.sore=false; } return v; }
  // ---- whose sign you are wearing
  const SIGNS={
    baker:     ['a loaf, on the head, with the shop’s name on it in currants','loaf',   'Beasts can smell it. They come to you first and they come quicker.'],
    grocer:    ['a string of onions and a small flag','onions',                        'Your eyes run. So do theirs.'],
    chandler:  ['a hat with four lit candles round the brim','candles',                'You can be seen in any dark, and so can what is near you.'],
    draper:    ['a cape, eleven feet of it, in this season’s brown','cape',            'You are a little slower. When you turn round quickly it is magnificent.'],
    ironmonger:['a frying pan, strapped across the back','pan',                        'Things that hit you from behind hit the pan.'],
    saddler:   ['a bridle and one blinker','blinker',                                  'You look ridiculous. The crowd starts in a good mood.'],
    bookseller:['a page of a novel, pinned to the chest','page',                       'Opponents stop to read it. Then the bell goes.'],
    apothecary:['six leeches, live, in the shop’s colours','leeches',                  'They take a little. They also stop you bleeding.']
  };
  function offers(){ const q=st(); if(q.rung<1||q.sign||q.signDay===S.day)return []; const r=L.rng(L.hash(S.seed,'signs',S.day)), all=W.shops?W.shops().filter(d=>SIGNS[d.trade_]):[], out=[]; for(let t=0;t<20&&out.length<2&&all.length;t++){ const d=L.pick(all,r); if(out.some(o=>o.trade===d.trade_))continue; out.push({key:d.key,shop:d.called||d.name,trade:d.trade_,ward:d.ward,pay:Math.round((7+q.rung*3.4)*(1+L.rank()*.2)*(.8+L.wardOf(d.ward).wealth*.25)),left:3}); } return out; }
  function wear(i){ const o=offers()[i]; if(!o)return null; const q=st(); q.sign=o; q.signDay=S.day; return o; }
  const wearing=()=>st().sign?SIGNS[st().sign.trade][1]:null;
  // ---- the gentleman in the corner
  function gloves(){ const q=st(), n=next(); if(q.rung<3||q.fix||q.fixDay===S.day||left()<1)return null; if(L.unit(S.seed,'gloves',S.day)>.3)return null; const id=n&&!n.death?n.id:'special'; return {day:S.day,pay:Math.round(night(id).purse*scale()*.9+20+q.rung*6)}; }
  function shake(yes){ const o=gloves(), q=st(); if(!o)return null; q.fixDay=S.day; if(yes)q.fix=o; else q.spite=1; return o; }
  // ---- getting into it, and getting out
  function enter(id,stake){ const q=today(), n=night(id); if(!n||!open(id))return null; const paid=q.n<LIMIT; stake=paid&&!q.fix&&backs(id)?Math.min(stake||0,stakeMost(id)):0; if(stake&&!L.pay(stake,'bets'))stake=0;
    if(stake&&id==='special')q.done.bet=1; if(paid)q.n++; const fight={id,day:S.day,paid,stake,odds:odds(id),purse:paid?purse(id):0,tough:1+(q.spite?.16:0)+(id!=='special'&&beaten(id)?.1:0)}; if(q.spite){ fight.spite=true; fight.purse=Math.round(fight.purse*1.12); q.spite=0; } if(paid)q.tries[id]=(q.tries[id]||0)+1; q.live=fight; return fight; }
  // o: won, favour, secs, style, thrown (coin already picked up off the sand)
  function settle(o){ const q=today(), f=q.live; if(!f)return null; q.live=null; const n=night(f.id), out={won:o.won,lines:[],coin:0,first:false,name:n.name}, add=(what,v)=>{ out.lines.push([what,v]); out.coin+=v; };
    const fixed=q.fix; give_back();
    if(o.won){ q.won++; S.counts.pit=(S.counts.pit||0)+1; if(f.paid){ const base=f.purse; if(base){ L.earn(base,'purse'); add('The purse',base); const more=Math.round(base*(swell(o.favour)-1)); if(more>0){ L.earn(more,'purse'); add('For the way you did it',more); } else if(more<0){ const less=Math.min(S.coin,-more); S.coin-=less; add('Cabbages, swept up',-less); } } q.done[f.id]=(q.done[f.id]||0)+1; }
      if(f.stake){ const p=Math.round(f.stake*f.odds); L.earn(p,'bets'); add('Your bet on yourself, at '+f.odds.toFixed(2),p); }
      out.first=f.id!=='special'&&!beaten(f.id); if(f.id!=='special')q.wins[f.id]=(q.wins[f.id]||0)+1; if(out.first){ q.rung=Math.max(q.rung,at(f.id)+1); q.fame.unshift({id:f.id,day:S.day,secs:Math.round(o.secs||0),mood:Math.round(o.favour)}); if(q.fame.length>20)q.fame.length=20; out.title=title(); L.nerve(n.champ?30:10); if(n.champ){ L.note('You beat '+CHAMPS[n.champ]+' in the Pit. People who were not there have begun to describe it.'); if(n.champ==='voice')q.own=S.day; } }
      q.rep=L.clamp(q.rep+(o.favour-42)*.16+(n.champ?6:2),0,100);
      if(f.spite){ q.rep=L.clamp(q.rep+6,0,100); out.lines.push(['The man in grey gloves lifts his hat to you',0]); }
      if(fixed){ q.fix=null; q.gloves=2; out.lines.push(['You were paid to lose. Somebody will be along about that',0]); }
    } else { q.lost++; S.counts.pitlost=(S.counts.pitlost||0)+1; q.rep=L.clamp(q.rep-5+(o.favour>60?5:0),0,100); if(!o.dead){ const drop=Math.round(Math.min(S.coin*.1,20+q.rung*14)); if(drop>0){ S.coin-=drop; add('Missing from your purse',-drop); } } if(f.stake)out.lines.push(['Your bet on yourself',0]);
      if(fixed&&!o.dead){ q.fix=null; const good=(o.secs||0)>=40, p=good?fixed.pay:Math.round(fixed.pay*.4); L.earn(p,'fix'); L.taint(3); add(good?'From the man in grey gloves':'From the man in grey gloves, who wanted a performance',p); q.rep=L.clamp(q.rep-8,0,100); if(L.unit(S.seed,'told',S.day)<.35){ q.rep=L.clamp(q.rep-14,0,100); out.told=true; out.lines.push(['Somebody in the third row saw you choose where to fall',0]); } } }
    if(q.sign&&f.paid){ const s=q.sign, p=o.won?s.pay:Math.round(s.pay*.5); L.earn(p,'sign'); add('For wearing '+s.shop+'’s sign',p); if(--s.left<=0){ q.sign=null; out.lines.push(['They have asked for the sign back',0]); } }
    return out; }
  // What was thrown to you goes back, and so does what you were lent.
  function lend(id){ const q=st(); if(!id||L.has(id))return false; L.give(id,1,{force:true}); q.loans.push([id,S.hand]); S.hand=id; return true; }
  function give_back(){ const q=st(); let was=null; while(q.loans.length){ const [id,hand]=q.loans.pop(); if(L.has(id))L.take(id,1); was=hand; } if(was)S.hand=was==='fists'||L.has(was)?was:'fists'; }
  // A life picked up again half way through a bout was out of the ring when the
  // bell went, and that counts.
  function tidy(){ const q=st(); if(q.live){ q.live=null; q.lost++; q.rep=L.clamp(q.rep-8,0,100); L.note('You left the Pit in the middle of a bout, by a way nobody has found. They have put it down as a loss.'); } give_back(); }
  // ---- other people's bouts, and betting on them
  const WATCH=4; const seats=()=>{ const q=st(); if(q.bet[0]!==S.day)q.bet=[S.day,0]; return Math.max(0,WATCH-q.bet[1]); };
  function card(i=WATCH-seats()){ const r=L.rng(L.hash(S.seed,'card',S.day,i)), a=person(Math.floor(r()*NAMES.length)); let b; do b=person(Math.floor(r()*NAMES.length)); while(b.name===a.name); const p=.28+r()*.44; return {a,b,p,odds:[Math.floor(.92/p*20)/20,Math.floor(.92/(1-p)*20)/20],i}; }
  const spend=()=>[5,20,75,250,800].filter((v,i)=>i<=1+Math.floor(L.rank()/1.6));
  function back(side,n,r=Math.random){ if(!seats())return null; const c=card(); if(n&&!L.pay(n,'bets'))return null; st().bet[1]++; const win=r()<c.p?0:1; return {...c,side,n,win,pays:n&&side===win?Math.round(n*c.odds[side]):0}; }
  function collect(b){ st().watched++; if(b.pays)L.earn(b.pays,'bets'); return b.pays; }
  // ---- the corner
  const mendCost=()=>{ const q=st(); if(q.heal[0]!==S.day)q.heal=[S.day,0]; return Math.round((9+q.rung*1.5)*(1+L.rank()*.25)*(1+q.heal[1]*.6)*(beaten('corrow')?.6:1)); };
  function mend(){ const c=mendCost(); if(S.blood>=L.bloodMax()||!L.pay(c,'mend'))return false; st().heal[1]++; L.heal(42); L.nerve(12); return true; }
  // Your share, once it is yours to have a share of.
  const takings=()=>st().own?Math.round((60+L.unit(S.seed,'gate',S.day)*70)*(1+L.rank()*.18)):0;
  L.mornings.push(()=>{ const q=st(); if(q.own){ const t=takings(); L.earn(t,'gate'); L.note('The Pit took '+L.money(t)+' last night, after the sand.'); } if(q.rep>30)q.rep-=.6; if(q.rep<18)q.rep+=1.5; if(!q.seen&&S.day===2)L.note('There is a hatch open in the floor of the Cinder and Keg, and a noise coming out of it. People go down with money.'); if(q.rung>=1&&!q.own&&S.day%6===0&&next())L.note('Chalked on the wall by the Cinder and Keg: “'+next().name.toUpperCase()+'. BRING NOTHING YOU LIKE.”'); });
  L.deaths.push(()=>{ const q=st(); q.live=null; give_back(); });
  { const p=f=>()=>!!S.pit&&f(S.pit); L.marks.LIST.push(['pit','Sand in your boots','Win a bout in the Pit, under the Cinder and Keg',p(q=>q.won>=1),20],['pitchamp','Took the lid off','Beat a champion of the Pit',p(q=>Object.keys(CHAMPS).some(c=>q.wins[c])),80],['pitcrowd','Nothing thrown but money','Win a bout with the crowd chanting',p(q=>q.fame.some(f=>f.mood>=88)||!!S.flags.pitchant),150],['pitfour','They know your walk','Beat four champions of the Pit',p(q=>Object.keys(CHAMPS).filter(c=>q.wins[c]).length>=4),600],['pitown','The house always','Own the Pit',p(q=>!!q.own),2000]); }
  // ---- what the Voice says. {n}: them. {s}: whose sign.
  const SAY={
    hello:['Ladies. Gentlemen. Whatever that is in row four.','The bar is open. The bar was never closed. That is why some of you live here.','Tonight, in the sand, two parties who have not met, and will not be friends.','Settle. SETTLE. Put the dog down, sir, it is a ham.','Welcome to the Pit. The exits are where you came in, and it is raining there.'],
    you:['On my left, somebody who came down a ladder on purpose.','In the gate, a person of no fixed excuse.','You have seen them before. Some of you have forgiven them.','You know the walk. You know the smell. Please be kind, it is out of character.','The one you came to see. I am told. By them.'],
    sign:['Tonight’s fool is dressed by {s}.','In the colours of {s}, who asked me to say so, and paid me, and here we are.'],
    first:['First blood. Mop.','And THERE is the red. Thank you. Some people have dinner plans.'],
    good:['Oh, that was unkind.','Do that again. No, not to me.','I felt that, and I am in a box.','Row two would like to see that slower.','That is not in any of the books I burned.'],
    same:['The same again. We have a bar for that.','I have seen that one. So has {n}.','A person of one idea.'],
    close:['By a WHISKER.','Missed. The hair is dead, though.','That would have been your nose.','Oh, very nearly. We nearly had to sweep.'],
    hurt:['That will be a colour tomorrow.','Straight in the opinions.','And the crowd says the thing the crowd says.','Walk it off. Walk it somewhere.'],
    low:['You are leaking, dear.','I would sit down if I were you. I do sit down. It is lovely.','There is more of them out here than in there now.'],
    run:['And they are off. It is not that sort of event.','The sand is that way as well. It is all sand. You will not find a door.','Somebody tell them it is a CIRCLE.'],
    taunt:['Oh, they are waving. How nice.','Confidence. We sell it upstairs by the cup.','Do you hear that? That is money, thinking.'],
    boo:['Here come the vegetables.','The people have spoken, and they have spoken greens.','Mind the cabbage. It is the freshest thing in the building.'],
    chant:['LISTEN to them. They do not even know your name. They are just saying ‘that one’.','They are up. They are all up. The stairs were not built for this.'],
    coins:['Money, from people who owe me money.','That is a tip. Pick it up before I do.'],
    arm:['Somebody has thrown a weapon. Somebody always has one.','Row three has lent you something. Row three would like it back.'],
    dull:['I can hear my own teeth.','Somebody wake the drummer.','I have seen paint do this, and it finished sooner.'],
    down:['One DOWN.','And there goes {n}, to think about it.','{n} has found a comfortable place in the sand.'],
    win:['It is OVER. Somebody lift that arm. No, the one that works.','Your winner. Your WINNER. I take back most of it.','And that, for those at the back, was the end.'],
    lose:['And they are having a lie down.','Straw. STRAW. Bring the barrow with the good wheel.','We have all been there. I have not, but we all have.'],
    death:['Tonight is to the DEATH. The House regrets any inconvenience. The House does not regret it very much.'],
    fix:['Well. I have seen a man trip over a shadow, but never so carefully.'],
    rival:['{n} asked for this one. {n} asked twice.','You will remember {n}. {n} has not talked about anything else.']
  };
  const TALK={ // rivals, meeting you again
    again:['“You broke my nose on a {d}. I liked that nose.”','“I have been practising. On a door.”','“My mother was in row two, last time.”','“I told everybody I slipped.”','“Tonight I have brought both hands.”'],
    respect:['“You again. Good. I would only have been at home.”','“Not the ear this time. We agreed about the ear.”']
  };
  return {NIGHTS,CHAMPS,TITLES,SIGNS,MOODS,NAMES,SAY,TALK,LIMIT,at,night,next,title,beaten,open,left,purse,swell,chance,odds,backs,stakeMost,stakes,mood,crowd,please,wait,draw,person,remember,offers,wear,wearing,gloves,shake,enter,settle,lend,give_back,tidy,WATCH,seats,card,spend,back,collect,mendCost,mend,takings,special,get s(){ return st(); }};
})();
