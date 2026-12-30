// ---- Knell ---------------------------------------------------------------------------
// The card game they play in the taverns. Between two people hangs a bell rope,
// thirteen hands long. A card has one number: it weighs that much on your side,
// and pulls the rope by as much. When the rope runs out the bell rings, and the
// heavier side puts out one of the other's candles.
//
// Everything here is arithmetic on plain data. A match is one object, g, that can
// be saved as it stands and played on:
//   all   what card each number in the match is; everything else holds numbers
//   p[i]  h hand, d deck (the end is the top), a ground, r what lies on the table
//         ({u number, b weight added, d face down, k locked, s was a secret}),
//         c candles, sec secrets laid this hour, max how many are allowed,
//         w waits, less cards owed next hour, free the next card pulls nothing
//   rope, hour, turn, first, stake, swore, ask (who must answer a raise), win
L.cards=(()=>{
  const ROPE=13, CANDLES=5, HAND=5, DRAW=2, MOST=8, DECK=20, WIDE=9;
  const HOUSES={
    bells:  {name:'Bells',   colour:'#c79a3c', line:'They own the rope, and decide when it runs out.'},
    beetles:{name:'Beetles', colour:'#6f8f3a', line:'Small, and never one of them.'},
    graves: {name:'Graves',  colour:'#8d86a8', line:'What is spent is not gone.'},
    debt:   {name:'Debt',    colour:'#a8402f', line:'Have it now. There will be a now later.'},
    trades: {name:'Trades',  colour:'#4f7c96', line:'Honest weight, and somebody who knows somebody.'},
    stray:  {name:'Strays',  colour:'#8a7f6a', line:'Weather and worse. They belong to no house and go in any deck.'}
  };
  const RARE={c:{name:'plain',odds:68,dust:4,craft:22},f:{name:'fine',odds:24,dust:12,craft:60},r:{name:'rare',odds:7,dust:45,craft:190},n:{name:'named',odds:1,dust:150,craft:560}};
  const D={}, LIST=[], BY=Object.create(null);
  // v: roughly what the words are worth, in weight, to somebody thinking quickly.
  const C=(house,id,name,w,rar,text,flav,rule={},v=0)=>{ const c={id,house,name,w,rar,text,flav,v,...rule}; D[id]=c; LIST.push(c); BY[id]=c; };
  // ---- the match, underneath
  const def=(g,u)=>BY[g.all[u]];
  const roll=g=>{ g.rs=(g.rs+0x6D2B79F5)>>>0; let t=Math.imul(g.rs^(g.rs>>>15),1|g.rs); t=(t+Math.imul(t^(t>>>7),61|t))^t; return ((t^(t>>>14))>>>0)/4294967296; };
  const shuffle=(g,a)=>{ for(let i=a.length-1;i>0;i--){ const j=Math.floor(roll(g)*(i+1)), t=a[i]; a[i]=a[j]; a[j]=t; } return a; };
  // Somebody watching the match (the screen) is told what happened, in order.
  const tell=(g,k,x)=>{ if(g.watch)g.watch(k,x,g); };
  const has=(g,p,rule)=>{ const r=g.p[p].r; for(let i=0;i<r.length;i++)if(!r[i].d&&def(g,r[i].u)[rule])return true; return false; };
  // What a card on the table weighs now, and a whole side.
  function weigh(g,p,c){ const q=def(g,c.u); let w=q.w+c.b; if(c.d)return Math.max(0,w); if(q.dyn)w+=q.dyn(g,p,c); const r=g.p[p].r; for(let i=0;i<r.length;i++){ const o=r[i]; if(o!==c&&!o.d){ const f=def(g,o.u).lends; if(f)w+=f(q); } } return w>0?w:0; }
  function side(g,p){ const r=g.p[p].r; let w=0, lend=null; for(let i=0;i<r.length;i++){ const o=r[i]; if(!o.d&&def(g,o.u).lends)(lend||(lend=[])).push(o); }
    for(let i=0;i<r.length;i++){ const c=r[i], q=def(g,c.u); let v=q.w+c.b; if(!c.d){ if(q.dyn)v+=q.dyn(g,p,c); if(lend)for(const o of lend)if(o!==c)v+=def(g,o.u).lends(q); } if(v>0)w+=v; } return w; }
  const seen=(g,p)=>{ let w=0; for(const c of g.p[p].r)if(!c.d)w+=weigh(g,p,c); return w; };
  // ---- things cards do
  function draw(g,p,n){ const P=g.p[p]; for(let i=0;i<n;i++){ if(P.h.length>=MOST)return; if(!P.d.length){ if(!P.a.length)return; P.d=shuffle(g,P.a); P.a=[]; tell(g,'turnover',{p}); } const u=P.d.pop(); P.h.push(u); tell(g,'draw',{p,u}); } }
  const token=(g,u)=>!!def(g,u).token;
  const bury=(g,p,u)=>{ if(!token(g,u))g.p[g.own[u]].a.push(u); };
  function grub(g,p,n){ for(let i=0;i<n;i++){ if(g.p[p].r.length>=WIDE)return; const u=g.all.length; g.all=g.all.concat('grub'); g.own=g.own.concat(p); g.p[p].r.push({u,b:0,d:0,k:0,s:0}); tell(g,'grub',{p,u}); } }
  // safe: whether the other side is kept off this one.
  const safe=(g,p,c)=>!!c.k||has(g,p,'guards');
  function burn(g,p,c){ const r=g.p[p].r, i=r.indexOf(c); if(i<0)return; r.splice(i,1); const q=def(g,c.u); tell(g,'burn',{p,u:c.u}); if(q.returns&&!c.d&&g.p[g.own[c.u]].h.length<MOST)g.p[g.own[c.u]].h.push(c.u); else bury(g,p,c.u); }
  function lift(g,p,c){ const r=g.p[p].r, i=r.indexOf(c); if(i<0)return; r.splice(i,1); tell(g,'lift',{p,u:c.u}); if(token(g,c.u))return; const o=g.p[g.own[c.u]]; if(o.h.length<MOST)o.h.push(c.u); else o.a.push(c.u); }
  function cross(g,p,c){ const r=g.p[p].r, i=r.indexOf(c); if(i<0||g.p[1-p].r.length>=WIDE)return; r.splice(i,1); g.p[1-p].r.push(c); tell(g,'cross',{p,u:c.u}); }
  const gain=(g,p,c,n)=>{ if(!n)return; c.b+=n; tell(g,'gain',{p,u:c.u,n}); };
  const least=(g,p,not,ok)=>{ let b=null,bw=99; for(const c of g.p[p].r){ if(c===not||c.d||ok&&!ok(c))continue; const w=weigh(g,p,c); if(w<bw){ bw=w; b=c; } } return b; };
  const most=(g,p,not,ok)=>{ let b=null,bw=-1; for(const c of g.p[p].r){ if(c===not||c.d||ok&&!ok(c))continue; const w=weigh(g,p,c); if(w>bw){ bw=w; b=c; } } return b; };
  const count=(g,p,house)=>{ let n=0; for(const c of g.p[p].r)if(!c.d&&def(g,c.u).house===house)n++; return n; };
  const buryHand=(g,p,u)=>{ const h=g.p[p].h, i=h.indexOf(u); if(i>=0){ h.splice(i,1); g.p[p].a.push(u); tell(g,'buryhand',{p,u}); } };
  const any=(g,p)=>{ const h=g.p[p].h; return h.length?h[Math.floor(roll(g)*h.length)]:-1; };
  // ---- the cards
  // lay: when laid face up. dyn: weight that changes while it lies. lends: weight it
  // gives the rest of its side. bell: at the bell, before anybody counts. won, lost:
  // after. pull: what it takes off the rope if not its number. t: what it is aimed at.
  C('beetles','grub','Grub',1,'c','It is a grub.','It has its whole life ahead of it.',{token:true});
  C('bells','ropeboy','Rope Boy',4,'c','Let out 4 hands of rope.','Nine years old and never once on time.',{lay:g=>{ g.rope=Math.min(ROPE+4,g.rope+4); }},1.5);
  C('bells','ringer','Bell-Ringer',3,'c','Weighs 3 more if it is the card that rings the bell.','Deaf in the left ear. Proud of the left ear.',{bell:(g,p,c)=>{ if(g.last===c.u)gain(g,p,c,3); }},1);
  C('bells','handbell','Handbell',3,'c','Pulls 2 more hands of rope.','Do not ring it back.',{pull:5});
  C('bells','quarter','Quarter Chime',3,'c','Weighs 1 more for each other Bell of yours.','Says one thing four times.',{dyn:(g,p)=>count(g,p,'bells')-1},1);
  C('bells','founder','Bell-Founder',3,'c','Another card of yours weighs 2 more.','Pours it once. Listens to it for a year.',{t:'mine',lay:(g,p,c,o)=>{ if(o)gain(g,p,o,2); }},1.7);
  C('bells','vesper','Vesper',3,'c','Draw a card if 7 or more hands of rope are left.','For the end of the day, whenever that was.',{lay:(g,p)=>{ if(g.rope>=7)draw(g,p,1); }},.9);
  C('bells','cracked','Cracked Bell',6,'f','Weighs nothing if it is the card that rings the bell.','It was cast beautifully and then it was dropped.',{bell:(g,p,c)=>{ if(g.last===c.u)gain(g,p,c,-6); }},-.6);
  C('bells','clapper','The Clapper',4,'f','Your next card pulls no rope.','Kept apart from the bell since the trouble.',{lay:(g,p)=>{ g.p[p].free=1; }},1.6);
  C('bells','longnote','Long Note',3,'f','Weighs 3 more if laid with 4 or fewer hands of rope left.','They were still hearing it on Thursday.',{lay:(g,p,c)=>{ if(g.rope<=4)gain(g,p,c,3); }},1);
  C('bells','keeper','Toll-Keeper',4,'f','While this lies, each wait costs them 3 hands of rope.','Everyone pays to stand still.',{drags:true},.8);
  C('bells','eleventh','Eleventh Stroke',4,'r','If this takes exactly the last of the rope, the hour is worth one candle more.','There were only ever ten in the book.',{lay:(g,p,c)=>{ if(g.rope===g.tug)g.stake++; }},.6);
  C('bells','toller','The Toller',1,'r','At the bell, burn their heaviest card that is face up.','He is not on the Lamplighters’ roll. They checked twice.',{bell:(g,p)=>{ const o=most(g,1-p,null,o=>!safe(g,1-p,o)); if(o)burn(g,1-p,o); }},2.6);
  C('bells','underbell','The Under-Bell',5,'n','First, the rope is let out to all thirteen hands.','It was buried because it answered.',{lay:g=>{ if(g.rope<ROPE)g.rope=ROPE; }},1.5);

  C('beetles','eggcase','Egg Case',0,'c','Put three grubs beside it.','Warm. Somebody has been sitting on it, or meaning to.',{lay:(g,p)=>grub(g,p,3)},3);
  C('beetles','kitchen','Kitchen Beetle',2,'c','Weighs 1 more for each other beetle of yours.','You have only ever seen the slow one.',{dyn:(g,p)=>count(g,p,'beetles')-1},1.2);
  C('beetles','racer','Racing Beetle',5,'c','Pulls no rope if you have another beetle out.','Four to one at the Drovers’ Rest, and lame.',{pull:(g,p)=>count(g,p,'beetles')>0?0:5},.9);
  C('beetles','roller','Dung Roller',3,'c','Grows by 1 each time anybody lays another card.','It knows exactly what it is doing.',{grows:true},1.2);
  C('beetles','weevil','Weevil',3,'c','One of their cards weighs 2 less.','In the rye, in the bread, in the baker.',{t:'theirs',lay:(g,p,c,o)=>{ if(o)gain(g,1-p,o,-2); }},1.7);
  C('beetles','moult','Moult',3,'c','Take another card of yours back in hand. Two grubs stay in its place.','It left the shape of itself, waving.',{t:'mine',ok:(g,p,o)=>!token(g,o.u),lay:(g,p,c,o)=>{ if(o){ lift(g,p,o); grub(g,p,2); } }},.6);
  C('beetles','stag','Stag Beetle',5,'f','Eats a grub of yours, if you have one, and weighs 3 more for it.','Polite, for something with antlers in its mouth.',{lay:(g,p,c)=>{ const o=g.p[p].r.find(o=>o!==c&&token(g,o.u)); if(o){ burn(g,p,o); gain(g,p,c,3); } }},.6);
  C('beetles','wife','Beetle-Wife',4,'f','Your grubs weigh 1 more.','She calls them by name. They come.',{lends:q=>q.token?1:0},1.2);
  C('beetles','watch','Deathwatch',4,'f','Grows by 1 whenever anybody waits.','Ticks in the wall. Not a clock. Not quite not.',{ticks:true},1);
  C('beetles','collector','Shell Collector',4,'f','Draw a card if you have another beetle out.','Will show you all of them if you sit down.',{lay:(g,p)=>{ if(count(g,p,'beetles')>=2)draw(g,p,1); }},.7);
  C('beetles','carpet','The Carpet',2,'f','Put down a grub for each card they have out, up to three.','It was not there when they lit the lamp.',{lay:(g,p)=>grub(g,p,Math.min(3,g.p[1-p].r.length))},1.6);
  C('beetles','hatch','The Hatch',3,'r','A grub for every beetle you have out, up to four.','The sound is the worst of it. Like rain, upward.',{lay:(g,p)=>grub(g,p,Math.min(4,count(g,p,'beetles')))},2);
  C('beetles','queen','Queen Under the Floor',4,'n','Your other beetles weigh 1 more.','The house has been hers since before the stairs.',{lends:q=>q.house==='beetles'?1:0},2);

  C('graves','digger','Gravedigger',3,'c','Take back in hand the last card that went into your ground.','Six foot down, three foot in arrears.',{lay:(g,p)=>{ const P=g.p[p]; if(P.a.length&&P.h.length<MOST){ const u=P.a.pop(); P.h.push(u); tell(g,'dig',{p,u}); } }},1.3);
  C('graves','mourner','Hired Mourner',2,'c','Weighs 1 more for every three cards in your ground, up to three.','Weeps by the hour. Sobs are extra.',{dyn:(g,p)=>Math.min(3,Math.floor(g.p[p].a.length/3))},1.2);
  C('graves','coffin','Empty Coffin',1,'c','Weighs 5 more if it was a secret.','Lighter than it should be. Then heavier.',{bell:(g,p,c)=>{ if(c.s)gain(g,p,c,5); },hide:5});
  C('graves','sexton','Sexton',3,'c','Burn one of their cards that weighs 3 or less.','Tidies.',{t:'theirs',ok:(g,p,o)=>!o.d&&weigh(g,1-p,o)<=3,lay:(g,p,c,o)=>{ if(o)burn(g,1-p,o); }},1.6);
  C('graves','cremation','Cremation',2,'c','Burn their lightest face-up card, and your own lightest other one.','Two for the price of one, and they mean it.',{lay:(g,p,c)=>{ const a=least(g,p,c), b=least(g,1-p,null,o=>!safe(g,1-p,o)); if(b)burn(g,1-p,b); if(a)burn(g,p,a); }},.8);
  C('graves','bonefire','Bone Fire',4,'c','The top two cards of your deck go into the ground.','Good heat. Nobody asks for the recipe.',{lay:(g,p)=>{ const P=g.p[p]; for(let i=0;i<2&&P.d.length;i++){ const u=P.d.pop(); P.a.push(u); tell(g,'mill',{p,u}); } }},.2);
  C('graves','goods','Grave Goods',3,'c','Draw a card if your ground holds five or more.','He was buried with his spoons. He was particular.',{lay:(g,p)=>{ if(g.p[p].a.length>=5)draw(g,p,1); }},.8);
  C('graves','ghost','Ghost at the Gate',3,'f','When the hour ends or it is burned, it goes back to your hand.','Wants to be let in. It lived there.',{returns:true},1);
  C('graves','headstone','Headstone',3,'f','Weighs 3 more if there is more in your ground than in theirs.','The name is spelled wrong and has been for ninety years.',{dyn:(g,p)=>g.p[p].a.length>g.p[1-p].a.length?3:0},1.2);
  C('graves','pit','Paupers’ Pit',4,'f','Burn every other card out that weighs 1 or less, on both sides.','They go in as they come.',{lay:(g,p,c)=>{ for(const q of [1-p,p])for(const o of g.p[q].r.slice())if(o!==c&&!o.d&&weigh(g,q,o)<=1&&(q===p||!safe(g,q,o)))burn(g,q,o); }},.6);
  C('graves','resurrection','Resurrection Man',2,'r','Lay the last card from their ground on your side. It does nothing it says.','Knows a door at the Cold Assay that knows him.',{lay:(g,p)=>{ const a=g.p[1-p].a; if(a.length&&g.p[p].r.length<WIDE){ const u=a.pop(); g.p[p].r.push({u,b:0,d:0,k:0,s:0,q:1}); tell(g,'raise',{p,u}); } }},2.4);
  C('graves','sineater','Sin-Eater',3,'r','If you win this hour, one of your candles is lit again.','Eats off your chest while you are cooling, and is owed fourpence.',{won:(g,p)=>{ if(g.p[p].c<CANDLES){ g.p[p].c++; tell(g,'light',{p}); } }},1);
  C('graves','relative','The Quiet Relative',2,'n','Lay the heaviest card from your ground beside it. It does nothing it says.','At every wedding. In every painting. Nobody’s side.',{lay:(g,p)=>{ const a=g.p[p].a; if(!a.length||g.p[p].r.length>=WIDE)return; let i=0; for(let k=1;k<a.length;k++)if(def(g,a[k]).w>def(g,a[i]).w)i=k; const u=a.splice(i,1)[0]; g.p[p].r.push({u,b:0,d:0,k:0,s:0,q:1}); tell(g,'raise',{p,u}); }},4);

  C('debt','loan','Small Loan',1,'c','Draw two cards. Next hour you draw one fewer.','Just until Friday.',{lay:(g,p)=>{ draw(g,p,2); g.p[p].less++; }},1.4);
  C('debt','reckoning','The Reckoning',5,'c','If you lose this hour, it costs you two candles more.','It was on day five. It is always on day five.',{lost:(g,p)=>{ g.toll+=2; }},-1);
  C('debt','pawn','Pawnbroker',3,'c','Bury a card from your hand. This weighs that much more.','He will look after it like his own, which is to say.',{t:'hand',lay:(g,p,c,u)=>{ if(u!==undefined&&u!==null){ const w=def(g,u).w; buryHand(g,p,u); gain(g,p,c,w); } }},1.2);
  C('debt','interest','Compound Interest',2,'c','Weighs 1 more for every hour already rung, up to three.','It does not sleep. It does not even sit down.',{dyn:g=>Math.min(3,g.hour-1)},1.6);
  C('debt','default','Default',3,'c','Weighs 2 more if you have fewer candles than they do.','What are they going to do, take it?',{dyn:(g,p)=>g.p[p].c<g.p[1-p].c?2:0},.7);
  C('debt','ledger','Second Ledger',3,'c','You may lay one more secret this hour.','The first one is for showing people.',{lay:(g,p)=>{ g.p[p].max++; }},1.2);
  C('debt','latefee','Late Fee',3,'c','Weighs 2 more if anybody has sworn this hour.','For the trouble of writing to you about it.',{dyn:g=>g.swore[0]||g.swore[1]?2:0},.7);
  C('debt','forged','Forged Signature',1,'f','Weighs as much as one of their face-up cards.','A better hand than yours, if you are honest.',{t:'theirs',touch:true,ok:(g,p,o)=>!o.d,lay:(g,p,c,o)=>{ if(o)gain(g,p,c,weigh(g,1-p,o)-1); }},2);
  C('debt','unsigned','Unsigned Note',2,'f','If it was a secret and you lose, the hour costs you one candle less.','Found in a drawer. Could be anyone’s.',{lost:(g,p,c)=>{ if(c.s)g.toll--; }},.2);
  C('debt','legbreaker','Leg-Breaker',2,'f','They bury a card from their hand, picked without looking.','Very gentle with animals.',{lay:(g,p)=>{ const u=any(g,1-p); if(u>=0)buryHand(g,1-p,u); }},1.5);
  C('debt','bailiff','Bailiff',2,'r','Take one of their cards that weighs 2 or less.','Leaves you the chair you are sitting on. Comes back for it.',{t:'theirs',ok:(g,p,o)=>!o.d&&weigh(g,1-p,o)<=2,lay:(g,p,c,o)=>{ if(o)cross(g,1-p,o); }},2.6);
  C('debt','foreclose','Foreclosure',4,'r','This hour is worth one candle more.','They send somebody to measure the windows while you are still in.',{lay:g=>{ g.stake++; }},.4);
  C('debt','ninehundred','The Nine Hundred',9,'n','Costs you a candle to lay. It cannot be a secret, or your last.','Nine hundred cinders, and you, on a slab, in the rain.',{price:1,open:true,lay:(g,p)=>{ g.p[p].c--; tell(g,'snuff',{p,n:1}); }},-3);

  C('trades','drover','Drover',5,'c','Too big to be a secret.','Has walked here from somewhere. Will walk back.',{open:true});
  C('trades','baker','Baker',3,'c','Draw a card.','Up at three, sour by nine.',{lay:(g,p)=>draw(g,p,1)},1.1);
  C('trades','lamplighter','Lamplighter',3,'c','Turn over one of their secrets. It weighs 3 less.','You would be surprised what is standing next to you.',{t:'theirs',ok:(g,p,o)=>!!o.d,lay:(g,p,c,o)=>{ if(o){ o.d=0; tell(g,'turn',{p:1-p,u:o.u}); gain(g,1-p,o,-3); } }},.5);
  C('trades','barkeep','Barkeep',4,'c','Both of you draw a card.','“Same again” is not a question here.',{lay:(g,p)=>{ draw(g,p,1); draw(g,1-p,1); }},.3);
  C('trades','fishwife','Fishwife',3,'c','Weighs 3 more if you have waited this hour.','She can wait. The fish cannot.',{dyn:(g,p)=>g.p[p].w?3:0},1.2);
  C('trades','weaver','Weaver',3,'c','Weighs 1 more for each other Trade of yours, up to three.','It is all one thread if you are patient.',{dyn:(g,p)=>Math.min(3,count(g,p,'trades')-1)},1.2);
  C('trades','almoner','Almoner',2,'c','Draw a card, or two if they hold more than you.','Soup is free. The bowl is a deposit.',{lay:(g,p)=>draw(g,p,g.p[1-p].h.length>g.p[p].h.length?2:1)},1.4);
  C('trades','locksmith','Locksmith',3,'f','Another card of yours weighs 1 more and cannot be burned, taken or changed.','Has a key to your house. Has a key to everybody’s.',{t:'mine',lay:(g,p,c,o)=>{ if(o){ gain(g,p,o,1); o.k=1; tell(g,'lock',{p,u:o.u}); } }},1);
  C('trades','butcher','Butcher',1,'f','Burn one of their cards that weighs 5 or more.','Asks which part you were attached to.',{t:'theirs',ok:(g,p,o)=>!o.d&&weigh(g,1-p,o)>=5,lay:(g,p,c,o)=>{ if(o)burn(g,1-p,o); }},1.6);
  C('trades','watchman','Night Watchman',4,'f','While this lies they cannot burn, take or change your cards.','Eleven o’clock, and it is what it is.',{guards:true},.8);
  C('trades','tailor','Tailor',2,'f','Weighs 1 more than another card of yours.','“Hold still.” Pins in the mouth. It sounds like a threat.',{t:'mine',touch:true,lay:(g,p,c,o)=>{ if(o)gain(g,p,c,weigh(g,p,o)-1); }},2);
  C('trades','cutpurse','Cutpurse',0,'r','Take a card from their hand, picked without looking.','That is your hand in your pocket. That one is not.',{lay:(g,p)=>{ const u=any(g,1-p); if(u>=0&&g.p[p].h.length<MOST){ const h=g.p[1-p].h; h.splice(h.indexOf(u),1); g.own=g.own.slice(); g.own[u]=p; g.p[p].h.push(u); tell(g,'steal',{p,u}); } }},2.4);
  C('trades','chair','The Smaller Chair',3,'n','Your other Trades weigh 1 more, and a tie is yours.','Kept polished. Nobody seems to use it.',{lends:q=>q.house==='trades'?1:0,ties:true},2);

  C('stray','rain','Rain',3,'f','Every other card out weighs 1 less.','Vaneth has eleven words for it and they are all “again”.',{lay:(g,p,c)=>{ for(const q of [1-p,p])for(const o of g.p[q].r)if(o!==c&&!o.d&&(q===p||!safe(g,q,o)))gain(g,q,o,-1); }},.4);
  C('stray','fog','Fog',3,'r','Until the bell, cards can only be laid face down, as many as you like.','Somebody says good evening. It is a post.',{lay:g=>{ g.fog=1; }},.3);
  C('stray','frost','Frost',4,'f','Until the bell, every card pulls one hand less.','The well has a lid on it and the lid has a face in it.',{lay:g=>{ g.frost=1; }},.6);
  C('stray','wind','North Wind',2,'r','Each of you takes your heaviest other face-up card back in hand.','Comes down the road nobody comes down.',{lay:(g,p,c)=>{ const a=most(g,p,c), b=most(g,1-p,null,o=>!safe(g,1-p,o)); if(b)lift(g,1-p,b); if(a)lift(g,p,a); }},.8);
  C('stray','cat','The Cat',5,'f','At the bell, it crosses to them if they have fewer candles than you.','It is nobody’s cat. It is very clear about that.',{bell:(g,p,c)=>{ if(g.p[1-p].c<g.p[p].c)cross(g,p,c); }},-.6);
  C('stray','otheryou','The Other You',2,'r','Weighs 1 more for every card you are holding, up to five.','Same coat. Same limp. Better evening.',{dyn:(g,p)=>Math.min(5,g.p[p].h.length)},2);
  C('stray','emptyhour','The Empty Hour',0,'n','The hour ends now, and nobody loses anything.','Between two bells, once, there was no time at all. Some people live there.',{lay:g=>{ g.void=1; }},1);
  C('stray','uprain','Rain, Falling Upward',3,'n','At the bell, the lighter side wins. Needs eight hands of rope left.','A quarter of an hour, by the east wall. The Assurance is still measuring.',{needs:8,lay:g=>{ g.up^=1; }},0);

  // ---- setting out
  const seat=()=>({h:[],d:[],a:[],r:[],c:CANDLES,sec:0,max:1,w:0,less:0,free:0});
  // decks: two lists of ids. houses: what each side has said it is playing.
  function deal(decks,seed,first,opt={}){
    const g={v:1,rs:seed>>>0,all:[],own:[],houses:opt.houses||decks.map(housesOf),p:[seat(),seat()],rope:ROPE,hour:0,first,turn:first,stake:1,swore:[0,0],ask:-1,win:-1,fog:0,frost:0,up:0,void:0,last:-1,rang:-1,toll:0,tug:0,lead:first,moves:0};
    decks.forEach((d,p)=>{ for(const id of d){ g.p[p].d.push(g.all.length); g.all.push(id); g.own.push(p); } if(!opt.stacked)shuffle(g,g.p[p].d); if(opt.candles)g.p[p].c=opt.candles[p]; });
    if(opt.watch)g.watch=opt.watch;
    for(let p=0;p<2;p++)draw(g,p,HAND-DRAW); open(g,first); return g;
  }
  function housesOf(ids){ const n={}; for(const id of ids){ const h=BY[id].house; if(h!=='stray')n[h]=(n[h]||0)+1; } return Object.keys(n).sort((a,b)=>n[b]-n[a]).slice(0,2); }
  function open(g,first){ g.hour++; g.rope=ROPE; g.turn=g.lead=first; g.stake=1; g.swore=[0,0]; g.ask=-1; g.fog=g.frost=g.up=g.void=0; g.last=g.rang=-1; g.toll=0;
    tell(g,'hour',{n:g.hour,first}); for(const p of [first,1-first]){ const P=g.p[p]; P.sec=0; P.max=1; P.w=0; P.free=0; const n=Math.max(0,DRAW-P.less); P.less=0; draw(g,p,n); } }
  // ---- what can be done
  // Laying: {t:'lay', u, down, o}, o being what it is aimed at: a card on the table or
  // in the hand, by its number. Also {t:'wait'}, {t:'swear'}, {t:'take'}, {t:'bow'}.
  function aims(g,p,u){ const q=def(g,u); if(!q.t)return null; const out=[]; if(q.t==='hand'){ for(const k of g.p[p].h)if(k!==u)out.push(k); return out; } const s=q.t==='mine'?p:1-p; for(const o of g.p[s].r){ if(q.ok&&!q.ok(g,p,o))continue; if(q.t==='mine'&&!q.ok&&o.d&&q.touch)continue; if(s!==p&&!q.touch&&!o.d&&safe(g,s,o))continue; if(s!==p&&o.d&&(o.k))continue; out.push(o.u); } return out; }
  const canUp=(g,p,q)=>!g.fog&&(!q.price||g.p[p].c>q.price)&&(!q.needs||g.rope>=q.needs);
  const canDown=(g,p,q)=>!q.open&&(g.fog||g.p[p].sec<g.p[p].max);
  // Only the side that looks lighter can swear that it is not.
  const canSwear=(g,p)=>!g.swore[p]&&g.stake<3&&g.p[p].r.length+g.p[p].h.length>0&&(g.up?seen(g,p)>seen(g,1-p):seen(g,p)<seen(g,1-p));
  function moves(g,p=g.turn){
    if(g.win>=0)return []; if(g.ask>=0)return g.ask===p?[{t:'take'},{t:'bow'}]:[]; if(g.turn!==p)return [];
    const out=[], P=g.p[p], room=P.r.length<WIDE, done={};
    if(room)for(const u of P.h){ const id=g.all[u]; if(done[id])continue; done[id]=1; const q=BY[id];
      if(canUp(g,p,q)){ const a=aims(g,p,u); if(a&&a.length)for(const o of a)out.push({t:'lay',u,down:0,o}); else out.push({t:'lay',u,down:0}); }
      if(canDown(g,p,q))out.push({t:'lay',u,down:1}); }
    out.push({t:'wait'}); if(canSwear(g,p))out.push({t:'swear'}); return out; }
  const tugOf=(g,p,q)=>{ if(g.p[p].free)return 0; const n=typeof q.pull==='function'?q.pull(g,p):q.pull??q.w; return g.frost&&n>0?n-1:n; };
  // ---- doing it
  function play(g,m){
    const p=g.ask>=0?g.ask:g.turn, P=g.p[p]; g.moves++;
    if(m.t==='swear'){ g.swore[p]=1; g.ask=1-p; tell(g,'swear',{p}); return g; }
    if(m.t==='take'){ g.ask=-1; g.stake++; tell(g,'take',{p}); return g; }
    if(m.t==='bow'){ g.ask=-1; tell(g,'bow',{p}); g.rang=-1; settle(g,1-p,g.stake,true); return g; }
    if(m.t==='wait'){ P.w++; let n=1; if(has(g,1-p,'drags'))n=3; tell(g,'wait',{p}); for(const q of [0,1])for(const c of g.p[q].r)if(!c.d&&def(g,c.u).ticks&&!c.q)gain(g,q,c,1); g.rope-=n; tell(g,'rope',{n}); if(g.rope<=0)ring(g,p); else g.turn=1-p; return g; }
    P.h.splice(P.h.indexOf(m.u),1); const q=def(g,m.u), c={u:m.u,b:0,d:m.down?1:0,k:0,s:0};
    let n; if(m.down){ n=P.free?0:g.frost?0:1; P.sec++; } else n=tugOf(g,p,q); P.free=0;
    P.r.push(c); tell(g,'lay',{p,u:m.u,down:c.d});
    for(const s of [p,1-p])for(const o of g.p[s].r)if(o!==c&&!o.d&&!o.q&&def(g,o.u).grows)gain(g,s,o,1);
    if(!m.down){ g.tug=n; if(q.lay){ let o=m.o; if(q.t==='mine')o=P.r.find(c=>c.u===m.o); else if(q.t==='theirs')o=g.p[1-p].r.find(c=>c.u===m.o); tell(g,'does',{p,u:m.u}); q.lay(g,p,c,o); } }
    g.last=m.u; if(g.void){ settle(g,-1,0); return g; }
    g.rope-=n; tell(g,'rope',{n}); if(g.rope<=0)ring(g,p); else g.turn=1-p; return g; }
  function ring(g,p){
    g.rope=0; g.rang=p; tell(g,'bell',{p}); for(const q of [1-p,p])for(const c of g.p[q].r)if(c.d){ c.d=0; c.s=1; tell(g,'turn',{p:q,u:c.u}); }
    for(const q of [1-p,p])for(const c of g.p[q].r.slice()){ const f=def(g,c.u).bell; if(f&&!c.q&&g.p[q].r.includes(c))f(g,q,c); }
    const a=side(g,0), b=side(g,1); let w; if(a===b){ const t0=has(g,0,'ties'),t1=has(g,1,'ties'); w=t0!==t1?(t0?0:1):1-p; } else w=(a>b)!==!!g.up?0:1;
    tell(g,'judge',{a,b,win:w}); g.toll=0; for(const c of g.p[1-w].r){ const f=def(g,c.u).lost; if(f&&!c.q)f(g,1-w,c); }
    settle(g,w,Math.max(0,g.stake+g.toll)); }
  // The hour is over: candles go out, the table is cleared into the ground.
  function settle(g,w,n,bowed){
    if(w>=0){ if(n>0){ g.p[1-w].c-=n; tell(g,'snuff',{p:1-w,n}); } if(!bowed)for(const c of g.p[w].r){ const f=def(g,c.u).won; if(f&&!c.q&&g.p[1-w].c>0)f(g,w,c); } }
    for(let p=0;p<2;p++){ for(const c of g.p[p].r){ const o=g.p[g.own[c.u]]; if(def(g,c.u).returns&&!c.s&&!c.d&&!c.q&&o.h.length<MOST)o.h.push(c.u); else bury(g,p,c.u); } g.p[p].r=[]; }
    tell(g,'clear',{}); if(g.p[0].c<=0||g.p[1].c<=0){ g.win=g.p[0].c<=0?1:0; tell(g,'over',{win:g.win}); return; }
    open(g,w>=0?1-w:1-g.lead); }
  // A copy to think with, or to keep.
  function copy(g){ const P=q=>({h:q.h.slice(),d:q.d.slice(),a:q.a.slice(),r:q.r.map(c=>({u:c.u,b:c.b,d:c.d,k:c.k,s:c.s,q:c.q})),c:q.c,sec:q.sec,max:q.max,w:q.w,less:q.less,free:q.free});
    return {v:1,rs:g.rs,all:g.all,own:g.own,houses:g.houses,p:[P(g.p[0]),P(g.p[1])],rope:g.rope,hour:g.hour,first:g.first,turn:g.turn,stake:g.stake,swore:[g.swore[0],g.swore[1]],ask:g.ask,win:g.win,fog:g.fog,frost:g.frost,up:g.up,void:g.void,last:g.last,rang:g.rang,toll:g.toll,tug:g.tug,lead:g.lead,moves:g.moves}; }
  return {ROPE,CANDLES,HAND,DRAW,MOST,DECK,WIDE,HOUSES,RARE,D,LIST,ALL:LIST.filter(c=>!c.token),deal,moves,play,copy,weigh,side,seen,def,aims,canUp,canDown,canSwear,tugOf,housesOf,has,safe,roll,shuffle};
})();
