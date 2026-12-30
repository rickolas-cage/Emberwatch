// ---- the band ------------------------------------------------------------------------------
// What turns a bar of the score into something in the air. A piece is a deck: a
// player from L.score, and a strip for each hand in it (a level, a place to the left
// or right, how much of the stone room it is in). There are at most a few decks at
// once: what the city is playing, what a tavern is playing behind its door, and one
// dying away. A piece never stops in the middle of a bar; it is asked to leave, and it
// leaves at the end of the bar, or of the line if nobody is in a hurry.
// All of it runs on the sound card's clock, half a second ahead, so a stumble in the
// picture is not a stumble in the tune.
// Everything goes through one worn tape: a slow wow, a quick flutter, a little
// roundness when it is loud, a little hiss while it is running.
const Music=(()=>{
  const T=L.tones, Sc=L.score, SR=T.SR, X=()=>P.sound, AHEAD=.5;
  // ---- the notes that have been made. A second thread makes them; if there cannot
  // be one, they are made here, one at a time, when nothing else is waiting.
  const kept=new Map(), asked=new Map(); let hand=null, alone=false, floats=0, live=0, most=0, spent=0, made=0;
  const keyOf=(id,m,v)=>id+'|'+T.zone(id,m)+'|'+v;
  function keep(k,q){ const b=new AudioBuffer({length:q.d.length,numberOfChannels:1,sampleRate:SR}); b.copyToChannel(q.d,0); kept.set(k,{b,f:q.f,a:q.a,z:q.b,n:q.d.length,at:performance.now()}); asked.delete(k); floats+=q.d.length; made++;
    // An hour of walking should not cost more than fifty megabytes of notes.
    if(floats>12.5e6){ const old=[...kept].sort((a,c)=>a[1].at-c[1].at).slice(0,16); for(const [o,s] of old){ kept.delete(o); floats-=s.n; } } }
  function thread(){ if(hand||alone)return hand; try{ const u=URL.createObjectURL(new Blob(['const T=('+T.source+')();onmessage=e=>{const [k,i,m,v]=e.data;const r=T.render(i,m,v);postMessage([k,r],[r.d.buffer]);};'],{type:'text/javascript'})); hand=new Worker(u); URL.revokeObjectURL(u); hand.onmessage=e=>keep(e.data[0],e.data[1]); hand.onerror=()=>{ alone=true; hand=null; }; }catch{ alone=true; hand=null; } return hand; }
  function want(id,m,v=0){ const k=keyOf(id,m,v), s=kept.get(k); if(s){ s.at=performance.now(); return s; } if(!asked.has(k)){ asked.set(k,[k,id,T.zone(id,m),v]); if(thread())hand.postMessage(asked.get(k)); } return null; }
  function byHand(){ if(!alone||!asked.size)return; const [k,id,m,v]=asked.values().next().value; keep(k,T.render(id,m,v)); }
  // The note asked for, or the nearest thing to it that is already made.
  function get(id,m,v){ const s=want(id,m,v); if(s)return s; if(v){ const o=kept.get(keyOf(id,m,0)); if(o)return o; } if(!T.INST[id].hit)for(const d of [3,-3,6,-6]){ const o=kept.get(keyOf(id,m+d,0)); if(o)return o; } return null; }
  const TAKES=I=>I.cry?3:I.hit?4:I.hold?1:2;
  // Ask early for what the first half minute of a piece will need.
  function warm(id,seed,st,bars=14){ const M=Sc.MOODS[id]; if(!M)return; const pl=Sc.player(id,seed,{...st}); for(let i=0;i<bars;i++)for(const e of pl.next().ev){ const I=T.INST[e.i], p=M.parts[e.p]; if(p.w&&p.w(st)<=0)continue; for(let v=0;v<(I.hit?2:1);v++)want(e.i,e.m,v); } }
  // ---- the tape. Also built inside an offline room, to be measured.
  const curve=(()=>{ const c=new Float32Array(2049); for(let i=0;i<2049;i++)c[i]=Math.tanh((i/1024-1)*2.5)/1.25; return c; })();
  function tape(c,dest,verbIn,noise){ const o={c}, g=v=>{ const n=c.createGain(); n.gain.value=v; return n; }, f=(t,hz,q,db)=>{ const n=c.createBiquadFilter(); n.type=t; n.frequency.value=hz; if(q)n.Q.value=q; if(db)n.gain.value=db; return n; };
    o.in=g(.5); const sh=c.createWaveShaper(); sh.curve=curve; const hp=f('highpass',34,.6), shelf=f('highshelf',2100,0,3.4), lp=f('lowpass',9400,.55), d=c.createDelay(.05); d.delayTime.value=.013; o.level=g(1); o.in.connect(sh); sh.connect(hp); hp.connect(shelf); shelf.connect(lp); lp.connect(d); d.connect(o.level); o.level.connect(dest);
    o.lfo=[[.47,.00046],[.13,.0007],[6.1,.000017]].map(([hz,a])=>{ const q=c.createOscillator(), k=g(a); q.frequency.value=hz; q.connect(k); k.connect(d.delayTime); q.start(); return q; });
    o.send=g(1); o.wet=g(1); o.send.connect(o.wet); o.wet.connect(verbIn);
    if(noise){ const n=c.createBufferSource(), bp=f('bandpass',3400,.4); n.buffer=noise; n.loop=true; o.hiss=g(0); n.connect(bp); bp.connect(o.hiss); o.hiss.connect(d); n.start(); o.lfo.push(n); }
    return o; }
  let deckTape=null, wasCtx=null;
  function tapeNow(){ const x=X(); if(wasCtx!==x.ctx){ wasCtx=x.ctx; deckTape=tape(x.ctx,x.master,x.verb,x.noise); } return deckTape; }
  // ---- one note
  const RISE={viol:.09,fiddle:.03,gurdy:.03,organ:.05,flute:.035,glass:.3,choirA:.25,choirO:.3,choirM:.5}, MOST=64;
  function voice(D,e,when,sure){ const I=T.INST[e.i], S_=D.strips[e.p]; let v=e.v*S_.v; if(v<.002||S_.w<=.01&&S_.to<=.01)return; if(!sure&&live>=MOST&&!(e.v>.95))return; const r=D.r, s=(sure||get)(e.i,e.m,Math.floor(r()*TAKES(I))); if(!s)return; const c=D.c, src=c.createBufferSource(), g=c.createGain(), rate=I.hit?.965+r()*.07:T.hz(e.m+(e.bend||0))/s.f, q=src.playbackRate; src.buffer=s.b; q.value=rate; if(e.g){ q.setValueAtTime(rate*Math.pow(2,e.g[0]/12),when); q.linearRampToValueAtTime(rate,when+e.g[1]); }
    let end; if(I.hold){ src.loop=true; src.loopStart=s.a; src.loopEnd=s.z; const hold=Math.max(e.d,.05), a=Math.min(e.a||RISE[e.i]||.03,hold*.9), z=e.z||I.rel; end=hold+z; g.gain.setValueAtTime(0,when); g.gain.linearRampToValueAtTime(v,when+a); g.gain.setValueAtTime(v,when+hold); g.gain.linearRampToValueAtTime(0,when+end); }
    else { end=Math.min(s.b.duration/rate-.01,e.d+I.ring); const z=Math.min(I.rel,end*.5); g.gain.setValueAtTime(v,when); g.gain.setValueAtTime(v,when+end-z); g.gain.linearRampToValueAtTime(0,when+end); }
    src.connect(g); g.connect(S_.in); src.start(when); src.stop(when+end+.02); if(D.off)return; live++; if(live>most)most=live; const n={src,g,at:when}; D.out_.add(n); src.onended=()=>{ if(!D.out_.delete(n))return; live--; src.disconnect(); g.disconnect(); }; }
  // ---- a deck
  function strips(c,parts,gain,dry,send,st){ return parts.map(p=>{ const i=c.createGain(), pan=c.createStereoPanner(), s=c.createGain(), w=p.w?p.w(st||{}):1; i.gain.value=w; pan.pan.value=p.p||0; s.gain.value=(p.s||0); i.connect(pan); pan.connect(dry); i.connect(s); s.connect(send); return {in:i,pan,s,v:p.v*gain,fn:p.w,w,to:w}; }); }
  function deck(c,tp,id,seed,st,at,opt={}){ const M=Sc.MOODS[id], D={id,M,c,st,seed,t:at,born:at,q:[],qi:0,r:T.rng(seed^0x51ab),out_:new Set(),bar:null,barAt:at,bars:0,gone:0}; D.pl=Sc.player(id,seed,st); D.out=c.createGain(); D.mf=c.createBiquadFilter(); D.mf.type='lowpass'; D.mf.frequency.value=opt.lp||12000; D.mf.Q.value=.4; D.send=c.createGain(); D.strips=strips(c,M.parts,M.gain,D.out,D.send,st); D.out.connect(D.mf); D.duck=c.createGain(); D.mf.connect(D.duck); D.duck.connect(opt.dest||tp.in); D.send.connect(opt.send||tp.send); if(opt.fade){ D.out.gain.setValueAtTime(.0001,at); D.out.gain.linearRampToValueAtTime(1,at+opt.fade); D.send.gain.setValueAtTime(.0001,at); D.send.gain.linearRampToValueAtTime(1,at+opt.fade); } return D; }
  function compose(D){ const b=D.pl.next(); D.bar=b; D.barAt=D.t; D.bars++; if(D.qi>64){ D.q=D.q.slice(D.qi); D.qi=0; } for(const e of b.ev){ D.q.push([D.t+e.t,e]); if(!D.off&&D.strips[e.p].to>0)want(e.i,e.m,0); } D.t+=b.dur; return b; }
  // Everything due before `until`, put on the clock. Stops at a bar line if asked to.
  function pump(D,until,sure){ for(let n=0;n<400;n++){ while(D.qi<D.q.length&&D.q[D.qi][0]<until){ const [at,e]=D.q[D.qi++]; voice(D,e,at,sure); } if(D.qi<D.q.length||D.t>=until)return; if(D.stop&&D.stop(D))return; const b=compose(D); D.onbar&&D.onbar(D,b); } }
  // The picture stopped for longer than we were ahead. The tune waits for it, and goes on from there.
  function late(D,now){ const first=D.qi<D.q.length?D.q[D.qi][0]:D.t; if(first>now+.02)return; const by=now+.07-first; for(let i=D.qi;i<D.q.length;i++)D.q[i][0]+=by; D.t+=by; D.barAt+=by; }
  function layers(D,now){ for(const s of D.strips)if(s.fn){ const w=L.clamp(s.fn(D.st),0,1.5); if(Math.abs(w-s.to)>.02||w===0&&s.to>0){ s.to=w; s.in.gain.setTargetAtTime(w,now,.45); } s.w+=(s.to-s.w)*.2; } }
  function leave(D,at,over){ if(D.gone)return; D.q.length=Math.min(D.q.length,D.qi); D.gone=at+over+1.6; for(const g of [D.out.gain,D.send.gain]){ if(g.cancelAndHoldAtTime)g.cancelAndHoldAtTime(at); else g.setValueAtTime(1,at); g.linearRampToValueAtTime(0,at+over); } }
  function bury(D){ for(const n of D.out_){ n.src.onended=null; try{ n.src.stop(); }catch{} n.src.disconnect(); n.g.disconnect(); live--; } D.out_.clear(); for(const s of D.strips){ s.in.disconnect(); s.pan.disconnect(); s.s.disconnect(); } for(const n of [D.out,D.mf,D.duck,D.send])if(n)n.disconnect(); D.q.length=0; }
  // ---- what is playing
  let cur=null, next=null, band=null, going=[]; const stings=[], st={w:0,x:0,near:0,depth:0,rain:0,head:null};
  const beatOf=b=>b.u===6&&60/b.spu>200||b.u===12?3:b.u===7?2:b.u===10?2:b.u%3===0&&b.u!==12?2:2;
  // The next beat of what is playing, on the sound card's clock.
  function beat(D=cur){ if(!D||!D.bar||!wasCtx)return null; const now=wasCtx.currentTime, len=D.bar.spu*beatOf(D.bar), k=Math.ceil((now-D.barAt)/len+1e-4); return {id:D.id,len,bpm:60/len,at:D.barAt+k*len,in:D.barAt+k*len-now,phase:((now-D.barAt)/len%1+1)%1}; }
  // Ask for a piece (or for none). how: 'line' lets the tune finish what it is saying,
  // 'bar' the bar, 'beat' does not wait.
  function play(id,how='bar',seed=1,opt={}){ if(!running())return; tapeNow(); const now=wasCtx.currentTime; if(cur?cur.id===id&&!opt.again:!id){ next=null; if(cur)cur.stop=null; return; } if(next&&next.id===id&&next.how===how)return; if(id)warm(id,seed,st); next={id,how,seed,since:now,...opt}; }
  function ready(N){ if(!N.id)return true; if(N.set===undefined){ const pl=Sc.player(N.id,N.seed,{...st}), M=Sc.MOODS[N.id], s=new Set(); for(let i=0;i<2;i++)for(const e of pl.next().ev){ const p=M.parts[e.p]; if(!p.w||p.w(st)>0)s.add(keyOf(e.i,e.m,0)); } N.set=[...s]; } let n=0; for(const k of N.set)if(kept.has(k))n++; return n>=N.set.length*.9; }
  function turn(now){ const N=next; if(!N)return; const c=wasCtx, tp=deckTape, waited=now-N.since; if(!ready(N)&&waited<(N.how==='beat'?1.2:6))return; const go=at=>{ next=null; const old=cur; cur=null; if(old){ leave(old,at,N.how==='beat'?.5:old.M.urgent?1.2:2.4); going.push(old); } if(N.id){ cur=deck(c,tp,N.id,N.seed,st,at+(N.gap||0),{fade:N.how==='beat'?.05:old?.9:1.6}); cur.onbar=N.onbar; } };
    if(!cur||!cur.bar){ go(now+.1); return; }
    if(N.how==='beat'){ const b=beat(); go(Math.max(now+.05,Math.min(b?b.at:now+.05,now+.7))); return; }
    // The bar being played ends where the next would start; the line, at every fourth.
    cur.stop=D=>{ const b=D.bar; return N.how==='bar'||D.M.urgent||b.k==='g'||b.i%4===3||b.i===b.n-1||wasCtx.currentTime-N.since>14; }; if(cur.t-now<AHEAD+.12&&cur.stop(cur))go(Math.max(cur.t,now+.05)); }
  // A tavern's band, in its own room: through the wall and the door from outside, and all round you inside.
  function tavern(o){ if(!running())return; tapeNow(); const now=wasCtx.currentTime; if(!o){ if(band){ leave(band,now+.05,2.2); going.push(band); band=null; } return; }
    if(band&&(band.id!==o.id)){ leave(band,now+.05,1.5); going.push(band); band=null; }
    if(!band){ warm(o.id,o.seed,o.st); const c=wasCtx, tp=deckTape, far=c.createGain(), near=c.createGain(), pan=P.soundPanner(o.x,o.y,o.z,5,1,false), mix=c.createGain(), s=c.createGain(); far.gain.value=0; near.gain.value=0; s.gain.value=0; mix.connect(near); near.connect(tp.in); mix.connect(far); far.connect(pan); pan.connect(tp.in); s.connect(tp.send); band=deck(c,tp,o.id,o.seed,o.st,now+(o.wait??.6),{dest:mix,send:s,lp:420}); band.extra=[far,near,pan,mix,s]; band.far=far; band.near=near; band.wet=s; band.onbar=o.onbar; }
    const k=o.inside, b=band; b.far.gain.setTargetAtTime(k?.34:3.1,now,.25); b.near.gain.setTargetAtTime(k?.8:0,now,.25); b.wet.gain.setTargetAtTime(k?.55:.12,now,.3); b.mf.frequency.setTargetAtTime(k?11000:o.lp||420,now,.22); }
  const dispose=D=>{ bury(D); if(D.extra)for(const n of D.extra)n.disconnect(); };
  // ---- the short things
  function sting(id,o={}){ if(!running()||!o.score&&!Sc.STINGS[id])return false; tapeNow(); const G=o.score||Sc.sting(id), now=wasCtx.currentTime; const need=new Set(G.ev.map(e=>keyOf(e.i,e.m,0))); for(const e of G.ev)want(e.i,e.m,0); stings.push({id,G,need,at:now+(o.in||0),by:now+(o.in||0)+2.5,v:o.v||1,duck:o.duck??.45}); return true; }
  function strike(now){ for(let i=0;i<stings.length;i++){ const s=stings[i]; if(now<s.at)continue; let all=true; for(const k of s.need)if(!kept.has(k)){ all=false; break; } if(!all&&now<s.by)continue; stings.splice(i--,1); const c=wasCtx, tp=deckTape, b=beat(), at=b&&b.in<.4&&b.in>.03?b.at:now+.05; const D={id:'!'+s.id,M:{},c,st,r:T.rng(live+now*10|0),out_:new Set(),q:[],qi:0,t:1e9,gone:at+s.G.dur+4.5}; D.out=c.createGain(); D.mf=c.createBiquadFilter(); D.mf.frequency.value=12000; D.send=c.createGain(); D.strips=strips(c,s.G.parts,s.v,D.out,D.send); D.out.connect(D.mf); D.mf.connect(tp.in); D.send.connect(tp.send); for(const e of s.G.ev)voice(D,e,at+e.t); going.push(D); hush(s.duck,at,s.G.dur*.8); } }
  // ---- standing back: for a bell, for somebody talking, for a moment
  let backTo=0, back=1, lean=1; const hush=(k,at,secs)=>{ backTo=Math.max(backTo,at+secs); back=Math.min(back,k); };
  function stand(now){ if(now>backTo)back=1; const to=back*lean; for(const D of [cur,band])if(D&&D.to!==to){ const was=D.to; D.to=to; if(was===undefined)D.duck.gain.value=to; else D.duck.gain.setTargetAtTime(to,now,to<was?.16:.8); } }
  const running=()=>{ const x=X(); return !!x.ctx&&x.ctx.state==='running'&&x.on&&!document.hidden; };
  const level=()=>S&&S.music&&S.music.on!==false&&!document.body.classList.contains('op-run')?Math.pow(L.clamp(S.music.vol??.7,0,1),2)*2.05*(1-.32+.45*rainy):0;
  // While the road is being shown it has a chord of its own, and nobody plays over it.
  // Rain is the loudest thing in the city. They play up a little.
  let lvl=-1, rainy=0; function tick(){ rainy+=((P.interior&&!P.interior()?P.rainLevel():0)-rainy)*.02; if(!running())return false; const t0=performance.now(); tapeNow(); const now=wasCtx.currentTime, v=level(); if(Math.abs(v-lvl)>.01||v===0&&lvl){ lvl=v; deckTape.level.gain.setTargetAtTime(v,now,.12); deckTape.wet.gain.setTargetAtTime(v,now,.12); }
    if(v>0){ byHand(); turn(now); for(const D of [cur,band])if(D){ late(D,now); layers(D,now); pump(D,now+AHEAD); } strike(now); stand(now); } else if(cur||band)clear();
    for(let i=0;i<going.length;i++)if(now>going[i].gone){ dispose(going[i]); going.splice(i--,1); }
    const h=(cur||band)?.0011:0; if(deckTape.h!==h){ deckTape.h=h; deckTape.hiss.gain.setTargetAtTime(h,now,1); }
    const ms=performance.now()-t0; spent+=ms; return true; }
  function clear(){ for(const D of [cur,band,...going])if(D)dispose(D); cur=band=next=null; going=[]; stings.length=0; }
  // One take, in an offline room, exactly as it would have been played. For measuring.
  async function render(id,secs=60,o={}){ const rate=o.rate||44100, c=new OfflineAudioContext(2,Math.ceil(secs*rate),rate), x=X(), verb=c.createConvolver(), wet=c.createGain(); if(x.verb)verb.buffer=x.verb.buffer; wet.gain.value=.32; verb.connect(wet); wet.connect(c.destination); const tp=tape(c,c.destination,verb,x.noise); const s1={w:0,x:.5,near:.5,depth:3,rain:0,head:null,...o.st};
    const sure=(i,m,v)=>{ const k=keyOf(i,m,v); if(!kept.has(k))keep(k,T.render(i,T.zone(i,m),v)); return kept.get(k); }; tp.hiss.gain.value=.0011; const bars=[];
    if(id[0]==='!'){ const G=Sc.sting(id.slice(1)), D={c,off:true,r:T.rng(3),out_:new Set()}; D.out=c.createGain(); D.send=c.createGain(); D.strips=strips(c,G.parts,1,D.out,D.send); D.out.connect(tp.in); D.send.connect(tp.send); for(const e of G.ev)voice(D,e,.1+e.t,sure); }
    else { const D=deck(c,tp,id,o.seed||1,s1,.1); D.off=true; D.onbar=(q,b)=>bars.push({t:q.barAt,dur:b.dur,k:b.k,i:b.i,n:b.n,tune:b.tune,op:b.op,u:b.u,har:b.har.map(h=>h.map(m=>m+b.root)),mode:b.mode,root:b.root,ev:b.ev.map(e=>[e.i,e.m,+(q.barAt+e.t).toFixed(3),+e.d.toFixed(3),+(e.v*D.strips[e.p].v*D.strips[e.p].w).toFixed(3),M_(id,e.p)])}); pump(D,secs,sure); }
    const b=await c.startRendering(); return {b,bars}; }
  const M_=(id,p)=>Sc.MOODS[id].parts[p].role;
  return {tick,play,tavern,sting,beat,want,get,warm,hush,clear,render,running,st,TAKES,get cur(){ return cur; },get band(){ return band; },get next(){ return next; },set lean(v){ lean=v; },get lean(){ return lean; },get tape(){ return deckTape; },stats:()=>({live,most,spent,made,kept:kept.size,mb:Math.round(floats*4/1e6),waiting:asked.size,alone,going:going.length,cur:cur&&cur.id,band:band&&band.id})};
})();
