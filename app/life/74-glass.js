// ---- glass ------------------------------------------------------------------------------
// Hot glass is a line that is turned. Forty points run from the iron to the tip,
// each with a radius, a wall, a heat, and how far it has wandered off the middle.
// Everything a hand does to glass is done to that line: breath pushes it outward
// where it is hot and thin, a still iron lets it sag, jacks close it, heat rounds it.
// Lengths are in hands, or near enough: a cup is a little over one tall.
L.FRESH.glass={made:0,floor:0,tut:0,name:0,serial:0,pieces:[],rods:['clear','bottle','cobalt'],pot:{d:0,n:0},mark:0,placed:[],comm:{d:0,list:[]},show:{entry:null,last:null,wins:0},best:0,types:{},fume:false,
  trade:{rep:0,day:0,n:0,took:0,stall:0,pays:[],back:[],best:0,served:0,caught:0}};
L.glass=(()=>{
  const N=40, IRON=.11, lerp=(a,b,k)=>a+(b-a)*k, C=L.clamp;
  // What the pots hold. thick: how much it hides. need: how known you have to be.
  const RODS={
    clear:   {name:'clear',        c:0xbfd4d0,price:0},
    bottle:  {name:'bottle green', c:0x2f8f4e,price:0},
    cobalt:  {name:'cobalt',       c:0x1f48e0,price:0},
    amber:   {name:'amber',        c:0xe88a1c,price:18},
    smoke:   {name:'smoke',        c:0x5c5470,price:18},
    teal:    {name:'river teal',   c:0x0fb09c,price:35},
    rose:    {name:'rose',         c:0xf0688c,price:45},
    milk:    {name:'milk',         c:0xd9cfb8,price:45, thick:1},
    citron:  {name:'citron',       c:0xc6dc28,price:60, need:5},
    violet:  {name:'Vaneth violet',c:0x8038e0,price:80, need:8},
    tar:     {name:'tar',          c:0x120e1c,price:80, need:8, thick:1},
    ruby:    {name:'gold ruby',    c:0xd01030,price:160,need:15},
    foxfire: {name:'foxfire',      c:0x6affa8,price:260,need:25,glow:1}
  };
  // What can be put on. need: heat at the spot, or it will not take.
  const BITS={
    handle:  {name:'handle',  d:9},  prunt:{name:'prunt',d:4}, wrap:{name:'wrap',d:6}, horn:{name:'horn',d:8},
    tentacle:{name:'tentacle',d:12}, stem:{name:'side stem',d:10}, eye:{name:'eye',d:7}, foot:{name:'foot',d:6}
  };
  // The kinds of thing there are. key: the outline, foot to top, nine places. ar: how
  // tall for its width. base: what an honest one fetches. how: what makes it one.
  const TYPES={
    cup:     {name:'cup',        base:12,ar:1.15,key:[.7,.86,.93,.96,.98,1,1,1,1],         how:'Open, as wide at the lip as anywhere, about as tall as it is wide.'},
    bowl:    {name:'bowl',       base:15,ar:.5,  key:[.4,.62,.78,.88,.95,.98,1,1,1],       how:'Open, and wider than it is tall. Spin it fast and hot and it opens itself.'},
    bottle:  {name:'bottle',     base:15,ar:1.9, key:[.8,.96,1,.98,.9,.62,.34,.28,.33],    how:'Tall, with a narrow neck. Jacks near the iron.'},
    vase:    {name:'vase',       base:19,ar:1.9, key:[.5,.74,.94,1,.95,.78,.62,.57,.74],   how:'Tall, open, and narrower somewhere than it is at the lip.'},
    jar:     {name:'ember jar',  base:22,ar:1.15,key:[.7,.92,1,1,.97,.86,.72,.68,.8],      how:'A belly, a short neck, then a lip. A lit ember goes in it.'},
    lamp:    {name:'lamp',       base:24,ar:1.35,key:[.15,.6,.88,1,.96,.78,.5,.32,.26],    how:'Taken straight off the iron: a round belly drawn up into a neck.'},
    float:   {name:'float',      base:10,ar:1,   key:[.12,.62,.86,.97,1,.97,.86,.62,.2],   how:'Taken straight off the iron: a ball, sealed.'},
    bell:    {name:'bell',       base:24,ar:1,   key:[.25,.47,.58,.64,.7,.76,.84,.93,1],   how:'Open wide at one end, round at the other, with a handle on the round end.'},
    vessel:  {name:'water vessel',base:34,ar:1.7,key:[.75,1,.97,.8,.6,.46,.39,.37,.43],    how:'A belly and a long neck, with a stem let into the side.'},
    creature:{name:'creature',   base:30,ar:1.3, key:[.45,.82,1,.95,.8,.68,.62,.5,.15],    how:'Anything with an eye and limbs, or three limbs and no excuse.'},
    eye:     {name:'eye',        base:18,ar:1,   key:[.12,.62,.86,.97,1,.97,.86,.62,.2],   how:'A ball with an eye put on it.'},
    free:    {name:'free form',  base:13,ar:1.2, key:[.6,.8,.9,1,.9,.8,.7,.6,.5],          how:'None of the above, on purpose or otherwise.'}
  };
  // ---- the hot thing on the end of the iron
  function start(mass=1,rod='clear'){ const g={z:[],r:[],w:[],T:[],x:[],y:[],o:[],n:N,om:0,phi:0,M:0,gathers:0,t:0,open:false,jag:0,strain:0,layers:[],bits:[],body:rod,fume:0,dead:null,warn:null,dip:0,tw:0,hold:0};
    dipIn(g,mass); return g; }
  // More glass from the pot, over whatever is there.
  function dipIn(g,mass){
    if(!g.gathers){ const R=.47*Math.cbrt(mass), a0=Math.asin(IRON/R), zc=.15+Math.sqrt(R*R-IRON*IRON), J=5; for(let i=0;i<N;i++){ const a=lerp(a0,Math.PI,(i-J)/(N-1-J)); g.z[i]=i<J?.15*i/J:zc-R*Math.cos(a); g.r[i]=i<J?IRON:R*Math.sin(a); g.w[i]=R*.62; g.T[i]=1; g.x[i]=g.y[i]=g.o[i]=0; } g.r[N-1]=0; }
    else { const nr=norms(g), add=.10*mass; for(let i=1;i<N;i++){ const e=C(g.z[i]/.3,0,1); g.z[i]+=nr[i][0]*add*e; g.r[i]=Math.max(0,g.r[i]+nr[i][1]*add*e); g.w[i]+=add*e; g.T[i]=Math.max(g.T[i],.94); } g.r[N-1]=0; }
    g.gathers++; g.M=weigh(g); return g; }
  const ds=(g,i)=>{ const a=Math.max(0,i-1), b=Math.min(N-1,i+1); return Math.hypot(g.z[b]-g.z[a],g.r[b]-g.r[a])/(b-a); };
  const weigh=g=>{ let m=0; for(let i=0;i<N;i++)m+=(g.r[i]+.02)*g.w[i]*ds(g,i); return m; };
  const NR=Array.from({length:N},()=>[0,0]);
  function norms(g){ for(let i=0;i<N;i++){ const a=Math.max(0,i-1), b=Math.min(N-1,i+1); let tz=g.z[b]-g.z[a], tr=g.r[b]-g.r[a]; const l=Math.hypot(tz,tr)||1; NR[i][0]=-tr/l; NR[i][1]=tz/l; } return NR; }
  const room=g=>{ let v=0; for(let i=1;i<N;i++){ const r=(g.r[i]+g.r[i-1])/2; v+=r*r*(g.z[i]-g.z[i-1]); } return v; };
  // How readily it moves. Nothing much below orange; honey above yellow.
  const flow=T=>{ const k=(T-.4)/.5; return k<=0?0:Math.pow(Math.min(k,1.2),1.5); };
  const long=g=>g.z[N-1], wide=g=>{ let m=0; for(let i=0;i<N;i++)if(g.r[i]>m)m=g.r[i]; return m; };
  const warmth=g=>{ let s=0; for(let i=6;i<N;i++)s+=g.T[i]; return s/(N-6); };
  const wander=g=>{ let m=0; for(let i=4;i<N;i++)m=Math.max(m,Math.hypot(g.x[i],g.y[i])); return m/(.12+wide(g)*.9); };
  const thin=g=>{ let m=9; for(let i=7;i<N-2;i++)m=Math.min(m,g.w[i]); return m; };
  const D=[new Float64Array(N),new Float64Array(N)], FL=new Float64Array(N), A0=new Float64Array(N);
  const near=(g,z,s)=>i=>{ const d=(g.z[i]-z)/s; return Math.exp(-d*d); };
  // A moment of it. I: turn (a push on the iron), heat (how far into the fire, 0 to
  // 1), blow, hang (iron pointed at the floor), tool {k,z,press,dir}, haste.
  function step(g,dt,I={}){
    if(g.dead)return g; g.t+=dt; g.warn=null; const {z,r,w,T,x,y,o}=g, heat=I.heat||0, L_=long(g), hang=I.hang||0, tool=I.tool&&I.tool.press>0?I.tool:null;
    // the iron, which keeps going a while
    g.om=C(g.om+(I.turn||0),-16,16); g.om*=Math.exp(-dt*(tool?.62:.42)); g.phi+=g.om*dt; const om=Math.abs(g.om), still=C(1-om/2.2,0,1);
    // fire and air
    let cold=0, soft=0;
    for(let i=0;i<N;i++){ const f=i/(N-1), e=C(heat*1.5-(1-f)*.62,0,1); if(e>0){ if(T[i]<.27)g.strain+=dt*(.27-T[i])*e*.9/N*3; T[i]+=e*.40*(1.1-T[i])*dt*(1.35-Math.min(.6,w[i]*1.6)); }
      T[i]-=dt*(.023+.040*T[i]*T[i])/(.6+Math.min(.5,w[i])*2.4)*(1-e)*(i<5?1.3:1); T[i]=C(T[i],0,1.05); FL[i]=flow(T[i])*(i<2?.15:1); soft+=FL[i]; if(T[i]<.24&&i>6)cold++; A0[i]=(r[i]+.03)*(ds(g,i)+1e-4); }
    soft/=N;
    if(cold>N*.5){ g.strain+=dt*.045; g.warn='cold'; } else if(soft>.25)g.strain*=Math.exp(-dt*.16);
    const nr=norms(g); let moved=false; const V0=g.vk||room(g); g.vk=0;
    // breath
    if(I.blow>0&&!g.open){ let any=0; for(let i=2;i<N;i++){ const e=C((z[i]-.10)/.22,0,1), k=I.blow*FL[i]*e*C(.13/(w[i]+.035),.3,2.2)*.15*dt; if(k>0){ z[i]+=nr[i][0]*k; if(i<N-1)r[i]+=nr[i][1]*k; any+=FL[i]; } } if(any/N<.05)g.warn='stiff'; else moved=true; }
    // what heat does by itself: it wants to be a ball
    if(soft>.01&&g.open){ for(let i=1;i<N-1;i++){ D[0][i]=(z[i-1]+z[i+1])/2-z[i]; D[1][i]=(r[i-1]+r[i+1])/2-r[i]; } for(const q of D){ q[0]=q[1]; q[N-1]=q[N-2]; } for(let i=1;i<N-1;i++){ const k=Math.min(.4,FL[i]*.3*dt*60); z[i]+=k*(D[0][i]-(D[0][i-1]+D[0][i+1])/2)+D[0][i]*k*.02; r[i]+=k*(D[1][i]-(D[1][i-1]+D[1][i+1])/2)+D[1][i]*k*.02; } moved=true; }
    else if(soft>.01){ let pz=z[0], pr=r[0]; for(let i=1;i<N-1;i++){ const k=Math.min(.42,FL[i]*.33*dt*60*(tool&&tool.k==='jacks'?.5:1)), mz=(pz+z[i+1])/2, mr=(pr+r[i+1])/2; pz=z[i]; pr=r[i]; z[i]+=(mz-z[i])*k; r[i]+=(mr-r[i])*k; }
      z[N-1]+=(z[N-2]-z[N-1])*Math.min(.3,FL[N-1]*.12*dt*60);
      if(!(I.blow>0)){ let area=0; for(let i=0;i<N;i++)area+=2*r[i]*ds(g,i); const dn=C((V0-room(g))/Math.max(.2,area),-.02,.02); for(let i=1;i<N;i++){ const e=C(z[i]/.3,0,1); z[i]+=nr[i][0]*dn*e; if(i<N-1)r[i]+=nr[i][1]*dn*e; } const q=C(Math.sqrt(V0/Math.max(.01,room(g))),.98,1.02)-1; for(let i=1;i<N;i++)r[i]*=1+q*C(z[i]/.3,0,1); }
      moved=true; }
    // its own weight: along the iron when it hangs, across it when it does not
    if(hang>0&&soft>.01){ let add=0; for(let i=1;i<N;i++){ const s=FL[i]*hang*(1-i/N*.75)*.20*dt/(.25+r[i]), d=z[i]-z[i-1]; add+=Math.max(0,d)*s; A0[i]*=1; r[i]*=1-s*.42; z[i]+=add; } moved=true; }
    { let slope=0, acc=0; const gx=-Math.sin(g.phi), gy=-Math.cos(g.phi), across=(1-hang*.92)*.044; for(let i=1;i<N;i++){ const d=ds(g,i); slope+=FL[i]*d*(L_-z[i]+.12)/(.12+r[i]); acc+=slope*d; x[i]+=acc*across*gx*dt; y[i]+=acc*across*gy*dt; o[i]+=FL[i]*still*(1-hang)*.05*dt;
        let mend=om>2&&om<11?FL[i]*.14:0; if(hang>.5)mend+=FL[i]*.12; const k=Math.exp(-dt*mend); x[i]*=k; y[i]*=k; o[i]*=k; if(om>11){ const q=1+(om-11)*.07*FL[i]*dt; x[i]*=q; y[i]*=q; }
        if(g.open&&om>7.5&&i>8)r[i]+=FL[i]*(om-7.5)*.032*Math.pow(z[i]/L_,2.4)*dt; } }
    // tools
    if(tool)moved=use(g,tool,dt,om,still)||moved;
    r[0]=g.open?Math.min(r[0],.03):IRON; z[0]=0; if(!g.open)r[N-1]=0;
    for(let i=1;i<N;i++){ if(!Number.isFinite(r[i])||!Number.isFinite(z[i])){ g.dead='floor'; return g; } if(r[i]<0)r[i]=0; if(i>1&&i<N-1&&r[i]<.05)r[i]=Math.max(r[i],.05*Math.min(1,(N-1-i)/2,g.open?i/2:1)); }
    // the wall thins where the skin has grown
    if(moved){ for(let i=0;i<N;i++){ const a=(r[i]+.03)*(ds(g,i)+1e-4); w[i]=C(w[i]*C(A0[i]/a,.7,1.3),.004,.9); } const k=C(g.M/Math.max(.001,weigh(g)),.97,1.03); let pw=w[0], mean=0; for(let i=0;i<N;i++)mean+=w[i]/N; for(let i=0;i<N;i++){ const was=w[i], nx=w[Math.min(N-1,i+1)]; w[i]=(was+((pw+nx)/2-was)*Math.min(.45,FL[i]*.3)+(mean-was)*FL[i]*.035*dt)*k; pw=was; } if((g.tick=(g.tick||0)+1)%3===0){ g.vk=room(g); even(g); } }
    if(g.fumeIn&&heat>.5)g.fume=Math.min(1,g.fume+dt*.22);
    if(g.jag>0&&T[N-1]>.75)g.jag=Math.max(0,g.jag-dt*.11);
    // and the ways it ends
    const off=wander(g), t=thin(g); if(off>.34)g.warn='sag'; else if(t<.034&&I.blow>0)g.warn='thin';
    if(off>1.05||Math.hypot(x[N-1],y[N-1])>.55)g.dead='floor'; if(t<.016&&I.blow>0&&!g.open||g.open&&t<.007&&soft>.1)g.dead='pop'; if(g.strain>1)g.dead='crack'; if(!g.open&&FL[3]>.75&&off>.62)g.dead='floor';
    return g; }
  // Even the forty points out along the line, so none is left with too much to do.
  const S_=new Float64Array(N), TMP=Array.from({length:7},()=>new Float64Array(N));
  function even(g){ S_[0]=0; for(let i=1;i<N;i++)S_[i]=S_[i-1]+Math.hypot(g.z[i]-g.z[i-1],g.r[i]-g.r[i-1])+1e-6; const all=S_[N-1], K=[g.z,g.r,g.w,g.T,g.x,g.y,g.o]; let j=0; for(let i=0;i<N;i++){ const at=all*i/(N-1); while(j<N-2&&S_[j+1]<at)j++; const k=C((at-S_[j])/(S_[j+1]-S_[j]),0,1); for(let q=0;q<7;q++)TMP[q][i]=K[q][j]+(K[q][j+1]-K[q][j])*k; } for(let q=0;q<7;q++)for(let i=0;i<N;i++)K[q][i]=TMP[q][i]; }
  function use(g,q,dt,om,still){ const {z,r,w,T,x,y,o}=g, p=q.press, L_=long(g); let moved=false, stiff=0, sum=0;
    if(q.k==='jacks'){ const k=near(g,q.z,q.dir<0?.2:.09), grow=q.dir<0?0:p*.10*soften(g,q.z)*dt, R_=wide(g); for(let i=2;i<N;i++){ const e=q.dir<0&&z[i]>q.z?1:k(i); if(e<.02)continue; sum+=e; const f=Math.min(1,FL[i]*2.6); stiff+=e*(1-f); const was=r[i];
        if(q.dir<0){ const wide_=(g.open?1:.35)*C(w[i]/.05,.15,1)*C(1.22-r[i]/R_,.03,1); r[i]+=p*e*f*wide_*.34*dt; } else r[i]=Math.max(.062,r[i]*(1-p*e*f*1.25*dt)); if(still>.3){ o[i]+=e*f*p*still*.28*dt; } T[i]-=e*p*.055*dt; if(r[i]!==was)moved=true; }
      if(grow)for(let i=2;i<N;i++)z[i]+=grow*C((z[i]-q.z)/.12+.5,0,1);
      if(om>1.5)for(const l of g.layers)if(l.k==='c'||l.k==='r')l.tw=C((l.tw||0)+Math.sign(g.om)*om*dt*.055*soften(g,q.z),-4,4); }
    else if(q.k==='block'){ const k=near(g,q.z,.34); for(let i=2;i<N-1;i++){ const e=k(i)*p; if(e<.02)continue; const f=Math.min(1,FL[i]*2.2)*(om>1.2?1:.15); sum+=e; stiff+=e*(1-Math.min(1,FL[i]*3)); const m=Math.exp(-dt*2.1*e*f); x[i]*=m; y[i]*=m; o[i]*=m; const a=Math.max(1,i-3), b=Math.min(N-1,i+3); r[i]+=((r[a]+r[b])/2-r[i])*Math.min(.3,e*f*2.2*dt); T[i]-=e*.05*dt; moved=true; } }
    else if(q.k==='paddle'){ // the flat of the board, against the far end
      const lim=L_-p*.24*dt*Math.min(1,FL[N-1]*2.4+FL[N-4]); sum=1; stiff=1-Math.min(1,FL[N-1]*3+FL[N-4]); for(let i=N-1;i>3;i--)if(z[i]>lim){ if(i<N-1&&!g.open||g.open)r[i]+=(z[i]-lim)*.35*Math.min(1,(N-1-i)/3+(g.open?1:0)); z[i]=lim; } for(let i=N-9;i<N;i++)T[i]-=.05*dt*p; g.pad=(g.pad||0)+dt*(1-stiff); moved=true; }
    else if(q.k==='pull'){ const k=near(g,Math.max(q.z,L_*.55),.13); sum=1; stiff=1-Math.min(1,FL[N-3]*3); for(let i=4;i<N;i++){ const e=k(i), f=Math.min(1,FL[i]*2), after=i/N; z[i]+=p*.42*f*dt*(q.z>L_*.8?e:after*soften(g,q.z)); r[i]*=1-p*e*f*.36*dt; } moved=true; }
    if(sum>0&&stiff/sum>.8){ g.warn='stiff'; g.strain+=dt*p*.16; } return moved; }
  const at=(g,zz)=>{ let i=1; while(i<N-1&&g.z[i]<zz)i++; return i; }, soften=(g,zz)=>Math.min(1,FL[at(g,zz)]*2);
  // ---- things done once
  const ok=(yes,m)=>({ok:yes,m});
  // Shears: everything past the cut goes in the bucket.
  function snip(g,zz){ const i=at(g,zz), L_=long(g); if(g.z[i]<.3)return ok(false,'That would be all of it.'); if(flow(g.T[i])<.12){ g.strain+=.18; return ok(false,'Too stiff to cut. The shears skid, and something inside it ticks.'); }
    const nz=C(zz,.3,L_); for(let j=0;j<N;j++)if(g.z[j]>nz){ g.z[j]=nz; } if(!g.open){ const e=at(g,nz-.05), re=g.r[e]; let c=0; for(let j=e;j<N;j++)c++; for(let j=e,k=0;j<N;j++,k++){ g.r[j]=re*(1-k/(c-1||1)); g.z[j]=nz-.04+.04*k/(c-1||1); } } else { g.jag=Math.max(0,g.jag-.45); } g.M=weigh(g); even(g); even(g); return ok(true,g.open?'The lip comes round and even.':'Snip. It drops, hissing.'); }
  // Where the neck is thinnest between the iron and the belly.
  function neck(g){ const R=wide(g); let b=2, m=9; let top=2; while(top<N-1&&g.r[top]<R*.92)top++; for(let i=2;i<=Math.max(3,top);i++)if(g.r[i]<m){ m=g.r[i]; b=i; } return {i:b,r:m,ratio:m/R}; }
  // The punty: held by the foot from now on, and the other end is a mouth. A thick or
  // soft neck tears instead of breaking.
  function punty(g){ if(g.open)return ok(false,'It is on the punty already.'); const n=neck(g), T_=g.T[n.i]; if(long(g)<.5)return ok(false,'There is nothing here to hold by the other end.');
    const rag=C((n.ratio-.34)*1.5,0,.8)+C((T_-.72)*1.6,0,.5)+(g.r[N-3]>.02?0:0); const from=n.i, keep=N-from; const K=['z','r','w','T','x','y','o'], L_=long(g), z0=g.z[from], old={}; for(const k of K)old[k]=g[k].slice(from).reverse(); old.z=old.z.map(v=>L_-v);
    const bx=old.x[0], by=old.y[0]; for(const k of K){ g[k]=Array.from({length:N},(_,i)=>{ const q=i/(N-1)*(keep-1), a=Math.floor(q), b=Math.min(keep-1,a+1); return lerp(old[k][a],old[k][b],q-a); }); } for(let i=0;i<N;i++){ g.x[i]-=bx; g.y[i]-=by; } g.z[0]=0; g.r[0]=.02; g.open=true; g.jag=C(g.jag+rag,0,1); g.lost=z0; for(let i=0;i<N;i++)g.T[i]*=.94; for(const l of g.layers)if(l.a!==undefined){ const a=1-l.b, b=1-l.a; l.a=a; l.b=b; } for(const b of g.bits)b.z=1-b.z; g.M=weigh(g); even(g);
    if(g.jag>.95){ g.dead='crack'; return ok(false,'The neck was as thick as a wrist. It takes the shoulder with it.'); }
    return ok(true,rag>.35?'It tears more than it breaks. Fire will round that lip, or the shears will.':'Tap. A clean ring, and it is yours by the other end.'); }
  // Colour. how: f frit, c cane, d dip, r raked. a to b: how much of the length.
  function tint(g,rod,how,a,b,amt=1){ const i=at(g,(a+b)/2*long(g)); if(flow(g.T[i])<.06)return ok(false,'Too cold. The colour rolls off on to the floor, where there is a good deal of it already.'); const same=g.layers.find(l=>l.k===how&&l.c===rod); a=C(a,0,1); b=C(b,0,1); if(same){ same.a=Math.min(same.a,a); same.b=Math.max(same.b,b); same.d=Math.min(1,same.d+.22*amt); } else { if(g.layers.length>=7)return ok(false,'There is no glass left under all that colour.'); g.layers.push({k:how,c:rod,a:+a.toFixed(2),b:+b.toFixed(2),d:+(.34*amt).toFixed(2),n:how==='c'?8:0,tw:0,s:g.layers.length*17+3}); } for(let j=0;j<N;j++){ const f=j/(N-1); if(f>=a-.05&&f<=b+.05)g.T[j]-=.035*amt; } return ok(true); }
  const rake=(g,dt)=>{ let n=0; for(const l of g.layers)if(l.k==='c'||l.k==='f'||l.k==='d'){ l.rk=C((l.rk||0)+dt*.55,0,1); n++; } return n; };
  // A bit of hot glass put on. ang: which side. It has to be hot where it lands.
  function add(g,kind,zz,ang,rod,size=1){ if(g.bits.length>=12)return ok(false,'It has as much on it as it can carry.'); const i=at(g,zz), f=flow(g.T[i]); if(f<.05){ g.strain+=.1; return ok(false,'It will not take. Put the heat back in it first.'); } g.bits.push({k:kind,z:+C(zz/long(g),.02,.98).toFixed(3),a:+(((ang%6.2832)+6.2832)%6.2832).toFixed(2),c:rod,s:+size.toFixed(2),wk:f<.16?1:0}); g.T[i]=Math.min(1,g.T[i]+.04); g.M+=.01; return ok(true,f<.16?'It holds, but only out of politeness.':null); }
  // ---- off the iron. A piece is kept as forty numbers and a few words; everything
  // that is drawn or judged is worked out from them again.
  const SAMPLES=24;
  function finish(g){ const n=g.open?{i:0,ratio:0}:neck(g), from=g.open?0:n.i, base=g.open?0:g.z[from], T_=g.T[from]; const z=[], r=[], w=[], x=[], y=[], o=[]; for(let i=from;i<N;i++){ z.push(g.z[i]-base); r.push(g.r[i]); w.push(g.w[i]); x.push(g.x[i]-g.x[from]); y.push(g.y[i]-g.y[from]); o.push(g.o[i]); }
    let jag=g.jag; if(!g.open){ jag+=C((n.ratio-.4)*1.4,0,.8)+C((T_-.75)*1.4,0,.4); const H=z[z.length-1]; for(const k of [z,r,w,x,y,o])k.reverse(); for(let i=0;i<z.length;i++)z[i]=H-z[i]; const bx=x[0],by=y[0]; for(let i=0;i<x.length;i++){ x[i]-=bx; y[i]-=by; } }
    // evenly up the line, and nothing below the shelf it stands on
    const lo=Math.min(...z), H=Math.max(...z)-lo, m=z.length, pr=[], ph=[]; for(let i=0;i<SAMPLES;i++){ const q=i/(SAMPLES-1)*(m-1), a=Math.floor(q), b=Math.min(m-1,a+1), k=q-a; pr.push(Math.round(lerp(r[a],r[b],k)*200)); ph.push(Math.round((lerp(z[a],z[b],k)-lo)*200)); }
    if((g.pad||0)>.4){ const T_=Math.max(...ph); for(let i=0;i<SAMPLES;i++)ph[i]=Math.max(0,Math.round(ph[i]-T_*.045)); }
    const R=Math.max(...r), body=w.slice(Math.round(w.length*.2),Math.round(w.length*.92)), mean=body.reduce((s,v)=>s+v,0)/body.length, dev=Math.sqrt(body.reduce((s,v)=>s+(v-mean)**2,0)/body.length)/mean; let lean=0, la=0, ov=0; for(let i=1;i<m;i++){ const h=Math.hypot(x[i],y[i])/(.25+R); if(h>lean){ lean=h; la=Math.atan2(y[i],x[i]); } ov=Math.max(ov,Math.abs(o[i])); }
    const flip=l=>g.open?l:{...l,a:+(1-l.b).toFixed(2),b:+(1-l.a).toFixed(2)};
    const P={p:pr,h:ph,op:g.open?1:0,ft:(g.pad||0)>.4?1:0,ev:Math.round(dev*100),th:Math.round(mean/R*100),ln:+lean.toFixed(3),la:+la.toFixed(2),ov:+ov.toFixed(3),jg:+C(jag,0,1).toFixed(2),bc:g.body,col:g.layers.map(l=>flip({...l,d:+l.d.toFixed(2),tw:+(l.tw||0).toFixed(2),rk:+(l.rk||0).toFixed(2)})),bits:g.bits.filter(b=>!b.wk||L.unit('wk',g.t,b.a)>.4).map(b=>({k:b.k,z:g.open?b.z:+(1-b.z).toFixed(3),a:b.a,c:b.c,s:b.s})),fu:+g.fume.toFixed(2),g:g.gathers};
    P.t=classify(P); return P; }
  // The measure of one: height, width, mouth, foot, narrowest place above the belly.
  function shape(P){ const p=P.p, h=P.h, n=p.length, H=Math.max(1,Math.max(...h)), R=Math.max(1,Math.max(...p)); let belly=0; for(let i=0;i<n;i++)if(p[i]>=R*.985){ belly=i; break; } let nk=1, top=p[n-1]/R; for(let i=belly;i<n;i++)nk=Math.min(nk,p[i]/R); const at_=f=>{ const y=f*H; for(let i=1;i<n;i++)if(h[i]>=y){ const k=(y-h[i-1])/Math.max(1,h[i]-h[i-1]); return lerp(p[i-1],p[i],C(k,0,1))/R; } return top; };
    let foot=0; for(let i=0;i<n;i++)if(h[i]<=H*.05)foot=Math.max(foot,p[i]/R); return {H:H/200,R:R/200,ar:H/(2*R),top,neck:nk,foot,belly:h[belly]/H,at:at_}; }
  const count=(P,...k)=>P.bits.filter(b=>k.includes(b.k)).length;
  function near_(s,key){ let e=0; for(let i=0;i<9;i++)e+=Math.abs(s.at(C(i/8,.015,.985))-key[i]); return e/9; }
  function classify(P){ const s=shape(P), limbs=count(P,'horn','tentacle'), eyes=count(P,'eye'), ball=s.ar>.72&&s.ar<1.32&&near_(s,TYPES.float.key)<.17;
    if(P.ln>.6)return 'free'; if(eyes&&limbs||limbs>=3||eyes>=2)return 'creature'; if(eyes)return ball||!P.op?'eye':'creature'; if(count(P,'stem')&&(s.neck<.75||!P.op))return 'vessel';
    if(!P.op){ if(ball&&s.neck<.55)return 'float'; if(P.ft&&s.ar>1.1&&s.neck<.6)return 'bottle'; if(s.neck<.6)return s.ar<.7?'float':'lamp'; return 'free'; }
    if(count(P,'handle')&&P.bits.some(b=>b.k==='handle'&&b.z<.3)&&s.top>.85&&s.foot<.72)return 'bell';
    if(s.ar<.58&&s.top>.78)return 'bowl'; if(s.top<.5)return s.ar>1.05?'bottle':'jar'; if(s.top>.9&&s.neck>.86)return s.ar<1.8?'cup':'vase'; if(s.ar<1.45&&s.neck<.93&&s.belly<.8)return 'jar'; if(s.ar>1.25)return 'vase'; return s.neck>.8?'cup':'jar'; }
  // ---- what it is worth looking at. Five marks out of a hundred, and one for all.
  const STAND=['cup','bowl','bottle','vase','jar','vessel'];
  function judge(P){ const s=shape(P), T=TYPES[P.t], say=[]; const q={};
    q.s=C(102-P.ln*390-P.ov*390-P.jg*38,0,100);
    q.w=C(112-P.ev*1.7-Math.max(0,P.th-38)*1.3,0,100);
    let bends=0, last=0; for(let i=2;i<P.p.length-2;i++){ const c=(P.p[i+1]-2*P.p[i]+P.p[i-1]), sg=Math.abs(c)<2.2?0:Math.sign(c); if(sg&&last&&sg!==last)bends++; if(sg)last=sg; }
    const close=P.t==='free'?.2:near_(s,T.key), tall=Math.abs(Math.log(s.ar/T.ar)); q.p=C(112-close*175-tall*46-Math.max(0,bends-4)*5-(!P.ft&&STAND.includes(P.t)?16:0),0,100); if(P.t==='free')q.p=Math.min(q.p,55);
    const cs=new Set([...P.col.map(l=>l.c),...P.bits.map(b=>b.c),P.bc].filter(c=>c!=='clear')), pat=new Set(P.col.map(l=>l.k)), wound=P.col.some(l=>Math.abs(l.tw||0)>.35), raked=P.col.some(l=>(l.rk||0)>.3), deep=P.col.reduce((v,l)=>v+l.d*(l.b-l.a),0);
    q.c=cs.size?C(38+[0,16,30,38,30,14,4][Math.min(6,cs.size)]+pat.size*6+(wound?14:0)+(raked?12:0)+P.fu*14-Math.max(0,deep-1.6)*22,0,100):C(34+(P.th<16?14:0)+P.fu*26,0,100);
    const kinds=new Set(P.bits.map(b=>b.k)); q.d=C(14+[...kinds].reduce((v,k)=>v+BITS[k].d*1.7,0)+Math.min(18,(P.bits.length-kinds.size)*4)+(P.th<14?16:P.th<20?8:0)+(s.H>2.2?14:s.H>1.7?7:0)+(P.g>1?6*(P.g-1):0)+(wound?10:0)+(raked?8:0)+(s.neck<.35?8:0)+P.fu*8,0,100);
    q.all=C(q.s*.28+q.w*.14+q.p*.25+q.c*.17+q.d*.19-(q.s<40?(40-q.s)*.45:0)-(q.p<35?(35-q.p)*.3:0),1,100);
    for(const k in q)q[k]=Math.round(q[k]);
    if(P.jg>.4)say.push('The lip was torn, not broken. Thinner neck, cooler neck, one tap.'); if(P.ln>.07)say.push(P.ln>.2?'It leans like a man listening at a door. Never let the iron stop while it is hot.':'It has a lean in it. More turning, and the block when it wanders.'); else if(P.ov>.07)say.push('It is not round. You squeezed it and it was not moving.');
    if(!P.ft&&STAND.includes(P.t))say.push('It has nothing to stand on. The paddle is the flat thing.'); if(P.ev>32)say.push('Thick here and paper there. Heat it all before you breathe into it, not one end.'); if(P.th>52)say.push('You could build a wall with it. Blow longer.'); if(P.t!=='free'&&close>.16)say.push('As '+L.glass.art(T.name)+' it has the wrong idea in the '+(Math.abs(s.at(.12)-T.key[1])>Math.abs(s.at(.85)-T.key[7])?'foot':'shoulders')+'.'); else if(P.t!=='free'&&tall>.45)say.push(s.ar>T.ar?'Too tall for its width.':'Too squat for what it is.');
    if(!cs.size&&!P.fu)say.push('No colour. That is a decision, if it was one.'); else if(cs.size>4)say.push('It has every colour. So does a puddle.'); if(q.d<24&&q.all>50)say.push('Nothing wrong with it. Nothing happens in it, either.'); if(q.all>=85)say.unshift('I have nothing to say about it. Leave it there a minute.'); q.say=say; return q; }
  const GRADES=[[88,'a wonder'],[76,'fine'],[62,'good'],[47,'honest'],[30,'rough'],[0,'cullet']], grade=n=>GRADES.find(g=>n>=g[0])[1];
  // ---- what to call it
  const art=n=>(/^[aeiou]/.test(n)?'an ':'a ')+n;
  const TAIL={ lean:['listening at a door','that has had news','leaning on nobody','halfway through a bow','with one short leg and no legs'], thick:['for a careful drunk','that will outlive us','that could stop a cart'], plain:['with nothing to hide','as ordered','for a Tuesday','in the usual way'], torn:['bitten once','with a chipped opinion','that was in a fight'], fine:['that holds its breath','for the good shelf','nobody is to touch','with the light left on in it','that remembers rain'], wonder:['that stopped the room','with weather in it','the furnace is still thinking about','after which he sat down'], many:['that dressed in the dark','for a fair','with too many friends'], wound:['wound like a stair','turning in its sleep','with a long thought in it'], limb:['that wants to be let out','with somewhere to be','looking for its owner','that waved'] };
  function christen(P,r){ const q=P.q||judge(P), cs=[...new Set([...P.col.map(l=>l.c),P.bc].filter(c=>c!=='clear'))], T=TYPES[P.t].name, tail=q.all>=88?'wonder':P.t==='creature'?'limb':P.ln>.2?'lean':P.jg>.45?'torn':P.th>50?'thick':cs.length>3?'many':P.col.some(l=>Math.abs(l.tw||0)>.4)?'wound':q.all>=70?'fine':'plain'; const col=P.fu>.5&&r()<.4?'silvered':cs.length===1?RODS[cs[0]].name:cs.length===2?RODS[cs[0]].name+' and '+RODS[cs[1]].name.replace('Vaneth ',''):cs.length?'motley':'clear'; if(P.t==='free')return L.pick(['An incident, ','Something, ','Not a cup, '],r)+col; return L.cap(col+' '+T+' '+L.pick(TAIL[tail],r)); }
  const st=()=>S.glass, signed=P=>P.mk>0;
  const known=()=>Math.round(st().name);
  // What someone would give for it. Being known is most of it, after being good.
  function value(P){ const q=P.q?P.q.all:judge(P).all; return Math.max(1,Math.round(TYPES[P.t].base*Math.pow(q/60,2.7)*(1+L.rank()*.34)*(1+Math.min(1.4,known()*.014)*(signed(P)?1:.5))*(P.crack?.1:1)*(1+(P.rib||0)*.25))); }
  // ---- your pieces
  const CRATE=6, KEEP=60;
  const where=at_=>st().pieces.filter(p=>p.at===at_), crate=()=>where('crate'), get=id=>st().pieces.find(p=>p.id===id);
  function keep(P,at_,rnd=Math.random){ const g=st(); P.id=++g.serial; P.d=S.day; P.q=judge(P); const say_=P.q.say; delete P.q.say; P.n=christen(P,rnd); P.at=at_; P.v=undefined; delete P.v; g.pieces.push(P); g.made++; g.types[P.t]=(g.types[P.t]||0)+1; g.best=Math.max(g.best,P.q.all); if(g.pieces.length>KEEP){ const old=g.pieces.filter(p=>p.at==='crate'||p.at==='rack').sort((a,b)=>a.q.all-b.q.all)[0]; if(old&&old!==P)drop(old.id); } return say_; }
  function drop(id){ const g=st(), i=g.pieces.findIndex(p=>p.id===id); if(i>=0)return g.pieces.splice(i,1)[0]; return null; }
  function carry(id){ const p=get(id); if(!p)return 'gone'; if(crate().length>=CRATE)return 'full'; p.at='crate'; return 'ok'; }
  const COST=()=>Math.round(3*(1+L.rank()*.5)), GATHERS=()=>5+(known()>=20?1:0)+(known()>=50?1:0);
  const potLeft=()=>{ const g=st(); return GATHERS()-(g.pot.d===S.day?g.pot.n:0); };
  function pour(){ const g=st(); if(potLeft()<=0)return 'dry'; if(g.made+g.floor>0&&!L.pay(COST(),'glass'))return 'poor'; if(g.pot.d!==S.day)g.pot={d:S.day,n:0}; g.pot.n++; return 'ok'; }
  function buyRod(id){ const R=RODS[id], g=st(); if(!R||g.rods.includes(id))return 'have'; if(known()<(R.need||0))return 'need'; if(!L.pay(rodPrice(id),'glass'))return 'poor'; g.rods.push(id); return 'ok'; }
  const rodPrice=id=>Math.round(RODS[id].price*(1+L.rank()*.25));
  const FUME=()=>Math.round(140*(1+L.rank()*.25));
  // The gaffer buys, and is not sentimental. Each one he takes in a day is worth
  // less to him than the last.
  function sell(id){ const p=get(id), g=st(); if(!p)return 0; if(g.soldDay!==S.day){ g.soldDay=S.day; g.soldN=0; } const v=Math.round(value(p)*.5*Math.pow(.78,g.soldN)); g.soldN++; drop(id); L.earn(v,'glass'); return Math.max(0,v); }
  const quote=p=>Math.round(value(p)*.5*Math.pow(.78,st().soldDay===S.day?st().soldN||0:0));
  function fame(by){ const g=st(); g.name=C(g.name+by,0,100); return g.name; }
  // Your mark, ground into the foot. It tells people who to blame.
  const MARKS=['none','a bell','a crescent','an eye','a flame','a key','a moth'];
  function sign(id,m){ const p=get(id); if(!p||p.mk)return 0; p.mk=m; const by=p.q.all>=88?6:p.q.all>=76?3:p.q.all>=62?1.2:p.q.all>=47?.3:-2; fame(by); return by; }
  // ---- drawn from nothing: rivals' work, stock for a window, sketches to match
  const HARM=[['cobalt','milk'],['amber','smoke'],['teal','violet'],['rose','milk'],['bottle','amber'],['tar','ruby'],['cobalt','citron'],['violet','rose'],['smoke','teal'],['foxfire','tar'],['ruby','amber']];
  function outline(type,r,loose=.1){ const T=TYPES[type], n=[r(),r(),r(),r()].map(v=>(v-.5)*loose*1.6), key=T.key.map((v,i)=>{ const q=i/8*3, a=Math.min(2,Math.floor(q)); return C(v*(1+lerp(n[a],n[a+1],q-a)),.08,1.05); }), ar=T.ar*(1+(r()-.5)*loose*1.6); return {key,ar}; }
  function imagine(seed,skill=.6,type,opt={}){ const r=L.rng(L.hash('glass',seed)), t=type||L.pick(Object.keys(TYPES).filter(k=>k!=='free'),r), o=opt.sketch||outline(t,r,.10+(1-skill)*.55), H=.95+r()*.5+o.ar*.42, R=H/(2*o.ar), pr=[], ph=[]; const key=i=>{ const q=i/(SAMPLES-1)*8, a=Math.floor(q), b=Math.min(8,a+1), k=q-a, s=k*k*(3-2*k); return lerp(o.key[a],o.key[b],lerp(k,s,.35)); };
    for(let i=0;i<SAMPLES;i++){ pr.push(Math.round(key(i)*R*200)); ph.push(Math.round(i/(SAMPLES-1)*H*200)); } const closed=['float','lamp','eye','creature'].includes(t)||t==='bottle'&&r()<.4; pr[0]=Math.round(pr[0]*.5); if(closed)pr[SAMPLES-1]=Math.round(pr[SAMPLES-1]*.6);
    const cs=opt.colours||L.pick(HARM,r), slack=(1-skill), P={p:pr,h:ph,op:closed?0:1,ft:STAND.includes(t)&&r()<.35+skill?1:0,ev:Math.round(6+slack*46*r()+5*r()),th:Math.round(10+slack*46*r()+6*r()),ln:+(slack*.24*r()).toFixed(3),la:+(r()*6).toFixed(2),ov:+(slack*.08*r()).toFixed(3),jg:+(slack*.6*r()).toFixed(2),bc:r()<.5?cs[0]:'clear',col:[],bits:[],fu:skill>.75&&r()<.35?+(r()).toFixed(2):0,g:1+(H>1.8?1:0)+(skill>.7&&r()<.4?1:0)};
    const n=skill>.35?1+Math.floor(r()*(1.6+skill)):Math.floor(r()*2); for(let i=0;i<n;i++){ const k=L.pick(['f','c','d','c'],r), c=cs[(i+1)%cs.length]; if(P.col.some(l=>l.k===k&&l.c===c))continue; const low=r()<.5; P.col.push({k,c,a:k==='d'?(low?0:.45):0,b:k==='d'?(low?.5:1):1,d:+(.5+r()*.4).toFixed(2),n:[6,8,10,12][Math.floor(r()*4)],tw:k==='c'?+((r()*2.6-.6)*skill).toFixed(2):0,rk:skill>.55&&r()<.4?+(.3+r()*.7).toFixed(2):0,s:Math.floor(r()*90)}); }
    const bit=(k,z,a,c,s=1)=>P.bits.push({k,z,a:+a.toFixed(2),c,s}); const a0=r()*6.28, bc=cs[cs.length-1];
    if(t==='vessel')bit('stem',.3,a0,cs[0],1); if(t==='bell')bit('handle',.03,a0,bc,1); if(t==='eye')bit('eye',.55,a0,bc,1.3); if(t==='creature'){ bit('eye',.62,a0-.35,bc,.8); bit('eye',.62,a0+.35,bc,.8); const m=4+Math.floor(r()*4); for(let i=0;i<m;i++)bit(r()<.75?'tentacle':'horn',.1+r()*.12,a0+i/m*6.28+.3,cs[0],.9+r()*.4); if(r()<.6){ bit('horn',.88,a0-1,bc,.8); bit('horn',.88,a0+1,bc,.8); } }
    if(['cup','jar','vase','bottle'].includes(t)&&r()<skill*.7){ const k=L.pick(['handle','prunt','wrap','wrap','tentacle'],r); if(k==='prunt')for(let i=0;i<5;i++)bit('prunt',.42,a0+i*1.257,bc,.9); else if(k==='wrap')bit('wrap',.72,a0,bc,1); else { bit(k,k==='handle'?.6:.4,a0,bc,1); if(t!=='cup')bit(k,k==='handle'?.6:.4,a0+3.14,bc,1); } }
    P.t=t; P.q=judge(P); delete P.q.say; P.n=christen(P,r); return P; }
  // How near a piece comes to a sketch, 0 to 1.
  function match(P,sk){ const s=shape(P); return C(1.09-near_(s,sk.key)*2.9-Math.abs(Math.log(s.ar/sk.ar))*.42,0,1); }
  // ---- people who want something in particular
  const WANTS=[ ['cup','something to drink from that will not be mistaken for anyone else’s'],['bowl','something to put on the table so that it is not a bare table'],['bottle','a bottle for a thing that has outlived its bottle'],['vase','something to stand flowers in. The flowers are already dead'],['jar','an ember jar. The old one went out, and took its time'],['jar','an ember jar for a wedding neither side wants'],['lamp','a lamp for the back stairs, where the cat was'],['float','a float. It is not for fishing'],['bell','a bell that does not sound like that bell'],['vessel','a water vessel, long in the neck, no questions'],['creature','a creature for the mantel. It should look as if it chose to be there'],['eye','an eye. Do not ask which one'] ];
  const PLACES=['The Cinder and Keg','The Gilded Finch','The Wayhouse','The Southgate Rest','The Drovers\' Rest','The Moon Archive','The Cold Assay','The Lamplighters\' Hall','The Eastwall Scriptorium'];
  function commissions(){ const g=st(); g.comm=g.comm||{d:0,list:[]}; const keepers=g.comm.list.filter(c=>c.taken&&!c.done&&c.due>=S.day); if(g.comm.d!==S.day){ if(g.comm.d&&(S.day-g.comm.d)<2&&g.comm.list.length&&!g.comm.list.every(c=>c.done||c.due<S.day))return g.comm.list; const r=L.rng(L.hash(S.seed,'commission',S.day)), list=keepers.slice(), k=known(); while(list.length<3){ const ease=['cup','bowl','bottle','float','jar'], w=L.pick(k<4?WANTS.filter(q=>ease.includes(q[0])):WANTS,r), hall=r()<.42, folk=W.folk?W.folk():[], who=hall?L.pick(PLACES,r):folk.length?L.pick(folk,r).name:'a man in a hat'; if(list.some(c=>c.t===w[0]&&list.length<8&&r()<.8))continue; const cs=r()<.8?[L.pick(k<6?['cobalt','bottle','amber','smoke']:Object.keys(RODS).slice(1,9),r)]:[]; const least=Math.round(C(40+k*.35+r()*14,38,82)); list.push({id:S.day*10+list.length,who,hall,t:w[0],text:w[1],sk:round(outline(w[0],r,.2)),c:cs,least,pay:Math.round((TYPES[w[0]].base*1.25+7+least*.34)*(1+L.rank()*.36)*(1+k*.012)*(hall?1.2:1)),due:S.day+3+Math.floor(r()*3)}); } g.comm={d:S.day,list}; } return g.comm.list; }
  const round=o=>({key:o.key.map(v=>+v.toFixed(2)),ar:+o.ar.toFixed(2)});
  // How a piece answers a commission. Kind first, then outline, colour and finish.
  function answer(c,P){ const m=match(P,c.sk), kind=P.t===c.t, has=c.c.every(k=>P.bc===k||P.col.some(l=>l.c===k)||P.bits.some(b=>b.c===k)); const score=Math.round(C((kind?.12:-.25)*100+m*46+P.q.all*.42+(has?0:-14),0,100)); return {m,kind,has,score,ok:score>=c.least&&!P.crack}; }
  function deliver(cid,pid){ const c=commissions().find(q=>q.id===cid), p=get(pid); if(!c||!p||c.done)return null; const a=answer(c,p); if(!a.ok)return {...a,paid:0}; const over=C((a.score-c.least)/40,0,1), paid=Math.round(c.pay*(1+over*.6)); c.done=true; c.taken=true; L.earn(paid,'glass'); fame(1+over*2.4); if(!c.hall)L.like(c.who,8+over*12,'glass'); drop(pid); if(c.hall){ const g=st(); g.placed=(g.placed||[]).filter(q=>q.hall!==c.who); g.placed.push({hall:c.who,P:bare(p),d:S.day}); if(g.placed.length>9)g.placed.shift(); L.note(c.who+' has put your '+TYPES[p.t].name+' out where people can see it.'); } S.counts.commissions=(S.counts.commissions||0)+1; return {...a,paid}; }
  const bare=P=>{ const q=JSON.parse(JSON.stringify(P)); delete q.at; delete q.id; return q; };
  // ---- the Long Table: every eighth day, five other makers and whatever you brought
  const EVERY=8, MAKERS=['Ysolde Marrow','the Brothers Tench','Dame Corrigan Flute','Little Osric','Anonymous, again','Hob Vell of the Slip','Mother Quince','a man who will not come in'];
  const nextShow=()=>S.day%EVERY===0?S.day+EVERY:Math.ceil(S.day/EVERY)*EVERY;
  function rivals(day){ const r=L.rng(L.hash(S.seed,'table',day)), g=st(), names=MAKERS.slice(), up=C(.42+day*.008+known()*.003,.4,.9); return Array.from({length:5},(_,i)=>{ const who=names.splice(Math.floor(r()*names.length),1)[0], P=imagine(L.hash(S.seed,day,i),C(up+(r()-.45)*.4,.2,.97)); return {who,P}; }); }
  function table(day){ const g=st(), rows=rivals(day), mine=g.show.entry&&get(g.show.entry); if(mine)rows.push({who:'you',P:mine,me:true}); rows.sort((a,b)=>b.P.q.all-a.P.q.all||(a.me?1:-1)); const place=rows.findIndex(q=>q.me)+1, k=1+L.rank()*.5, prize=place?[0,90,45,20,0,0,0][place]*k:0; if(mine){ mine.at='rack'; if(place<=3)mine.rib=4-place; fame([0,8,4,2,.5,.5,0][place]||0); if(place===1)g.show.wins++; if(prize)L.earn(prize,'glass'); } g.show.entry=null; g.show.last={d:day,place,prize:Math.round(prize),rows:rows.map(q=>({who:q.who,all:q.P.q.all,n:q.P.n,me:!!q.me,seed:q.me?null:undefined}))};
    L.note('The Long Table: '+rows[0].who+(rows[0].me?' take':' takes')+' the ribbon for “'+rows[0].P.n+'”.'+(place>1?' Yours came '+['','first','second','third','fourth','fifth','sixth'][place]+'.':place?' That is '+L.money(prize)+'.':'')); return rows; }
  function enter(id){ const p=get(id), g=st(); if(!p)return false; if(g.show.entry){ const o=get(g.show.entry); if(o)o.at='rack'; } p.at='table'; g.show.entry=id; return true; }
  // ---- every morning and every bell
  L.mornings.push(()=>{ const g=st(); if(!g)return; if(S.day%EVERY===0)table(S.day); else if(S.day%EVERY===EVERY-1&&g.made)L.note('The Long Table is judged at the Glasshouse tomorrow.'); if(S.day===3&&!g.made)L.note('The Glasshouse is looking for hands. Two streets from the Cold Assay, under the chimney that glows.'); for(const c of g.comm?.list||[])if(c.taken&&!c.done&&c.due<S.day){ c.done=true; c.late=true; fame(-1.5); if(!c.hall)L.like(c.who,-6,'late'); L.note(c.who+' has stopped waiting for '+art(TYPES[c.t].name)+'.'); } });
  L.bells.push(()=>{ const g=st(); if(!g)return; let n=0; for(const p of g.pieces){ if(p.at==='lehr'){ p.at='rack'; n++; } else if(p.raw&&!p.crack){ if(L.unit(S.seed,'raw',p.id,S.tick)<.34){ p.crack=1; L.note('A sound like one footstep on ice. “'+p.n+'” has cracked from lip to foot. It never saw the lehr.'); } else if(++p.raw>5)delete p.raw; } } if(n)L.note(n>1?n+' pieces are out of the lehr at the Glasshouse.':'Something of yours is out of the lehr at the Glasshouse.'); });
  // What dying costs: whatever was in the crate and landed badly.
  L.deaths.push(()=>{ const g=st(); if(!g)return; const c=crate(); if(c.length){ const p=c[Math.floor(L.unit(S.seed,'fall',S.deaths)*c.length)]; if(!p.crack){ p.crack=1; L.note('You fell on “'+p.n+'”. It was the quieter of the two.'); } } });
  const n_=k=>S.glass&&S.glass[k]||0;
  L.marks.LIST.push(['blow1','Breath, kept','Finish a piece at the Glasshouse',()=>n_('made')>=1,15],['blowgood','It rings','Make a piece the gaffer calls fine',()=>n_('best')>=76,120],['blowwonder','Nothing to say about it','Make a wonder',()=>n_('best')>=88,900],['blowall','One of each, and one mistake','Make every kind of thing there is',()=>Object.keys(TYPES).every(t=>S.glass?.types?.[t]),700],['blowfloor','The other pile','Lose ten to the floor',()=>n_('floor')>=10,40],['ribbon','The Long Table','Take the ribbon',()=>!!S.glass?.show?.wins,350]);
  return {N,RODS,BITS,TYPES,MARKS,GRADES,EVERY,CRATE,SAMPLES,start,dipIn,step,snip,punty,neck,tint,rake,add,finish,shape,classify,judge,grade,art,christen,value,quote,known,fame,where,crate,get,keep,drop,carry,COST,potLeft,pour,buyRod,rodPrice,FUME,sell,sign,outline,imagine,match,commissions,answer,deliver,nextShow,rivals,table,enter,flow,long,wide,warmth,wander,thin,bare,at};
})();
