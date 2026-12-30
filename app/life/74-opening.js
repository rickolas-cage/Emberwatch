// ---- how a life begins, and what there is to try ------------------------------------------------
// Who you were before the road, what the clerk lets you do about the bill, the
// first day's short list, what comes after it, and the one line said the first
// time something new happens. Plain tables; the in-game half is 98-opening.js.
L.FRESH.opening={begun:0,past:null,terms:null,guide:true,hide:false,done:{},seen:{},tips:{},tried:{},later:{},amb:null};
L.opening=(()=>{
  const O=()=>S.opening||(S.opening=JSON.parse(JSON.stringify(L.FRESH.opening))), n=k=>S.counts[k]||0, seen=k=>!!O().seen[k], see=k=>{ O().seen[k]=1; };
  // ---- who you were. good and bad are said before you choose; set does it.
  const PASTS={
    window:{ask:'“I went in at windows.”',good:'Four more lock picks and a crowbar.',bad:'The Cinder Market still talks about you.',
      say:'“Ah.” He writes ‘glazier’. “It is a kindness. They read these.”',set(){ L.give('picks',4,{force:true}); L.give('crowbar',1,{force:true}); S.heat['Cinder Market']=Math.max(L.heat('Cinder Market'),36); }},
    wall:{ask:'“I stood on a wall for nine years, with a pike.”',good:'A cudgel, and three rolls of clean linen.',bad:'An old wound. Five blood you do not get back.',
      say:'“Did anything come over it?” He does not wait. “No. They never do, do they. It is always the gate.”',set(){ L.give('cudgel',1,{force:true}); L.give('bandage',3,{force:true}); S.hand='cudgel'; S.bloodCut=(S.bloodCut||0)+5; S.blood=Math.min(S.blood,L.bloodMax()); }},
    books:{ask:'“I kept somebody else’s books.”',good:'Ninety cinders off the bill, as between colleagues.',bad:'You have not eaten since the audit, and you are nervous.',
      say:'He stops writing. “Single entry or double?” You tell him. He crosses something out. “We say nothing about this.”',set(){ S.debt.amt=Math.max(0,S.debt.amt-90); S.belly=Math.min(S.belly,34); S.nerve=Math.min(S.nerve,45); }},
    graves:{ask:'“I buried people.”',good:'A spade, a chain of teeth, and directions to a sign.',bad:'Some of it came home with you. Dogs can tell.',
      say:'“Then you will know the way out,” he says, and it takes you a moment to see that he has made a joke, and that he regrets it.',set(){ L.give('spade',1,{force:true}); L.give('toothchain',1,{force:true}); L.taint(14); S.clues.door=1; }},
    nobody:{ask:'“I would rather not say.”',good:'',bad:'',say:'“Then I shall put ‘nobody’.” It is already printed on the form.',set(){}}
  };
  // ---- the bill, and what can be done about it
  const TERMS={
    pay:{ask:'“I will pay it.”',note:'As written.',say:'“People do say that.” He does not write it down.',set(){}},
    time:{ask:'“I need longer.”',note:'Two more days before the first reckoning. Sixty cinders more.',say:'“Longer is sixty.” He writes sixty.',set(){ S.debt.due+=2; S.debt.amt+=60; }},
    flesh:{ask:'“Take something else off it.”',note:'A hundred and forty off the bill. Ten blood, for good.',say:'He looks at your arms the way a man looks at planks. “You will hardly notice. The last one hardly noticed.”',set(){ S.debt.amt=Math.max(0,S.debt.amt-140); S.bloodCut=(S.bloodCut||0)+10; S.blood=Math.min(S.blood,L.bloodMax()); }}
  };
  const BILL=[['Two men and a cart',64],['Rain, removal of',22],['Heart, persuading',310],['Thread, eleven ells',44],['Needle (kept by patient)',9],['Sheet, hire of',16],['Coal',35],['Clerk’s time',180],['Clerk’s time, writing this',70],['Boots, found on the road',-25],['Sundries',175]];
  // Either is set once. Anything else that is asked for is not on the form.
  const past=id=>{ if(O().past||!PASTS[id])return false; O().past=id; PASTS[id].set(); if(id!=='nobody')L.note('The form at the Assay says what you were, before. '+(PASTS[id].good)+' '+PASTS[id].bad); return true; };
  const terms=id=>{ if(O().terms||!TERMS[id])return false; O().terms=id; TERMS[id].set(); return true; };
  // ---- the first things. One is up at a time; doing any of them, at any time and
  // in any way, counts. at: where the mark goes. ready: when it makes sense to be
  // told. now: jumps the queue. gift: something small, straight away.
  const still=()=>S.watch===2, dark=()=>S.watch>=2, owing=()=>S.debt.amt>0&&S.debt.due-S.day<=1;
  const FIRST=[
    {id:'leave',name:'Leave the Cold Assay',how:'The door is in front of you. Nobody will stop you. They have your name.',at:'out',test:()=>seen('out'),gift:['coin',2]},
    {id:'job',name:'Take a job',how:'There is a board in every tavern. The person at the bar will show you.',at:'tavern',test:()=>S.jobs.length>0||S.kept>0||S.broken>0,gift:['coin',4]},
    {id:'kept',name:'Do what you said you would',how:'What it wants is written top left, and under Work in your ledger (I). If it has gone past its day, any tavern has another.',at:'job',test:()=>S.kept>0,gift:['cider',1]},
    {id:'eat',name:'Eat something',how:'You woke with two loaves. Ledger (I), Satchel, Eat. After that the Wayhouse has soup, and every tavern has a kitchen.',at:null,test:()=>n('eaten')>0||S.flags.soup>0,now:()=>!!O().done.leave&&S.belly<40&&Object.keys(S.sat).some(id=>L.item(id)?.eat),gift:['bread',1]},
    {id:'event',name:'See what the matter is',how:'Every minute or two something is going on in the street. Go up to it.',at:'event',test:()=>seen('event')||n('met2')>8,gift:['coin',6]},
    {id:'arms',name:'Put your hands up',how:'V takes out whatever you fight with. T changes it. Left click swings.',at:null,test:()=>seen('arms')||n('foes')>0,gift:['bandage',2]},
    {id:'talk',name:'Learn somebody’s name',how:'Stop anybody and talk to them. They all live somewhere, and know each other.',at:null,test:()=>seen('talk')||Object.keys(S.met).length>1,gift:['coin',4]},
    {id:'sell',name:'Sell something at the Swing Board',how:'The slate by the market well. A loaf will do. Prices are different every morning.',at:'board',test:()=>n('sold')>0,ready:()=>!still(),gift:['coin',8]},
    {id:'bell',name:'Hear the thing with the handbell',how:'It walks after the last bell. From a long way off is enough.',at:null,test:()=>seen('bell')||S.tolls>0,ready:still,now:()=>still()&&!owing(),gift:['nerve',25]},
    {id:'lock',name:'Open a door that is not yours',how:'After the last bell everything is locked. Stand at a house and press E. Stop the pick in the notch.',at:'lock',test:()=>seen('lock')||n('houses')>0,ready:still,gift:['picks',2]},
    {id:'grate',name:'Go down a grate',how:'Six of them in the street, with a ladder under each. The first course is mostly rats.',at:'grate',test:()=>(S.deep||0)>0,gift:['bandage',2]},
    {id:'sleep',name:'Sleep indoors',how:'The Wayhouse keeps a free bunk for you until day 4. Sleep brings the morning.',at:'bed',test:()=>seen('slept')||S.day>4,ready:()=>dark()||S.awake>4,now:()=>S.awake>5||still()&&!!O().done.bell&&!!O().done.lock,gift:['cheese',1]},
    {id:'pay',name:'Meet a reckoning',how:'At the Cold Assay, on your page. Every four days, or they come to you.',at:'hall:assay',test:()=>seen('paid')||S.debt.amt<=0,ready:()=>S.coin>=L.debt.least()-S.debt.paid||owing(),now:owing,gift:['coin',12]},
    {id:'door',name:'Own a door',how:'Press B at any door to see its price. The empty ones in Lower Vaneth are cheapest.',at:'vacant',test:()=>Object.keys(S.deeds).length>0,gift:['seed',2]}
  ];
  // ---- after that: what you have not tried yet. A row is an id, what to do, a line
  // about it, where (a key 98-opening.js can find, or [x, z], or null), how to tell it
  // has been done, and, if it has to wait, when it may come up. Rows for parts that are
  // not here are never shown.
  const has=k=>S[k]!==undefined&&S[k]!==null;
  // What is asked of a part is always what you did there, never that its page has changed:
  // most of them turn something over by themselves in the night.
  const of=(k,f)=>!!S[k]&&!!f(S[k]), some=(o,f)=>Object.values(o||{}).some(f);
  const NEXT=[
    ['errand','Take up a long errand','Six people in Vaneth have something longer to ask. The clerk is one of them.','hall:assay',()=>Object.values(S.story||{}).some(q=>q&&(q.on||q.i>0||q.end))],
    ['pit','See what is under The Cinder and Keg','People go down there with money and come up without teeth.','hall:keg',()=>of('pit',p=>p.below>0||p.watched>0||p.won+p.lost>0),()=>has('pit')],
    ['fish','Land a fish','A rod is sixteen cinders at a grocer. Foxglove Pond does not ask for more.','shop:grocer',()=>n('fish')>0],
    ['mounts','Ride something','Behind the Drovers’ Rest are the beetles that will take a saddle, and some that say they will. Y is how you get down.','hall:drove',()=>of('mounts',m=>m.km>0||m.ran>0),()=>has('mounts')],
    ['warrant','Bring in a thief','Northwatch keeps three names a day on its wall.','hall:watch',()=>n('caught')>0],
    ['paper','Read what they wrote about you','The Clapper comes out every morning and is shouted about in the street. N opens the one in your coat.',null,()=>of('gazette',g=>g.read>0),()=>has('gazette')],
    ['cards','Sit down at a card table','Any tavern. The others have been waiting for a fourth.','tavern',()=>of('cards',c=>c.won+c.lost>0),()=>has('cards')],
    ['grave','Open a grave','The Old Graveyard, south-west. You will want a spade and nobody about.','graves',()=>n('graves')>0],
    ['glass','Blow something out of glass','The Glasshouse, two streets from the Cold Assay. It is hot, and they are short of hands.','glass',()=>of('glass',g=>g.made>0||g.floor>0),()=>has('glass')],
    ['dream','Go somewhere else in your sleep','Any bed. Some nights there is a place on the other side of it, and you walk about in it.',null,()=>of('dreams',d=>d.n>0),()=>of('dreams',d=>d.on)],
    ['kit','Wear somebody else’s face','A rag mask is a few cinders at a draper. Half of what you do goes down as another person.','shop:draper',()=>!!S.mask||Object.keys(S.sat).some(id=>L.MASKS[id])],
    ['social','Have a friend','They are only people. Say something, and come back the next day.',null,()=>of('social',q=>some(q.friend,f=>f&&f.i>0)||some(q.love,l=>l&&l.st>=2)),()=>has('social')],
    ['sign','Find a sign','Twelve were cut into the city. The Moon Archive sells directions.','hall:archive',()=>Object.keys(S.runes).length>0],
    ['sky','Be out under three kinds of weather','The Almanac, in your ledger, says what tomorrow is meant to be. It is right three days in four.',null,()=>of('weather',w=>Object.keys(w.seen||{}).length>=3),()=>has('weather')],
    ['race','Race a beetle','The Drovers’ Rest, any watch. Theirs or your own.','hall:drove',()=>n('wins')>0||S.beetles.some(b=>b.ran)],
    ['pets','Be followed home','Something in this city will have you, if you feed it.',null,()=>of('pets',q=>Object.keys(q.own||{}).length>0),()=>has('pets')],
    ['rent','Let a door to somebody','Buy a second one and press B at it. They pay each morning, more or less.','vacant',()=>Object.keys(S.deeds).length>1,()=>Object.keys(S.deeds).length>0],
    ['tarry','See what shakes the cups','Some nights something goes round the outside of the walls. You will hear it before you see it. Get up on something.',null,()=>of('colossus',c=>c.seen>0||!!c.end),()=>has('colossus')&&S.day>1],
    ['decor','Put something in your own room','It is yours. It could look like it.','home',()=>of('decor',d=>d.n>0),()=>has('decor')&&!!S.home],
    ['deep3','Get down to the Ossuary','Three courses down, among the tidy dead.','grate',()=>(S.deep||0)>=3,()=>(S.deep||0)>0],
    ['hands','Take somebody on','Taverns have people looking for work, and some of them do it.','tavern',()=>S.crew.length>0,()=>L.rank()>0||S.coin>200],
    ['heists','Plan something properly','Mother Sump keeps a drawing of a house that is not hers.','venue:fence',()=>of('heists',h=>!!h.plan||Object.keys(h.done||{}).length>0||Object.keys(h.fails||{}).length>0),()=>has('heists')],
    ['graft','Have something put in','Needle’s Rooms, in Lower Vaneth. Bring the parts, or money.','venue:needle',()=>Object.keys(S.grafts).length>0,()=>S.coin>250||L.rank()>0],
    ['word','Say a word','Two signs together, on the Signs page of your ledger. Most of them do nothing. Some do.',null,()=>Object.keys(S.spells).length>0,()=>Object.keys(S.runes).length>1],
    ['inside','Get up inside Old Tarry','It does not stop for anybody. It has stairs, though.',null,()=>of('colossus',c=>!!c.know?.board||!!c.end),()=>of('colossus',c=>c.seen>0)],
    ['cart','Send out a cart','Ferrier’s Yard. It goes away with your money and usually comes back.','hall:ferr',()=>S.carts.length>0||n('carts')>0,()=>S.coin>150],
    ['scrip','Own a piece of a guild','They sell shares at the Swing Board. What you do in the city moves them.','board',()=>Object.values(S.scrip).some(q=>q>0),()=>S.coin>80],
    ['kettle','Boil two things together','A kettle goes in a room of your own. The first receipts are inside the lid.','home',()=>n('brews')>0,()=>!!S.home],
    ['shop','Own a shop','Press B at one. It keeps itself, and you, badly at first.',null,()=>Object.keys(S.deeds).some(k=>W.door(k)?.kind==='shop'),()=>L.rank()>1],
    ['ward','Have a ward nod at you','Work there, own there, spend there. The Wards page keeps the count.',null,()=>L.say_.held().length>0,()=>L.rank()>0],
    ['council','Stand for the ward council','There is an empty seat. Chamberlain Ash is taking names in the Great Hall, and a deposit.','hall:throne',()=>n('elected')>0||of('gazette',g=>['run','held','lost'].includes(g.poll?.phase)),()=>of('gazette',g=>g.poll?.phase==='open')],
    ['clear','Owe nothing','Your page at the Cold Assay, all of it. The clerk has never seen it done twice.','hall:assay',()=>!!S.flags.cleared,()=>S.debt.amt<S.coin*2],
    ['deep6','Get down to the Drowned Market','Six courses. They still have the old prices up.','grate',()=>(S.deep||0)>=6,()=>(S.deep||0)>=3],
    ['mother','Land the Well Mother','The market well, in the Still Hours. Bring the good rod.','board',()=>!!S.flags.caught_wellmother,()=>n('fish')>=10],
    ['chain','See a long errand to its end','They all end with a question.',null,()=>n('chains')>0,()=>Object.values(S.story||{}).some(q=>q&&q.i>1)],
    ['rise','Be somebody else','Every rank is only money, but people can tell.',null,()=>L.rank()>=4,()=>L.rank()>0],
    ['deep9','Get to the Root','Nine courses down there is nothing further.','grate',()=>(S.deep||0)>=9,()=>(S.deep||0)>=6],
    ['high','Buy the High Step House','Forty-six thousand. The windows are full of the castle.','door:high',()=>Object.keys(S.deeds).some(k=>W.door(k)?.grand===46000),()=>L.rank()>=4],
    ['chair','Sit in the smaller chair','Ask the chamberlain. He has been expecting somebody to.','hall:throne',()=>!!S.seat,()=>L.rank()>=5]
  ];
  // ---- once each, the first time
  const hotBag=()=>L.hotHeld().length>0;
  const TIPS=[
    ['jobs',()=>S.jobs.length>0,'Orange marks show where your work is, in the street and on the map (I). Past its day it is gone, and they remember.'],
    ['event',()=>seen('near'),'A pale mark is something going on. You can always walk past it.'],
    ['hungry',()=>S.belly<30,'You are hungry. Eat from the Satchel (I), or have the free soup at the Wayhouse. When Belly reaches nothing, every bell takes blood.'],
    ['hurt',()=>S.blood<L.bloodMax()*.5,'H binds a wound, if you have clean linen. Sleep does the rest.'],
    ['nerve',()=>S.nerve<30,'Your nerve is going. Cider, a smoke, or a night’s sleep. At nothing, your legs stop listening.'],
    ['still',c=>S.watch===2&&c.out,'The Still Hours. Houses and shops are locked and something is walking. It hears running and it sees you in lamplight. Indoors is safe.'],
    ['tolled',()=>S.tolls>0,'It takes one thing and goes. Leave it a relic, if you ever have time, and it will take that.'],
    ['heavy',()=>L.load_()>L.capacity(),'You are carrying more than you can. You will be slow until some of it is somebody else’s.'],
    ['hot',hotBag,'That did not belong to you, and a watchman who looks in the bag will know it. Mother Sump, at the Back of the Moon, does not mind.'],
    ['talked',()=>Object.values(S.heat).some(h=>h>=12),'They are talking about you in one ward. It fades a little every morning.'],
    ['wanted',()=>Object.values(S.heat).some(h=>h>=42),'You are wanted in one ward. Stay out of it, or go and pay at Northwatch. C crouches, and dark is dark.'],
    ['awake',()=>S.awake>5,'You have been up too long. Any tavern has a bed. The Wayhouse is cheapest.'],
    ['bunk',()=>S.lodge?.kind==='wayhouse'&&S.lodge.until===S.day&&!S.home,'Today is the last of the free bunk at the Wayhouse. After that it is two cinders, or a door of your own.'],
    ['due',()=>S.debt.amt>0&&S.debt.due-S.day<=1&&S.debt.paid<L.debt.least(),'The reckoning is tomorrow morning. Miss one and they take a thing. Miss two and they take a part.'],
    ['door',()=>Object.keys(S.deeds).length>0,'A door of your own. Press B at it to make it better, or to let it. You mend faster in your own bed.'],
    ['died',()=>S.deaths>0,'Dying is not the end here. It is an item. It costs a third of your purse, anything hot, and a new line on your page.'],
    ['taint',()=>S.taint>=22,'What you have been doing has begun to show. Offerings and flowers take it off, slowly.'],
    ['sign',()=>Object.keys(S.runes).length>0,'One sign says nothing. Two or three said together might. The Signs page (I) is where you try.'],
    ['ready',()=>!!S.ready,'Q says the ready word. X changes it. It is paid for in nerve.'],
    ['graft',()=>Object.keys(S.grafts).length>0,'It will settle. People who knew you before may take a moment.'],
    ['levy',()=>S.day%7===6&&Object.keys(S.deeds).length>0,'Levy tomorrow. The Great Hall counts your doors and takes a share of what they are worth.'],
    ['rank',()=>L.rank()>=1,'You have gone up in the world. Boards pay more, and so do the people who would rob you.']
  ];
  const ok=(f,...a)=>{ try{ return !!f(...a); }catch{ return false; } };
  const left=()=>FIRST.filter(q=>!O().done[q.id]);
  // Which of the first things is up.
  function current(){ const l=left(); return l.find(q=>q.now&&ok(q.now))||l.find(q=>!q.ready||ok(q.ready))||l[0]||null; }
  // Hunger goes to the head of any list, however old the life.
  const hunger=()=>S.belly<=20?{id:'hunger',name:'Eat, before anything else',how:L.foodAt(),at:/Satchel/.test(L.foodAt())?null:S.flags.soup!==S.day?'hall:way':'tavern'}:null;
  function gift([k,v]){ if(k==='coin'){ L.earn(v,'first'); return L.money(v); } if(k==='nerve'){ L.nerve(v); return 'Some nerve back'; } const g=L.give(k,v,{force:true}); return g?(g>1?g+' × ':'')+L.item(k).name:''; }
  // Looks at everything not yet done. Returns what has just been: [{id,name,gift}].
  function check(quiet){ const out=[]; for(const q of left())if(ok(q.test)){ O().done[q.id]=S.day; out.push({id:q.id,name:q.name,gift:quiet?'':gift(q.gift)}); } return out; }
  const finished=()=>!left().length||!O().guide;
  // What to try next. The one that is up stays up until it is done or put off.
  const open=()=>NEXT.filter(r=>!O().tried[r[0]]&&(!r[5]||ok(r[5]))&&!ok(r[4]));
  function next(){ const o=O(), l=open(); const row=l.find(r=>r[0]===o.amb)||l.slice().sort((a,b)=>(o.later[a[0]]||0)-(o.later[b[0]]||0))[0]; if(row){ o.amb=row[0]; return {id:row[0],name:row[1],how:row[2],at:row[3]}; }
    o.amb=null; const m=L.marks.LIST.find(q=>!S.marks[q[0]]&&!ok(q[3])); return m?{id:'mark:'+m[0],name:m[2],how:'‘'+m[1]+'’, on the Deeds page of your ledger.',at:null,mark:true}:null; }
  function tried(){ const o=O(), out=[]; for(const r of NEXT)if(!o.tried[r[0]]&&ok(r[4])){ o.tried[r[0]]=S.day; out.push({id:r[0],name:r[1]}); } return out; }
  const putOff=()=>{ const o=O(); if(!o.amb)return; o.later[o.amb]=1+Math.max(0,...Object.values(o.later)); o.amb=null; };
  const fresh=c=>{ const o=O(); for(const t of TIPS)if(!o.tips[t[0]]&&ok(t[1],c)){ o.tips[t[0]]=S.day||1; return {id:t[0],text:t[2],still:()=>ok(t[1],c)}; } return null; };
  // A life from before there was a list. Whatever it has done is done, nobody pays
  // it for that, and nobody tells it what it already knows.
  function adopt(){ const o=O(); if(o.begun)return false; o.begun=2; if(S.day>1||S.tick>1){ o.past=o.past||'nobody'; o.terms=o.terms||'pay'; see('out'); if(S.day>1)see('slept'); if(S.debt.due>5&&!S.debt.missed)see('paid'); check(true); if(S.day>5||L.rank()>1)o.guide=false; tried(); for(const t of TIPS)if(ok(t[1],{out:true}))o.tips[t[0]]=S.day; if(S.day>3)for(const k of ['jobs','event','still','hungry'])o.tips[k]=S.day; } return true; }
  const know=()=>{ O().guide=false; }, guide=()=>{ O().guide=true; };
  return {O,PASTS,TERMS,BILL,FIRST,NEXT,TIPS,past,terms,see,seen,left,current,hunger,check,finished,next,tried,putOff,open,fresh,adopt,know,guide};
})();
// Eating is counted, whoever's hands it happens in.
{ const bare=L.eat; L.eat=id=>{ const food=!!L.item(id)?.eat, r=bare(id); if(r&&food)S.counts.eaten=(S.counts.eaten||0)+1; return r; }; }
{ const bare=L.debt.pay; L.debt.pay=n=>{ const r=bare(n); if(r&&S.debt.paid>=L.debt.least()-.5)L.opening.see('paid'); return r; }; }
L.bells.push((id,asleep)=>{ if(asleep)L.opening.see('slept'); });
