// ---- the bells ---------------------------------------------------------------------
// The city's own clock turns the watches. A new day is the bell of the Working
// Watch, and that is when everything that was going to happen has happened.
L.days=(()=>{
  function bell(id,asleep=false){
    const at=L.DAY_WATCHES.indexOf(id); if(at<0||!S||S.over)return;
    S.watch=at; S.tick++; L.bodyWatch(asleep);
    if(id==='labour')morning(); for(const f of L.bells)f(id,asleep);
    L.save();
  }
  function morning(){
    S.day++;
    if(S.slagSpent){ const w=W.wardHere?W.wardHere():'Cinder Market'; L.wanted(w,Math.min(40,8+S.slagSpent*.08)); L.note('The cinders you spent yesterday were ash by the bell. People have begun to compare descriptions.'); S.slagSpent=0; } if(S.slag){ S.coin=Math.max(0,S.coin-S.slag); S.slag=0; }
    for(const w in S.heat){ S.heat[w]=Math.max(0,S.heat[w]-(9+(L.property.wardCount(w)>=10?6:0))*(S.flags.badge?2:1)); if(!S.heat[w])delete S.heat[w]; }
    if(Object.keys(S.deeds).some(k=>S.deeds[k].mode==='live'&&S.deeds[k].up?.shrine))L.taint(-3); else L.taint(-.6);
    L.market.night(); L.property.morning(); L.crew.morning(); L.carts.morning(); L.say_.morning(); L.story.morning(); L.jobs.morning(); for(const f of L.mornings)f();
    const cal=L.calendar(S.day); if(cal.bones){ S.graves={}; S.toller=2; } if(S.flags.quiet)S.toller=0; if(cal.name)L.note(cal.name+'. '+cal.text);
    if(S.mate)mate();
    if(S.lodge&&S.lodge.kind==='rent'&&S.lodge.until<S.day)S.lodge=null;
    const took=L.debt.morning();
    S.peak=Math.max(S.peak||-1e9,L.worth());
    if(L.graft('bellear')){ const m=L.market.rumour('ear'+S.day,1); L.note('Your bell ear: '+m.name+' '+(m.up?'up':'down')+' tomorrow.'); }
    if(!S.over&&S.debt.amt>0&&S.debt.due-S.day===1){ const left=L.debt.least()-S.debt.paid; if(left>0)L.note('A reckoning tomorrow. The Assay expects '+L.money(left)+'.'); }
    L.hooks.changed('day',S.day,took);
  }
  function mate(){ const r=L.rng(L.hash(S.seed,'mate',S.day)); S.mateGuards=true; if(L.standing(S.mate)<35){ L.note(S.mate+' has gone back to their own people. They left the key on the table, facing you.'); S.mate=null; S.mateGuards=false; return; }
    if(r()<.45){ const id=L.pick(['bread','cheese','cider','honey','bandage'],r); if(L.give(id,1))L.note(S.mate+' left '+L.item(id).name+' on the table for you.'); } }
  // Sleep: whatever is left of the night goes by without you.
  function sleep(where){
    const own=where&&S.deeds[where], bed=own?.up?.bed, max=L.bloodMax();
    const gain=bed?1:own?.62:.42; L.heal(max*gain*(L.graft('coldskin')?.5:1)); L.nerve((bed?100:own?70:48)+(S.mate&&own?12:0)); S.awake=0;
    let guard=0; do{ const id=L.DAY_WATCHES[(S.watch+1)%4]; bell(id,true); }while(S.watch!==0&&++guard<5);
  }
  function die(why){
    S.deaths++; for(const f of L.deaths)f(why); const bill=L.debt.deathBill(); L.debt.owe(bill); L.market.act('death');
    const lost=[]; for(const id of L.hotHeld()){ if(L.graft('gullet')&&L.item(id).cat!=='organ')continue; lost.push(L.item(id).name); delete S.sat[id]; delete S.age[id]; }
    const drop=Math.round(S.coin*.35); S.coin-=drop; S.blood=Math.max(30,L.bloodMax()*.6); S.nerve=35; S.belly=Math.max(35,S.belly); S.awake=0;
    L.note('You died'+(why?' '+why:'')+'. The Assay brought you back and wrote '+L.money(bill)+' on your page.'+(drop?' Your purse is lighter by '+L.money(drop)+'.':'')); return {bill,drop,lost};
  }
  return {bell,morning,sleep,die};
})();
