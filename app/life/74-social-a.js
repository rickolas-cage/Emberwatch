// ---- the people ---------------------------------------------------------------------------
// Everyone in the city is somebody before you meet them: a temper, two things they
// love, one they hate, a worry, a secret, and an opinion of the neighbours. None of
// it is told. You find it out by talking, by being told by others, and by doing things
// to people, which they remember. L.soc holds the rules of it; what is said is in the
// files after this one, and what is seen is in 98-social.
L.soc=(()=>{
  // p: what you know of each person and what they remember of you. facts: what is going
  // round. notes: letters under your door. dates: what you have agreed to be at.
  const BASE={p:{},facts:[],serial:0,notes:[],dates:[],grudge:{},friend:{},love:{},wed:null,hall:null,tie:{},said:[],perks:{},gone:{},seen:{},due:[],cuts:0,party:{n:0,last:-9,log:[]},cards:{day:0,n:0,won:0},dance:{best:0,n:0,last:0},tales:0};
  L.FRESH.social=BASE; const copy=v=>JSON.parse(JSON.stringify(v));
  let sound=null; const X=()=>{ if(!S)return copy(BASE); let s=S.social; if(!s||typeof s!=='object')s=S.social=copy(BASE); if(s!==sound){ for(const k in BASE)if(s[k]===undefined||s[k]===null&&BASE[k]!==null||typeof s[k]!==typeof BASE[k]&&BASE[k]!==null)s[k]=copy(BASE[k]); sound=s; } return s; };
  const P=n=>{ const p=X().p; return p[n]||(p[n]={n:0,last:0,k:{},mem:[]}); }, known=n=>X().p[n];
  const scale=()=>1+L.rank()*.5, first=n=>n==='you'?'you':n.split(' ')[0]==='Old'||n.split(' ')[0]==='Brother'||n.split(' ')[0]==='Sister'||n.split(' ')[0]==='Mistress'||n.split(' ')[0]==='Captain'||n.split(' ')[0]==='Sergeant'?n.split(' ').slice(0,2).join(' '):n.split(' ')[0];

  // ---- who they are. The same in every life: it is you that changes.
  // likes, hates: what they can stand being answered with. k kindly, j a joke, p plainly,
  // a with a question, q by saying nothing, f with a compliment.
  const TEMPERS={
    dour:   {name:'dour',   likes:'qp',hates:'fj',turns:3,line:'Does not waste a good silence, and sees no reason you should.'},
    warm:   {name:'warm',   likes:'ka',hates:'q', turns:5,line:'Wants to know how you are, and waits for the answer.'},
    sly:    {name:'sly',    likes:'jf',hates:'p', turns:4,line:'Says one thing and watches which half of it you pick up.'},
    fretful:{name:'fretful',likes:'kq',hates:'j', turns:3,line:'Has already thought of how this could go wrong.'},
    grand:  {name:'grand',  likes:'fa',hates:'j', turns:4,line:'Would like it noticed that they are standing there.'},
    blunt:  {name:'blunt',  likes:'pj',hates:'fk',turns:3,line:'Says it. Then it has been said.'},
    dreamy: {name:'dreamy', likes:'aq',hates:'p', turns:4,line:'Is usually looking at something just past your shoulder.'},
    dry:    {name:'dry',    likes:'jp',hates:'f', turns:4,line:'Finds most things funny and will not tell you which.'}
  };
  const MANNER={k:'kindness',j:'a joke',p:'plain speaking',a:'being asked',q:'being left to finish',f:'a compliment'};
  const T=Object.keys(TEMPERS);
  // What a person can care about. gift: what they would like to be given for it.
  const TOPICS={
    bread:{name:'bread',gift:['bread','honey','cheese']},rain:{name:'the rain',gift:['wool','boots']},money:{name:'money',gift:['jarcoins','ring','goldwatch','drownedcoin']},graves:{name:'the dead',gift:['toothchain','coffinplate','veil','blackcandle','oathnail']},
    music:{name:'music',gift:['fiddle','musicbox']},cats:{name:'cats',gift:['saltfish','brookling','fallsalmon','mudgudgeon']},law:{name:'the Watch',gift:['picks','lantern']},beetles:{name:'beetles',gift:['honey','onions']},
    water:{name:'water',gift:['oathcarp','lampeel','glasspike','bellfish','rod']},gossip:{name:'other people',gift:['cider','decanter']},kin:{name:'family',gift:['portrait','toy','shawl','teaset']},work:{name:'their work',gift:['hinges','nails','hide','harness','plate']},
    books:{name:'books',gift:['psalter','atlas','wetpage','blackpsalm']},bells:{name:'bells',gift:['clock','bellshard']},roads:{name:'the roads',gift:['harness','atlas','boots']},moon:{name:'the moon',gift:['beeswax','amber','silk']}
  };
  const TK=Object.keys(TOPICS);
  // {my} {I} {self} turn with whoever is telling it.
  const SECRETS=['sold the same cart three times in one week','paid somebody to sit {my} guild examination','let a cousin go to gaol for something {I} did','watered the lamp oil for a whole winter','dug up an uncle, to check','ate the guild’s prize goose and then led the search for it','wrote both sides of a famous quarrel','signed for a parcel in the levy year and never handed it over','lost the chapel’s roof money on a beetle called Modesty','rang the wrong hour once, on purpose, to get home early','took a gold tooth from a dead neighbour and had it fitted','married somebody in the marsh and walked away from it','spent a night hiding a body that turned out to be asleep','told the Watch which door','never learned to read, and signed for the whole street','buried a chest, forgot where, and had the wrong garden dug up','made a rival ill with a pie','took a year’s pay for guarding an empty room','swapped two babies by accident and swapped them back, probably','paid for a statue of {self} and called it a surprise','sold {my} name to the jar woman and bought it back for double','carved the saint’s finger that everybody kisses','came back from the Assay with somebody else’s hands','told a whole wake the wrong life story','stole a bell rope and was put in charge of finding it','kept a second front door, and a second name to go with it','answered a love letter that was meant for next door, for two years','cheated at cards against a dying man, and lost','kept the money from a collection for {my} own funeral','swore an oath at the Rain Oath and crossed {my} fingers','learned to walk like a constable, and collected fines that way for a month','cut the rope on the market sign and blamed the wind','sat for the portrait of a martyr, for beer','read the neighbours’ post, resealed it, and corrected the spelling','told a friend their singing was good','lived for ten years on an aunt who did not exist'];
  // What keeps them up. fix: what would help: something you can bring (any of these), some
  // coin, or a word with somebody they know.
  const WORRIES=[
    {t:'There is a hole in my roof the shape of a duck. I lie there and look at it.',short:'a hole in the roof',fix:'coin',n:16,ok:'“It was the duck I minded,” they say. “You can get used to a hole.”'},
    {t:'I have had this cough since the levy. It has started to sound like a word.',short:'a cough that will not go',fix:['amber','violet','honey'],ok:'They drink it in front of you, in case you wanted to see. The cough thinks about it, and goes to bother somebody else.'},
    {t:'I said something to {tie}, and I would give a good deal to have it back.',short:'something said to {tie}',fix:'word',ok:'“They laughed?” they say. “I have not slept since the fair, and they laughed?”'},
    {t:'I am down to the last inch of candle, and the Still Hours are longer than an inch.',short:'no candles for the Still Hours',fix:['tallow','beeswax','lampoil'],ok:'They put one in each pocket straight away. “You do not know,” they say. “You go about in it. You do not have to sit and listen.”'},
    {t:'My mother’s clock stopped. I tell people the time from memory.',short:'a stopped clock',fix:['clock','goldwatch','hourglass'],ok:'It ticks. They hold it against the side of their head for a while, and you look at the street.'},
    {t:'The winter coat went to the Assay against the bill. I say that I do not feel it.',short:'no winter coat',fix:['wool','shawl','furcollar','dyecloth'],ok:'They put it round their shoulders and are immediately older, and pleased about it.'},
    {t:'Somebody has been moving my chair. One inch, every night. I live alone.',short:'a chair that moves',fix:['picks','hinges','nails'],ok:'They nail the chair to the floor. In the morning the table has moved. “That is fine,” they tell you. “I can live with a table.”'},
    {t:'I owe a man with a very quiet voice.',short:'a debt to a quiet man',fix:'coin',n:34,ok:'They come back lighter. “He said thank you,” they say. “It was the worst part.”'},
    {t:'I have not eaten with anybody since spring. I set two places. It is a habit.',short:'an empty second place',fix:['cheese','bread','saltfish','honey'],ok:'You eat it standing up in the doorway, the two of you, off one knife. The second place stays set, but it looks different.'},
    {t:'I think {tie} knows. I do not know what they know. But they know.',short:'whatever {tie} knows',fix:'word',ok:'“Nothing?” they say. “They know nothing at all?” They seem a little let down.'},
    {t:'There is a thing in the cellar that says good night. I have started to say it back.',short:'the voice in the cellar',fix:['blackcandle','saintfinger','oathnail','bellshard'],ok:'It has gone. They look sorry. “It had very good manners,” they say.'},
    {t:'I forget faces. I have been guessing for a year. I guessed you.',short:'forgetting faces',fix:['portrait','atlas','psalter'],ok:'They write names in the margins, small, with a drawing by each. Yours is not flattering, but it is you.'},
    {t:'My boots let in the street.',short:'boots with holes',fix:['boots','hide'],ok:'They walk up and down in them. There is no sound at all, which they say is the sound of money.'},
    {t:'The guild wants its dues, and wants them now, and I have a pie.',short:'guild dues',fix:'coin',n:24,ok:'“Paid,” they say, and show you the stamp, and then show it to a passer-by.'},
    {t:'I promised {tie} I would be somewhere tonight. I cannot face it, and I cannot say so.',short:'a promise to {tie}',fix:'word',ok:'“You told them I was ill,” they say. “Good. I will be ill. I am good at it.”'},
    {t:'The wedding ring went down a grate. I have been keeping that hand in my pocket.',short:'a lost ring',fix:['ring','necklace'],ok:'It is not the ring. You both know that. It fits, and the hand comes out of the pocket.'},
    {t:'I dream that the bell rings twelve and everybody is relieved except me.',short:'a dream about the bell',fix:['violet','emberleaf','cider','moonmilk'],ok:'“Nothing,” they report, the next time. “I dreamed about a shelf. It was a good shelf.”'},
    {t:'I have a tune in my head and I cannot get to the end of it.',short:'half a tune',fix:['musicbox','fiddle'],ok:'It takes an hour. Then there it is, four notes, and they sit down on the step as if somebody had cut a string.'}
  ];
  const HUMOURS={none:'You have not seen them laugh.',puns:'Puns, and then a look, to see if you got it.',cruel:'Laughs at falls. Checks on them after.',odd:'Laughs a day late.',self:'Mostly at their own expense.',low:'Anything to do with bottoms.'};
  // What gives them away at a card table.
  const TELLS=['touches their ear when the hand is good','goes quiet when the hand is good','talks more when the hand is bad','counts their coins when the hand is bad','smiles too early','looks at the door when the hand is bad'];
  const FAIR=['Nell Red-Sock']; const young=n=>FAIR.includes(n)||/the Younger$/.test(n);
  const CAST={};                                                  // people somebody has written: friends and sweethearts say who they are
  const memo=new Map();
  const folk=()=>W&&W.folk?W.folk():[], at=n=>{ let f=memo.get('@'); if(!f||f.n!==folk().length)memo.set('@',f={n:folk().length,m:new Map(folk().map(v=>[v.name,v]))}); return f.m.get(n); };
  function who(n){ let w=memo.get(n); if(w)return w; const u=(...k)=>L.unit('folk',n,...k), c=CAST[n]||{};
    const loves=[...(c.loves||[])], pool=TK.filter(t=>!loves.includes(t)); while(loves.length<2)loves.push(...pool.splice(Math.floor(u('love',loves.length)*pool.length),1)); const left=TK.filter(t=>!loves.includes(t));
    w={name:n,temper:c.temper||T[Math.floor(u('temper')*T.length)],loves,hate:c.hate||left[Math.floor(u('hate')*left.length)],worry:c.worry??Math.floor(u('worry')*WORRIES.length),secret:c.secret??Math.floor(u('secret')*SECRETS.length),humour:c.humour||Object.keys(HUMOURS)[Math.floor(u('humour')*6)],tell:Math.floor(u('tell')*TELLS.length),born:1+Math.floor(u('born')*28),young:young(n),open:c.open??u('open')<.58,cast:c};
    memo.set(n,w); w.fancy=c.fancy!==undefined?c.fancy:u('fancy')<.6&&!w.young?pickFancy(n,u('whom')):null; return w; }
  const rawTies=n=>(W&&W.ties?W.ties(n):[])||[];
  function pickFancy(n,r){ const near=rawTies(n).filter(t=>t.kind!=='kin'&&!young(t.name)).map(t=>t.name), me=at(n); if(near.length&&r<.62)return near[Math.floor(r/.62*near.length)]; if(!me)return null; const row=folk().filter(v=>v.name!==n&&v.ward===me.ward&&!young(v.name)&&!rawTies(n).some(t=>t.name===v.name&&t.kind==='kin')); return row.length?row[Math.floor(L.unit('fancy2',n)*row.length)].name:null; }
  // Who knows whom, with whatever has happened at your table since.
  const pair=(a,b)=>a<b?a+'|'+b:b+'|'+a;
  function ties(n){ const s=X(), out=rawTies(n).map(t=>({name:t.name,kind:s.tie[pair(n,t.name)]||t.kind})); for(const k in s.tie){ const [a,b]=k.split('|'), o=a===n?b:b===n?a:null; if(o&&!out.some(t=>t.name===o))out.push({name:o,kind:s.tie[k]}); } return out.filter(t=>t.name!==n&&!s.gone[t.name]); }
  const bind=(a,b,kind)=>{ X().tie[pair(a,b)]=kind; };
  const JOIN={'dour|dry':.8,'dour|warm':.5,'dour|grand':-1.2,'dour|sly':-.6,'dour|dreamy':-.3,'dour|blunt':.6,'dour|fretful':-.2,'fretful|warm':1.2,'dry|warm':.2,'grand|warm':.4,'sly|warm':-.3,'blunt|warm':-.2,'dreamy|warm':.6,'fretful|sly':-1,'grand|sly':1,'blunt|sly':-.9,'dreamy|sly':.3,'dry|sly':1.1,'fretful|grand':-.5,'blunt|fretful':-1.1,'dreamy|fretful':.7,'dry|fretful':-.7,'blunt|grand':-1.4,'dreamy|grand':-.1,'dry|grand':-.8,'blunt|dreamy':-.9,'blunt|dry':1.1,'dreamy|dry':.4};
  // How two people take to each other across a table, about -4 to 4.
  function chem(a,b){ const A=who(a),B=who(b); let v=A.temper===B.temper?(A.temper==='grand'?-1.3:.5):JOIN[[A.temper,B.temper].sort().join('|')]||0; for(const t of A.loves){ if(B.loves.includes(t))v+=1.3; if(B.hate===t)v-=1.4; } if(B.loves.includes(A.hate))v-=1.4; if(A.hate===B.hate)v+=.8;
    const t=ties(a).find(q=>q.name===b); if(t)v+={kin:.3,'an old friend':1.2,'a rival':-2.2,'someone they owe':-.8,'someone who owes them':-.4,'a workmate':.3,'walking out':2,'not speaking':-3,married:1.6}[t.kind]||0; if(A.fancy===b)v+=1; if(B.fancy===a)v+=1; return v+(L.unit('chem',pair(a,b))-.5)*1.2; }
  const thinks=(a,b)=>{ const v=chem(a,b); return v>2.4?'thinks the world of':v>1?'gets on with':v>-.6?'puts up with':v>-2?'would rather not sit next to':'cannot be in a room with'; };

  // ---- what they remember of you
  // [how it is put in the book, in their own words, how bad, does it get about]
  const MEM={
    broker:['You helped them work together.','We still use both sets of tools. You were right about that.',.9],
    side:['You spoke up for them.','You stood by me. I won’t forget it.',.7],
    passedOver:['You took the other side.','I took my name off the sign after that.',-.7],
    apprentice:['You worked a shift together.','I kept your apron on its peg.',.4],
    supper:['You ate together.','I had to ask them to leave the lamps on. We were still talking.',.55],
    shareplate:['You shared the last plate.','I remember what you did with that last helping. So does the cook.',.9],
    coldplate:['You missed supper.','I kept your place until they needed the chair.',-.6],
    returned:['You returned their keepsake.','It was the taking that hurt. I am glad you brought it back.',-.45],
    repaid:['You paid for what you sold.','I have the money. I would rather have the thing.',-.85],
    foundcoin:['They found the coins you left.','Five cinders in my lining. I have mended that coat every winter. I know when a pocket is new.',.5],
    met:['You met.'],robbed:['You went through their house.','You went through my drawers. I found one of your hairs in the spoons.',-1,'robbed'],pocket:['You had a hand in their pocket.','I still feel for my purse when I see you.',-1,'pocket'],lean:['You leaned on them for a debt.','You took it out of the sock. You know what was in that sock.',-1,'leaned'],debt:['You collected a debt from them.','You stood there while I counted it. I counted it twice.',-.4],
    kindness:['You paid what they owed.','You paid it. I never asked you why. I am not going to.',1,'paid'],evicted:['You put them out of their house.','I walk past it. You have not even changed the curtains.',-1,'evicted'],saved:['You got them out of a fire.','I still smell of smoke. I do not mind it.',1,'saved'],left:['You left them in a fire and took the spoons.','I was coughing. You were counting spoons.',-1,'left'],
    gift:['You gave them something.','I still have it. It is on the shelf where I can see it.',.6],hot:['You gave them something of their sister’s.','You gave me my own sister’s things. I had to give them back to her.',-.8,'hot'],shared:['You shared a smoke under the eaves.','We stood under the eaves that time. I think about the eaves.',.6],leaf:['You sold them leaf.','That leaf of yours. I watched the wall for an hour. It was a good wall.',.3],stole:['They caught you stealing.','I turn my sleeves out when I see you. Then I remember that it was your sleeves.',-.8,'stole'],
    talk:['You talked.'],good:['You had a good talk.','I enjoyed that, the other night. I do not usually.',.5],bad:['You said the wrong thing.','You have a way of putting things. Somebody should tell you.',-.4],worry:['You helped when nobody else had.','I sleep now. I thought you should know that it was you.',1,'helped'],party:['You had them to dinner.','That dinner. I have told people about it, and I told them the truth.',.7],badparty:['You had them to a dinner that went wrong.','I have been to funerals with better conversation. And better soup.',-.5],
    danced:['You danced.','My feet have forgiven you. My hat has not.',.5],date:['You walked out together.','I went past the place we stood. I stood there. Then I felt foolish.',.8,'walked'],jilt:['You ended it.','I was going to say something clever when I saw you. I had it ready. It has gone.',-1,'jilted'],lied:['You told a lie about them.','It was you. I followed it back, door by door, and at the last door it was you.',-1,'liar'],black:['You asked for money to keep quiet.','I pay my debts. I also remember them.',-1,'black'],amends:['You made it right.','We are even. I have decided that we are even.',.4,'amends'],
    scene:['You did something together.','I was thinking about that night. Not for any reason.',.8],missed:['You said that you would come, and did not.','I waited. I had brought two cups.',-.5],cards:['You took their money at cards.','You have my eleven cinders. I hope they are happy.',-.2],hurt:['You did them harm.','I have not forgotten. I have tried. It is still there in the morning.',-.8],helped:['You did them a good turn.','You did me a good turn. I am waiting to hear what it cost.',.6],wed:['You were married.','We are married. I keep finding that out.',1]
  };
  const WHY={burglary:'robbed',theft:'stole',crime:'stole'}, SILENT=new Set(['kin','heard','home','met','talk','strange','table','rumoured','small']);
  function remember(n,kind,x){ const m=P(n).mem, l=m[m.length-1]; if(l&&l[1]===kind&&l[0]===S.day)return; m.push([S.day,kind,x??null]); if(m.length>9)m.splice(m.findIndex(q=>!['robbed','evicted','saved','worry','wed','jilt','lied'].includes(q[1])),1); }
  // Every change in how somebody feels about you passes through here on its way.
  const plain=L.like; L.like=(name,by,why)=>{ const v=plain(name,by,why); if(name&&S&&!SILENT.has(why))try{ felt(name,by,WHY[why]||why); }catch(e){ if(L.strict)throw e; } return v; };
  function felt(n,by,why){ const kind=MEM[why]?why:Math.abs(by)>=12?(by<0?'hurt':'helped'):null; if(!kind)return; remember(n,kind); const M=MEM[kind]; if(M[3])tell(M[3],'you',n,{by:n,true:true}); if(by<=-14){ const g=X().grudge[n]||(X().grudge[n]={n:0,since:S.day,acts:0}); g.n=Math.min(100,g.n-by); g.last=S.day; } }
  // The last thing worth bringing up, if there is one.
  const sore=n=>{ const m=(known(n)?.mem||[]).filter(q=>MEM[q[1]]?.[2]&&MEM[q[1]][1]); return m.length?m.sort((a,b)=>Math.abs(MEM[b[1]][2])*1/(1+(S.day-b[0])*.12)-Math.abs(MEM[a[1]][2])*1/(1+(S.day-a[0])*.12))[0]:null; };
  const know=(n,k)=>{ const p=P(n); if(p.k[k])return false; p.k[k]=S.day; return true; }, knows=(n,k)=>!!known(n)?.k[k];
  const KNOW=['temper','love0','love1','hate','humour','worry','fancy','secret'], knownCount=n=>KNOW.filter(k=>knows(n,k)).length;
  // Stranger, acquaintance, friend, close: standing alone is not enough, you have to have talked.
  function stage(n){ const st=L.standing(n), p=known(n), t=p?p.n:0; if(st<=-45)return 'enemy'; if(st<=-15)return 'sour'; if(S&&S.mate===n)return 'close'; if(st>=65&&t>=5)return 'close'; if(st>=32&&t>=3)return 'friend'; if(st>=8&&t>=1||t>=2)return 'known'; return 'stranger'; }
  const STAGE={enemy:'An enemy',sour:'Sour on you',stranger:'A face',known:'You nod to each other',friend:'A friend',close:'Close'};
  const turn=(s,w)=>s.replace(/\{(my|I|self)\}/g,(m,k)=>({me:{my:'my',I:'I',self:'myself'},they:{my:'their',I:'they',self:'themselves'},you:{my:'your',I:'you',self:'yourself'}})[w][k]);
  const secret=(n,w='they')=>turn(SECRETS[who(n).secret],w), worry=n=>{ const w=WORRIES[who(n).worry], t=ties(n).find(q=>q.kind!=='kin')||ties(n)[0], tie=t?t.name:folk()[L.hash('w',n)%Math.max(1,folk().length)]?.name||'somebody'; const f=s=>s.replace(/\{tie\}/g,tie); return {...w,t:f(w.t),short:f(w.short),tie}; };

  // ---- what is going round
  // Three tellings of each: what happened, what they heard, and what it has become. w: what
  // hearing it does to how somebody feels about {a}. juicy: how fast it travels.
  const FACTS={
    lostwages:{w:0,juicy:1,t:['{a} found the wage box empty','{a} lost a week’s wages to thieves','{a} has put a price on a thief’s head']},
    partners:{w:0,juicy:.8,t:['{a} and {b} are sharing a workbench','{a} and {b} have gone into business together','{a} and {b} are buying the whole street']},
    splitwork:{w:0,juicy:1,t:['{a} and {b} have parted ways at work','{a} and {b} split their tools right down the middle','{a} owes {b} half an anvil']},
    robbed:  {w:-15,juicy:1,t:['{a} went through {b}’s drawers while {b} was asleep','{a} emptied every house in {b}’s street in one night','{a} robbed {b} with the help of a trained goose, and the goose gave the orders']},
    pocket:  {w:-9,juicy:.7,t:['{a} had a hand in {b}’s pocket','{a} took {b}’s purse, belt and one glove','{a} stole {b}’s trousers in the open street, and {b} thanked them']},
    leaned:  {w:-12,juicy:.8,t:['{a} frightened a debt out of {b}','{a} held {b} upside down until the money came out','{a} ate a letter in front of {b}, slowly, and {b} paid']},
    paid:    {w:12,juicy:.6,t:['{a} paid what {b} owed, and said nothing about it','{a} paid off half of {b}’s street','{a} is dying, and is giving it all away, beginning with {b}']},
    evicted: {w:-20,juicy:1,t:['{a} put {b} out of doors with the kettle still warm','{a} put out {b} and eleven others, one of them in a bath','{a} turned {b} out, moved in, and is wearing their slippers']},
    saved:   {w:18,juicy:1,t:['{a} walked into a burning house and brought {b} out','{a} carried {b} out of a fire under one arm, and a dresser under the other','{a} told the fire to stop, and it did']},
    left:    {w:-24,juicy:1,t:['{a} left {b} in the smoke and saved the spoons','{a} set the fire, for the spoons','{a} has never once been seen to eat with a fork']},
    hot:     {w:-6,juicy:.6,t:['{a} gave {b} a present that belonged to {b}’s sister','{a} gives stolen goods to orphans, who are then arrested','{a} stole {b}’s sister']},
    stole:   {w:-8,juicy:.6,t:['{b} caught {a} with a full sleeve','{a} has a special coat for it, with a shelf','{a} stole a counter, and the shop fell in']},
    helped:  {w:9,juicy:.4,t:['{a} sorted out that trouble of {b}’s','{a} sits up at night doing good to people','{a} is a saint, or wanted for something, or both']},
    walked:  {w:0,juicy:1.2,t:['{a} was seen walking out with {b}','{a} and {b} are to be married by the weekend','{a} has married {b} already, in a boat, and the boat has gone down']},
    jilted:  {w:-9,juicy:1.2,t:['{a} threw {b} over','{a} threw {b} over by letter, and the letter was short a stamp','{a} threw {b} over a bridge']},
    liar:    {w:-14,juicy:1,t:['{a} made up a story about {b}','{a} makes up stories about everybody, and charges by the word','nothing {a} has ever said was true, including the name']},
    black:   {w:-18,juicy:.7,t:['{a} took money from {b} to keep quiet about something','{a} has half the street paying weekly','{a} keeps a drawer with everybody’s letters in it, in order']},
    amends:  {w:8,juicy:.5,t:['{a} went and said sorry to {b}, out loud','{a} wept on {b}’s step until a bucket was fetched','{a} has been going round apologising, and nobody will say what for']},
    died:    {w:-3,juicy:.9,t:['{a} died, and was up again by supper','{a} dies every week, for the rest','{a} is on the fourth body, and it does not fit']},
    dug:     {w:-14,juicy:.9,t:['{a} was up at the Old Graveyard with a spade','{a} has been selling people’s grandfathers','{a} has a grandfather of everybody’s at home, sitting round a table']},
    bought:  {w:2,juicy:.5,t:['{a} has bought a door','{a} is buying the whole street, one door at a time','{a} is buying doors for a very large draughty thing that has not been seen yet']},
    grafted: {w:-7,juicy:.9,t:['{a} has had something put in at Needle’s','{a} is about half somebody else by now','{a} was sent back, for parts, and it was {a} who came to collect them']},
    gaoled:  {w:-6,juicy:.7,t:['{a} spent a night in the Northwatch cells','{a} has a cell at Northwatch with curtains up','{a} bit the sergeant, and the sergeant enjoyed it']},
    won:     {w:4,juicy:.5,t:['{a} has a beetle that wins','{a}’s beetle has been offered a seat in the Great Hall','{a} is a beetle']},
    fought:  {w:3,juicy:.7,t:['{a} put down somebody with a knife, in the street','{a} put down nine, with a chair','{a} was the one with the knife']},
    // what they say of each other
    quarrel: {w:-6,juicy:.8,t:['{a} and {b} are not speaking','{a} threw a shoe at {b}, and {b} kept it','{a} has had {b} measured for a coffin']},
    sweet:   {w:0,juicy:1.2,t:['{a} is sweet on {b}','{a} wrote {b} a poem, and it rhymed','{a} has {b}’s name tattooed, spelled wrong']},
    owes:    {w:-4,juicy:.6,t:['{a} owes {b} a good deal of money','{a} has pawned the bed to pay {b}, and sleeps on the ticket','{a} sold {b} a kidney, and it was not {a}’s']},
    secret:  {w:-10,juicy:1.3,t:['{a} {secret}','{a} {secret}, and was seen','{a} {secret}, and would do it again, and has']},
    luck:    {w:3,juicy:.5,t:['{a} found eleven cinders in an old boot','{a} found a fortune in a boot, and the foot has come back for it','{a} has a magic boot']},
    ill:     {w:0,juicy:.6,t:['{a} has been poorly','{a} is at death’s door, and has complained about the draught','{a} died on Tuesday and is being very brave about it']},
    asked:   {w:0,juicy:1.1,t:['{a} is going to ask {b} to marry','{a} asked {b}, and {b} asked for time, and a chair','{a} asked {b} from under a window, and the wrong window said yes']},
    wedded:  {w:2,juicy:1.2,t:['{a} and {b} were married','{a} and {b} were married, and it rained indoors','{a} and {b} were married twice, to be sure']},
    dinner:  {w:5,juicy:.8,t:['{a} gave a dinner, and {b} is still talking about it','{a} gave a dinner that went on for two days','{a} gave a dinner, and one of the guests was the dinner']},
    feud:    {w:-7,juicy:1,t:['{a} and {b} fell out over {a2} dinner table','{a} and {b} fought with fish','{a} and {b} have divided the city between them, down the middle of a pie']},
    // what you can say of somebody, if you have a mind to
    informer:{w:-22,juicy:1.1,lie:'Tells the Watch things',t:['{a} tells the Watch things','{a} has a brass button from the Watch, sewn inside','{a} IS the Watch']},
    waters:  {w:-9,juicy:.8,lie:'Waters the goods',t:['{a} waters whatever it is they sell','{a} sells water, and waters it','{a} has sold somebody the same water twice']},
    cheat:   {w:-13,juicy:1,lie:'Cheats at cards',t:['{a} cheats at cards','{a} cheats at cards, and at patience','{a} cheated Death at cards, and Death would like a word']},
    noble:   {w:14,juicy:1,lie:'Is somebody’s lost heir',t:['{a} is somebody’s lost heir','{a} is owed a castle, and has seen the drawing','{a} has a birthmark in the shape of the levy']},
    spell:   {w:-12,juicy:1.2,lie:'Sours milk by looking',t:['{a} looked at some milk, and it turned','{a} looked at a cow','{a} is not allowed near cows, by order']}
  };
  const LIES=Object.keys(FACTS).filter(k=>FACTS[k].lie);
  const pickn=(list,n,r)=>{ const a=[...list], out=[]; while(a.length&&out.length<n)out.push(a.splice(Math.floor(r()*a.length),1)[0]); return out; };
  // Something has happened, or is said to have. by: who starts it off.
  function tell(kind,a,b,o={}){ const s=X(), F=FACTS[kind]; if(!F)return null; const had=s.facts.find(f=>f.k===kind&&f.a===a&&f.b===(b||null)&&S.day-f.day<4); if(had)return had; const f={id:++s.serial,k:kind,a,b:b||null,day:S.day,d:0,true:o.true!==false,by:o.by||null,heard:{}}; if(o.by&&o.by!=='you')f.heard[o.by]='saw it'; if(o.to)f.heard[o.to]=o.by||'you';
    const near=o.near||(o.by&&o.by!=='you'?ties(o.by).map(t=>t.name):[]); for(const n of near.slice(0,2))if(n!==a&&n!==b&&!f.heard[n])f.heard[n]=o.by||'somebody'; s.facts.push(f); while(s.facts.length>17)s.facts.splice(0,1); return f; }
  const N=n=>n==='you'?'you':n;
  function text(f,at='you'){ const t=FACTS[f.k].t[Math.min(2,f.d)], sec=f.k==='secret'?secret(f.a,f.a==='you'?'you':'they'):''; let s=t.replace('{secret}',sec).replace(/\{a2\}/g,f.host==='you'?'your':f.host?f.host+'’s':'a').replace(/\{a\}’s/g,f.a==='you'?'your':f.a+'’s').replace(/\{b\}’s/g,f.b==='you'?'your':f.b+'’s').replace(/\{a\}/g,N(f.a)).replace(/\{b\}/g,N(f.b||'somebody'));
    if(f.a==='you')s=s.replace(/\byou has\b/g,'you have').replace(/\byou is\b/g,'you are').replace(/\byou was\b/g,'you were').replace(/\byou dies\b/g,'you die').replace(/\byou sits\b/g,'you sit').replace(/\byou gives\b/g,'you give').replace(/\byou makes\b/g,'you make').replace(/\byou keeps\b/g,'you keep').replace(/\bcharges by\b/,'charge by').replace(/\band is\b/g,'and are').replace(/, and was up/,', and were up').replace(/who came to/,'who came to').replace(/\bthe name\b/,'your name').replace(/^you tells\b/,'you tell').replace(/^you IS\b/,'you ARE').replace(/^you cheats\b/,'you cheat').replace(/ thanked them$/,' thanked you').replace(/, and has /,', and have '); return s; }
  const heardBy=n=>X().facts.filter(f=>f.heard[n]&&f.a!==n), about=n=>X().facts.filter(f=>f.a===n&&Object.keys(f.heard).length>0);
  // Each bell a story goes to a few more people, and sometimes a different story arrives.
  function spread(){ const s=X(), r=L.rng(L.hash(S.seed,'spread',S.tick)), all=folk(); let loud=0; for(const f of s.facts){ const age=S.day-f.day, n=Object.keys(f.heard).length; if(age>7||n>50)continue; const F=FACTS[f.k]; let got=0; const next=[];
      for(const h of Object.keys(f.heard).slice(-26)){ const w=who(h), p=.26*F.juicy*(w.loves.includes('gossip')?1.8:1)*(w.temper==='dour'?.5:w.temper==='sly'?1.4:1)*(1-age*.09); for(const t of ties(h)){ if(got>=9||f.heard[t.name]||t.name===f.a||next.some(q=>q[0]===t.name))continue; if(r()<p&&t.kind!=='a rival'){ next.push([t.name,h]); got++; } } }
      if(all.length&&r()<.5*F.juicy&&n){ const v=all[Math.floor(r()*all.length)].name, h=Object.keys(f.heard)[0]; if(!f.heard[v]&&v!==f.a)next.push([v,h]); }
      for(const [n2,from] of next){ f.heard[n2]=from; hear(n2,f); loud++; }
      if(next.length&&f.d<2&&r()<.13*F.juicy+(n>18?.1:0))f.d++; }
    s.facts=s.facts.filter(f=>S.day-f.day<=9); return loud; }
  function hear(n,f){ const F=FACTS[f.k]; if(f.a==='you'&&F.w&&!(f.k==='walked')){ const soft=L.standing(n)>40&&F.w<0?.4:1; L.like(n,F.w*.34*soft*(1+f.d*.18),'heard'); } if(f.k==='walked'&&f.a==='you')jealous(n,f); if(f.by==='you'&&!f.true&&f.b===null&&n===f.a)traced(f); }
  // Whoever is walking out with you hears that you were walking out with somebody else.
  function jealous(n,f){ const l=X().love[n]; if(!l||l.st<2||f.b===n||l.over)return; l.sore=f.b; l.soreDay=S.day; }
  // A lie comes home. The more people have it, the shorter the way back to you.
  function lies(){ const s=X(), r=L.rng(L.hash(S.seed,'lies',S.tick)); for(const f of s.facts)if(f.by==='you'&&!f.true&&!f.found){ const n=Object.keys(f.heard).length; if(n>4&&r()<Math.min(.024,n*.0011)*(L.graft('tongue')?.6:1))traced(f); } }
  function traced(f){ if(f.found)return; f.found=S.day; L.like(f.a,-48,'lied'); L.note(f.a+' has followed a story about them back through '+Math.max(2,Object.keys(f.heard).length)+' people, and at the end of it was you.'); }
  // Follow a story back from somebody who told it to you: who told them, and who told them.
  function trail(f,from){ const out=[from]; let n=from; for(let i=0;i<14;i++){ const p=f.heard[n]; if(!p||p==='saw it'){ return {way:out,end:n,saw:true}; } if(p==='you')return {way:out,end:'you'}; if(p==='somebody'||out.includes(p))return {way:out,end:f.by||n}; out.push(p); n=p; } return {way:out,end:f.by||n}; }

  // ---- what the street thinks of you, taken together
  function renown(){ let good=0,bad=0,n=0; for(const f of X().facts)if(f.a==='you'){ const h=Object.keys(f.heard).length, w=FACTS[f.k].w; n+=h; if(w>0)good+=w*h; else bad-=w*h; } return {good:Math.round(good/12),bad:Math.round(bad/12),n}; }
  const ofYou=n=>heardBy(n).filter(f=>f.a==='you').sort((a,b)=>Math.abs(FACTS[b.k].w)-Math.abs(FACTS[a.k].w));

  // ---- a rumour of your own. Whether they take it depends on what they already think.
  function plant(to,about_,kind){ const s=X(), w=who(to), F=FACTS[kind]; if(!F||!F.lie)return {ok:false,why:'no'}; if(s.lieDay===S.day&&(s.lieN||0)>=2)return {ok:false,why:'enough'}; if(s.lieDay!==S.day){ s.lieDay=S.day; s.lieN=0; } s.lieN++; const c=chem(to,about_)*(F.w<0?-1:1), p=L.clamp(.46+c*.13+L.standing(to)*.003+(w.loves.includes('gossip')?.14:0)+(w.temper==='sly'?.08:w.temper==='dour'?-.12:0),.08,.94), r=L.unit(S.seed,'plant',to,about_,kind,S.tick);
    if(r>p){ if(c<-1.2||r>.96){ L.like(to,-10,'small'); L.like(about_,-22,'lied'); return {ok:false,why:'told'}; } L.like(to,-4,'small'); return {ok:false,why:'doubt'}; }
    const f=tell(kind,about_,null,{by:'you',to,true:false}); s.tales++; return {ok:true,f}; }
  // Somebody would pay to have a thing said about somebody else.
  function wants(n){ const w=who(n), rival=ties(n).find(t=>t.kind==='a rival'||t.kind==='not speaking'); if(!rival||w.young||L.unit(S.seed,'wants',n,Math.floor(S.day/3))>(w.temper==='sly'?.7:.28))return null; return {about:rival.name,pay:Math.round(L.clamp((9+L.unit('wp',n)*12)*scale()*wealth(n),6,120))}; }
  const wealth=n=>{ const v=at(n); return v&&L.WARDS[v.ward]?L.wardOf(v.ward).wealth:1; };
  // What somebody would pay for you to forget what you know.
  function price(n){ return Math.round((20+L.unit('price',n)*36)*wealth(n)*(1+L.rank()*.3)); }
  function squeeze(n){ const p=P(n), k=p.sq||0; if(!knows(n,'secret')||p.sqDay!==undefined&&S.day-p.sqDay<3)return {ok:false,why:'soon'}; const t=who(n).temper, bold={blunt:.55,grand:.3,sly:.4,dour:.5,dry:.45,warm:.2,fretful:.05,dreamy:.25}[t]+k*.16; p.sqDay=S.day; p.sq=k+1; const pay=Math.round(price(n)*Math.pow(.6,k)); L.taint(3); if(L.unit(S.seed,'sq',n,S.day)<bold){ L.like(n,-40,'black'); L.wanted(at(n)?.ward||'Cinder Market',8); return {ok:false,why:'bold'}; } L.earn(pay,'black'); L.like(n,-46,'black'); return {ok:true,pay}; }

  // ---- letters
  function note(o){ const s=X(); s.notes=s.notes.filter(q=>q.until>=S.day&&!q.done); if(s.notes.length>=7||s.notes.some(q=>q.from===o.from&&q.kind===o.kind))return null; const q={id:++s.serial,day:S.day,until:S.day+2,...o}; s.notes.push(q); return q; }
  const notes=()=>X().notes.filter(q=>!q.done&&q.until>=S.day);
  const LINES={dinner:['Supper at mine tonight. There will be soup, and people. Come at the Ember Watch, or do not, but say.','I am having a few people in. You are one of them, if you like. Bring nothing. If you bring something, bring cheese.'],cards:['Cards at the Gilded Finch tonight. We are one short, and you look as if you have money.','We play at the Finch. It is friendly. It is not very friendly.'],
    birthday:['It is my birthday. I am telling you so that you cannot say you did not know.','I am older today. Nobody has said anything. I thought that you might.'],dance:['They are dancing at the Keg tonight. I will be the one by the wall, looking as if I had chosen it.','There is a fiddler at the Keg. I do not dance. I will be there at the Market Watch, not dancing.'],
    walk:['I walk out past the lamps most evenings. I do not say that to everybody.','There is a place with a view. I have never shown it to anyone who did not talk through it. I am willing to risk it.'],thanks:['You will find something on the step. Do not make a fuss.','This is for the other day. You know which.'],threat:['I know which window is yours.','You will have forgotten me. I have not been given that chance.'],funeral:['There is a service at the New Chapel for somebody. We cannot get the name to stay. Come, if you knew them. Come if you did not.']};
  const friends=()=>Object.keys(X().p).filter(n=>['friend','close'].includes(stage(n))&&!X().gone[n]), foes=()=>Object.keys(X().grudge).filter(n=>X().grudge[n].n>=24&&L.standing(n)<=-20);
  const birthday=(n,d=S.day)=>((d-1)%28)+1===who(n).born;

  // ---- grudges, and what comes of them
  function brood(){ const s=X(), r=L.rng(L.hash(S.seed,'brood',S.day)); for(const n of Object.keys(s.grudge)){ const g=s.grudge[n]; if(L.standing(n)>-12){ delete s.grudge[n]; continue; } g.n-=2; if(g.n<=0){ delete s.grudge[n]; continue; } if(g.n<30||S.day-g.last<1||s.due.length>1||who(n).young)continue;
      if(r()<.16+g.n*.0032){ const t=who(n).temper, rich=wealth(n)>1.15, w={rock:t==='blunt'?4:t==='dour'?3:t==='fretful'?1:2,cut:(t==='grand'||t==='sly'?2.4:.7)*(rich?1.6:.6)*(g.acts?1.5:.5),tale:t==='sly'?4:t==='dry'?2:1,watch:t==='fretful'?4:t==='grand'?2:1.1,note:g.acts?0:3}; if(!S.home)w.rock=0; const act=L.weighted(Object.keys(w),r,k=>w[k]); g.acts++; g.n-=act==='note'?0:26; g.last=S.day+1; strike(n,act); } } }
  function strike(n,act){ const s=X(), v=at(n); if(act==='note')note({from:n,kind:'threat',text:LINES.threat[L.hash(n,S.day)%2],until:S.day+1}); else if(act==='watch'){ L.wanted(v?.ward||'Cinder Market',22); L.note('Somebody has been to Northwatch about you, with dates.'); } else if(act==='tale'){ tell('liar','you',n,{by:n,true:false}); tell(L.pick(['spell','cheat','informer'],L.rng(L.hash(n,S.day))),'you',null,{by:n,true:false}); L.note('There is a new story about you going round. It has details.'); } else s.due.push({t:act,who:n,day:S.day}); if(act==='rock'&&S.home&&S.deeds[S.home]){ const D=S.deeds[S.home]; D.cond=L.clamp((D.cond??1)-.12,.35,1); L.note('A rock came through your window in the night, with nothing tied to it. They wanted you to know that they had not thought of a note.'); } }
  // What it would take. truth: say what you did. coin: what it cost them, twice.
  const blood=n=>Math.round((14+(X().grudge[n]?.n||40)*.6)*wealth(n)*(1+L.rank()*.35));
  function amends(n,how){ const s=X(), t=who(n).temper, g=s.grudge[n]?.n||20, p=how==='coin'?1:L.clamp({warm:.85,fretful:.7,dreamy:.75,dry:.6,dour:.5,blunt:.72,sly:.4,grand:.35}[t]-g*.003+(P(n).tried||0)*.14,.1,.95); if(how==='coin'&&!L.pay(blood(n),'amends'))return 'poor'; if(how==='truth'&&P(n).triedDay===S.day)return 'today'; if(how==='truth'){ P(n).triedDay=S.day; P(n).tried=(P(n).tried||0)+1; }
    if(L.unit(S.seed,'amends',n,S.day)<p){ delete s.grudge[n]; s.due=s.due.filter(q=>q.who!==n); const st=L.standing(n), to=how==='truth'?12:-4; L.like(n,Math.max(0,to-st),'amends'); L.taint(how==='truth'?-6:-1); return 'ok'; } L.like(n,5,'small'); return 'no'; }

  // ---- each morning, each bell
  let snap=null; const shot=()=>({deaths:S.deaths,graves:S.counts.graves,deeds:Object.keys(S.deeds).length,grafts:Object.keys(S.grafts).length,arrests:S.arrests,wins:S.counts.wins||0,foes:S.counts.foes||0});
  function watchYou(){ const now=shot(); if(!snap||snap.seed!==S.seed){ snap={...now,seed:S.seed}; return; } const r=L.rng(L.hash(S.seed,'eyes',S.tick)), some=()=>pickn(folk(),2,r).map(v=>v.name), by=k=>now[k]>snap[k]; const go=(k,p)=>{ if(r()<p)tell(k,'you',null,{by:some()[0],near:some()}); };
    if(by('deaths'))go('died',.8); if(now.graves>snap.graves+1)go('dug',.5); if(by('deeds'))go('bought',.7); if(by('grafts'))go('grafted',.8); if(by('arrests'))go('gaoled',.9); if(by('wins'))go('won',.6); if(now.foes>snap.foes)go('fought',.35); snap={...now,seed:S.seed}; }
  L.bells.push(id=>{ if(!S)return; watchYou(); spread(); lies(); });
  // The city's own news: they quarrel, fall for each other and fall ill without any help.
  function gossip(){ const r=L.rng(L.hash(S.seed,'gossip',S.day)), all=folk().filter(v=>!young(v.name)); if(!all.length)return; const n=1+(r()<.5?1:0); for(let i=0;i<n;i++){ const a=all[Math.floor(r()*all.length)].name, w=who(a), tie=ties(a).filter(t=>!young(t.name)), k=L.weighted(['quarrel','sweet','owes','secret','luck','ill'],r,q=>({quarrel:tie.length?1:0,sweet:w.fancy?1.4:0,owes:tie.length?.8:0,secret:1.3,luck:.6,ill:.5})[q]); const b=k==='sweet'?w.fancy:k==='quarrel'?(tie.find(t=>t.kind==='a rival')||tie[0])?.name:k==='owes'?(tie.find(t=>/owe/.test(t.kind))||tie[0])?.name:null; const seen=ties(a)[0]?.name||all[Math.floor(r()*all.length)].name; tell(k,a,b,{by:seen,near:pickn(friends(),1,r)}); } }
  const names=k=>Object.keys(X().p).filter(k);
  function post(){ const s=X(), r=L.rng(L.hash(S.seed,'post',S.day)), F=friends(), free=k=>!s.notes.some(q=>q.kind===k&&!q.done);
    for(const n of F)if(birthday(n)){ note({from:n,kind:'birthday',text:LINES.birthday[L.hash(n)%2],until:S.day}); }
    if(F.length&&S.day>2&&r()<.34&&free('dinner')){ const n=L.pick(F,r); note({from:n,kind:'dinner',text:LINES.dinner[L.hash(n,S.day)%2],until:S.day}); }
    if(r()<.3&&free('cards')&&S.coin>30){ const pool=F.length?F:names(n=>stage(n)==='known'); if(pool.length){ const n=L.pick(pool,r); note({from:n,kind:'cards',text:LINES.cards[L.hash(n,S.day)%2],until:S.day}); } }
    if(L.soc.danceNight&&L.soc.danceNight()&&free('dance')){ const pool=names(n=>L.standing(n)>10&&!who(n).young); if(pool.length){ const n=L.pick(pool,r); note({from:n,kind:'dance',text:LINES.dance[L.hash(n,S.day)%2],until:S.day}); } }
    // Somebody who saw something, and is short this week.
    const bad=s.facts.filter(f=>f.a==='you'&&f.true&&FACTS[f.k].w<=-12&&!f.sold); if(bad.length&&free('black')&&S.day-(s.blackDay||-9)>4&&r()<.3){ const f=L.pick(bad,r), h=Object.keys(f.heard).filter(n=>who(n).temper==='sly'||L.standing(n)<-5&&!who(n).young); if(h.length){ const n=L.pick(h,r), ask=Math.round(L.clamp((24+S.coin*.1)*scale()*.8,20,900)); f.sold=1; s.blackDay=S.day; note({from:'',real:n,kind:'black',fact:f.id,ask,text:'I know that '+text(f)+'. So far I have told hardly anybody. '+L.cap(L.money(ask))+' would help me to go on like that.',until:S.day+2}); } }
    for(const n in S.hollow)if(S.hollow[n]===S.day-1&&free('funeral'))note({from:ties(n)[0]?.name||'The chapel',kind:'funeral',of:n,text:LINES.funeral[0],until:S.day+1}); }
  // What a letter you did not answer turns into.
  function lapse(){ const s=X(); for(const q of s.notes)if(!q.done&&q.until<S.day){ q.done=1; if(q.kind==='black'){ const f=s.facts.find(k=>k.id===q.fact); if(f){ const r=L.rng(q.id); for(const v of pickn(folk(),12,r)){ if(!f.heard[v.name]){ f.heard[v.name]=q.real; hear(v.name,f); } } f.day=S.day; } L.wanted('Cinder Market',12); L.note('Whoever wrote to you has stopped waiting, and started talking.'); } else if(q.yes&&['dinner','walk','cards'].includes(q.kind)){ L.like(q.from,-9,'missed'); L.note('You had said that you would go to '+q.from+'’s. They kept yours warm for a while.'); } } s.notes=s.notes.filter(q=>!q.done); }
  L.mornings.push(()=>{ if(!S)return; { const p=X().p; for(const n in p)if(!p[n].n&&!Object.keys(p[n].k||{}).length&&!(p[n].mem||[]).length)delete p[n]; } lapse(); gossip(); brood(); post(); X().said=X().said.slice(-160); const mail=notes().filter(q=>q.day===S.day); if(mail.length)L.note(mail.length===1?(mail[0].from?'A note under the door, from '+mail[0].from+'.':'A note under the door, not signed.')+' (Ledger, People)':mail.length+' notes under the door. (Ledger, People)'); });

  return {X,P,known,who,CAST,memo,TEMPERS,MANNER,TOPICS,TK,SECRETS,WORRIES,HUMOURS,TELLS,FACTS,LIES,MEM,KNOW,STAGE,first,scale,ties,bind,chem,thinks,remember,sore,know,knows,knownCount,stage,secret,worry,tell,text,heardBy,about,spread,hear,jealous,lies,trail,renown,ofYou,plant,wants,wealth,price,squeeze,note,notes,LINES,friends,foes,birthday,brood,strike,blood,amends,gossip,post,at,folk,young,pickn,pair,turn};
})();
