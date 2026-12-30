// ---- the running of friendships, and what they leave you with ------------------------------
L.soc.pals=(()=>{
  const O=L.soc, D=O.PALS; for(const n in D){ const c=D[n]; O.CAST[n]={temper:c.temper,loves:c.loves,hate:c.hate,worry:c.worry,secret:c.secret,humour:c.humour,fancy:c.fancy,open:c.open}; O.memo.delete(n); }
  const st=n=>O.X().friend[n]||{i:0,day:-9,end:[]}, names=Object.keys(D);
  // The scene that comes next with them, if there is one, and what it is waiting for.
  function next(n){ const c=D[n]; if(!c)return null; const q=st(n), sc=c.scenes[q.i]; return sc?{...sc,who:n,i:q.i}:null; }
  const need=i=>i===0?-10:4+i*5;
  const ready=n=>{ const q=st(n), sc=next(n); return !!sc&&!O.X().gone[n]&&S.day>q.day&&L.standing(n)>=need(q.i)&&(q.i>0||!!q.asked||(O.known(n)?.n||0)>0); };
  const open=()=>names.filter(ready);
  function why(n){ const q=st(n), sc=next(n); if(!sc)return 'You have been through a good deal together.'; if(S.day<=q.day)return 'Give it a day.'; if(L.standing(n)<need(q.i))return 'They would have to like you a little better.'; return ''; }
  // What the end of a scene does. Hands back what to say about it.
  function finish(n,k){ const sc=next(n); if(!sc)return null; const c=sc.choice[k]; if(!c)return null; const fx=c[2]||{}; if(fx.coin<0&&S.coin<-fx.coin)return {poor:true}; if(fx.take&&!L.has(fx.take))return {want:fx.take};
    const q=O.X().friend[n]||(O.X().friend[n]={i:0,day:0,end:[]}); q.end[q.i]=k; q.i++; q.day=S.day; const p=O.P(n); p.n=Math.max(p.n,2); O.remember(n,'scene',sc.name); L.like(n,6+(fx.like||0),'small'); if(fx.coin>0)L.earn(fx.coin,'friend'); else if(fx.coin<0)L.pay(-fx.coin,'friend'); if(fx.take)L.take(fx.take); if(fx.taint)L.taint(fx.taint); L.nerve(6+(fx.nerve||0)); if(fx.belly)S.belly=L.clamp(S.belly+fx.belly,0,100); if(fx.flag)S.flags[fx.flag]=1; if(fx.ward){ const v=O.at(n); if(v&&L.WARDS[v.ward])L.say_.raise(v.ward,fx.ward); }
    ['love0','love1','hate','worry'].forEach((k2,i)=>{ if(q.i>i)O.know(n,k2); }); if(q.i>=4)O.know(n,'secret'); O.know(n,'temper'); let perk=null; if(fx.perk){ O.X().perks[fx.perk]=S.day; perk=O.PERKS[fx.perk]; L.like(n,14,'small'); L.note(O.first(n)+' has left you with something: '+perk[0]+'. '+perk[1]); if(fx.perk==='fogjar')L.give('fogjar',1,{force:true}); }
    return {text:c[1],perk,scene:sc,last:!next(n)}; }
  // The first letter from each of them comes whether you have met or not: one a day, in no
  // order that anybody could work out.
  function post(){ const s=O.X(), r=L.rng(L.hash(S.seed,'pals',S.day)); const told=k=>s.notes.some(q=>q.kind==='friend'&&!q.done&&q.from===k); for(const n of names)if(ready(n)&&st(n).i>0&&!told(n))O.note({from:n,kind:'friend',text:next(n).note,until:S.day+6}); const fresh=names.filter(n=>!s.friend[n]&&!s.gone[n]); if(fresh.length&&(S.day<4||r()<.6)){ const n=L.pick(fresh,r); s.friend[n]={i:0,day:S.day-1,end:[],asked:S.day}; O.note({from:n,kind:'friend',text:next(n).note,until:S.day+9}); return n; } return null; }
  const perk=k=>S&&!!O.X().perks[k];
  const done=()=>names.filter(n=>!next(n)).length;

  // ---- the gifts, every morning
  L.ITEMS.fogjar={id:'fogjar',name:'jar of fog',cat:'brew',base:4,wt:.4,text:'Uncork it and nobody can make you out. Fills again by morning.'};
  const wards=()=>Object.keys(L.WARDS), sure=(k,who)=>{ const r=L.market.rumour(k+S.day,1); if(r)L.note(who+L.cap(r.name)+' '+(r.up?'up':'down')+' tomorrow.'); };
  L.mornings.push(()=>{ if(!S)return; const s=O.scale(); post(); if(!Object.keys(O.X().perks).length)return;
    if(perk('desk'))for(const w in S.heat)L.wanted(w,-8); if(perk('whistle')&&S.bounty)S.bounty=Math.floor(S.bounty/2); for(const k of ['lane','backdoor'])if(perk(k))L.say_.raise(wards()[L.hash(k,S.day)%wards().length],2.5);
    if(perk('index'))sure('nyx','A slip from Nyx, from the back of Z: '); if(perk('fogtold'))sure('fog','Mina, from the fog: '); if(perk('roads'))sure('road','From the wall: ');
    if(perk('roads')){ const c=L.calendar(S.day+1); if(c.name)L.note('Nella says that the roads are filling for tomorrow: '+c.name+'.'); }
    if(perk('key')){ const w=Object.keys(S.heat).sort((a,b)=>S.heat[b]-S.heat[a])[0]; if(w)L.wanted(w,-8); L.nerve(15); } if(perk('porters'))L.earn(9*s,'porters'); if(perk('milestone'))L.taint(-3); if(perk('cupboard'))L.taint(-3);
    if(perk('keysmith')&&!L.has('picks'))L.give('picks',1,{force:true}); if(perk('guild'))for(const k in S.deeds)S.deeds[k].cond=Math.max(S.deeds[k].cond??1,.92); if(perk('lastbell')){ L.nerve(20); L.heal(10); } if(perk('oldrope'))L.heal(20); if(perk('fogjar')&&!L.has('fogjar'))L.give('fogjar',1,{force:true}); if(perk('loaf'))L.give('bread',2);
    if(perk('third')&&S.day%3===0){ const n=L.earn(16*s,'cards'); L.note('Your share from the third chair: '+L.money(n)+'.'); }
    if(perk('ledger')&&S.day%7===0){ let v=0; for(const k in S.deeds)v+=L.property.value(k); const back=Math.round(v*L.property.LEVY*(L.crew.has('clerk')?.67:1)/3); if(back>2){ L.earn(back,'levy'); L.note('Mistress Rook has written to the Great Hall. They have sent back '+L.money(back)+', and an apology.'); } } });
  L.bells.push(()=>{ if(S&&perk('hum'))L.nerve(8); });
  const cap=L.capacity; L.capacity=()=>cap()+(S&&S.social&&S.social.perks&&S.social.perks.harness?8:0);
  const bill=L.debt.deathBill; L.debt.deathBill=()=>{ const v=bill(); return S&&S.social&&S.social.perks&&S.social.perks.standing?Math.round(v*.67):v; };
  L.marks.LIST.push(['pal','Two cups','See a friendship through all of its nights',()=>done()>=1,200],['pals','A long table','See six friendships through',()=>done()>=6,2000],['known','Known to talk','Find out everything there is to know about somebody',()=>Object.keys(O.X().p).some(n=>O.knownCount(n)>=8||O.knownCount(n)>=7&&!O.who(n).fancy),150]);
  return {next,ready,open,why,finish,st,names,perk,done,need,post};
})();
