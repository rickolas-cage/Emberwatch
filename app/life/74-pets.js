// ---- animals that have decided about you ---------------------------------------------
// None of them is for sale. Each is met somewhere in the city and makes up its
// own mind, and after that what it thinks of you goes up and down with what you
// feed it, how you touch it and what you do in front of it. It writes nothing
// down. This does.
L.FRESH.pets={own:{},out:[],meet:{},air:0,bowls:0,last:-9,day:{}};
L.pets=(()=>{
  const LIMIT=2, BOWLS=14, {clamp}=L;
  // eats: 3 would cross a road for it, 2 likes it, 1 will if there is nothing
  // else. Anything not named is refused. nerve: how often it does as it pleases.
  const KINDS={
    dog:{a:'a three-legged dog',the:'the dog',Title:'Three-legged dog',names:['Mostly','Tripe','Bannock','Corporal','Remainder','Old Sum'],own:.04,run:15.5,bite:5,hearts:3,
      eats:{cheese:3,saltfish:2,bread:2,o_liver:3,o_heart:3,o_tongue:3,o_hand:2,mudgudgeon:2,brookling:2,foxperch:2,rye:1,onions:0},
      about:'Finds what people have buried, and people who are trying to be. Hears the Toller a street before you do.',deed:'Find something',
      tricks:{paw:'Give a paw',speak:'Speak',roll:'Roll over',bow:'Bow'},likes:['the smell of a spade','cheese','anyone carrying cheese','being told it is a good dog, once'],dislikes:['bells','cats (officially)','being carried'],
      done:{houses:-1,graves:1,foes:1,kept:.5,struck:-4}},
    cat:{a:'a cat with one and a half ears',the:'the cat',Title:'Cat, one and a half ears',names:['Mrs Vesper','Ledger','Interest','The Widow','Soot','Nought'],own:.26,run:14.5,bite:3,hearts:2,
      eats:{saltfish:3,cheese:2,mudgudgeon:3,brookling:3,foxperch:3,lampeel:3,oathcarp:3,glasspike:2,fallsalmon:3,whiteblind:3,honey:0,bread:0,o_liver:2},
      about:'Goes in by windows. Opens them for you, if it was going that way. Brings you things.',deed:'In by the window',
      tricks:{bow:'Bow, or stretch',high:'Touch your hand',sit:'Sit, as if by chance'},likes:['your chair','whatever you are reading','doors (to look at)','the third stroke but not the ninth'],dislikes:['the ninth stroke','rain','being looked at directly'],
      done:{houses:1.5,graves:0,foes:0,kept:0,struck:-1}},
    crow:{a:'a crow with a brass ring on its leg',the:'the crow',Title:'Crow, ringed',names:['Magistrate','Alibi','Thursday','Inkpen','Nib','Pell'],own:.16,run:17,bite:2,hearts:2,fly:true,
      eats:{o_eyes:3,o_liver:2,cheese:2,bread:2,rye:2,saltfish:2,bait:3,mudgudgeon:2,o_tongue:2,onions:0,o_hand:2},
      about:'Sits on lamp posts and tells you who is coming. Takes small bright things from ledges, and from people.',deed:'Scout ahead',
      tricks:{speak:'Say a word',bow:'Bow',spin:'Turn round'},likes:['eyes','brass','a grudge','the top of anything'],dislikes:['going underground','owls (there are none)','being thanked'],
      done:{houses:.5,graves:2,foes:1,kept:0,struck:0}},
    goose:{a:'a goose',the:'the goose',Title:'Goose',names:['The Bailiff','Constance','Hobnail','Duchess','Brass','Regret'],own:.1,run:11.5,bite:5,hearts:4,
      eats:{bread:3,rye:3,onions:2,seed:2,greenleaf:2,cider:3,cheese:1,saltfish:0},
      about:'Afraid of nothing in the city, including the things in it that you should be afraid of. Constables cross the road.',deed:'See them off',
      tricks:{speak:'Honk',spin:'Turn round',bow:'Lower its head, which is not a bow'},likes:['bread','winning','the sound it makes','lanes with one way out'],dislikes:['the Northwatch','ducks','you, for the first week'],
      done:{houses:0,graves:0,foes:2,kept:0,struck:1.5}},
    moth:{a:'a lantern moth the size of a hat',the:'the moth',Title:'Lantern moth',names:['Wick','Taper','Candle-End','Small Hour','Tallow','Dim'],own:.05,run:15,bite:0,hearts:1,fly:true,
      eats:{honey:3,lampoil:3,cider:2,beeswax:2,tallow:1,wool:2,emberleaf:1,bread:0},
      about:'Lit from the inside. Goes ahead of you in the dark, and the dark is less for it. So are you.',deed:'Shine',
      tricks:{spin:'Go round your head',bow:'Dip',dim:'Go out, and come back on'},likes:['honey','your lamp','the inside of your coat','anything wool'],dislikes:['shouting','blood','the wind'],
      done:{houses:0,graves:-.5,foes:-1,kept:.5,struck:-3}},
    toad:{a:'a toad of some years',the:'the toad',Title:'Toad',names:['Exhibit C','Uncle','Puddock','The Honourable','Gullet','Damp'],own:.2,run:6,bite:3,hearts:4,
      eats:{bait:3,mudgudgeon:2,brookling:2,honey:1,o_teeth:2,cheese:1,ring:2,spoons:1,bread:0},
      about:'Knows when it will rain. Has eaten the evidence in four trials and would like there to be a fifth.',deed:'Eat the evidence',
      tricks:{puff:'Swell',speak:'Say the one thing it says',bow:'Settle'},likes:['bait','a wet step','being in the way','court'],dislikes:['salt','hurry','the well (it has its reasons)'],
      done:{houses:.5,graves:.5,foes:0,kept:0,struck:0}},
    foundling:{a:'a bell on legs',the:'the foundling',Title:'Foundling',names:['Dunt','Nearly','Little Toll','Ninth','Flat','Clapper'],own:.07,run:10,bite:0,hearts:3,
      eats:{nails:3,hinges:2,spoons:3,candlestick:2,ring:3,oathnail:3,amber:1,bread:0,cheese:0},
      about:'They cast it at the Works, and it was no good, and they buried it, and it walked out. It hears metal through a wall. The Toller stops for it.',deed:'Ring',
      tricks:{speak:'Ring the hour',hide:'Be an ordinary bell',bow:'Tip its hat, which is all of it'},likes:['nails','being polished','walking in step','the other bells, from a distance'],dislikes:['foundries','the word scrap','being rung by hand'],
      done:{houses:0,graves:-1,foes:-.5,kept:1,struck:-2}}
  };
  const ORDER=['dog','cat','crow','goose','toad','moth','foundling'];
  const COLLARS=[['rope','A bit of rope',0x7a5a2c],['red','Red',0x8a2c34],['blue','Blue',0x2f4a7a],['violet','Violet',0x5a3a86],['green','Green',0x3d6a42],['gold','Something that was gold',0xb58a35]];
  const st=()=>{ const q=S.pets||(S.pets={}); for(const k in L.FRESH.pets)if(q[k]===undefined)q[k]=JSON.parse(JSON.stringify(L.FRESH.pets[k])); return q; };
  const get=k=>st().own[k], has=k=>!!get(k), all=()=>ORDER.filter(has), name=k=>get(k)?.name||KINDS[k].the;
  // Away: hurt, sulking, in a sack at Northwatch, or lost. Always until some bell.
  const away=k=>{ const p=get(k); return !!p&&(p.away||0)>S.tick; }, can=k=>has(k)&&!away(k), isOut=k=>st().out.includes(k);
  const today=(k,what)=>{ const q=st(); if(q.day.d!==S.day)q.day={d:S.day}; const id=k+':'+what; return q.day[id]||0; }, mark=(k,what)=>{ today(k,what); return st().day[k+':'+what]=(st().day[k+':'+what]||0)+1; };
  // ---- its life so far. small: worth forgetting first.
  function log(k,text,small){ const p=get(k); if(!p||!text)return; p.log.push(small?[S.day,text,1]:[S.day,text]); while(p.log.length>64){ const i=p.log.findIndex((q,j)=>q[2]&&j<p.log.length-6); p.log.splice(i<0?1:i,1); } }
  const TIMES=['','',', twice',', three times',', four times'];
  function story(k){ const p=get(k), days=[]; for(const [d,t] of p.log){ let q=days[days.length-1]; if(!q||q.d!==d)days.push(q={d,n:{},o:[]}); if(!q.n[t]){ q.n[t]=0; q.o.push(t); } q.n[t]++; } return days.map(q=>({d:q.d,text:q.o.map(t=>t.replace(/\.$/,'')+(TIMES[q.n[t]]??', repeatedly')+'.').join(' ')})); }
  function adopt(k,nm,how){ const q=st(); if(q.own[k])return q.own[k]; const r=L.rng(L.hash(S.seed,'pet',k)); q.own[k]={k,name:clean(nm)||L.pick(KINDS[k].names,r),day:S.day,trust:24,full:62,rest:85,mood:12,away:0,why:'',col:null,bed:false,tricks:{},n:{},log:[],hearts:KINDS[k].hearts,fav:favour(k)}; log(k,how||'Met you.'); if(q.out.length<LIMIT)q.out.push(k); q.last=S.tick; L.note(q.own[k].name+' has decided about you. It is '+KINDS[k].a+'.'); return q.own[k]; }
  const clean=n=>String(n||'').replace(/[<>&"\n\r\t|]/g,'').trim().slice(0,18);
  function rename(k,n){ const c=clean(n), p=get(k); if(!p||!c||c===p.name)return false; log(k,'Was called '+c+' from now on.'); p.name=c; return true; }
  const favour=k=>{ const e=KINDS[k].eats, l=Object.keys(e).filter(i=>e[i]===3); return l[L.hash(S.seed,'fav',k)%l.length]; };
  function trust(k,by){ const p=get(k); if(!p)return 0; const was=p.trust; if(by>0)by*=1-p.trust/190; p.trust=clamp(p.trust+by,0,100); if(was<80&&p.trust>=80)log(k,'Began sleeping with its back to you.'); if(was<50&&p.trust>=50)log(k,'Stopped checking where the door was.'); if(was<100&&p.trust>=99.5)p.trust=100; return p.trust; }
  const mood=(k,by)=>{ const p=get(k); if(p)p.mood=clamp(p.mood+by,-100,100); };
  const devotion=p=>p.trust>=90?'would not say so':p.trust>=70?'is yours, by its own account':p.trust>=50?'waits for you, and hides it':p.trust>=30?'has got used to you':p.trust>=12?'is watching how this goes':'is thinking of leaving';
  const WHY={hurt:'was hurt, went home, and is cross about it',sulk:'is sulking',sack:'is in a sack at Northwatch, winning',lost:'has lost you, and is finding its own way home'};
  const humour=p=>p.away>S.tick?WHY[p.why]||'is away':p.full<18?'very hungry':p.rest<14?'asleep on its feet':p.mood<-45?'not speaking to you':p.mood<-15?'put out':p.full<40?'peckish':p.mood>55?'delighted, for it':p.mood>20?'content':'thinking';
  // ---- food. Returns how it went: 3 loved, 2 liked, 1 eaten, 0 refused.
  const taste=(k,id)=>KINDS[k].eats[id]||(L.item(id)?.cat==='fish'&&KINDS[k].eats.mudgudgeon?KINDS[k].eats.mudgudgeon:0);
  const larder=k=>Object.keys(S.sat).filter(id=>taste(k,id)>0).sort((a,b)=>(b===get(k)?.fav)-(a===get(k)?.fav)||taste(k,b)-taste(k,a)||L.market.value(a)-L.market.value(b));
  const FILL={bread:30,rye:55,cheese:60,saltfish:42,honey:55,onions:25,bait:22,nails:55,hinges:45,lampoil:50,beeswax:40,cider:20};
  function feed(k,id){ const p=get(k), v=taste(k,id); if(!p||!L.has(id))return {v:-1}; if(!v){ mood(k,-2); return {v:0}; } if(p.full>=96&&v<3)return {v:-2};
    L.take(id); const fresh=today(k,'fed')<3; mark(k,'fed'); const fav=id===p.fav; p.full=clamp(p.full+(FILL[id]||34),0,100); p.n.fed=(p.n.fed||0)+1; if(fresh)trust(k,[0,1.4,2.8,4.6][v]+(fav?2:0)); mood(k,[0,3,9,17][v]); p.hearts=Math.min(KINDS[k].hearts,p.hearts+1); log(k,'Was given '+short(id)+'.',!fav); return {v,fav}; }
  const short=id=>({cheese:'cheese',bread:'bread',rye:'rye',onions:'onions',saltfish:'salt fish',honey:'honey',nails:'nails',hinges:'a hinge',lampoil:'lamp oil',bait:'bait',cider:'cider',ring:'a wedding ring',spoons:'spoons'})[id]||('a '+(L.item(id)?.name||'something')).replace(/^a (pair|set|string|keg|jaw)/,'a $1').replace(/^a ([aeiou])/,'an $1');
  // A hand laid on it. good: how much of it was wanted.
  function stroked(k,good){ const p=get(k); if(!p)return; const n=mark(k,'stroke'); p.n.stroke=(p.n.stroke||0)+1; trust(k,(n<=3?2.6:.25)*good); mood(k,good>0?10*good:-6); if(n===1&&good>.5)L.nerve(6); if(p.n.stroke===1)log(k,'Allowed a hand.'); }
  // Will it? r is a roll. Trust, temper, sleep and what sort of animal it is.
  const willing=k=>{ const p=get(k); if(!p)return 0; return clamp(.62+p.trust*.0052-KINDS[k].own+(p.mood<-15?-.22:p.mood>20?.06:0)+(p.rest<14?-.35:0)+(p.full<18?-.15:0),.05,.99); };
  function refuses(k,r=Math.random()){ const no=r>willing(k); const p=get(k); if(p&&no){ p.n.no=(p.n.no||0)+1; } return no; }
  function did(k,n=1){ const p=get(k); if(!p)return; p.rest=clamp(p.rest-4*n,0,100); if(mark(k,'did')<=6)trust(k,.9*n); mood(k,3); }
  // ---- being hurt. Nothing kills one. It goes home, and you hear about it.
  function hit(k,n=1){ const p=get(k); if(!p||away(k))return false; p.hearts-=n; if(p.hearts>0)return false; p.hearts=KINDS[k].hearts; send(k,'hurt',2); mood(k,-32); trust(k,-3); log(k,'Was hurt, and went home by itself, and was cross.'); L.note(p.name+' was hurt, and has gone home. It will be all right by the second bell. It will not be nice about it.'); return true; }
  function send(k,why,bells){ const p=get(k); if(!p)return; p.away=S.tick+bells; p.why=why; drop(k); }
  const drop=k=>{ const q=st(); q.out=q.out.filter(i=>i!==k); };
  function take(k){ const q=st(); if(!can(k))return 'away'; if(q.out.includes(k))return 'ok'; if(q.out.length>=LIMIT)return 'full'; q.out.push(k); return 'ok'; }
  // ---- tricks: a treat a try, and it learns when it has decided it was its own idea
  const knows=k=>Object.keys(get(k)?.tricks||{}).filter(t=>get(k).tricks[t]>=3);
  function teach(k,t,r=Math.random()){ const p=get(k); if(!p||!KINDS[k].tricks[t])return 'no'; if((p.tricks[t]||0)>=3)return 'known'; if(today(k,'teach')>=4)return 'tired'; const food=larder(k)[0]; if(!food)return 'treat'; mark(k,'teach'); L.take(food); p.full=clamp(p.full+12,0,100); if(r>.38+p.trust*.0055-KINDS[k].own*.6)return 'miss'; p.tricks[t]=(p.tricks[t]||0)+1; mood(k,4); if(p.tricks[t]>=3){ log(k,'Learned to '+low(KINDS[k].tricks[t])+'. Believes it taught you.'); return 'learned'; } return 'near'; }
  const low=s=>s.charAt(0).toLowerCase()+s.slice(1);
  // Somebody watching will throw a coin at a clever animal, three times a day.
  function busk(k,crowd){ if(crowd<1||today('all','busk')>=3)return 0; mark('all','busk'); const n=Math.round((2+Math.random()*4)*Math.min(3,crowd)*.6*(1+L.rank()*.4)); L.earn(n,'tricks'); const p=get(k); p.n.coin=(p.n.coin||0)+n; return n; }
  // ---- what each brings in. Every one of these has a day's limit.
  const purse=(k,n)=>{ const p=get(k); if(p)p.n.coin=(p.n.coin||0)+n; };
  function dig(r=Math.random){ const n=mark('dog','dig'); if(n>3)return null; const u=r(), scale=1+L.rank()*.5; let coin=0,item=null,text; if(u<.42){ coin=Math.round((5+r()*13)*scale); text='A sock with '+L.money(coin)+' in it. Somebody will be back for that.'; } else if(u<.56){ item=L.weighted(Object.keys(L.RELICS).slice(0,5),r,i=>L.RELICS[i].odds); } else if(u<.7)item='o_teeth'; else if(u<.735)item='ring'; else if(u<.85)item=L.pick(['spoons','candlestick','hinges'],r); else text='A bone. It is not one of yours. It could not be happier.';
    if(coin){ L.earn(coin,'dug'); purse('dog',coin); } if(item){ if(!L.give(item,1))text='A '+L.item(item).name+', and you have nowhere to put it.'; else text=L.cap(short(item))+', wrapped in oilcloth, a long time ago.'; } log('dog','Dug up '+(coin?'a sock':item?short(item):'a bone')+'.',!item); did('dog'); return {coin,item,text}; }
  function shiny(from,r=Math.random){ if(mark('crow','shiny')>4)return null; const scale=1+L.rank()*.45, u=r(); let coin=0,item=null; if(u<.72)coin=Math.round((2+r()*6)*scale); else if(u<.93)item=L.pick(['spoons','hinges','nails'],r); else if(u<.97)item='ring'; else item='toothchain'; if(coin){ L.earn(coin,'crow'); purse('crow',coin); } else if(!L.give(item,1)){ coin=Math.round(4*scale); L.earn(coin,'crow'); item=null; } log('crow',from?'Took something of '+from.split(' ')[0]+'’s.':'Took something from a ledge.',!item); did('crow'); return {coin,item,text:coin?L.money(coin):short(item)}; }
  const GIFTS=['Half a mouse. The better half.','A glove. The other one will be cold.','A moth, not the friendly sort.','Somebody’s supper, still on the bone.','A button, laid exactly in the middle of the floor.','A frog, which is thinking about it.'];
  function gift(r=Math.random){ const p=get('cat'); if(!p)return null; const u=r(); if(u<.62)return {text:L.pick(GIFTS,r)}; const id=u<.8?'mudgudgeon':u<.92?'spoons':'ring'; return L.give(id,1)?{item:id,text:L.cap(short(id))+'. You do not ask where from. It would tell you.'}:{text:GIFTS[0]}; }
  // One thing you would rather not have found on you, once a watch.
  const evidence=()=>Object.keys(S.sat).filter(id=>L.isHot(id)||id.startsWith('job')).sort((a,b)=>L.market.value(a)-L.market.value(b))[0];
  function swallow(ward){ const p=get('toad'); if(!p||p.ate===S.tick)return null; const id=evidence(); if(!id&&!(S.bounty>0))return {none:true}; p.ate=S.tick; if(id)L.take(id); const off=Math.min(S.bounty,Math.round(8+S.bounty*.3)); S.bounty-=off; if(ward)L.wanted(ward,-9); p.full=clamp(p.full+20,0,100); p.n.ate=(p.n.ate||0)+1; log('toad',id?'Ate '+short(id)+', which had been wanted for a trial.':'Ate a constable’s notebook.'); did('toad'); return {id,off,text:(id?L.cap(short(id))+' goes in sideways.':'It eats the page of a constable’s notebook that had you on it.')+(off?' '+L.cap(L.money(off))+' off your fine, for want of evidence.':' Nobody will be able to prove a thing.')}; }
  // The goose is known to the police.
  function outrage(){ const n=mark('goose','watch'), p=get('goose'); p.n.watch=(p.n.watch||0)+1; S.counts.goosed=(S.counts.goosed||0)+1; log('goose','Bit a constable.'); did('goose'); return n; }
  // ---- the days
  function bell(id,asleep){ const q=st(); for(const k of all()){ const p=get(k), o=q.out.includes(k)&&!asleep; p.full=clamp(p.full-(asleep?3:5),0,100); p.rest=clamp(p.rest+(o?-9:26),0,100); if(p.away&&p.away<=S.tick){ p.away=0; if(p.why==='sack')log(k,'Came home from Northwatch wearing a hat.'); if(p.why==='lost')log(k,'Found its own way home. Would not discuss it.'); p.why=''; } if(p.full<=4){ mood(k,-8); trust(k,-1.2); } if(o&&!asleep&&p.full>20)trust(k,.35); } }
  function morning(){ const q=st(), mine=all(); let hungry=0; for(const k of mine){ const p=get(k); if(q.bowls>0&&p.full<72){ q.bowls--; p.full=clamp(p.full+46,0,100); } p.mood=Math.round(p.mood*.72+(p.bed?4:0)); p.rest=100; if(p.full<16){ hungry++; if(!q.out.includes(k)&&p.trust<14&&p.full<=2){ log(k,'Went to eat somewhere else.'); send(k,'sulk',4); } }
      if(p.mood<-62&&!away(k)){ send(k,'sulk',2); log(k,'Would not come out.'); } }
    const c=get('cat'); if(c&&!away('cat')&&c.trust>=30&&L.unit(S.seed,S.day,'gift')<.42){ const g=gift(L.rng(L.hash(S.seed,S.day,'cat'))); if(g){ L.note(c.name+' has left you something. '+g.text); log('cat','Brought you '+(g.item?short(g.item):'something')+'.'); } }
    if(hungry)L.note((hungry===1?mine.map(get).find(p=>p.full<16).name+' has':'Your animals have')+' had nothing since yesterday, and would like it minuted.'); }
  L.bells.push((id,asleep)=>{ if(S.pets)bell(id,asleep); }); L.mornings.push(()=>{ if(S.pets)morning(); });
  L.deaths.push(()=>{ if(!S.pets)return; for(const k of st().out){ mood(k,-8); log(k,'Waited outside the Cold Assay while you were being dead.'); } });
  const bowlCost=()=>Math.round(6*(1+L.rank()*.25)); function bowls(){ const q=st(); if(q.bowls>=BOWLS)return 'full'; if(!L.pay(bowlCost(),'animals'))return 'poor'; q.bowls=Math.min(BOWLS,q.bowls+4); return 'ok'; }
  const bedCost=()=>18; function bed(k){ const p=get(k); if(!p||p.bed)return 'have'; if(!L.pay(bedCost(),'animals'))return 'poor'; p.bed=true; mood(k,14); trust(k,2); log(k,'Was bought a bed. Slept beside it.'); return 'ok'; }
  function collar(k,i){ const p=get(k); if(!p||!COLLARS[i])return; if(p.col===null)log(k,'Was given a collar, and allowed it.'); p.col=i; }
  // What you do in front of it: the counters of a life, watched while it is with you.
  const SAW={houses:'Saw you go through somebody’s drawers.',graves:'Watched you open a grave.',foes:'Saw you put somebody down.',kept:'Saw you keep your word.',struck:'Saw you hit somebody who had not done anything.'};
  function saw(what,who){ for(const k of who){ const w=KINDS[k].done[what]||0; mood(k,w*5); if(w)trust(k,w*.35); if(Math.abs(w)>=1&&today(k,'saw'+what)<1){ mark(k,'saw'+what); log(k,SAW[what]+(w>0?' Approved.':' Did not approve.')); } } }
  // ---- who is next to be met. at: what it is like out there now.
  const WANTS={dog:()=>true,cat:q=>S.tick>=2,crow:q=>S.tick>=3&&q.day,goose:q=>S.tick>=5,toad:q=>S.tick>=6||q.rain&&S.tick>=3,moth:q=>q.late&&S.tick>=6,foundling:q=>q.late&&(S.tick>=10||S.tolls>0&&S.tick>=5)};
  const DELAY=100;
  function due(at,r=Math.random){ const q=st(); if(q.air<DELAY||S.tick<=q.last&&all().length)return null; const ready=ORDER.filter(k=>!has(k)&&!((q.meet[k]?.next||0)>S.tick)&&WANTS[k](at)); if(!ready.length)return null; if(ready.includes('dog')&&!all().length)return 'dog'; return L.weighted(ready,r,k=>({dog:6,cat:4,crow:3,goose:3,toad:at.rain?6:2,moth:4,foundling:3})[k]); }
  // It did not take, this time. It will be about again.
  function missed(k,bells=1){ const q=st(), m=q.meet[k]||(q.meet[k]={n:0}); m.n++; m.next=S.tick+bells; q.last=S.tick; }
  const M=L.marks.LIST, own=()=>S.pets?Object.values(S.pets.own||{}):[];
  M.push(['pet','Chosen','Have an animal make up its mind about you',()=>own().length>=1,25],['pets3','A noise at the door','Be kept by three animals',()=>own().length>=3,120],['pets7','Nobody asked the neighbours','Be kept by all seven',()=>own().length>=7,900],
    ['devoted','It would not say so','Have an animal trust you with everything',()=>own().some(p=>p.trust>=90),200],['trick','Its own idea','Teach an animal something',()=>own().some(p=>Object.values(p.tricks||{}).some(n=>n>=3)),40],['goosed','Known to the police','Have a goose see off five constables',()=>(S.counts.goosed||0)>=5,90]);
  return {KINDS,ORDER,COLLARS,LIMIT,BOWLS,DELAY,WHY,st,get,has,all,name,away,can,isOut,today,mark,log,story,adopt,rename,clean,trust,mood,devotion,humour,taste,larder,feed,short,stroked,willing,refuses,did,hit,send,drop,take,knows,teach,busk,dig,shiny,gift,evidence,swallow,outrage,bell,morning,bowlCost,bowls,bedCost,bed,collar,saw,due,missed,WANTS};
})();
