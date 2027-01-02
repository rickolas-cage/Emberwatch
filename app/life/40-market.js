// ---- the Cinder Market ------------------------------------------------------------
// Every good has a price that drifts round what it is worth. x is how far off it
// is, as a logarithm, so 0 is worth, .7 is double and -.7 is half. The night's
// move is rolled a day ahead (next), which is what a rumour is a rumour of; and
// your own buying and selling moves it there and then, and wears off.
L.market=(()=>{
  const TABLE=()=>[...Object.keys(L.GOODS),'c_fish','c_relic','c_organ','c_loot'];
  const volOf=id=>id==='c_fish'?.16:id==='c_relic'?.17:id==='c_organ'?.18:id==='c_loot'?.09:L.GOODS[id].vol;
  const key=id=>{ const it=L.item(id); return L.GOODS[id]?id:'c_'+it.cat; };
  // The city's days. goods: categories or ids and how they jump; scrip: likewise.
  const EVENTS=[
    {id:'caravan', w:5, text:'A caravan of forty carts came in by the south gate. Cloth and hides are stacked in the road.', goods:{cloth:-.32,leather:-.28}, scrip:{FERR:.08}},
    {id:'nocarts', w:5, text:'Nothing came up the south road last night. Nobody has said why.', goods:{cloth:.34,leather:.26,food:.22}, scrip:{FERR:-.14}},
    {id:'blight',  w:4, text:'Black smut in the New North granaries. Rye is being sold by the handful.', goods:{rye:.62,bread:.5}, scrip:{KEG:-.1}},
    {id:'glut',    w:4, text:'The granaries are full to the beams and the bakers are giving it away.', goods:{rye:-.45,bread:-.35,cheese:-.15}},
    {id:'cough',   w:4, text:'A cough is going round Underwall. The apothecaries have raised their shutters early.', goods:{violet:.42,amber:.36,mercury:.5,honey:.3}, scrip:{ASSY:.12,RAIN:-.2}},
    {id:'vigil',   w:4, text:'The cathedral has called a nine-night vigil. Every house wants tapers.', goods:{beeswax:.6,tallow:.35}, scrip:{BELL:.05,LAMP:.08}},
    {id:'dark',    w:3, text:'Eleven lamps were found broken on the west side. The Lamplighters are buying oil at any price.', goods:{lampoil:.7}, scrip:{LAMP:-.18}},
    {id:'muster',  w:4, text:'The citadel is mustering. Any smith with a hammer is at it.', goods:{plate:.55,nails:.25,harness:.3}, scrip:{FORG:.2,NWCH:.12}},
    {id:'peace',   w:3, text:'The muster is stood down. There are breastplates in the gutter.', goods:{plate:-.5,harness:-.25}, scrip:{FORG:-.16}},
    {id:'wedding', w:3, text:'Two old families are marrying, and both mean to be seen doing it.', goods:{silk:.5,dyecloth:.34,cider:.25,honey:.2,c_loot:.12}},
    {id:'moths',   w:3, text:'Moths in the drapers’ lofts, in winter, in thousands.', goods:{wool:-.3,silk:.4,dyecloth:.3}},
    {id:'synod',   w:3, text:'Scholars are in for the synod and are paying for anything with a spine.', goods:{book:.42,banned:.4}, scrip:{SCRP:.16}},
    {id:'burning', w:3, text:'Books were burned on the Great Hall steps. Everyone wants to know which.', goods:{banned:.75,psalter:-.2}, scrip:{SCRP:-.2}},
    {id:'surgeons',w:3, text:'The Assay is teaching a class. It is short of material.', goods:{c_organ:.5}, scrip:{ASSY:.08}},
    {id:'inquest', w:3, text:'A coroner is asking about empty graves. The Assay has gone very polite.', goods:{c_organ:-.4,c_relic:-.25}, scrip:{ASSY:-.12,SEXT:-.3}, heat:8},
    {id:'relics',  w:3, text:'A lady from beyond the hills is buying anything a saint has touched.', goods:{c_relic:.5}, scrip:{SEXT:.3}},
    {id:'spawning',w:4, text:'The brook is thick with fish. You could walk over on them, and children are.', goods:{c_fish:-.4,saltfish:-.3}, scrip:{FOXG:.25}},
    {id:'still',   w:3, text:'Nets came up empty at Foxglove, three mornings running.', goods:{c_fish:.55,saltfish:.4}, scrip:{FOXG:-.3}},
    {id:'raids',   w:3, text:'Northwatch turned over a dozen cellars. What is not in a cell is twice the price.', goods:{contraband:.4,leaf:.2}, scrip:{NWCH:.1}, heat:6},
    {id:'amnesty', w:2, text:'The Great Hall has a birthday. Small matters are forgiven.', heat:-35, goods:{cider:.2}},
    {id:'floods',  w:2, text:'It rained upward for a quarter of an hour by the east wall. Assurance men are measuring things.', goods:{book:-.15}, scrip:{RAIN:-.45}},
    {id:'clear',   w:3, text:'Nine nights without a claim. The Assurance has bought new chairs.', scrip:{RAIN:.5}},
    {id:'tavern',  w:3, text:'The Keg has bought the lease on two more cellars and wants everyone to know it.', scrip:{KEG:.24}, goods:{cider:.18}},
    {id:'strike',  w:3, text:'The forges are out. The hammers are stacked in the road and somebody is guarding them.', goods:{iron:.45}, scrip:{FORG:-.22}},
    {id:'smoke',   w:3, text:'The taverns have run out of leaf and tempers are short.', goods:{leaf:.45}, scrip:{KEG:-.05}},
    {id:'doubling',w:2, text:'Lamplighters on the east rounds heard two handbells last night, answering each other.', scrip:{LAMP:-.1,RAIN:-.15}, toller:2, goods:{lampoil:.3}},
    {id:'quietnight',w:2,text:'Nobody heard the handbell last night. People slept badly.', toller:0, scrip:{RAIN:.2}},
    {id:'landgrab',w:3, text:'The Great Hall has let it be known it will widen a road. It has not said which.', house:.16},
    {id:'tenants', w:3, text:'Rents were burned in effigy in Westreach. The effigy was very like several people.', house:-.14}
  ];
  const evt=id=>EVENTS.find(e=>e.id===id);
  const jump=(map,id)=>{ if(!map)return 0; const it=L.GOODS[id]; return (map[id]||0)+(it?(map[it.cat]||0):0); };
  function rollNext(){
    const r=L.rng(L.hash(S.seed,'night',S.day)), next={g:{},s:{},e:[]};
    const n=r()<.18?0:r()<.8?1:2, recent=new Set(S.mk.events.slice(-5).map(e=>e.id));
    for(let i=0;i<n;i++){ const e=L.weighted(EVENTS,r,e=>recent.has(e.id)||next.e.includes(e.id)?0:e.w); next.e.push(e.id); }
    for(const id of TABLE())next.g[id]=L.gauss(r)*volOf(id)+next.e.reduce((v,e)=>v+jump(evt(e).goods,id),0);
    for(const id in L.SCRIP)next.s[id]=L.gauss(r)*L.SCRIP[id].vol+next.e.reduce((v,e)=>v+((evt(e).scrip||{})[id]||0),0);
    S.mk.next=next;
  }
  function begin(){
    const r=L.rng(L.hash(S.seed,'open'));
    for(const id of TABLE())S.mk.x[id]=L.gauss(r)*volOf(id)*1.3;
    for(const id in L.SCRIP)S.mk.x['s_'+id]=L.gauss(r)*.18;
    for(const w in L.WARDS)S.mk.ward[w]=L.gauss(r)*.08;
    // the fortnight before you got here
    for(let i=0;i<11;i++){ record(); for(const id of TABLE())S.mk.x[id]=S.mk.x[id]*.8+L.gauss(r)*volOf(id); for(const id in L.SCRIP)S.mk.x['s_'+id]=L.clamp(S.mk.x['s_'+id]*.93+L.gauss(r)*L.SCRIP[id].vol,-1,1); }
    rollNext(); record();
  }
  function record(){ for(const id in S.mk.x){ const h=S.mk.hist[id]||(S.mk.hist[id]=[]); h.push(Math.round(S.mk.x[id]*1000)/1000); if(h.length>16)h.shift(); } }
  // The bell of the Working Watch: the night's news lands on the boards.
  function night(){
    const next=S.mk.next; const news=[];
    for(const id of TABLE()){ const mean=(S.mk.x[id]||0)*.80; S.mk.x[id]=L.clamp(mean+(next.g?.[id]||0),-1.5,1.7); }
    for(const id in L.SCRIP){ const s=L.SCRIP[id], k='s_'+id; let v=(S.mk.x[k]||0)*.93+(next.s?.[id]||0);
      for(const cat in s.tie)v+=s.tie[cat]*catMove(cat,next)*.35;
      if(v<-1.55){ S.mk.busts++; if(S.scrip[id])L.note(s.name+' has failed. Your '+S.scrip[id]+' '+L.plural(S.scrip[id],'share')+' would make a poor fire.'); else news.push(s.name+' failed in the night and opened again under the same sign.'); delete S.scrip[id]; delete S.cost[id]; v=-.35; }
      S.mk.x[k]=L.clamp(v,-1.6,1.9); }
    for(const id of next.e||[]){ const e=evt(id); news.push(e.text); if(e.heat)for(const w in S.heat)S.heat[w]=L.clamp(S.heat[w]+e.heat,0,100); if(e.heat<0)S.bounty=Math.round(S.bounty*.4);
      if(e.house){ const w=Object.keys(L.WARDS)[L.hash(S.seed,S.day,'house')%Object.keys(L.WARDS).length]; S.mk.ward[w]=(S.mk.ward[w]||0)+e.house*2; if(id==='landgrab')news.push('The money says '+w+'.'); else for(const v in S.mk.ward)S.mk.ward[v]+=e.house*.4; }
      S.mk.events.push({id,day:S.day}); }
    if(S.mk.events.length>14)S.mk.events.splice(0,S.mk.events.length-14);
    S.toller=(next.e||[]).map(evt).reduce((v,e)=>e.toller!==undefined?e.toller:v,1);
    const r=L.rng(L.hash(S.seed,'wards',S.day)); for(const w in S.mk.ward)S.mk.ward[w]=L.clamp(S.mk.ward[w]*.97+L.gauss(r)*.022-(L.heat(w)>60?.012:0),-.6,.9);
    // dividends, in the day's own money
    let div=0; for(const id in S.scrip)div+=S.scrip[id]*scrip(id)*L.SCRIP[id].div; if(div>=1){ L.earn(div,'dividends'); L.note('Dividends: '+L.money(div)+'.'); }
    // what goes off
    for(const id in S.age){ S.age[id]+=1; }
    news.forEach(t=>L.note(t));
    S.rumours=S.rumours.filter(m=>m.day>=S.day); rollNext(); record();
    return news;
  }
  function catMove(cat,next){ if(['organ','relic','fish','loot'].includes(cat))return next.g?.['c_'+cat]||0; const ids=Object.keys(L.GOODS).filter(id=>L.GOODS[id].cat===cat); return ids.reduce((v,id)=>v+(next.g?.[id]||0),0)/Math.max(1,ids.length); }
  const x=id=>S.mk.x[key(id)]||0;
  // The Assay and the fishwives do not pay for yesterday.
  const fresh=id=>{ const it=L.item(id), a=S.age[id]||0; return it.cat==='fish'?Math.max(.12,1-.3*a):it.cat==='organ'?Math.max(.15,1-.22*a):1; };
  const value=id=>{ const it=L.item(id); if(!it)return 0; if(it.cat==='mask'||it.cat==='brew')return it.base*.7; if(it.cat==='tool')return (it.price||0)*.5; const own=L.GOODS[id]?0:(L.unit(S.seed,S.day,id)-.5)*.16; return it.base*Math.exp(x(id)+own); };
  const scrip=id=>L.SCRIP[id].base*Math.exp(S.mk.x['s_'+id]||0);
  const wardK=(ward,id)=>{ const w=L.wardOf(ward), it=L.item(id); return L.workshops.rate(ward,it.cat)*(w.cheap.includes(it.cat)?.83:w.dear.includes(it.cat)?1.2:1)*(1+(L.unit(S.seed,S.day,ward,it.cat)-.5)*.1); };
  // How much money it takes to move a price. The market takes you more
  // seriously as you do.
  const depth=()=>1100+S.day*30+L.rank()*1000;
  const push=(id,signed)=>{ if(['tool','mask','brew'].includes(L.item(id)?.cat))return; const k=L.SCRIP[id]?'s_'+id:key(id); if(k.startsWith('c_'))signed*=k==='c_fish'?2.4:1.5;    // fewer people want a fourth pike
    S.mk.x[k]=L.clamp((S.mk.x[k]||0)+signed*.34/(L.SCRIP[id]?depth()*3.2:depth()),-1.6,1.9); };
  const haggle=buying=>{ let k=1; if(L.graft('tongue'))k*=buying?.9:1.1; if(!buying&&L.graft('widowhands'))k*=.9; if(!buying&&S.flags.hawk===S.tick)k*=1.1; return k; };
  // The Board is chalk: there is nobody at it to talk round.
  // What a counter asks and offers. where: a ward for a shop, 'board' for the
  // market's own. A shop keeps more of it than the board does.
  function ask(id,where){ const it=L.item(id); if(it.cat==='tool'||it.cat==='mask')return Math.max(1,Math.ceil(it.price*haggle(true)*(1+L.heat(where)/400))); const fair=L.calendar(S.day).fair, k=where==='board'?(fair?1.005:1.04):1.10*wardK(where,id)*(1+Math.max(0,L.heat(where)-25)/250); return Math.max(1,Math.ceil(value(id)*k*(where==='board'?1:haggle(true)))); }
  function offer(id,where){ const it=L.item(id); if(it.cat==='tool')return Math.max(1,Math.floor((it.price||0)*.35)); const fair=L.calendar(S.day).fair, k=where==='board'?(fair?.995:.96):.87*wardK(where,id)*(1-Math.max(0,L.heat(where)-25)/300); return Math.max(0,Math.floor(value(id)*fresh(id)*k*(where==='board'?1:haggle(false)))); }
  function buy(id,n,where){ let got=0,spent=0; for(let i=0;i<n;i++){ const p=ask(id,where); if(p>S.coin||L.room(id)<1)break; if(!L.pay(p,'goods'))break; L.give(id,1); got++; spent+=p; if(L.item(id).cat!=='tool')push(id,p); } return {got,spent}; }
  function sell(id,n,where,cap=Infinity){ let sold=0,made=0; for(let i=0;i<n;i++){ if(!L.has(id))break; const p=offer(id,where); if(made+p>cap)break; L.take(id); sold++; made+=p; push(id,-p); } if(made)L.earn(made,'goods'); S.counts.sold+=sold; return {sold,made}; }
  function buyScrip(id,n){ let got=0,spent=0; for(let i=0;i<n;i++){ const p=Math.ceil(scrip(id)*1.02); if(!L.pay(p,'scrip'))break; got++; spent+=p; push(id,p); } if(got){ S.cost[id]=((S.cost[id]||0)*(S.scrip[id]||0)+spent)/((S.scrip[id]||0)+got); S.scrip[id]=(S.scrip[id]||0)+got; } return {got,spent}; }
  function sellScrip(id,n){ n=Math.min(n,S.scrip[id]||0); let made=0; for(let i=0;i<n;i++){ const p=Math.floor(scrip(id)*.98); made+=p; push(id,-p); } if(n){ L.earn(made,'scrip'); S.scrip[id]-=n; if(!S.scrip[id]){ delete S.scrip[id]; delete S.cost[id]; } } return {sold:n,made}; }
  // Something you did that a guild's shareholders would like to know about.
  const act=(what,n=1)=>{ for(const id in L.SCRIP){ const k=L.SCRIP[id].act[what]; if(k)S.mk.x['s_'+id]=L.clamp((S.mk.x['s_'+id]||0)+k*n,-1.6,1.9); } };
  // A rumour: which way something goes tonight. Right three times in four.
  function rumour(salt,truth=.76){
    const r=L.rng(L.hash(S.seed,S.day,'rumour',salt)), next=S.mk.next, rows=[];
    for(const id in next.g)if(L.GOODS[id]||id[0]==='c')rows.push({id,m:next.g[id]}); for(const id in next.s)rows.push({id:'s_'+id,m:next.s[id]});
    const big=rows.filter(q=>Math.abs(q.m)>.12), row=L.pick(big.length?big:rows,r), honest=r()<truth, up=(row.m>0)===honest;
    const name=row.id.startsWith('s_')?L.SCRIP[row.id.slice(2)].name:row.id==='c_fish'?'fish':row.id==='c_relic'?'relics':row.id==='c_organ'?'what the Assay buys':row.id==='c_loot'?'household silver':L.GOODS[row.id].name;
    const m={id:row.id,name,up,big:Math.abs(row.m)>.3,day:S.day}; if(!S.rumours.some(q=>q.id===m.id))S.rumours.push(m); return m;
  }
  const nameOf=k=>k.startsWith('s_')?L.SCRIP[k.slice(2)].name:k==='c_fish'?'Fish':k==='c_relic'?'Relics':k==='c_organ'?'Organs':k==='c_loot'?'Household silver':L.cap(L.GOODS[k].name);
  return {EVENTS,begin,night,value,scrip,ask,offer,buy,sell,buyScrip,sellScrip,push,act,rumour,fresh,wardK,depth,nameOf,x,rollNext,evt};
})();
