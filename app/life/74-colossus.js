// ---- Old Tarry --------------------------------------------------------------------------
// Tarry Court was forty-one people in a building the city had condemned twice.
// The third time, the building left. It is ninety paces tall and made of what the
// city throws away, and every few nights it walks round the outside with a lamp,
// looking for the one tenant who was out.
L.FRESH.colossus={visits:0,seen:0,next:2,last:0,know:{},up:0,ticket:0,flats:{},lost:[],fell:[],prints:[],beaten:0,end:null,endDay:0,spared:0,sold:[0,0]};
Object.assign(L.CATS,{salvage:'Off Old Tarry'});
{ const S_={
    tarrybell:{name:'cracked landing bell',  base:88, wt:9, text:'Rang when somebody was home. It still tries.'},
    tarrydoor:{name:'somebody’s front door',base:52, wt:7, text:'Green, with a brass 9. There are pencil marks up the frame, with ages.'},
    tarryrange:{name:'somebody’s kitchen',   base:118,wt:13,text:'A range, a shelf and three hooks, all still attached to each other.'},
    tarrylamp:{name:'stair lamp, still lit', base:60, wt:3, text:'You have tried blowing on it.'},
    tarrybox: {name:'window box',            base:34, wt:4, text:'Geraniums. Somebody has been watering them.'},
    tarrybolt:{name:'bronze ship’s bolt',    base:71, wt:6, text:'As long as your arm. It held a ship together, and then a landing.'},
    tarrykey: {name:'key to No. 23',         base:4,  wt:.1,text:'Worn thin on one side by a thumb.'}
  }; for(const id in S_)L.ITEMS[id]={...S_[id],id,cat:'salvage'}; }
L.tarry=(()=>{
  const st=()=>{ const q=S.colossus||(S.colossus={}), F=L.FRESH.colossus; for(const k in F)if(q[k]===undefined)q[k]=JSON.parse(JSON.stringify(F[k])); return q; };
  const rank=()=>1+L.rank()*.5;
  // What there is to find out about it, and who from. Three of them open the top door.
  const LORE={
    notice:{name:'The notice',     from:'the Moon Archive',          text:'Tarry Court, off Tallow Row. Forty-one tenants and a porter, in a building put together out of whatever the city had finished with. Condemned twice. Objections to be made at the Great Hall, in person, by one tenant, on behalf of the rest. The third notice is stamped CLEARED, and under it, in another hand: “Not by us.”'},
    supper:{name:'The saucepan',   from:'one of its footprints',     text:'Pressed into the mud, a saucepan with the lid tied down. Inside it is somebody’s supper, warm. There is a label on the string in a careful hand: “No. 23. She will want this when she is in.”'},
    dorrit:{name:'What Dorrit saw',from:'the almoner at the Wayhouse',text:'“I took their bread round. The porter counted them in every night on a board, and he would not bar the door till the board said IN all the way down. The night the clearance men came it said IN forty times. He told them they would have to wait. Then the building stood up. I think it surprised him too.”'},
    board: {name:'The board',      from:'the porter’s lodge, up inside it',text:'Forty-one names on forty-one little brass slides. Forty of them say IN. No. 23, Hesper Lowe, says OUT. Beside it is pinned: “Gone to see them about the notice. Back by supper.”'},
    bench: {name:'The bench',      from:'the Great Hall',            text:'A woman on the bench outside the Office of Objections, with her hat on her knees and a paper ticket. The ticket says 41. The board over the door says NOW SEEING 17. She has been here nineteen years and has not liked to make a fuss.'}
  };
  const NEED=3, known=()=>Object.keys(st().know).filter(k=>LORE[k]).length;
  function learn(id){ const q=st(); if(q.know[id]||!LORE[id])return false; q.know[id]=S.day; L.note('About Old Tarry. '+LORE[id].name+': '+LORE[id].text); if(id==='bench'&&!q.ticket)q.ticket=1; return true; }
  // ---- when it walks. The first evening is only to be looked at.
  const tonight=()=>{ const q=st(); return q.end?q.end==='yours':S.day>=q.next; };
  const calm=()=>st().seen===0;
  // It keeps away on the nights when the streets are full: the fair, the walk to the graves, the Cup.
  const feast=d=>{ const c=L.calendar(d); return c.fair||c.bones||c.cup; };
  function walked(seen){ const q=st(); q.last=S.day; q.visits++; if(seen)q.seen++; q.next=S.day+(!seen?Math.min(3,q.visits):q.seen<2?2:3); while(feast(q.next))q.next++; }
  // The spring of it: how far up you have been, and so where the lift will take you.
  const LEVELS=['lodge','flats','works','belfry'];
  const reached=i=>{ const q=st(); if(i>q.up)q.up=i; return q.up; };
  // ---- what comes off it
  const DROPS=[['tarrybell',3],['tarrydoor',3],['tarryrange',2],['tarrylamp',3],['tarrybox',4],['tarrybolt',3]];
  const drop=r=>L.weighted(DROPS,r,q=>q[1])[0];
  // The yard gives less for the fourth door in a day than for the first.
  const soldToday=()=>st().sold[0]===S.day?st().sold[1]:0;
  const price=id=>Math.max(1,Math.round(L.item(id).base*rank()*.8*Math.pow(.84,soldToday())));
  function sell(id){ if(L.item(id)?.cat!=='salvage'||id==='tarrykey')return 0; const p=price(id); if(!L.take(id))return 0; const q=st(); q.sold=[S.day,soldToday()+1]; S.counts.sold++; S.counts.tarry=(S.counts.tarry||0)+1; return L.earn(p,'salvage'); }
  // ---- the ticket
  const STAMP=41;
  const ask=()=>{ const q=st(); if(q.ticket!==1||!L.pay(STAMP,'stamp'))return false; q.ticket=2; L.give('tarrykey',1,{force:true}); L.note('You bought a stamp for ticket 41. It was '+STAMP+' cinders. It had always been '+STAMP+' cinders. Nobody had told her.'); return true; };
  // ---- how it ends
  const PURSE=()=>Math.round(4200*(1+L.rank()*.35));
  const RENT=()=>Math.round(26*(1+L.rank()*.4));
  const END={
    yours:{name:'You are in',       text:'You slide your own name across. The bell has been waiting nineteen years to do this, and does it once, quite softly. It walks on. It is not looking for anybody now. It is just out.'},
    hill: {name:'She is in',        text:'Hesper Lowe’s slide goes across with a click you feel in your feet. Forty-one. Somewhere below, the porter bars a door. It goes out past the wall, and turns round twice like a dog, and lies down.'},
    bell: {name:'Out of order',     text:'It takes both hands and the good hammer. When the heart comes off its pin the lamp looks round for you, and finds you, and goes out. You have a great deal of money. You will notice, later on, that you keep counting it.'}
  };
  function finish(k){ const q=st(); if(q.end||!END[k]||k==='hill'&&q.ticket<2)return null; q.end=k; q.endDay=S.day; q.next=k==='yours'?S.day:1e9; L.note('Old Tarry. '+END[k].text); S.counts.tarryend=1;
    if(k==='hill'){ L.take('tarrykey',1); L.taint(-25); for(const w in L.WARDS)L.say_.raise(w,8); }
    if(k==='yours'){ L.nerve(40); S.flags.glove=S.day; }
    if(k==='bell'){ L.earn(PURSE(),'bell'); L.taint(28); for(const w in L.WARDS)L.say_.raise(w,-12); }
    return END[k].text; }
  // ---- the morning after
  const nudge=(k,by)=>{ if(S.mk.x[k]!==undefined)S.mk.x[k]=L.clamp(S.mk.x[k]+by,-1.5,1.7); };
  const TALK=['Every cup in Westreach has moved one place to the left.','Nobody was hurt. A dog in Underwall has gone up a tree and is refusing to discuss it.','Three households swear that it stopped at their window, looked in, and went on, and that they felt rather passed over.','Rain Oath Assurance would like it known that being looked at is not a claim.','The forges are buying what it dropped. The chandlers have sold out of oil to people who will be sleeping with the light on.'];
  function morning(){ const q=st(); q.fell=q.fell.filter(f=>S.day-f.day<2); q.prints=q.prints.filter(f=>S.day-f.day<4);
    if(q.last===S.day-1&&!q.end){ L.note('Old Tarry walked last night. '+TALK[L.hash(S.seed,'tarry',S.day)%TALK.length]); nudge('nails',-.16); nudge('hinges',-.13); nudge('lampoil',.2); nudge('amber',.14); nudge('s_RAIN',-.22); nudge('s_FORG',.05); S.flags.tarrytalk=S.day; }
    if(q.end==='yours'){ S.flags.glove=S.day; if(S.debt.amt>0&&S.day>=S.debt.due&&S.debt.paid<L.debt.least()*.999&&(!q.spared||S.day-q.spared>=12)){ S.debt.due=S.day+L.debt.EVERY; q.spared=S.day; L.note('Two men in grey gloves came as far as the corner, saw what you had moved into, and remembered that the reckoning is not until day '+S.debt.due+'.'); } }
    if(q.end==='hill'&&S.day>q.endDay){ const v=RENT(); L.earn(v,'tarry'); L.note('The people on the hill pay you '+L.money(v)+' for the introduction.'); if(S.day%3===0)S.toller=0; }
    if(q.end==='bell'&&S.day%3===0){ S.toller=2; L.note('With no lamp going round the outside, there were two handbells last night.'); }
    if(!q.end&&S.day===q.next)L.note(q.visits?'The rooks have left the north wall. Old Tarry will be round tonight, after the last bell.':'The rooks left the north wall at breakfast. Old people are taking down their good plates. They say it means Old Tarry, tonight, after the last bell.');
  }
  L.mornings.push(morning);
  L.marks.LIST.push(['tarry','That was not thunder','See Old Tarry go by',()=>st().seen>=1,15],['tarryup','Second floor, haberdashery','Get up inside Old Tarry',()=>!!st().know.board,120],['tarrysell','Somebody’s kitchen','Sell five things that fell off a building',()=>(S.counts.tarry||0)>=5,90],['tarrylore','Condemned twice','Find out everything there is to know about Tarry Court',()=>known()>=Object.keys(LORE).length,250],['tarryporter','The board says IN','Get past the porter',()=>!!st().beaten,700],['tarryend','Nobody out','Settle things with Old Tarry, one way or another',()=>!!st().end,900]);
  return {st,LORE,NEED,known,learn,tonight,calm,walked,LEVELS,reached,DROPS,drop,price,sell,soldToday,STAMP,ask,END,finish,PURSE,RENT,morning,rank};
})();
