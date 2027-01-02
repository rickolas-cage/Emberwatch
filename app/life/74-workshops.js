// The five ward workshops. Their clocks belong to the save. Opening the
// ledger or walking into range must never decide the outcome of a dispute.
L.FRESH.workshops={sites:{},history:[],shift:0,pin:null,route:null};
L.workshops=(()=>{
  const sites={
    wick:{title:'The Last Light',trade:'Lamplighting',ward:'The New North',place:'The New Chapel',x:140.3,z:321.85,
      pair:['Thea Longshaw','Rilla Varlow'],supply:'tallow',cat:'light',opens:1,
      issue:'There is one box of candles left. Two lanes have gone dark.',
      sides:['Put the light by the chapel steps. My father broke his wrist coming out of there.','The north gate stays open all night. Do you know how many carts go over that lip?'],
      plans:['Light the steps','Light the gate','Dip a second batch for both lanes'],
      ends:['A line of little flames climbs the chapel steps.','The night carters start leaving pennies in the lamp box.','A string of lights leads from the gate to the steps. Each keeper lights half.'],
      after:['My father walks all the way up without holding my arm now.', 'First night in weeks I haven’t heard a cart tip over.', 'Count the lamps from the gate. My father lights the last one.'],
      lessons:['Trim the wick at an angle. A blunt wick smokes.','Twist three strands together, then dip and cool.','The wind is coming from the wall. Turn the glass before you lift the match.']},
    oven:{title:'The Penny Oven',trade:'Baking',ward:'Cinder Market',place:'The Cinder and Keg',x:34,z:125.05,
      pair:['Mira of the Cinders','Old Vey'],supply:'bread',cat:'food',opens:1,
      issue:'The oven has room for one last bake before the bell.',
      sides:['My market hands paid for their rolls yesterday. Half of them have been up since midnight.','There are six empty bowls behind the Keg. I can stretch the dough if I make it thin.'],
      plans:['Honour the orders','Feed the back lane','Slice a loaf for the lane and bake the rolls'],
      ends:['The last roll goes to a porter asleep beside his barrow.','Six thin rounds cool on the sill. The porters take their custom elsewhere.','They hang a second slate. For every six rolls sold, one loaf goes to the lane.'],
      after:['One porter paid me with a song. Dreadful voice. Lovely song.', 'Vey saved the burnt one for me. My first meal all day.', 'We sold twelve rolls today. Go on, do the sums.'],
      lessons:['Feel the dough spring back under your thumb.','Dust the hearth with flour. If it blackens straight away, wait.','Score the top. Give the loaf a place to open.']},
    wheel:{title:'The Borrowed Wheel',trade:'Wheelwrighting',ward:'South Road',place:'The Southgate Rest',x:-37,z:-209.45,
      pair:['Tess of the Road','Mina Gorse'],supply:'nails',cat:'iron',opens:2,
      issue:'A broken axle has stranded the last cart out of Southgate.',
      sides:['I lent her my wheel for a day. That was a fortnight ago.','There’s a whole cartload of medicine due out west. Let me make one more run.'],
      plans:['Return the wheel','Send the cart west','Fasten a spare rim'],
      ends:['Tess rolls her wheel home. The medicine goes by hand.','The cart leaves at dusk. Tess takes her tools across the road.','Two carts leave together, rattling in perfect time.'],
      after:['See those initials on the hub? My brother cut them before he left.', 'They sent a letter back from the sickroom. Just two words. Thank you.', 'We race each other home now. She cheats on the downhill.'],
      lessons:['Sight down the axle for a bend.','Soak the spokes before driving them home.','Tap the rim. A clear note all the way around means it will hold.']},
    press:{title:'The Night Press',trade:'Printing',ward:'East Wall',place:'The Eastwall Scriptorium',x:216,z:52.55,
      pair:['Hest Wickham','Bryn Cinderhand'],supply:'lampoil',cat:'book',opens:3,
      issue:'Two jobs sit in the press. There is light enough for one.',
      sides:['The apprentices need their letters printed by morning. Most of them share a single page.','I promised the ferryman a hundred notices. His daughter has been missing for three nights.'],
      plans:['Print the letters','Print the notices','Keep the press lit until both are done'],
      ends:['The children trace the alphabet with inky fingers.','Every door in the ward bears the same face.','The new alphabet begins with the girl’s name. Her portrait is on the back.'],
      after:['A boy came in this morning and read the sign over my head.', 'The ferryman came for another stack. His hands were shaking.', 'The children know her face now. They look for her on the walk home.'],
      lessons:['Lay out the letters in reverse.','Roll the ink thin enough to hear it hiss.','Lift the corner before you pull the sheet. Take your time.']},
    loom:{title:'The Red Thread',trade:'Weaving',ward:'West Wall',place:'The Westwall Refuge',x:-223,z:-31.45,
      pair:['Kirra Greenlatch','Esme Ludlow'],supply:'wool',cat:'cloth',opens:4,
      issue:'The refuge has one sound blanket and two cold rooms.',
      sides:['The children sleep beside the shutters. You can see their breath.','I have three night nurses sleeping on bare boards. One’s already coughing.'],
      plans:['Cover the children','Warm the nurses','Weave a second blanket'],
      ends:['Small feet stick out from under a very large blanket.','The nurses draw lots for the warm bed.','Two red blankets hang over the sill to dry. One is a little crooked.'],
      after:['The little ones have built a tent with it. So much for keeping warm.', 'One of the nurses slept through the noon bell. We let her.', 'The crooked one was mine. The children like it better.'],
      lessons:['Follow the red strand through the warp.','Leave a loop at the edge or the cloth will draw in.','Tie off the fringe in pairs and brush it out.']}
  };
  const ids=Object.keys(sites), O=L.soc, state=()=>S.workshops;
  const byWard=Object.fromEntries(ids.map(k=>[sites[k].ward,k]));
  const missing=n=>S.hollow[n]||O.X().gone[n];
  const data=id=>state().sites[id];
  function record(id,line){
    const log=state().history;
    log.unshift({day:S.day,id,line}); log.length=Math.min(log.length,15);
  }
  // Start on the day this life first gets workshops, including older saves.
  function start(){
    const s=state();
    if(s.since)return;
    s.since=S.day;
    for(const id of ids){
      const day=S.day+sites[id].opens-1;
      s.sites[id]={day,due:day+2,plan:null,heard:0,practice:0,stolen:0};
    }
  }
  function phase(id){
    const q=data(id);
    return S.day<q.day?'soon':q.stolen?'short':q.plan===null?'debate':'open';
  }
  function staff(id){
    const q=data(id),p=sites[id].pair;
    if(phase(id)==='soon'||S.watch===2)return [];
    const shift=S.watch===1?1:0;
    if(q.plan===null)return p.filter(n=>!missing(n));
    const i=q.plan===2?shift:q.plan;
    return [p[i],p[1-i]].filter(n=>!missing(n)).slice(0,1);
  }
  function hear(id,i){
    if(![0,1].includes(i)||phase(id)!=='debate'||missing(sites[id].pair[i]))return false;
    data(id).heard|=1<<i;
    return sites[id].sides[i];
  }
  function reply(id,i){
    const s=sites[id],q=data(id);
    if(q.stolen)return 'There’s a hole where our wages were. I can’t ask anyone to work for nothing.';
    if(q.plan===null)return s.sides[i];
    if(q.reunited)return 'First morning back we barely spoke. By noon we were singing the same tune.';
    if(q.plan!==2&&i!==q.plan)return 'You’ll have to ask '+s.pair[q.plan]+'. I took my tools home.';
    return s.after[q.plan];
  }
  function settle(id,plan,auto=false){
    const q=data(id),s=sites[id];
    if(phase(id)!=='debate'||![0,1,2].includes(plan))return false;
    if(!auto){
      if(q.heard!==3||S.watch===2||s.pair.some(missing))return false;
      if(plan===2&&!L.take(s.supply))return false;
      s.pair.forEach((n,i)=>L.like(n,plan===2?9:i===plan?6:-5,plan===2?'broker':i===plan?'side':'passedOver'));
    }
    q.plan=plan; q.settled=S.day; q.auto=auto;
    ties(id,plan);
    const result=(auto?'They decided. ':'You helped decide. ')+s.ends[plan];
    record(id,result);
    if(!auto||state().pin===id)L.note(s.title+'. '+result);
    return result;
  }
  function ties(id,plan){
    const s=sites[id],[a,b]=s.pair;
    // Preserve family, debt, date and marriage ties established elsewhere.
    if(!s.pair.some(missing)){
      const tie=O.ties(a).find(t=>t.name===b)||O.ties(b).find(t=>t.name===a);
      if(!tie||['a rival','a workmate','not speaking'].includes(tie.kind))O.bind(a,b,plan===2?'a workmate':'a rival');
      O.tell(plan===2?'partners':'splitwork',a,b,{by:a,to:b});
    }
  }
  function reconcile(id){
    const q=data(id),s=sites[id];
    if(phase(id)!=='open'||q.plan===2||q.practice<3||S.watch===2||s.pair.some(missing)||!L.take(s.supply))return false;
    q.plan=2; q.reunited=S.day;
    ties(id,2);
    for(const n of s.pair)L.like(n,7,'broker');
    const line=s.pair.join(' and ')+' have agreed to share the work again.';
    record(id,line);L.note(line);
    return line;
  }
  function morning(){
    start();
    const w=state();
    for(const id of ids){
      const q=data(id),s=sites[id], [a,b]=s.pair;
      if(S.day===q.day)record(id,s.issue);
      if(q.plan===null&&S.day>=q.due){
        const together=O.chem(a,b)+L.unit(S.seed,id,'settle')*2>1.35;
        settle(id,missing(a)?1:missing(b)?0:together?2:L.hash(S.seed,id,'side')%2,true);
      }
    }
    // Open workshops exchange supplies each morning. A short till cuts
    // the workshop off until the missing wages are replaced.
    const open=ids.filter(id=>phase(id)==='open'&&sites[id].pair.some(n=>!missing(n)));
    w.route=null;
    if(open.length>=2){
      const i=S.day%open.length, from=open[i], to=open[(i+1)%open.length];
      w.route={from,to};
      record(to,sites[from].title+' sent '+L.item(sites[to].supply).name+'. Extra hands earn four more cinders today.');
    }
  }
  const wages=id=>(data(id).practice>=3?12:6)+(state().route?.to===id?4:0);
  function shift(id){
    const w=state(),q=data(id),crew=staff(id);
    if(w.shift===S.day||phase(id)!=='open'||!crew.length)return false;
    const s=sites[id],step=q.practice,master=step>=3;
    const pay=wages(id);
    w.shift=S.day; q.practice=Math.min(3,step+1);
    L.earn(pay,'work'); L.like(crew[0],3,'apprentice');
    const line=master?'The tools are laid out for you. Today you take the lead.':s.lessons[step];
    if(step===2)L.note('You learned '+s.trade.toLowerCase()+' at '+s.title+'. Future shifts here pay double.');
    return line+' You earn '+L.money(pay)+'.';
  }
  function skim(id){
    const q=data(id);
    if(phase(id)!=='open'||S.watch!==2||q.robbed)return false;
    q.stolen=16; q.robbed=S.day; L.earn(16,'theft');
    const r=state().route;
    if(r&&(r.from===id||r.to===id))state().route=null;
    const keeper=sites[id].pair[q.plan===2?0:q.plan];
    O.tell('lostwages',keeper,null,{by:keeper});
    record(id,'The wage box is empty. Work has stopped.');
    return true;
  }
  function restore(id){
    const q=data(id);
    if(!q.stolen||!L.pay(q.stolen,'restitution'))return false;
    q.stolen=0; record(id,'The wages turned up under the till. Work can resume.'); return true;
  }
  function rate(ward,cat){
    const id=byWard[ward];
    if(!S?.workshops?.sites?.[id]||sites[id].cat!==cat)return 1;
    return phase(id)==='short'?1.15:phase(id)==='open'&&data(id).plan===2?.9:1;
  }
  L.mornings.push(morning);
  return {sites,ids,state,start,phase,data,staff,hear,reply,decide:(id,plan)=>settle(id,plan),reconcile,wages,shift,skim,restore,rate};
})();
