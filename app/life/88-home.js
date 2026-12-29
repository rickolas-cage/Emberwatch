// ---- your own rooms ------------------------------------------------------------------------------
const Home=(()=>{
  let g=null, spots=[];
  const step=()=>{ const d=S.home&&World.door(S.home); if(d)return [d.x,d.z]; const h=World.halls['The Wayhouse']; return h?[h.x,h.z]:null; };
  function dress(d){ undress(); const D=S.deeds[d.key], rec=d.rec; if(!D||!rec)return; spots=[]; g=new THREE.Group(); const y=rec.kind==='cell'?P.cellPocket.y:0; g.position.set(0,y,0); const {box,cyl,M,mat,glow}=Prop, green=mat(0x3d7a42), used=[];
    const spot=(lx,lz)=>{ const free=(x,z)=>{ if(used.some(u=>Math.hypot(u[0]-x,u[1]-z)<.85))return false; if(Math.hypot(x-rec.insideX,z-rec.insideZ)<1.25)return false; return rec.kind==='cell'?!(rec.cellColliders||[]).some(c=>P.colliderContains(c,x,z,.32)):!P.colliderBlocked(x,z,.32); }; for(let r=0;r<5;r+=.3)for(let k=0;k<14;k++){ const a=k/14*6.283, x=rec.cx+lx+Math.cos(a)*r, z=rec.cz+lz+Math.sin(a)*r; if(Math.abs(x-rec.cx)<rec.w/2-.42&&Math.abs(z-rec.cz)<rec.d/2-.42&&free(x,z)){ used.push([x,z]); return [x,z]; } } return [rec.cx,rec.cz]; };
    const hw=rec.w/2-.5, hd=rec.d/2-.5, put=(o)=>g.add(o);
    const list=Rooms.spotsOf(d), bed=list.find(s=>s.k==='bed'); if(bed)spots.push({k:'bed',x:bed.x,z:bed.z,r:2.2}); else { const p=spot(-hw,-hd); spots.push({k:'bed',x:p[0],z:p[1],r:2.2}); put(box(.9,.16,1.8,M.cloth,p[0],.2,p[1])); }
    if(bed&&D.up.bed){ put(box(1.24,.2,1.7,mat(0x7b2f45),bed.x,.6,bed.z+.1)); put(box(1.0,.16,.36,mat(0xe6dcc8),bed.x,.7,bed.z-.7)); }
    { const p=spot(hw,hd*.4); spots.push({k:'chest',x:p[0],z:p[1],r:1.9}); put(box(.92,.46,.54,M.wood,p[0],.34,p[1])); put(box(.96,.14,.58,D.up.chest?mat(0x4c5160,{metalness:.5,roughness:.5}):M.dark,p[0],.63,p[1])); put(box(.12,.16,.04,mat(0xb99a4a,{metalness:.6,roughness:.4}),p[0],.5,p[1]+.3)); }
    for(let i=0;i<(D.up.pots||0);i++){ const p=spot(-hw+i*.95,hd*.7); if(!i)spots.push({k:'pots',x:p[0],z:p[1],r:2.4}); put(cyl(.24,.17,.36,8,mat(0x8c4a30),p[0],.29,p[1])); put(cyl(.21,.21,.03,8,mat(0x2a1c14),p[0],.47,p[1])); const pot=(D.pots||[])[i]; if(pot){ const a=Math.min(1,(S.day-pot.day)/3), h=.16+.62*a; put(cyl(.012,.02,h,5,green,p[0],.47+h/2,p[1])); for(let k=0;k<3+Math.round(a*7);k++){ const l=Prop.mesh(new THREE.ConeGeometry(.045+.03*a,.2+.12*a,4),green,p[0]+Math.cos(k*2.4)*.13*a,.5+h*(.35+.09*k*.8),p[1]+Math.sin(k*2.4)*.13*a); l.rotation.set(Math.sin(k*2.4)*1.1,0,-Math.cos(k*2.4)*1.1); put(l); } if(a>=1)put(Prop.mesh(new THREE.IcosahedronGeometry(.075,0),mat(0xb5813c,{emissive:0x3a1c05}),p[0],.5+h,p[1])); } }
    if(D.up.press){ const p=spot(hw,-hd*.2); spots.push({k:'press',x:p[0],z:p[1],r:1.8}); put(box(.5,.5,.4,M.wood,p[0],.35,p[1])); put(box(.44,.08,.34,M.dark,p[0],.66,p[1])); put(box(.44,.08,.34,M.dark,p[0],.82,p[1])); put(cyl(.03,.03,.5,6,M.dark,p[0],1.05,p[1])); put(box(.5,.05,.05,M.dark,p[0],1.3,p[1])); }
    if(D.up.still){ const p=spot(0,-hd); put(cyl(.3,.34,.6,10,mat(0x9c6436,{metalness:.65,roughness:.35}),p[0],.42,p[1])); put(cyl(.05,.24,.3,10,mat(0x9c6436,{metalness:.65,roughness:.35}),p[0],.86,p[1])); }
    if(D.up.shrine){ const p=spot(-hw,hd*.1); put(box(.5,.7,.3,M.stone,p[0],.45,p[1])); put(box(.05,.22,.05,M.amber,p[0],.92,p[1])); put(box(.24,.4,.05,M.arcane,p[0],1.1,p[1]-.1)); }
    if(D.up.kettle){ const p=spot(hw*.6,-hd); spots.push({k:'kettle',x:p[0],z:p[1],r:1.9}); put(cyl(.34,.4,.12,9,M.stone,p[0],.16,p[1])); put(cyl(.2,.24,.28,9,M.dark,p[0],.5,p[1])); put(cyl(.17,.17,.02,9,glow(0x8fd06a,.85),p[0],.65,p[1])); put(box(.14,.05,.14,glow(0xff7a2a),p[0],.25,p[1])); put(box(.04,1.3,.04,M.dark,p[0]+.32,.75,p[1])); put(box(.36,.04,.04,M.dark,p[0]+.16,1.38,p[1])); }
    if(D.up.cabinet){ const p=spot(-hw*.4,-hd); put(box(.95,1.7,.36,M.wood,p[0],.95,p[1])); const has=id=>S.sat[id]||D.stash?.[id], kinds=Object.keys(L.RELICS).concat(Object.keys(L.DEEP)).sort((a,b)=>!!has(b)-!!has(a)); kinds.slice(0,9).forEach((id,i)=>put(box(.13,.14,.1,has(id)?M.amber:M.dark,p[0]-.27+(i%3)*.27,.5+Math.floor(i/3)*.45,p[1]+.17))); }
    if(D.up.hutch){ const p=spot(hw*.9,hd*.9); put(box(.8,.5,.44,M.wood,p[0],.35,p[1])); S.beetles.slice(0,4).forEach((b,i)=>put(box(.13,.07,.09,mat(b.color,{roughness:.35}),p[0]-.27+i*.18,.65,p[1]+.05,i))); }
    if(D.up.slab){ const p=spot(hw*.2,hd*.1); put(box(1.0,.5,.55,mat(0x868f94,{roughness:.35}),p[0],.35,p[1])); }
    if(S.mate&&S.home===d.key){ const p=spot(hw*.4,-hd*.4), n=World.byName.get(S.mate); spots.push({k:'mate',x:p[0],z:p[1],r:2.2}); const f=Figures.make('home:'+S.mate,{fem:n?.presentation==='fem'||L.unit(S.mate)<.5,robe:0x5a4a6a}); Figures.put(f,p[0],y+.1,p[1],Math.atan2(rec.insideX-p[0],rec.insideZ-p[1])); mate=f; }
    scene.add(g); }
  let mate=null;
  function undress(){ if(g){ scene.remove(g); g.traverse(o=>{ if(o.geometry)o.geometry.dispose(); }); g=null; } if(mate){ mate.g.visible=false; mate=null; } spots=[]; }
  const redress=()=>{ const c=Rooms.current(); if(c&&c.own)dress(c.d); };
  function offers(d){ const D=S.deeds[d.key], out=[]; if(!D)return out; for(const s of spots){ const add=(label,button,act)=>out.push({x:s.x,z:s.z,r:s.r,bias:.4,label,button,act});
      if(s.k==='bed')add('sleep until the Working Watch','SLEEP',()=>sleep(d.key)); else if(s.k==='chest')add('open the chest','OPEN',()=>Desk.chest(d.key)); else if(s.k==='kettle')add('see to the kettle','BOIL',()=>Desk.kettle(d.key)); else if(s.k==='press')add('press the cured leaf','PRESS',()=>{ const n=L.property.press(d.key); say(n?n+' '+L.plural(n,'puck')+' of rosin, still soft.':'Three cured leaf to a puck, and there are not three in the chest.',3200); });
      else if(s.k==='pots'){ const ripe=L.property.ripe(d.key), room=(D.up.pots||0)-(D.pots||[]).length; add(ripe?'cut the ripe leaf':room>0&&L.has('seed')?'plant a seed':'look at the pots','TEND',()=>{ if(ripe){ const n=L.property.harvest(d.key); say(n+' leaf cut and hung. It will be cured by morning.',3400); } else if(room>0){ const r=L.property.plant(d.key); say(r==='ok'?'In it goes. Three days.':'Seed is sold at grocers and apothecaries.',2800); } else say('Coming on. '+(D.pots||[]).map(q=>Math.max(0,3-(S.day-q.day))+'d').join(', ')+'.',2600); redress(); }); }
      else if(s.k==='mate')add('talk with '+S.mate,'TALK',()=>{ L.like(S.mate,1.2,'home'); say(S.mate+': “'+L.pick(['You smell of the river. Or somebody does.','The rent man came. I said you were dead. He said he knew.','There is bread. Do not ask what it cost.','I heard the bell again last night. I counted you in.','You could stop, you know. We have a table.'],Math.random)+'”',4400); }); } return out; }
  function sleep(key,after){ UI.fade(()=>{ Street.finish(); Foes.clear('street'); L.property.dried&&key&&L.property.dried(key); L.days.sleep(key); if(key)L.property.dried(key); E.setWatch('labour'); Days.skip(); Toller.away(); Watchmen.clear(); redress(); after&&after(); if(S.over)UI.over(); else { UI.morning(); L.save(); } }); }
  return {step,dress,undress,redress,offers,sleep};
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
