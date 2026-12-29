// ---- saying the signs ---------------------------------------------------------------------------
const Spells=(()=>{
  const known=()=>Object.keys(S.spells);
  const match=ids=>Object.keys(L.SPELLS).find(k=>{ const r=L.SPELLS[k].runes; return r.length===ids.length&&r.every(x=>ids.includes(x)); });
  // Trying a word you have not been taught. Wrong ones cost.
  function attempt(ids){ if(ids.length<2)return 'few'; const k=match(ids); if(k){ if(S.spells[k])return 'known'; S.spells[k]=S.day; S.ready=k; Sound.play('rune'); L.note('You found a word: '+L.SPELLS[k].name+'.'); L.save(); return k; }
    Sound.play('cast'); L.nerve(-9); L.taint(1); const near=Object.values(L.SPELLS).some(s=>ids.every(i=>s.runes.includes(i))&&s.runes.length>ids.length); if(Math.random()<.3)L.hurt(6,'word'); return near?'near':'no'; }
  // The jar in your hand and the heater on the table are the same ember. While a
  // real cycle runs, words cost nothing.
  function lit(){ try{ const b=globalThis.emberwatchPeakSession, q=b&&b.status&&b.status(); return !!(q&&q.connected&&q.active); }catch{ return false; } }
  const cost=k=>lit()?0:Math.round(L.SPELLS[k].nerve*(1+L.strange()/400));
  function cast(){ const k=S.ready; if(!k||!S.spells[k]){ if(known().length)S.ready=known()[0]; else say('You have no word to say. There are signs cut in quiet places; two of them together might be one.',4200); return; }
    const c=cost(k), Q=L.SPELLS[k]; if(S.nerve<c){ say('Your nerve will not carry '+Q.name+'. Sleep, or smoke, or drink.',3400); return; } const r=EFFECT[k](Q); if(r===false)return; L.nerve(-c); S.spoken++; L.taint(.7); Sound.play('cast'); HUD.flash('#9d7bff'); if(typeof r==='string')say(r,4200); }
  function next(){ const ks=known(); if(ks.length<2)return; S.ready=ks[(ks.indexOf(S.ready)+1)%ks.length]; say('Ready: '+L.SPELLS[S.ready].name+'. '+L.SPELLS[S.ready].text,3200); }
  const EFFECT={
    hush:q=>{ FX.set('hush',q.secs); return 'Your footsteps go on without you, a long way off.'; },
    unlatch:()=>{ const d=Near.locked(); if(!d){ say('Nothing here is locked against you.',2400); return false; } Locks.crack(d); return 'It remembers being open.'; },
    lull:()=>{ FX.set('lull',45); const c=Rooms.current(); if(c)c.alarm=0; for(const v of E.villagers)if(dist(v.g.position.x,v.g.position.z)<12)v.pauseLeft=Math.max(v.pauseLeft||0,9); Watchmen.knock(player.x,player.z,11); return 'Breath slows, all round you.'; },
    veil:q=>{ FX.set('veil',q.secs); return 'You are something the eye was going to get round to.'; },
    exhume:()=>{ const g=World.graves().filter(g=>dist(g.x,g.z)<4&&Graves.age(g.i)>=Graves.FRESH).sort((a,b)=>dist(a.x,a.z)-dist(b.x,b.z))[0]; if(!g){ say('There is nothing under you that wants to come up.',2600); return false; } Graves.dig(g,true); },
    shoal:q=>{ FX.set('shoal',q.secs); return 'The water goes flat, the way a room does when someone important comes in.'; },
    homeward:()=>{ const h=Home.step(); if(!h){ say('You have no step to stand on.',2600); return false; } Toller.away(); Move.to(h[0],h[1]); return 'The street folds.'; },
    slag:()=>{ const n=60+L.rank()*55; S.coin+=n; S.slag+=n; return 'A purse of '+L.money(n)+', warm. It is good until the Working Watch. Spend it before then, and not near home.'; },
    tollback:()=>{ const m=Toller.nearest(); if(m)Toller.stun(24); Toller.ringBack(); return m?'You ring back. It stops where it is, and turns its bell toward you, and goes home.':'You ring. Nothing answers tonight, and nothing will.'; },
    sunder:()=>{ let n=Watchmen.knock(player.x+facing()[0]*4,player.z+facing()[1]*4,7); Toller.stun(4); const seen=Sense.witnesses(20); if(seen.length)L.wanted(World.wardHere(),7); return n?'They go down like washing.':'The air goes over with a crack. Somebody’s shutters bang.'; },
    portent:()=>{ const m=[1,2,3].map(i=>L.market.rumour('portent'+i+S.spoken,1)); return 'Tomorrow: '+L.listing(m.map(q=>q.name+' '+(q.up?'up':'down')))+'.'; },
    turnbell:()=>{ const i=(P.watchClock().index+1)%4; E.setWatch(L.DAY_WATCHES[i]); return 'You turn it. Every bell in the city says so.'; },
    unname:()=>{ const w=World.wardHere(); S.heat[w]=0; S.bounty=0; Watchmen.calm(); L.taint(4); return w+' looks at you as if for the first time.'; }
  };
  return {cast,next,attempt,known,cost,lit,match};
})();
