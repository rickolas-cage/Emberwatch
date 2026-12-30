// ---- where you go when you sleep -----------------------------------------------------
// Some nights are only nights. The rest are kept here: which dream comes, what it
// knows about you, what it leaves in your hand, and the buttons off your coat that
// you keep losing in them. The dreams themselves are built in 98-dreams-*.js.
L.FRESH.dreams={on:true,n:0,last:0,lastId:null,seen:{},won:{},buttons:{},lost:0,ate:{day:0,ids:[]},snap:null,asleep:null,boon:null,want:null,passed:0,sold:{}};
L.CATS.dream='Out of a dream';
L.ITEMS.dreamcoin={id:'dreamcoin',name:'dream-coin',cat:'dream',base:1,wt:0,text:'Your own face on both sides, asleep on one of them. One stall takes these, in the Cinder Market, in the Still Hours.'};
L.dreams=(()=>{
  // hint: what an empty page of the journal says. pull: what brings it. boon: what a
  // night of it leaves you with for one day. gift: what its three buttons leave for good.
  const LIST={
    hung:{name:'Vaneth, Hung Out to Dry',hint:'It is most people’s first. The city is all there. Look up.',pull:()=>L.graft('mothlegs')?1.2:0,
      won:'You let go of the sky and fell home.',boon:'You have not quite come down. Today you jump a good deal higher.',gift:'You will always jump a little higher than you should.'},
    spoon:{name:'The Size of a Spoon',hint:'Cheese before bed, they say. Or a bed of your own to be small in.',pull:()=>ate('cheese')*3+(S.home?.8:0)+(ate('honey')?.6:0),
      won:'You climbed the whole of your own bed and went in at the ear.',boon:'Everything looks smaller than it was. Today you carry eight more stone.',gift:'You pack like something that has been small. Two more stone, for good.'},
    sea:{name:'Doors in the Shallows',hint:'It comes after a long day, and wants to know which parts of it you remember.',pull:()=>Math.min(1.6,today().filter(f=>f.did).length*.3),
      won:'You remembered your own day better than it did.',boon:null,gift:'The tide goes in and out of you slower. Your belly lasts longer.'},
    stair:{name:'The Stair',hint:'For people who have been under the city, or have not slept enough.',pull:()=>Math.min(1.5,(S.deep||0)*.3)+(S.awake>5?1:0),
      won:'You went down until it was up.',boon:null,gift:'You know how to fall. Everything hurts a little less.'},
    court:{name:'The Furniture Hears the Case',hint:'It sits when you have taken something from somebody’s house.',pull:()=>Math.min(2.4,(S.counts.houses||0)*.35)+(S.bounty>0?.8:0),
      won:'The chairs found for you, all twelve of them.',boon:null,gift:'You have an honest face now, from the front. Wards hold a little less against you.'},
    bell:{name:'Inside the Great Bell',hint:'The Toller has been near you, or your nerves have.',pull:()=>Math.min(1.6,(S.tolls||0)*.8)+(S.nerve<35?.8:0)+(L.graft('bellear')?1:0),
      won:'You climbed the bell between its strokes and laid your hand on it.',boon:null,gift:'You have been inside the loudest thing there is. Your nerve goes slower.'},
    selves:{name:'The Keg, and Everyone in It',hint:'Go to bed with cider or leaf in you.',pull:()=>ate('cider')*2.4+(ate('emberleaf')||ate('rosin')?1.4:0),
      won:'You found the one that was you, three times running.',boon:'You know what it is to be all of them. Today people warm to you faster.',gift:'You have drunk with every one of you. People take to you a little sooner.'},
    paper:{name:'A Street on Paper',hint:'Work for it. It is made of what is written about you.',pull:()=>Math.min(1.6,(S.kept||0)*.16)+(L.has('banned')?1:0),
      won:'You beat the fire to the ink.',boon:'You weigh what a page weighs. Today you are quicker on your feet.',gift:'There is less of you than there was, and it runs better.'},
    field:{name:'The Field, Before Morning',hint:'Die, or dig. Somebody out there is standing up to the waist in grain.',pull:()=>Math.min(2,(S.deaths||0)*.9+(S.counts.graves||0)*.25),
      won:'You heard them all out.',boon:null,gift:'One of them keeps you informed. Every third morning, one true price.'},
    debt:{name:'What You Owe, in Your Coat',hint:'It comes to people who go to bed owing, and it comes quicker the more they owe.',pull:()=>S.debt.amt>0?Math.min(2,.4+S.debt.amt/1400)+(S.debt.missed?1:0):0,
      won:'You paid it, that time, with it one step behind you.',boon:null,gift:'It has seen you run. The Assay asks less for bringing you back.'},
    saints:{name:'While You Are Not Looking',hint:'For the tainted, the grafted, and anyone a saint has cause to visit.',pull:()=>Math.min(2,(S.taint||0)/28+Object.keys(S.grafts||{}).length*.3),
      won:'You looked at the right thing long enough for the other to come.',boon:'Something was taken off you while you were watching the statues.',gift:'The saints have had a good look at you. Taint is slower to settle.'},
    last:{name:'What the Toller Dreams',hint:'There is one more page. It opens when the others have been seen.',pull:()=>0,
      won:'You counted yourself in.',boon:null,gift:'Once each night, when the Toller reaches you, it leans down, reads your face, and goes round.'}
  };
  const IDS=Object.keys(LIST), PLAIN=IDS.filter(i=>i!=='last'), D=()=>S.dreams;
  const seen=id=>(D().seen||{})[id]||0, all=()=>PLAIN.every(seen);
  const bits=m=>(m&1)+(m>>1&1)+(m>>2&1), buttons=id=>bits((D().buttons||{})[id]||0), total=()=>IDS.reduce((v,i)=>v+buttons(i),0), gift=id=>!!S&&!!S.dreams&&buttons(id)===3;
  const boon=id=>!!S&&!!S.dreams&&!!S.dreams.boon&&S.dreams.boon.id===id&&S.dreams.boon.day===S.day;
  const ate=id=>{ const a=S.dreams&&S.dreams.ate; return a&&S.day-a.day<=0&&a.ids.includes(id)?1:0; };
  function swallowed(id){ if(!S||!S.dreams)return; const a=S.dreams.ate; if(!a||a.day!==S.day)S.dreams.ate={day:S.day,ids:[id]}; else if(!a.ids.includes(id)&&a.ids.length<12)a.ids.push(id); }
  // ---- which nights
  const FOOD={cheese:.34,cider:.12,honey:.1,violet:.3,amber:.12,moonmilk:.6,emberleaf:.16,rosin:.26};
  function odds(){ const d=D(); if(!d||!d.on)return 0; if(d.want||!d.n)return 1; if(all()&&!seen('last'))return 1; let p=.3; for(const id in FOOD)p+=ate(id)*FOOD[id]; for(const id of (d.ate&&d.ate.day===S.day?d.ate.ids:[]))if(L.item(id)&&L.item(id).cat==='brew')p+=.2; p+=(S.taint||0)/320+(S.awake>6?.12:0); if(d.last===S.day-1)p-=.14; return L.clamp(p,0,.95); }
  function which(r){ const d=D(); if(d.want&&LIST[d.want])return d.want; if(all()&&!seen('last'))return 'last'; if(!d.n&&!S.heir)return 'hung'; const pool=IDS.filter(i=>i!==d.lastId&&(i!=='last'||seen('last'))); return L.weighted(pool,r,i=>(.5+LIST[i].pull())/(1+seen(i)*1.6)*(i==='last'?.4:1)); }
  // The same evening always ends the same way, however often it is slept.
  function tonight(){ if(!S||!S.dreams||!S.dreams.on||S.over)return null; const r=L.rng(L.hash(S.seed,'dream',S.day,D().n)); return r()<odds()?which(r):null; }
  // ---- what it knows about you. What happened is measured against the morning.
  const COUNT=['houses','fish','graves','leaf','foes','sold','dice'];
  function mark(){ const c={}; for(const k of COUNT)c[k]=S.counts[k]||0; S.dreams.snap={day:S.day,c,kept:S.kept,deaths:S.deaths,tolls:S.tolls,arrests:S.arrests,earned:S.earned,spent:S.spent,doors:Object.keys(S.deeds).length,runes:Object.keys(S.runes).length}; }
  const since=k=>{ const s=S.dreams.snap||{c:{}}; return COUNT.includes(k)?(S.counts[k]||0)-(s.c[k]||0):k==='doors'?Object.keys(S.deeds).length-(s.doors||0):k==='runes'?Object.keys(S.runes).length-(s.runes||0):(S[k]||0)-(s[k]||0); };
  // [what sort of room is behind it, did it happen, said if it did, said if it did not]
  function today(){ const talked=Object.keys(S.met||{}).filter(n=>S.met[n]&&(S.met[n].talk===S.day||S.met[n].day===S.day)); const doors=Object.keys(S.doorDay||{}), last=doors[doors.length-1], d=last&&W.door(last);
    const rows=[['work',since('kept')>0,'You finished a job, and somebody paid you for it.','You finished no work at all.'],
      ['house',since('houses')>0,'You went through drawers that were not yours'+(d&&since('houses')>0?', at '+(d.called||d.name):'')+'.','You left other people’s drawers alone.'],
      ['water',since('fish')>0,'Something came up out of the water on your line.','Nothing came up out of the water for you.'],
      ['grave',since('graves')>0,'You opened a grave.','Every grave in Vaneth was left as it was.'],
      ['slab',since('deaths')>0,'You died.','You did not die, the whole day.'],
      ['bell',since('tolls')>0,'The Toller took hold of you.','The Toller did not touch you.'],
      ['cell',since('arrests')>0,'You slept behind the Northwatch’s bars.','Nobody put you behind bars.'],
      ['door',since('doors')>0,'You bought a door, and what was behind it.','You bought no door.'],
      ['fight',since('foes')>0,'You put somebody down.','You put nobody down.'],
      ...(since('earned')===since('spent')?[]:[['purse',since('earned')>since('spent'),'You took in more than you let go.','More went out of your purse than came into it.']]),
      ['table',!!(D().ate&&D().ate.day===S.day&&D().ate.ids.length),'You had something in your mouth that was sold as food, or as worse.','Nothing you carried ended up in your mouth.']];
    return rows.map(([k,did,yes,no])=>({k,did:!!did,yes,no})).concat(talked.slice(-1).map(n=>({k:'talk',did:true,who:n,yes:'You spoke with '+n+'.',no:'You never said a word to '+n+'.'}))); }
  // Some true, and some that are not. The things that did happen come first.
  function day(nTrue,nFalse,r){ const T=today().map(f=>({f,w:r()+(f.did?1.5:0)+(f.who?.6:0)})).sort((a,b)=>b.w-a.w).map(q=>q.f), out=[]; for(const f of T){ if(out.length>=nTrue)break; out.push({k:f.k,who:f.who,true:true,text:f.did?f.yes:f.no}); }
    const left=T.filter(f=>!out.some(o=>o.k===f.k)); const met=S.met||{}, folk=W.folk().map(f=>f.name).filter(n=>!met[n]); let lies=left.map(f=>({k:f.k,true:false,text:f.did?f.no:f.yes})); if(folk.length&&r()<.6)lies.unshift({k:'talk',who:L.pick(folk,r),true:false}); for(const l of lies)if(l.who&&!l.text)l.text='You spoke with '+l.who+'.'; lies=lies.slice(0,1).concat(lies.slice(1).sort(()=>r()-.5)).slice(0,nFalse); return out.concat(lies); }
  // What the furniture asks. The whole of a life this time, and coarse enough to know.
  function charges(n,r){ const c=S.counts, robbed=Object.keys(S.doorDay||{}).map(k=>W.door(k)).filter(d=>d&&d.kind!=='shop'), house=robbed.length?L.pick(robbed,r):null, names=house?(W.householdNames(house.key)||[]):[]; const like=Object.keys(S.standing||{}).sort((a,b)=>S.standing[a]-S.standing[b]), low=like[0], high=like[like.length-1];
    const other=W.list.filter(d=>d.kind!=='shop'&&!d.venue&&!(S.doorDay||{})[d.key]), stranger=other.length?L.pick(other,r):null;
    const rows=[[(c.houses||0)>0,'You have gone through a stranger’s drawers.','spoons'],[(S.deaths||0)>0,'You have died in this city at least once since the bill.','slab'],[(c.graves||0)>0,'You have opened a grave and taken what was in it.','skull'],[(S.arrests||0)>0,'You have spent a night in the Northwatch cells.','bars'],[(S.debt.amt||0)>0,'You owe the Cold Assay money.','purse'],[(c.fish||0)>0,'You have taken a fish out of its water.','fish'],[Object.keys(S.deeds).length>0,'You own a door.','key'],[Object.keys(S.grafts).length>0,'There is a part of you that did not come with you.','hand'],[(S.kept||0)>0,'You have finished a job that you said you would do.','board'],[(S.broken||0)>0,'You have said that you would do a job, and not done it.','board'],[(c.foes||0)>0,'You have put down something that wanted you dead.','cleaver'],[!!S.mate,'Somebody shares your roof.','cup'],[(S.beetles||[]).length>0,'You keep a beetle.','beetle'],[(S.deep||0)>0,'You have been underneath the city.','lantern'],[S.bounty>0,'There is a fine on your head at this moment.','purse'],[S.seat===true,'You have sat in the smaller chair.','crown']].map(([t,s,p])=>({true:!!t,text:s,prop:p}));
    if(house)rows.push({true:true,text:'You have been through '+(house.called||house.name)+(names.length?', home of '+names[0]:'')+'.',prop:'spoons',hot:1}); if(stranger)rows.push({true:false,text:'You have been through '+(stranger.called||stranger.name)+'.',prop:'spoons'});
    if(low&&S.standing[low]<-20)rows.push({true:true,text:low+' would like you to be somewhere else.',prop:'cup',hot:1}); if(high&&S.standing[high]>20)rows.push({true:false,text:high+' cannot stand the sight of you.',prop:'cup',hot:1});
    const yes=rows.filter(q=>q.true).sort((a,b)=>(b.hot||0)-(a.hot||0)+(r()-.5)), no=rows.filter(q=>!q.true).sort((a,b)=>(b.hot||0)-(a.hot||0)+(r()-.5)), out=[]; const want=Math.min(yes.length,Math.ceil(n/2)); out.push(...yes.slice(0,want),...no.slice(0,n-want)); while(out.length<n&&yes.length>out.filter(q=>q.true).length)out.push(yes[out.filter(q=>q.true).length]); return out.sort(()=>r()-.5); }
  // What the ones in the tavern say, being you.
  function mutter(r){ const a=['I had a bed, and I gave it to you. How is it?','I went the other way at the north gate. It was raining there too.','Do not look at my hands. Look at yours.','I am the one who counts the change.','You drink like somebody who is being watched.','I remember the road. I do not remember getting to the end of it.','We take turns. It is not your turn.','I only came in for the fire.'];
    if(S.debt.amt>0)a.push('I paid it off, you know. All '+L.coin(S.debt.amt)+'. They found something else.'); else a.push('I still owe it. How did you do it?'); if(S.deaths)a.push('I am the one who stayed down. It is quieter.'); if(S.counts.houses)a.push('Somebody went through my drawers. I expect it was one of us.'); if(S.mate)a.push('Say good night to '+S.mate+' for me. I never got round to asking.'); if((S.beetles||[]).length)a.push('I put money on '+S.beetles[0].name+'. We all did.'); if(S.home)a.push('I see you got the house. I have the other key.'); if(Object.keys(S.grafts).length)a.push('I kept all of mine. It has not helped.'); if(S.tolls)a.push('It rang for me as well. I was slower.');
    return a.map(t=>[r(),t]).sort((x,y)=>x[0]-y[0]).map(q=>q[1]); }
  // What the dead say. All of it is so.
  function truths(r){ const a=[['It slows down under a lamp. The one with the bell. It does not like to be lit.'],['It will take a relic, or worse, in place of you. Put it down and back away. Do it before you have to.'],['Four days, and four days, and four days. That is all the Assay knows about time.'],['They lift the arm first. All of them do. That is when you step back.'],['A big order moves the price against you. Buy a little, in two places.'],['Your own leaf fetches more from a person’s hand than from the Board.'],['On the fifth night of the week every grave is full again. I should know.'],['The well in the market has a mother in it. She only comes up in the Still Hours.'],['A card in the window means nobody lives there. I did. Now there is a card.'],['What you hear about prices is right three times in four. The fourth is why people hang about in doorways.'],['When you crouch they see half as far. I found that out from the other side.'],['A dearer house has a better lock and a lighter sleeper.'],['The market fair is the third day of the week, and the Board takes no cut.'],['Shops in the ward that lacks a thing pay more for it. The map does not say so. I am saying so.']];
    const left=Object.keys(L.RUNES).filter(k=>!S.runes[k]&&!S.clues[k]); if(left.length){ const k=L.pick(left,r); a.unshift([L.RUNES[k].name+'. '+L.RUNES[k].clue+' I walked past it for thirty years.',{clue:k}]); }
    const low=Object.keys(S.standing||{}).filter(n=>S.standing[n]>25).sort((x,y)=>S.standing[y]-S.standing[x])[0]; if(low)a.push([low+' thinks better of you than you do. That is a small thing, and true.']);
    const first=a[1]&&left.length?a.shift():null; const mix=a.map(q=>[r(),q]).sort((x,y)=>x[0]-y[0]).map(q=>q[1]); if(first)mix.splice(1,0,first); return mix; }
  // ---- getting up again
  // got: {id, won, how, clue}. Called once, in the morning, after the night has been
  // counted, so that a tip about tomorrow is about the right tomorrow.
  function settle(got){ const d=D(), Q=LIST[got.id]; if(!Q)return; d.n++; d.last=S.day; d.lastId=got.id; d.want=null; d.seen[got.id]=seen(got.id)+1; d.asleep=null; if(got.clue&&!S.runes[got.clue])S.clues[got.clue]=S.clues[got.clue]||S.day;
    if(!got.won){ if(got.how==='lost'){ L.nerve(-14); L.note('You dreamed, and it did not go well. '+Q.name+'. Your hands are not quite steady.'); } else L.note('You woke in the middle of something. '+Q.name+'.'); return; }
    const first=!d.won[got.id]; d.won[got.id]=(d.won[got.id]||0)+1; S.counts.dreams=(S.counts.dreams||0)+1; const coins=got.id==='last'&&first?3:first?2:1; L.give('dreamcoin',coins,{force:true}); if(Q.boon)d.boon={id:got.id,day:S.day};
    const r=L.rng(L.hash(S.seed,'woke',S.day)), tell=[];
    if(got.id==='sea'){ const m=L.market.rumour('sea'+S.day,1); tell.push('It told you something on the way out, and it was the truth: '+m.name+' '+(m.up?'up':'down')+' tomorrow.'); }
    if(got.id==='field'){ const m=[0,1].map(i=>L.market.rumour('field'+S.day+i,1)).filter((q,i,a)=>!i||q.id!==a[0].id); tell.push('They do not lie, out there. '+m.map(q=>L.cap(q.name)+' '+(q.up?'up':'down')+' tomorrow.').join(' ')); }
    if(got.id==='stair'){ const left=Object.keys(L.RUNES).filter(k=>!S.runes[k]&&!S.clues[k]); if(left.length){ const k=L.pick(left,r); S.clues[k]=S.day; tell.push('There was a sign cut in the bottom step. '+L.RUNES[k].name+': '+L.RUNES[k].clue); } else { S.nerve=100; tell.push('You have all the signs. The stair had nothing to add.'); } }
    if(got.id==='bell'){ const ks=Object.keys(L.SPELLS).filter(k=>!S.spells[k]&&!(S.flags.words||[]).includes(k)); if(ks.length){ const k=L.pick(ks,r), q=L.SPELLS[k]; (S.flags.words||(S.flags.words=[])).push(k); tell.push('It was cast into the bronze, backwards. '+q.name+' is '+L.listing(q.runes.map(x=>L.RUNES[x].name))+'.'); } else S.nerve=100; }
    if(got.id==='court'){ const w=Object.keys(S.heat).sort((a,b)=>S.heat[b]-S.heat[a])[0]; if(w)S.heat[w]=Math.max(0,S.heat[w]-30); S.bounty=Math.max(0,S.bounty-30); tell.push(w?L.cap(w)+' has forgotten a good deal of what it had against you.':'Nobody had anything against you, which the furniture found suspicious.'); }
    if(got.id==='debt'&&S.debt.amt>0){ const n=Math.min(Math.round(S.debt.amt),18+L.rank()*14); S.debt.amt-=n; tell.push('The clerk has struck '+L.money(n)+' off your page and cannot say why.'); }
    if(got.id==='saints')L.taint(-6);
    L.note('You dreamed. '+Q.won+' '+(Q.boon||tell.join(' '))); L.note((first&&d.n<3?'There '+(coins===1?'is a coin':'are '+coins+' coins')+' in your hand that you did not go to sleep with. Your own face is on '+(coins===1?'it':'them')+'. One stall takes them, in the Cinder Market, in the Still Hours.':'In your hand when you woke: '+coins+' '+L.plural(coins,'dream-coin')+'.')); }
  // A button off your own coat, found where you lost it. True the time it makes three.
  function button(id,i){ const d=D(), was=d.buttons[id]||0; if(was>>i&1)return false; d.buttons[id]=was|1<<i; if(buttons(id)<3)return false; L.note('You have all three buttons out of '+LIST[id].name+'. '+LIST[id].gift); return true; }
  // ---- the stall that is only there in the Still Hours
  const STALL=[['tip','A true price',1,'Tomorrow’s, and only one of them. It is never wrong, and it knows it.',()=>true],['pillow','A stone for your pillow',1,'You will dream tonight, and you may say of what.',()=>D().n>0&&D().on],['sign','Where a sign is cut',2,'He draws it on your palm. It does not wash off until you have been there.',()=>Object.keys(L.RUNES).some(k=>!S.runes[k]&&!S.clues[k])],
    ['quiet','A quiet night',2,'The one with the handbell stays at the other end of the city until the bell.',()=>S.toller!==0&&!S.flags.quiet],['hour','An hour you did not use',3,'He gives you back the last one you wasted. You are not tired, or hungry, or hurt.',()=>S.dreams.sold.hour!==S.day],['name','Your name, left out',4,'The ward that wants you most turns the page and you are not on it.',()=>Object.values(S.heat).some(v=>v>5)||S.bounty>0]];
  function buy(id,arg){ const q=STALL.find(s=>s[0]===id); if(!q||!q[4]()||!L.has('dreamcoin',q[2]))return ''; if(id==='pillow'&&(!LIST[arg]||!seen(arg)))return ''; L.take('dreamcoin',q[2]); D().sold[id]=S.day; S.counts.stall=(S.counts.stall||0)+1; const r=L.rng(L.hash(S.seed,'stall',S.day,S.counts.stall));
    if(id==='tip'){ const m=L.market.rumour('stall'+S.counts.stall,1); return L.cap(m.name)+' '+(m.up?'up':'down')+' tomorrow'+(m.big?', a good deal':'')+'. He looks sorry to have known.'; }
    if(id==='pillow'){ D().want=arg; return 'It is warm, and about the size of an egg. '+LIST[arg].name+', tonight.'; }
    if(id==='sign'){ const k=L.pick(Object.keys(L.RUNES).filter(k=>!S.runes[k]&&!S.clues[k]),r); S.clues[k]=S.day; return L.RUNES[k].name+'. '+L.RUNES[k].clue; }
    if(id==='quiet'){ S.toller=0; return 'He puts a finger to where his lips would be. A long way off, a bell stops.'; }
    if(id==='hour'){ S.awake=0; S.nerve=100; S.belly=Math.max(S.belly,75); L.heal(60); return 'It was a Tuesday, he says, and you spent it looking at a wall. You feel much better.'; }
    const w=Object.keys(S.heat).sort((a,b)=>S.heat[b]-S.heat[a])[0]; if(w)delete S.heat[w]; S.bounty=0; return (w||'The city')+' cannot think who you mean.'; }
  L.mornings.push(()=>{ if(!S.dreams)return; mark(); if(gift('field')&&S.day%3===0){ const m=L.market.rumour('kept'+S.day,1); L.note('Somebody up to the waist in grain says: '+m.name+' '+(m.up?'up':'down')+' tomorrow.'); } });
  // ---- what the buttons and the good nights change. Small, and everywhere.
  { const eat=L.eat; L.eat=id=>{ const r=eat(id); if(r)swallowed(id); return r; };
    const cap=L.capacity; L.capacity=()=>cap()+(gift('spoon')?2:0)+(boon('spoon')?8:0);
    const nerve=L.nerve; L.nerve=by=>nerve(by<0&&gift('bell')?by*.9:by);
    const taint=L.taint; L.taint=by=>taint(by>0&&gift('saints')?by*.85:by);
    const like=L.like; L.like=(n,by,why)=>like(n,by>0?by*(gift('selves')?1.08:1)*(boon('selves')?1.25:1):by,why);
    const wanted=L.wanted; L.wanted=(w,by)=>wanted(w,by>0&&gift('court')?by*.93:by);
    const hurt=L.hurt; L.hurt=(n,why)=>hurt(gift('stair')?n*.94:n,why);
    const watch=L.bodyWatch; L.bodyWatch=a=>{ watch(a); if(gift('sea')&&S.belly>0)S.belly=L.clamp(S.belly+2,0,100); };
    const bill=L.debt.deathBill; L.debt.deathBill=()=>Math.round(bill()*(gift('debt')?.85:1)); }
  const n=()=>{ const d=S.dreams||{}; return Object.keys(d.won||{}).length; };
  L.marks.LIST.push(['dream','Somewhere else','See a dream through to its end',()=>n()>=1,20],['dreams','A regular','See six dreams through',()=>n()>=6,200],['button','It came off in the night','Find a button in a dream',()=>total()>=1,10],['buttons','Nearly done up','Find eighteen of them',()=>total()>=18,300],['coat','A whole coat','Find every button you lost asleep',()=>total()>=IDS.length*3,2500],['toller','Counted in','Dream what the Toller dreams',()=>!!(S.dreams&&S.dreams.won.last),900]);
  return {LIST,IDS,PLAIN,STALL,odds,tonight,which,today,day,charges,mutter,truths,settle,button,buttons,total,gift,boon,seen,all,ate,mark,buy,swallowed};
})();
