// ---- figures the layer adds: keepers in rooms, watchmen in streets -----------------
const Figures=(()=>{
  const made=new Map();
  // Built by the city's own kit, so they are people of the same city.
  function make(name,o={}){ if(made.has(name))return made.get(name); const f=P.folkFigure({name,fem:!!o.fem,child:false,elder:!!o.elder,species:o.species??1,index:0,robe:o.robe??0x3b3444}); made.set(name,f); f.phase=L.unit(name)*6; return f; }
  function put(f,x,y,z,yaw){ f.g.position.set(x,y,z); f.g.rotation.y=yaw; f.g.visible=true; }
  function stride(f,ph,w){ const p=f.parts, a=.62*w; p.leftLeg.rotation.x=Math.sin(ph)*a; p.rightLeg.rotation.x=-Math.sin(ph)*a; p.leftKnee.rotation.x=Math.max(0,Math.cos(ph))*.9*w; p.rightKnee.rotation.x=Math.max(0,-Math.cos(ph))*.9*w; p.leftArm.rotation.x=-Math.sin(ph)*.45*w; if(!f.carry)p.rightArm.rotation.x=Math.sin(ph)*.45*w; }
  return {make,put,stride};
})();
// The people behind the counters of a life. Each stands in a hall of the city.
const VENUES={
  assay: {hall:'The Cold Assay',          name:'Clerk Ansgar Vole', robe:0x59616a,board:'assay', label:'speak to the clerk of the Assay'},
  script:{hall:'The Eastwall Scriptorium',name:'Under-librarian Thessaly',fem:true,robe:0x4b3f6b,board:'script',label:'speak to the under-librarian'},
  watch: {hall:'The Northwatch Guild',    name:'Desk Sergeant Holm', robe:0x2e3c55,board:'watch', label:'speak to the desk sergeant'},
  keg:   {hall:'The Cinder and Keg',      name:'Barkeep Varn',host:true,board:'keg',tavern:true,label:'stand at the bar'},
  south: {hall:'The Southgate Rest',      name:'Ostler Prue Garrick',fem:true,robe:0x5b4330,board:'south',tavern:true,label:'stand at the bar'},
  finch: {hall:'The Gilded Finch',        name:'Madame Oriel Finch',fem:true,robe:0x6d2f4a,board:'finch',tavern:true,label:'stand at the bar'},
  way:   {hall:'The Wayhouse',            name:'Almoner Dorrit',elder:true,robe:0x57523f,board:'way',tavern:true,label:'speak to the almoner'},
  drove: {hall:'The Drovers\' Rest',      name:'Big Hanne',fem:true,robe:0x4d5a3a,board:'drove',tavern:true,label:'stand at the bar'},
  ferr:  {hall:'Ferrier\'s Yard',         name:'Yard Master Croyle',robe:0x453a33,board:'ferr',label:'speak to the yard master'},
  archive:{hall:'The Moon Archive',       name:'Archivist Lysa',host:true,label:'ask the archive about signs'},
  lamps: {hall:'The Lamplighters\' Hall', name:'Wick-warden Isolde',fem:true,robe:0x6a5a2c,label:'speak to the wick-warden'},
  refuge:{hall:'The Westwall Refuge',     name:'Sister Maren',fem:true,robe:0x39495a,label:'ask to be seen to'},
  shrine:{hall:'Pilgrim Shrine',          name:'Pilgrim Sorell',host:true,label:'make an offering'},
  chapel:{hall:'The New Chapel',          name:'Father Anselm Quill',robe:0x26262e,label:'make an offering'},
  throne:{hall:'The Great Hall',          name:'Chamberlain Ash',host:true,label:'ask the chamberlain about deeds'}
};
const Venues=(()=>{
  const at={}, within=(r,p)=>Math.abs(p.x-r.cx)<r.w/2-.3&&Math.abs(p.z-r.cz)<r.d/2-.3;
  // A keeper who lives in the city is found where they are. One whose place turns out to be on
  // the far side of a wall is given a place in the room, like anybody else behind a counter.
  for(const id in VENUES){ const V=VENUES[id], rec=World.halls[V.hall]?.rec; if(!rec)continue;
    const host=V.host?World.byName.get(V.name):null;
    if(host&&within(rec,host.g.position)){ at[id]={rec,x:host.g.position.x,z:host.g.position.z,host}; continue; }
    // Behind the middle of the room, facing the door.
    const [x,z]=clearNear(rec.cx,rec.cz-rec.d*.16,rec,.42,7); at[id]={rec,x,z}; }
  function dress(rec){ for(const id in at){ const q=at[id], V=VENUES[id]; if(q.host)continue; const f=q.f; if(rec===q.rec){ const g=q.f||(q.f=Figures.make(V.name,V)); Figures.put(g,q.x,P.surfaceAt(q.x,q.z),q.z,Math.atan2(q.rec.insideX-q.x,q.rec.insideZ-q.z)); } else if(f&&f.g.visible)f.g.visible=false; } }
  const offers=rec=>{ const out=[]; for(const id in at){ const q=at[id]; if(q.rec!==rec)continue; const p=q.host&&q.host.g.visible&&within(rec,q.host.g.position)?q.host.g.position:q; out.push({x:p.x,z:p.z,r:3.1,bias:.4,label:VENUES[id].label,button:'SPEAK',act:()=>Desk.open(id)}); } return out; };
  // The two back rooms have their own keepers, and their own rooms.
  const rooms={fence:{name:'Mother Sump',fem:true,elder:true,robe:0x3a2a3e,label:'put something on her table'},needle:{name:'Needle',robe:0xb7bec0,label:'sit down on the slab'}};
  function dressRoom(d){ const R=rooms[d.venue], rec=d.rec; P.ensureCell(rec); if(!R.f){ R.f=Figures.make(R.name,R);
      const g=new THREE.Group(), y=P.cellPocket.y; g.position.set(rec.cx,y,rec.cz); const {box,cyl,M,mat,glow}=Prop;
      if(d.venue==='needle'){ const tile=mat(0x76827f,{roughness:.4}), stone=mat(0x8f9a99,{roughness:.3}), stain=mat(0x4a1a18,{roughness:.2}), [wx,wz]=clearRoom(rec,.9,.9), sx=wx-rec.cx, sz=wz-rec.cz; g.add(box(rec.w-.2,.02,rec.d-.2,tile,0,.112,0),box(.86,.1,1.9,stone,sx,.86,sz),box(.6,.7,1.4,tile,sx,.46,sz),box(.5,.012,.8,stain,sx+.06,.915,sz-.2),box(.34,.1,.3,M.cloth,sx,.95,sz-.72),box(.06,.4,.012,stain,sx+.31,.62,sz+.1),cyl(.16,.16,.02,10,M.dark,sx-.85,.125,sz+.2)); for(let i=0;i<9;i++)g.add(box(.05,.03,.24+.1*(i%3),M.dark,sx-.2+i*.05,.93,sz+.62)); for(let i=0;i<6;i++)g.add(cyl(.09,.09,.26,8,new THREE.MeshStandardMaterial({color:[0x9a3b32,0x7d8f4a,0x6a4b8a][i%3],roughness:.15,emissive:[0x2a0806,0x161c06,0x140a22][i%3]}),-rec.w/2+.5,1.0,-1+i*.36)); g.add(box(.3,.06,2.3,M.wood,-rec.w/2+.5,.84,-.1)); Prop.lamp(g,0xbfe6d8,.55,6,.4,2.2,.3); }
      else { const r=L.rng(77); const gold=mat(0xb08a3a,{metalness:.5,roughness:.4}), kit=[M.wood,M.cloth,M.brick,M.dark,gold,mat(0x4d6a74),mat(0x7a3d2c)];
        // shelves on three walls, and what is on them
        for(const [px,pz,len,turn] of [[-rec.w/2+.36,-.7,rec.d-2.6,1],[rec.w/2-.36,-.7,rec.d-2.6,1],[0,-rec.d/2+.36,rec.w-1.6,0]])for(const y0 of [.62,1.22,1.82]){ g.add(turn?box(.36,.05,len,M.wood,px,y0,pz):box(len,.05,.36,M.wood,px,y0,pz)); for(let at=-len/2+.2;at<len/2-.2;at+=.28+r()*.3){ const h=.12+r()*.34, w=.12+r()*.16, m=kit[Math.floor(r()*kit.length)], x=turn?px:px+at, z=turn?pz+at:pz; g.add(r()<.3?cyl(w*.4,w*.55,h,7,m,x,y0+.03+h/2,z):box(w,h,w*1.1,m,x,y0+.03+h/2,z,r()*.8)); } } Prop.lamp(g,0xffb060,.6,5,0,1.9,.4); }
      scene.add(g); R.g=g; R.at=clearRoom(rec,d.venue==='needle'?-.6:0,d.venue==='needle'?.3:-.8); }
    R.g.visible=true; Figures.put(R.f,R.at[0],P.cellPocket.y+.1,R.at[1],Math.atan2(rec.insideX-R.at[0],rec.insideZ-R.at[1])); }
  function clearRoom(rec,lx,lz){ const free=(x,z)=>!(rec.cellColliders||[]).some(c=>P.colliderContains(c,x,z,.3)); for(let r=0;r<4;r+=.3)for(let k=0;k<12;k++){ const x=rec.cx+lx+Math.cos(k/12*6.28)*r,z=rec.cz+lz+Math.sin(k/12*6.28)*r; if(Math.abs(x-rec.cx)<rec.w/2-.5&&Math.abs(z-rec.cz)<rec.d/2-.5&&free(x,z))return [x,z]; } return [rec.cx,rec.cz]; }
  function leaveRooms(rec){ for(const k in rooms){ const R=rooms[k]; if(R.g&&World.venues[k]?.rec!==rec){ R.g.visible=false; R.f.g.visible=false; } } }
  const roomOffers=d=>{ const R=rooms[d.venue]; return R&&R.at?[{x:R.at[0],z:R.at[1],r:2.8,bias:.5,label:R.label,button:'SPEAK',act:()=>Desk.open(d.venue)}]:[]; };
  return {at,dress,offers,dressRoom,leaveRooms,roomOffers,clearRoom};
})();
