// ---- other people's rooms -------------------------------------------------------------
// Going in, going through the drawers, and who wakes.
const Rooms=(()=>{
  let cur=null;                                  // the room you are in: {d, rec, spots, alarm, mode, ...}
  const {epochOf,record,grade,drawer:contents}=L.finds;
  const inBox=(rec,x,z,m=.15)=>{ let dx=x-rec.cx,dz=z-rec.cz; if(rec.ry){ const co=Math.cos(rec.ry),si=Math.sin(rec.ry); [dx,dz]=[dx*co-dz*si,dx*si+dz*co]; } return Math.abs(dx)<rec.w/2-m&&Math.abs(dz)<rec.d/2-m; };
  const NAMES={bed:['under the mattress','LOOK'],chest:['the chest','OPEN'],shelf:['the shelf','LOOK'],table:['the table drawer','OPEN'],hearth:['behind the hearthstone','LOOK'],cask:['behind the cask','LOOK'],counter:['the till','OPEN'],stock:['the stock','LOOK']};
  function kindOf(c,shop){ if(!c.box)return c.r>.6?'table':'cask'; const a=c.hw*2,b=c.hd*2,big=Math.max(a,b),small=Math.min(a,b); if(shop)return big>2&&small>.7?'counter':'stock'; if(big>1.9&&small>1.1)return 'bed'; if(big<1.1)return 'chest'; if(small<.5)return 'shelf'; return big<1.7?'hearth':'table'; }
  function spotsOf(d){ const rec=d.rec, list=[], seen=[]; let cs;
    if(rec.kind==='cell'){ P.ensureCell(rec); cs=rec.cellColliders.slice(4); }
    else { const set=new Set(); for(let x=-rec.w/2;x<=rec.w/2;x+=1.5)for(let z=-rec.d/2;z<=rec.d/2;z+=1.5)for(const c of P.collidersNearPoint(rec.cx+x,rec.cz+z))set.add(c); cs=[...set].filter(c=>!c.wall&&!c.door&&!c.open&&inBox(rec,c.x,c.z,-.1)&&(c.box?Math.max(c.hw,c.hd)<2.6&&Math.min(c.hw,c.hd)>.12:c.r<1.2)); }
    for(const c of cs){ if(seen.some(q=>Math.hypot(q.x-c.x,q.z-c.z)<.7))continue; const k=kindOf(c,d.kind==='shop'); if(k==='cask'&&list.filter(q=>q.k==='cask').length)continue; seen.push(c); list.push({i:list.length,x:c.x,z:c.z,k,r:(c.box?Math.min(c.hw,c.hd):c.r)+1.35}); if(list.length>=6)break; }
    return list; }
  const people=d=>{ if(!d||d.venue||d.vacant&&!S.deeds[d.key]||d.kind==='shop')return 0; const D=S.deeds[d.key]; if(D&&D.mode!=='let')return 0; return D?2:World.householdSize(d.key); };
  function enter(rec){ const d=World.byRec.get(rec); if(!d)return; const own=S.deeds[d.key], still=isStill();
    cur={d,rec,at:P.now(),spots:[],alarm:0,taken:0,woke:0,own:!!own&&own.mode!=='let',mode:'guest',stealth:!!Rooms.breaking};
    if(d.venue){ Venues.dressRoom(d); cur.mode='venue'; return; }
    if(cur.own){ cur.mode='own'; Home.dress(d); return; }
    cur.spots=spotsOf(d); cur.mode=d.kind==='shop'?(P.shopsOpen()?'shop':'burgle'):still?(rec.kind==='cell'&&!Rooms.breaking?'guest':'burgle'):'empty';
    if(cur.mode==='burgle'&&rec.kind==='cell'&&people(d)){ const home=(rec.residents||[]).filter(n=>n.indoors||n.atHome===rec); if(home.length)P.seatHousehold(rec,home); else P.seatFolk(rec); }
    cur.sleepers=cur.mode==='burgle'?sleepers():[]; cur.back=cur.mode==='empty'&&people(d)?32+L.unit(S.seed,S.day,S.watch,d.key)*60:Infinity; cur.warned=false;
    if(cur.stealth&&cur.sleepers.length)say('You ease the door to behind you. '+(cur.sleepers.length===1?'Somebody is asleep in here.':'People are asleep in here.')+' Crouch (C), and go slowly.',5200);
    Rooms.breaking=false; }
  function sleepers(){ const rec=cur.rec, out=[]; for(const f of rec.cell?.folk||[])if(f.g.visible){ out.push({name:f.name,g:f.g,parts:f.parts,pose:f.pose}); f.offer=null; }
    for(const n of rec.residents||[])if(n.atHome===rec&&n.g.visible)out.push({name:n.name,g:n.g,parts:n.parts,npc:n});
    for(const s of out)if(s.parts){ s.parts.headPivot.rotation.x=.62; s.parts.headPivot.rotation.z=.16; } return out; }
  function leave(){ if(!cur)return; const c=cur; cur=null; Task.cancel(); if(c.own)Home.undress(); Venues.leaveRooms(null);
    if(c.taken&&!c.woke){ const seen=Sense.witnesses(18); if(c.mode==='empty'&&seen.length){ Trouble.crime('theft',c.d.ward,10,seen); } else { L.wanted(c.d.ward,3); L.nerve(-3); if(c.taken>1)say('Out, and nobody the wiser until morning.',3600); } } }
  function wake(how){ if(!cur||cur.woke)return; cur.woke=P.now(); const who=cur.sleepers?.[0], d=cur.d; const at=who?{x:who.g.position.x,y:who.g.position.y+1.4,z:who.g.position.z}:null; Sound.play('shout',at);
    for(const s of cur.sleepers||[]){ if(s.pose==='lie'||s.g.rotation.x===-Math.PI/2)s.g.position.y=(cur.rec.kind==='cell'?P.cellPocket.y:0)+.1; s.g.rotation.x=0; if(s.parts){ s.parts.headPivot.rotation.set(-.1,0,0); s.parts.leftArm.rotation.x=-1.3; s.parts.rightArm.rotation.x=-1.5; } }
    const known=!FX.on('veil'), name=who?.name||(d.kind==='shop'?'The keeper':'Whoever lives here');
    say(name+(how==='home'?' comes in at the door and finds you with a hand in the drawer.':' is awake: “'+L.pick(['Who’s there? WATCH!','Thief! Thief in the house!','I can see you. I can SEE you.'],Math.random)+'”')+' Get out.',5200);
    if(known){ Trouble.crime('burglary',d.ward,19,[]); S.bounty+=Math.round(18+L.wardOf(d.ward).wealth*22); for(const n of World.householdNames(d.key)){ L.like(n,-38,'robbed'); L.likeKin(n,-9); } } else L.wanted(d.ward,8);
    L.nerve(-10); Watchmen.alert(d.x,d.z); }
  const rate=()=>FX.on('lull')?0:1;
  function tick(dt){ if(!cur||!cur.sleepers)return;
    if(cur.mode==='burgle'||cur.mode==='empty'){
      for(const s of cur.sleepers){ if(cur.woke)break; const d=dist(s.g.position.x,s.g.position.z), n=Sense.noise(); cur.alarm+=dt*rate()*n*46/(1+d*.55); if(d<1&&!crouch.on)cur.alarm+=dt*14*rate(); }
      if(cur.mode==='burgle'&&cur.d.kind==='shop')cur.alarm+=dt*rate()*Sense.noise()*9;
      if(cur.sleepers.length||cur.d.kind==='shop'){ cur.alarm=Math.max(0,cur.alarm-dt*2.2*(L.crew.has('eyes')?1.6:1)); if(cur.alarm>=100)wake('noise'); }
      if(cur.mode==='empty'&&!cur.woke&&P.now()-cur.at>cur.back){ if(cur.taken||Task.busy()){ wake('home'); } else { say('The door opens. Someone with a basket stops, looks at the number, and looks at you. “Wrong house, love.”',4600); cur.back=Infinity; cur.home=true; } }
      else if(cur.mode==='empty'&&!cur.warned&&P.now()-cur.at>cur.back-(L.crew.has('eyes')?16:7)){ cur.warned=true; Sound.play('pin',{x:cur.rec.insideX,z:cur.rec.insideZ+1,y:player.y+1}); say('Steps outside. A key, looking for its hole.',3200); }
      if(cur.woke&&P.now()-cur.woke>7){ cur.woke=P.now()-4; if(L.hurt(13,'beaten'))Trouble.death('in someone else’s kitchen'); else say(L.pick(['A poker, mostly.','They have found the good poker.','Something iron. You are losing this.'],Math.random),2400); }
    } }
  function rummage(spot){ const d=cur.d, slow=(L.graft('widowhands')?.55:1)*(crouch.on?1.35:1); if(cur.home){ say('They are standing right there.',2400); return; }
    Task.start({label:'Going through '+NAMES[spot.k][0],secs:(1.3+L.unit(d.key,spot.i)*1.5)*slow,noise:crouch.on?.24:.5,sound:'drawer',stay:2.2,done:()=>{
      const rec=record(d.key)||(S.doorDay[d.key]={e:epochOf(d.key),got:[]}); if(rec.got.includes(spot.i))return; const c=contents(d,spot); rec.got.push(spot.i); const got=[...L.story.did('drawer',{ward:d.ward})];
      for(const J of L.jobs.wants('steal',{key:d.key}))if(spot.i===L.hash(J.id)%Math.max(1,cur.spots.length)){ if(L.give(J.item,1,{force:true})){ J.have=true; got.push('the '+L.item(J.item).name+' you were sent for'); } }
      if(c.coin){ L.earn(c.coin,'theft'); got.push(L.money(c.coin)); }
      for(const [id,n] of c.items){ const g=L.give(id,n); if(g){ got.push((g>1?g+' × ':'')+L.item(id).name); if(L.item(id).taint)L.taint(L.item(id).taint); } else got.push(L.item(id).name+', too much to carry'); }
      if(got.length){ if(!cur.taken){ S.counts.houses++; if(d.kind==='shop')S.counts.shops++; L.market.act('theft'); for(const id of L.SHOP_GOODS[d.trade_]||[])S.mk.x[id]=L.clamp(S.mk.x[id]+.03,-1.5,1.7); } cur.taken++; Sound.play('coin'); say(L.cap(L.listing(got))+'.',3400); } else say(L.pick(['String. A key to nothing.','Letters, tied up. You leave them.','Dust, and a child’s tooth in a twist of paper.','Nothing. Somebody has been here before you, or life has.'],Math.random),2800); } }); }
  function offers(rec){ if(!cur||cur.rec!==rec)return []; const d=cur.d, out=[];
    if(cur.mode==='venue')return Venues.roomOffers(d); if(cur.mode==='own')return Home.offers(d);
    const got=record(d.key)?.got||[];
    if(cur.mode==='shop'){ const keeper=d.shop.keeper&&d.shop.keeper.shopKeeping?d.shop.keeper:null; out.push({x:d.shop.frontX,z:d.shop.frontZ,r:3.2,bias:.6,label:'trade with '+d.name,button:'TRADE',act:()=>Desk.shop(d)}); if(!keeper&&!crouch.on)return out; if(!crouch.on)return out; }
    if(cur.mode!=='guest')for(const s of cur.spots)if(!got.includes(s.i)&&!Task.busy())out.push({x:s.x,z:s.z,r:s.r,bias:.2,label:(cur.mode==='shop'?'palm something from ':'go through ')+NAMES[s.k][0],button:NAMES[s.k][1],act:()=>cur.mode==='shop'?palm(d,s):rummage(s)});
    for(const J of L.jobs.wants('plant',{key:d.key}))out.push({x:cur.spots[0]?.x??player.x,z:cur.spots[0]?.z??player.z,r:3,bias:1.5,label:'leave the wrapped thing here',button:'LEAVE',act:()=>Task.start({label:'Putting it where it will be found',secs:2.2,noise:.2,stay:2,done:()=>L.jobs.did('plant',{key:d.key})})});
    if(cur.mode==='burgle')for(const J of L.jobs.wants('spoil',{key:d.key}))out.push({x:cur.spots[0]?.x??player.x,z:cur.spots[0]?.z??player.z,r:4,bias:2,label:'spoil the stock',button:'SPOIL',act:()=>Task.start({label:'Ruining it, thoroughly',secs:4.5,noise:.45,sound:'drawer',stay:2.5,done:()=>{ L.jobs.did('spoil',{key:d.key}); L.taint(1.5); }})});
    return out; }
  function palm(d,spot){ const keeper=d.shop.keeper, seen=!!keeper&&keeper.shopKeeping, hide=.42+(L.graft('thirdhand')?.3:0)+(L.graft('widowhands')?.12:0)+(FX.on('veil')?.6:0)-(seen?.12:-.3)-L.heat(d.ward)/300; const rec=record(d.key)||(S.doorDay[d.key]={e:epochOf(d.key),got:[]}); rec.got.push(spot.i);
    const id=L.pick(L.SHOP_GOODS[d.trade_]||['bread'],Math.random); if(Math.random()<hide){ if(L.give(id,1)){ say('Into your sleeve: '+L.item(id).name+'.',2600); L.nerve(-2); L.market.act('theft',.4); } } else { Sound.play('shout',{x:d.shop.frontX,z:d.shop.frontZ}); say((keeper?keeper.name:'The keeper')+': “Turn that sleeve out. Turn it OUT.”',4200); Trouble.crime('theft',d.ward,13,[]); S.bounty+=9; if(keeper)L.like(keeper.name,-24,'stole'); Watchmen.alert(d.x,d.z); } }
  return {enter,leave,tick,offers,grade,people,record,epochOf,current:()=>cur,spotsOf,contents,wake,breaking:false,NAMES};
})();
// Something that takes a moment, during which you had better stay put.
const Task=(()=>{ let t=null; return {
  start(o){ if(t)return; t={...o,at:P.now(),x:player.x,z:player.z,k:0,next:0}; HUD.task(o.label,0); },
  tick(){ if(!t)return; if(dist(t.x,t.z)>(t.stay||1.2)||P.keys.Space){ this.cancel(); say('You stop.',1400); return; } t.k=(P.now()-t.at)/t.secs; if(t.noise)Sense.makeNoise(t.noise); if(t.sound&&t.k>=t.next){ t.next+=Math.max(.2,1.1/t.secs); Sound.play(t.sound); } HUD.task(t.label,Math.min(1,t.k)); if(t.k>=1){ const done=t.done; t=null; HUD.task(null); done(); } },
  cancel(){ if(!t)return; t=null; HUD.task(null); }, busy:()=>!!t };
})();
// ---- being caught, and dying -----------------------------------------------------------
const Trouble=(()=>{
  function crime(what,ward,by,seen){ if(!L.WARDS[ward])return; L.wanted(ward,by); if(seen.length){ S.bounty+=Math.round(by*.8); const v=seen[0]; L.like(v.name,-14,what); say(v.name+' saw that.',2800); } L.taint(what==='burglary'?.6:.3); if(what!=='grave')L.market.act('theft',.5); }
  function death(why){ if(!S||UI.isOpen('death'))return; Sound.play('toll'); Task.cancel(); Under.lose(); Foes.clear(); Street.finish(); Ext.clearAll('death'); const r=L.days.die(why); const h=World.halls['The Cold Assay'].rec; Move.to(h.insideX,h.insideZ); Toller.away(); Watchmen.clear(); UI.death(why,r); L.save(); }
  function arrest(){ if(UI.isOpen())return; Watchmen.stand(); UI.arrest(); }
  function gaol(){ S.arrests++; L.market.act('arrest'); const hot=L.hotHeld().filter(id=>!(L.graft('gullet')&&L.item(id).cat!=='organ')); for(const id of hot){ delete S.sat[id]; delete S.age[id]; } S.bounty=0; for(const w in S.heat)S.heat[w]=Math.max(0,S.heat[w]-45); L.nerve(-22); Watchmen.clear(); Foes.clear('street'); Street.finish(); Ext.clearAll('gaol');
    const h=World.halls['The Northwatch Guild'].rec; L.days.sleep(null); E.setWatch('labour'); Move.to(h.outsideX,h.outsideZ); L.note('A night in the Northwatch cells. They kept your belt, and '+(hot.length?'everything that was not yours.':'found nothing else to keep.')); }
  return {crime,death,arrest,gaol};
})();
// ---- locks --------------------------------------------------------------------------------
const Locks=(()=>{
  function crack(d,inside){ Sound.play('open'); Rooms.breaking=true; const rec=d.rec; if(!rec)return; if(rec.kind==='cell')E.cells.enter(rec); else { Move.to(rec.insideX,rec.insideZ); } }
  function begin(d){ if(!L.has('picks')&&!L.has('crowbar')){ say('You have nothing to open it with. Any ironmonger sells picks.',3600); return; } UI.lock(d,Rooms.grade(d),ok=>{ if(ok)crack(d); }); }
  function force(d){ L.take('crowbar'); Sound.play('snap'); Sense.makeNoise(1); L.wanted(d.ward,6); Watchmen.alert(d.x,d.z); crack(d); const c=Rooms.current(); if(c)c.alarm=45; }
  return {begin,crack,force};
})();
// ---- pockets -------------------------------------------------------------------------------
const Pockets=(()=>{
  function odds(v){ const g=v.g.position, yaw=v.g.rotation.y, dx=player.x-g.x, dz=player.z-g.z, c=(Math.sin(yaw)*dx+Math.cos(yaw)*dz)/(Math.hypot(dx,dz)||1); return L.clamp(.5-c*.32-Sense.here()*.14+(L.graft('thirdhand')?.27:0)+(FX.on('veil')?.5:0)-L.heat(World.wardHere())/260,.05,.97); }
  const N=L.neighbours;
  const near=v=>!v.child&&on()&&crouch.on&&!P.interior()&&!v.indoors&&!v.talking&&v.g.visible&&
    dist(v.g.position.x,v.g.position.z)<2.4&&N.eligible(v.name)&&P.npcPathClear(player.x,player.z,v.g.position.x,v.g.position.z,.05,true);
  const eyes=v=>Sense.witnesses(16).filter(o=>o!==v);
  const watching=seen=>seen.length?seen[0].name+(seen.length>1?' and '+(seen.length-1)+' more':'')+' watching':'No witnesses in sight';
  const risk=(v,kind)=>L.clamp(odds(v)-(kind==='token'?.19:0),.03,.97);
  let target=null;
  function pick(v){
    if(!near(v)||UI.isOpen())return;
    target=v; v.pauseLeft=Math.max(v.pauseLeft||0,.4);
    const n=v.name, {btn}=UI;
    UI.open({id:'pockets',small:true,title:n,sub:'One reach before the morning bell',closed:()=>{target=null;},body:()=>{
      const seen=eyes(v);
      const line=(kind,label,hint,disabled=false)=>'<div class="card">'+btn(label,'reachPocket',kind,'',disabled)+'<small>'+hint+'</small></div>';
      return '<div class="common-head">'+Circle.face(n)+'<div><b class="'+(seen.length?'down':'up')+'">'+
        L.esc(watching(seen))+
        '</b><p>Odds of slipping past the owner. A witness can still report you.</p></div></div>'+
        line('coin','Lift the purse · '+Math.round(100*risk(v,'coin'))+'%','Loose cinders and sometimes a little extra.')+
        (N.missing(n)?'':line('token','Unfasten '+N.token(n)[0]+' · '+Math.round(100*risk(v,'token'))+'%','Mother Sump pays '+L.money(N.price(n))+'. The owner will miss it.'))+
        line('leave','Slip in 5 cinders','An anonymous gift. They will find it tomorrow.',S.coin<5)+btn('Walk away','close');
    }});
  }
  // A moving crowd can change the odds. Refresh the readout without replacing
  // focused buttons, and always check reach again before charging an attempt.
  let last=0;
  P.hooks.frame.push(t=>{
    if(!target||!UI.isOpen('pockets')||t-last<.2)return;
    last=t;
    if(!near(target)){ UI.close(); say('Out of reach. Nothing taken.'); return; }
    target.pauseLeft=Math.max(target.pauseLeft||0,.4);
    const buttons=UI.body.querySelectorAll('[data-do="reachPocket"]');
    for(const b of buttons)if(b.dataset.a!=='leave')b.textContent=b.textContent.replace(/\d+%$/,Math.round(100*risk(target,b.dataset.a))+'%');
    const seen=eyes(target), label=UI.body.querySelector('.common-head b');
    label.className=seen.length?'down':'up';
    label.textContent=watching(seen);
  });
  function offers(){
    if(!crouch.on||P.interior()||UI.isOpen())return [];
    let best=null,bd=2.4;
    for(const v of E.villagers){
      const d=dist(v.g.position.x,v.g.position.z);
      if(d<bd&&near(v)){bd=d;best=v;}
    }
    return best?[{x:best.g.position.x,z:best.g.position.z,r:2.4,bias:.2,label:'inspect '+best.name+'’s pocket',button:'LOOK',act:()=>pick(best)}]:[];
  }
  function reach(kind){
    const v=target;
    if(!v||!UI.isOpen('pockets'))return;
    if(!near(v)){UI.close();return;}
    const n=v.name, seen=eyes(v), ward=World.wardHere();
    const result=N.reach(n,kind,risk(v,kind),L.wardOf(P.wardAt(v.homeX,v.homeZ)).wealth);
    if(!result)return;
    UI.close();
    if(result==='left'){ say('Five cinders tucked into the lining.'); return; }
    if(result==='caught'){
      Sound.play('shout',{x:v.g.position.x,y:1.6,z:v.g.position.z});
      Trouble.crime('theft',ward,11,seen); v.pauseLeft=0; Watchmen.alert(player.x,player.z);
      say(n+': “That is my pocket. THAT IS MY POCKET.”',3600);
    }else{
      Sound.play('coin');
      if(seen.length)Trouble.crime('theft',ward,7,seen);
      say((result==='taken'?'You took '+N.token(n)[0]+'. Check Work in the ledger.':result)+(seen.length?' '+seen[0].name+' saw you.':''),4200);
    }
    L.save();
  }
  // UI is installed after the street systems.
  return {offers,pick,odds,reach};
})();
