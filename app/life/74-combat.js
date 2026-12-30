// ---- how a fight adds up ---------------------------------------------------------------
// The sums behind every blow, yours and theirs, kept away from the pictures so
// that tools/life-tests/combat.js can fight a few hundred fights with them.
L.FRESH.combat={told:{},bow:0};
L.fight=(()=>{
  const LAND=[1,1.05,1.5], TIME=[1,1,1.25], TILT=[1,1,1.9];
  // What a blow is worth against something that has not seen you, and against
  // something whose own blow you have just turned aside.
  const SLY=2.5, OPEN=2.7;
  // A parry has to be this fresh, in seconds. Leaning on the button is not one.
  const PARRY=.2, STALE=.09;
  const WIND=100, BACK=46;                          // your wind, and how fast it comes back
  const COST={kick:16,dodge:22,throw_:8,parry:-14};
  const arm=id=>L.ARMS[id]||L.ARMS.fists;
  const light=(id,i=0,spent=false)=>{ const A=arm(id),k=i%3; return {dmg:A.dmg*LAND[k]*(spent?.6:1),secs:A.secs*TIME[k]*(spent?1.35:1),stag:A.stag*TILT[k]*(spent?.5:1),way:A.chain[k%A.chain.length],last:k===2}; };
  // c: how far back it was held, 0 to 1.
  const heavy=(id,c=1,spent=false)=>{ const A=arm(id); return {dmg:A.dmg*(1.25+(A.full-1.25)*c)*(spent?.7:1),secs:A.secs*1.2,stag:A.stag*(1.7+2.1*c),breaks:c>.35,way:A.charge,heavy:true}; };
  const hold=id=>.42+arm(id).secs*.42;              // seconds from drawn back to fully drawn back
  // What gets through when you hold something up, and what it does to your wind.
  const held=(id,dmg,tell)=>tell==='r'?{blood:dmg*.75,wind:38}:{blood:dmg*(1-arm(id).guard),wind:7+dmg*1.05};
  const row=k=>L.under.FOES[k];
  // A kind that came without moves of its own gets one from its reach and its wind.
  const plain=new Map(), moves=k=>{ const Q=typeof k==='string'?row(k):k; let m=plain.get(Q); if(m)return m;
    m=(Q.moves||[['blow',Q.wind||.6,1,Q.reach||1.6,'a',{as:'over'}]]).map(([id,secs,part,reach,tell,o={}])=>({id,secs,dmg:Q.dmg*part,reach,tell,as:o.as||'over',from:o.from||0,to:o.to||reach+(o.leap||0)*.6+.1,odds:o.odds??1,rest:o.rest??.5,...o})); plain.set(Q,m); return m; };
  const first=k=>moves(k).filter(m=>m.odds>0);
  const poise=Q=>Q.poise||Math.max(.5,Q.hp/28);
  // Something made tougher than its kind hits a little harder too.
  const harder=tough=>1+Math.max(0,(tough||1)-1)*.5;
  const against=(Q,sort)=>Q.sort&&Q.sort[sort]||1;
  // How many of them will come at you at once. The rest wait, and walk round you.
  const turns=(n,depth,boss)=>boss||depth>=5?2:n>4?2:1;
  return {LAND,TIME,TILT,SLY,OPEN,PARRY,STALE,WIND,BACK,COST,arm,light,heavy,hold,held,moves,first,poise,harder,against,turns};
})();
L.marks.LIST.push(
  ['turned','Not today','Turn ten blows aside at the last moment',()=>(S.counts.parries||0)>=10,60],
  ['pitted','Mind the step','Kick something into a hole',()=>(S.counts.pitted||0)>=1,50],
  ['walled','Masonry','Put twenty things into walls',()=>(S.counts.walled||0)>=20,150],
  ['sender','Return to sender','Knock a bottle back at whoever threw it',()=>(S.counts.returned||0)>=1,50],
  ['updown','Which way is down','Drop something on to the ceiling',()=>(S.counts.lifted||0)>=1,80],
  ['clean','Not a mark on you','See off three at once and lose no blood',()=>(S.counts.clean||0)>=1,250]
);
L.mornings.push(()=>{ if(S.day===2)L.note('The ironmonger has hung hand crossbows in the window, and says they are for rats. Knives for throwing are by the till.'); });
