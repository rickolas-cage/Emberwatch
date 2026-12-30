// ---- the big jobs ----------------------------------------------------------------------
// Four places nobody robs, and one nobody comes back from. This half is the
// arithmetic: what is known, what has been got ready, what a lantern shows and
// an ear picks up, what the takings fetch, who remembers what, and how close
// the inspector has got.
L.FRESH.heists={eyed:{},prep:{},next:{},done:{},fails:{},ways:{},plan:null,hoard:[],moved:0,notice:0,met:0,posters:[],torn:{},gone:[],hurt:{},mem:{},rival:null,cousins:0,masks:{},pin:null,last:null,best:0,page:null,seized:0,deposit:null,told:{}};
L.heists=(()=>{
  // worth: about what is in there, at the bottom rank. from: how many jobs must be behind you.
  const JOBS={
    weigh:{name:'The Weighing Floor',at:'the Cold Assay',ward:'Underwall',worth:1900,from:0,
      text:'Under the Assay they keep what the city owes, in boxes, on a floor hung from a beam. The floor knows what it weighs. It would like to go on knowing.',
      idea:'Whatever steps on the floor, or leaves it, moves the needle. It moves slowly. Put the same on the tray and it does not move at all.',
      way:{quiet:'Over the roofs, and in at the skylight.',loud:'Through the front with a keg of something.',clever:'In at the front, as the auditor, a day early.'}},
    ball:{name:'The Jubilee',at:'the Great Hall',ward:'Citadel Ward',worth:2300,from:0,
      text:'Everyone who owns a street is dancing on somebody else’s. The Dowager Pell is wearing nine pearls that were nine sisters, if you believe the insurance.',
      idea:'In a borrowed coat nobody looks at your face. They look at whether you run, whether you crouch, and what you say when spoken to.',
      way:{quiet:'Up the garden trellis. She takes them off at ten; they pinch.',loud:'A rope, a chandelier, and a very short speech.',clever:'By the front door, with a card, and take them off her while you dance.'}},
    train:{name:'The Ledger Train',at:'Ferrier’s Yard',ward:'The Long Southing',worth:2600,from:1,
      text:'Once a week the Levy comes up from the outer towns by rail, in bars, behind a carriage of clerks still adding it up. It does not stop for anybody.',
      idea:'There are three ways along a train: through it, over it, and hanging off the side of it. It gets where it is going whether you have finished or not.',
      way:{quiet:'Drop from the road bridge on to the last roof.',loud:'Pull the pins, and let the front of it go on without you.',clever:'With a cap and a ticket punch, through every carriage, politely.'}},
    bank:{name:'The Sleeping Bank',at:'a door in Lower Vaneth',ward:'Lower Vaneth',worth:3200,from:1,
      text:'It has no guards, no shutters and no hours. It has a depositor, who is asleep on everybody else’s money, and has been since before the wall.',
      idea:'It breathes. While the breath goes out, a small noise is part of it. In between, a small noise is a small noise.',
      way:{quiet:'Along the old gallery, in felt, between breaths.',loud:'Ring the far gong. It will go and look. Then it will come back.',clever:'Dress as a teller and fill in the slip. It was trained, once.'}},
    page:{name:'Your Own Page',at:'the Lidless Tower',ward:'Old Vaneth',worth:1800,from:3,
      text:'Inspector Sark has a room at the top of a tower, and a file in the room, and you in the file. Everything she has taken back is in there with it. So is everyone.',
      idea:'The lamp goes round. It never blinks and it never hurries. Everything you have learned is in there somewhere, one floor at a time.',
      way:{quiet:'The drain, the stairs, and the shadows the lamp makes.',loud:'Let everyone out of the cells at once.',clever:'In a constable’s coat, carrying a piece of paper.'}}
  };
  const ORDER=Object.keys(JOBS), WAYS={quiet:'Quietly',loud:'Loudly',clever:'Cleverly'};
  // how: case (stand and watch), talk (somebody who could be persuaded), take (lift
  // it when nobody is looking), wax (a key, for as long as his back is turned), buy (from
  // Mother Sump). at: a hall and a step to one side of it. When: which watches.
  const PREP={
    weigh:{
      rota:{name:'The night shift',how:'case',at:['The Cold Assay',11,13],when:['still'],secs:7,text:'Two on the counting floor, one on the iron walk, and a clerk who never goes home. They turn at the corners. They always turn at the corners.',gives:'Their rounds are chalked on the floor, where only you would look.'},
      coat:{name:'An auditor’s coat',how:'take',at:['The Cold Assay',-15,9],when:['labour','market','ember'],prop:'line',text:'Black, brass buttons, a ruler in the inside pocket. It fits in the way that authority fits.',gives:'You can go in by the front, as the auditor.',opens:'clever'},
      bone:{name:'The yard dog',how:'talk',who:'Gantry the porter',at:['The Cold Assay',-9,16],when:['market','ember'],cost:34,text:'“He likes a marrowbone,” says Gantry. “He would like one with something in it. I would like thirty for not smelling it.”',gives:'The dog on the counting floor sleeps through all of it.'},
      wax:{name:'The auditor’s key',how:'wax',who:'Clerk Pardoe',at:['The Cold Assay',14,6],when:['labour','market'],text:'A long key with a tired face. You have it in wax before the clerk turns round.',gives:'The auditor’s office opens for you. The floor pin is in there.'},
      drains:{name:'The drains plan',how:'buy',cost:55,text:'Drawn by a man who did not come back for it. There is a grating in the engine pit.',gives:'A second way out, under the floor, that no shutter covers.'}},
    ball:{
      card:{name:'A card with a name on it',how:'take',at:['The Great Hall',17,34],when:['labour','market'],prop:'satchel',text:'“The Great Hall requests the pleasure of the Hon. Peregrine Oake-Lisle.” You have never met them. Nor, it turns out, has anyone.',gives:'The usher has you on the list.',opens:'clever'},
      coat:{name:'Evening clothes',how:'take',at:['The Gilded Finch',-9,8],when:['labour','market','ember'],prop:'line',text:'Midnight blue, a mask on a stick, somebody else’s dancing in the knees.',gives:'You start the evening in good standing. Without it, everyone can smell the river.',opens:'clever'},
      maid:{name:'The lady’s maid',how:'talk',who:'Tibby Sallow',at:['The Great Hall',-22,30],when:['ember','labour'],cost:26,text:'“Three clasps,” says Tibby. “She lets go of your hand on the turn. She likes to be asked about the horse. Not the husband. The HORSE.”',gives:'You know what to say to the Dowager, and there is longer on each clasp.'},
      paste:{name:'Nine pearls of paste',how:'buy',cost:85,text:'Fish scale and candle grease. By lamplight, on a neck, for one evening, they are the sisters.',gives:'You leave these in their place, and nobody looks down until spring.'},
      rope:{name:'The lamp boy',how:'talk',who:'Wick the lamp boy',at:['The Great Hall',24,24],when:['market','ember'],cost:22,text:'“It is only the one rope,” says Wick. “It has been only the one rope for years. I have said.”',gives:'The chandelier rope is cut most of the way through already.'}},
    train:{
      table:{name:'The working timetable',how:'case',at:['Ferrier\'s Yard',12,10],when:['labour','market'],secs:7,text:'Two low bridges, one tunnel, one viaduct, and a stretch where the cart road runs alongside for as long as it takes to say so.',gives:'You see what is coming down the line before it arrives.'},
      cap:{name:'An inspector’s cap and punch',how:'take',at:['Ferrier\'s Yard',-13,11],when:['labour','market','ember'],prop:'peg',text:'The cap says TICKETS. The punch makes a small bell-shaped hole in whatever it is given.',gives:'You can walk through the carriages, so long as you ask for tickets.',opens:'clever'},
      pin:{name:'The wheel-tapper',how:'talk',who:'Tapper Moll',at:['Ferrier\'s Yard',-10,17],when:['market','ember','still'],cost:40,text:'“I hit every wheel with a hammer,” says Moll, “and I listen. I could also hit a coupling pin. I would not listen to that.”',gives:'The coupling pins lift in half the time, and the strong carriage’s hatch is on the latch.'},
      wax:{name:'The collector’s key',how:'wax',who:'Collector Brindle',at:['Ferrier\'s Yard',15,3],when:['labour','market'],text:'He keeps it on a ribbon, like a medal. You press it, both sides, and he goes on counting horses.',gives:'The mail and strong carriages unlock from the inside.'},
      barge:{name:'A man with a cart',how:'talk',who:'Old Tamsin Rill',at:['The Southgate Rest',10,9],when:['market','ember'],cost:45,text:'“I will drive beside it as far as the road goes,” says Tamsin. “What falls in the cart falls in the cart.”',gives:'A cart runs alongside for longer, and there is a second way off.'}},
    bank:{
      breath:{name:'Listen at the grating',how:'case',at:['bank',5,4],when:['still','ember'],secs:9,text:'In for four. A stop. Out for five. A stop. You find that you are doing it too.',gives:'You can feel each breath coming.'},
      robe:{name:'A teller’s robe',how:'take',at:['The Moon Archive',-9,10],when:['labour','market','ember'],prop:'line',text:'Bottle green, a hundred years out of use, and it smells of the place. It is the smell that matters.',gives:'The depositor knows that smell, and lets it by.',opens:'clever'},
      book:{name:'A passbook',how:'buy',cost:70,text:'In the name of somebody drowned, with a balance to be proud of. The ink is nearly the right age.',gives:'There is something for the depositor to look at besides you.',opens:'clever'},
      song:{name:'The last teller',how:'talk',who:'Miss Averil Coyne',at:['The Wayhouse',9,8],when:['market','ember','still'],cost:18,text:'She is ninety. She hums it to you twice, and then falls asleep herself, in the middle of the second line.',gives:'Whistle it on the gallery stairs, three times and no more, and it sleeps deeper.'},
      boat:{name:'A boat',how:'talk',who:'Skipper Dunnage',at:['bank',-7,6],when:['still','ember','market'],cost:50,text:'“She is a good boat,” says Dunnage. “She has been a door and a coffin lid and she never complained of either.”',gives:'A boat on the canal, pointing outward.'}},
    page:{
      lamp:{name:'Time the lamp',how:'case',at:['The Northwatch Guild',14,14],when:['still','ember'],secs:9,text:'Eleven seconds round. A little slower past the third floor, where a bearing wants oil and will not be getting it.',gives:'You see where the light will be before it gets there.'},
      coat:{name:'A constable’s coat',how:'take',at:['The Northwatch Guild',-12,9],when:['labour','market','ember'],prop:'line',text:'Heavy, blue, and already sorry. There is a half-eaten pear in the pocket.',gives:'You can walk in with a piece of paper in your hand.',opens:'clever'},
      holm:{name:'What Sergeant Holm owes',how:'talk',who:'Constable Ives, off duty',at:['The Drovers\' Rest',8,8],when:['market','ember','still'],cost:75,text:'“Holm plays bones,” says Ives. “Holm plays bones badly. If somebody were to have his marker, he might leave a gate.”',gives:'The evidence cage is not locked, and the hound has been fed.'},
      line:{name:'Forty yards of line',how:'buy',cost:60,text:'Bell rope. It used to hold up something that mattered.',gives:'A way off the roof.'}}
  };
  const fill=()=>{ const H=S.heists||(S.heists={}), F=L.FRESH.heists; for(const k in F)if(H[k]===undefined)H[k]=JSON.parse(JSON.stringify(F[k])); return H; };
  const H=()=>S.heists&&S.heists.told&&S.heists.mem?S.heists:fill();
  const have=(j,id)=>!!H().prep[j+'.'+id], got=j=>Object.keys(PREP[j]||{}).filter(id=>have(j,id));
  const doneN=()=>ORDER.filter(j=>H().done[j]).length, scale=()=>1+L.rank()*.5;
  const open=j=>doneN()>=JOBS[j].from;
  const cost=q=>Math.round((q.cost||0)*(1+L.rank()*.3));
  const sark=()=>L.clamp(Math.floor(H().notice/17),0,5);
  // What has been changed since you were last there, and because of whom.
  const guard=j=>Math.min(4,(H().fails[j]||0)+(H().done[j]||0)+(sark()>=2?1:0));
  const needs=(j,way)=>way==='clever'?Object.keys(PREP[j]).filter(id=>PREP[j][id].opens==='clever'&&!have(j,id)):[];
  function why(j){ const h=H(); if(!open(j))return 'Finish '+(JOBS[j].from-doneN())+' more of these first.'; if(h.rival&&h.rival.job===j&&S.day<h.rival.day+8)return 'The Quiet Cousins have been. It will be day '+(h.rival.day+8)+' before there is anything in there again.'; if((h.next[j]||0)>S.day)return 'They are still awake about the last time. Leave it until day '+h.next[j]+'.'; if(j==='page'&&h.page)return 'There is no page.'; return ''; }
  function learn(j,id){ const h=H(), k=j+'.'+id; if(h.prep[k])return false; h.prep[k]=S.day; if(!h.eyed[j])h.eyed[j]=S.day; return true; }
  function buy(j,id){ const q=PREP[j][id]; if(have(j,id))return 'had'; if(!L.pay(cost(q),'jobs'))return 'poor'; learn(j,id); return 'ok'; }
  const HANDS=3;
  const fit=c=>!(H().hurt[c.name]>S.day);
  function plan(j,way,crew){ if(why(j))return why(j); if(needs(j,way).length)return 'You have not got what that needs.'; H().plan={job:j,way,crew:crew.filter(n=>S.crew.some(c=>c.name===n&&fit(c))).slice(0,HANDS),day:S.day}; if(!H().eyed[j])H().eyed[j]=S.day; return ''; }
  // ---- what a guard can see and hear. The game draws the beam from the same numbers.
  // d: metres. off: how far from the middle of the look, in radians. lit: 0 to 1.
  // What comes back is how much of a second look they have had, per second; at 1 they are sure.
  const VIEW={reach:11.5,half:.6,edge:1.25};
  function sees({d,off,lit=1,low=false,still=false,reach=VIEW.reach,veil=false}){
    if(veil)return 0; off=Math.abs(off); if(d<1.15)return off<2.3?2.6:.5; if(off>VIEW.edge)return 0;
    const far=reach*(.34+.66*lit)*(low?.74:1), side=off<VIEW.half?1:.3, most=side<1?far*.5:far; if(d>=most)return 0;
    const k=1-d/far; return (.3+2.5*k*k)*side*(low?.62:1)*(still?.6:1)*(.3+.7*lit); }
  // How far a step carries. ground: 1 is boards; carpet is less, iron and coin are more.
  const STEP={still:0,creep:1.3,walk:5.4,run:11};
  const step=(pace,{ground=1,bag=0,quiet=1,hush=false}={})=>hush?0:STEP[pace]*ground*quiet*(1+Math.min(.6,bag*.025));
  const hears=(d,through,r)=>d*(through?1.55:1)<r;
  // ---- the clockwork lock: a pull on one lever turns its wheel and the next one along.
  const cams=(seed,n=4)=>{ const r=L.rng(seed), at=Array(n).fill(0); let k=0; while(at.every(v=>!v)||k<n+2){ pull(at,Math.floor(r()*n)); k++; if(k>40)break; } return at; };
  const pull=(at,i)=>{ at[i]=(at[i]+1)%4; const j=(i+1)%at.length; at[j]=(at[j]+3)%4; return at; };
  const camsWay=start=>{ const n=start.length, q=[start.join('')], from={[q[0]]:null}, goal='0'.repeat(n); for(let i=0;i<q.length;i++){ if(q[i]===goal){ const out=[]; let k=goal; while(from[k]){ out.unshift(from[k][1]); k=from[k][0]; } return out; } for(let m=0;m<n;m++){ const s=pull([...q[i]].map(Number),m).join(''); if(!(s in from)){ from[s]=[q[i],m]; q.push(s); } } } return null; };
  // Three numbers on a forty-mark dial, never two close together.
  const dial=seed=>{ const r=L.rng(seed), a=[]; while(a.length<3){ const v=1+Math.floor(r()*38); if(!a.length||Math.abs(a[a.length-1]-v)>6)a.push(v); } return a; };
  // A thing in one pan, and seven weights to put against it.
  const WEIGHTS=[1,2,3,5,8,13], scales=seed=>7+L.hash(seed,'pan')%22;
  // ---- the paperwork of afterwards
  const CUT=.6;
  const moves=()=>Math.round(150*scale()*(S.flags.sumpkind?1.14:1)*(H().notice>60?.8:1));
  const hoard=()=>H().hoard.reduce((v,q)=>v+q.v,0);
  // One morning at Mother Sump's: she moves a little of it, a link at a time.
  function sell(){ const h=H(); let left=moves()/CUT, out=0, names=[]; while(left>.5&&h.hoard.length){ const q=h.hoard[0], n=Math.min(q.v,left); q.v-=n; left-=n; out+=n; if(!names.includes(q.n))names.push(q.n); if(q.v<1)h.hoard.shift(); } const c=Math.round(out*CUT); if(c){ L.earn(c,'heist'); h.moved+=c; L.note('Mother Sump moved some of it: '+L.listing(names.slice(0,3))+'. '+L.money(c)+' for you.'); } return c; }
  const REMEMBER={
    good:['says it was the best night of their life, and that this is a low bar','has told nobody, in detail, several times','whistles something from that night'],
    hurt:['shows you the scar, and does not say whose idea it was','stands a little further from doors now','remembers which way you ran'],
    left:['has not mentioned it','asks you to say the plan twice'] };
  const mem=(name,k)=>{ const m=H().mem[name]||(H().mem[name]={n:0,hurt:0,last:''}); if(k==='good')m.n++; if(k==='hurt')m.hurt++; m.last=L.pick(REMEMBER[k],L.rng(L.hash(name,k,S.day))); return m; };
  // run: {job,way,out,loot:[{n,v}],alarm,seen,downs,crew:{name:'ok'|'hurt'|'caught'},mask,swap,secs,story}
  function settle(run){ const h=H(), J=JOBS[run.job], lines=[], k=scale(), again=h.done[run.job]||0, den=run.job==='den';
    const crewN=Object.keys(run.crew||{}).length, share=Math.max(.6,1-.08*crewN), f=(den?1:k*(again?.5:1))*share; let sum=0;
    if(run.out){ for(const q of run.loot){ const v=Math.round(q.v*f); if(v<1)continue; sum+=v; h.hoard.push({n:q.n,v,j:run.job}); } if(run.coin){ const c=Math.round(run.coin*k); L.earn(c,'heist'); lines.push(L.money(c)+' in plain coin, which is yours now.'); }
      if(sum)lines.push('Takings worth about '+L.money(sum*CUT)+', once Mother Sump has moved them. She will move about '+L.money(moves())+' a day, and not faster.'); else if(!run.coin&&!(run.job==='page'&&h.page))lines.push('You got out. That is all you got.'); if(crewN&&sum)lines.push('Each of your hands takes their share off the top.'); }
    for(const n in run.crew||{}){ const c=S.crew.find(q=>q.name===n), was=run.crew[n]; if(!c)continue; if(was==='caught'){ S.crew=S.crew.filter(q=>q!==c); h.gone.push({name:c.name,role:c.role,skill:c.skill,loyal:c.loyal,since:c.since,id:c.id,day:S.day,job:run.job}); mem(n,'left'); if(c.loyal<60){ h.notice=Math.min(100,h.notice+9); lines.push(n+' was taken, and will have said your name by now.'); } else lines.push(n+' was taken. They have said nothing, and will be asked again.'); }
      else if(was==='hurt'){ c.loyal=Math.max(0,c.loyal-(run.out?6:14)); h.hurt[n]=S.day+3; mem(n,'hurt'); lines.push(n+' is hurt, and will not work a job with you until day '+(S.day+3)+'.'); } else { c.loyal=Math.min(100,c.loyal+(run.out&&sum?9:2)); mem(n,run.out?'good':'left'); } }
    // What the inspector learns from it.
    let by=den?0:run.out&&!run.alarm&&!run.seen?9:run.alarm?27:16; if(run.swap&&!run.alarm)by=0; if(!den){ if(run.mask&&h.masks[run.mask]){ by+=6; if(by>6)lines.push('That is the second time somebody in '+L.item(run.mask).name+' has done this. The inspector can count to two.'); } if(!run.mask&&(run.seen||run.alarm)&&run.way!=='clever'){ by+=8; lines.push('They saw your face. Somebody is drawing it.'); } }
    h.notice=L.clamp(h.notice+by,0,100); if(run.mask)h.masks[run.mask]=(h.masks[run.mask]||0)+1; if(!den){ h.ways[run.way]=(h.ways[run.way]||0)+1; if(by)L.wanted(J.ward,Math.round(by*1.6)); }
    if(run.alarm&&!den){ h.posters.unshift({day:S.day,job:run.job,mask:run.mask||null,pay:Math.round((40+by*3)*k)}); h.posters.length=Math.min(4,h.posters.length); lines.push('There will be paper up by morning, with a drawing on it.'); }
    if(den){ if(h.rival)h.rival.robbed=S.day; h.cousins=S.day+4; }
    else if(run.out&&(sum||run.coin||run.job==='page')){ h.done[run.job]=again+1; h.next[run.job]=S.day+10; S.counts.heists=(S.counts.heists||0)+1; for(const id in PREP[run.job])if(PREP[run.job][id].how!=='case')delete h.prep[run.job+'.'+id]; delete h.eyed[run.job]; if(!run.alarm&&!run.seen)S.counts.heistclean=(S.counts.heistclean||0)+1; if(!crewN)S.counts.heistalone=(S.counts.heistalone||0)+1; h.best=Math.max(h.best,Math.round(sum*CUT)); }
    else { h.next[run.job]=S.day+(run.out?2:4); if(!run.out){ h.fails[run.job]=(h.fails[run.job]||0)+1; lines.push('They will have changed something by the time you go back. You can, from day '+h.next[run.job]+'.'); } }
    h.plan=null; h.last={job:run.job,day:S.day,out:!!run.out,sum:Math.round(sum*CUT),alarm:!!run.alarm,way:run.way}; L.note(run.out?(sum?'You did '+(den?'the Cousins’ loft':J.name)+', and came out with about '+L.money(sum*CUT)+'.':'You went into '+(den?'the Cousins’ loft':J.at)+' and came out again.'):(den?'The Quiet Cousins':L.cap(J.at))+': '+(run.story||'it did not go well')+'.'); return {lines,sum:Math.round(sum*CUT),by}; }
  // Taking your page back: the end of the inspector's interest.
  function closed(end){ const h=H(), back=h.seized; h.page={day:S.day,end}; h.notice=end==='burn'?0:end==='cousins'?0:12; h.posters=[]; h.torn={}; S.bounty=0; for(const w in S.heat)S.heat[w]=0; const free=h.gone.slice(); h.gone=[]; for(const c of free){ c.loyal=100; if(S.crew.length<6&&!S.crew.some(q=>q.name===c.name))S.crew.push({id:c.id,name:c.name,role:c.role,skill:c.skill,loyal:100,since:S.day}); mem(c.name,'good'); } if(back){ h.hoard.push({n:'what she had taken back',v:back,j:'page'}); h.seized=0; } if(end==='cousins')h.cousins=S.day+60; return {free:free.map(c=>c.name),back}; }
  // ---- every morning
  function morning(){ const h=H(), r=L.rng(L.hash(S.seed,'heists',S.day)); sell(); if(h.deposit&&S.day>=h.deposit.day){ const c=Math.round(h.deposit.n*1.08); L.earn(c,'deposit'); L.note('A wet leather bag on your step, and a slip: “Withdrawal, with interest.” '+L.money(c)+'.'); h.deposit=null; } h.notice=Math.max(0,h.notice-2.2); for(const n in h.hurt)if(h.hurt[n]<=S.day){ delete h.hurt[n]; if(S.crew.some(c=>c.name===n))L.note(n+' can hold a bag again.'); }
    if(h.hoard.length&&h.notice>48&&r()<(h.notice-40)*.004){ const q=h.hoard.pop(); h.seized+=Math.round(q.v); L.note('Northwatch turned over the Back of the Moon. '+L.cap(q.n)+' went away in a blue sack. The inspector signed for it.'); }
    if(!h.rival||S.day>h.rival.day+12){ const late=ORDER.filter(j=>j!=='page'&&open(j)&&h.eyed[j]&&S.day-h.eyed[j]>=8&&!(h.plan&&h.plan.job===j)&&(h.next[j]||0)<=S.day&&S.day>=(h.cousins||0)); if(late.length&&r()<.4){ const j=L.pick(late,r); h.rival={job:j,day:S.day,v:Math.round(JOBS[j].worth*.62*scale()),robbed:0}; delete h.eyed[j]; L.note('Somebody has done '+JOBS[j].name+', at '+JOBS[j].at+'. It was not you. The Quiet Cousins are buying drinks for strangers.'); } else for(const j of late)if(!h.told['late'+j+h.eyed[j]]){ h.told['late'+j+h.eyed[j]]=1; L.note('One of the Quiet Cousins was seen outside '+JOBS[j].at+', counting windows.'); } }
    if(h.rival&&!h.rival.robbed&&S.day===h.rival.day+1)L.note('The Cousins sleep over a bell-founder’s off the Finch, on top of what they took from '+JOBS[h.rival.job].at+'. For eight days or so.');
    const k=sark(); if(!h.page&&k>=1&&!h.told.sark){ h.told.sark=S.day; L.note('Northwatch has made somebody an inspector. Her name is Ondine Sark, and she has asked for a room with a view.'); } else if(!h.page&&k>=3&&!h.told.sark3){ h.told.sark3=S.day; L.note('Inspector Sark has stopped asking what you took. She is asking what you will want next.'); }
    if(!h.told.table&&S.day>=5){ h.told.table=S.day; L.note('Mother Sump has cleared her long table. She says there is work for somebody who can wait. The Back of the Moon, in the south of the city.'); } }
  L.mornings.push(morning);
  const denOpen=()=>{ const v=H().rival; return !!v&&!v.robbed&&S.day<=v.day+9; };
  const n=k=>S.counts[k]||0;
  L.marks.LIST.push(
    ['heist1','Somebody else’s evening','Finish one of the big jobs',()=>n('heists')>=1,120],
    ['heistclean','Nobody was ever there','Finish one with nobody the wiser',()=>n('heistclean')>=1,200],
    ['heistalone','No names, because no one','Finish one with no other hands',()=>n('heistalone')>=1,160],
    ['heistfour','The whole table','Finish all four',()=>['weigh','ball','train','bank'].every(j=>S.heists?.done?.[j]),900],
    ['heistden','The same purse twice','Rob the Quiet Cousins of what they robbed',()=>n('denrobbed')>=1,150],
    ['heistpage','Blank','Take your own page off the inspector’s wall',()=>!!S.heists?.page,1200]);
  return {JOBS,ORDER,WAYS,PREP,HANDS,VIEW,STEP,WEIGHTS,CUT,H,have,got,doneN,scale,open,why,cost,sark,guard,needs,learn,buy,fit,plan,sees,step,hears,cams,pull,camsWay,dial,scales,moves,hoard,sell,mem,settle,closed,morning,denOpen};
})();
