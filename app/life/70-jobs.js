// ---- work: the boards, and what is written on them -------------------------------
// Each tavern and guild keeps a board, wiped and chalked again every morning.
// A job is plain data; what counts as doing it is told to L.jobs.did() by the
// part of the game it happens in.
L.jobs=(()=>{
  const BOARDS={
    keg:   {hall:'The Cinder and Keg',   who:'Barkeep Varn',          kinds:['parcel','goods','steal','debt','fish','tail','leaf']},
    south: {hall:'The Southgate Rest',   who:'the ostler',            kinds:['parcel','goods','letter','smuggle','fish','debt']},
    finch: {hall:'The Gilded Finch',     who:'a lady with a fan',     kinds:['steal','plant','tail','relic','spoil','leaf']},
    way:   {hall:'The Wayhouse',         who:'the almoner',           kinds:['parcel','flowers','letter','goods','fish','watch']},
    drove: {hall:'The Drovers\' Rest',   who:'a drover, asleep',      kinds:['smuggle','goods','parcel','debt','letter']},
    watch: {hall:'The Northwatch Guild', who:'the desk sergeant',     kinds:['watch','tail','debt','parcel']},
    assay: {hall:'The Cold Assay',       who:'the clerk of the Assay',kinds:['organ','grave','name','watch']},
    script:{hall:'The Eastwall Scriptorium',who:'the under-librarian',kinds:['relic','steal','letter','grave']},
    ferr:  {hall:'Ferrier\'s Yard',      who:'the yard master',       kinds:['smuggle','goods','spoil','parcel']}
  };
  const near=(list,x,z,lo,hi,r)=>{ const ok=list.filter(d=>{ const q=Math.hypot(d.x-x,d.z-z); return q>=lo&&q<=hi; }); return ok.length?L.pick(ok,r):L.pick(list,r); };
  function make(board,i,day=S.day){
    const B=BOARDS[board], r=L.rng(L.hash(S.seed,'job',board,day,i)), at=W.hall(B.hall)||{x:0,z:0,ward:'Old Vaneth'};
    const rank=L.rank(), lift=.84+rank*.22+Math.min(S.kept,40)*.006, kind=L.pick(B.kinds,r);
    const J={id:board+day+'-'+i,board,kind,day,due:0,pay:0,rep:4,ward:null};
    const houses=W.houses(), folk=W.folk().filter(f=>!S.hollow[f.name]), shops=W.shops();
    const far=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
    const to=(d,extra={})=>{ J.door=d.key; J.x=d.x; J.z=d.z; J.ward=d.ward; J.place=d.kind==='shop'?d.name:d.called||d.name; Object.assign(J,extra); };
    if(kind==='parcel'){ const d=near(houses,at.x,at.z,120,620,r), odd=r()<.4; to(d,{wt:1+Math.floor(r()*4),odd,inside:odd?L.pick(['moonmilk','belldust','o_heart','goldwatch','banned','necklace'],r):L.pick(['shawl','spoons','cheese','psalter'],r)});
      J.pay=9+far(d,at)*.045+(odd?14:0); J.due=1; J.title='Carry a parcel to '+J.place; J.text=odd?'It is warm, and it should not be. Do not open it.':'A parcel, tied twice. Do not open it.'; }
    else if(kind==='letter'){ const d=L.pick(W.wilds(),r); J.x=d.x; J.z=d.z; J.ward='beyond the wall'; J.place=d.name; J.pay=20+Math.hypot(d.x-at.x,d.z-at.z)*.05; J.due=2; J.title='Take a letter out to '+d.name; J.text='Leave it where it will be found. The road is dark most of the way.'; }
    else if(kind==='goods'){ const id=L.pick(Object.keys(L.GOODS).filter(g=>!['contraband','leaf'].includes(L.GOODS[g].cat)&&L.GOODS[g].base<30+rank*40),r), n=Math.max(1,Math.round((30+rank*55)/L.GOODS[id].base*(.6+r()*.8))), s=near(shops,at.x,at.z,40,520,r);
      to(s,{item:id,n:Math.min(n,Math.floor(20/L.GOODS[id].wt))}); J.pay=L.GOODS[id].base*J.n*(1.35+r()*.3)+6; J.due=2; J.title='Bring '+J.n+' × '+L.GOODS[id].name+' to '+J.place; J.text='They are short, and they are asking quietly.'; }
    else if(kind==='steal'){ const rich=houses.filter(d=>L.wardOf(d.ward).wealth>.8+rank*.08), d=near(rich.length?rich:houses,at.x,at.z,30,560,r), id=L.pick(Object.keys(L.LOOT).filter(q=>L.LOOT[q].tier<=1+Math.min(2,rank)&&!L.LOOT[q].coin),r);
      to(d,{item:id}); J.pay=22+L.LOOT[id].base*.9+L.wardOf(d.ward).wealth*16; J.due=2; J.rep=5; J.title='Fetch a '+L.LOOT[id].name.replace(/^set of /,'set of ')+' out of '+J.place; J.text='It belongs to the person asking. That is what they said. The household keeps it put away.'; }
    else if(kind==='plant'){ const d=near(houses,at.x,at.z,60,520,r); to(d); J.pay=34+L.wardOf(d.ward).wealth*22; J.due=2; J.title='Leave something in '+J.place; J.text='A small thing, wrapped. Put it in a drawer, and do not be there when it is found.'; J.wt=.5; }
    else if(kind==='debt'){ const f=L.pick(folk,r); J.who=f.name; J.ward=f.ward; J.x=f.x; J.z=f.z; J.amt=Math.round(14+r()*40+rank*22); J.pay=J.amt*.45+8; J.due=2; J.title='Collect '+J.amt+' cinders from '+f.name; J.text='They know what it is about. They have been practising what to say.'; }
    else if(kind==='tail'){ const f=L.pick(folk.filter(q=>!q.indoors),r)||L.pick(folk,r); J.who=f.name; J.ward=f.ward; J.x=f.x; J.z=f.z; J.need=40; J.got=0; J.pay=26+rank*10; J.due=1; J.title='Follow '+f.name+' and do not be noticed'; J.text='Keep them in sight for a while, not too near. Someone is curious where they go.'; }
    else if(kind==='fish'){ const ids=Object.keys(L.FISH).filter(q=>!L.FISH[q].junk&&!L.FISH[q].one&&L.FISH[q].base<20+rank*30), id=L.pick(ids,r), n=1+Math.floor(r()*3); J.item=id; J.n=n; J.home=board; J.pay=L.FISH[id].base*n*2.1+8; J.due=2; J.title='Bring back '+n+' × '+L.FISH[id].name; J.text='Fresh. The kitchen will know. '+L.cap(L.WATERS[L.FISH[id].water[0]])+' has them.'; }
    else if(kind==='organ'){ const ids=Object.keys(L.ORGANS).filter(q=>L.ORGANS[q].base<50+rank*50), id=L.pick(ids,r); J.item='o_'+id; J.n=1; J.home=board; J.pay=L.ORGANS[id].base*1.75+18; J.due=3; J.title='The Assay is short of a '+L.ORGANS[id].name.replace('pair of ','pair of '); J.text='Provenance is not a word on this form.'; J.rep=4; }
    else if(kind==='relic'){ const ids=Object.keys(L.RELICS).filter(q=>L.RELICS[q].base<110+rank*70), id=L.pick(ids,r); J.item=id; J.n=1; J.home=board; J.pay=L.RELICS[id].base*1.6+20; J.due=3; J.title='Wanted: a '+L.RELICS[id].name; J.text='For study. The Scriptorium would rather not know which grave.'; }
    else if(kind==='grave'){ const g=L.pick(W.graves(),r); J.grave=g.i; J.x=g.x; J.z=g.z; J.ward='the Old Graveyard'; J.pay=55+rank*20; J.due=3; J.rep=5; J.title='Open the '+g.name+' grave'; J.text='Bring nothing back but the ring they were buried in. Someone regrets a kindness.'; }
    else if(kind==='smuggle'){ const d=near(houses.filter(q=>L.wardOf(q.ward).wealth>.7),at.x,at.z,150,680,r); to(d,{item:L.pick(['moonmilk','belldust','banned'],r),n:1+Math.floor(r()*2)}); J.wt=L.GOODS[J.item].wt*J.n; J.pay=48+far(d,at)*.07+rank*24; J.due=1; J.rep=6; J.title='Walk '+J.n+' × '+L.GOODS[J.item].name+' to '+J.place; J.text='If a watchman stops you, you never spoke to me, and it is still my property.'; }
    else if(kind==='flowers'){ const g=L.pick(W.graves(),r); J.grave=g.i; J.x=g.x; J.z=g.z; J.ward='the Old Graveyard'; J.pay=13; J.due=2; J.rep=9; J.title='Lay foxglove on the '+g.name+' stone'; J.text='They used to go themselves. It does not pay much. It is the kind of thing people remember.'; }
    else if(kind==='watch'){ const d=near(houses,at.x,at.z,80,520,r); to(d,{need:45,got:0}); J.pay=38+rank*12; J.due=2; J.title='Stand by '+J.place+' in the Still Hours'; J.text='Stay close to the door for a while after the bell. Remember who comes. If it is the one with the handbell, do not remember it for long.'; }
    else if(kind==='spoil'){ const s=near(shops,at.x,at.z,40,560,r); to(s); J.good=L.pick(L.SHOP_GOODS[s.trade_]||['bread'],r); J.pay=44+L.wardOf(s.ward).wealth*22+rank*18; J.due=2; J.title='Spoil the stock at '+J.place; J.text='A competitor is grieving in advance. '+L.cap(L.GOODS[J.good].name)+' will be dear in the morning, if that is any use to you.'; }
    else if(kind==='leaf'){ J.item=r()<.25+rank*.05?'rosin':'emberleaf'; J.n=J.item==='rosin'?1+Math.floor(r()*2):3+Math.floor(r()*5); J.home=board; J.pay=L.GOODS[J.item].base*J.n*1.45; J.due=3; J.title='Bring '+J.n+' × '+L.GOODS[J.item].name+' for the back room'; J.text='The house supply went up the chimney, along with the house supplier.'; }
    else if(kind==='name'){ const f=L.pick(folk,r); J.who=f.name; J.ward=f.ward; J.x=f.x; J.z=f.z; J.pay=190+rank*70; J.due=3; J.rep=6; J.title='Take the name of '+f.name; J.text='They will not be hurt. They will not be anything. Use the jar in the Still Hours, when they are asleep, or with nobody by.'; J.grim=true; }
    J.pay=Math.round(J.pay*lift); J.due+=day; return J;
  }
  function board(id){ const b=S.board[id]; if(!b||b.day!==S.day){ const n=4, list=[]; for(let i=0;i<n;i++){ try{ const j=make(id,i); if(j&&!list.some(q=>q.title===j.title))list.push(j); }catch(e){ if(L.strict)throw e; } } S.board[id]={day:S.day,list}; } return S.board[id].list; }
  const LIMIT=()=>3+Math.min(3,Math.floor(L.rank()/2))+(L.marks.perk(5)?1:0);
  function take(J){ if(S.jobs.length>=LIMIT())return 'full'; if(J.wt&&L.load_()+J.wt>L.capacity())return 'heavy'; if(J.kind==='name'&&!L.has('belljar'))L.give('belljar',1,{force:true});
    const b=S.board[J.board]; if(b)b.list=b.list.filter(q=>q.id!==J.id); S.jobs.push(J); L.hooks.changed('job',J); return 'ok'; }
  const boardOf=id=>BOARDS[id];
  function finish(J,extra=''){ if(L.say_.of(J.ward)>=60)J.pay=Math.round(J.pay*1.15); if(L.marks.perk(28))J.pay=Math.round(J.pay*1.1); L.say_.raise(J.ward,3); if(J.kind==='flowers')S.counts.flowers=(S.counts.flowers||0)+1; S.jobs=S.jobs.filter(q=>q.id!==J.id); S.kept++; S.counts.jobs++; L.earn(J.pay,'work'); const B=BOARDS[J.board]; S.done[J.board]=(S.done[J.board]||0)+1; if(B.who&&J.rep)L.like(B.who,J.rep*.6,'work'); if(J.board==='way')L.taint(-1.5); L.hooks.sound('coin'); L.say(J.title+': done. '+L.money(J.pay)+'.'+extra,5200); L.note('Paid '+L.money(J.pay)+': '+J.title.charAt(0).toLowerCase()+J.title.slice(1)+'.'); L.hooks.changed('job',J); }
  function drop(J,why){ S.jobs=S.jobs.filter(q=>q.id!==J.id); S.broken++; L.like(BOARDS[J.board].who,-6,'broken'); L.note((why==='late'?'Too late: ':'Given up: ')+J.title.charAt(0).toLowerCase()+J.title.slice(1)+'.'); L.hooks.changed('job',J); }
  // The world says what happened; the jobs listen.
  function did(what,d={}){
    for(const J of S.jobs.slice()){
      if(what==='door'&&J.door===d.key&&['parcel','smuggle'].includes(J.kind)){ if(J.opened){ L.say('They look at the string, and at you, and take it without a word. There is no money.',5200); drop(J); continue; } if(J.kind==='smuggle')L.market.act('smuggle'); finish(J); }
      else if(what==='place'&&J.kind==='letter'&&Math.hypot(J.x-d.x,J.z-d.z)<14)finish(J);
      else if(what==='goods'&&J.kind==='goods'&&J.door===d.key&&L.has(J.item,J.n)){ L.take(J.item,J.n); finish(J); }
      else if(what==='board'&&J.home===d.board&&J.item&&L.has(J.item,J.n||1)){ if(L.market.fresh(J.item)<.6&&['fish','organ'].includes(L.item(J.item).cat)){ L.say('“Fresh, I said.” They hold it at arm’s length and give it back.',4200); continue; } L.take(J.item,J.n||1); finish(J); }
      else if(what==='board'&&J.kind==='steal'&&J.board===d.board&&J.have&&L.has(J.item)){ L.take(J.item); finish(J); }
      else if(what==='board'&&J.kind==='grave'&&J.board===d.board&&J.have)finish(J);
      else if(what==='board'&&J.kind==='name'&&J.board===d.board&&J.have)finish(J,' The clerk holds the jar up to the light and writes something down.');
      else if(what==='board'&&J.kind==='debt'&&J.board===d.board&&J.have){ if(L.pay(J.amt,'debt'))finish(J); else L.say('You have spent it. They can tell.',4200); }
      else if(what==='plant'&&J.kind==='plant'&&J.door===d.key)finish(J,' Nobody will thank you.');
      else if(what==='spoil'&&J.kind==='spoil'&&J.door===d.key){ S.mk.x[J.good]=L.clamp((S.mk.x[J.good]||0)+.4,-1.5,1.7); finish(J); }
      else if(what==='flowers'&&J.kind==='flowers'&&J.grave===d.grave){ L.taint(-3); L.nerve(12); finish(J); }
      else if(what==='tick'&&['tail','watch'].includes(J.kind)&&d.id===J.id){ J.got+=d.dt; if(J.got>=J.need)finish(J); }
    }
  }
  const wants=(what,d)=>S.jobs.filter(J=>what==='door'?J.door===d.key&&['parcel','smuggle'].includes(J.kind):what==='goods'?J.kind==='goods'&&J.door===d.key:what==='plant'?J.kind==='plant'&&J.door===d.key:what==='spoil'?J.kind==='spoil'&&J.door===d.key:what==='steal'?J.kind==='steal'&&J.door===d.key&&!J.have:what==='grave'?J.kind==='grave'&&J.grave===d.grave&&!J.have:what==='flowers'?J.kind==='flowers'&&J.grave===d.grave:what==='debt'?J.kind==='debt'&&J.who===d.who&&!J.have:what==='name'?J.kind==='name'&&J.who===d.who&&!J.have:false);
  // What a job has you doing next, in one line, for the ledger.
  function next(J){ const B=BOARDS[J.board];
    if(J.have)return 'Back to '+B.hall+'.';
    switch(J.kind){ case'parcel':case'smuggle':case'plant':return 'To '+J.place+', '+J.ward+'.'; case'steal':return 'It is in '+J.place+', '+J.ward+'.'; case'letter':return 'Out to '+J.place+'.'; case'goods':return L.count(J.item)+' of '+J.n+' in hand. To '+J.place+', '+J.ward+'.';
      case'fish':case'organ':case'relic':case'leaf':return L.count(J.item)+' of '+(J.n||1)+' in hand. Then back to '+B.hall+'.'; case'debt':case'name':return J.who+' lives in '+J.ward+'.'; case'tail':return Math.round(J.got)+' of '+J.need+' breaths. '+J.who+' keeps to '+J.ward+'.'; case'watch':return Math.round(J.got)+' of '+J.need+' breaths by '+J.place+', '+J.ward+', in the Still Hours.'; case'grave':case'flowers':return 'The Old Graveyard, out by the south-west.'; case'spoil':return 'By night, at '+J.place+', '+J.ward+'.'; } return ''; }
  function morning(){ for(const J of S.jobs.slice())if(S.day>J.due)drop(J,'late'); }
  const carried=()=>S.jobs.reduce((v,J)=>v+(J.wt||0),0);
  return {BOARDS,board,make,take,finish,drop,did,wants,next,morning,LIMIT,boardOf,carried};
})();
// What a job has given you to hold takes room like anything else.
{ const bare=L.load_; L.load_=()=>bare()+L.jobs.carried(); }
