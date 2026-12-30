// ---- going down ------------------------------------------------------------------------------
// One course at a time stands far out past the houses' rooms, in the same
// stretch of sky they use, and is cut again for the next one. The city sees it
// as a room with a door, so its own prompt and its own way out hold.
const Under=(()=>{
  const {M,box,cyl,glow}=Prop, Looks=P.hooks.rooms, U=L.under, N=U.N, T=2.7, H=3.1, CX=2200, CZ=-600, Y=()=>P.cellPocket.y, OX=CX-N*T/2, OZ=CZ-N*T/2;
  const wx=x=>OX+(x+.5)*T, wz=y=>OZ+(y+.5)*T, tx=x=>Math.floor((x-OX)/T), tz=z=>Math.floor((z-OZ)/T);
  const rec={id:'life-under',name:'the Drains',kind:'cell',purpose:'',cx:CX,cz:CZ,w:N*T,d:N*T,insideX:CX,insideZ:CZ,outsideX:0,outsideZ:0,residents:[],cell:{group:null,folk:[]},cellColliders:[],quietEntry:true};
  let lv=null, live=false, lamp=null, decked=false, field=null, fx=-1, fz=-1, saved=null, busy=false, caches=[], torches=[];
  const grates=[];
  const active=()=>live, dark=()=>live&&S.under&&S.under.oil<=0&&!FX.on('owl');
  // ---- the way in: six grates in the street
  function lay(){ const w=E.market.well, want=[['by the market well',w.x-7,w.z+5],['off Lower Vaneth',-30,-118],['under the west wall',-196,8],['in the Tannery cut',168,-96],['at the New North',-22,262],['by the south road',26,-262]];
    for(const [name,x0,z0] of want){ const [nx,nz]=P.navPlace(x0,z0), [x,z]=clearNear(nx,nz,null,.75,9); const g=Prop.group(cyl(.82,.82,.06,14,M.dark,0,.04,0)); for(let i=-3;i<=3;i++)g.add(box(.07,.07,1.5*Math.sqrt(Math.max(.1,1-(i/3.9)**2)),M.stone,i*.2,.08,0)); const under=cyl(.6,.6,.01,12,glow(0x2f6a55,.55),0,.075,0); g.add(under); g.position.set(x,P.surfaceAt(x,z),z); g.visible=false; scene.add(g); grates.push({name,x,z,g,under}); } }
  function offers(){ if(P.interior())return deep(); for(const q of grates)if(dist(q.x,q.z)<2.6)return [{x:q.x,z:q.z,r:2.6,bias:.5,label:'lift the grate '+q.name,button:'DOWN',act:()=>panel(q)}]; return []; }
  function panel(q){ const oil=()=>L.count('lampoil'); UI.open({id:'grate',small:true,title:'Under the grate',sub:L.cap(q.name),body:()=>'<p>Cold air, and a ladder. The city has been built on top of itself more than once.</p><p>Your lamp burns oil: a can is a minute and a half. You have <b class="pay">'+oil()+'</b> '+L.plural(oil(),'can')+', and a stub. When the light goes, everything down there finds you easier than you find it.</p><p class="dim">The way out of any course is the ladder you came in by. Die down there and what you carried stays where you fell.</p>'+(S.fell?'<p class="odd-t">What you dropped is still on course '+S.fell.depth+'.</p>':'')+U.landings().map(d=>UI.btn((d===1?'Down the ladder':'Take the rope to course '+d)+': '+U.COURSE[d][0],'goDown',String(d),'wide go')).join('')+'<p class="dim">'+(S.deep?'Furthest down: course '+S.deep+', '+U.COURSE[S.deep][0]+'.':'You have never been down.')+' A weapon is a good idea. Ironmongers and saddlers sell them.</p>'}); at=q; }
  let at=null; UI.acts.goDown=d=>{ UI.close(true); go(+d,at); };
  function go(depth,q){ if(busy)return; busy=true; UI.fade(()=>{ busy=false; if(!on())return; if(q){ rec.outsideX=q.x; rec.outsideZ=q.z; } if(!live){ S.under={oil:U.STUB}; start(); } build(depth); P.syncInterior(); },()=>{ busy=false; }); }
  function start(){ live=true; if(!E.doors.includes(rec))E.doors.push(rec); if(!decked){ P.addDeck('life-under',CX,CZ,0,N*T/2,N*T/2,Y()); decked=true; } if(!lamp){ lamp=E.lampLight(0xffb868,1.15,13); scene.add(lamp); E.addLamp(lamp); }
    saved={fog:scene.fog.color.getHex(),dens:scene.fog.density,bg:scene.background?.getHex?.()}; Toller.away(); Foes.clear('street'); }
  function build(depth){
    wipe(); S.under.depth=depth; S.under.seed=L.hash(S.seed,'descent',S.tick,S.counts.dives=(S.counts.dives||0)+1); lv=U.make(S.under.seed,depth); if(S.dug?.day!==S.day)S.dug={day:S.day,n:{}}; lv.worn=S.dug.n[depth]||0; S.dug.n[depth]=lv.worn+1; if(lv.worn)setTimeout(()=>live&&say('Somebody has been through here today, and it was you. There will be less.',3600),2600); S.deep=Math.max(S.deep||0,depth);
    const G=new THREE.Group(), g=lv.g;
    const walls=[]; for(let y=0;y<N;y++)for(let x=0;x<N;x++)if(!g[y][x]){ let by=false; for(let a=-1;a<2;a++)for(let b=-1;b<2;b++)if(g[y+a]?.[x+b])by=true; if(by)walls.push([x,y]); }
    // colliders: runs of wall, joined up
    const cols=[]; const seen=new Set(); for(const [x,y] of walls){ if(seen.has(x+','+y))continue; let x2=x; while(walls.some(q=>q[0]===x2+1&&q[1]===y)&&!seen.has((x2+1)+','+y))x2++; for(let i=x;i<=x2;i++)seen.add(i+','+y); cols.push({box:true,x:(wx(x)+wx(x2))/2,z:wz(y),hw:(x2-x+1)*T/2,hd:T/2,co:1,si:0,r:0}); }
    for(const p of lv.props)if(p.k==='pillar')cols.push({x:wx(p.x),z:wz(p.y),r:.5});
    // the stone, the ladder and all that is only looked at: app/look/58
    { const extra=[], stone=Looks.deep(lv,extra); for(const c of extra)cols.push({x:CX+c.x,z:CZ+c.z,r:c.r}); stone.position.set(CX,Y(),CZ); G.add(stone); }
    rec.cellColliders=cols; rec.cell.group=G; rec.name=U.COURSE[depth][0].replace(/^The /,'the '); rec.purpose=U.COURSE[depth][1]; rec.insideX=wx(lv.start.x); rec.insideZ=wz(lv.start.y);
    // the lamps that are lamps, and the heaps
    torches=lv.torches.map(q=>({x:wx(q.x),z:wz(q.y)-T/2+.56,col:depth>6?0xff7a3a:depth>4||depth===2?0xffb060:0xff9a40}));
    for(const q of torches.slice(0,4)){ const l=E.lampLight(q.col,.62,8); l.position.set(q.x,Y()+1.95,q.z); G.add(l); E.addLamp(l); }
    caches=lv.caches.map(q=>{ const x=wx(q.x),z=wz(q.y),h=Looks.heap(q.k,q.i*31+S.under.seed); h.position.set(x,Y(),z); h.rotation.y=q.k==='niche'||q.k==='stall'?0:L.unit(q.x,q.y,7)*6; G.add(h); return {...q,x,z,h,open:false}; });
    if(S.fell&&S.fell.depth===depth){ const q=lv.caches[Math.floor(lv.caches.length/2)]||lv.start; const x=wx(q.x)+.9,z=wz(q.y)+.5,h=Prop.group(box(.6,.4,.45,M.cloth,0,.2,0),cyl(.1,.16,.16,7,M.cloth,0,.46,0)); h.position.set(x,Y(),z); G.add(h); caches.push({x,z,h,sack:true,open:false}); }
    scene.add(G); for(const f of lv.foes)Foes.spawn({k:f.k,x:wx(0)+f.x*T,z:wz(0)+f.y*T,arena:'under',tough:f.k==='underbell'?1:1+(depth-1)*.05});
    more=P.now()+70; fx=-1; Move.to(rec.insideX,rec.insideZ); player.y=Y(); E.look(Math.atan2(-(CX-rec.insideX),-(CZ-rec.insideZ)),0); Sound.play('drip'); HUD.title(U.COURSE[depth][0],U.COURSE[depth][1],3800); L.save(); Feats.soon(); }
  function wipe(){ Foes.clear('under'); Task.cancel(); if(rec.cell.group){ const G=rec.cell.group; scene.remove(G); G.traverse(o=>{ if(o.isLight){ o.intensity=0; o.visible=false; } if(o.geometry)o.geometry.dispose(); if(o.isInstancedMesh)o.dispose(); }); P.dropLamps(G); rec.cell.group=null; } caches=[]; torches=[]; lv=null; }
  function end(){ if(!live)return; live=false; wipe(); const i=E.doors.indexOf(rec); if(i>=0)E.doors.splice(i,1); if(lamp)lamp.intensity=0; if(saved){ scene.fog.color.setHex(saved.fog); scene.fog.density=saved.dens; if(saved.bg!==undefined)scene.background.setHex(saved.bg); saved=null; } delete S.under; HUD.hint(null); L.save(); }
  // Dying: what you carried stays there, all but the tools.
  function lose(){ if(!live)return; const keep={},left={}; for(const id in S.sat)(L.item(id).cat==='tool'?keep:left)[id]=S.sat[id]; if(Object.keys(left).length)S.fell={depth:S.under.depth,sat:left}; S.sat=keep; end(); }
  // ---- what is where
  const free=(x,z,r=.32)=>{ for(const [a,b] of [[r,0],[-r,0],[0,r],[0,-r]])if(!lv?.g[tz(z+b)]?.[tx(x+a)])return false; return !lv.props.some(p=>Math.hypot(wx(p.x)-x,wz(p.y)-z)<.5+r); };
  function sight(x,z,x2,z2){ if(!lv)return false; const n=Math.ceil(Math.hypot(x2-x,z2-z)/.6); for(let i=1;i<n;i++){ const k=i/n; if(!lv.g[tz(z+(z2-z)*k)]?.[tx(x+(x2-x)*k)])return false; } return true; }
  function toward(x,z){ if(!lv||!field)return null; const a=tx(x),b=tz(z); let best=null,bd=field[b]?.[a]??1e9; if(bd<0)bd=1e9; for(const [i,j] of [[1,0],[-1,0],[0,1],[0,-1]]){ const v=field[b+j]?.[a+i]; if(v>=0&&v<bd){ bd=v; best=[wx(a+i),wz(b+j)]; } } return best; }
  function open(c){ c.open=true; Sense.makeNoise(.5); if(c.sack){ for(const id in S.fell.sat)L.give(id,S.fell.sat[id],{force:true}); S.fell=null; c.h.visible=false; say('Your own sack, wet through. Everything is in it, and something has been counting it.',4200); return; }
    const got=[], r=U.cache(lv,c); if(r.coin){ L.earn(r.coin,'under'); got.push(L.money(r.coin)); } for(const [id,n] of r.items){ const g=L.give(id,n); got.push(L.item(id).name+(g?'':' (too much to carry)')); } for(const s of L.story.did('under',{depth:lv.depth,good:c.good}))got.push(s); c.h.scale.y=.45; Sound.play(got.length?'coin':'drawer'); say(got.length?L.cap(L.listing(got))+'.':L.pick(['Wet cloth.','A shoe, and what was in it.','It has been gone through by something with small hands.'],Math.random),3200); if(lv.depth>2)L.taint(.5); }
  function deep(){ if(!live||!lv||UI.isOpen())return []; const out=[]; for(const c of caches)if(!c.open&&!Task.busy()&&dist(c.x,c.z)<2.3)out.push({x:c.x,z:c.z,r:2.3,bias:.5,label:c.sack?'pick up what you dropped':'search the '+(c.k==='niche'?'tidy dead':c.k==='stall'?'stall':c.k==='chest'?'chest':c.k==='crucible'?'crucible box':c.k==='grate'?'silt':c.k==='sack'?'bundle':'heap'),button:'SEARCH',act:()=>Task.start({label:'Going through it',secs:1.5,noise:.35,sound:'drawer',stay:2,done:()=>open(c)})});
    if(lv.down){ const x=wx(lv.down.x),z=wz(lv.down.y); if(dist(x,z)<2.3)out.push({x,z,r:2.3,bias:.8,label:'climb down to '+U.COURSE[lv.depth+1][0].replace(/^The /,'the '),button:'DOWN',act:()=>go(lv.depth+1,null)}); }
    return out; }
  // Stay long enough and something else finds the way in.
  let more=0; function stray(t){ if(t<more)return; more=t+48+Math.random()*34; if(Foes.list.filter(f=>f.hp>0&&f.arena==='under').length>5+lv.depth)return; const far=lv.rooms.map(q=>[wx(q.cx),wz(q.cy)]).filter(([x,z])=>dist(x,z)>13&&!sight(x,z,player.x,player.z)&&free(x,z)); if(!far.length)return; const [x,z]=L.pick(far,Math.random), k=L.weighted(Object.keys(U.FOES).filter(q=>U.FOES[q].odds&&U.FOES[q].speed&&U.FOES[q].from<=lv.depth),Math.random,q=>U.FOES[q].odds); Foes.spawn({k,x,z,arena:'under',mad:true,tough:1+(lv.depth-1)*.05}).seen=t+20; Sound.play('growl',{x,y:Y()+1,z}); }
  let dripAt=0, warned=0; function tick(t,dt){
    for(const q of grates){ q.g.visible=on()&&!P.interior(); if(q.g.visible)q.under.material.opacity=.4+.16*Math.sin(t*1.4+q.x); }
    if(!live)return; if(busy)return; if(P.interior()!==rec){ if(dist(CX,CZ)<N*T)return; end(); say('Air. It smells of coal, and people, and you had stopped noticing that you liked it.',4200); return; }
    const u=S.under; const air=Looks.airs[lv.depth]; scene.fog.color.setHex(u.oil>0||FX.on('owl')?air:0x030304); scene.fog.density=FX.on('owl')?.03:u.oil>0?.06:.2; scene.background?.setHex?.(air);
    if(!UI.isOpen()){ const was=u.oil; u.oil-=dt; if(u.oil<=0&&L.take('lampoil')){ u.oil=U.OIL; Sound.play('reel'); say('You fill the lamp. '+(L.count('lampoil')||'No')+' '+L.plural(L.count('lampoil'),'can')+' left.',2200); } else if(u.oil<=0&&was>0){ say('The lamp goes out. Everything stops, to listen to that.',3800); Sound.play('heart'); } else if(u.oil<18&&warned!==u.depth&&!L.has('lampoil')){ warned=u.depth; say('The lamp is guttering.',2400); } }
    const lit=u.oil>0||FX.on('owl'), k=u.oil>0?Math.min(1,.45+u.oil/40):.0; lamp.position.set(player.x-facing()[0]*.2,player.y+2.45,player.z-facing()[1]*.2); lamp.intensity=(FX.on('owl')?1.5:.95*k)*(lamp.userData.lampScale||1)*(.94+.06*Math.sin(t*11)+.03*Math.sin(t*23));
    if(!lit)L.nerve(-dt*1.6); if(!UI.isOpen())stray(t); const a=tx(player.x),b=tz(player.z); if((a!==fx||b!==fz)&&lv.g[b]?.[a]){ fx=a; fz=b; field=U.flood(lv.g,a,b); }
    if(t>dripAt){ dripAt=t+2+Math.random()*5; Sound.play('drip',{x:player.x+(Math.random()-.5)*14,y:player.y+2,z:player.z+(Math.random()-.5)*14}); } }
  Arenas.add('under',{free,sight,toward,floor:Y,active,dark});
  const chips=()=>{ if(!live||!S.under||!lv)return []; const o=S.under.oil, c=[['','Course '+lv.depth+', '+U.COURSE[lv.depth][0]]]; c.push([o<18&&!L.has('lampoil')?'bad':'',o>0?'Lamp '+Math.ceil(o)+(L.has('lampoil')?' and '+L.count('lampoil')+' '+L.plural(L.count('lampoil'),'can'):''):'No light']); return c; };
  Ext.clear.push(()=>{ if(!live)return; end(); if(rec.outsideX||rec.outsideZ)Move.to(rec.outsideX,rec.outsideZ); });
  return {active,dark,lay,offers,tick,end,lose,free,sight,toward,go,chips,rec,grates,get lv(){ return lv; },at:(x,y)=>[wx(x),wz(y)],get caches(){ return caches; }};
})();
