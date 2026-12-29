// ---- what is under the ground, and cut into the stones ---------------------------------------
const Graves=(()=>{
  const FRESH=11, {M,mat,cyl}=Prop; const mounds=new Map(), earth=mat(0x2a221b);
  const age=i=>S.graves[i]===undefined?99:S.day-S.graves[i];
  function holds(i){ const r=L.rng(L.hash(S.seed,'grave',i,S.graves[i]??-1)), out=[]; if(r()<.62)out.push(L.weighted(Object.keys(L.RELICS),r,id=>L.RELICS[id].odds)); if(r()<.7)out.push('o_'+L.weighted(Object.keys(L.ORGANS),r,id=>L.ORGANS[id].odds)); if(r()<.28)out.push('o_teeth'); if(r()<.16)out.push('ring'); return {items:out,coin:r()<.4?Math.round(3+r()*22):0,bad:r()<.13}; }
  function mound(i){ if(mounds.has(i))return; const g=World.graves()[i]; if(!g)return; const m=new THREE.Mesh(new THREE.ConeGeometry(.95,.42,7),earth); m.scale.set(.7,1,1.25); m.position.set(g.x,E.terrainAt(g.x,g.z)+.16,g.z+1.15); m.rotation.y=i; scene.add(m); mounds.set(i,m); }
  function sync(){ for(const g of World.graves()){ const dug=age(g.i)<FRESH; if(dug)mound(g.i); const m=mounds.get(g.i); if(m)m.visible=dug; } }
  function dig(g,spell){ const open=()=>{ const h=holds(g.i), got=[]; S.graves[g.i]=S.day; S.counts.graves++; mound(g.i); mounds.get(g.i).visible=true;
      if(h.bad&&!spell){ Sound.play('shout'); if(L.hurt(17,'grave')){ Trouble.death('in a hole you dug yourself'); return; } L.nerve(-16); say('Something in there was not finished. It has your sleeve, and then some of your arm.',5000); }
      if(h.coin){ L.earn(h.coin,'grave'); got.push(L.money(h.coin)); } for(const id of h.items){ if(L.give(id,1))got.push(L.item(id).name); else got.push(L.item(id).name+' (left, too heavy)'); }
      for(const J of L.jobs.wants('grave',{grave:g.i})){ J.have=true; got.push('the ring you were sent for'); }
      L.taint(5); L.nerve(-8); L.market.act('grave'); const seen=Sense.witnesses(26); for(const n of g.kin)L.like(n,seen.length?-26:-7,'grave'); if(seen.length)say(seen[0].name+' is standing very still, looking at you and the spade.',4200); else say(got.length?g.name+' gives up '+L.listing(got)+'.':g.name+' has nothing. Somebody has been before you.',5200); L.note('You opened the '+g.name+' grave.'); L.save(); };
    if(spell){ open(); return; } Task.start({label:'Digging',secs:L.graft('thirdhand')?5.5:8,noise:.5,sound:'dig',stay:2,done:open}); }
  function offers(){ if(P.interior())return []; const c=P.wildSites.graves; if(!c||dist(c.cx,c.cz)>24)return []; const out=[]; const near=World.graves().filter(g=>dist(g.x,g.z)<2.5).sort((a,b)=>dist(a.x,a.z)-dist(b.x,b.z))[0]; if(!near)return out; const g=near;
    for(const J of L.jobs.wants('flowers',{grave:g.i}))out.push({x:g.x,z:g.z,r:2.5,bias:2,label:'lay the foxglove for '+g.name,button:'LAY',act:()=>{ L.jobs.did('flowers',{grave:g.i}); for(const n of g.kin)L.like(n,14,'flowers'); }});
    if(age(g.i)<FRESH)return out; if(L.has('spade')&&!Task.busy())out.push({x:g.x,z:g.z,r:2.5,bias:L.jobs.wants('grave',{grave:g.i}).length?2:-.6,label:'open the grave of '+g.name+(L.graft('gravesight')?' ('+(L.listing(holds(g.i).items.map(id=>L.item(id).name))||'nothing')+')':''),button:'DIG',act:()=>dig(g)}); return out; }
  return {offers,dig,sync,holds,age,FRESH};
})();
const Runes=(()=>{
  const at={}, sprites={};
  const place=(id,x,z)=>{ const [px,pz]=clearNear(x,z,null,.5,7); at[id]=[px,pz]; };
  function lay(){ const w=P.wildSites, find=n=>P.landmarks.find(l=>l.id===n), I=n=>E.interactions.find(q=>q.id===n);
    if(w.hall)place('ash',w.hall.x+2.4,w.hall.z-2); place('water',-340+(-340/467)*21,320+(320/467)*21); if(w.stones){ const s=w.stones.stones[6]; place('stone',s.x+(s.x-w.stones.cx)*.18,s.z+(s.z-w.stones.cz)*.18); }
    const c=find('cathedral-of-hours'); place('hour',c.x-13,c.z-6); const o=find('wild-rain-oath'); place('oath',o.x+3.4,o.z+2.6); const b=find('wild-oathfield'); place('blade',b.x+4,b.z-9); const l=find('wild-lantern-grove'); place('lamp',l.x+2.6,l.z+1.8); const k=find('wild-skywatch'); place('sky',k.x+3,k.z-2.4);
    if(w.graves)place('door',w.graves.door.x+1.9,w.graves.door.z+.6); place('hunger',E.market.well.x+1.9,E.market.well.z+1.7); const n=I('south-marker'); place('name',n.x+1.5,n.z); const a=I('works-anvil'); place('road',a.x-1.6,a.z+1.2);
    for(const id in at){ const {t}=Prop.canvas(64,64,g=>{ g.font='46px "Segoe UI Historic","Noto Sans Runic",serif'; g.textAlign='center'; g.textBaseline='middle'; g.shadowColor='#9d7bff'; g.shadowBlur=9; g.fillStyle='#d9caff'; g.fillText(L.RUNES[id].sign,32,34); }); const s=new THREE.Sprite(new THREE.SpriteMaterial({map:t,transparent:true,opacity:0,depthWrite:false,blending:THREE.AdditiveBlending})); s.scale.setScalar(.75); s.position.set(at[id][0],P.surfaceAt(at[id][0],at[id][1])+.95,at[id][1]); s.visible=false; scene.add(s); sprites[id]=s; } }
  const open=id=>!L.RUNES[id].watch||L.RUNES[id].watch===watchId();
  function tick(t){ for(const id in sprites){ const s=sprites[id], d=dist(at[id][0],at[id][1]), show=on()&&!P.interior()&&open(id)&&!S.runes[id]&&d<15; s.visible=show; if(show)s.material.opacity=L.clamp(1-(d-3)/12,0,1)*(.5+.22*Math.sin(t*2.2)); } }
  function offers(){ if(P.interior())return []; for(const id in at){ if(S.runes[id]||!open(id)||dist(at[id][0],at[id][1])>2.8)continue; return [{x:at[id][0],z:at[id][1],r:2.8,bias:.8,label:'trace the sign cut here',button:'TRACE',act:()=>Task.start({label:'Tracing it with one finger',secs:3.4,noise:.05,stay:1.6,done:()=>learn(id)})}]; } return []; }
  function learn(id){ S.runes[id]=S.day; L.nerve(-6); Sound.play('rune'); const n=Object.keys(S.runes).length; say('The sign is '+L.RUNES[id].name+'. '+(n===1?'You do not know how you know that. One is a letter. Two might be a word.':'That is '+n+' of twelve.'),6000); L.note('You learned a sign: '+L.RUNES[id].name+'.'); L.save(); }
  return {lay,tick,offers,learn,at};
})();
