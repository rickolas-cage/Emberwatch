// ---- your own rooms ------------------------------------------------------------------------------
// The house itself, its furniture and what can be done with it are Decor's (98-decor). This is
// what a home is for: a bed that ends the day, a chest, the pots, and somebody who waits up.
const Home=(()=>{
  const step=()=>{ const d=S.home&&World.door(S.home); if(d)return [d.x,d.z]; const h=World.halls['The Wayhouse']; return h?[h.x,h.z]:null; };
  let mate=null, back=null, shop=null;
  // The back of a shop is a mat and a chest, whoever owns it.
  function dressShop(d){ const rec=d.rec, D=S.deeds[d.key], g=new THREE.Group(), {box,M,mat}=Prop, x=rec.w/2-.7, z=-rec.d/2+.7, c=Math.cos(rec.ry||0), s=Math.sin(rec.ry||0), at=[rec.cx+x*c+z*s,rec.cz-x*s+z*c]; g.add(box(.92,.46,.54,M.wood,0,.34,0),box(.96,.14,.58,D.up.chest?mat(0x4c5160,{metalness:.5,roughness:.5}):M.dark,0,.63,0),box(.12,.16,.04,mat(0xb99a4a,{metalness:.6,roughness:.4}),0,.5,.3)); g.position.set(at[0],0,at[1]); g.rotation.y=rec.ry||0; scene.add(g); shop=g; back={d,at}; }
  function dress(d){ undress(); const D=S.deeds[d.key], rec=d.rec; if(!D||!rec)return; if(d.kind==='shop'){ dressShop(d); return; } Decor.own(d); company(d); }
  // Whoever shares your roof has a favourite place to stand, which is wherever there is room.
  function company(d){ if(mate){ mate.g.visible=false; mate=null; } if(!S.mate||S.home!==d.key||!Decor.cur)return; const pl=Decor.cur, w=L.decor.walk(pl.sp,pl.R.p); let at=null, best=-1; for(let i=0;i<60;i++){ const x=(L.unit('mate',i)-.5)*(pl.sp.w-1), z=(L.unit('mate2',i)-.5)*(pl.sp.d-1); if(w.at(x,z)!==2)continue; const s=Math.min(2.4,Math.hypot(x,z-(pl.sp.d/2-1.2)))+(L.decor.lanes(pl.sp,pl.R.p).some(l=>L.decor.inside(l,x,z,.2))?-3:0); if(s>best){ best=s; at=[x,z]; } } if(!at)return; const [x,z]=Decor.world(pl,...at), n=World.byName.get(S.mate); const f=Figures.make('home:'+S.mate,{fem:n?n.presentation==='fem':L.unit(S.mate)<.5,robe:0x5a4a6a}); Figures.put(f,x,pl.y,z,Math.atan2(rec_(pl)[0]-x,rec_(pl)[1]-z)); mate=f; mate.at=[x,z]; }
  const rec_=pl=>[pl.rec.insideX,pl.rec.insideZ];
  function undress(){ if(mate){ mate.g.visible=false; mate=null; } if(shop){ scene.remove(shop); shop.traverse(o=>{ if(o.geometry)o.geometry.dispose(); }); shop=null; back=null; } if(Decor.cur&&Decor.cur.mine&&Decor.cur.kind!=='pocket')Decor.leave(); }
  const redress=()=>{ const c=Rooms.current(), pl=Decor.cur; if(pl&&pl.mine){ L.decor.fixtures(pl.key.split('/')[0]); Decor.build(); if(c&&c.own)company(c.d); } else if(c&&c.own)dress(c.d); };
  function offers(d){ const out=[], add=(x,z,r,label,button,act)=>out.push({x,z,r,bias:.4,label,button,act}); if(back&&back.d===d){ add(back.at[0],back.at[1],2,'open the chest','OPEN',()=>Desk.chest(d.key)); return out; }
    if(mate)add(mate.at[0],mate.at[1],2.1,'talk with '+S.mate,'TALK',()=>{ L.like(S.mate,1.2,'home'); const q=Decor.guestLine?.(); say(S.mate+': “'+(q&&Math.random()<.5?q:L.pick(['You smell of the river. Or somebody does.','The rent man came. I said you were dead. He said he knew.','There is bread. Do not ask what it cost.','I heard the bell again last night. I counted you in.','You could stop, you know. We have a table.'],Math.random))+'”',4400); });
    out.push(...Decor.offers()); return out; }
  // What the fixtures do. key: the deed they belong to.
  const fix={
    chest:key=>['open the chest','OPEN',()=>Desk.chest(key)],
    kettle:key=>['see to the kettle','BOIL',()=>Desk.kettle(key)],
    rpress:key=>['press the cured leaf','PRESS',()=>{ const n=L.property.press(key); say(n?n+' '+L.plural(n,'puck')+' of rosin, still soft.':'Three cured leaf to a puck, and there are not three in the chest.',3200); }],
    pot:key=>{ const D=S.deeds[key], ripe=L.property.ripe(key), room=(D.up.pots||0)-(D.pots||[]).length; return [ripe?'cut the ripe leaf':room>0&&L.has('seed')?'plant a seed':'look at the pots','TEND',()=>{ if(ripe){ const n=L.property.harvest(key); say(n+' leaf cut and hung. It will be cured by morning.',3400); } else if(room>0){ const r=L.property.plant(key); say(r==='ok'?'In it goes. Three days.':'Seed is sold at grocers and apothecaries.',2800); } else say('Coming on. '+(D.pots||[]).map(q=>Math.max(0,3-(S.day-q.day))+'d').join(', ')+'.',2600); redress(); }]; }
  };
  // How well you sleep is the bed, and then the room round it.
  // One bed, one night: asked twice while the candle goes out, it is still the one.
  let going=false; P.hooks.overlay.push(()=>going);
  function sleep(key,after,tier=0){ if(going||Dreams.take(key,after,tier))return; going=true; UI.fade(()=>{ going=false; if(!on())return; Street.finish(); Foes.clear('street'); Ext.clearAll('sleep'); const j=key&&L.decor.room(key)?L.decor.judge(key):null; if(key)L.property.dried(key); if(key)S.flags.sleptHome=S.day+1; L.days.sleep(key); if(j&&S.deeds[key]){ const max=L.bloodMax()*(L.graft('coldskin')?.5:1); L.heal(max*(.05*tier+j.comfort*.0028)); L.nerve(4*tier+j.comfort*.16-(j.strange>55?10:0)); } if(key)L.property.dried(key); E.setWatch('labour'); Days.skip(); Toller.away(); Watchmen.clear(); redress(); after&&after(); if(S.over)UI.over(); else { UI.morning(); L.save(); } }); }
  return {step,dress,undress,redress,offers,sleep,fix,company};
})();
// ---- what is within reach of the door you are standing at -----------------------------------------
const Near=(()=>{
  let d=null, at=-1;
  function door(){ if(P.now()-at<.15)return d; at=P.now(); d=null; if(P.interior())return null; let b=3.6*3.6; for(const q of World.list){ const dx=q.x-player.x; if(dx>4||dx<-4)continue; const dz=q.z-player.z, e=dx*dx+dz*dz; if(e<b){ b=e; d=q; } } return d; }
  const shut=q=>{ if(!q||!q.rec||S.deeds[q.key]&&S.deeds[q.key].mode!=='let'||q.venue)return false; if(q.kind==='shop')return !P.shopsOpen(); return q.kind==='cell'&&isStill()&&!(q.vacant&&!S.deeds[q.key]); };
  const locked=()=>{ const q=door(); return shut(q)?q:null; };
  function offers(){ const q=door(); if(!q||UI.isOpen())return []; const out=[], o=(bias,label,button,act)=>out.push({x:q.x,z:q.z,r:3.2,bias,label,button,act});
    for(const J of L.jobs.wants('door',{key:q.key}))o(3,'hand over '+(J.kind==='parcel'?'the parcel':'the goods')+' at '+q.called,'GIVE',()=>L.jobs.did('door',{key:q.key}));
    for(const J of L.jobs.wants('goods',{key:q.key}))if(L.has(J.item,J.n))o(3,'deliver '+J.n+' × '+L.item(J.item).name,'GIVE',()=>L.jobs.did('goods',{key:q.key}));
    if(shut(q)){ if(L.has('picks'))o(.35,'work the lock of '+q.called,'PICK',()=>Locks.begin(q)); else if(L.has('crowbar'))o(.35,'put the crowbar to '+q.called,'FORCE',()=>Locks.force(q)); }
    return out; }
  return {door,locked,offers,shut};
})();
