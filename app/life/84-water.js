// ---- a line in the water --------------------------------------------------------------------
const Fishing=(()=>{
  const FALLS=(()=>{ const h=P.wildSites.hall||{x:338,z:-326}, m=Math.hypot(h.x,h.z); return [h.x*(1+137/m),h.z*(1+137/m)]; })();
  let f=null; const line=new THREE.Line(new THREE.BufferGeometry().setAttribute('position',new THREE.BufferAttribute(new Float32Array(18),3)),new THREE.LineBasicMaterial({color:0xcfd6e6,transparent:true,opacity:.55})); line.frustumCulled=false; line.visible=false; scene.add(line);
  const {M,cyl,mat,glow}=Prop; const float=new THREE.Group(); float.add(cyl(.05,.03,.12,6,mat(0xc8402c),0,.05,0),cyl(.05,.05,.04,6,mat(0xe8e0cc),0,.0,0)); float.visible=false; scene.add(float);
  const rod=new THREE.Group(); rod.add(cyl(.012,.026,2.3,6,M.wood,0,1.15,0),cyl(.034,.034,.3,6,M.dark,0,.12,0)); rod.visible=false; scene.add(rod);
  function waterAt(){ const w=E.market.well; if(dist(w.x,w.z)<3.6)return {id:'well',x:w.x,z:w.z,y:.6};
    const [fx,fz]=facing(); for(const q of [5,7,9,3.4]){ const x=player.x+fx*q,z=player.z+fz*q; if(E.waterDepthAt(x,z)>.22)return {id:which(x,z),x,z,y:E.terrainAt(x,z)+E.waterDepthAt(x,z)}; } return null; }
  function which(x,z){ if(Math.hypot(x+340,z-320)<25)return 'pond'; if(Math.hypot(x-382,z-322)<48)return 'mere'; if(Math.hypot(x-FALLS[0],z-FALLS[1])<75)return 'falls'; return 'brook'; }
  function choose(w){ const wid=watchId(), rows=Object.keys(L.FISH).filter(id=>L.FISH[id].water.includes(w)&&(!L.FISH[id].watch||L.FISH[id].watch.includes(wid))&&!(L.FISH[id].one&&S.flags['caught_'+id])); const good=(L.has('goodrod')?1.5:1)*(1+P.rainLevel()*.6)*(FX.on('shoal')?1.5:1);
    return L.weighted(rows,Math.random,id=>L.FISH[id].odds*(L.FISH[id].base>24?good:1)*(L.FISH[id].junk&&FX.on('shoal')?.3:1)); }
  function offers(){ if(f||P.interior()||!(L.has('rod')||L.has('goodrod')))return []; const w=waterAt(); return w?[{x:player.x,z:player.z,r:2,bias:w.id==='well'?0:-1.5,label:'cast a line into '+L.WATERS[w.id]+(L.has('bait')?'':' (no bait)'),button:'FISH',act:()=>begin(w)}]:[]; }
  function begin(w){ const bait=L.has('bait'); if(bait)L.take('bait'); f={w,at:P.now(),bait,x:player.x,z:player.z,state:'wait',next:P.now()+wait(bait),pull:0,got:0,ten:.3}; float.position.set(w.x,w.y,w.z); float.visible=line.visible=rod.visible=true; Sound.play('splash',{x:w.x,y:w.y,z:w.z}); HUD.hint('Wait for the float to go under, then press E. Walk away to give up.'); }
  const wait=b=>(2.5+Math.random()*9)*(b?.6:1.1)*(FX.on('shoal')?.35:1)*(L.graft('bellows')?.75:1);
  function stop(m){ if(!f)return; f=null; float.visible=line.visible=rod.visible=false; HUD.fish(null); HUD.hint(null); if(m)say(m,2600); }
  function key(down){ if(!f)return false; if(down){ if(f.state==='wait'){ Sound.play('reel'); f.next=P.now()+wait(false); f.nibble=true; } else if(f.state==='bite'){ f.state='fight'; f.id=choose(f.w.id); const F=L.FISH[f.id]; f.fight=F.fight*(L.has('goodrod')?.74:1); f.got=.12; f.ten=.34; f.surge=P.now()+1; f.pull=0; HUD.hint('Hold E to reel. Ease off before the line parts.'); } } f.held=down; return true; }
  function tick(t,dt){ if(!f)return; if(dist(f.x,f.z)>1.6||P.interior()||UI.isOpen()){ stop('You wind in.'); return; }
    const bob=f.state==='bite'?-.16+Math.sin(t*22)*.05:f.state==='fight'?-.1+Math.sin(t*9)*.09:Math.sin(t*1.7)*.025; float.position.y=f.w.y+bob;
    if(f.state==='fight'){ float.position.x=f.w.x+Math.sin(t*1.9)*f.fight*.7; float.position.z=f.w.z+Math.cos(t*1.3)*f.fight*.7; }
    if(f.state==='wait'&&t>f.next){ f.state='bite'; f.till=t+1.05+(L.has('goodrod')?.35:0); Sound.play('bite'); Sound.play('splash',{x:f.w.x,y:f.w.y,z:f.w.z}); HUD.hint('Now. E.'); }
    else if(f.state==='bite'&&t>f.till){ f.state='wait'; f.next=t+wait(false); HUD.hint('Gone. It will be back, or its brother.'); }
    else if(f.state==='fight'){ if(t>f.surge){ f.surge=t+.6+Math.random()*1.5; f.pull=(Math.random()<.45?1:.25)*f.fight; }
      f.ten+=dt*(f.held?.34+f.pull*.42:-.5+f.pull*.12); f.ten=Math.max(0,f.ten); f.got+=dt*(f.held?(.27/Math.pow(f.fight,.55))*(1-f.pull*.18):-.045*f.fight); if(f.held&&t%.24<dt)Sound.play('reel');
      HUD.fish({ten:f.ten,got:f.got,pull:f.pull});
      if(f.ten>=1){ Sound.play('snap'); stop('The line parts. It was '+(f.fight>1.4?'something you would have told people about.':'nothing much, you decide.')); return; } if(f.got<=0){ stop('It is off. It was bored of you.'); return; }
      if(f.got>=1){ land(); return; } }
    const p=E.camera.position, yaw=P.yaw(), rx=Math.cos(yaw), rz=-Math.sin(yaw), fx=-Math.sin(yaw), fz=-Math.cos(yaw), bend=f.state==='fight'?f.ten*.5:0; rod.position.set(p.x+rx*.34+fx*.45,p.y-.62,p.z+rz*.34+fz*.45); rod.rotation.set(0,0,0); rod.rotation.order='YXZ'; rod.rotation.y=yaw; rod.rotation.x=-.95-bend; rod.rotation.z=-.06;
    const tip=new THREE.Vector3(0,2.3,0).applyEuler(rod.rotation).add(rod.position), a=line.geometry.attributes.position; for(let i=0;i<6;i++){ const k=i/5, sag=f.state==='fight'?0:Math.sin(k*Math.PI)*.35; a.setXYZ(i,tip.x+(float.position.x-tip.x)*k,tip.y+(float.position.y-tip.y)*k-sag,tip.z+(float.position.z-tip.z)*k); } a.needsUpdate=true; }
  function land(){ const id=f.id, F=L.FISH[id], w=f.w.id; const item=F.organ?'o_'+F.organ:id; stop(); if(id==='purse'){ const c=6+Math.round(Math.random()*34); L.earn(c,'fish'); say('A purse, black with wet: '+L.money(c)+'.',3200); return; }
    if(!L.give(item,1)){ say('A '+F.name+'. You cannot carry it, and let it go. It does not hurry.',3600); return; } if(!F.junk){ (S.flags.landed||(S.flags.landed={}))[id]=1; S.counts.fish++; L.market.act('fish'); L.nerve(4); } if(F.one)S.flags['caught_'+id]=1; if(F.base>(S.best.fish?L.FISH[S.best.fish].base:0)&&!F.junk)S.best.fish=id; Sound.play('splash'); say(F.one?'It comes up without a fight at the end, enormous and pale, and looks at you, and lets you.':'You land '+(/^some|^the /.test(F.name)?'':/^[aeiou]/.test(F.name)?'an ':'a ')+F.name+'. Worth about '+L.money(L.market.value(item))+' today.',4200); if(id==='wellmother')L.taint(10); }
  return {offers,key,tick,stop,active:()=>!!f,waterAt,which,choose};
})();
