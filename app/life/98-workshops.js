// The workshops stand outside the halls. Their timber stays on the map
// between lives. Only the stock, shutters and people change with a save.
const Workshops=(()=>{
  const W=L.workshops,{sites,ids,state,data,phase}=W;
  const {box,cyl,mat,glow,group,M}=Prop;
  const brass=mat(0xb98c49,{metalness:.32}), red=mat(0x9a3228), teal=mat(0x235550), paper=mat(0xe2c895);
  const flame=glow(0xffb657), crust=mat(0xc17832), booths={};
  function sign(title){
    const {t}=Prop.canvas(512,88,(g,w,h)=>{
      g.fillStyle='#271714';g.fillRect(0,0,w,h);
      g.strokeStyle='#d6a34d';g.lineWidth=3;g.strokeRect(6,6,w-12,h-12);
      g.font='bold 41px Georgia, serif';g.fillStyle='#ffe196';g.textAlign='center';
      g.fillText(title.toUpperCase(),w/2,58,w-42);
    });
    return Prop.mesh(new THREE.PlaneGeometry(2.04,.35),new THREE.MeshBasicMaterial({map:t}),0,2.27,.515);
  }
  function stall(id){
    const s=sites[id], g=group(), stock=group(), shutter=group(), flags=[], wheel=group();
    const y=P.surfaceAt(s.x,s.z);
    g.position.set(s.x,y,s.z);
    P.addBoxCollider(s.x,s.z,2.04,1.04);
    g.add(box(2,.13,1,M.wood,0,.83,0),box(1.94,.59,.92,M.dark,0,.46,0),sign(s.title),stock,shutter);
    const cloth={wick:teal,oven:red,loom:red,wheel:teal,press:M.slate}[id];
    for(const k of [-1,1]){
      g.add(box(.13,2.55,.13,M.wood,k*.95,1.25,-.39),box(.18,.18,.16,brass,k*.95,2.26,.42));
      const flag=box(.32,.5,.04,k<0?teal:red,k*.72,1.84,-.31); flags.push(flag); g.add(flag);
      const brace=box(.1,1.1,.1,M.wood,k*.94,2.13,-.04); brace.rotation.x=.79;g.add(brace);
    }
    for(let j=-3;j<=3;j++){
      const awning=box(.325,.085,1.4,j%2?cloth:M.linen,j*.325,2.58,0);
      awning.rotation.x=.18;g.add(awning);
    }
    for(let j=0;j<7;j++)g.add(box(.235,.62,.06,M.wood,(j-3)*.26,.46,.47));
    g.add(box(1.96,.09,.08,brass,0,.23,.5),box(2.1,.4,.11,M.dark,0,2.27,.45));
    shutter.add(box(1.9,1.17,.08,M.wood,0,1.49,-.11));
    for(const k of [-1,1]){
      const plank=box(1.99,.12,.06,M.dark,0,1.49,-.03);plank.rotation.z=k*.46;shutter.add(plank);
    }
    const till=group(box(.43,.23,.32,M.dark,0,0,0),box(.46,.045,.36,brass,0,.13,0),box(.064,.1,.04,brass,0,.05,.17));
    till.position.set(.7,1.01,.21);g.add(till);
    if(id==='wick'){
      for(let j=0;j<5;j++){
        const x=j*.30-.72,h=[.46,.77,.55,.9,.63][j];
        stock.add(cyl(.09,.10,h,10,paper,x,.89+h/2,.03),cyl(.008,.057,.16,6,flame,x,.97+h,.03));
      }
    }else if(id==='oven'){
      stock.add(box(1.34,.12,.77,M.wood,-.2,.95,0));
      for(let j=0;j<5;j++){
        const loaf=Prop.mesh(new THREE.SphereGeometry(.22,10,6),crust,j%3*.4-(j<3?.61:.4),1.08,j<3?.18:-.2);
        loaf.scale.set(.8,.63,1);stock.add(loaf);
      }
      stock.add(box(1,.5,.18,M.brick,-.25,1.36,-.36),box(.67,.26,.04,M.dark,-.25,1.3,-.25),box(.6,.085,.05,flame,-.25,1.22,-.22));
    }else if(id==='wheel'){
      wheel.position.set(-.19,1.45,0);
      wheel.add(Prop.mesh(new THREE.TorusGeometry(.5,.064,6,16),M.wood),Prop.mesh(new THREE.TorusGeometry(.55,.023,6,16),brass));
      for(let j=0;j<6;j++){const spoke=box(.045,1,.07,M.wood,0,0,0);spoke.rotation.z=j*Math.PI/6; wheel.add(spoke);}
      const hub=cyl(.102,.102,.25,10,brass,0,0,0);hub.rotation.x=Math.PI/2;wheel.add(hub);stock.add(wheel);
    }else if(id==='press'){
      for(const k of [-1,1])stock.add(box(.095,.98,.13,M.wood,-.2+k*.52,1.38,0));
      stock.add(box(1.26,.14,.22,M.wood,-.2,1.83,0),cyl(.065,.065,.65,8,brass,-.2,1.64,0),
        box(.9,.13,.63,M.dark,-.2,1.29,0),box(.72,.14,.57,paper,-.2,.97,.1),box(.56,.05,.07,brass,-.2,1.97,0));
    }else{
      for(const k of [-1,1])stock.add(box(.08,1.08,.11,M.wood,-.2+k*.61,1.43,0));
      stock.add(box(1.32,.08,.13,M.wood,-.2,1.93,0));
      for(let j=0;j<15;j++)stock.add(box(.061,.84,.04,paper,j*.077-.74,1.47,0));
      for(let j=0;j<6;j++)stock.add(box(1.16,.09,.055,j%3?red:paper,-.2,1.08+j*.096,.05));
    }
    const parcel=group(box(.5,.4,.55,M.wood,0,.2,0),box(.055,.42,.56,brass,0,.2,0));
    parcel.scale.setScalar(.72);parcel.position.set(.7,.896,-.22);g.add(parcel);
    scene.add(g);
    return {g,stock,till,shutter,wheel,flags,parcel,cast:new Map()};
  }
  for(const id of ids)booths[id]=stall(id);

  // Circle owns each likeness. Yield it to supper, a date or a story scene.
  function dismiss(b){
    for(const [n,p] of b.cast)if(p.d.g.position.x===p.x&&p.d.g.position.z===p.z)Circle.away(n);
    b.cast.clear();b.key=null;
  }
  function clear(){ for(const id of ids)dismiss(booths[id]); }
  Ext.clear.push(clear); Ext.fresh.push(clear);
  function staff(id,b,names){
    const s=sites[id];
    for(const n of names){
      const v=World.byName.get(n);
      if(!v||v.talking||v.sessionAnchor||Circle.peek(n)?.g.visible)continue;
      const i=s.pair.indexOf(n), x=s.x+(i===0?-1.55:1.55),z=s.z+.06;
      if(P.colliderBlocked(x,z,.39)||dist(x,z)<.7)continue;
      const d=Circle.put(n,x,P.surfaceAt(x,z),z,i===0?1:-1);
      b.cast.set(n,{x,z,d});
    }
  }
  let lastVoice=-10,lastSpeaker=null;
  function animate(id,b,t,dt,r){
    for(const [n,{x,z,d}] of b.cast){
      if(d.g.position.x!==x||d.g.position.z!==z||!d.g.visible){b.cast.delete(n);continue;}
      const i=sites[id].pair.indexOf(n),angle=r<4?Math.atan2(player.x-x,player.z-z):i===0?1.3:-1.3;
      const delta=angle-d.g.rotation.y;
      d.g.rotation.y+=Math.atan2(Math.sin(delta),Math.cos(delta))*Math.min(1,dt*5);
      const beat=Math.sin(t*2.1+d.phase);
      if(d.parts.headPivot)d.parts.headPivot.rotation.x=.09+beat*.065;
      if(d.parts.rightArm)d.parts.rightArm.rotation.x=-.48+beat*.32;
      if(r<8&&t>lastVoice+9&&(b.cast.size===1||lastSpeaker!==n)&&!UI.isOpen()&&!E.overlayOpen()){
        lastSpeaker=n;
        const line=W.reply(id,i);
        Circle.bark(d.g,line);lastVoice=t;
      }
    }
  }
  P.hooks.frame.push((t,dt)=>{
    const active=on(),outside=active&&!P.interior()&&!Circle.scene()&&!Stage.active();
    for(const id of ids){
      const s=sites[id],b=booths[id],r=dist(s.x,s.z);
      b.g.visible=r<115;
      if(!b.g.visible){ if(b.key)dismiss(b);continue; }
      const q=active&&data(id), part=active?phase(id):'open', shut=part==='soon'||part==='short'||active&&S.watch===2;
      b.shutter.visible=shut; b.stock.visible=!shut; b.till.visible=!shut||part==='open'&&!q.robbed;
      b.parcel.visible=active&&state().route?.to===id&&!shut;
      b.flags.forEach((f,i)=>f.visible=!shut&&(!active||q.plan===null||q.plan===2||q.plan===i));
      if(id==='wheel'&&!shut)b.wheel.rotation.z=Math.sin(t*.75)*.26;
      const close=outside&&r<32&&part!=='soon'&&S.watch!==2;
      const key=close?[S.tick,q.plan,part].join('/'):null;
      if(key!==b.key){ dismiss(b); b.key=key; if(close)staff(id,b,W.staff(id)); }
      if(close)animate(id,b,t,dt,r);
    }
  });

  const {btn,acts}=UI, esc=L.esc;
  const status=id=>{
    const q=data(id);
    switch(phase(id)){
      case 'soon':return 'Arriving on day '+q.day;
      case 'debate':return 'Decision due at dawn on day '+q.due;
      case 'short':return 'Wages missing · closed';
      default:return (q.plan===2?'Partners':sites[id].pair[q.plan]+' runs the stall')+(S.watch===2?' · closed for the night':'');
    }
  };
  const price=id=>{
    const s=sites[id],value=W.rate(s.ward,s.cat);
    return value===1?'':L.CATS[s.cat]+' in '+s.ward+' · '+(value<1?'10% cheaper':'15% dearer');
  };
  const pin=id=>btn(state().pin===id?'Unpin':'Mark on map','workshopPin',id);
  const route=()=>{ const r=state().route;return r?'<p class="up">Today’s delivery · '+sites[r.from].title+' → '+sites[r.to].title+' · Four extra cinders for working there.</p>':''; };
  const pages=()=>route()+ids.map(id=>{
    const s=sites[id],q=data(id);
    return '<div class="card"><h4>'+s.title+' · '+s.ward+'</h4><small>Outside '+s.place+' · '+esc(status(id))+'</small>'+
      '<p>'+esc(q.plan===null?s.issue:q.reunited?'The two keepers now share the bench.':s.ends[q.plan])+'</p>'+
      (price(id)?'<p>'+esc(price(id))+'</p>':'')+
      '<div class="row2">'+pin(id)+'<span>'+s.trade+' · '+(q.practice===3?'Mastered':q.practice+' / 3 shifts')+'</span></div></div>';
  }).join('')+'<h3>Word around town</h3>'+state().history.map(h=>'<p>Day '+h.day+' · '+sites[h.id].title+' · '+esc(h.line)+'</p>').join('');
  UI.TABS.push(['workshops','Workshops']);UI.PAGES.workshops=pages;
  const daybook=UI.PAGES.news;
  UI.PAGES.news=()=>'<p>'+btn('See the five workshops','workshopBook')+'</p>'+route()+daybook();
  acts.workshopBook=()=>UI.ledger('workshops');
  acts.workshopPin=id=>{
    if(!sites[id]||!on())return;
    const w=state(); w.pin=w.pin===id?null:id; L.save();
    if(w.pin)UI.ledger('map');else UI.draw();
  };
  Ext.map.push(()=>ids.map(id=>{
    const s=sites[id],marked=state().pin===id;
    return [s.x,s.z,marked?s.title:'',marked?'#98f4ce':'#e38b4c',marked?8:3];
  }));
  Ext.marks.push(()=>ids.filter(id=>phase(id)==='debate'||state().pin===id).map(id=>{
    const s=sites[id],marked=state().pin===id;return [s.x,s.z,marked?0x94ffbf:0xffbc66,marked?460:24];
  }));
  P.hooks.choices.push(v=>{
    if(!on()||!v||S.hollow[v.name]||L.standing(v.name)<=-45)return [];
    const id=ids.find(k=>sites[k].pair.includes(v.name)&&phase(k)!=='soon');
    if(!id)return [];
    const s=sites[id],i=s.pair.indexOf(v.name);
    return [{label:'Ask about '+s.title,action:()=>{
      const line=W.hear(id,i)||W.reply(id,i);
      L.save();
      P.writeDialogue(v,s.title,line+'\n\nOutside '+s.place+' in '+s.ward+'.',[
        {label:'Mark the workshop',action:()=>{P.closeDialogue();state().pin=id;L.save();UI.ledger('map');}},
        {label:'Say goodbye',action:P.closeDialogue,leave:true}]);
    }}];
  });
  let note='';
  const here=id=>on()&&UI.isOpen('workshop')&&UI.cur.site===id&&!P.interior()&&dist(sites[id].x,sites[id].z)<3.8;
  function panel(id){
    const s=sites[id],q=data(id),night=S.watch===2,part=phase(id);
    let h=note?'<p class="up">'+esc(note)+'</p>':'';
    if(part==='soon')return h+'<p>The joiner’s chalk is still on the timber. Opening on day '+q.day+'.</p>';
    if(part==='short')return h+'<p>A note nailed to the shutter. “Sixteen cinders short. Nobody works until everyone gets paid.”</p><p>'+price(id)+'</p>'+btn('Replace the 16 cinders','workshopReturn',id,'go',S.coin<16);
    if(night){
      h+='<p>The shutters are barred for the Still Hours. Come back after the Still Hours.</p>';
      if(part==='open'&&!q.robbed)h+='<div class="card"><h4>The wage box</h4><p>Taking it stops work and raises prices. Witnesses can report you.</p>'+
        (crouch.on?btn('Steal 16 cinders','workshopSteal',id,'bad'):'<small>Crouch to inspect the catch.</small>')+'</div>';
      return h;
    }
    if(part==='debate'){
      h+='<p>'+s.issue+'</p>';
      for(const [i,n] of s.pair.entries()){
        const heard=(q.heard&(1<<i))!==0, present=W.staff(id).includes(n);
        h+='<div class="common-head">'+Circle.face(n)+'<div><b>'+esc(n)+'</b><p>'+
          (heard?esc(s.sides[i]):present?btn('Hear their side','workshopHear',id+'|'+i):'Away today')+'</p></div></div>';
      }
      if(q.heard===3){
        const have=L.has(s.supply);
        h+=s.plans.map((p,i)=>btn(esc(p),'workshopPlan',id+'|'+i,i===2?'go':'',i===2&&!have)).join(' ')+
          '<p class="dim">The third plan requires 1 × '+esc(L.item(s.supply).name)+' · carrying '+L.count(s.supply)+'. Picking a side leaves the other keeper out of work.</p>';
      }else h+='<small>Hear both sides and decide here, or leave it to the keepers.</small>';
      return h;
    }
    const worker=W.staff(id)[0],pay=W.wages(id);
    h+='<p>'+(q.reunited?'The two keepers now share the bench.':s.ends[q.plan])+'</p><p>'+esc(price(id))+'</p>';
    if(worker)h+='<div class="common-head">'+Circle.face(worker)+'<div><b>'+esc(worker)+'</b><p>'+s.trade+' · '+(q.practice===3?'Mastered':q.practice+' / 3 shifts')+'</p></div></div>'+
      (state().shift===S.day?'<p>You have worked today. Come back after the morning bell.</p>':
        btn('Work a shift · '+L.money(pay),'workshopShift',id,'go')+'<p class="dim">One shift per day across the city. Three here earn master’s pay.</p>');
    if(!worker)h+='<p>The keepers are away.</p>';
    else if(q.plan!==2){
      h+='<p>Once you master the trade, you can ask the keepers to share the bench.</p>';
      if(q.practice===3)h+=btn('Bring them together · 1 × '+esc(L.item(s.supply).name),'workshopReconcile',id,'go',!L.has(s.supply));
    }
    return h;
  }
  function update(id,line){
    note=line||'The situation has changed. Check the notice again.';
    L.save(); UI.draw(true);
  }
  acts.workshopHear=(id,i)=>{ if(here(id)){ W.hear(id,+i);note='';L.save();UI.draw(); } };
  acts.workshopPlan=(id,i)=>{ if(here(id)){ const result=W.decide(id,+i); update(id,result?'The keepers put up a new sign.':false); } };
  acts.workshopReconcile=id=>{ if(here(id))update(id,W.reconcile(id)); };
  acts.workshopShift=id=>{ if(here(id))update(id,W.shift(id)); };
  acts.workshopReturn=id=>{ if(here(id))update(id,W.restore(id)&&'Sixteen cinders back in the box. The shutters can come up again.'); };
  acts.workshopSteal=id=>{
    if(!here(id)||!crouch.on||!W.skim(id))return;
    const seen=Sense.witnesses(16);
    if(seen.length){ Trouble.crime('theft',sites[id].ward,13,seen);Watchmen.alert(player.x,player.z); }
    else L.market.act('theft',.3);
    L.save();UI.close();Sound.play('coin'); say((seen.length?seen[0].name+' saw you. ':'')+'You took the wages. The workshop is closed.',4500);
  };
  function open(id){
    const s=sites[id];note='';
    if(!on()){say(s.title+' · '+s.issue+' Begin a life to join the neighbourhood.',5200);return;}
    UI.open({id:'workshop',site:id,small:true,title:s.title,sub:()=>s.ward+' · '+status(id),body:()=>panel(id)});
  }
  P.hooks.offers.push(room=>{
    if(room||UI.isOpen()||Arenas.here()!=='street')return [];
    const id=ids.find(k=>dist(sites[k].x,sites[k].z)<3.2);
    if(!id)return [];
    const s=sites[id];
    return [{x:s.x,z:s.z,r:3.2,bias:.45,label:s.title,button:'VISIT',act:()=>open(id)}];
  });
  return {booths,open};
})();
Ext.out.Workshops=Workshops;
