// ---- Bones and Bells ----------------------------------------------------------------
// The tavern game. Three dice a throw; six is a bell, and bells stay on the
// table. Throw as often as you dare and bank what you have. The third bell ends
// it. Played perfectly it gives back 99 in the hundred, and nobody plays it so.
L.dice=(()=>{
  function start(stake,r=Math.random){ return {stake,pot:0,bells:0,throws:0,last:null,over:null,r}; }
  // One throw. The dice add up; a throw with a bell in it counts double, three
  // alike add a dozen.
  function roll(g){
    const d=[0,0,0].map(()=>1+Math.floor(g.r()*6)), bells=d.filter(v=>v===6).length; let pts=d.reduce((a,v)=>a+(v===6?0:v),0)*(bells?2:1);
    if(d[0]===d[1]&&d[1]===d[2]&&d[0]!==6)pts+=12;
    g.throws++; g.last=d; g.bells+=bells;
    if(g.bells>=3){ g.over='bust'; g.pot=0; } else g.pot+=pts;
    return d;
  }
  // What a pot is worth against the stake.
  const PAYS=[[80,2.8],[58,1.7],[42,1.25],[30,.9],[18,.6]];
  const pays=pot=>(PAYS.find(p=>pot>=p[0])||[0,0])[1];
  function bank(g){ g.over='bank'; return Math.floor(g.stake*pays(g.pot)); }
  return {start,roll,pays,bank,PAYS};
})();
