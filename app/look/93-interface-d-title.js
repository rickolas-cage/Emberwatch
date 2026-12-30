// The title: when the city is up, the painted skyline gives way to the real one,
// seen from over the rooftops, and the name stays where it was. Going in lets the
// eye down to the street. The city is running all the while.
const T=LOOK.title={up:false}; let from=0, going=0, h0=0, ground=null, box=L;
const body=document.body.classList, typing_=()=>/INPUT|TEXTAREA|SELECT/.test(document.activeElement?.tagName||'');
// A probe that drives the page is let straight in, and so is somebody whose
// graphics card fell over a moment ago: neither of them asked for a curtain.
const curtain=!navigator.webdriver&&!isTouch||/[?&#]title/.test(location.href);
T.show=(b=L)=>{ box=b;
  if(!box.isConnected)return; T.up=true; box.style.opacity=''; box.classList.add('title'); body.add('title-up'); from=clock.getElapsed(); going=0;
  const menu=document.createElement('nav'); menu.className='tt-menu'; box.appendChild(menu);
  const fill=()=>{ const X=globalThis.EMBER?.life,S=X&&X.state(); menu.innerHTML=(S?'<button data-t="in">Go on, day '+S.day+'</button>':'<button data-t="in">Enter the city</button>'+(X?'<button data-t="life">Begin a life there</button>':''))+'<button data-t="menu">Settings</button>'; menu.querySelector('button').focus({preventScroll:true}); };
  // The lives are read last of all, and on a slow morning the menu is up before they are.
  const known=()=>!!globalThis.EMBER?.life; let had=known(); setTimeout(()=>{ had=known(); fill(); },0); const wait=setInterval(()=>{ if(!T.up||had){ clearInterval(wait); return; } if(known()){ had=true; const second=document.activeElement?.dataset?.t; fill(); if(second==='menu')menu.querySelector('[data-t=menu]').focus({preventScroll:true}); } },120);
  box.addEventListener('click',e=>{ const b=e.target.closest('[data-t]'); if(!b)return; const k=b.dataset.t; if(k==='menu'){ openSettings(true); return; } T.enter(k==='life'); });
};
T.enter=begin=>{ if(!T.up||going)return; going=clock.getElapsed()||.01; openSettings(false); box.classList.add('gone'); if(!begin&&!isTouch)try{ const p=renderer.domElement.requestPointerLock?.(); p?.catch?.(()=>{}); }catch{}
  setTimeout(()=>{ T.up=false; body.remove('title-up'); box.remove(); if(begin)globalThis.EMBER?.life?.UI.begin(); },1500); };
addEventListener('keydown',e=>{ if(!T.up||e.ctrlKey||e.metaKey||e.altKey||typing_())return; const open=settingsEl.classList.contains('open')||puffPanel.classList.contains('open')||strainPanel.classList.contains('open');
  if(!open&&(e.code==='Escape'||e.code==='Space'&&!document.activeElement?.closest?.('.tt-menu'))){ e.preventDefault(); e.stopImmediatePropagation(); T.enter(); return; }
  if(!open&&(e.code==='ArrowDown'||e.code==='ArrowUp')){ const b=[...box.querySelectorAll('.tt-menu button')],i=b.indexOf(document.activeElement); b[(i+(e.code==='ArrowDown'?1:b.length-1))%b.length]?.focus(); e.preventDefault(); } },true);
LIFE_HOOKS.overlay.push(()=>T.up);
// The eye over the rooftops: above wherever you are standing, turned to the keep,
// drifting. On the way in it comes down and turns to face the way you do.
LIFE_HOOKS.late.push(t=>{ if(!T.up)return; const r=activeInterior,x=r?r.outsideX:player.x,z=r?r.outsideZ:player.z; if(!ground||Math.hypot(ground[0]-x,ground[1]-z)>1){ ground=[x,z]; h0=Math.max(terrainAt(x,z),r?0:player.y); }
  const d=going?Math.min(1,(t-going)/1.45):0,k=d*d*(3-2*d),a=t-from,out=Math.atan2(x,z), up=24*(1-k)+CONFIG.eyeHeight*k, sway=Math.sin(a*.07)*.32; const back=14*(1-k), px=x+Math.sin(out+sway*.4)*back,pz=z+Math.cos(out+sway*.4)*back;
  const toKeep=Math.atan2(px,pz)+sway, turn=Math.atan2(Math.sin(yaw-toKeep),Math.cos(yaw-toKeep)); camera.position.set(r&&k>.98?player.x:px,(r&&k>.98?player.y+CONFIG.eyeHeight:h0+up+Math.sin(a*.4)*.25*(1-k)),r&&k>.98?player.z:pz); camera.rotation.y=toKeep+turn*k; camera.rotation.x=.05*(1-k)+pitch*k; skyDome.position.copy(camera.position); starField.position.set(camera.position.x,0,camera.position.z); });
if(curtain&&!sessionStorage.getItem(CONTEXT_RECOVERY_KEY)&&!document.getElementById('gameToast').textContent.startsWith('The renderer recovered'))T.show();
globalThis.EMBER.interface={title:T,hud:LOOK.hud,kit:LOOK.kit,type:LOOK.type,report:LOOK.report};
