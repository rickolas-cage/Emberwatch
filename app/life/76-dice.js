// ---- Bones and Bells ----------------------------------------------------------------
// The tavern game. Three dice a throw; six is a bell. You throw as often as you
// dare and bank what you have; two bells in a throw and the pot is the house's.
L.dice=(()=>{
  function start(stake,r=Math.random){ return {stake,pot:0,throws:0,last:null,over:null,r}; }
  // One throw. Without bells the points are the dice; one bell doubles them.
  function roll(g){ const d=[0,0,0].map(()=>1+Math.floor(g.r()*6)), bells=d.filter(v=>v===6).length, pts=d.filter(v=>v!==6).reduce((a,b)=>a+b,0); g.throws++; g.last=d;
    if(bells>=2){ g.over='bust'; g.pot=0; } else g.pot+=pts*(bells?2:1); if(new Set(d).size===1&&d[0]!==6)g.pot+=20; return d; }
  // What a pot is worth against the stake: break even at 17, double at 32.
  const pays=pot=>pot<8?0:pot<17?.5:pot<25?1:pot<34?1.6:pot<44?2.4:pot<56?3.6:5.5;
  function bank(g){ g.over='bank'; return Math.floor(g.stake*pays(g.pot)); }
  return {start,roll,pays,bank};
})();
