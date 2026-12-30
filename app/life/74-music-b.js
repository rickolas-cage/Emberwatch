// ---- the tunes, and what is done with them ------------------------------------------------
// The city has about two dozen tunes, written down below in steps of a scale: 0 is
// the home note, 7 the one above it, and what follows a colon is how many quavers
// it lasts. Nothing else is written down. What gets played on a given evening, who
// takes the tune, where they breathe, what they add on the way back round, is worked
// out bar by bar from the life's own seed, so no two evenings are the same and all
// of them can be whistled on the way home.
// Everything leans on D, because the great bells are an F and a B flat, and the thing
// that walks in the Still Hours carries a handbell that is very nearly a G sharp. That is the one
// note none of these tunes can sit beside. It was not a coincidence, once.
L.score=(()=>{
  const MODES={ionian:[0,2,4,5,7,9,11],dorian:[0,2,3,5,7,9,10],phrygian:[0,1,3,5,7,8,10],lydian:[0,2,4,6,7,9,11],mixo:[0,2,4,5,7,9,10],aeolian:[0,2,3,5,7,8,10],locrian:[0,1,3,5,6,8,10],harm:[0,2,3,5,7,8,11],phrdom:[0,1,4,5,7,8,10],toll:[0,1,3,6,7,8,10],lydaug:[0,2,4,6,8,9,11]};
  // [name, quavers to a bar, first half, its chords, second half, its chords]
  const BOOK={
    city:['Vaneth, Uphill',6,'0:2 4:4|5:2 4 3 2:2|3:2 4:2 1:2|1:5 r|0:2 4:4|6:2 5 4 3:2|2:3 3 1:2|0:5 r','0|3|6|4|0|3|2/6|0','7:3 6 5:2|6:2 4:4|5:3 4 3:2|4:5 r|7:3 8 6:2|5:2 3:2 4:2|2:2 3 2 1:2|0:5 r','0|2|3|4|6|3|2/6|0'],
    jig:['Vaneth, Downhill',6,'0:2 2 4:3|5 4 3 2:3|3:2 4 1:2 3|1:3 4:3|0:2 2 4:3|6 5 4 3:3|2 3 2 1 2 1|0:3 0:2 r','0|3|6|4|0|3|2/6|0','7 8 7 6:3|6 7 6 4:3|5 6 5 3:3|4:3 4 5 6|7 8 7 6:3|5:2 3 4:3|2:2 3 1 2 1|0:3 0:2 r','0|2|3|4|6|3|2/6|0'],
    march:['Vaneth, in Step',8,'0:3 4 4:4|5:2 4 3 2:4|3:2 4:2 2 1:3|1:6 r:2|0:3 4 4:4|6:2 5 4 3:4|2:3 3 1:4|0:6 r:2','0|3|6|4|0|3|2/6|0','7:3 6 5:4|6:2 4:6|5:3 4 3:4|4:6 r:2|7:3 8 6:4|5:3 3 4:4|2:2 3:2 1:4|0:6 r:2','0|2|3|4|6|3|2/6|0'],
    debt:['Nine Hundred',8,'4 4 4 4 3:2 2:2|3 3 3 3 2:2 1:2|2 2 2 2 1:2 0:2|-1:6 r:2|4 4 4 4 5:2 4:2|3 3 3 3 4:2 2:2|1 1 1 1 2:2 1:2|0:6 r:2','0|3|5|4|0|3|4|0','7:4 6b:2 5:2|6b:4 5:2 4:2|5:4 4:2 3:2|4:6 r:2|3:4 4:2 5:2|4:4 2:4|3:2 2:2 1:2 -1:2|0:6 r:2','5|2M|3|4|3|0|4|0'],
    toll:['It Comes Round',8,'0:5 1:3|0:8|0:5 1:3|3:8|r:2 3:2 2:2 1:2|0:8|0:5 4:3|3:8','05|05|05|05|05|05|05|05','7:5 8:3|7:8|7:3 6 5:4|3:8|r:2 3:2 2:2 1:2|0:8|1:8|0:8','05|05|05|05|05|05|05|05'],
    call:['Nobody on the Wall',6,'4:3 6 4:2|4:6|2:3 3 1:2|1:6|4:3 6 7:2|5:6|2:2 3 2 1:2|0:6','0|0|2|4|2|5|6|0','7:3 8 6:2|4:6|5:3 4 3:2|2:6|4:3 3 2:2|3:6|2:3 1 1:2|0:6','2|0|3|0|0|3|6|0'],
    wild:['The Long Grass',6,'4:6|6:2 4:4|3:2 2:4|r:6|0:2 2:2 3:2|4:6|2:2 0:4|r:6','05|05|05|05|05|05|05|05','6:6|7:2 6:4|4:2 3:2 2:2|4:6|r:6|0:2 2:2 3:2|2:2 0:4|r:6','05|05|05|05|05|05|05|05'],
    home:['Somebody Lit the Fire',8,'2:2 4:2 4:3 3|2:2 1:2 0:4|1:2 3:2 3:3 2|1:6 r:2|2:2 4:2 7:3 6|5:2 4:2 2:4|3:2 2 1 1:2 -1:2|0:6 r:2','0|5|1|4|0|5|1/4|0','5:3 4 3:4|4:3 3 2:4|3:2 2:2 1:2 2:2|1:6 r:2|5:3 6 7:4|4:3 3 2:4|1:2 2:2 3:2 -1:2|0:6 r:2','3|0|1|4|3|0|1/4|0'],
    love:['You Could Stay a Bit',6,'-3:2 2:4|1:3 0 -1:2|0:2 5:4|4:5 r|2:2 6:4|5:3 4 3:2|4:2 2:2 1:2|0:5 r','0|4|5|0|2|1|4|0','7:3 6 5:2|4:2 2:4|5:3 4 3:2|2:5 r|0:2 2:2 5:2|4:2 6:4|5 4 2:2 1:2|0:5 r','5|0|1|2|5|4|4|0'],
    sneak:['Somebody Else’s Stairs',8,'0 r 2 r 3# r 4 r|5 r 4 r 2:2 r:2|0 r 2 r 3# r 4 r|6 r 4 r 1:2 r:2|7 r 6b 5 4 r 2 r|5 4 3# 4 2:2 r:2|1 r 2 1 -1 r -1 r|0 r r 0 r:4','0|0|0|4|5|0|4|0','4 r 4 5 4 r 2 r|3 r 3 4 3 r 1 r|2 r 2 3 2 r 0 r|-1 r 1 r 4:2 r:2|4 r 4 5 4 r 2 r|3 r 5 4 3 r 5 r|4 r 3 2 1 r -1 r|0 r r 0 r:4','0|3|0|4|0|3|4|0'],
    cards:['The Third Queen',8,'r 4 3# 4 6b:2 5 4|2:3 0 r:4|r 3 2 3 5:2 4 3|1:3 -1 r:4|r 4 3# 4 6b:2 5 4|7:3 4 r:2 2 3|4:2 3 2 1 2 -1:2|0:3 r:5','0|0|3|4|0|0|4|0','r 7 6 7 8:2 7 6|4:3 1 r:4|r 6b 5 6b 7:2 6b 5|3:3 4 r:4|r 5 4 5 7:2 5 3|4:3 2 r:2 0 1|2:2 1 0 -1 1 4:2|0:3 r:5','4|4|5|3|3|0|4|0'],
    pit:['Sand, and What Is Under It',8,'0:3 0 1:2 0:2|0:3 4 3:2 2:2|0:3 0 1:2 3:2|2:3 1 0:4|4:3 4 5:2 4:2|3:3 3 4:2 3:2|1:3 3 2:2 1:2|0:8','05|05|1|05|05|3|1|05','7:3 7 8:2 7:2|7:3 6 5:2 4:2|5:3 5 6:2 5:2|4:8|3:2 3 4 5:2 3:2|2:2 2 3 4:2 2:2|1 1 2 3 2:2 1:2|0:8','05|05|1|05|3|05|1|05'],
    chase:['Not That Alley',8,'0 0 7 0 6 0 5 4|0 0 5 0 4 0 3 2|0 0 7 0 6 0 5 4|3 4 2 3 1 2 -1# 0|2 2 9 2 8 2 7 6|3 3 8 3 7 3 6 5|4 4 4 5 4 3 2 1|0 0 r 0 0 r 0 r','0|0|0|4M|2|3|4M|0','7:2 7 8 9:2 8 7|8:2 6 7 8:2 7 6|7:2 5 6 7:2 6 5|4 5 4 3 4:4|7:2 7 8 9:2 8 7|10 9 8 7 9 8 7 6|5 6 7 5 4 5 6# 4|7:2 0:2 r 0 0:2','0|6|5|4M|0|3|4M|0'],
    fight:['Hold Still',8,'0:2 0 1 2:2 1:2|0:2 0 1 2:2 4:2|3:2 3 4 5:2 4:2|2:3 1 0:4|7:2 7 6 5:2 4:2|5:2 5 4 3:2 2:2|1 2 3 2 1 2 1 -1|0:4 r:4','05|05|3|05|05|3|6|05','4:3 5 4:2 3:2|2:3 3 2:2 1:2|3:3 4 3:2 2:2|1:6 r:2|4:3 5 7:2 8:2|7:2 5:2 4:2 3:2|2:2 1 2 3:2 1:2|0:4 r:4','05|05|3|1|05|3|1|05'],
    race:['Six Legs',12,'0 2 4 0 2 4 5:2 4 2:3|1 3 5 1 3 5 6:2 5 3:3|2 4 6 2 4 6 7:2 6 4:3|7 6 5 4 3 2 1:3 4:3','0|1|0|4','7:3 7 8 9 8:2 7 6:3|6:3 6 7 8 7:2 6 5:3|5 6 7 6 5 4 5 4 3 2:3|1 2 3 2 1 -1 0:6','0|6|3|4/0'],
    fair:['Second Prize',6,'4:2 5 4:2 2|3 4 3 1:3|2:2 3 2:2 0|1:3 -3:3|4:2 5 4:2 2|3 4 5 4:3|2 3 2 1:2 -1|0:3 0:2 r','0|1|0|4|0|3|4|0','7:2 6 7:3|5:2 4 5:3|3 4 5 4 3 2|1:3 4:3|7:2 8 7 6 5|6 5 4 5:3|3 4 3 2 1 -1|0:3 0:2 r','0|5|3|4|0|5|4|0'],
    giant:['Taller Than the Weather',10,'0:6 1:4|0:6 -1:4|0:6 4:4|3:10|5:6 4:4|3:6 2:4|1:6 2:2 1:2|0:10','05|65|05|35|15|35|15|05','7:6 8:4|7:6 6:4|5:6 4:4|4:10|3:4 4:2 5:4|4:6 2:4|1:4 0:2 1:4|0:10','05|65|15|05|35|05|15|05'],
    glass:['Set Down Gently',6,'0:2 4:2 8:2|6:6|5:2 3:2 1:2|4:6|2:2 4:2 7:2|8:4 6:2|5:2 4:2 3:2|2:6','0|2|1|4|5|4|1|0','9:4 8:2|7:2 6:2 4:2|5:6|4:6|7:2 8:2 11:2|9:4 7:2|8:2 6:2 4:2|7:6','0|4|1|0|5|0|4|0'],
    clerk:['The Clerk’s Other Shoe',6,'0:2 2 4:2 5|6 5 4 2:3|3:2 4 5 4 3|4 2 1 1:3|0:2 2 4:2 5|6 5 4 7:3|6 4 2 3 2 1|0:3 0:2 r','0|2|3|4|0|0|2/6|0','7:2 8 9 8 7|6:2 4 4:3|7:2 8 9 8 7|8 6 5 4:3|9:2 8 7 8 6|5 6 7 4:2 5|6 4 2 3 2 1|0:3 0:2 r','0|2|0|4|2|3|2/6|0'],
    geese:['Twelve Geese and a Constable',8,'0 0 2 4 4:2 2:2|5 4 2 4 1:4|0 0 2 4 4:2 2:2|3 2 1 2 0:4|0 0 2 4 4:2 2:2|5 4 2 4 1:4|3 4 5 6 5 4 2 1|0:2 0:2 0:2 r:2','0|0/4|0|3/0|0|0/4|3/0|0','7:2 6 5 4:2 2:2|3 4 5 6 4:4|7:2 6 5 4:2 2:2|1 2 3 1 0:4|9:2 8 7 8:2 4:2|7:2 6 5 6:2 4:2|5 4 3 5 4 2 1 -1|0:2 0:2 0:2 r:2','0|3/0|0|4/0|0/4|0/6|3/4|0'],
    madame:['Madame Will See You Later',6,'4:2 3# 4 5 4|2:4 0:2|3:2 2 3 4 3|1:5 r|2:2 1 2 3 2|0:4 5:2|4:2 2:2 1:2|0:5 r','0|0|3|4|0|5|4|0','9:2 8:2 7:2|6:4 4:2|8:2 7:2 6b:2|5:4 3:2|7:2 6b:2 5:2|4:4 2:2|3:2 2 3 1:2|0:5 r','0|4|6bM|3|5|0|4|0'],
    cupboard:['Nothing in the Cupboard',8,'0:2 2:2 3:2 4:2|5:3 4 2:4|3:2 4:2 2:2 1:2|0:6 r:2|4:2 5:2 7:2 6:2|5:3 4 4:4|2:2 3:2 1:2 -1:2|0:6 r:2','0|5/0|3/4|0|0/4|3/0|0/4|0','7:3 6 5:2 4:2|5:3 4 2:4|3:3 2 1:2 2:2|1:6 r:2|4:2 5:2 7:2 6:2|5:3 4 4:4|2:2 3:2 1:2 -1:2|0:6 r:2','0/3|5/0|3/1|4|0/4|3/0|0/4|0'],
    hind:['The Near Hind Leg',7,'0 2 4 2 4:3|5 4 3 4 2:3|3 2 1 2 3:2 1|4 2 1 2 0:3|0 2 4 2 4:3|5 4 3 4 7:3|6 5 4 3 2:2 1|0 0 r 0 0:2 r','0|3/0|1|0|0|3/0|6/0|0','7 7 6 6 4:3|5 5 4 4 2:3|3 4 5 4 3:2 1|4 2 1 -1 0:3|7 8 9 8 7:3|6 7 8 7 4:3|5 4 3 2 1:2 2|0 0 r 0 0:2 r','0|3/0|3|0|0|6/0|3/1|0']
  };
  const note=s=>{ const m=/^(r|-?\d+)([#b]?)(?::(\d+))?$/.exec(s); return {d:m[1]==='r'?null:+m[1],a:m[2]==='#'?1:m[2]==='b'?-1:0,n:+(m[3]||1)}; };
  const bar=s=>{ let t=0; const o=[]; for(const w of s.trim().split(/\s+/)){ const q=note(w); if(q.d!==null)o.push({d:q.d,a:q.a,t,n:q.n}); t+=q.n; } o.len=t; return o; };
  const chord=s=>{ const m=/^(-?\d)([#b]?)([Mm5]?)$/.exec(s); return {d:+m[1],a:m[2]==='#'?1:m[2]==='b'?-1:0,q:m[3]}; };
  const har=s=>s.split('|').map(b=>b.split('/').map(chord));
  const TUNES={}; for(const k in BOOK){ const [name,u,a,ha,b,hb]=BOOK[k]; TUNES[k]={id:k,name,u,A:{m:a.split('|').map(bar),h:har(ha)},B:{m:b.split('|').map(bar),h:har(hb)}}; }
  const step=(mode,d)=>{ const o=Math.floor(d/7); return MODES[mode][d-o*7]+12*o; };
  // The three notes of a chord, counted in semitones from the home note.
  const triad=(mode,c)=>{ const r=step(mode,c.d)+c.a; if(c.q==='5')return [r,r+7,r+12]; const t=c.q==='M'?r+4:c.q==='m'?r+3:step(mode,c.d+2)+(c.a?c.a:0), f=c.q?r+7:step(mode,c.d+4)+(c.a?c.a:0); return [r,t,f]; };
  // ---- what a player does to a tune the second time
  // A bar nobody wrote chords for gets the ones that fit it best.
  function fit(ms,mode){ let last=null; return ms.map((b,i)=>{ let best=null, bs=-1e9; for(const d of [0,3,4,5,6,2,1]){ const t=triad(mode,{d,a:0,q:''}).map(x=>((x%12)+12)%12); if((t[2]-t[0]+12)%12!==7)continue; let s=(d===0?.7:0)+(d===last?-.4:0)+(i===ms.length-1&&d===0?4:0)-(d===1?.4:0); for(const q of b){ const p=((step(mode,q.d)+q.a)%12+12)%12; s+=(t.includes(p)?1:-.7)*q.n*(q.t===0?1.6:1); } if(s>bs){ bs=s; best=d; } } last=best; return [{d:best??0,a:0,q:''}]; }); }
  const like=(b,f)=>{ const o=b.map(q=>({...q,...f(q)})); o.len=b.len; return o; };
  const TURN={
    // little steps between big ones, and a flick on to the long notes
    orn:(A,r)=>({m:A.m.map((b,i)=>{ const o=[]; o.len=b.len; b.forEach((q,j)=>{ const nx=b[j+1]||(A.m[i+1]||[])[0], gap=nx?nx.d-q.d:0; if(q.n>=2&&q.n<=3&&nx&&Math.abs(gap)>=2&&r()<.6){ o.push({...q,n:q.n-1},{d:q.d+(gap>0?1:-1),a:0,t:q.t+q.n-1,n:1}); return; } if(q.n>=3&&r()<.55){ o.push({d:q.d+1,a:0,t:q.t,n:.34,soft:1},{...q,t:q.t+.34,n:q.n-.34}); return; } if(q.n>=4&&r()<.5){ o.push({...q,n:q.n-2},{d:q.d+1,a:0,t:q.t+q.n-2,n:1},{d:q.d,a:q.a,t:q.t+q.n-1,n:1}); return; } o.push(q); }); return o; }),h:A.h}),
    // only the bones of it
    thin:A=>({m:A.m.map(b=>{ const o=[]; o.len=b.len; for(const q of b)if(q.t===0||q.n>=3||q.t>=b.len/2&&!o.some(p=>p.t>=b.len/2))o.push({...q}); o.forEach((q,i)=>q.n=(o[i+1]?o[i+1].t:Math.max(q.t+q.n,b.len-1))-q.t); return o; }),h:A.h}),
    // up a step or two, and the ground moves with it
    seq:(A,r,mode)=>{ const k=[2,-2,3][Math.floor(r()*3)], m=A.m.slice(0,4).map(b=>like(b,q=>({d:q.d+k,a:0}))).concat(A.m.slice(4)); return {m,h:fit(m.slice(0,4),mode).concat(A.h.slice(4))}; },
    // the first bar, and again, and again, as if trying to remember
    frag:(A,r,mode)=>{ const a=A.m[0], m=[a,like(a,q=>({d:q.d+1})),like(a,q=>({d:q.d-1})),A.m[3],a,like(a,q=>({d:q.d+2})),A.m[6],A.m[7]]; return {m,h:fit(m,mode)}; },
    // upside down
    inv:(A,r,mode)=>{ const m=A.m.map(b=>like(b,q=>({d:4-q.d,a:0}))); const l=m[m.length-1]; if(l.length)l[l.length-1].d=0; return {m,h:fit(m,mode)}; },
    // twice as slow
    aug:A=>{ const m=[],h=[]; A.m.slice(0,4).forEach((b,i)=>{ const U=b.len, x=[],y=[]; x.len=y.len=U; for(const q of b){ const t=q.t*2,n=q.n*2; (t<U?x:y).push({d:q.d,a:q.a,t:t%U,n:Math.min(n,U*2-t)}); } m.push(x,y); h.push(A.h[i],A.h[i]); }); return {m,h}; },
    // the last of it
    tail:A=>({m:A.m.slice(-4),h:A.h.slice(-4)}),
    half:A=>({m:A.m.slice(0,4),h:A.h.slice(0,4)}),
    plain:A=>A
  };
  // ---- who plays, and how
  // A part: what it does (role), on what (i), how far above the home note (o), how
  // loud (v), where it sits (p), how much of the room is in it (s), in which kinds of
  // bar (in: i before the tune, v without it, g the gaps, A and B the tune itself,
  // + only when everybody is in), and w, a loudness the moment can turn up and down.
  const still=s=>s.w===2, ember=s=>s.w===3, busy=s=>s.w===1;
  const DR='d', drone=(i,o,v,e={})=>({role:'drone',i,o,v,notes:[0,4],p:-.15,s:.3,in:'ivgAB',...e}), pad=(i,o,v,e={})=>({role:'pad',i,o,v,p:.1,s:.45,in:'ivAB',...e}), arp=(i,o,v,pat,e={})=>({role:'arp',i,o,v,pat,p:.25,s:.2,in:'ivAB',...e}), bass=(i,o,v,pat,e={})=>({role:'arp',i,o,v,pat,p:0,s:.08,in:'vAB',low:true,...e}), lead=(i,o,v,e={})=>({role:'lead',i,o,v,p:-.1,s:.28,in:'AB',...e}), harm=(i,o,v,e={})=>({role:'harm',i,o,v,p:.35,s:.28,in:'+',...e}), perc=(v,pat,e={})=>({role:'perc',v,pat:[].concat(pat),p:.05,s:.12,in:'vAB',...e}), riff=(i,o,v,txt,e={})=>({role:'riff',i,o,v,txt,p:0,s:.1,in:'ivAB',...e}), drift=(i,o,v,dens,e={})=>({role:'drift',i,o,v,dens,p:.3,s:.6,in:'ivgAB',...e}), bells=(v,e={})=>({role:'bell',i:'bell',o:12,v,p:-.3,s:.6,in:'ivAB',...e});
  const pickOf=(r,a)=>a[Math.floor(r()*a.length)%a.length];
  // The walk: a way in, the tune, room to breathe, and one of several ways on.
  const walk=(r,n,st)=>{ const h=st.head&&TUNES[st.head]&&n%3===1?'h':''; if(n===0)return 'i2 A g2 '+(h?'hA/1':'A:ans')+' g6'; return pickOf(r,['i2 B/1 A:orn+ g8','i2 A:thin/1 B:ans+ g8','i2 A:frag g2 A+ g10','i2 A:seq/1 B+ g8','v4 A:orn/1 g4 B:thin g10','i2 A:aug/1 g2 A:orn+ g8']).replace('i2',h?'i2 hA:orn/1 g2':'i2'); };
  const band=(own,other)=>(r,n)=>{ const t=n%3===2?other:'', T=t?t+'!':''; return n===0?'v2 A A:orn/1+ B B+ A:orn+ g5':pickOf(r,['v2 '+T+'A '+T+'A:orn/1 '+T+'B '+T+'B+ '+T+'A+ g6','v4 '+T+'A/1 '+T+'B '+T+'A:orn+ '+T+'B:orn+ '+T+'A+ g7','v2 '+T+'A:thin/1 '+T+'A '+T+'B:orn '+T+'A+ '+T+'B+ g6']); };
  const J6='X.oo.o', J6b='x.gxog';
  const MOODS={
    // -- the wards
    old:{name:'the old streets',mode:s=>s.w===3?'aeolian':'dorian',root:50,upm:s=>[158,166,150,140][s.w]||158,tunes:['city'],vamp:'0|6|3|0',plan:walk,gain:.72,
      parts:[drone('gurdy',-12,.17,{w:s=>s.x*.3+.6}),arp('dulc',0,.24,'0.2.12'),bass('pizz',-12,.40,'0...2.'),lead('flute',12,.42,{lag:.05}),lead('viol',0,.62),harm('viol',0,.36),perc(.34,['x..go.'],{w:s=>busy(s)?1:.0}),bells(.12)]},
    citadel:{name:'the Citadel',mode:s=>s.w===3?'aeolian':'dorian',root:50,upm:126,tunes:['city'],vamp:'0|5M|3|0',gain:.54,plan:(r,n)=>n===0?'i4 A g2 B+ g4':pickOf(r,['i2 A:aug g2 A+ g6','i2 B/1 A+ g6','v4 A:orn B+ g8','i2 A/1 A:seq+ g6']),
      parts:[pad('organ',-12,.34,{n:4,s:.6}),bass('viol',-12,.4,'0:6',{long:true,in:'ivAB',s:.3}),lead('viol',12,.54,{s:.45}),lead('choirO',12,.49,{s:.7}),harm('choirO',0,.44,{s:.7}),drone('choirM',-12,.16,{in:'gi',notes:[0],stay:true}),bells(.24,{o:0,theme:true}),perc(.42,['x.....|x...x.'],{s:.5,p:0})]},
    market:{name:'the Cinder Market',mode:s=>s.w===3?'aeolian':'dorian',root:50,upm:s=>[300,322,280,268][s.w]||300,tunes:['jig','clerk'],vamp:'0|6|3|4',gain:.74,plan:(r,n)=>n===0?'v4 A A:orn/1+ g4 B/1 A+ g12':pickOf(r,['v4 A/1 B+ g4 1!A A:orn+ g14','v4 A:orn B/1 A+ g12','g4 A:thin/1 g2 A:orn B+ g14','v4 1!A 1!B/1 A+ g12']),
      parts:[drone('gurdy',-12,.17,{in:'ivAB'}),bass('pizz',-12,.36,'0..2..'),arp('psal',0,.17,'.12.12',{p:.45}),lead('dulc',12,.48,{p:-.2}),lead('gurdy',12,.34,{p:.15}),harm('flute',12,.37),perc(.4,[J6,'..b..b'],{fill:'xoxoxo',w:s=>[.7,1,.3,.4][s.w]}),perc(.16,['j..j.j'],{in:'+',p:.4})]},
    poor:{name:'the low streets',mode:'aeolian',root:50,upm:s=>s.w===3?118:130,tunes:['city'],vamp:'0|3|0|4',plan:walk,gain:.69,
      parts:[drone('viol',-12,.32,{notes:[0]}),bass('pizz',-12,.37,'0..4..'),lead('box',24,.36,{miss:.1,p:.2,s:.35}),lead('viol',0,.72,{lag:.12,s:.2}),harm('pizz',12,.45),arp('psal',0,.12,'..1.2.',{in:'AB'}),perc(.22,['..T..T'],{in:'v+'}),drift('box',24,.1,.06,{in:'g',s:.7})]},
    walls:{name:'under the walls',mode:'aeolian',root:50,upm:116,tunes:['call'],vamp:'05|05|05|05',gain:.70,plan:(r,n)=>n===0?'g2 A:half g6 A g8':pickOf(r,['g4 B:half/1 g8','g2 A:thin g10 A:tail/1 g6','g2 A:ans g12','g4 B g10','g3 A:frag/1 g10']),
      parts:[drone('viol',-12,.22,{notes:[0,4],w:s=>.7+.3*(s.rain||0),s:.5}),lead('flute',12,.44,{s:.75,free:.12}),lead('viol',0,.52,{s:.6,free:.1}),drift('psal',12,.12,.05,{in:'gAB'}),perc(.3,['x.....|......|......|......'],{in:'gAB',s:.8})]},
    wilds:{name:'out past the walls',mode:'aeolian',root:50,upm:92,tunes:['wild'],vamp:'05|05|05|05',gain:.70,plan:(r,n)=>pickOf(r,['g8 A:half g10','g10 B:half/1 g8','g8 A:tail/1 g14','g14 B:thin g10']),
      parts:[{role:'swell',i:'choirM',o:0,v:.3,every:6,len:4,notes:[0,4,2],p:-.4,s:.9,in:'g'},{role:'swell',i:'viol',o:-12,v:.26,every:5,len:3,notes:[0,0,4],p:.2,s:.5,in:'gAB'},lead('flute',12,.64,{s:.9,free:.2}),lead('psal',12,.48,{s:.8,free:.2}),drift('psal',12,.14,.035,{s:.8,in:'g',penta:true})]},
    // -- the Still Hours, and what they are for
    still:{name:'the Still Hours',mode:'aeolian',root:50,upm:60,tunes:['wild'],vamp:'05|05|05|05',gain:.60,plan:(r,n)=>n%5===4?'g6 A:tail g6':'g12',u:8,
      parts:[{role:'swell',i:'viol',o:-12,v:.34,every:3,len:1.25,notes:[0,0,0,1,0,4,0],p:0,s:.35,in:'g',trem:true},{role:'swell',i:'breath',o:0,v:.09,every:3,off:2,len:.6,notes:[0],p:.1,s:.5,in:'g'},lead('box',24,.12,{s:.9,miss:.3,free:.3})]},
    toller:{name:'the one that walks',mode:'toll',root:50,upm:s=>108+Math.round((s.near||0)*3)*12,tunes:['toll'],vamp:'05|05|05|05',gain:.77,plan:(r,n)=>n===0?'g2 A g2 A:thin/1':pickOf(r,['g2 A+ g2 B','g4 A:half/1 B+','g2 B/1 g2 A:tail','g3 A:orn+ g2 B:thin/1','A/1 g4 B+']),
      parts:[drone('viol',-24,.5,{notes:[0],every:2,s:.3,stay:true}),lead('viol',-12,.72,{s:.35,w:s=>.35+.65*s.near}),lead('choirO',0,.39,{s:.8}),{role:'swell',i:'choirA',o:0,v:.42,every:4,len:3,notes:[3,1,3,4],cluster:[0,1,3],p:.2,s:.8,in:'gAB',w:s=>L.clamp((s.near-.35)*2,0,1)},perc(.8,['h.......','h...h...','h.h.h.h.'],{in:'gAB',pick:s=>s.near>.72?2:s.near>.4?1:0,s:.1,w:s=>.25+.75*s.near}),{role:'trem',i:'fiddle',o:12,v:.16,notes:[3,1],p:-.5,s:.3,in:'gAB',w:s=>L.clamp((s.near-.55)*2.4,0,1)},riff('buzz',0,.3,'0:3 0:3 0:2',{in:'gAB',w:s=>L.clamp((s.near-.7)*3.5,0,1)}),{role:'swell',i:'rub',o:0,v:.2,every:4,off:2,len:1,notes:[0],p:.4,s:.6,in:'gAB'}]},
    // -- trouble
    chase:{name:'somebody running',mode:'aeolian',root:50,upm:304,tunes:['chase'],vamp:'0|0|6|4M',gain:.64,urgent:true,plan:(r,n)=>n===0?'v2 A B+ v2':pickOf(r,['A:orn/1 B+ v2','v2 A/1+ B','B/1 A+ v4','A:seq B+ v2']),
      parts:[bass('pizz',-12,.41,'00.0.02.',{in:'ivABg'}),riff('gurdy',0,.24,'0 0 r 0 0 r 0 0',{p:-.35,leg:.6}),lead('fiddle',12,.58,{leg:.72}),lead('dulc',12,.64),harm('gurdy',12,.25),perc(.62,['X.oxo.Xo','..b...b.'],{fill:'xoxoXoXo',in:'ivgAB'}),perc(.3,['j.j.j.jj'],{in:'+',p:.4}),riff('buzz',0,.22,'0:3 0:3 0:2',{w:s=>s.x})]},
    fight:{name:'a fight',mode:'phrdom',root:50,upm:264,tunes:['fight','march'],vamp:'05|05|1|05',gain:.64,urgent:true,steady:true,plan:(r,n)=>n===0?'v2 A B+':pickOf(r,['v2 A:orn/1+ B','B/1 A+ v2','v2 1!A+ B','A:frag B+']),
      parts:[perc(.85,['X..xX.x.|X..xX.xo','S...S...'],{fill:'X.xoXoXX',in:'ivgAB'}),perc(.34,['..o..oo.','b.bb.b.b'],{in:'ivgAB',p:.35}),riff('viol',-12,.62,'0:2 0 1 0:2 -1 0',{leg:.7,in:'ivgAB'}),riff('gurdy',0,.22,'0 r 0 0 r 0 0 r',{leg:.6,p:-.3}),riff('buzz',0,.3,'0:3 0:3 0:2',{p:-.3}),lead('fiddle',12,.55,{leg:.8}),lead('gurdy',12,.49,{leg:.85}),harm('gurdy',0,.28),pad('choirA',0,.22,{in:'+',n:3,w:s=>.4+.6*s.x})]},
    prowl:{name:'other people’s houses',mode:'harm',root:50,upm:184,tunes:['sneak'],vamp:'0|0|4|0',gain:.76,plan:(r,n)=>n===0?'v2 A g3 B g6':pickOf(r,['v2 A:thin/1 g4 B/1 g6','v4 A g8','g4 B:orn g8 A:tail g4']),
      parts:[bass('pizz',-12,.34,'0...2...',{in:'ivgAB'}),lead('pizz',12,.50,{p:-.2,s:.15}),lead('psal',12,.26,{p:.2}),perc(.2,['T...T...'],{in:'ivgAB',p:.5,s:.3}),{role:'trem',i:'viol',o:12,v:.2,notes:[0,1,3],p:.3,s:.25,in:'ivgAB',w:s=>L.clamp((s.x-.3)*1.6,0,1)},perc(.55,['h...h...'],{in:'ivgAB',w:s=>L.clamp((s.x-.2)*1.5,0,1),s:.05}),drone('viol',-12,.14,{notes:[0],s:.3})]},
    // -- under it
    under:{name:'under the city',mode:s=>['dorian','aeolian','aeolian','phrygian','phrygian','locrian','locrian','toll','toll','toll'][Math.min(9,s.depth||1)],root:s=>50-Math.floor(Math.min(9,s.depth||1)/2),upm:s=>112-(s.depth||1)*4,tunes:['city'],vamp:'05|05|05|05',gain:.62,plan:(r,n,s)=>pickOf(r,(s.depth||1)<3?['g4 A:inv g8','g6 A:inv/1 g10','g4 A:inv:half g8']:['g6 A:inv/1 g10','g8 A:inv:half g12','g8 A:inv:tail/1 g10']),
      parts:[drone('viol',-24,.42,{notes:[0],s:.45,stay:true}),{role:'swell',i:'choirM',o:-12,v:.4,every:5,len:3,notes:[0,1,0,4],p:-.3,s:.9,in:'gAB',w:s=>L.clamp((s.depth-2)*.5,0,1)},lead('psal',0,.39,{s:.75,free:.12}),lead('viol',-12,.65,{s:.5}),drift('psal',12,.13,.07,{in:'gAB',s:.9,w:s=>1-.06*(s.depth||0)}),drift('organ',-12,.12,.03,{in:'g',s:.8,n:5,w:s=>s.depth>5?1:0}),{role:'swell',i:'rub',o:0,v:.24,every:7,off:3,len:1,notes:[0],p:.5,s:.7,in:'g'},perc(.6,['h.....'],{in:'gAB',s:.3,w:s=>s.depth>7?1:0}),bells(.08,{o:12,w:s=>s.depth>8?1:0})]},
    // -- the taverns. Each has a band, and each band has a tune it thinks of as its own.
    keg:{name:'the band at the Cinder and Keg',mode:'dorian',root:50,upm:s=>[318,330,300,348][s.w],tunes:['clerk'],vamp:'0|6|0|6',gain:.72,plan:band('clerk','geese'),
      parts:[drone('gurdy',-12,.13,{in:'ivAB'}),bass('pizz',-12,.41,'0..2..'),arp('dulc',0,.22,'.12.12',{p:.4}),lead('fiddle',12,.60,{lag:.06,sour:.05,slide:.3,p:-.35}),lead('flute',24,.36,{p:.25}),harm('fiddle',12,.26,{p:.3}),perc(.44,['X.go.g'],{fill:'xoxoxo'}),perc(.2,['s.ss.s'],{in:'AB',p:.5}),perc(.3,['S..S..'],{in:'+B',s:.2})]},
    south:{name:'the band at the Southgate Rest',mode:'mixo',root:43,upm:s=>[256,268,240,284][s.w],tunes:['geese'],vamp:'0|3/0|0|4/0',gain:.73,plan:band('geese','hind'),
      parts:[bass('pizz',0,.40,'0.2.0.2.'),arp('dulc',12,.24,'.1.2.1.2',{p:.4}),lead('gurdy',19+5,.54,{p:-.3}),lead('fiddle',24,.58,{lag:.07,sour:.04,slide:.35,p:.2}),harm('gurdy',12,.33,{p:-.2}),perc(.46,['X..oX.o.'],{fill:'xoxoXxXx'}),perc(.24,['.b.b.bb.'],{p:.5}),perc(.34,['S...S...'],{in:'+B',s:.2})]},
    finch:{name:'the trio at the Gilded Finch',mode:'harm',root:50,upm:s=>[178,184,166,190][s.w],tunes:['madame'],vamp:'0|3|4|0',gain:.89,plan:band('madame','cards'),
      parts:[bass('pizz',-12,.48,'0.....'),arp('psal',0,.2,'..12.1',{p:.4}),arp('pizz',0,.24,'..2.2.',{p:.2}),lead('viol',12,.46,{slide:.4,p:-.25,lag:.05}),lead('flute',12,.42,{p:.3}),harm('viol',0,.34,{p:-.1}),perc(.14,['..k.k.'],{p:.4}),perc(.2,['x.....'],{in:'+B'})]},
    way:{name:'the almshouse harmonium',mode:'ionian',root:53,upm:s=>[150,154,138,146][s.w],tunes:['cupboard'],vamp:'0|3|0|4',gain:.64,plan:band('cupboard','home'),
      parts:[pad('organ',0,.24,{n:3,s:.25}),bass('viol',-12,.4,'0:4 2:4',{long:true}),lead('organ',12,.36,{leg:1,p:-.1}),lead('viol',12,.56,{sour:.04,p:.25}),harm('choirO',0,.40,{s:.4}),arp('psal',12,.1,'0.1.2.1.',{in:'B'}),drone('organ',-12,.08,{in:'g',notes:[0]})]},
    drove:{name:'the band at the Drovers’ Rest',mode:'mixo',root:50,upm:s=>[300,310,280,330][s.w],tunes:['hind'],vamp:'0|0|6|0',gain:.63,plan:band('hind','clerk'),
      parts:[bass('pizz',-12,.40,'0.2.0.2'),riff('gurdy',0,.18,'0:2 0:2 0:3',{leg:.7,p:-.3,in:'vAB'}),riff('buzz',0,.22,'0:2 0:2 0:3',{p:-.3,in:'+'}),lead('fiddle',12,.64,{slide:.3,sour:.06,p:-.1}),lead('gurdy',12,.51,{p:.2}),harm('dulc',12,.41,{p:.3}),perc(.5,['X.o.X.o','S.S.S..'],{fill:'xoxoXoX'}),perc(.24,['s.s.s.s'],{in:'AB',p:.5}),perc(.3,['..c.c..'],{in:'+',s:.25})]},
    // -- indoors
    home:{name:'home',mode:'ionian',root:53,upm:144,tunes:['home'],vamp:'0|5|3|4',gain:.74,plan:(r,n)=>n===0?'i2 A g4 B/1 A+ g8':pickOf(r,['i2 A/1 B+ g10','v4 A:orn g4 B:thin/1 g10','i2 B A:orn/1+ g12','v2 A:ans B+ g10']),
      parts:[arp('dulc',0,.2,'0.2.1.2.'),bass('viol',-12,.34,'0:8',{long:true}),lead('box',12,.40,{p:.15,s:.3}),lead('viol',12,.37,{p:-.25}),harm('psal',12,.25),pad('viol',0,.16,{n:2,in:'+B',p:-.3}),drift('box',24,.08,.04,{in:'g'})]},
    assay:{name:'the Cold Assay',mode:'harm',root:50,upm:176,tunes:['debt'],vamp:'0|3|4|0',gain:.75,plan:(r,n)=>n===0?'v2 A g3 B/1 A:orn/1+ g6':pickOf(r,['v2 A/1 B+ g6','g2 A:thin B g8','v2 A:orn+ g8']),
      parts:[bass('pizz',-12,.39,'0...2...'),pad('organ',-12,.15,{n:3,s:.4,p:-.3}),lead('pizz',12,.53,{p:-.15}),lead('viol',0,.57,{leg:.7}),harm('box',24,.17),perc(.26,['T.T.T.T.'],{in:'ivgAB',p:.5}),perc(.2,['....b...'],{p:-.5})]},
    chapel:{name:'a cracked organ',mode:'dorian',root:50,upm:112,tunes:['city','cupboard'],vamp:'0|3|6|0',gain:.64,plan:(r,n)=>n===0?'i2 A g2 B+ g4':pickOf(r,['i2 A:aug g3','i2 A+ B g4','v2 A:seq/1 A+ g4','i2 B/1 A+ g6']),
      parts:[pad('organ',-12,.34,{n:4,s:.75}),bass('organ',-24,.36,'0:6',{long:true,in:'ivAB',s:.6}),lead('organ',12,.39,{leg:1,s:.7}),lead('choirO',12,.52,{s:.85}),harm('choirA',0,.31,{s:.85}),drone('organ',-12,.1,{in:'g',notes:[0,4],s:.7})]},
    // -- scenes that other people run
    pit:{name:'the pit',mode:'phrdom',root:50,upm:224,tunes:['pit'],vamp:'05|05|1|05',gain:.66,urgent:true,steady:true,plan:(r,n)=>n===0?'v4 A B+':pickOf(r,['v2 A:orn/1+ B','B+ A:frag/1','v2 A+ B/1+']),
      parts:[perc(.8,['X..X..x.','S..S..S.'],{fill:'X.XxXxXX',in:'ivgAB'}),perc(.3,['..c..cc.'],{in:'ivgAB',s:.35,p:.3,w:s=>.4+.6*s.x}),riff('buzz',0,.34,'0:3 0:3 0:2',{p:-.3,in:'ivgAB'}),drone('gurdy',-12,.24,{in:'ivgAB',stay:true}),riff('viol',-12,.5,'0:3 0:3 1:2',{leg:.8,in:'vAB'}),lead('gurdy',12,.54),lead('fiddle',12,.57),harm('gurdy',0,.31),pad('choirA',0,.2,{in:'+',w:s=>s.x})]},
    race:{name:'something with six legs',mode:'mixo',root:50,upm:396,tunes:['race'],vamp:'0|0|6|4M',gain:.75,urgent:true,plan:(r,n)=>n===0?'v2 A B+ A:orn/1':pickOf(r,['A/1+ B','B:orn+ A+','v1 A B/1+']),
      parts:[bass('pizz',-12,.36,'0..0..2..0..',{in:'ivAB'}),arp('dulc',0,.24,'012012012012',{p:.35}),lead('fiddle',12,.72,{leg:.75,p:-.2}),lead('flute',24,.46,{leg:.8}),harm('gurdy',12,.28),perc(.46,['X.ox.oX.ox.o|X.ox.oX.oxoo|X.ox.oX.ox.o|X.oX.ox.oX.o'],{fill:'xoxoxoxoXoXo',in:'ivgAB'}),perc(.22,['b..bb.b..bb.'],{p:.45,in:'ivgAB',w:s=>.4+.6*s.x})]},
    giant:{name:'something enormous',mode:'phrygian',root:50,upm:122,tunes:['giant'],vamp:'05|05|15|05',gain:.59,plan:(r,n)=>n===0?'v2 A B+':pickOf(r,['v1 A:orn/1+ B+','B/1 A+','v2 A+ B']),
      parts:[perc(.95,['X.....X...','S.....S...'],{fill:'X.x.x.X.XX',in:'ivgAB',s:.35}),drone('viol',-24,.55,{in:'ivgAB',every:2,stay:true}),bass('organ',-24,.4,'0:10',{long:true,in:'vAB',s:.4}),lead('gurdy',0,.58,{s:.3}),lead('choirA',12,.68,{s:.7}),harm('viol',-12,.71),pad('choirO',0,.3,{in:'+B',s:.7}),riff('buzz',0,.3,'0:6 0:4',{w:s=>.3+.7*s.x})]},
    cards:{name:'a table at the back',mode:'harm',root:50,upm:172,swing:.3,tunes:['cards'],vamp:'0|0|3|4',gain:.83,plan:(r,n)=>n===0?'v2 A g2 B/1 A+ g4':pickOf(r,['v2 A:orn/1 B g4','v4 B/1 A:orn+ g4','g2 A:ans B+ g6']),
      parts:[bass('pizz',-12,.40,'0.1.2.1.',{in:'ivgAB'}),arp('dulc',0,.17,'...1..2.',{p:.4}),lead('flute',12,.47,{p:-.25,slide:.2}),lead('viol',0,.62,{slide:.4,p:.1}),harm('psal',12,.25),perc(.14,['..k...k.'],{in:'ivgAB',p:.45}),perc(.16,['....b..b'],{p:-.45})]},
    glass:{name:'glass',mode:'lydian',root:53,upm:116,tunes:['glass'],vamp:'0|1|0|4',gain:.82,plan:(r,n)=>n===0?'i2 A g3 B/1 g4':pickOf(r,['i2 B A:orn/1 g6','i2 A:thin/1 B+ g6','v4 A:frag g6']),
      parts:[pad('glass',12,.2,{n:3,s:.7}),lead('box',12,.36,{s:.55,p:.2}),lead('glass',12,.41,{s:.7,p:-.2}),harm('box',24,.13,{s:.6}),drift('box',24,.13,.16,{s:.7}),bass('pizz',-12,.32,'0.....'),bells(.1,{o:24})]},
    heist_calm:{name:'a plan, so far',mode:'harm',root:50,upm:200,tunes:['sneak'],vamp:'0|0|3|4',gain:.79,plan:(r,n)=>n===0?'v4 A g2 B/1 A+ v2':pickOf(r,['v2 A:orn/1 B+ g4','B A:thin/1 g4','v2 A:frag B/1+ g4']),
      parts:[bass('pizz',-12,.36,'0..0..2.',{in:'ivgAB'}),lead('pizz',12,.58,{p:-.25}),lead('flute',12,.43,{leg:.7,p:.25}),harm('psal',12,.23),perc(.22,['T.TT.TT.'],{in:'ivgAB',p:.4}),perc(.26,['x..g..x.'],{in:'ivgAB'}),pad('viol',0,.17,{n:2,in:'B+',w:s=>.4+.6*s.x})]},
    heist_alarm:{name:'a plan, no longer',mode:'harm',root:50,upm:300,tunes:['sneak','chase'],vamp:'0|0|3|4',gain:.69,urgent:true,plan:(r,n)=>n===0?'v2 A+ B':pickOf(r,['1!A/1+ B+','v2 A+ B/1','A:orn+ B']),
      parts:[bass('pizz',-12,.36,'00.00.2.',{in:'ivgAB'}),lead('fiddle',12,.80,{leg:.7}),lead('gurdy',12,.63,{leg:.7}),harm('dulc',12,.50),{role:'trem',i:'viol',o:12,v:.18,notes:[0,1,0,3],p:.3,s:.25,in:'ivgAB'},perc(.62,['X.oX.oX.','b.b.b.b.'],{fill:'XoXoXXXX',in:'ivgAB'}),riff('buzz',0,.28,'0:3 0:3 0:2',{p:-.3})]},
    dream:{name:'a dream',mode:'lydaug',root:53,upm:96,tunes:['home','city'],vamp:'0|2|1|0',gain:.81,plan:(r,n)=>n===0?'g4 A:aug g4 1!A:inv/1 g4':pickOf(r,['g4 A:inv/1 g4 B:thin g4','g2 1!A:aug/1 g6','g4 B:aug g6']),bend:.35,
      parts:[drift('gone',12,.24,.1,{s:.6,p:-.5}),pad('glass',12,.14,{n:3,s:.8,in:'ivgAB',every:2}),lead('box',12,.44,{s:.8,miss:.08}),lead('choirO',12,.51,{s:.9}),{role:'swell',i:'choirA',o:0,v:.2,every:4,len:3,notes:[0,2,4],p:.3,s:.9,in:'g'},drone('viol',-12,.14,{notes:[0],stay:true}),drift('bell',12,.08,.03,{s:.9})]},
    love:{name:'somebody you like',mode:'lydian',root:46,upm:138,tunes:['love'],vamp:'0|5|1|4',gain:.77,plan:(r,n)=>n===0?'i2 A g1 B/1 A:ans+ g4':pickOf(r,['i2 B A:orn/1+ g4','v2 A:ans B+ g6','i2 A:orn/1 B+ g4']),
      parts:[arp('psal',12,.2,'0.2.12'),bass('viol',0,.34,'0:6',{long:true}),lead('flute',24,.34,{p:-.3}),lead('viol',12,.48,{p:.3,slide:.25}),harm('viol',12,.28),pad('choirO',12,.12,{in:'+',s:.8})]},
    fair:{name:'the fair',mode:'ionian',root:53,upm:336,tunes:['fair','geese'],vamp:'0|3|0|4',gain:.75,plan:(r,n)=>n===0?'v4 A A:orn/1+ B B+ g3':pickOf(r,['v2 A/1 B+ A:orn+ g3','v2 B/1 A+ B:orn+ g4','v2 1!A 1!A:orn/1+ 1!B+ g3','v2 A:orn+ B/1 A:seq+ g3']),
      parts:[bass('pizz',-12,.37,'0..2..'),arp('dulc',0,.22,'.12.12',{p:.4}),drone('gurdy',-12,.1,{in:'ivAB'}),lead('flute',12,.57,{p:-.3}),lead('gurdy',12,.45,{p:.2}),harm('box',24,.23),perc(.44,['X.ox.o'],{fill:'xoxoxo'}),perc(.24,['j..j.j'],{p:.45,in:'AB'}),bells(.12,{o:12,maj:true})]},
    storm:{name:'the weather',mode:'phrygian',root:50,upm:132,tunes:['march'],vamp:'05|15|05|35',gain:.92,plan:(r,n)=>n===0?'i4 A/1 g4 B+ g4':pickOf(r,['i2 B/1 A:seq+ g6','v4 A:frag B+ g6','i2 A:aug/1 B+ g4']),
      parts:[drone('organ',-24,.36,{notes:[0],s:.6,stay:true}),{role:'trem',i:'viol',o:0,v:.36,notes:[0,1,3,0],p:-.3,s:.4,in:'ivgAB',w:s=>.4+.6*s.x},lead('gurdy',12,.30,{s:.4}),lead('choirA',12,.40,{s:.8}),harm('viol',-12,.50),perc(.7,['X...g.x.|x.gg....'],{fill:'g.gxgxXX',in:'ivgAB',s:.5}),{role:'swell',i:'rub',o:0,v:.3,every:3,off:1,len:1,notes:[0],p:.5,s:.7,in:'ivgAB'}]},
    // The long way in: one bell, one string, one player, and in half a minute the whole city.
    opening:{name:'the beginning',mode:'dorian',root:50,upm:s=>146,tunes:['city'],vamp:'0|6|3|0',gain:.77,plan:(r,n)=>n===0?'i3 A:half A:orn:half/1 B+ A+ g6 B:thin/1 A:orn+ g8':walk(r,n,{}),
      parts:[bells(.3,{o:0,in:'givAB+'}),drone('gurdy',-12,.26),lead('flute',12,.53,{s:.6}),lead('viol',0,.78),arp('dulc',0,.24,'0.2.12',{in:'vAB',from:6}),bass('pizz',-12,.40,'0...2.',{from:6}),harm('viol',12,.39,{from:11}),pad('organ',-12,.26,{n:4,in:'+',from:11,s:.5}),pad('choirO',0,.3,{in:'+',from:11,s:.7}),lead('choirA',12,.0),perc(.5,['X..go.'],{in:'+',from:11,fill:'xoxoXX'})]}
  };
  const DEF={6:'0.2.12',7:'0.2.1.2',8:'0.2.1.2.',10:'0...2.1.2.',12:'0..1..2..1..'}, HITS={x:['dum',.7],X:['dum',1],o:['tek',.62],g:['ghost',.4],b:['bones',.8],s:['spoons',.7],S:['stomp',.9],c:['clap',.7],k:['shake',.7],j:['jing',.7],h:['heart',.9],T:['tick',.7]};
  const val=(q,s)=>typeof q==='function'?q(s):q;
  // ---- the player: asked for a bar at a time, for as long as anyone is there.
  function player(id,seed,st={}){
    const M=MOODS[id], r=L.rng(L.hash(id,seed)), hold={}; let cyc=0, q=[], count=0, last='', sung=false, near={}; st.w??=0; st.x??=0; const start=Math.floor(r()*7);
    function open(word){ let m=/^(?:(\d|\w+)!)?(h?)([ivgAB])(\d*)((?::\w+)*)(?:\/(\d))?(\+?)$/.exec(word); if(!m)throw new Error('a section nobody can read: '+word); const [,t,h,k,n,ops,ld,all]=m, T=h?TUNES[st.head]||TUNES[M.tunes[0]]:TUNES[t===undefined?M.tunes[0]:/^\d$/.test(t)?M.tunes[+t]||M.tunes[0]:t];
      const mode=val(M.mode,st), root=val(M.root,st), upm=val(M.upm,st), base={k,mode,root,upm,all:!!all,ld:+(ld||0),tune:null}; const out=[];
      if(k==='A'||k==='B'){ let A=T[k]; let alt=false; const L_=(ops||'').split(':').filter(Boolean); for(const o of L_){ if(o==='ans')alt=true; else A=TURN[o](A,r,mode); } const plain=!L_.some(o=>o!=='ans'&&o!=='orn'), N=A.m.length; A.m.forEach((b,i)=>out.push({...base,u:b.len,mel:b,har:A.h[i],i,n:N,who:base.ld+(alt&&i%4>1?1:0),tune:T.id,plain,op:L_.join()})); }
      else { const u=M.u||TUNES[M.tunes[0]].u, V=har(M.vamp), N=+n||4; for(let i=0;i<N;i++)out.push({...base,u,mel:null,har:k==='g'?[{d:0,a:0,q:'5'}]:V[i%V.length],i,n:N,who:0}); }
      return out; }
    function fill(){ let plan=M.plan(r,cyc,st); for(let i=0;i<4&&plan===last;i++)plan=M.plan(r,cyc,st); last=plan; cyc++; for(const w of plan.trim().split(/\s+/))q.push(...open(w)); }
    // Which of a part's notes is nearest where it last was.
    const by=(m,ref)=>{ while(m-ref>6)m-=12; while(ref-m>6)m+=12; return m; };
    const fold=(i,m)=>{ const I=L.tones.INST[i]; if(I.hit)return m; while(m<I.low-1.6)m+=12; while(m>I.high+1.6)m-=12; return m; };
    function next(){ while(q.length<10)fill(); const b=q.shift(), U=b.u, tail=b.n>4&&(b.i===b.n-1||b.mel&&b.i%8===7), slow=!M.steady&&!M.urgent&&b.mel&&b.i===b.n-1?1.06:1, spu=60/b.upm*slow, ev=[], put=(pi,i,m,t,n,v,x)=>{ ev.push({p:pi,i,m:fold(i,m),t:Math.max(0,t*spu),d:Math.max(.05,n*spu),v,...x}); };
      const arch=b.mel?.84+.2*Math.sin(Math.PI*(b.i+.5)/b.n):.9, chords=b.har.map(c=>triad(b.mode,c)), at=t=>chords[Math.min(chords.length-1,Math.floor(t/U*chords.length+1e-6))], first=b.i===0, sw=t=>M.swing&&t%2===1?t+M.swing:t;
      // Whoever is only keeping company makes way for a note in the tune a semitone above.
      const rubs=(m,t,n)=>{ for(let k=0;k*U<t+n;k++){ const z=k?q[k-1]:b; if(!z||k&&z.i!==b.i+k)break; if(z.mel)for(const e of z.mel){ if(e.n<2)continue; const a=e.t+k*U; if(a<t+n-.1&&a+e.n>t+.1&&((z.root+step(z.mode,e.d)+e.a-m)%12+12)%12===1)return true; } } return false; };
      let li=-1; const leads=M.parts.filter(p=>p.role==='lead'&&p.v>0).length;
      M.parts.forEach((p,pi)=>{ if(p.role==='lead'&&p.v>0)li++; if(p.from&&count<p.from)return;
        // The rest begins with everybody putting the last note down together.
        if(first&&b.k==='g'&&sung&&!p.in.includes('g')){ if(p.low&&!p.long)put(pi,p.i,b.root+p.o,0,4,.9*arch); else if(p.role==='perc'&&p.pat[0][0]!=='.')put(pi,HITS[p.pat[0][0]][0],0,0,.5,.6); }
        const here=p.in.includes(b.k)||(p.in.includes('+')&&b.all&&b.mel); if(!here&&p.role!=='lead'){ hold[pi]=null; return; }
        const B=b.root+p.o, acc=t=>t===0?1.08:t===Math.floor(U/2)?1:.88, R=p.role;
        if(R==='drone'){ const every=p.every||4; if(first||b.i%every===0||!hold[pi]){ let len=Math.min(every,b.n-b.i); if(b.k==='g'&&!p.stay){ if(b.i>0)return; len=Math.min(b.n,Math.max(1.2,b.n*.35)); } for(const d of p.notes)put(pi,p.i,B+step(b.mode,d),0,U*len*1.02,.9,{a:.7,z:b.k==='g'&&!p.stay?2.6:.8}); } hold[pi]=1; }
        else if(R==='pad'){ const half=U/chords.length; chords.forEach((c,k)=>{ const key=c.join(), h=hold[pi]; if(h&&h.key===key&&h.left>0){ h.left--; return; } let len=1; for(const f of [...b.har.slice(k+1).map(c2=>triad(b.mode,c2)),...q.slice(0,Math.min(3,b.n-b.i-1)).flatMap(z=>z.har.length===chords.length?z.har.map(c2=>triad(z.mode,c2)):[null])]){ if(f&&f.join()===key&&len<4*chords.length)len++; else break; }
            const n=p.n||3, vs=[0,1,2,0].slice(0,n).map((ix,j)=>{ const m=B+c[ix]+(j===3?-12:0), ref=(near[pi]||[])[j]; return ref===undefined||j===3&&false?m:by(m,ref); }); near[pi]=vs.map((m,j)=>{ const mid=B+7-(j===3?14:0); return Math.abs(m-mid)>12?by(m,mid):m; }); for(const [j,m] of near[pi].entries())put(pi,p.i,m,k*half,half*len,(j===3?.7:.85)*arch*(rubs(m,k*half,half*len)?.3:1),{a:.22}); hold[pi]={key,left:len-1}; }); }
        else if(R==='arp'){ if(p.long){ let t=0; const bits=p.pat.split(' ').map(z=>z.split(':').map(Number)), sum=bits.reduce((s,z)=>s+z[1],0); for(const [ix,n] of bits){ const n2=n*U/sum, c=at(t); put(pi,p.i,B+c[ix%3]-(c[0]>7?12:0),t,n2*.98,.9*arch,{a:.12}); t+=n2; } return; }
          const pat=p.pat.length===U?p.pat:DEF[U]; for(let t=0;t<U;t++){ const z=pat[t]; if(z==='.')continue; const c=at(t), ix=+z; if(p.low?r()<.02:r()<.07)continue; let m=B+c[ix%3]+(ix>2?12:0); if(c[0]>7)m-=12; if(!p.low&&rubs(m,t,1.5))continue; if(p.low&&t===0&&tail===false&&b.i%4===3&&r()<.3)m=B+c[2]-12; put(pi,p.i,m,sw(t),p.low?1.6:2.2,acc(t)*(.86+r()*.2)*arch,{h:1}); } }
        else if(R==='lead'){ if(!b.mel||p.v<=0||li!==b.who%leads)return; b.mel.forEach((z,j)=>{ if(p.miss&&r()<p.miss&&z.t>0)return; const m=B+step(b.mode,z.d)+z.a, long=z.n>=2, x={}; if(p.slide&&long&&r()<p.slide)x.g=[-.9-r()*.6,.09]; else if(p.sour&&r()<p.sour)x.g=[-.38,.22]; if(M.bend)x.bend=(r()-.5)*M.bend; const free=p.free?(r()-.35)*p.free*U*.5*(z.t>0?1:.4):0; const leg=p.leg||.94; put(pi,p.i,m,sw(z.t)+(p.lag||0)*(.6+r()*.8)+free,z.n*leg-(b.mel[j+1]&&b.mel[j+1].d===z.d?.14:0),(z.soft?.6:1)*acc(z.t)*(.92+r()*.14)*arch,x); }); }
        // the same tune from a chair further down: a third or a sixth under it, landing in the chord
        else if(R==='harm'){ if(!b.mel)return; b.mel.forEach(z=>{ if(z.n<1)return; const c=at(z.t), top=b.root+12+step(b.mode,z.d)+z.a; let best=null,bd=99; for(let o=-4;o<=2;o++)for(const s of c){ const m=b.root+s+o*12, gap=top-m; if(gap>=3&&gap<=10&&Math.abs(gap-(near['h'+pi]||4))<bd){ bd=Math.abs(gap-(near['h'+pi]||4)); best=m; } } if(best===null)return; near['h'+pi]=top-best; if(z.n===1&&z.t%2===1&&r()<.6)return; put(pi,p.i,best-12+p.o,sw(z.t)+.04,z.n*.92,.85*acc(z.t)*arch); }); }
        else if(R==='perc'){ const pick=p.pick?p.pick(st):-1, last=tail&&p.fill&&!(b.i%4!==3); p.pat.forEach((s,k)=>{ if(pick>=0&&k!==pick)return; const alt=s.split('|'); let pat=alt[b.i%alt.length]; if(last&&k===0&&p.fill.length===U)pat=p.fill; if(pat.length!==U){ if(k||p.fill===undefined&&p.pat.length>1)return; pat=({6:'X..x.o',7:'X.o.X.o',8:'X..oX.o.',12:'X.ox.oX.ox.o',10:'X.....X...'}[U]||'').replace(/[xXo]/g,ch=>p.pat[0].includes(ch)||'xX'.includes(ch)?ch:'.'); } for(let t=0;t<U;t++){ const z=pat[t]; if(!z||z==='.')continue; const [i,v]=HITS[z]; if(!M.steady&&'gob'.includes(z)&&r()<.09)continue; put(pi,i,0,sw(t),.5,v*(.86+r()*.2)); } if(!M.steady&&k===0&&r()<.1&&pat.includes('o'))put(pi,'ghost',0,Math.floor(r()*U)+.5,.3,.24); }); }
        else if(R==='riff'){ const z=bar(p.txt), k=U/z.len, c=b.har.length?triad(b.mode,b.har[0])[0]:0, sh=c>6?c-12:c; const use=k===1?z:z.filter(n=>n.t<U); for(const n of use)put(pi,p.i,B+step(b.mode,n.d)+(M.steady||p.fix?(b.har[0].q==='5'?sh:sh):sh),n.t,Math.min(n.n,U-n.t)*(p.leg||.95),acc(n.t)*(.92+r()*.1)); }
        else if(R==='drift'){ for(let t=0;t<U;t++)if(r()<p.dens){ const set=p.penta?[0,2,3,4,6]:[0,1,2,3,4,5,6]; let d=near[pi]??4; d+=Math.floor(r()*5)-2; d=Math.max(0,Math.min(9,d)); near[pi]=d; const o=Math.floor(d/7), c=at(t).map(m=>((m%12)+12)%12); let m=step(b.mode,set[(d-o*7)%set.length])+12*o; if(r()<.7){ let g=0; while(!c.includes(((m%12)+12)%12)&&g++<12)m++; } put(pi,p.i,B+m,t+r()*.2,p.n||2,.6+r()*.5,M.bend?{bend:(r()-.5)*M.bend}:undefined); } }
        else if(R==='swell'){ const k=b.i+(p.off?-p.off:0); if(k<0||k%p.every)return; const d=p.notes[(Math.floor((count+k)/p.every)+start)%p.notes.length], len=Math.min(p.len,b.n-b.i+.2); for(const e of p.cluster||[0])put(pi,p.i,B+step(b.mode,d)+(p.cluster?[0,1,6][p.cluster.indexOf(e)]:0),r()*U*.12,U*len,.8+r()*.25,{a:Math.min(4,U*len*spu*.42),z:Math.min(4,U*len*spu*.45)}); }
        else if(R==='trem'){ const d=p.notes[Math.floor((count)/2)%p.notes.length], n=U*2; for(let t=0;t<n;t++)put(pi,p.i,B+step(b.mode,d),t/2,.42,(t%2?.62:.8)*(.6+.4*Math.sin(Math.PI*(t+.5)/n)),{a:.03}); }
        else if(R==='bell'){ if(p.theme&&b.mel&&b.i%2===0){ const z=b.mel[0]; if(z)put(pi,'bell',B+step(b.mode,z.d)+z.a,0,U*2,.8); } else if(first)put(pi,'bell',B+(p.maj?7:step(b.mode,[0,4][Math.floor(count/4)%2])),0,U*2,.9); }
      });
      count++; sung=!!b.mel; const out={k:b.k,i:b.i,n:b.n,tune:b.tune,plain:b.plain,op:b.op||'',u:U,spu,dur:U*spu,mode:b.mode,root:b.root,har:chords,new:first,ev:ev.sort((a,c)=>a.t-c.t)}; return out; }
    return {id,M,next,st};
  }
  // ---- short things, for moments. A line for each hand: what, how high, how loud, the notes.
  const STINGS={
    dawn:{mode:'dorian',root:50,upm:150,parts:[['box',12,.42,'0:2 4:2 5 4 7:6'],['viol',0,.5,'0:6 3:6'],['viol',0,.36,'2:6 5:6'],['bell',0,.34,'0:6 7:6'],['psal',12,.2,'r:4 2 4 5:2 9:4']]},
    death:{mode:'aeolian',root:50,upm:104,parts:[['viol',0,.7,'4:2 3:2 2:2 1:2 0:8'],['viol',-24,.6,'0:8 -2:4 0:4'],['choirO',0,.44,'2:4 1:4 0:8'],['bell',-0,.44,'0:8 0:8'],['heart',0,.9,'0:3 0:4 0:9'],['organ',-12,.24,'r:8 0:8']]},
    rank:{mode:'mixo',root:50,upm:196,parts:[['gurdy',12,.4,'0 0 4:2 5 4 7:6'],['gurdy',0,.3,'0:4 3:2 4:6'],['organ',0,.3,'0:4 3:2 2:6'],['bell',0,.44,'0:6 7:6'],['dum',0,.8,'0 0 0:2 0 0 0:6'],['jing',0,.4,'r:6 0:6'],['choirA',0,.3,'r:4 3:2 4:6']]},
    mark:{mode:'ionian',root:53,upm:220,parts:[['psal',12,.5,'4 5 7:2 9:5'],['box',12,.34,'r:2 4 6 9:5'],['pizz',-12,.5,'0:4 0:5']]},
    watch:{mode:'dorian',root:50,upm:120,parts:[['bell',12,.3,'4:2 2:2 0:6'],['viol',-12,.24,'0:9']]},
    paid:{mode:'ionian',root:50,upm:210,parts:[['pizz',12,.6,'4 4 4 4 3:2 2:2 1:2 0:6'],['box',24,.26,'4 4 4 4 3:2 2:2 1:2 0:6'],['viol',0,.4,'0:4 3:2 0:2 -3:2 0:6'],['bones',0,.4,'0 0 0 0 r:6 0 0'],['bell',0,.26,'r:10 0:6']]},
    owed:{mode:'harm',root:50,upm:150,parts:[['organ',-12,.4,'4 4 4 4 3:2 2:2 1:3 -1:5'],['pizz',0,.6,'4 4 4 4 3:2 2:2 1:3 -1:5'],['viol',-24,.6,'0:8 4:8'],['tick',0,.6,'0 0 0 0 0 0 0 0 0 0']]},
    tolled:{mode:'toll',root:50,upm:88,parts:[['viol',-12,.7,'0:3 1:3 3:8'],['choirA',0,.5,'3:14'],['choirO',0,.5,'0:6 1:8'],['viol',-24,.7,'0:14'],['heart',0,1,'0:4 0:4 0:6']]},
    buy:{mode:'ionian',root:53,upm:200,parts:[['box',12,.4,'2:2 4:2 4:3 3 2:2 1:2 0:6'],['dulc',0,.4,'0 2 4 2 0 2 4 2 -2 0 2 0 0:6'],['viol',-12,.4,'0:8 -2:4 0:6'],['bell',12,.12,'r:12 4:6']]},
    win:{mode:'ionian',root:53,upm:300,parts:[['fiddle',12,.4,'4 5 6 7:3 6 7 8 9:6'],['dulc',0,.4,'0 2 4 0 2 4 4 6 8 7:6'],['dum',0,.7,'0:3 0:3 0 0 0 0:6'],['jing',0,.4,'r:9 0:6'],['pizz',-12,.6,'0:3 0:3 4:3 0:6']]},
    lose:{mode:'harm',root:50,upm:170,parts:[['pizz',0,.65,'4:2 3#:2 3:2 2:2 0:6'],['viol',0,.5,'r:2 2:2 1:2 -1:2 0:6'],['bones',0,.4,'r:8 0:2 0 r:3']]},
    found:{mode:'lydian',root:53,upm:190,parts:[['psal',12,.4,'0 2 4 6 8:5'],['glass',12,.36,'r:2 4:7'],['box',24,.22,'r:3 2 4 6:4']]},
    omen:{mode:'phrygian',root:50,upm:110,parts:[['viol',-12,.6,'0:4 1:6'],['choirM',0,.5,'0:4 1:6'],['rub',0,.4,'0:8'],['bell',0,.2,'r:4 1:6']]},
    after:{mode:'dorian',root:50,upm:132,parts:[['viol',0,.55,'4:2 2:2 3:2 0:6'],['viol',-12,.5,'0:6 0:6'],['dum',0,.6,'0:3 0:3 0:6']]},
    kiss:{mode:'lydian',root:46,upm:126,parts:[['viol',12,.5,'-3:2 2:4 1:2 0:6'],['flute',24,.3,'r:4 4:2 3:2 2:6'],['psal',12,.3,'0 2 4 7:3 r 1 4 5 0:6']]}
  };
  function sting(id){ const G=STINGS[id]; if(!G)return null; const spu=60/G.upm, ev=[]; let end=0; G.parts.forEach(([i,o,v,txt],p)=>{ const b=bar(txt); for(const z of b)ev.push({p,i,m:G.root+o+step(G.mode,z.d)+z.a,t:z.t*spu,d:z.n*spu*.96,v:1,a:L.tones.INST[i].hold&&z.n>3?.16:undefined}); end=Math.max(end,b.len*spu); }); return {ev:ev.sort((a,b)=>a.t-b.t),dur:end,parts:G.parts.map(([i,o,v],k)=>({i,v,p:[-.1,.2,-.3,.3,.45,-.45,0][k%7],s:.45}))}; }
  // The first line of a tune, whistled, by somebody who is not a musician.
  const KEY={}; for(const id in MOODS){ const M=MOODS[id], t=M.tunes[0]; if(!KEY[t]&&typeof M.mode==='string')KEY[t]=[M.mode,M.root,val(M.upm,{w:0,near:0,depth:1})]; }
  function whistle(id,r=Math.random){ const T=TUNES[id], [mode,root,upm]=KEY[id]||['dorian',50,T.u===6?170:200], spu=60/Math.min(upm,300), ev=[]; let t=0; T.A.m.slice(0,4).forEach(b=>{ for(const z of b)ev.push({p:0,i:'flute',m:root%12+72+step(mode,z.d)+z.a,t:(t+z.t)*spu+r()*.03,d:z.n*spu*.9,v:.9+r()*.15,g:r()<.3?[-.7,.07]:undefined}); t+=b.len; }); return {ev,dur:t*spu,parts:[{i:'flute',v:.3,p:0,s:.5}]}; }
  return {MODES,TUNES,MOODS,STINGS,TURN,player,sting,whistle,step,triad,fit};
})();
// What a life keeps about it: whether it plays, how loud, which tunes it would know
// again, and the one that is stuck in its head.
L.FRESH.music={on:true,vol:.7,heard:{},head:null,street:true};
// The tune each tavern thinks of as its own, and what it is worth to know them.
L.HOUSE_TUNES={keg:'clerk',south:'geese',finch:'madame',way:'cupboard',drove:'hind'};
L.marks.LIST.push(
  ['tune','It followed you out','Hear a tavern’s own tune through to the end',()=>Object.values(L.HOUSE_TUNES).some(t=>S.music?.heard?.[t]),10],
  ['tunes','Five houses, five tunes','Know the tune of every tavern',()=>Object.values(L.HOUSE_TUNES).every(t=>S.music?.heard?.[t]),120],
  ['onenote','It was one long note','Stand still out of doors in the Still Hours, and listen to all of it',()=>!!S.counts.listened,60],
  ['byear','By ear','Know fifteen of the city’s tunes',()=>Object.keys(S.music?.heard||{}).length>=15,400]
);
