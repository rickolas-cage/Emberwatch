// ---- by thumb ------------------------------------------------------------------------------
// On a glass screen there are no keys, and nearly everything here is on one. So
// each button below presses the key it stands for: nothing else in the game has
// to know. The stick presses W, A, S and D as well wherever something listens
// for them, and any key named in a hint can be pressed where it is written.
(()=>{
  if(!P.isTouch)return;
  const canvas=E.renderer.domElement, NAMES={Space:' ',Escape:'Escape',ShiftLeft:'Shift'}, down=new Set();
  const send=(type,code)=>document.body.dispatchEvent(new KeyboardEvent(type,{code,key:NAMES[code]||code.replace(/^Key|^Digit/,'').toLowerCase(),bubbles:true,cancelable:true}));
  const press=code=>{ if(down.has(code))return; down.add(code); document.activeElement?.blur?.(); send('keydown',code); }, let_go=code=>{ if(down.delete(code))send('keyup',code); };
  // The mouse's two buttons. A hand with something in it wants to know when it is let go.
  const mouse=(type,b)=>canvas.dispatchEvent(new MouseEvent(type,{button:b,bubbles:true,cancelable:true}));
  const hit=b=>{ if(mouse('mousedown',b))P.hooks.cast.some(f=>f({button:b}))||b===0&&P.cast(); }, unhit=b=>mouse('mouseup',b);
  const held=(node,on_,off)=>{ let id=null; const end=e=>{ for(const t of e.changedTouches)if(t.identifier===id){ id=null; node.classList.remove('in'); off&&off(); } };
    node.addEventListener('touchstart',e=>{ e.preventDefault(); e.stopImmediatePropagation(); if(id!==null&&[...e.touches].some(t=>t.identifier===id))return; id=e.changedTouches[0].identifier; node.classList.add('in'); on_(); },{passive:false,capture:true}); node.addEventListener('touchend',end); node.addEventListener('touchcancel',end); };

  // ---- the buttons
  const pad=el('<div id="thumbs"><button type="button" class="tb-hit" aria-label="Throw an ember, or swing"></button><button type="button" class="tb-jump"></button><button type="button" class="tb-guard">Guard</button><button type="button" class="tb-kick">Kick</button><button type="button" class="tb-arm"></button><button type="button" class="tb-low">Crouch</button><button type="button" class="tb-more" aria-expanded="false">More</button></div>');
  const more=el('<div id="thumbMore" role="menu"></div>'), top_=el('<div id="thumbTop"></div>'); document.body.append(pad,more,top_); const b=k=>pad.querySelector('.tb-'+k);
  // The four that ran along the rail go to the corner, where no thumb is.
  for(const id of ['puffBtn','strainBtn','lifeBtn','gear']){ const n=document.getElementById(id); if(n)top_.append(n); }
  held(b('hit'),()=>hit(0),()=>unhit(0)); held(b('guard'),()=>hit(2),()=>unhit(2));
  held(b('jump'),()=>{ if(Arms.out())steer(true); press('Space'); if(Arms.out()&&!special())steer(false); },()=>let_go('Space'));
  for(const [k,code] of [['kick','KeyK'],['arm','KeyV'],['low','KeyC']])held(b(k),()=>press(code),()=>let_go(code));
  held(document.getElementById('interactBtn'),()=>press('KeyE'),()=>let_go('KeyE')); held(document.getElementById('interactAltBtn'),()=>press('KeyF'),()=>let_go('KeyF'));

  // ---- everything else you can do, and only what you can do now
  const LIST=[
    ['KeyH','Bind a wound',()=>S.blood<L.bloodMax()-4&&(L.has('bandage')||L.has('redmend'))], ['KeyT','Change weapon',()=>Arms.slots().length>1], ['KeyG','Throw marsh fire',()=>L.has('marshfire')],
    ['KeyQ',()=>'Say “'+L.SPELLS[S.ready].name+'”',()=>!!S.ready], ['KeyX','Another word',()=>Object.keys(S.spells).length>1],
    ['KeyB','Deed of this door',()=>{ const r=P.interior(); return !!(r?World.byRec.get(r):Near.door()); }], ['KeyR','Ring the bell',()=>S.flags.bell&&!P.interior()],
    ['KeyY',()=>Mounts.riding()?'Get down':'Whistle for your beetle',()=>Mounts.riding()||!!L.mounts.cur()], ['KeyU','Your animal (hold for more)',()=>!!L.pets.all().length],
    ['KeyN','Read the paper',()=>true], ['KeyL','Hold up a piece of glass',()=>!!L.glass.crate().length], ['KeyO',()=>L.opening.O().hide?'Bring the list back':'Put the list away',()=>true], ['Escape','Leave this',()=>special()]];
  let open=false; const shut=()=>{ open=false; more.classList.remove('on'); b('more').setAttribute('aria-expanded','false'); };
  function spread(){ more.innerHTML=''; for(const [code,name,can] of LIST){ let ok=false, n=''; try{ ok=can(); n=typeof name==='function'?name():name; }catch{ continue; } if(!ok)continue; const q=el('<button type="button" role="menuitem"><span>'+L.esc(n)+'</span>'+(code==='Escape'?'':'<kbd>'+code.slice(3)+'</kbd>')+'</button>'); held(q,()=>press(code),()=>{ let_go(code); shut(); }); more.append(q); } open=true; more.classList.add('on'); b('more').setAttribute('aria-expanded','true'); }
  held(b('more'),()=>open?shut():spread()); canvas.addEventListener('touchstart',()=>open&&shut(),{passive:true});

  // ---- the stick. Pushed past its ring it runs.
  const special=()=>!!Dreams.cur||Caper.Rig.on()||Caper.Dash.on()||!!Circle.scene()||!!document.querySelector('.glass-on,.dreaming,.trade-on')||!!Tarry.night?.R.mode, WAYS=['KeyW','KeyS','KeyA','KeyD'];
  const stick=document.getElementById('stick'); let v=[0,0], sid=null, far=false;
  P.hooks.stick.push(()=>on()&&(special()||!!Mounts.riding()));   // whatever listens for keys has your feet as well
  function steer(on_=special()){ const [x,y]=v, want=on_?[y<-.38,y>.38,x<-.38,x>.38]:[]; WAYS.forEach((k,i)=>want[i]?press(k):let_go(k)); }
  const lean=e=>{ if(e.type==='touchstart'&&![...e.touches].some(t=>t.identifier===sid))sid=null; for(const t of e.changedTouches){ if(sid===null&&e.type==='touchstart')sid=t.identifier; if(t.identifier!==sid)continue; const r=stick.getBoundingClientRect(), x=(t.clientX-r.left-r.width/2)/44, y=(t.clientY-r.top-r.height/2)/44; v=[x,y]; const run=Math.hypot(x,y)>1.45; if(run!==far){ far=run; stick.classList.toggle('run',run); run?press('ShiftLeft'):let_go('ShiftLeft'); } steer(); } };
  const stop=e=>{ for(const t of e.changedTouches)if(t.identifier===sid){ sid=null; v=[0,0]; far=false; stick.classList.remove('run'); let_go('ShiftLeft'); steer(false); } };
  stick.addEventListener('touchstart',lean,{passive:true}); stick.addEventListener('touchmove',lean,{passive:true}); for(const k of ['touchend','touchcancel'])stick.addEventListener(k,stop,{passive:true});
  // Away to another app, a call, the phone turned over: no thumb is on it now, and nobody will say so.
  const drop=()=>{ sid=null; v=[0,0]; far=false; stick.classList.remove('run'); for(const k of [...down])let_go(k); unhit(0); unhit(2); }; addEventListener('blur',drop); addEventListener('pagehide',drop); document.addEventListener('visibilitychange',()=>document.hidden&&drop());

  // A finger drawn over the view is a mouse moved, to whatever is stroked or smoothed.
  let last=null; canvas.addEventListener('touchstart',e=>{ const t=e.changedTouches[0]; last=[t.identifier,t.clientX,t.clientY]; },{passive:true});
  canvas.addEventListener('touchmove',e=>{ for(const t of e.changedTouches)if(last&&t.identifier===last[0]){ canvas.dispatchEvent(new MouseEvent('mousemove',{movementX:t.clientX-last[1],movementY:t.clientY-last[2],clientX:t.clientX,clientY:t.clientY,bubbles:true})); last[1]=t.clientX; last[2]=t.clientY; } },{passive:true});

  // ---- a key that is written down can be pressed where it is written
  const codeOf=s=>{ s=s.trim(); return /^[A-Z]$/i.test(s)?'Key'+s.toUpperCase():/^\d$/.test(s)?'Digit'+s:/^space$/i.test(s)?'Space':/^esc/i.test(s)?'Escape':s==='['?'BracketLeft':s===']'?'BracketRight':/^[A-Z]( [A-Z])+$/.test(s)?'Key'+s[0]:null; };
  let named=null, namedId=null; addEventListener('touchstart',e=>{ const q=e.target.closest?.('kbd,.gl-tools span,.db-keys span,.tr-row span,#heistRig span b,.gl-keys b,.life-panel p b,#lifeHint b'); if(!q||q.closest('button'))return; const k=q.tagName==='SPAN'?q.querySelector('kbd'):q; const c=k&&codeOf(k.textContent); if(!c)return; e.preventDefault(); named=c; namedId=e.changedTouches[0].identifier; press(c); },{passive:false,capture:true});
  for(const k of ['touchend','touchcancel'])addEventListener(k,e=>{ if(named)for(const t of e.changedTouches)if(t.identifier===namedId){ let_go(named); named=null; } },{passive:true});

  // ---- which of them there are, just now
  const show=(n,yes)=>{ if(n.hidden===yes)n.hidden=!yes; }, text=(n,s)=>{ if(n.textContent!==s)n.textContent=s; }; let at=-1;
  P.hooks.frame.push(t=>{ if(t<at&&at-t<1)return; at=t+.15; const life=on(), out=life&&Arms.out(), sp=life&&special(), free=!E.overlayOpen(); document.body.classList.toggle('thumbs-off',!free);
    if(!free&&open)shut(); text(b('hit'),out?'Swing':'✦'); b('hit').classList.toggle('armed',!!out); text(b('jump'),out?'Step':document.body.classList.contains('glass-on')?'Breath':'Jump'); show(b('guard'),!!out); show(b('kick'),!!out||life&&Foes.hunting()); show(b('arm'),life&&(!sp||out)); text(b('arm'),out?'Put away':'Draw'); show(b('low'),life); b('low').classList.toggle('lit',!!(life&&crouch.on)); show(b('more'),life); if(!sp&&!out)for(const k of WAYS)let_go(k); else if(sp&&sid!==null)steer(); });
  // What is said about the mouse is said about a thumb.
  const thumbs=s=>s.replace(/Left click/g,'The big button').replace(/left click/g,'the big button').replace(/[Rr]ight[- ]click/g,m=>m[0]==='R'?'Guard':'guard').replace(/Move the mouse/g,'Drag a finger').replace(/look round with the mouse/g,'drag to look round').replace(/circles with the mouse/g,'circles with a finger').replace(/Look back and click/g,'Look back and press the big button'), hint=HUD.hint; HUD.hint=m=>hint(m&&thumbs(m));
  Ext.out.Thumbs={lean:()=>v,press,let_go,hit,unhit,special,thumbs};
})();
