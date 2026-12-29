// ---- what you owe the Cold Assay ------------------------------------------------
L.debt=(()=>{
  const rate=()=>(L.graft('debtknot')?.0125:.025)*(L.crew.has('clerk')?.7:1);
  const EVERY=4;
  const least=()=>Math.min(S.debt.amt,Math.max(25,Math.ceil(S.debt.amt*.12)));
  const credit=()=>Math.max(0,Math.round(150+Math.max(0,L.worth()+S.debt.amt)*.45-S.debt.amt));
  function pay(n){ n=Math.min(n,S.coin,Math.ceil(S.debt.amt)); if(n<=0||!L.pay(n,'debt'))return 0; S.debt.amt=Math.max(0,S.debt.amt-n); S.debt.paid+=n; if(S.debt.amt<1){ S.debt.amt=0; if(!S.flags.cleared){ S.flags.cleared=1; L.note('Your account at the Cold Assay stands at nothing. The clerk looks at you as if you had been taken off a shelf.'); } } return n; }
  function borrow(n){ n=Math.min(n,credit()); if(n<=0)return 0; owe(n); S.coin+=n; return n; }
  const owe=n=>{ if(S.debt.amt<1){ S.debt.due=S.day+EVERY; S.debt.paid=0; S.debt.least=null; } S.debt.amt+=n; };
  // The morning of a reckoning. Returns what they took, for the telling.
  function morning(){
    if(S.debt.amt<=0){ S.debt.missed=0; S.debt.paid=0; return null; }
    S.debt.amt*=1+rate();
    if(S.day<S.debt.due)return null;
    const need=S.debt.least||least(); const paid=S.debt.paid;
    S.debt.due=S.day+EVERY; S.debt.paid=0;
    if(paid>=need*.999){ S.debt.missed=0; S.debt.least=least(); L.note('The Assay marks your page: paid. Next reckoning on day '+S.debt.due+'.'); return null; }
    S.debt.missed++; S.debt.least=least();
    if(S.debt.missed===1){ S.debt.amt*=1.1; const best=Object.keys(S.sat).filter(id=>L.item(id).cat!=='tool').sort((a,b)=>L.market.value(b)-L.market.value(a))[0]; if(best){ const n=S.sat[best]; L.take(best,n); L.note('You missed the reckoning. Two men in grey gloves took your '+L.item(best).name+(n>1?' ('+n+')':'')+' while you slept, and added a tenth.'); } else L.note('You missed the reckoning. The Assay has added a tenth, and a note in a kind hand.'); return 'fine'; }
    if(S.debt.missed===2){ S.bloodCut=Math.min(60,(S.bloodCut||0)+15); S.blood=Math.min(S.blood,L.bloodMax()); S.debt.amt*=.8; L.note('Second reckoning missed. You woke on a clean table with a row of small stitches. The Assay has credited you a fifth for it.'); return 'flesh'; }
    const keys=Object.keys(S.deeds).sort((a,b)=>L.property.value(b)-L.property.value(a));
    if(keys.length){ const k=keys[0], v=L.property.value(k); S.debt.amt=Math.max(0,S.debt.amt-v*.7); L.note('Third reckoning missed. The Assay has taken '+L.property.name(k)+' and set '+L.money(v*.7)+' against your page.'); L.property.lose(k); S.debt.missed=1; return 'deed'; }
    S.over={why:'debt',day:S.day}; L.note('Third reckoning missed, and nothing left to take but what they lent you.'); return 'over';
  }
  // Dying costs what they think you can pay.
  const deathBill=()=>Math.round((120+S.deaths*40+Math.max(0,L.worth())*.035)*(S.flags.torn?.5:1)*(L.marks.perk(36)?.5:1));
  return {rate,least:()=>S.debt.least||least(),credit,pay,borrow,owe,morning,deathBill,EVERY};
})();
