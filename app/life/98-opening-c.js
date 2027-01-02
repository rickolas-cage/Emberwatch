// ---- the first day, and what is worth trying after it ----------------------------------------------
// One thing at a time, top right, with a way to it. O puts it away. It never
// tells you twice, never stops you, and does not mind what order you live in.
(()=>{
  const O=Opening, T=L.opening, {Snd}=O, {btn,acts}=UI, esc=L.esc, PALE=0x9fe8c8;
  const side=el('<aside id="opSide" aria-label="What to try"><div id="opTrack"><div class="op-h"><span></span><kbd>O</kbd></div><b></b><p></p><div class="op-d"><i><svg viewBox="0 0 20 20" width="15" height="15" aria-hidden="true"><path d="M10 1.5 16.5 17 10 13.4 3.5 17z"/></svg></i><span></span></div></div><div id="opTip" role="status"><p></p></div></aside>');
  document.body.append(side); const box_=side.querySelector('#opTrack'), head=box_.querySelector('.op-h span'), name=box_.querySelector('b'), how=box_.querySelector('p'), way=box_.querySelector('.op-d'), needle=way.querySelector('i'), far=way.querySelector('span'), tip=side.querySelector('#opTip'), tipP=tip.firstChild;

  // ---- where a thing is. Asked for once a second; remembered for longer when it is a search.
  const near=(l,x,z)=>{ let b=null, bd=1e9; for(const q of l){ const d=(q.x-x)**2+(q.z-z)**2; if(d<bd){ bd=d; b=q; } } return b; };
  const memo={}; const keep=(k,secs,f)=>{ const m=memo[k]; if(m&&P.now()<m.t&&m.s===S.seed)return m.v; const v=f(); memo[k]={t:P.now()+secs,v,s:S.seed}; return v; };
  const spot=(q,n)=>q?{x:q.x,z:q.z,name:n||q.called||q.name||''}:null, hall=id=>{ const h=VENUES[id]&&World.hall(VENUES[id].hall); return h&&spot(h,h.name); };
  const PLACES={
    out:()=>{ const r=P.interior(); return r?{x:r.doorX??r.insideX,z:r.doorZ??r.insideZ,name:'the door',inside:true}:null; },
    tavern:(x,z)=>spot(near(Object.keys(VENUES).filter(v=>VENUES[v].tavern).map(hall).filter(Boolean),x,z)), board:()=>({x:Board.at[0],z:Board.at[1],name:'the Swing Board'}), grate:(x,z)=>{ const g=near(Under.grates,x,z); return g&&{x:g.x,z:g.z,name:'the grate '+g.name}; },
    event:()=>{ const n=Street.now; return n?{x:n.at[0],z:n.at[1],name:'something going on',marked:true}:null; },
    job:(x,z)=>{ const J=S.jobs.find(j=>j.have)||S.jobs.find(j=>j.x!==undefined)||S.jobs[0]; if(!J)return PLACES.tavern(x,z); if(J.have||J.x===undefined){ const h=World.hall(L.jobs.boardOf(J.board).hall); return h&&{x:h.x,z:h.z,name:h.name}; } return {x:J.x,z:J.z,name:J.who||J.place||'your work',marked:true}; },
    lock:(x,z)=>keep('lock'+Math.round(x/24)+','+Math.round(z/24),30,()=>{ const l=World.inside.filter(d=>d.kind==='cell'&&!d.venue&&!d.vacant&&!S.deeds[d.key]&&Math.abs(d.x-x)<90&&Math.abs(d.z-z)<90); const easy=l.filter(d=>Rooms.grade(d)<=2); return spot(near(easy.length?easy:l,x,z)); }),
    vacant:(x,z)=>keep('vacant',60,()=>{ let b=null, bv=1e9; for(const d of World.inside)if(d.vacant&&!d.grand&&!S.deeds[d.key]&&d.kind==='cell'){ const v=L.property.value(d.key)+Math.hypot(d.x-x,d.z-z)*.15; if(v<bv){ bv=v; b=d; } } return spot(b); }),
    bed:()=>{ const d=S.home&&World.door(S.home); return d?{x:d.x,z:d.z,name:'home'}:hall('way'); }, home:()=>{ const d=S.home&&World.door(S.home); return d?{x:d.x,z:d.z,name:'home'}:null; },
    glass:()=>spot(Glasshouse.front,'the Glasshouse'),
    graves:()=>keep('graves',1e6,()=>{ const g=World.graves(); if(!g.length)return null; return {x:g.reduce((v,q)=>v+q.x,0)/g.length,z:g.reduce((v,q)=>v+q.z,0)/g.length,name:'the Old Graveyard'}; }),
    hall:(x,z,a)=>hall(a), venue:(x,z,a)=>spot(World.venues[a]), shop:(x,z,a)=>keep('shop'+a+Math.round(x/40)+','+Math.round(z/40),40,()=>spot(near(World.inside.filter(d=>d.kind==='shop'&&d.trade_===a),x,z))), door:()=>keep('high',1e6,()=>spot(World.inside.find(d=>d.grand===46000)))
  };
  function place(at){ if(!at)return null; const r=P.interior(), x=r?r.outsideX:player.x, z=r?r.outsideZ:player.z; if(Array.isArray(at))return {x:at[0],z:at[1],name:at[2]||''}; if(typeof at==='function')at=at(); if(!at)return null; if(at.x!==undefined)return at; const [k,a]=String(at).split(':'); try{ return PLACES[k]?PLACES[k](x,z,a):null; }catch{ return null; } }

  // ---- what is up, and saying so
  let cur=null, spotNow=null, kindNow='', party=[], partyT=0, sayT=0, lookAt=0, checkAt=0, shown='', out=0, turn=null, spun=-99;
  const marks=[], maps=[]; Ext.marks.push(()=>marks); Ext.map.push(()=>maps);
  const count=()=>T.FIRST.filter(q=>T.O().done[q.id]).length;
  function pick(){ const last=cur?.id, h=T.hunger(); if(h){ cur=h; kindNow='now'; } else if(!T.finished()){ cur=T.current(); kindNow='first'; if(cur?.id==='sleep'&&S.home)cur={...cur,how:'Your own bed will do. Sleep brings the morning.'}; } else { cur=T.next(); kindNow='next'; } if(cur?.id!==last)spun=-99; }
  function aim(){ spotNow=cur?place(cur.at):null; marks.length=0; maps.length=0; if(!spotNow||spotNow.inside)return; maps.push([spotNow.x,spotNow.z,'',"#9fe8c8",7]); if(!spotNow.marked&&!T.O().hide)marks.push([spotNow.x,spotNow.z,PALE,420]); }
  const paces=d=>d<8?'here':(d<95?Math.round(d/5)*5:Math.round(d/10)*10)+' paces';
  function words(){ if(party.length||!cur)return; const o=T.O(), h=kindNow==='first'?'First things, '+Math.min(T.FIRST.length,count()+1)+' of '+T.FIRST.length:kindNow==='now'?'Before that':'Not tried yet'; const key=h+cur.name+cur.how; if(key!==shown){ shown=key; head.textContent=h; name.textContent=cur.name; how.textContent=cur.how; box_.classList.remove('done','in'); void box_.offsetWidth; box_.classList.add('in'); }
    let line='', dir=false; if(spotNow){ const r=P.interior(), deep=Arenas.here()!=='street'; if(spotNow.inside){ dir=true; line=spotNow.name; } else if(deep)line='Not from down here.'; else { const x=r?r.outsideX:player.x, z=r?r.outsideZ:player.z, d=Math.hypot(spotNow.x-x,spotNow.z-z); dir=!r; line=r&&d<8?'You are standing in it.':(r?'Outside, ':'')+paces(d)+(spotNow.name?', '+spotNow.name.replace(/^The /,'the '):''); } } if(far.textContent!==line)far.textContent=line; way.style.display=line?'':'none'; needle.style.display=dir?'':'none'; turn=dir; if(o.hide)return; }
  function spin(){ if(!turn||!spotNow)return; const yaw=P.yaw(), dx=spotNow.x-player.x, dz=spotNow.z-player.z, a=Math.atan2(dx*Math.cos(yaw)-dz*Math.sin(yaw),-dx*Math.sin(yaw)-dz*Math.cos(yaw)), q=Math.round(a*36); if(q!==spun){ spun=q; needle.style.transform='rotate('+(a*57.296).toFixed(0)+'deg)'; } }
  function cheer(){ const q=party[0]; if(!q)return; partyT=2.1; head.textContent=q.first?'Done':'That is one more'; name.textContent=q.name; how.textContent=q.gift?L.cap(q.gift)+'.':''; way.style.display='none'; box_.classList.remove('in','done'); void box_.offsetWidth; box_.classList.add('done'); shown=''; if(!T.O().hide)Snd.play('tick'); }
  function check(){ const o=T.O(); if(!o.begun)T.adopt(); if(o.guide){ const got=T.check(); for(const g of got)party.push({...g,first:true}); if(got.length&&!T.left().length){ o.finishedOn=S.day; L.note('You know your way about now. The clerk has crossed your name off a list, and will not say which.'); if(!o.hide)setTimeout(()=>on()&&HUD.title('That will do','You know the city about as well as anybody does.',4200),2600); } } else T.check(true); for(const g of T.tried())if(T.finished())party.push({...g,first:false}); if(party.length>3)party.splice(0,party.length-3); }
  // What only the game can see.
  function notice(){ const room=P.interior(); if(!room&&!T.seen('out')){ T.see('out'); HUD.calm(28); } if(Arms.out())T.see('arms'); if(P.dialogueNpc()&&E.overlayOpen())T.see('talk'); if(Rooms.current()?.stealth)T.see('lock'); const n=Street.now; if(n){ const d=dist(n.at[0],n.at[1]); if(d<38)T.see('near'); if(d<5||UI.isOpen('street'))T.see('event'); } const m=Toller.nearest(); if(m&&dist(m.x,m.z)<72)T.see('bell'); if(cur?.id==='event'&&!n&&!room&&!notice.hurried){ notice.hurried=true; Street.soon(9); } }

  // ---- one line, the first time. They wait for each other, and for you to be looking.
  const toastEl=document.getElementById('gameToast'), titleEl=document.querySelector('.life-title'), loud=()=>toastEl.classList.contains('show')||titleEl.classList.contains('on')||!!document.querySelector('.vn-ward.on');
  let told=null; const where={out:true}; function tips(dt){ const open=E.overlayOpen(); where.out=!P.interior(); if(sayT>0){ if(!open)sayT-=dt; if(told&&!told.still())sayT=Math.min(sayT,1.2); if(sayT<=0){ tip.classList.remove('on'); out=1.6; } return; } if(out>0){ out-=dt; return; } if(open||T.O().hide||Ext.isBusy()||Foes.hunting()||party.length||loud())return; const q=T.fresh(where); if(!q)return; told=q; tipP.textContent=q.text; tip.classList.add('on'); Snd.play('slip'); sayT=4+q.text.length*.055; }

  let was=false, acc=0; O.begun=()=>{ cur=null; shown=''; party.length=0; sayT=0; out=5; checkAt=0; lookAt=0; notice.hurried=false; tip.classList.remove('on'); };
  P.hooks.frame.push((t,dt)=>{ const live=on()&&!O.running; if(live!==was){ was=live; side.classList.toggle('on',live); if(!live){ marks.length=maps.length=0; } else O.begun(); } if(!live)return; acc+=dt;
    if(t<checkAt-2)checkAt=lookAt=0; if(t>=checkAt){ checkAt=t+.5; const d=acc; acc=0; notice(); check(); tips(d); box_.classList.toggle('off',!!T.O().hide||(!cur&&!party.length)); if(party.length){ if(partyT<=0)cheer(); else if((partyT-=d)<=0){ party.shift(); if(party.length)cheer(); } } if(!party.length){ pick(); if(t>=lookAt||!spotNow){ lookAt=t+1; aim(); } words(); } }
    spin(); });
  addEventListener('keydown',e=>{ if(e.code!=='KeyO'||e.repeat||e.ctrlKey||e.metaKey||e.altKey||!on()||O.running||E.overlayOpen()||/INPUT|TEXTAREA|SELECT/.test(document.activeElement?.tagName||''))return; e.preventDefault(); e.stopImmediatePropagation(); const o=T.O(); o.hide=!o.hide; checkAt=lookAt=0; Snd.play('slip'); if(o.hide)say('Put away. O brings it back.',1800); },true);

  // ---- the same thing in the ledger, all of it at once, and the ways out of it
  const work=UI.PAGES.work; UI.PAGES.work=()=>{ const o=T.O(), c=cur, first=!T.finished(); const body=first?'<small>'+T.FIRST.map(q=>o.done[q.id]?'<span class="up">✓ '+esc(q.name)+'</span>':q===c?'<b>'+esc(q.name)+'</b>':'<span class="dim">'+esc(q.name)+'</span>').join('. ')+'.</small>':c?'<small>'+esc(c.name)+'. '+esc(c.how)+'</small>':'<small>You have tried everything there is a name for.</small>';
    return '<div class="card op-list"><h4>'+(first?'First things <span class="dim">'+count()+' of '+T.FIRST.length+'</span>':'Not tried yet')+'</h4>'+body+'<div class="row2"><span>'+(first?btn('I know the city','opknow'):(c&&!c.mark?btn('Something else','oplater')+' ':'')+(T.left().length?btn('Show me the first things','opguide'):''))+' '+btn(o.hide?'Show it on screen (O)':'Keep it off the screen (O)','ophide')+'</span>'+btn('Remember the road','oproad')+'</div></div>'+work(); };
  const again=()=>{ cur=null; shown=''; pick(); aim(); checkAt=0; UI.draw(); };
  acts.opknow=()=>{ T.know(); again(); }; acts.opguide=()=>{ T.guide(); again(); }; acts.oplater=()=>{ T.putOff(); again(); }; acts.ophide=()=>{ T.O().hide=!T.O().hide; again(); };
  // The film again, because you asked. The life is put to one side while it runs, and
  // nothing in it has moved when you come back.
  acts.oproad=()=>{ const c=P.watchClock(); if(P.interior()||Arenas.here()!=='street'||Ext.isBusy()||Foes.hunting()||Watchmen.chasing()||Toller.near()||Task.busy()){ UI.close(true); say('Not now. You have your hands full.',2200); return; } if((1-c.k)*c.seconds<70){ UI.close(true); say('The bell is about to go. Ask again after it.',2600); return; }
    UI.close(true); Street.finish(); Toller.away(); Watchmen.clear(); L.save(); const life=S, back=[player.x,player.y,player.z,P.yaw(),P.pitch()]; UI.fade(()=>{ Ext.era++; L.setState(null); O.film('long',()=>{ L.setState(life); player.x=back[0]; player.z=back[2]; Move.to(back[0],back[2]); player.y=back[1]; E.look(back[3],back[4]); },true); }); };
  // A form he never got to finish.
  P.hooks.offers.push(room=>{ if(!room||!on()||O.running||UI.isOpen()||room!==Venues.at.assay?.rec)return []; const o=T.O(); if(o.past||o.begun!==1||S.day>4)return []; const q=Venues.at.assay; return [{x:q.x,z:q.z,r:3.1,bias:.9,label:'finish filling in the form',button:'FORM',act:()=>O.form()}]; });
})();
