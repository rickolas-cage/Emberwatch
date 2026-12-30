// ---- how the other side of the table thinks ----------------------------------------------
// It looks at its own hand, what is on the table, what is in the ground, and which
// two houses you said you were playing. Then it imagines, a few hundred times
// over, a hand you might be holding, plays the hour out against that hand, and
// remembers which of its first moves went well. It never looks at yours.
L.cards.mind=(()=>{
  const K=L.cards, {moves,play,copy,side,D,LIST,ALL}=K;
  LIST.forEach((c,i)=>{ c.n=i; });
  // What a card is worth in the hand, against an average one at 100: read off ten
  // thousand matches that the thing played against itself.
  const RATE={ropeboy:78,ringer:78,handbell:73,quarter:80,founder:73,vesper:89,cracked:144,clapper:57,longnote:84,keeper:78,eleventh:128,toller:173,underbell:107,
    eggcase:84,kitchen:66,racer:128,roller:100,weevil:80,moult:64,stag:165,wife:107,watch:74,collector:78,carpet:69,hatch:92,queen:131,
    digger:101,mourner:83,coffin:169,sexton:125,cremation:122,bonefire:105,goods:78,ghost:53,headstone:70,pit:79,resurrection:140,sineater:88,relative:161,
    loan:97,reckoning:144,pawn:45,interest:115,default:79,ledger:53,latefee:115,forged:78,unsigned:170,legbreaker:116,bailiff:42,foreclose:162,ninehundred:192,
    drover:163,baker:87,lamplighter:92,barkeep:70,fishwife:56,weaver:63,almoner:94,locksmith:60,butcher:91,watchman:91,tailor:77,cutpurse:138,chair:89,
    rain:82,fog:87,frost:95,wind:75,cat:132,otheryou:105,emptyhour:157,uprain:130};
  for(const id in RATE)D[id].rate=RATE[id]/100;
  const worth=q=>q.rate??.5+q.w*.1;
  const total=(g,p)=>{ let v=0; for(const u of g.p[p].h)v+=worth(K.def(g,u)); return v-g.p[p].less*.7; };
  // The chance of winning the match from the start of an hour, for side p.
  const W=[1.19,.33,-.07];
  function chance(g,p){ if(g.win>=0)return g.win===p?1:0; const a=g.p[p].c, b=g.p[1-p].c; const x=W[0]*(a-b)/Math.sqrt((a+b)*.5)+W[1]*(total(g,p)-total(g,1-p))+(g.lead===p?-W[2]:W[2]); return 1/(1+Math.exp(-x)); }
  // ---- guessing the cards that cannot be seen
  const COPIES={c:2,f:2,r:1,n:1};
  function pool(g,q){ const seen={}; const note=u=>{ if(g.own[u]===q)seen[g.all[u]]=(seen[g.all[u]]||0)+1; }; for(const P of g.p){ P.a.forEach(note); for(const c of P.r)if(!c.d)note(c.u); }
    const out=[]; for(const c of ALL){ if(c.house!=='stray'&&!g.houses[q].includes(c.house))continue; const n=c.house==='stray'?(c.rar==='f'?1:0):COPIES[c.rar]; for(let i=seen[c.id]||0;i<n;i++)out.push(c.id); } return out; }
  function imagine(g,me,base,r){
    const s=copy(g), q=1-me, Q=s.p[q]; s.all=s.all.slice(); s.rs=(r()*4294967296)>>>0; const bag=base.slice(); let left=bag.length;
    const take=()=>{ if(!left)return 'drover'; const i=Math.floor(r()*left), id=bag[i]; left--; bag[i]=bag[left]; bag[left]=id; return id; };
    // A secret is more often heavy than not. That is what a secret is for.
    for(const c of Q.r)if(c.d){ let id=take(); if(r()<.7){ const alt=take(); if((D[alt].hide||0)+D[alt].w>(D[id].hide||0)+D[id].w)id=alt; } s.all[c.u]=id; }
    for(const u of Q.h)if(g.own[u]===q)s.all[u]=take(); for(const u of Q.d)s.all[u]=take(); K.shuffle(s,s.p[me].d); return s; }
  // ---- playing an hour out quickly, and not stupidly
  function quick(s,r){
    const p=s.ask>=0?s.ask:s.turn;
    if(s.ask>=0){ const d=lead(s,p); return {t:d<-3&&r()<.7||d<-5?'bow':'take'}; }
    const P=s.p[p], m=lead(s,p), room=P.r.length<K.WIDE; let best=null, bv=-1e9;
    const drag=K.has(s,1-p,'drags')?3:1; { const rings=s.rope<=drag; bv=(rings?(m>0?9:-9):(m>0?1.3:-1.6)-(P.w>2?.3:0))+r()*1.6; }
    if(room)for(let i=0;i<P.h.length;i++){ const u=P.h[i], q=K.def(s,u);
      if(K.canUp(s,p,q)){ const n=K.tugOf(s,p,q), g=q.w+q.v, rings=s.rope<=n&&n>0; let v; if(rings){ let e=m+g; v=e>0?8+q.v-q.w*.35:-8+e*.1; } else v=g*.62-(m>0?-.08:.16)*n-.9; v+=r()*1.8; if(v>bv){ bv=v; best={t:'lay',u,down:0,i}; } }
      if(K.canDown(s,p,q)){ const g=q.w+(q.hide||0), rings=s.rope<=1&&!P.free; let v=rings?(m+g>0?7.5-g*.35:-8):g*.62-1.5; v+=r()*1.8; if(v>bv){ bv=v; best={t:'lay',u,down:1,i}; } } }
    if(!best)return {t:'wait'}; if(!best.down){ const a=K.aims(s,p,best.u); if(a&&a.length){ const q=K.def(s,best.u); best.o=q.t==='hand'?a.reduce((x,u)=>pawnable(s,u)>pawnable(s,x)?u:x,a[0]):a[Math.floor(r()*a.length)]; if(q.t!=='hand')for(let k=0;k<2;k++){ const o=a[Math.floor(r()*a.length)]; if(heft(s,o)>heft(s,best.o))best.o=o; } } } return best; }
  const pawnable=(s,u)=>K.def(s,u).w-K.def(s,u).v;
  const heft=(s,u)=>{ for(const P of s.p)for(const c of P.r)if(c.u===u)return c.d?K.def(s,u).w:K.def(s,u).w+c.b; return 0; };
  const lead=(s,p)=>{ const d=side(s,p)-side(s,1-p); return s.up?-d:d; };
  // ---- looking ahead
  const key=(s,m)=>m.t==='lay'?1+D[s.all[m.u]].n+(m.down?200:0)+(m.o===undefined?0:(K.def(s,m.u).t==='hand'?D[s.all[m.o]].n+1:m.o+1)*400):m.t==='wait'?-1:m.t==='swear'?-2:m.t==='take'?-3:-4;
  const node=()=>({n:0,w:0,kids:new Map(),seen:0});
  // A thinker: feed it time with run(), ask it with best().
  function start(g,me,opt={}){
    const r=opt.r||Math.random, base=pool(g,1-me), root=node(), hour=g.hour, now=moves(g,me); let runs=0;
    function once(){
      const s=imagine(g,me,base,r), path=[root], who=[]; let at=root, grew=false;
      while(s.win<0&&s.hour===hour&&!grew){ const p=s.ask>=0?s.ask:s.turn, ms=moves(s,p); let pick=null, pv=-1, fresh=0, chosen=null;
        for(const m of ms){ const k=key(s,m); let c=at.kids.get(k); if(!c||!c.n){ fresh++; if(r()*fresh<1){ pick=m; chosen=k; } continue; } c.seen++; }
        if(fresh){ const c=node(); c.seen=1; at.kids.set(chosen,c); at=c; grew=true; }
        else { for(const m of ms){ const k=key(s,m), c=at.kids.get(k), v=c.w/c.n+.55*Math.sqrt(Math.log(c.seen+1)/c.n); if(v>pv){ pv=v; pick=m; chosen=c; } } at=chosen; }
        who.push(p); path.push(at); play(s,pick); }
      let guard=0; while(s.win<0&&s.hour===hour&&guard++<60)play(s,quick(s,r));
      const v=chance(s,me); for(let i=1;i<path.length;i++){ path[i].n++; path[i].w+=who[i-1]===me?v:1-v; } root.n++; runs++; }
    // bias: how a person's nature leans on their judgement.
    function best(bias){ let b=null,bv=-1e9; for(const m of now){ const c=root.kids.get(key(g,m)); if(!c||!c.n)continue; let v=c.w/c.n-.35/Math.sqrt(c.n)*(c.n<12?1:.4); if(bias)v+=bias(m,g)||0; if(v>bv){ bv=v; b=m; } } return b||now[0]||{t:'wait'}; }
    const rate=()=>{ let v=0,n=0; root.kids.forEach(c=>{ if(c.n>n){ n=c.n; v=c.w/c.n; } }); return v; };
    return {run:n=>{ if(now.length<2)return; for(let i=0;i<n;i++)once(); },best,rate,get runs(){ return runs; },now,root}; }
  function choose(g,me,runs,opt={}){ const t=start(g,me,opt); t.run(runs); return t.best(opt.bias); }
  return {start,choose,chance,quick,worth,pool,W,imagine};
})();
