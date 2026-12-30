// ---- who decides what is played -------------------------------------------------------------
// Four times a second: where are you, what hour is it, what wants you dead. The
// loudest answer picks the piece. Everything quieter than a piece (how near, how
// deep, how badly it is going) turns the players up and down inside it, so most of
// what you hear change is the same tune with more of the city in it.
// Another part of the layer asks for a piece with Music.mood('pit'), puts it down with
// Music.mood(null), says how badly it is going with Music.feel(0 to 1), and marks a
// moment with Music.sting('win'). If two ask at once, each should say who it is:
// Music.mood('fair',{by:'weather'}) and Music.mood(null,{by:'weather'}).
(()=>{
  const Sc=L.score, st=Music.st, M=()=>S.music;
  const WARDS={'Citadel Ward':'citadel','Cinder Market':'market','Lower Vaneth':'poor','Underwall':'poor','Westreach':'poor','The New North':'walls','West Wall':'walls','The Gates':'walls','The Long Southing':'walls','The Outer Gates':'walls'};
  // How much each piece matters when two want the air.
  const RANK={fair:30,storm:28,love:34,cards:36,glass:36,race:62,chase:50,fight:56,toller:60,pit:70,giant:72,heist_calm:66,heist_alarm:67,dream:80,opening:90}, HOW={fight:'beat',chase:'beat',heist_alarm:'beat',pit:'beat',race:'beat',toller:'bar',giant:'bar',opening:'beat',dream:'bar',cards:'bar',glass:'bar',love:'bar',heist_calm:'bar',prowl:'bar',under:'bar',home:'bar',assay:'bar',chapel:'bar',fair:'bar',storm:'bar'};
  // Rooms cut out of the sky bring their own weather with them.
  const ROOMS=[[/^pit$/,'pit'],[/^heist/,()=>danger()?'heist_alarm':'heist_calm'],[/^dream/,()=>fits(Dreams.cur?.def.air)?'dream':null],[/^(giant|coloss|tarry)/,'giant'],[/^glass/,'glass'],[/^counter/,'glass'],[/^pitch/,'market'],[/^social/,()=>fond()?'love':'home'],[/^decor/,'home'],[/^(race|mount)/,'race'],[/^card/,'cards'],[/^fair/,'fair'],[/^(open|arriv)/,'opening']];
  const asks=new Map(); let serial=0, felt=null, feltAt=-9;
  Music.mood=(id,o={})=>{ if(typeof o==='number')o={pri:o}; const by=o.by||'someone'; if(id===null||id===undefined){ asks.delete(by); return true; } if(!Sc.MOODS[id])return false; asks.set(by,{id,pri:o.pri??RANK[id]??40,n:++serial,how:o.how,x:o.x}); if(on()&&Music.running())Music.warm(id,seedOf(id),st,8); poll=0; return true; };
  Music.feel=x=>{ felt=L.clamp(+x||0,0,1); feltAt=P.now(); };
  const top=()=>{ let b=null; for(const a of asks.values())if(!b||a.pri>b.pri||a.pri===b.pri&&a.n>b.n)b=a; return b; };
  const seedOf=id=>L.hash(S.seed,S.day,id,turns[id]||0); const turns={};
  const danger=()=>{ const a=Arenas.here(); for(const f of Foes.list)if(f.mad&&f.hp>0&&f.arena===a&&f.state!=='held'&&!(L.under.FOES[f.k]||{}).flees&&dist(f.x,f.z)<30)return true; return false; };
  const foes=()=>{ const a=Arenas.here(); let n=0; for(const f of Foes.list)if(f.mad&&f.hp>0&&f.arena===a)n++; return n; };
  // The five taverns, and where their bands are.
  const HOUSES=Object.keys(L.HOUSE_TUNES).map(id=>{ const h=World.halls[VENUES[id].hall]; return h&&h.rec?{id,rec:h.rec,x:h.rec.cx,z:h.rec.cz,dx:h.x,dz:h.z,tune:L.HOUSE_TUNES[id]}:null; }).filter(Boolean);
  let poll=0, ward=null, wardNew=null, wardAt=0, calmAt=-9, was=null, rest=0, cycles=0, held='', near=null, listen=0, told=0;
  function heard(id){ const q=M(); if(!q||q.heard[id])return; q.heard[id]=S.day; const own=HOUSES.find(h=>h.tune===id); if(own){ q.head=id; say('That was “'+Sc.TUNES[id].name+'”. It is in your head now, and it has brought a chair.',5200); if(Object.keys(q.heard).filter(t=>HOUSES.some(h=>h.tune===t)).length===1)setTimeout(()=>on()&&say('The tunes you know are in your ledger (I), under Music.',4200),6000); Feats.soon(); } }
  const onbar=(D,b)=>{ if(b.k==='A'&&b.plain&&b.i===b.n-1&&b.tune)heard(b.tune); if(b.new&&b.k==='g')cycles++; };
  // A dream has a chord of its own under it. The tune goes over the ones it agrees with, and leaves the others to it.
  const fits=a=>!a||a[0].every(f=>[1,2,4,5,7,9,11].includes(((Math.round(12*Math.log2(f/440))+69)%12+12)%12));
  // Somebody you are walking out with, and a scene with them in it.
  const fond=()=>{ const u=Circle.scene(); if(!u||!u.who)return false; const l=L.soc.love.of(u.who); return !!l&&!l.over; };
  // What is going on out here that has a piece of its own.
  function doings(){ if(Mounts.Race.run)return ['race','beat',RANK.race]; const g=Tarry.G; if(g.visible&&dist(g.position.x,g.position.z)<75)return ['giant','bar',RANK.giant]; if(fond())return ['love','bar',RANK.love];
    if(isStill()||P.interior())return null; const w=E.market.well; if(L.calendar(S.day).fair&&S.watch<2&&dist(w.x,w.z)<60)return ['fair','bar',RANK.fair]; if(L.sky.now()==='storm')return ['storm','line',RANK.storm]; return null; }
  // What the place itself would play, if nothing were happening.
  function place(){ const a=Arenas.here(), room=P.interior(); if(a==='under'){ st.depth=(Under.lv&&Under.lv.depth)||S.deep||1; return ['under','bar']; }
    if(a!=='street'){ for(const [re,id] of ROOMS)if(re.test(a)){ const m=typeof id==='function'?id():id; return [m,HOW[m]]; } return [null,'bar']; }
    if(room){ if(HOUSES.some(h=>h.rec===room))return [null,'bar']; const d=World.byRec.get(room), c=Rooms.current(); if(d&&S.deeds[d.key]&&S.deeds[d.key].mode!=='let')return ['home','bar']; if(room.name==='The Cold Assay')return ['assay','bar']; if(/Chapel|Shrine/.test(room.name))return ['chapel','bar']; if(room.name==='The Great Hall')return ['citadel','line']; if(c&&!c.own&&(c.mode==='burgle'||c.mode==='empty'))return ['prowl','bar']; }
    if(isStill())return ['still','line']; if(!room&&player.x*player.x+player.z*player.z>392*392)return ['wilds','line'];
    const w=World.wardHere(), t=P.now(); if(w!==ward){ if(wardNew!==w){ wardNew=w; wardAt=t; } if(ward===null||t-wardAt>5)ward=w; } else wardNew=w; return [WARDS[ward]||'old','line']; }
  const WALKS={old:1,citadel:1,market:1,poor:1,walls:1,wilds:1};
  function decide(t){
    st.w=Math.max(0,P.watchClock().index)%4; st.rain=P.rainLevel(); const a=Arenas.here(), room=P.interior(), over=UI.isOpen('death'), desk=UI.isOpen('desk')&&UI.body&&UI.body.querySelector('canvas.race');
    // The debt, the day before it is due, gets into everything.
    const owes=S.debt.amt>0&&S.debt.due-S.day<=1&&L.debt.least()-S.debt.paid>0; st.head=owes?'debt':M().head&&Sc.TUNES[M().head]?M().head:null;
    let [piece,how]=place(), x=0, pri=0; if(room!==roomLast){ roomLast=room; doorAt=t; } if(t-doorAt<3&&how==='line')how='bar';
    const m=a==='street'&&isStill()?Toller.nearest():null; if(m){ const px=room?room.outsideX:player.x, pz=room?room.outsideZ:player.z, d=Math.hypot(m.x-px,m.z-pz), n=L.clamp(1-(d-3)/42,0,1)*(room?.55:1)+(m.mode==='hunt'?.2:0); st.near+=(Math.min(1,n)-st.near)*.35; if(n>.04||was==='toller'&&t-calmAt<5){ if(n>.04)calmAt=t; piece='toller'; how='bar'; pri=RANK.toller; } } else st.near=0;
    if(a==='street'&&!room&&Watchmen.chasing()&&pri<RANK.chase){ piece='chase'; how='beat'; pri=RANK.chase; fightAt=t; x=.5+(S.bounty>40?.5:0); } else if(was==='chase'&&t-fightAt<5&&pri<RANK.chase){ piece='chase'; how='beat'; pri=RANK.chase; x=.3; }
    const hot=danger(); if(hot){ fightAt=t; hits=Math.max(hits,foes()); } if((hot||was==='fight'&&t-fightAt<3.2)&&pri<RANK.fight&&(a==='street'||a==='under')){ piece='fight'; how='beat'; pri=RANK.fight; x=L.clamp(foes()*.25+(1-S.blood/L.bloodMax())*.6,0,1); }
    if(!hot&&hits&&t-fightAt>2.6){ if(foes()===0&&S.blood>0&&was==='fight')Music.sting('after'); hits=0; }
    if(a==='street'){ const d=over?null:doings(); if(d&&d[2]>=pri)[piece,how,pri]=d; } if(Knell.stage.cur&&pri<RANK.cards){ piece='cards'; how='bar'; pri=RANK.cards; }
    if(piece==='prowl'){ const c=Rooms.current(); x=c?L.clamp(c.alarm/90+(c.woke?1:0)+(c.warned&&!c.home?.5:0),0,1):0; }
    if(desk){ piece='race'; how='beat'; pri=RANK.race; x=1; }
    const q=top(); if(q&&q.pri>=pri){ piece=q.id; how=q.how||HOW[piece]||'bar'; pri=q.pri; if(q.x!==undefined)x=q.x; }
    if(t-feltAt<4)x=Math.max(x,felt); else if(piece==='pit'||piece==='giant'||piece==='heist_alarm')x=L.clamp(foes()*.3+(1-S.blood/L.bloodMax())*.7,.2,1); st.x+=(x-st.x)*.3; if(over)piece=null;
    // One lot of players at a time. Whoever has a fiddle out already is left to get on with it.
    if(t-(Music.given??-9)<2.4&&pri<RANK.fight){ piece=null; how='bar'; }
    // A street that never shut up would be worse than one with no music. Twice round, and it rests.
    if(WALKS[piece]&&Music.cur&&Music.cur.id===piece&&cycles>=(piece==='market'?9:7)){ rest=t+(piece==='market'?26:42)+Math.random()*24; cycles=0; } if(WALKS[piece]&&t<rest){ piece=null; how='line'; } else if(!WALKS[piece])rest=0;
    // The bands. From the street, one of them, through a wall; not in the Still Hours.
    near=null; let nd=1e9; if(a==='street'&&!over&&pri<RANK.chase&&!desk)for(const h of HOUSES){ const inside=room===h.rec; if(room&&!inside)continue; const d=inside?0:Math.min(dist(h.x,h.z),dist(h.dx,h.dz)); if(d<nd&&d<(Music.band&&Music.band.house===h?46:36)&&(inside||!isStill())){ nd=d; near=h; } }
    if(near&&!(q&&room)){ const h=near, inside=nd===0; Music.tavern({id:h.id,seed:seedOf(h.id),st,x:h.x,y:1.6,z:h.z,inside,lp:340+Math.max(0,1-nd/26)*520,wait:inside?.4:1,onbar}); if(Music.band)Music.band.house=h; } else Music.tavern(null);
    Music.lean=(P.dialogueNpc()?.42:UI.isOpen()&&!desk?.62:1); near&&nd>0&&(Music.lean*=L.clamp(.3+nd/40,.35,1));
    if(room&&piece&&WALKS[piece]||room&&piece==='still')Music.lean*=.5;
    if(piece!==was){ if(piece&&was!==null&&was!==piece)turns[piece]=(turns[piece]||0)+1; was=piece; cycles=0; held=piece||''; }
    Music.play(piece,how,piece?seedOf(piece):0,{onbar});
    if(Music.cur&&Music.cur.id==='still'&&!room&&Move.speed<.3&&!UI.isOpen()){ listen+=.25; if(listen>40&&!S.counts.listened){ S.counts.listened=1; heard('wild'); say('You stand still long enough to hear it. It was one note the whole time, and somebody is playing it.',6000); Feats.soon(); } } else listen=0; }
  let fightAt=-99, hits=0, roomLast=null, doorAt=-9;
  // ---- moments, noticed rather than announced
  let snap=null; const look=()=>({day:S.day,deaths:S.deaths,tolls:S.tolls,rank:L.rank(),marks:Object.keys(S.marks).length,deeds:Object.keys(S.deeds).length,missed:S.debt.missed,paid:S.debt.amt>0&&S.debt.paid>=L.debt.least()*.999||!!S.flags.cleared,seed:S.seed,strikes:P.sound.strikes});
  function moments(){ const n=look(), o=snap; snap=n; if(!o||o.seed!==n.seed)return; const go=(id,q)=>Music.sting(id,q);
    if(n.strikes!==o.strikes)Music.hush(.45,P.sound.ctx.currentTime,3.4);
    if(n.deaths>o.deaths){ go('death'); return; } if(n.tolls>o.tolls)go('tolled'); if(n.day>o.day){ go(n.missed>o.missed?'owed':'dawn',{in:.9}); return; }
    if(n.rank>o.rank)go('rank'); else if(n.deeds>o.deeds)go('buy',{in:.2}); else if(n.paid&&!o.paid)go('paid',{in:.1}); else if(n.marks>o.marks)go('mark',{v:.8}); }
  L.bells.push((w,asleep)=>{ if(!asleep)Music.sting('watch',{v:.55,in:1.4,duck:.7}); });
  let live=false, nextTick=0;
  P.hooks.frame.push(t=>{ if(!on()||!S.music){ if(live){ live=false; Music.clear(); asks.clear(); snap=null; ward=null; was=null; } return; } live=true; const n=performance.now(); if(n<nextTick)return; nextTick=n+85; if(!Music.running())return; if(t>poll||t<poll-1){ poll=t+.25; moments(); decide(t); } Music.tick(); });
  Ext.clear.push(why=>{ if(why==='death'||why==='gaol'||why==='over')asks.clear(); });
  // ---- the ledger
  UI.TABS.push(['music','Music']);
  UI.PAGES.music=()=>{ const q=M(), known=Object.keys(q.heard).filter(t=>Sc.TUNES[t]), n=Math.round((q.vol??.7)*10), cur=Music.band&&Music.band.house&&P.interior()===Music.band.house.rec?Music.band:Music.cur, ok=P.sound.on;
    return '<h3>What the city plays</h3><p>'+(!ok?'The world’s sound is switched off, in the sound settings, and this goes with it.':q.on===false?'Nothing. You asked it to stop.':cur?'Just now: '+L.esc(Sc.MOODS[cur.id].name)+(cur.bar&&cur.bar.tune?', and <b>'+L.esc(Sc.TUNES[cur.bar.tune].name)+'</b>':'')+'.':'Just now: nothing. It does stop, to breathe.')+'</p>'
      +'<div class="music-level">'+UI.btn(q.on===false?'Music: off':'Music: on','musicon','',q.on===false?'':'go')+'<span class="music-pips">'+Array.from({length:10},(_,i)=>'<button type="button" data-do="musicvol" data-a="'+(i+1)+'" class="'+(i<n?'on':'')+'" aria-label="Level '+(i+1)+' of 10"></button>').join('')+'</span>'+UI.btn(q.street===false?'Voices in the street: off':'Voices in the street: on','musicstreet','')+'</div>'
      +'<h3>Tunes you would know again, '+known.length+' of '+Object.keys(Sc.TUNES).length+'</h3>'+(known.length?'<p class="dim">Keep one in your head and the streets will find their way round to it.</p><table class="lt">'+known.map(t=>'<tr><td><b>'+L.esc(Sc.TUNES[t].name)+'</b>'+(HOUSES.some(h=>h.tune===t)?'<br><span class="dim">'+L.esc(L.cap(HOUSES.find(h=>h.tune===t).rec.name))+'</span>':'')+'</td><td class="n dim">day '+q.heard[t]+'</td><td class="n">'+(q.head===t?UI.btn('Whistle it','musicair',t)+' ':'')+UI.btn(q.head===t?'In your head':'Keep it in your head','musichead',t,q.head===t?'go':'')+'</td></tr>').join('')+'</table>':'<p class="dim">None yet. Every tavern has a band, and every band has one it is proud of. Stand and hear it out.</p>'); };
  UI.acts.musicon=()=>{ const q=M(); q.on=q.on===false; if(!q.on)Music.clear(); L.save(); UI.draw(); }; UI.acts.musicvol=n=>{ M().vol=L.clamp(+n/10,.1,1); if(M().on===false)M().on=true; L.save(); UI.draw(); }; UI.acts.musicstreet=()=>{ M().street=M().street===false; L.save(); UI.draw(); }; UI.acts.musichead=t=>{ M().head=M().head===t?null:t; L.save(); UI.draw(); };
  // Whistling. It steadies you, once a watch. It also carries.
  let aired=-9; UI.acts.musicair=t=>{ if(!Sc.TUNES[t]||P.now()-aired<9)return; aired=P.now(); UI.close(true); Music.sting('air',{score:Sc.whistle(t),duck:.3}); Sense.makeNoise(isStill()?.9:.4); const c=Rooms.current(); if(isStill()&&!P.interior()){ const m=Toller.nearest(); say(m&&dist(m.x,m.z)<90?'You whistle it, not loudly. Down the street, somebody with a bell stops to listen.':'You whistle it, not loudly. The street has excellent hearing.',4200); return; } if(c&&c.sleepers&&c.sleepers.length&&!c.woke){ c.alarm+=30; say('You whistle, in somebody else’s bedroom. You are not sure why.',3600); return; } if(S.flags.whistled!==S.tick){ S.flags.whistled=S.tick; L.nerve(5); say('You whistle it as far as the bit you do not know. You feel slightly better.',3600); } };
  Music.heard=heard; Music.where=()=>was; Music.houses=HOUSES; Ext.out.Music=Music;
})();
