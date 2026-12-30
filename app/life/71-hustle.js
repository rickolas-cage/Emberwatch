// ---- people who work for you, carts that go away, wards that nod ----------------------
L.crew=(()=>{
  const ROLES={
    cutter:{name:'Cutter',   wage:16,text:'Goes through a house or two each night. Half is yours.'},
    runner:{name:'Runner',   wage:12,text:'Takes one of your parcels, letters or deliveries round each night.'},
    eyes:  {name:'Eyes',     wage:14,text:'Stands across the street while you work. Sleepers stir slower, and you hear steps sooner.'},
    muscle:{name:'Muscle',   wage:20,text:'Collects from your houses and shops, a tenth over. Cutthroats pick someone else.'},
    clerk: {name:'Clerk',    wage:22,text:'Knows a man at the Great Hall. Your levy is a third less, and what you owe grows slower.'}
  };
  const FIRST=['Nib','Marrow','Ott','Tansy','Crake','Lum','Bessa','Grist','Hob','Vetch','Sorrel','Dregs','Pim','Yarrow','Clink','Moll'], LAST=['Halfpenny','Underhill','of the Steps','Coldwater','Two-Doors','Slackrope','the Younger','Pockets','Hush','Nettle','Crow','the Honest'];
  const limit=()=>1+Math.min(4,Math.floor((L.rank()+1)/2));
  function offers(venue){ const r=L.rng(L.hash(S.seed,'hands',venue,S.day)), out=[]; for(let i=0;i<2;i++){ const role=L.pick(Object.keys(ROLES),r), skill=1+Math.floor(r()*3+L.rank()*.2), name=L.pick(FIRST,r)+' '+L.pick(LAST,r); if(S.crew.some(c=>c.name===name)||out.some(c=>c.role===role))continue; out.push({id:venue+S.day+i,name,role,skill:Math.min(5,skill),loyal:45+Math.floor(r()*30),since:S.day}); } return out.filter(c=>!S.flags['hired_'+c.id]); }
  const wage=c=>Math.round(ROLES[c.role].wage*(.6+c.skill*.4)*(1+L.rank()*.18));
  function hire(c){ if(S.crew.length>=limit())return 'full'; if(!L.pay(wage(c),'wages'))return 'poor'; S.flags['hired_'+c.id]=1; S.crew.push(c); L.note(c.name+' works for you now. '+ROLES[c.role].name+'.'); return 'ok'; }
  function sack(name){ S.crew=S.crew.filter(c=>c.name!==name); }
  const has=role=>S.crew.filter(c=>c.role===role).reduce((v,c)=>Math.max(v,c.skill),0);
  function morning(){
    const r=L.rng(L.hash(S.seed,'crew',S.day));
    for(const c of S.crew.slice()){
      const w=wage(c); if(!L.pay(w,'wages')){ c.loyal-=26; L.note('You could not pay '+c.name+'.'); } else c.loyal=Math.min(100,c.loyal+1.5);
      if(c.loyal<18&&r()<.5){ const took=Math.round(S.coin*.2); S.coin-=took; sack(c.name); L.note(c.name+' has gone'+(took?', and so has '+L.money(took):'')+'. They left a note, but it was only a drawing.'); continue; }
      if(c.role==='cutter'){ const got=Math.round((18+r()*34)*(.5+c.skill*.5)*(1+L.rank()*.22)); if(r()<.13-c.skill*.018){ if(r()<.5){ S.bounty+=Math.round(got*.8); L.note(c.name+' was seen, and said your name.'); } else { sack(c.name); L.note('Northwatch have '+c.name+'. They were not asked to give them back.'); continue; } } else { L.earn(got,'crew'); L.note(c.name+' put '+L.money(got)+' on your table.'); if(r()<.3){ const id=L.pick(['spoons','candlestick','teaset','clock','ring','decanter'],r); if(L.give(id,1))L.note('And '+L.item(id).name+'.'); } } }
      if(c.role==='runner'){ const J=S.jobs.find(j=>['parcel','letter'].includes(j.kind)&&!j.opened||j.kind==='goods'&&L.has(j.item,j.n)); if(J){ if(r()<.7+c.skill*.06){ if(J.kind==='goods')L.take(J.item,J.n); L.note(c.name+' saw to it for you.'); L.jobs.finish(J); } else L.note(c.name+' went to the wrong ward, and had a nice time.'); } }
      if(S.day-c.since>0&&(S.day-c.since)%6===0&&c.skill<5){ c.skill++; L.note(c.name+' is getting good at this. They would like you to notice in coin.'); }
    }
  }
  return {ROLES,offers,wage,hire,sack,has,morning,limit};
})();
// Carts out of Ferrier's Yard, to places you will never see.
L.carts=(()=>{
  const ROADS={
    harrow:{name:'Harrowmere',     days:2,mean:.16,swing:.16,risk:.07,cat:'cloth', text:'Two days of hedges. Weavers, and rain.'},
    salt:  {name:'the Salt Steps', days:3,mean:.30,swing:.24,risk:.13,cat:'food',  text:'The road is under the sea for half of every day.'},
    glass: {name:'the Glass Hills',days:4,mean:.52,swing:.4, risk:.2, cat:'iron',  text:'Good prices. The drivers draw lots, and come back quiet.'},
    march: {name:'the Nightmarch', days:5,mean:.86,swing:.75,risk:.34,cat:'contraband',text:'Nobody asks what is in the boxes. The boxes sometimes ask.'}
  };
  const STAKES=()=>[40,120,400,1500,6000].filter((v,i)=>i<=1+L.rank());
  const guardCost=(id,n)=>Math.ceil(n*(.05+ROADS[id].risk*.55));
  const limit=()=>1+Math.floor(L.rank()/2);
  function send(id,n,guard){ if(S.carts.length>=limit())return 'full'; if(!L.pay(n+(guard?guardCost(id,n):0),'carts'))return 'poor'; const Q=ROADS[id]; S.carts.push({id:S.day+'-'+S.tick+'-'+S.carts.length,road:id,n,guard:!!guard,back:S.day+Q.days,sent:S.day}); L.note('A cart left for '+Q.name+' with '+L.money(n)+' of yours in it.'); return 'ok'; }
  const TALES=['a bridge had moved','the driver had married','it had been followed, politely, all the way','everything in it had been turned to face north','the horse was a different horse'];
  function morning(){ for(const c of S.carts.slice()){ if(c.back>S.day)continue; S.carts=S.carts.filter(q=>q!==c); const Q=ROADS[c.road], r=L.rng(L.hash(S.seed,'cart',c.id)); const risk=Q.risk*(c.guard?.34:1);
      if(r()<risk){ const saved=Math.round(c.n*(r()<.5?0:.25+r()*.3)); if(saved)L.earn(saved,'carts'); L.note('The cart from '+Q.name+' came back '+(saved?'light: '+L.money(saved)+' of your '+L.coin(c.n)+'.':'empty, with the lamp still lit.')); continue; }
      const dear=Object.keys(L.GOODS).filter(g=>L.GOODS[g].cat===Q.cat).reduce((v,g,i,a)=>v+(S.mk.x[g]||0)/a.length,0); const k=Math.max(.45,1+Q.mean+L.gauss(r)*Q.swing*.6+dear*.35), got=Math.round(c.n*k); L.earn(got,'carts'); S.counts.carts=(S.counts.carts||0)+1; L.note('Your cart is in from '+Q.name+': '+L.money(got)+' for your '+L.coin(c.n)+'. It says '+L.pick(TALES,r)+'.'); } }
  return {ROADS,STAKES,guardCost,limit,send,morning};
})();
// ---- having a say -----------------------------------------------------------------------
// Each ward has a mind about you, nought to a hundred. Work done there, doors
// owned there and money spent on it raise it; turning people out lowers it. Two
// other houses are playing the same game and were playing it first.
L.say_=(()=>{
  const RIVALS={pell:{name:'the Pells',home:['Eastreach','East Wall','Old Vaneth'],text:'Old money, older teeth.'},lot:{name:'the Tallow Street Lot',home:['Westreach','West Wall','Underwall'],text:'Eleven cousins and a dog.'}};
  const WORDS=[[85,'yours'],[60,'nods when you pass'],[35,'knows your name'],[12,'has seen you about'],[-1,'could not pick you out']];
  const of=w=>S.sway[w]||0;
  const word=w=>WORDS.find(q=>of(w)>=q[0])[1];
  const rival=w=>Object.keys(RIVALS).find(k=>RIVALS[k].home.includes(w)&&!S.flags['broke_'+k]);
  function raise(w,by){ if(!L.WARDS[w])return 0; const was=of(w), k=by>0&&rival(w)?.7:1; const v=S.sway[w]=L.clamp(was+by*k,0,100); for(const [at,t] of [[60,'nods when you pass now'],[85,'is yours, as far as anyone can own one']])if(was<at&&v>=at)L.note(w+' '+t+'.'); return v; }
  const held=()=>Object.keys(L.WARDS).filter(w=>of(w)>=60);
  const dues=w=>of(w)<60?0:Math.round(of(w)*.34*Math.pow(L.WARDS[w].wealth,1.3)*(of(w)>=85?1.35:1));
  const GIFTS=[['round','A round in every tavern',38,5],['well','A new rope and roof for the well',150,14],['roof','Mend the worst roofs',480,30]];
  const giftCost=(w,g)=>Math.round(GIFTS.find(q=>q[0]===g)[2]*L.WARDS[w].wealth*(1+of(w)/90));
  function give(w,g){ if(S.flags['gift_'+w]===S.day)return 'today'; if(!L.pay(giftCost(w,g),'ward'))return 'poor'; S.flags['gift_'+w]=S.day; raise(w,GIFTS.find(q=>q[0]===g)[3]); L.wanted(w,-6); return 'ok'; }
  function morning(){ let sum=0; const r=L.rng(L.hash(S.seed,'sway',S.day));
    for(const w in L.WARDS){ const own=L.property.wardCount(w); if(own)raise(w,Math.min(2.4,.35*own)); else if(of(w)>0)S.sway[w]=Math.max(0,of(w)-.5); if(of(w)>=60&&L.heat(w)>0)L.wanted(w,-6); sum+=dues(w); }
    if(sum){ L.earn(sum,'dues'); L.note('Dues from '+held().length+' '+L.plural(held().length,'ward')+': '+L.money(sum)+'.'); }
    // The other houses push back, harder the more of theirs you hold.
    for(const k in RIVALS){ const lost=RIVALS[k].home.filter(w=>of(w)>=35); if(!lost.length||S.flags['broke_'+k])continue; S.spite[k]=(S.spite[k]||0)+lost.length; if(r()<.1+.05*lost.length){ const w=L.pick(lost,r), what=r(); if(what<.4){ raise(w,-9); L.note(L.cap(RIVALS[k].name)+' have been round '+w+' asking who likes whom.'); } else if(what<.7){ const ds=Object.keys(S.deeds).filter(d=>W.door(d)?.ward===w); if(ds.length){ const D=S.deeds[L.pick(ds,r)]; D.cond=Math.max(.35,(D.cond??1)-.3); L.note(L.cap(RIVALS[k].name)+' put a cart through the front of one of your doors in '+w+'.'); } } else { S.flags.sent=k; L.note('A dead bird on your step, tied with a ribbon. That will be '+RIVALS[k].name+'.'); } } } }
  return {RIVALS,GIFTS,of,word,rival,raise,held,dues,giftCost,give,morning};
})();
// ---- beetles -----------------------------------------------------------------------------
L.beetles=(()=>{
  const A=['Black','Old','Lady','Sir','Little','Saint','Mother','Doctor','Captain','Poor','Second','Honest'], B=['Molasses','Regret','Widow','Thursday','Gravel','Soup','Pinch','Ambrose','Mercy','Tax','Lozenge','Candle','Verdict','Mildew','Trousers','Hallelujah'];
  const name=r=>L.pick(A,r)+' '+L.pick(B,r), COLORS=[0x2c3a55,0x5b2a2a,0x2f5a3a,0x7a5a22,0x4d3466,0x1c1c22];
  const hatch=(r,lo=3,hi=7)=>({name:name(r),speed:lo+r()*(hi-lo),wind:lo+r()*(hi-lo),temper:lo+r()*(hi-lo),fed:0,won:0,ran:0,color:COLORS[Math.floor(r()*COLORS.length)]});
  const score=b=>b.speed*1.0+b.wind*.7+b.temper*.35;
  // Tonight's field. Your own, if you enter one, takes the last lane.
  function field(n=S.flags.races||0,mine=null){ const r=L.rng(L.hash(S.seed,'race',S.day,n)), lift=mine?Math.min(4.5,(mine.won||0)*.55):0, f=[]; while(f.length<(mine?4:5)){ const b=hatch(r,3+lift,7.4+lift); if(!f.some(q=>q.name===b.name))f.push(b); } if(mine)f.push({...mine,mine:true}); const w=f.map(b=>Math.exp(score(b)*.42)), sum=w.reduce((a,c)=>a+c,0); f.forEach((b,i)=>{ b.p=w[i]/sum; b.odds=Math.max(1.1,Math.round(.88/b.p*10)/10); }); return f; }
  // The whole race at once: where each is at every tenth of a second.
  function run(f,r=Math.random){ const x=f.map(()=>0), track=[x.slice()], mood=f.map(()=>1); let done=null, t=0; while(!done&&t<600){ t++; f.forEach((b,i)=>{ if(r()<.05)mood[i]=r()<.045+(9-b.temper)*.022?-.25:.55+r()*.95; const late=x[i]>.5?(b.wind-5)*.055:0; x[i]=Math.max(0,x[i]+(.0036+b.speed*.00062+late*.001)*mood[i]*(.8+r()*.4)); }); track.push(x.slice()); const lead=x.indexOf(Math.max(...x)); if(x[lead]>=1)done=lead+1; } return {track,win:(done||1)-1}; }
  const FOOD={honey:['speed',.55],cheese:['wind',.5],onions:['temper',.6],emberleaf:['temper',1.1],amber:['speed',1.05],o_heart:['wind',1.5]};
  function feed(b,id){ const q=FOOD[id]; if(!q||b.fed===S.day||!L.take(id))return false; b.fed=S.day; b[q[0]]=Math.min(14,b[q[0]]+q[1]*(1-b[q[0]]/16)); return true; }
  const purse=b=>Math.round((26+Math.min(12,b.won||0)*17+L.rank()*14)*(L.calendar(S.day).cup?3:1));
  return {hatch,score,field,run,FOOD,feed,purse,name};
})();
// ---- the week --------------------------------------------------------------------------------
// Seven days, and three of them have a name.
L.calendar=d=>{ const k=((d-1)%7)+1; return {k,fair:k===3,bones:k===5,cup:k===6,levy:k===7,name:k===3?'Market fair':k===5?'Bone Night':k===6?'Cup Night':k===7?'Levy day':'',text:k===3?'The Swing Board takes no cut, and the streets are full of people selling things.':k===5?'Every grave has filled again. Two handbells after the last bell.':k===6?'Beetle purses are trebled at the Drovers’ Rest.':k===7?'The Great Hall wants its share.':''}; };
// ---- the kettle -------------------------------------------------------------------------------
L.kettle=(()=>{
  const known=()=>Object.keys(L.BREWS).filter(k=>L.BREWS[k].known||S.brews[k]);
  const match=ids=>Object.keys(L.BREWS).find(k=>{ const q=Object.keys(L.BREWS[k].of); return q.length===ids.length&&q.every(i=>ids.includes(i)); });
  const can=k=>Object.entries(L.BREWS[k].of).every(([i,n])=>L.has(i,n));
  function brew(k){ if(!can(k))return false; for(const i in L.BREWS[k].of)L.take(i,L.BREWS[k].of[i]); const n=S.brews.master?2:1; L.give(k,n,{force:true}); S.counts.brews=(S.counts.brews||0)+1; return true; }
  // Two things in, and see. Whatever they were, they are gone.
  function attempt(ids){ if(ids.length!==2||!ids.every(i=>L.has(i)))return 'none'; const k=match(ids); ids.forEach(i=>L.take(i)); if(!k){ L.nerve(-3); return 'mud'; } const fresh=!L.BREWS[k].known&&!S.brews[k]; S.brews[k]=S.day; L.give(k,1,{force:true}); S.counts.brews=(S.counts.brews||0)+1; return fresh?'new:'+k:'old:'+k; }
  function read(){ const left=Object.keys(L.BREWS).filter(k=>!L.BREWS[k].known&&!S.brews[k]); if(!left.length||!L.take('wetpage'))return null; const k=left[L.hash(S.seed,'page',left.length)%left.length]; S.brews[k]=S.day; return k; }
  return {known,match,can,brew,attempt,read};
})();
