// ---- the heads-up part ------------------------------------------------------------------------
const el=(html)=>{ const t=document.createElement('template'); t.innerHTML=html.trim(); return t.content.firstElementChild; };
const HUD=(()=>{
  const root=el('<aside id="lifeHud" aria-label="Your life in Vaneth"><div class="lh-coin"><b></b><small></small></div><div class="lh-bars"></div><div class="lh-chips"></div><div class="lh-jobs"></div></aside>');
  const eye=el('<div id="lifeEye"></div>'),task_=el('<div id="lifeTask"><span></span><i><u></u></i></div>'),fish_=el('<div id="lifeFish"><label><span>The line</span><span></span></label><i class="ten"><u></u></i><label><span>The fish</span><span></span></label><i class="got"><u></u></i></div>'),hint_=el('<div id="lifeHint"></div>'),dread_=el('<div id="lifeDread"></div>'),flash_=el('<div id="lifeFlash"></div>'),title_=el('<div class="life-title"><b></b><span></span></div>');
  const btn=el('<button id="lifeBtn" type="button" title="Your ledger (I)">✎ ledger <kbd>I</kbd></button>');
  document.body.append(dread_,flash_,root,eye,task_,fish_,hint_,title_,btn); btn.addEventListener('click',()=>on()?UI.ledger():UI.begin());
  const coin=root.querySelector('.lh-coin b'), sub=root.querySelector('.lh-coin small'), bars=root.querySelector('.lh-bars'), chips=root.querySelector('.lh-chips'), jobs=root.querySelector('.lh-jobs');
  bars.innerHTML=[['blood','Blood','#a8372b'],['belly','Belly','#b3842c'],['nerve','Nerve','#7f63c9']].map(([k,n,c])=>'<div class="lh-bar"><span>'+n+'</span><i><u data-k="'+k+'" style="background:'+c+'"></u></i></div>').join('');
  let shown=null, at=-1, last=''; const bar={}; bars.querySelectorAll('u').forEach(u=>bar[u.dataset.k]=u);
  function tick(t){ if(t-at<.2)return; at=t; document.body.classList.toggle('life-on',on()); if(!on()){ eye.style.opacity=0; return; }
    if(S.coin!==shown){ coin.textContent=L.coin(S.coin); if(shown!==null){ coin.className=''; void coin.offsetWidth; coin.className=S.coin>shown?'up':'down'; } shown=S.coin; }
    sub.textContent='cinders · day '+S.day+' · '+L.rankName();
    bar.blood.style.width=L.clamp(S.blood/L.bloodMax()*100,0,100)+'%'; bar.belly.style.width=S.belly+'%'; bar.nerve.style.width=S.nerve+'%';
    const c=Under.chips(), ward=World.wardHere(), h=Under.active()?0:L.heat(ward), cal=L.calendar(S.day); if(cal.name&&!Under.active())c.push(['good',cal.name]); if(S.mask)c.push(['odd',L.cap(L.item(S.mask).name)]); if(h>=12)c.push(['bad',h>=70?'Hunted in '+ward:h>=42?'Wanted in '+ward:'Talked about in '+ward]); if(S.bounty>0)c.push(['bad','Fine '+S.bounty]); if(L.load_()>L.capacity())c.push(['bad','Carrying too much']); if(S.debt.amt>0&&S.debt.due-S.day<=2){ const left=Math.max(0,L.debt.least()-S.debt.paid); if(left>0)c.push(['bad','Assay wants '+L.coin(left)+(S.debt.due-S.day<=1?' by the next Working Watch':' in 2 days')]); }
    if(S.awake>5)c.push(['','Sleepless']); if(S.belly<20)c.push(['bad','Starving']); if(S.ready)c.push(['odd','Q: '+L.SPELLS[S.ready].name+' ('+Spells.cost(S.ready)+')']); for(const k of FX.all())if(FXN[k])c.push(['odd',FXN[k]+' '+Math.ceil(FX.left(k))]); if(Move.breath()<.98)c.push(['','Breath '+Math.round(Move.breath()*100)+'%']); if(Spells.lit())c.push(['good','The ember is lit: words are free']);
    const html=c.map(q=>'<span class="'+q[0]+'">'+L.esc(q[1])+'</span>').join(''); if(html!==last){ last=html; chips.innerHTML=html; }
    const J=S.jobs.slice(0,3).map(j=>'<div>'+L.esc(j.title)+'<small>'+L.esc(L.jobs.next(j))+(j.due-S.day<=0?' Due tonight.':'')+'</small></div>').join(''); if(jobs.dataset.h!==J){ jobs.dataset.h=J; jobs.innerHTML=J; }
    const cur=Rooms.current(), al=cur&&cur.sleepers?.length?cur.alarm:0; const txt=crouch.on||al>4?(al>4?(al>70?'They are stirring':al>35?'Someone turns over':'Sleeping'):Sense.witnesses().length?'Seen':Sense.here()<.2?'Hidden':'In the light'):''; eye.textContent=txt; eye.style.opacity=txt?1:0; eye.style.color=txt==='Seen'||al>70?'#ff9d86':''; }
  const FXN={hush:'Hush',veil:'Veil',shoal:'Shoal',lull:'Lull',brave:'Brave',owl:'Owl eyes',dead:'As good as dead'};
  function task(label,k=0){ task_.style.display=label?'block':'none'; if(label){ task_.firstElementChild.textContent=label; task_.querySelector('u').style.width=k*100+'%'; } }
  function fish(o){ fish_.style.display=o?'block':'none'; if(!o)return; const i=fish_.querySelectorAll('i'); i[0].firstElementChild.style.width=L.clamp(o.ten*100,0,100)+'%'; i[0].classList.toggle('hot',o.ten>.74); i[1].firstElementChild.style.width=L.clamp(o.got*100,0,100)+'%'; fish_.querySelectorAll('label span')[1].textContent=o.pull>.5?'it runs':''; }
  function hint(m){ hint_.style.display=m?'block':'none'; if(m)hint_.textContent=m; }
  let dreadV=0; function dread(v){ if(Math.abs(v-dreadV)<.01)return; dreadV+=(v-dreadV)*.2; dread_.style.opacity=dreadV*.92; }
  function flash(c='#b9b0d8'){ flash_.style.transition='none'; flash_.style.background=c; flash_.style.opacity=.55; void flash_.offsetWidth; flash_.style.transition='opacity .8s'; flash_.style.opacity=0; }
  function title(a,b,ms=3400){ title_.firstElementChild.textContent=a; title_.lastElementChild.textContent=b; title_.classList.add('on'); clearTimeout(title_._t); title_._t=setTimeout(()=>title_.classList.remove('on'),ms); }
  return {tick,task,fish,hint,dread,flash,title,root,btn};
})();
// ---- the panels ----------------------------------------------------------------------------------
const UI=(()=>{
  const panel=el('<section class="life-panel" role="dialog" aria-modal="true" aria-label="Ledger"><div class="lp-head"><div><h2></h2></div><p></p><span class="coin"></span><button class="lp-x" type="button" aria-label="Close" data-do="close">×</button></div><nav class="lp-tabs"></nav><div class="lp-body"></div></section>'), fade_=el('<div id="lifeFade"></div>');
  document.body.append(panel,fade_); const H=panel.querySelector('h2'),Sb=panel.querySelector('.lp-head p'),C=panel.querySelector('.coin'),T=panel.querySelector('.lp-tabs'),B=panel.querySelector('.lp-body');
  let cur=null; const acts={};
  const isOpen=id=>!!cur&&(id===undefined||cur.id===id);
  function open(o){ cur=o; cur.tab=o.tab||(o.tabs&&o.tabs[0][0]); document.exitPointerLock?.(); P.clearKeys(); panel.classList.add('open'); panel.classList.toggle('small',!!o.small); panel.querySelector('.lp-x').style.display=o.locked?'none':''; draw(true); }
  function draw(top){ if(!cur)return; H.textContent=typeof cur.title==='function'?cur.title():cur.title; Sb.textContent=(typeof cur.sub==='function'?cur.sub():cur.sub)||''; C.textContent=S?L.money(S.coin):''; T.style.display=cur.tabs?'':'none'; if(cur.tabs)T.innerHTML=cur.tabs.map(([id,n])=>'<button type="button" data-do="tab" data-a="'+id+'" class="'+(id===cur.tab?'on':'')+'">'+n+'</button>').join(''); const y=B.scrollTop; B.innerHTML=cur.body(cur.tab); B.scrollTop=top?0:y; cur.after&&cur.after(B,cur.tab); }
  function close(force){ if(!cur||(cur.locked&&!force))return; const c=cur; cur=null; panel.classList.remove('open'); B.innerHTML=''; c.closed&&c.closed(); P.clearKeys(); if(S)L.save(); }
  panel.addEventListener('click',e=>{ const b=e.target.closest('[data-do]'); if(!b||b.disabled)return; const a=(b.dataset.a||'').split('|'); const f=acts[b.dataset.do]; if(f){ f(...a); } });
  acts.close=()=>close(); acts.tab=id=>{ if(!cur)return; cur.tab=id; draw(true); };
  addEventListener('keydown',e=>{ if(!cur)return; if(e.code==='Escape'){ e.preventDefault(); e.stopImmediatePropagation(); if(cur.key&&cur.key(e))return; close(); return; } if(cur.key&&cur.key(e)){ e.preventDefault(); e.stopImmediatePropagation(); return; } if((e.code==='KeyI'||e.code==='Tab'&&!cur.tabs)&&!/INPUT/.test(document.activeElement?.tagName||'')){ e.preventDefault(); e.stopImmediatePropagation(); close(); } },true);
  function fade(mid){ fade_.classList.add('on'); setTimeout(()=>{ try{ mid(); }catch(err){ console.error(err); } setTimeout(()=>fade_.classList.remove('on'),260); },620); }
  const btn=(label,act,a='',cls='',dis=false)=>'<button type="button" class="lb '+cls+'" data-do="'+act+'" data-a="'+a+'"'+(dis?' disabled':'')+'>'+label+'</button>';
  const spark=(id,w=74,h=20)=>{ const q=S.mk.hist[id]||[]; if(q.length<2)return ''; const lo=Math.min(...q,-.25),hi=Math.max(...q,.25), X=i=>(i/(q.length-1)*(w-4)+2).toFixed(1),Y=v=>(h-2-(v-lo)/(hi-lo)*(h-4)).toFixed(1); const d=q[q.length-1]-q[q.length-2]; return '<svg width="'+w+'" height="'+h+'" aria-hidden="true"><path d="M2 '+Y(0)+'H'+(w-2)+'" stroke="#4d4326" stroke-dasharray="2 3"/><polyline fill="none" stroke="'+(d>=0?'#a9c873':'#d9785c')+'" stroke-width="1.5" points="'+q.map((v,i)=>X(i)+','+Y(v)).join(' ')+'"/></svg>'; };
  const move=id=>{ const q=S.mk.hist[id]||[]; if(q.length<2)return ''; const p=Math.round((Math.exp(q[q.length-1]-q[q.length-2])-1)*100); return '<span class="'+(p>=0?'up':'down')+'">'+(p>=0?'+':'−')+Math.abs(p)+'%</span>'; };
  return {open,close,draw,isOpen,acts,fade,btn,spark,move,panel,body:B,get cur(){ return cur; }};
})();
P.hooks.overlay.push(()=>UI.isOpen());
