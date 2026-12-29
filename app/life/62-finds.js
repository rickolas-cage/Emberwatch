// ---- what is in the drawer, and under the stone --------------------------------------
// Settled before anyone looks: the same drawer on the same day always holds the
// same thing. A robbed house has filled its drawers again within six days, a
// grave within eleven, and nobody has asked how.
L.finds=(()=>{
  const RESTOCK=6, FRESH=11;
  const epochOf=k=>Math.floor((S.day+L.hash('restock',k)%RESTOCK)/RESTOCK);
  const record=k=>{ const r=S.doorDay[k]; return r&&r.e===epochOf(k)?r:null; };
  // How good the lock is, one to five.
  const grade=d=>L.clamp(Math.round(L.wardOf(d.ward).wealth*1.5+(d.kind==='shop'?1:0)+L.unit('lock',d.key)*1.8-.6)+(d.grand?1:0),1,5);
  function drawer(d,spot){
    const k=d.key, r=L.rng(L.hash(S.seed,'loot',k,epochOf(k),spot.i)), w=L.wardOf(d.ward).wealth*(d.grand?1.8:1), out=[]; let coin=0;
    if(d.kind==='shop'){
      if(spot.k==='counter')coin=Math.round((9+r()*26)*w*(1+L.rank()*.12));
      else { const goods=L.SHOP_GOODS[d.trade_]||['bread'], id=L.pick(goods,r); out.push([id,Math.max(1,Math.min(5,Math.round((14+r()*22)*w/L.GOODS[id].base)))]); }
      return {coin,items:out};
    }
    if(r()<.18)return {coin:0,items:[]};
    if(r()<.5)coin=Math.round((4+r()*13)*w);
    const tier=r()<.1+w*.08?3:r()<.18+w*.18?2:r()<.7?1:0, cap=w>1.7?3:w>1.1?2:w>.75?2:1, top=Math.min(tier,cap);
    if(r()<.78){ const pool=Object.keys(L.LOOT).filter(id=>L.LOOT[id].tier<=top&&L.LOOT[id].tier>=top-1), id=L.pick(pool,r); if(L.LOOT[id].coin)coin+=Math.round(L.LOOT[id].base*w*(.6+r()*.6)); else out.push([id,1]); }
    if(r()<.25)out.push([L.pick(['bread','cheese','tallow','cider','onions'],r),1]);
    if(r()<.05)out.push(['violet',1]);
    if(d.trade==='granary')out.push(['rye',2]);
    if(d.trade==='forges')out.push([r()<.7?'nails':'hinges',1]);
    return {coin,items:out};
  }
  // The more of them you open in a night, the more of them know about it.
  const dugToday=()=>S.flags.dug&&S.flags.dug[0]===S.day?S.flags.dug[1]:0;
  function dug(i){ S.graves[i]=S.day; S.counts.graves++; S.flags.dug=[S.day,dugToday()+1]; }
  const graveAge=i=>S.graves[i]===undefined?99:S.day-S.graves[i];
  function grave(i){
    const r=L.rng(L.hash(S.seed,'grave',i,S.graves[i]??-1)), out=[];
    if(r()<.45)out.push(L.weighted(Object.keys(L.RELICS),r,id=>L.RELICS[id].odds));
    if(r()<.6)out.push('o_'+L.weighted(Object.keys(L.ORGANS),r,id=>L.ORGANS[id].odds));
    if(r()<.28)out.push('o_teeth');
    if(r()<.16)out.push('ring');
    return {items:out,coin:r()<.4?Math.round(3+r()*22):0,bad:r()<.1+.07*dugToday()};
  }
  return {RESTOCK,FRESH,epochOf,record,grade,drawer,graveAge,grave,dug};
})();
