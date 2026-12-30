// ---- the instruments ---------------------------------------------------------------------
// Nobody recorded anything. Every instrument in the city's music is arithmetic: a
// string is a delay that forgets, a bow is a saw with grit in it, a singer is a
// buzz put through the shape of a mouth. Each note is worked out once, at a third
// of an octave's spacing, kept, and played faster or slower for the notes between.
// A held note (a bow, a pipe, a voice) is made so that everything in it, the vibrato
// and the grit included, comes round exactly once in its loop; it can be held for
// as long as anyone likes and there is no seam.
// All of it is one plain function so that a second thread can be handed a copy.
L.tones=(()=>{
  const kit=function(){
    const SR=32000, TAU=Math.PI*2;
    const rng=a=>()=>{ a|=0; a=a+0x6D2B79F5|0; let t=Math.imul(a^a>>>15,1|a); t=t+Math.imul(t^t>>>7,61|t)^t; return ((t^t>>>14)>>>0)/4294967296; };
    const hz=m=>437*Math.pow(2,(m-69)/12);                 // everything here is a shade flat, together
    const buf=s=>new Float32Array(Math.ceil(s*SR));
    // A two-pole filter run over a whole note, in place or added into another.
    function filt(d,type,f,q,g=1,into=null){ f=Math.min(f,SR*.46); const w=TAU*f/SR, c=Math.cos(w), al=Math.sin(w)/(2*q), a0=1+al, a1=-2*c/a0, a2=(1-al)/a0; let b0,b1,b2;
      if(type==='bp'){ b0=al/a0; b1=0; b2=-b0; } else if(type==='lp'){ b0=(1-c)/2/a0; b1=2*b0; b2=b0; } else { b0=(1+c)/2/a0; b1=-2*b0; b2=b0; }
      let x1=0,x2=0,y1=0,y2=0; const o=into||d; for(let i=0;i<d.length;i++){ const x=d[i], y=b0*x+b1*x1+b2*x2-a1*y1-a2*y2; x2=x1; x1=x; y2=y1; y1=y; if(into)o[i]+=y*g; else o[i]=y*g; } return o; }
    // The box an instrument is built on: what of the sound goes round its rooms.
    function body(d,rooms,dry){ const o=new Float32Array(d.length); for(const [f,q,g] of rooms)filt(d,'bp',f,q,g,o); for(let i=0;i<d.length;i++)d[i]=o[i]+d[i]*dry; return d; }
    // One turn of a wave with so many harmonics, each as loud as amp says.
    function wave(f,amp,top=9000){ const t=new Float32Array(2049), H=Math.max(1,Math.min(60,Math.floor(Math.min(top,SR*.42)/f))); for(let n=1;n<=H;n++){ const a=amp(n); if(!a)continue; const ph=n*n*.6; for(let i=0;i<2048;i++)t[i]+=a*Math.sin(TAU*n*i/2048+ph); } t[2048]=t[0]; return t; }
    const loud=(d,a,b,to)=>{ let e=0; for(let i=a;i<b;i++)e+=d[i]*d[i]; const k=to/Math.sqrt(e/Math.max(1,b-a)+1e-9); for(let i=0;i<d.length;i++)d[i]*=k; return d; };
    const peak=(d,to)=>{ let p=1e-6; for(let i=0;i<d.length;i++){ const v=Math.abs(d[i]); if(v>p)p=v; } p=to/p; for(let i=0;i<d.length;i++)d[i]*=p; return d; };
    // No note begins or stops on a step.
    const ends=(d,a=.0015,b=.03)=>{ const n=Math.floor(a*SR), m=Math.floor(b*SR), N=d.length; for(let i=0;i<n;i++)d[i]*=i/n; for(let i=0;i<m;i++)d[N-1-i]*=i/m; return d; };
    // ---- held notes. o: A attack seconds, W loop seconds, tab a wave, sides detuned
    // copies (in turns per loop), vib [rate,depth], jit how unsteady, grit [level,on
    // the attack, pulse], scoop where it starts from, env, shake (loudness).
    function held(f,r,o){ const A=Math.round(o.A*SR), W=Math.round(o.W*SR), N=A+W+8, sec=W/SR, k0=Math.round(f*sec), d=new Float32Array(N), V=o.vib||[0,0], vm=Math.max(1,Math.round(V[0]*sec)), noise=new Float32Array(W); for(let i=0;i<W;i++)noise[i]=r()*2-1;
      const wob=[1,2,3,5].map(m=>[m,r()*TAU,(o.jit||0)/Math.sqrt(m)]), shk=[1,3,4,7].map(m=>[m,r()*TAU,(o.shake||0)/2]), g=o.grit||[0,0,0];
      const sides=o.sides||[[0,1]]; for(const [dk,lv,own] of sides){ const f1=(k0*(own||1)+dk)/W; let ph=r(); const vp=o.choir?r()*TAU:0, vr=o.choir?Math.max(1,vm+Math.round((r()-.5)*4)):vm, sw=o.choir?[1+Math.floor(r()*3),r()*TAU]:null, tab=o.tab;
        for(let i=0;i<N;i++){ const t=(i-A)/W, up=i<A?i/A:1; let p=1+V[1]*Math.min(1,up*up*1.3)*Math.sin(TAU*vr*t+vp); for(const [m,q,z] of wob)p+=z*Math.sin(TAU*m*t+q+vp); if(o.scoop&&i<A)p*=1+o.scoop*Math.exp(-i/(SR*.045)); ph+=f1*p; const x=(ph-Math.floor(ph))*2048, j=x|0; let v=tab[j]+(tab[j+1]-tab[j])*(x-j); if(sw)v*=1+.3*Math.sin(TAU*sw[0]*t+sw[1]); if(own===undefined&&g[0]){ const q=noise[((i-A)%W+W)%W]; v+=q*(g[0]+g[1]*Math.exp(-i/(SR*.05)))*(1-g[2]+g[2]*2*(1-(ph-Math.floor(ph)))); } d[i]+=v*lv; } }
      o.after&&o.after(d,noise,A,W); const e=o.env||(x=>1-Math.exp(-x*5)); for(let i=0;i<N;i++){ const t=(i-A)/W; let s=1; for(const [m,q,z] of shk)s+=z*Math.sin(TAU*m*t+q); if(o.wheel)s*=1-o.wheel*Math.pow(.5+.5*Math.sin(TAU*Math.round(1.9*sec)*t),3); d[i]*=s*(i<A?e(i/A)/e(1):1); }
      loud(d,A,A+W,o.loud||.16); ends(d,.003,0); return {d,f:k0/sec,a:A/SR,b:(A+W)/SR}; }
    // ---- struck and plucked strings: a delay as long as the note, going round, and a
    // little duller each time. Two strings to a note, never quite agreeing.
    function string(f,r,o){ const N=Math.floor(o.secs*SR), d=new Float32Array(N); for(const [cents,late,lv] of o.course){ const f1=f*Math.pow(2,cents/1200), D=SR/f1-o.dull, n=Math.floor(D), fr=D-n, g=Math.pow(10,-3/(f1*o.ring)), line=new Float32Array(n+1), at=Math.floor(late*SR); let lp=0; const beta=Math.max(1,Math.floor(n*o.at)), ex=new Float32Array(n+1); for(let i=0;i<=n;i++){ const q=o.hammer?(Math.sin(Math.PI*Math.min(1,i/(n*o.hammer)))*1.4+(r()*2-1)*.35):(r()*2-1); lp+=(q-lp)*o.hard; ex[i]=lp; } let mean=0; for(const q of ex)mean+=q; mean/=ex.length; for(let i=0;i<=n;i++)line[i]=(ex[i]-mean)-(i>=beta?(ex[i-beta]-mean)*.8:0);
        let w=0, last=0; const M=n+1; for(let i=at;i<N;i++){ const a=line[w], b=line[(w+1)%M]; const y=b+(a-b)*fr; d[i]+=y*lv; const z=(y*(1-o.dull)+last*o.dull)*g; last=y; line[w]=z; w=(w+1)%M; } }
      return filt(d,'hp',Math.min(60,f*.5),.7); }
    const knock=(d,r,f,q,lv,secs,at=0)=>{ const n=Math.floor(secs*SR*4), t=new Float32Array(Math.min(n,d.length-at)); for(let i=0;i<t.length;i++)t[i]=(r()*2-1)*Math.exp(-i/(secs*SR)); filt(t,'bp',f,q,lv*Math.sqrt(q)*2); for(let i=0;i<t.length;i++)d[at+i]+=t[i]; return d; };
    const ping=(d,f,lv,secs,at=0,to=0,ph=0)=>{ const n=Math.min(d.length-at,Math.floor(secs*SR*7)); let p=ph; for(let i=0;i<n;i++){ p+=(to?to+(f-to)*Math.exp(-i/(SR*.025)):f)/SR; d[at+i]+=Math.sin(TAU*p)*lv*Math.exp(-i/(secs*SR)); } return d; };
    const near=(f,k)=>f*k<SR*.44;
    // The mouths a wordless singer can make.
    const MOUTH={a:[[690,7,1],[1130,9,.62],[2550,11,.2],[3300,12,.1]],o:[[380,6,1],[790,9,.4],[2350,12,.05]],m:[[250,4,1],[1050,9,.07],[2200,10,.03]]};
    // ---- the shelf. low, high: the notes each can be asked for. ring: how long after
    // it is let go. hold: true if it goes on until it is stopped.
    const INST={
      viol:{low:26,high:74,hold:true,rel:.34,make:(f,r)=>held(f,r,{A:.42,W:2,tab:wave(f,n=>Math.pow(n,-1.08)*Math.abs(Math.sin(n*Math.PI*.12))*1.6,6000),vib:[4.5,.0034],jit:.0009,shake:.07,grit:[.05,.22,.7],env:x=>1-Math.exp(-x*4.2),scoop:-.012,after:d=>{ body(d,[[215,2.4,.9],[400,3.4,.75],[690,3,.5],[1150,2,.3],[2300,1.6,.26]],.36); filt(d,'lp',4800,.7); }})},
      fiddle:{low:55,high:91,hold:true,rel:.13,make:(f,r)=>held(f,r,{A:.3,W:1.6,tab:wave(f,n=>Math.pow(n,-1)*(.35+Math.abs(Math.sin(n*Math.PI*.09))),8500),vib:[5.4,.0052],jit:.0014,shake:.1,grit:[.075,.4,.75],scoop:-.03,env:x=>1-Math.exp(-x*9),after:d=>{ body(d,[[285,4.5,.75],[470,5,.9],[760,3.5,.6],[1300,1.8,.5],[2800,1.3,.75]],.24); filt(d,'lp',7600,.7); }})},
      gurdy:{low:38,high:81,hold:true,rel:.1,make:(f,r)=>held(f,r,{A:.2,W:2.1,tab:wave(f,n=>Math.pow(n,-.82),7500),sides:[[0,1],[1,.62,1],[-1,.3,1]],jit:.0005,shake:.05,wheel:.2,grit:[.1,.3,.6],env:x=>1-Math.exp(-x*7),after:d=>{ body(d,[[330,2.6,.7],[640,3,.75],[1050,3.2,.8],[1700,3,.42],[2900,2,.22]],.1); filt(d,'lp',5200,.7); }})},
      organ:{low:26,high:86,hold:true,rel:.2,make:(f,r)=>held(f,r,{A:.3,W:2.4,tab:wave(f,n=>({1:1,2:.12,3:.05,5:.02}[n]||0)),sides:[[0,1],[1,.42,2],[-2,.2,3],[3,.2,4],[1,.06,6],[4,.05,8]].filter(s=>near(f,s[2]||1)),jit:.0004,shake:.05,env:x=>1-Math.exp(-x*(f<140?4:8)),after:(d,z,A,W)=>{ const n=new Float32Array(d.length); for(let i=0;i<n.length;i++)n[i]=z[((i-A)%W+W)%W]*(.035+.5*Math.exp(-i/(SR*.03))); filt(n,'bp',Math.min(5200,f*3.1),1.6); for(let i=0;i<d.length;i++)d[i]+=n[i]; filt(d,'lp',3600,.6); }})},
      flute:{low:58,high:91,hold:true,rel:.11,make:(f,r)=>held(f,r,{A:.32,W:2,tab:wave(f,n=>({1:1,2:.24,3:.13,4:.045,5:.02}[n]||0)),vib:[4.9,.0028],jit:.0013,shake:.12,scoop:-.022,env:x=>1-Math.exp(-x*8),after:(d,z,A,W)=>{ const n=new Float32Array(d.length), h=new Float32Array(d.length); for(let i=0;i<n.length;i++){ const q=z[((i-A)%W+W)%W], c=Math.exp(-i/(SR*.035)); n[i]=q*(1.1+3.4*c); h[i]=q*(.045+.22*c); } filt(n,'bp',f*1.02,7); filt(h,'bp',2700,.7); for(let i=0;i<d.length;i++)d[i]+=n[i]*.55+h[i]; filt(d,'lp',6000,.6); }})},
      glass:{low:60,high:93,hold:true,rel:.9,make:(f,r)=>held(f,r,{A:.8,W:2.8,tab:wave(f,n=>({1:1,2:.1,3:.07}[n]||0)),sides:[[0,1],[2,.5,1]],vib:[3.4,.0012],jit:.0004,shake:.2,env:x=>x*x*(3-2*x)})},
      gone:{low:38,high:86,rel:.2,secs:2.6,ring:2.6,make:(f,r)=>{ const q=INST.box.make(f,r).d, d=new Float32Array(q.length); for(let i=0;i<d.length;i++)d[i]=q[d.length-1-i]; return {d:ends(peak(d,.55),.05,.02),f}; }},
      // Two strings to a note, hit with a small hammer.
      dulc:{low:38,high:91,rel:.24,ring:1.7,make:(f,r)=>{ const d=string(f,r,{secs:f<200?3:2.4,course:[[-2.2,0,.6],[2.4,.0035,.5]],dull:f<300?.34:.24,ring:f<200?3.4:2.6,at:.13,hard:.8,hammer:.5}); knock(d,r,1900,1.2,.12,.004); body(d,[[190,2.4,.4],[430,3,.5],[900,2.4,.35]],.62); return {d:ends(peak(d,.7),.0008,.2),f}; }},
      // A quill across a thin one.
      psal:{low:50,high:93,rel:.3,ring:2,make:(f,r)=>{ const d=string(f,r,{secs:2.8,course:[[0,0,1],[5,.0014,.22]],dull:.16,ring:3.2,at:.09,hard:.8}); knock(d,r,3200,1.5,.08,.002); body(d,[[320,3,.3],[760,3,.4],[1500,2,.3]],.7); return {d:ends(peak(d,.62),.0006,.3),f}; }},
      // The low viol with a thumb.
      pizz:{low:26,high:74,rel:.12,ring:.7,make:(f,r)=>{ const d=string(f,r,{secs:1.7,course:[[0,0,1]],dull:.5,ring:f<120?1.9:1.2,at:.2,hard:.3}); knock(d,r,260,1.2,.2,.008); body(d,[[110,1.6,.5],[230,2.4,.8],[420,3,.4]],.5); filt(d,'lp',2600,.7); return {d:ends(peak(d,.75),.0012,.2),f}; }},
      box:{low:62,high:98,rel:.3,ring:1.6,make:(f,r)=>{ const d=buf(2.6); for(const [k,a,t] of [[1,1,.62],[1.003,.3,.5],[2.01,.1,.3],[6.27,.17,.12],[11.6,.05,.04]])if(near(f,k))ping(d,f*k,a,t*(f>900?.8:1),0,0,r()*.1); knock(d,r,4200,2,.12,.0018); knock(d,r,1100,2,.05,.006); return {d:ends(peak(d,.6),.0006,.3),f}; }},
      // Tuned as the tower's are: a third below its own name, and the hum an octave down.
      bell:{low:50,high:91,rel:.7,ring:3.6,make:(f,r)=>{ const d=buf(4.6); for(const [k,a,t] of [[.5,.26,1.5],[1,.6,1.2],[1.002,.2,1.1],[1.2,.17,.7],[1.5,.07,.5],[2,.34,.6],[2.51,.06,.3],[3,.1,.26],[4.1,.05,.16],[5.4,.03,.08]])if(near(f,k))ping(d,f*k,a,t,0,0,r()*.2); knock(d,r,Math.min(6000,f*7),2,.12,.006); return {d:ends(peak(d,.6),.0012,.6),f}; }},
      // The string on a hurdy-gurdy that is only there to rattle.
      buzz:{low:45,high:69,rel:.05,ring:.34,make:(f,r)=>{ const d=buf(.36), P=SR/f; let at=0; for(let c=0;at<d.length;c++){ const s=Math.floor(at), lv=(.5+.5*r())*(c%3===1?.7:1); for(let i=0;i<P*.8&&s+i<d.length;i++)d[s+i]+=((r()*2-1)*.55*Math.exp(-i/(SR*.0011))+Math.exp(-i/(SR*.0006))*.8)*lv; at+=P*(1+(r()-.5)*.012); } body(d,[[880,3,.8],[1500,4,1],[2350,4,.6],[3300,3,.3]],.08); filt(d,'lp',4600,.7); for(let i=0;i<d.length;i++){ const t=i/SR; d[i]*=Math.min(1,t/.012)*(t<.1?1:Math.exp(-(t-.1)/.07)); } return {d:ends(peak(d,.6),.001,.03),f}; }}
    };
    for(const m of ['a','o','m'])INST['choir'+m.toUpperCase()]={low:41,high:81,hold:true,rel:.75,make:(f,r)=>held(f,r,{A:.8,W:3,choir:true,tab:wave(f,n=>Math.pow(n,-1.25),5200),sides:[[0,1],[1,.8,1],[-1,.8,1],[2,.55,1],[-2,.5,1]],vib:[4.9,.0062],jit:.0016,shake:.05,grit:[.05,.05,.5],env:x=>x*x*(3-2*x),after:d=>{ body(d,MOUTH[m],.02); filt(d,'lp',m==='a'?3600:2400,.6); }})};
    // ---- things that are hit, and have no note. Four of each, because nobody hits
    // anything the same way twice.
    const HIT={
      dum:r=>{ const d=buf(.9); ping(d,96+r()*5,.95,.16,0,63+r()*2); ping(d,121,.24,.07); ping(d,168,.12,.05); knock(d,r,190,1,.3,.012); knock(d,r,900,.8,.1,.006); return d; },
      tek:r=>{ const d=buf(.3); knock(d,r,1150+r()*160,2,.8,.013); knock(d,r,2600,1.4,.4,.006); ping(d,310+r()*20,.3,.03); return d; },
      ghost:r=>{ const d=buf(.24); knock(d,r,620+r()*120,1.6,.7,.014); ping(d,180,.25,.03); return d; },
      bones:r=>{ const d=buf(.16), g=.012+r()*.006; for(const [at,lv] of [[0,.5],[g,1]]){ const s=Math.floor(at*SR); ping(d,1650+r()*120,.5*lv,.007,s); ping(d,2730+r()*180,.4*lv,.005,s); knock(d,r,3600,2,.3*lv,.0025,s); } return d; },
      spoons:r=>{ const d=buf(.2); for(const [at,lv] of [[0,1],[.021+r()*.008,.55]]){ const s=Math.floor(at*SR); for(const f of [2310,3480,5120])ping(d,f*(1+(r()-.5)*.03),.35*lv,.014,s); knock(d,r,4200,1.5,.4*lv,.003,s); } return d; },
      stomp:r=>{ const d=buf(.4); ping(d,82+r()*8,.8,.05,0,54); knock(d,r,170,1.2,.7,.03); knock(d,r,520,1,.25,.012); return d; },
      clap:r=>{ const d=buf(.34); for(let i=0;i<5;i++)knock(d,r,1050+r()*500,1.3,.35+r()*.3,.011,Math.floor((r()*.022+i*.003)*SR)); return d; },
      shake:r=>{ const d=buf(.16), t=new Float32Array(d.length); for(let i=0;i<t.length;i++){ const x=i/SR; t[i]=(r()*2-1)*Math.min(1,x/.03)*Math.exp(-Math.max(0,x-.03)/.022); } filt(t,'bp',5200,1.1,1,d); return d; },
      jing:r=>{ const d=buf(.34); for(let i=0;i<7;i++)ping(d,3900+r()*4300,.16,.03+r()*.05,Math.floor(r()*.02*SR)); knock(d,r,6500,1,.2,.02); return d; },
      heart:r=>{ const d=buf(.5); ping(d,70,.95,.07,0,40); knock(d,r,95,1,.5,.03); return d; },
      tick:r=>{ const d=buf(.08); ping(d,2050+r()*60,.5,.004); knock(d,r,3100,3,.6,.002); return d; },
      // The wind drawn in before a word that is not said.
      breath:r=>{ const N=Math.floor(4.4*SR), d=new Float32Array(N), t=new Float32Array(N), u=new Float32Array(N); for(let i=0;i<N;i++){ const x=i/SR, e=x<1.7?Math.pow(Math.sin(Math.PI*x/1.7),2)*.6:x<2.1?0:Math.pow(Math.sin(Math.PI*Math.pow((x-2.1)/2.3,.6)),2); t[i]=(r()*2-1)*e*(x<2?1:.4); u[i]=(r()*2-1)*e*(x<2?.35:1); } filt(t,'bp',1500,2.2,1,d); filt(u,'bp',620,2.4,1.2,d); filt(u,'bp',1040,4,.6,d); return d; },
      rub:r=>{ const N=Math.floor(2.4*SR), d=new Float32Array(N), t=new Float32Array(N); for(let i=0;i<N;i++){ const x=i/N; t[i]=(r()*2-1)*Math.pow(Math.sin(Math.PI*Math.pow(x,1.7)),2)*(.75+.25*Math.sin(TAU*x*34)); } filt(t,'bp',210,1.1,1,d); filt(t,'bp',760,1.2,.3,d); ping(d,66,.05,.5); return d; }
    };
    for(const k in HIT)INST[k]={hit:true,rel:.05,ring:k==='breath'||k==='rub'?4.4:.9,make:(f,r)=>({d:ends(peak(HIT[k](r),.8),.0012,.02),f:0})};
    // ---- the street's own throats. Not music, though some of them think so.
    const say=(d,at,len,p0,p1,F,lv,r,rough=0,top=5200)=>{ const n=Math.floor(len*SR), t=new Float32Array(n); let ph=0; for(let i=0;i<n;i++){ const x=i/n, f=p0*Math.pow(p1/p0,x)*(1+.011*Math.sin(TAU*5.3*i/SR)*x)*(1+rough*.09*(r()-.5)); ph+=f/SR; ph-=Math.floor(ph); const e=Math.min(1,x/.12)*Math.min(1,(1-x)/.25); t[i]=((ph<.36?Math.sin(Math.PI*ph/.36):0)-.23+(r()*2-1)*(.05+rough*.3))*e; } const o=new Float32Array(n); for(const [f,q,g] of F)filt(t,'bp',f,q,g,o); filt(o,'lp',top,.7); const s=Math.floor(at*SR); for(let i=0;i<n&&s+i<d.length;i++)d[s+i]+=o[i]*lv; };
    const V={a:[[720,6,1],[1180,8,.6],[2500,9,.2]],e:[[480,6,1],[1800,9,.5],[2500,9,.25]],o:[[430,6,1],[820,8,.5],[2400,10,.07]],i:[[300,6,1],[2200,9,.45]],u:[[320,6,1],[720,8,.35]]};
    const CRY={
      // The day's news, sung at a wall. Up a fourth, held, and down the stairs again.
      crier:r=>{ const p=150+r()*50, d=buf(3.6), S=[['o',1,.34],['e',1.335,.8],['a',1.335,.26],['a',1.19,.26],['o',1,.3],['e',.89,.24],['a',1,.72]]; let at=.02; for(const [v,k,len] of S){ say(d,at,len,p*k*(1+(r()-.5)*.02),p*k*(len>.6?.985:1),V[v],.9,r,.08); at+=len*(1.02+r()*.06)+(len>.7?.12:.01); } return d; },
      wares:r=>{ const p=170+r()*110, d=buf(1.9), v=['a','e','o','i'][Math.floor(r()*4)]; say(d,.02,.3,p*1.26,p*1.26,V[v],.8,r,.12); say(d,.36,.2,p*1.12,p*1.12,V.e,.6,r,.1); say(d,.6,1,p*1.5,p*1.19,V[v],.9,r,.1); return d; },
      laugh:r=>{ const d=buf(1.8), p=130+r()*90; let at=.02; const n=4+Math.floor(r()*4); for(let i=0;i<n;i++){ const k=1.5-i*.1+r()*.08; say(d,at,.1+r()*.03,p*k*1.1,p*k*.86,V.a,.85-i*.08,r,.5); at+=.17+r()*.03; } return d; },
      drunk:r=>{ const d=buf(4.4), p=118+r()*30, tune=[0,0,3,5,7,5,3,0]; let at=.03; tune.forEach((s,i)=>{ const len=.3+r()*.22+(i===4||i===7?.35:0), k=Math.pow(2,(s+(r()-.5)*.7)/12); say(d,at,len,p*k*.95,p*k,V[['a','o','e','a','o','a','e','o'][i]],.8,r,.22); at+=len+.03; }); return d; },
      murmur:r=>{ const d=buf(2.4); for(const p of [104+r()*30,150+r()*60]){ let at=r()*.5; while(at<2.1){ const v='aeoiu'[Math.floor(r()*5)], len=.08+r()*.14; say(d,at,len,p*(1+r()*.18),p*(.92+r()*.1),V[v],.4+r()*.4,r,.15,2600); at+=len+(r()<.2?.22:.02); } } return d; },
      dog:r=>{ const d=buf(1.9); let at=.02; const p=250+r()*140, n=2+Math.floor(r()*3); for(let i=0;i<n;i++){ say(d,at,.14,p*1.5,p*.72,[[620,3,1],[1300,4,.6],[2500,5,.2]],1-.15*i,r,.8); at+=.26+r()*.22; } return d; },
      howl:r=>{ const d=buf(3.4), p=300+r()*90; say(d,.02,.7,p*.72,p*1.18,[[560,4,1],[1150,6,.35]],.7,r,.1); say(d,.6,2.4,p*1.18,p*.8,[[600,4,1],[1200,6,.3]],.8,r,.08); return d; },
      cat:r=>{ const d=buf(1.5), p=480+r()*160; say(d,.02,.4,p*.8,p*1.32,[[900,4,1],[2100,6,.7],[3300,7,.3]],.8,r,.12,6500); say(d,.36,.72,p*1.32,p*.66,[[1050,4,1],[1900,6,.5]],.8,r,.2,6500); return d; },
      row:r=>{ const d=buf(2.6), p=360+r()*80; for(const [k,at] of [[1,.02],[1.19,.24]])say(d,at,1.7,p*k*.7,p*k*1.2,[[800,4,1],[1700,5,.8],[3000,6,.4]],.6,r,.9,6500); for(let i=0;i<3;i++)knock(d,r,3600,1,.5,.05,Math.floor((1.8+i*.13)*SR)); return d; },
      shutter:r=>{ const d=buf(1.2); let at=0; for(let i=0;i<2+Math.floor(r()*2);i++){ const s=Math.floor(at*SR); knock(d,r,310+r()*70,2,.9*(1-i*.35),.03,s); knock(d,r,1200,1.5,.35*(1-i*.35),.01,s); ping(d,148,.4*(1-i*.3),.05,s); at+=.16+r()*.2; } return d; },
      bolt:r=>{ const d=buf(.9); knock(d,r,1500,1.2,.25,.06); knock(d,r,420,2,.8,.02,Math.floor(.24*SR)); ping(d,860,.2,.03,Math.floor(.24*SR)); knock(d,r,260,1.4,.5,.03,Math.floor(.43*SR)); return d; },
      drop:r=>{ const d=buf(.34), f=760+r()*900; let p=0; for(let i=0;i<d.length;i++){ const t=i/SR; p+=f*(1+t*9)/SR; d[i]=Math.sin(TAU*p)*Math.exp(-t/.022)*Math.min(1,t/.002); } knock(d,r,3300,1,.12,.004); return d; },
      snore:r=>{ const d=buf(3.6), t=new Float32Array(d.length); for(let i=0;i<t.length;i++){ const x=i/SR, a=x<1.5?Math.pow(Math.sin(Math.PI*x/1.5),1.4)*(.45+.55*Math.pow(.5+.5*Math.sin(TAU*(27+3*Math.sin(x*5))*x),4)):x>1.8&&x<3.5?.16*Math.pow(Math.sin(Math.PI*(x-1.8)/1.7),2):0; t[i]=(r()*2-1)*a; } filt(t,'bp',240,1.7,1.6,d); filt(t,'bp',820,3,.4,d); return d; },
      owl:r=>{ const d=buf(2.8), f=350+r()*60; for(const [at,len] of [[.02,.26],[.62,.2],[.94,1]]){ const s=Math.floor(at*SR), n=Math.floor(len*SR); let p=0; for(let i=0;i<n;i++){ const x=i/n; p+=f*(1+.05*Math.sin(Math.PI*x)+(len>.6?.012*Math.sin(TAU*7*i/SR):0))/SR; d[s+i]+=(Math.sin(TAU*p)+.12*Math.sin(TAU*2*p)+(r()*2-1)*.02)*Math.pow(Math.sin(Math.PI*x),.7); } } return d; },
      cart:r=>{ const d=buf(2.6), t=new Float32Array(d.length); for(let i=0;i<t.length;i++){ const x=i/SR; t[i]=(r()*2-1)*Math.pow(Math.sin(Math.PI*x/2.6),1.3)*(.5+.5*Math.pow(.5+.5*Math.sin(TAU*x*3.1),2)); } filt(t,'bp',150,1.2,1.4,d); filt(t,'bp',520,1.5,.35,d); for(let i=0;i<4;i++)say(d,.25+i*.55,.2,560+r()*30,690,[[1250,9,.5],[2500,9,.25]],.16,r,.05); return d; },
      // A whole room, pleased. And the same room, not.
      cheer:r=>{ const d=buf(2.6); for(let i=0;i<26;i++){ const p=120+r()*190; say(d,r()*.5,.8+r()*1.2,p*(1.05+r()*.2),p*(1.2+r()*.3),V['aeo'[i%3]],.24+r()*.14,r,.4); } for(let i=0;i<34;i++)knock(d,r,900+r()*900,1.2,.1+r()*.08,.009,Math.floor((.2+r()*2)*SR)); return d; },
      groan:r=>{ const d=buf(2); for(let i=0;i<18;i++){ const p=95+r()*110; say(d,r()*.25,.9+r()*.6,p*1.18,p*.8,V['ou'[i%2]],.3+r()*.12,r,.25,2600); } return d; }
    };
    for(const k in CRY)INST[k]={hit:true,cry:true,rel:.05,ring:4.5,make:(f,r)=>({d:ends(peak(CRY[k](r),.8),.003,.05),f:0})};
    // Which made note stands in for a wanted one, and that note, made.
    const zone=(id,m)=>{ const I=INST[id]; return I.hit?0:Math.max(I.low,Math.min(I.high,Math.round(m/3)*3)); };
    const render=(id,m,v=0)=>{ const I=INST[id]; let s=v*7919+m*131; for(const c of id)s=s*31+c.charCodeAt(0)|0; const q=I.make(I.hit?0:hz(m),rng(s)); return {d:q.d,f:q.f,a:q.a||0,b:q.b||0}; };
    return {SR,INST,hz,zone,render,rng};
  };
  return Object.assign(kit(),{source:kit.toString()});
})();
