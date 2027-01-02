// From the street to the kitchen, and back to the same person.
const CommonTable=(()=>{
  const N=L.neighbours, {btn,acts}=UI, esc=L.esc, state=N.state;
  const hall=id=>VENUES[id].hall, food=id=>L.item(N.tables[id].food).name;
  const ingredient=id=>({bread:'a loaf of bread',onions:'a string of onions',cider:'a flask of cider',rye:'a sack of rye',saltfish:'some salt fish'})[N.tables[id].food];
  const destination=q=>hall(q.id)+' · Common table · Bring '+ingredient(q.id)+' by the end of day '+q.due+'.';
  const leave={label:'Say goodbye',action:P.closeDialogue,leave:true};
  function choice(npc){
    const n=npc.name,s=state();
    if(L.soc.who(n).young||npc.child)return null;
    const speak=(title,line,choices=[])=>P.writeDialogue(npc,title,line,[...choices,leave]);
    const reply=line=>{ L.save(); speak('Between you',line); };
    if(s.kept[n])return {label:'Return the keepsake',action:()=>{
      const [item,line]=N.token(n);
      speak('A familiar shape','You have '+item+'. '+n+' keeps touching the empty pocket.',[
        {label:'“I took it. I’m sorry.”',action:()=>{ if(N.settle(n,false))reply(line+'\n\nThey put it away in a different pocket.'); }}
      ]);
    }};
    if(s.sold[n])return {label:'Make amends for the keepsake',action:()=>{
      const price=N.price(n)+8;
      speak('An empty pocket','“I would have given you money if you’d asked.”\n\nReplacing what you sold costs '+L.money(price)+'.',[
        {label:'Offer '+L.money(price),action:()=>reply(N.repay(n)?N.token(n)[1]+'\n\nThey take the money. The hurt will take longer.':'You come up short.')}
      ]);
    }};
    if(s.invite?.name===n)return {label:'Where are we having supper?',action:()=>speak('Your place is saved',destination(s.invite))};
    if(s.invite||s.ate===S.day||!N.available(n))return null;
    const id=N.table(n);
    return {label:s.meals[n]?'Share supper again':'Ask about supper',action:()=>{
      const opening=s.meals[n]?'“Same bench as last time? I’ll put my coat on it.”':'“I’m going to '+hall(id)+'. There’s room beside me if you bring something for the pot.”';
      speak('A place at the table',opening+'\n\n'+N.tables[id].dish+' at '+hall(id)+'. Bring '+ingredient(id)+' today or tomorrow.',[
        {label:'“Save me a seat.”',action:()=>reply(N.invite(n)?'“Done. Ask for the common table at the counter.”\n\n'+destination(s.invite)+' Look for the green diamond on your map.':'The table has filled up.')}
      ]);
    }};
  }
  // A guest waits in the actual hall. The social layer already keeps a
  // resident off the street while their figure is in a scene.
  // Each watch brings a different regular. Keep the same company until
  // the player steps out, even when the bell rings during conversation.
  const regulars={};
  for(const {name,npc} of World.folk()){
    if(npc.child||npc.stay||npc.activityAnchor||npc.sessionAnchor||npc.shop||L.soc.who(name).young)continue;
    (regulars[N.table(name)]??=[]).push(name);
  }
  function regular(id){
    const names=regulars[id]||[];
    for(let j=0;j<names.length;j++){
      const name=names[(S.day*4+S.watch+j)%names.length];
      if(N.available(name)&&!Circle.peek(name)?.g.visible&&!World.byName.get(name)?.talking)return {id,name};
    }
    return null;
  }
  let guest=null,visited=null;
  function clearGuest(){
    visited=null;
    if(!guest)return;
    if(guest.figure.g.visible&&guest.figure.g.position.x===guest.x)Circle.away(guest.name);
    guest=null;
  }
  Ext.clear.push(clearGuest);
  Ext.fresh.push(clearGuest);
  function meet(room,q){
    const counter=Venues.at[q.id];
    if(!counter||counter.rec!==room||!N.available(q.name)||Circle.peek(q.name)?.g.visible)return;
    const v=World.byName.get(q.name);
    if(!v||counter.host===v)return;
    for(const side of [1,-1])for(const offset of [0,1.6,-1.6]){
      const [x,z]=clearNear(counter.x+side*2,counter.z+offset,room,.48,2.5);
      if(P.colliderBlocked(x,z,.4)||Math.hypot(x-counter.x,z-counter.z)<1.4||
        Math.hypot(x-room.insideX,z-room.insideZ)<1.1)continue;
      const figure=Circle.put(q.name,x,P.surfaceAt(x,z),z,Math.atan2(player.x-x,player.z-z));
      guest={room,x,z,figure,name:q.name,id:q.id};
      return;
    }
  }
  P.hooks.frame.push((t,dt)=>{
    const room=P.interior(),q=on()&&state().invite;
    if(visited&&(!on()||visited!==room||guest&&(!guest.figure.g.visible||guest.figure.g.position.x!==guest.x)))clearGuest();
    if(!room||!on()||Stage.active()||Circle.scene())return;
    if(visited!==room){
      visited=room;
      const id=Object.keys(N.tables).find(k=>Venues.at[k]?.rec===room);
      if(id){
        const visitor=q?.id===id?q:regular(id);
        if(visitor)meet(room,visitor);
      }
    }
    if(!guest)return;
    const {figure,x,z}=guest;
    if(dist(x,z)>6)return;
    const turn=Math.atan2(player.x-x,player.z-z)-figure.g.rotation.y;
    figure.g.rotation.y+=Math.atan2(Math.sin(turn),Math.cos(turn))*Math.min(1,dt*4);
    if(figure.parts.headPivot)figure.parts.headPivot.rotation.x=.045*Math.sin(t*2+figure.phase);
  });
  P.hooks.offers.push(room=>{
    if(!guest||guest.room!==room||!on()||UI.isOpen())return [];
    const {x,z,name,id}=guest;
    const ready=state().invite?.name===name;
    return [{x,z,r:2.5,bias:.6,label:(ready?'join ':'talk to ')+name,button:ready?'SUPPER':'TALK',act:()=>{
      if(!ready&&(!N.available(name)||state().invite||state().ate===S.day)){
        Circle.open(name,'talk',{still:true}); return;
      }
      Desk.open(id); UI.acts.tab('supper');
    }}];
  });
  acts.reachPocket=Pockets.reach;
  for(const id in N.tables)(Desk.MORE[id]||(Desk.MORE[id]=[])).unshift(['supper','Common table']);
  Desk.HALL.supper=id=>{
    const s=state(),q=s.invite,t=N.tables[id];
    let h=Desk.noted()+'<h3>'+esc(t.dish)+'</h3>';
    if(s.ate===S.day)return h+'<p>Your bowl is upside down on the rack. Come back tomorrow.</p>';
    if(!q){
      if(s.credit===S.day)h+=btn('Claim the bowl someone paid for','claimBowl','','go');
      const n=guest?.id===id&&guest.name;
      if(!n||!N.available(n))return h+'<p>“Find somebody who eats here. Ask about supper when you meet them in the street.”</p>';
      return h+'<div class="common-head">'+Circle.face(n)+'<div><b>'+esc(n)+'</b><p>“That seat is free. Can you bring '+esc(ingredient(id))+' for the pot?”</p></div></div>'+
        btn('Talk a while','tableTalk')+' '+btn('Promise to bring '+esc(ingredient(id)),'tablePromise','','go')+
        '<p class="dim">Bring it before the end of tomorrow. They will wait for you.</p>';
    }
    if(q.id!==id)return h+'<p>'+esc(q.name)+' is waiting elsewhere. '+esc(destination(q))+'</p>';
    if(!N.available(q.name))return h+'<p>That seat is empty. Find '+esc(q.name)+' and make things right first.</p>';
    const noFood=!L.has(t.food);
    return h+'<div class="common-head">'+Circle.face(q.name)+'<div><b>'+esc(q.name)+'</b><p>'+esc(t.line)+'</p></div></div>'+
      '<p>For the pot · '+esc(food(id))+' · carrying '+L.count(t.food)+(noFood?' · Try a '+(t.food==='bread'?'baker':'grocer')+'.':'')+'</p>'+
      '<div class="card">'+btn('Stay and eat your fill','sitDown','eat','go',noFood)+'<small>A full meal and a long conversation.</small></div>'+
      '<div class="card">'+btn(esc(t.answer),'sitDown','share','',noFood)+'<small>Half a portion, a closer friendship and a bowl tomorrow at any common table.</small></div>';
  };
  function finish(line){
    if(!line)return;
    Desk.tell(line); L.save(); Desk.redo('page');
  }
  const atDesk=tab=>on()&&UI.isOpen('desk')&&UI.cur.tab===tab;
  acts.tableTalk=()=>{
    if(!atDesk('supper')||guest?.id!==UI.cur.venue)return;
    const n=guest.name; UI.close(); Circle.open(n,'talk',{still:true});
  };
  acts.tablePromise=()=>{
    if(!atDesk('supper')||guest?.id!==UI.cur.venue||!N.invite(guest.name))return;
    finish('“I’ll keep your place.”');
  };
  acts.sitDown=how=>{ if(atDesk('supper'))finish(N.supper(UI.cur.venue,how==='share')); };
  acts.claimBowl=()=>{ if(atDesk('supper')&&N.bowl())finish('A hot bowl, with the good spoon. Somebody remembers.'); };

  const selling=Desk.HALL.sell;
  Desk.HALL.sell=id=>{
    const old=selling(id);
    if(id!=='fence')return old;
    return Object.keys(state().kept).map(n=>'<div class="card"><h4>'+esc(n)+' · '+N.token(n)[0]+'</h4><small>Sell it and you lose your place at their table until you make amends.</small>'+
      btn('Sell for '+L.money(N.price(n)),'sellKeepsake',esc(n))+'</div>').join('')+old;
  };
  acts.sellKeepsake=n=>{
    if(atDesk('sell')&&UI.cur.venue==='fence'&&N.settle(n,true))finish('“It never came through here.” Mother Sump counts out '+L.money(N.price(n))+'.');
  };
  const work=UI.PAGES.work;
  UI.PAGES.work=()=>{
    const s=state(),q=s.invite;
    let h=q?'<div class="card"><h4>Supper with '+esc(q.name)+'</h4><small>'+esc(destination(q))+'</small></div>':'';
    if(s.credit===S.day&&s.ate!==S.day&&!q)h+='<p>A free bowl today at any tavern’s common table.</p>';
    for(const n of [...Object.keys(s.kept),...Object.keys(s.sold)]){
      const help=s.kept[n]?'Return it or sell to Mother Sump at the Back of the Moon.':'Offer '+L.money(N.price(n)+8)+' in restitution.';
      h+='<div class="card"><h4>'+esc(n)+' · '+N.token(n)[0]+'</h4><small>'+help+'</small>'+btn('Mark owner on map','findOwner',esc(n))+'</div>';
    }
    return h+work();
  };
  acts.findOwner=n=>{ if(N.missing(n)){ L.soc.X().find=n; UI.ledger('map'); } };
  const place=()=>{ const q=state().invite; return q&&World.halls[hall(q.id)]; };
  Ext.map.push(()=>{ const d=place(); return d?[[d.x,d.z,'Supper','#64d29d',7]]:[]; });
  Ext.marks.push(()=>{ const d=place(); return d?[[d.x,d.z,0x64d29d,100]]:[]; });
  return {choice};
})();
