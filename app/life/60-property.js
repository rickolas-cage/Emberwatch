// ---- doors, and owning them ------------------------------------------------------
// Any door in the city can be bought: the 1,300 houses, the walk-in homes, the
// shops. A house with people in it comes with them. key: c<slot>, h<n>, s<n>.
L.property=(()=>{
  const MODES={let:'let to a household',live:'your own',front:'run as an honest shop',thumb:'run with a thumb on the scale',fence:'run as a front',empty:'standing empty'};
  const door=k=>W.door(k);
  const LEVY=.05;
  const owned=k=>!!S.deeds[k];
  const base=k=>{ const d=door(k); if(!d)return 0; const w=L.wardOf(d.ward).wealth, size=L.clamp((d.w*d.d)/42,.5,1.9);
    let v=360*Math.pow(w,2.5)*size; if(d.kind==='shop')v=v*2.6+1500*w; if(d.kind==='home')v*=1.35; if(d.trade)v*=1.25; if(d.grand)v=d.grand; return Math.max(70,v); };
  const value=k=>{ const d=door(k); if(!d)return 0; const up=S.deeds[k]?.up||{}; let extra=0; for(const u in up)extra+=(UPGRADES[u]?.price||0)*(up[u]===true?1:up[u])*.5; return Math.round(base(k)*Math.exp(S.mk.ward[d.ward]||0)*(1-.35*(1-(S.deeds[k]?.cond??1)))+extra); };
  const ask=k=>Math.round(value(k)*(people(k)?1.12:1)*(L.graft('tongue')?.95:1)*(1-Math.min(.12,.01*wardCount(door(k).ward))));
  const wardCount=w=>{ let n=0; for(const k in S.deeds)if(door(k)?.ward===w)n++; return n; };
  const name=k=>{ const d=door(k); return d?(d.called||d.name)+' in '+d.ward:'a door'; };
  const people=k=>{ const d=door(k); return d.kind==='shop'?0:Math.max(0,W.householdSize?W.householdSize(k):2); };
  const UPGRADES={
    bed:    {name:'Feather bed',       price:90,  text:'Sleep mends all your blood and all your nerve.'},
    chest:  {name:'Iron-bound chest',  price:70,  text:'Room for 120 stone, where there was room for 40.'},
    lock:   {name:'Four-lever lock',   price:120, text:'You know exactly how much trouble this is. Few others will bother.'},
    pots:   {name:'Clay pots',         price:45,  max:4, text:'Each grows emberleaf in three days.'},
    press:  {name:'Rosin press',       price:260, text:'Three cured leaf make one puck.'},
    still:  {name:'Cider still',       price:180, text:'Two flasks of cider every morning, no questions.'},
    shrine: {name:'Corner shrine',     price:210, text:'Taint wears off you faster here.'},
    slab:   {name:'Marble slab',       price:340, text:'Organs keep on it as if they were still in use.'},
    bell:   {name:'Salt line and bell',price:150, text:'Nothing with a handbell will wait at this door.'}
  };
  const rentOf=k=>{ const D=S.deeds[k], d=door(k); return base(k)*.042*(D.rent||1)*Math.exp((S.mk.ward[d.ward]||0)*.5)*(D.cond??1); };
  function takings(k){ // a shop's day
    const D=S.deeds[k], d=door(k), goods=L.SHOP_GOODS[d.trade_]||['bread'], heat=L.heat(d.ward);
    const dear=goods.reduce((v,id)=>v+(S.mk.x[id]||0),0)/goods.length;                    // a shop does well when its stock is dear
    return base(k)*.046*Math.exp(dear*.55)*(D.mode==='thumb'?1.45:D.mode==='fence'?.8:1)*(1-heat/220)*(D.cond??1);
  }
  function buy(k){ const d=door(k); if(!d||owned(k))return 'gone'; const p=ask(k); if(!L.pay(p,'deed'))return 'poor'; S.deeds[k]={day:S.day,price:p,mode:d.kind==='shop'?'front':people(k)?'let':'empty',rent:1,cond:.9,mood:60,up:{},stash:{},pots:[]};
    if(!S.home&&d.kind!=='shop'&&!people(k)){ S.home=k; S.deeds[k].mode='live'; } L.note('You bought '+name(k)+' for '+L.money(p)+'.'); return 'ok'; }
  // What a buyer gives. The whole street knows what you paid, for about a week.
  const FRESH_=5, offer=k=>{ const D=S.deeds[k], v=Math.round(value(k)*.92); return D&&S.day-(D.day??-99)<FRESH_&&D.price?Math.min(v,Math.round(D.price*.97)):v; };
  function sell(k){ if(!owned(k))return 0; const v=offer(k), D=S.deeds[k]; for(const id in D.stash)S.stash[id]=(S.stash[id]||0)+D.stash[id]; lose(k); L.earn(v,'deed'); L.note('You sold '+name(k)+' for '+L.money(v)+'.'); return v; }
  function lose(k){ delete S.deeds[k]; if(S.home===k)S.home=null; }
  // Turning people out of their house so you can live in it.
  function evict(k){ const D=S.deeds[k], d=door(k); D.mode='live'; D.evicted=true; if(!S.home||S.deeds[S.home]===undefined)S.home=k; L.taint(4); L.wanted(d.ward,6); L.say_.raise(d.ward,-10); for(const n of (W.householdNames?W.householdNames(k):[])){ L.like(n,-60,'evicted'); L.likeKin(n,-12); } L.note('You turned the household out of '+name(k)+'. They were quick about it. They had done it before.'); }
  function setRent(k,v){ const D=S.deeds[k]; D.rent=L.clamp(v,.5,2.5); }
  function upgrade(k,u){ const U=UPGRADES[u], D=S.deeds[k], have=D.up[u]||0; if(U.max?have>=U.max:have)return 'have'; if(!L.pay(U.price,'house'))return 'poor'; D.up[u]=U.max?have+1:true; return 'ok'; }
  const room=k=>(S.deeds[k]?.up?.chest?120:40);
  const held=k=>{ let v=0; const s=S.deeds[k].stash; for(const id in s)v+=L.item(id).wt*s[id]; return v; };
  function put(k,id,n){ const s=S.deeds[k].stash; n=Math.min(n,L.count(id),Math.floor((room(k)-held(k)+1e-6)/Math.max(.01,L.item(id).wt))); if(n<=0)return 0; const age=S.age[id]||0; L.take(id,n); s[id]=(s[id]||0)+n; S.deeds[k].age=S.deeds[k].age||{}; S.deeds[k].age[id]=age; return n; }
  function get(k,id,n){ const s=S.deeds[k].stash; n=Math.min(n,s[id]||0,L.room(id)); if(n<=0)return 0; s[id]-=n; if(!s[id])delete s[id]; L.give(id,n,{age:S.deeds[k].age?.[id]||0}); return n; }
  // Every morning, every door you own.
  function morning(){
    let rents=0,shops=0,count=0; const r=L.rng(L.hash(S.seed,'rent',S.day));
    for(const k of Object.keys(S.deeds)){ const D=S.deeds[k], d=door(k); if(!d)continue; count++;
      D.cond=L.clamp((D.cond??1)-.004-(D.mode==='let'?.004:0),.35,1);
      for(const id in D.age||{})if(!(D.up.slab&&L.item(id).cat==='organ'))D.age[id]+=1;
      if(D.mode==='let'){ const fair=1.05+(S.mk.ward[d.ward]||0)*.4, strain=(D.rent||1)-fair; D.mood=L.clamp((D.mood??60)-strain*26+(strain<=0?2:0)-(D.cond<.6?4:0),0,100);
        if(D.mood<12&&r()<.4){ D.mode='empty'; D.vacant=S.day; L.note('The household at '+name(k)+' left in the night. They took the door knob.'); continue; }
        if(D.mood<35&&r()<.35){ L.note('No rent from '+name(k)+'. They say Friday. There is no Friday here.'); continue; }
        rents+=rentOf(k); }
      else if(D.mode==='empty'&&d.kind!=='shop'){ if(D.vacant!==undefined&&S.day-D.vacant>=2||D.vacant===undefined){ if(r()<.55){ D.mode='let'; D.mood=66; D.evicted=true; L.note('New people have taken '+name(k)+'.'); } } }
      else if(d.kind==='shop'){ let t=takings(k); if(r()<.05){ t*=.2; L.note(L.cap(name(k))+' had a bad day.'); }
        if(D.mode==='thumb'&&r()<.12){ L.wanted(d.ward,14); L.note('Somebody at '+name(k)+' has brought their own scale.'); }
        if(D.mode==='fence'){ const got=fenceStash(k); if(got)L.note(L.cap(name(k))+' moved some of what was in the back: '+L.money(got)+'.'); if(r()<.07){ L.wanted(d.ward,18); L.note('Northwatch looked round '+name(k)+' twice.'); } }
        shops+=t; }
      if(D.up.cabinet){ const kinds=Object.keys(D.stash).filter(id=>['relic','fish'].includes(L.item(id).cat)).length; if(kinds){ const v=Math.round(kinds*(3+L.rank()*1.4)); L.earn(v,'cabinet'); L.note('People came to look in your cabinet: '+L.money(v)+'.'); } }
      if(D.up.still){ D.stash.cider=(D.stash.cider||0)+2; }
      // somebody else knows about locks too
      if((D.mode==='live'||D.mode==='empty')&&Object.keys(D.stash).length&&!S.mateGuards&&r()<(D.up.lock?.006:.035)*(1.6-Math.min(1,L.wardOf(d.ward).watch))){ const ids=Object.keys(D.stash), id=L.pick(ids,r), n=Math.max(1,Math.ceil(D.stash[id]*.6)); D.stash[id]-=n; if(D.stash[id]<=0)delete D.stash[id]; L.note('Someone has been in '+name(k)+'. They took '+(n>1?n+' × ':'')+L.item(id).name+' and washed a cup.'); }
    }
    // Every seventh morning the Great Hall wants its share of what you own. What
    // you cannot pay the Assay pays for you, which is how it gets its customers.
    if(S.day%7===0){ let v=0; for(const k of Object.keys(S.deeds))v+=value(k); const levy=Math.round(v*LEVY*(L.crew.has('clerk')?.67:1)); if(levy>=5){ const had=Math.min(S.coin,levy); L.pay(had,'levy'); const short=levy-had; if(short>0){ L.debt.owe(short); L.note('The Great Hall’s levy on your doors was '+L.money(levy)+'. You were '+L.coin(short)+' short. The Cold Assay has kindly covered it.'); } else L.note('The Great Hall took its levy on your doors: '+L.money(levy)+'.'); } }
    const total=Math.round((rents+shops)*(L.crew.has('muscle')?1.1:1)); if(total>0){ L.earn(total,'property'); L.note((rents?'Rents '+L.money(rents):'')+(rents&&shops?', ':'')+(shops?(rents?'takings ':'Takings ')+L.money(shops):'')+'.'); }
    return {rents,shops,count};
  }
  function fenceStash(k){ const D=S.deeds[k]; let made=0,n=0; for(const id of Object.keys(D.stash)){ if(!L.isHot(id)&&L.item(id).cat!=='relic')continue; while(D.stash[id]>0&&n<6){ const p=Math.round(L.market.value(id)*.72); D.stash[id]--; n++; made+=p; } if(!D.stash[id])delete D.stash[id]; } if(made)L.earn(made,'front'); return made; }
  function repair(k){ const D=S.deeds[k], cost=Math.ceil(base(k)*.18*(1-D.cond)); if(D.cond>.98)return 'fine'; if(!L.pay(cost,'house'))return 'poor'; D.cond=1; D.mood=L.clamp((D.mood||60)+12,0,100); return 'ok'; }
  const repairCost=k=>Math.ceil(base(k)*.18*(1-(S.deeds[k].cond??1)));
  // ---- pots
  function plant(k){ const D=S.deeds[k]; if((D.pots||[]).length>=(D.up.pots||0))return 'full'; if(!L.take('seed'))return 'noseed'; D.pots.push({day:S.day}); return 'ok'; }
  const ripe=k=>(S.deeds[k].pots||[]).filter(p=>S.day-p.day>=3).length;
  function harvest(k){ const D=S.deeds[k]; let n=0; const keep=[]; for(const p of D.pots){ if(S.day-p.day>=3)n+=5+Math.floor(L.unit(S.seed,k,p.day,n)*4); else keep.push(p); } D.pots=keep; if(n){ D.drying=D.drying||[]; D.drying.push({day:S.day,n}); S.counts.leaf+=n; } return n; }
  function dried(k){ const D=S.deeds[k]; if(!D)return 0; let n=0; D.drying=(D.drying||[]).filter(q=>{ if(S.day>q.day){ n+=q.n; return false; } return true; }); if(n)D.stash.emberleaf=(D.stash.emberleaf||0)+n; return n; }
  function press(k){ const D=S.deeds[k], n=Math.floor((D.stash.emberleaf||0)/3); if(!D.up.press||!n)return 0; D.stash.emberleaf-=n*3; if(!D.stash.emberleaf)delete D.stash.emberleaf; D.stash.rosin=(D.stash.rosin||0)+n; return n; }
  return {LEVY,MODES,UPGRADES,owned,base,value,ask,offer,name,people,rentOf,takings,buy,sell,lose,evict,setRent,upgrade,room,held,put,get,morning,repair,repairCost,plant,ripe,harvest,dried,press,wardCount};
})();
