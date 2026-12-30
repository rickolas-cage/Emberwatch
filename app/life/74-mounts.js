// ---- the big ones ---------------------------------------------------------------------------
// The beetles on the table at the Drovers' Rest are the ones that stopped growing.
// This is the arithmetic of the others: what kinds there are, how one moves when
// there is a person on it, who races them, and what it is worth. It knows nothing
// of the city but what it is handed, so a race can be run here with no game at all.
L.mounts=(()=>{
  const clamp=L.clamp, TAU=Math.PI*2, turnTo=(a,b)=>{ const d=(b-a)%TAU; return d>Math.PI?d-TAU:d<-Math.PI?d+TAU:d; };
  // top and dash: metres a second on a road. hand: how it corners. jump, lift: off the
  // ground, and staying off it. wind: seconds of dash. load: stone it takes off you.
  // mass: who moves when two of them meet. rough: what it keeps of its pace off the road.
  const BREEDS={
    midden:{name:'Midden Drayback',price:240, top:20,  dash:25,  acc:9.5, hand:1.02,grip:6.2,jump:6.6,lift:.7, wind:4.6,load:24,mass:1.35,rough:.9, temper:.9, keep:4, text:'Bred to pull night-soil, and at peace with it. Carries anything. Cannot be hurried, but can be asked.'},
    stag:  {name:'Harrow Stag',    price:620, top:22,  dash:27.6,acc:10.5,hand:1.12,grip:6.6,jump:7.2,lift:.85,wind:4.4,load:14,mass:1.1, rough:.82,temper:.7, keep:6, text:'What most people mean when they say they were nearly killed by a beetle.'},
    wick:  {name:'Wick Beetle',    price:880, top:21.4,dash:27,  acc:10.6,hand:1.18,grip:6.8,jump:7.9,lift:1.35,wind:5, load:9, mass:.9, rough:.8, temper:.75,keep:7, text:'Lit from the back. Glides like a dropped tray that has changed its mind. The lamplighters are suing it.'},
    ram:   {name:'Gate Ram',       price:1350,top:22.2,dash:29,  acc:9.8, hand:.98,grip:6.4,jump:6.4,lift:.62,wind:4.2,load:19,mass:1.9, rough:.88,temper:.6, keep:9, text:'Three horns and one idea. Cutthroats who have met one describe it very quickly.'},
    salt:  {name:'Salt Runner',    price:2600,top:25.4,dash:31,  acc:11.8,hand:1.04,grip:6,  jump:6.9,lift:.8, wind:3.8,load:6, mass:.92,rough:.7, temper:.35,keep:13,text:'Runs faster than it can see, and stops now and then to find out where it is.'},
    jewel: {name:'Saint’s Jewel',  price:5200,top:24.2,dash:30,  acc:12,  hand:1.26,grip:7.4,jump:8.6,lift:1.55,wind:5.2,load:7, mass:.88,rough:.78,temper:.5, keep:18,text:'They are found in tombs, sitting on whoever it is, looking pleased. Kings have been walked home by people riding one.'}
  };
  const scale=()=>1+L.rank()*.35, price=k=>Math.round(BREEDS[k].price*scale()/5)*5;
  // Things that make no difference to how it goes, and all the difference otherwise.
  const SHELLS={ own:{name:'As it hatched',price:0},soot:{name:'Lamp soot',price:60},ox:{name:'Ox blood',price:90},tide:{name:'Tide blue',price:120},moss:{name:'Chapel moss',price:120},bone:{name:'Bone white',price:180},plum:{name:'Funeral plum',price:180},gilt:{name:'Gilt',price:900},glass:{name:'Black glass',price:0,won:true} };
  const MARKS={ plain:{name:'Plain',price:0},bars:{name:'Bars',price:40},spots:{name:'Eleven spots',price:40},eyes:{name:'Two eyes',price:75},hazard:{name:'Cart stripes',price:55} };
  const LANTERNS={ none:{name:'No lanterns',price:0},amber:{name:'Amber lanterns',price:45,hex:0xffb24a},green:{name:'Green lanterns',price:70,hex:0x8ef08a},violet:{name:'Violet lanterns',price:95,hex:0xb990ff},white:{name:'White lanterns',price:140,hex:0xe6f0ff} };
  const BELLS={ none:{name:'No bells',price:0,text:'It arrives when it arrives.'},brass:{name:'Saddle bells',price:55,text:'People hear you coming, and constables think better of you for it. Thieves do not care for them.'} };
  const KIT={shell:SHELLS,mark:MARKS,lamp:LANTERNS,bell:BELLS};
  const kitCost=(k,id)=>Math.round(KIT[k][id].price*scale()/5)*5;
  // ---- yours
  L.FRESH.mounts={list:[],cur:null,hire:null,nid:1,stolen:null,grow:[],day:0,runs:0,stakes:0,posts:0,best:{},medal:{},season:{n:1,pts:{},me:0,ran:0},champ:0,won:0,ran:0,km:0,told:{}};
  let known=null; function M(){ if(known&&S.mounts===known&&known.day===S.day)return known; const d=L.FRESH.mounts; if(!S.mounts||typeof S.mounts!=='object')S.mounts=JSON.parse(JSON.stringify(d)); const m=S.mounts; for(const k in d)if(m[k]===undefined||m[k]===null&&d[k]!==null)m[k]=JSON.parse(JSON.stringify(d[k])); if(m.day!==S.day){ m.day=S.day; m.runs=0; m.stakes=0; m.posts=0; } return known=m; }
  const find=id=>{ const m=M(); return id==='hire'?m.hire:m.list.find(b=>b.id===id)||null; };
  const cur=()=>{ const m=M(); return find(m.cur); };
  const stalls=()=>3+(L.rank()>=4?2:0);
  const fresh=(breed,name)=>({id:'m'+(M().nid++),breed,name,shell:'own',mark:'plain',lamp:'none',bell:'none',fond:8,mood:70,fed:S.day,km:0,won:0,ran:0,at:null,since:S.day});
  const newName=k=>L.beetles.name(L.rng(L.hash(S.seed,'big',k,M().nid,S.day)));
  // Tonight's stock. A few of each, and not every kind every day.
  function stock(){ const r=L.rng(L.hash(S.seed,'stable',S.day)), ks=Object.keys(BREEDS); return ks.filter((k,i)=>i<2||r()<[1,1,.75,.6,.5,.4][i]||L.rank()>=5).map(k=>({breed:k,name:newName(k),price:price(k)})); }
  function buy(k,name){ const m=M(); if(m.list.length>=stalls())return 'full'; if(!stock().some(q=>q.breed===k))return 'gone'; if(!L.pay(price(k),'beetles'))return 'poor'; const b=fresh(k,name||newName(k)); b.paid=price(k); m.list.push(b); m.cur=b.id; L.note('You own '+b.name+', a '+BREEDS[k].name+'. It has looked at you, which they do not always.'); return b; }
  // The stable never gives more than nine tenths of what it had off you, however you have come up since.
  const worthOf=b=>Math.round(Math.min(BREEDS[b.breed].price*scale()*(.5+Math.min(.3,b.won*.02)),(b.paid||1e9)*.9));
  function sell(id){ const m=M(), b=find(id); if(!b||id==='hire'||m.stolen?.id===id)return 0; const v=worthOf(b); m.list=m.list.filter(q=>q!==b); if(m.cur===id)m.cur=m.list[0]?.id||null; L.earn(v,'beetles'); L.note(b.name+' has gone back to the stable. It did not look round, or it did, and you were not looking.'); return v; }
  // The old one anybody can have for a night. The first time costs nothing.
  const hireCost=()=>M().told.hired?Math.round(14*(1+L.rank()*.4)):0;
  function hire(){ const m=M(); if(m.hire)return 'have'; if(!L.pay(hireCost(),'beetles')&&hireCost())return 'poor'; m.told.hired=1; m.hire={id:'hire',breed:'midden',name:'Old Thursday',shell:'own',mark:'plain',lamp:'amber',bell:'brass',fond:30,mood:70,fed:S.day,km:0,won:0,ran:0,at:null,since:S.day}; m.cur='hire'; return 'ok'; }
  // One off the racing table, if it has won enough to be spoiled. Three nights on the big feed.
  const canGrow=b=>(b.won||0)>=3, growCost=()=>Math.round(160*scale()/5)*5, growsTo=b=>{ const top=Math.max(b.speed,b.wind,b.temper); return b.won>=14&&top>=11?'jewel':b.won>=9&&b.speed>=9?'salt':b.wind===top?'wick':b.temper===top?'ram':'stag'; };
  function grow(i){ const b=S.beetles[i]; if(!b||!canGrow(b)||M().list.length+M().grow.length>=stalls())return 'no'; if(!L.pay(growCost(),'beetles'))return 'poor'; S.beetles.splice(i,1); M().grow.push({name:b.name,breed:growsTo(b),won:b.won,paid:growCost()*3,ready:S.day+3}); L.note(b.name+' has gone round the back of the Drovers’ Rest, in a bucket. They say to come in three days with a bigger bucket.'); return 'ok'; }
  // ---- what one of them is worth on the night
  const WORDS=[[85,'would go through a wall for you'],[60,'comes when it is called, and is glad about it'],[35,'knows your step'],[14,'has stopped trying to eat your sleeve'],[-1,'is thinking about it']];
  const fondness=b=>WORDS.find(w=>b.fond>=w[0])[1], humour=b=>b.mood>75?'in excellent spirits':b.mood>50?'content':b.mood>28?'short with people':'sulking, and it shows in the legs';
  // The same animal, as numbers the legs can use. Old Thursday has done all of this before.
  function stats(b,opt={}){ const q=BREEDS[b.breed], own=b.id==='hire'?1.05:.975+L.unit(b.id,b.name,'pace')*.05, heart=(b.mood<28?.93:b.mood<50?.975:1)*(1+Math.min(.03,(b.fond||0)*.0003)), k=own*heart*(opt.k||1); return {breed:b.breed,top:q.top*k,dash:q.dash*k,acc:q.acc*k,hand:q.hand*(1+(b.fond||0)*.0005),grip:q.grip,jump:q.jump,lift:q.lift,wind:q.wind*(1+(b.fond||0)*.002),mass:q.mass,rough:q.rough}; }
  // How often, by the second, it does something of its own. Patience, feeding and time all help.
  const whim=b=>(1-BREEDS[b.breed].temper)*(b.mood<28?.07:b.mood<50?.032:.011)*(1-(b.fond||0)/150);
  const FEED={rye:[10,2],honey:[22,5],cheese:[18,4],onions:[14,3],cider:[20,4],bread:[9,2],emberleaf:[26,6],amber:[30,9]};
  function feed(b,id){ const q=FEED[id]; if(!q||b.fed===S.day&&b.ate>=2||!L.take(id))return false; if(b.fed!==S.day)b.ate=0; b.fed=S.day; b.ate=(b.ate||0)+1; b.mood=clamp(b.mood+q[0],0,100); b.fond=clamp(b.fond+q[1]*(1-b.fond/130),0,100); return true; }
  const keep=b=>Math.round(BREEDS[b.breed].keep*(1+L.rank()*.25));
  function ridden(b,metres){ const was=b.km; b.km=Math.round((b.km+metres/1000)*1000)/1000; M().km+=metres/1000; b.fond=clamp(b.fond+metres/1000*.9*(1-b.fond/115),0,100); return Math.floor(was/10)!==Math.floor(b.km/10); }
  // ---- mornings, and the bell after the Still
  L.mornings.push(()=>{ const m=M(); if(m.hire){ m.hire=null; if(m.cur==='hire')m.cur=m.list[0]?.id||null; L.note('Old Thursday took itself home before the bell. It always does.'); }
    for(const g of m.grow.slice())if(g.ready<=S.day&&m.list.length<stalls()){ m.grow.splice(m.grow.indexOf(g),1); const b=fresh(g.breed,g.name); b.won=g.won; b.paid=g.paid||0; b.fond=40; b.mark='eyes'; m.list.push(b); m.cur=m.cur||b.id; L.note(g.name+' is ready, behind the Drovers’ Rest. It is the size of a horse, and still answers to '+g.name+'.'); }
    let bill=0; for(const b of m.list){ if(m.stolen?.id===b.id){ b.mood=clamp(b.mood-9,0,100); continue; } if(!b.at){ if(L.pay(keep(b),'beetles'))bill+=keep(b); else { b.mood=clamp(b.mood-16,0,100); L.note('You could not pay for '+b.name+'’s stall. They have given it a smaller one.'); } } b.mood=clamp(b.mood+(S.day-b.fed>1?-13:-3)+(b.at?-4:3),0,100); if(S.day-b.fed>3)b.fond=clamp(b.fond-2,0,100); }
    if(bill)L.note('Stabling: '+L.money(bill)+'.');
    if(S.day===4&&!m.told.hired&&!m.list.length)L.note('Somebody has been riding a beetle the size of a horse up and down the Long Southing. They hire them out behind the Drovers’ Rest.');
    seasonMorning(); });
  L.deaths.push(()=>{ const m=M(); if(m.hire)m.hire.at=null; });
  // Left out in the Still, somewhere with few constables, it may not be there afterwards.
  const risk=b=>{ if(!b?.at)return 0; const w=b.ward, q=L.WARDS[w]||{watch:.5}; return clamp((.52-.34*q.watch)*(b.bell==='brass'?.6:1)*(b.fond>=70?.35:1)*(b.breed==='ram'?.6:1)*(L.say_.of(w)>=60?.3:1),.02,.5); };
  L.bells.push(id=>{ const m=M(); if(id!=='ember'||m.stolen||up)return; const b=cur(); if(!b||!b.at||b.home)return; if(L.chance('lifted',S.day,b.id)<risk(b)){ if(b.id==='hire'){ m.hire=null; m.cur=m.list[0]?.id||null; S.bounty+=12; L.note('Old Thursday was led off while you were elsewhere. The stable has put it on your slate with the Northwatch.'); return; } m.stolen={id:b.id,day:S.day,ward:b.ward||'Underwall',x:b.at[0],z:b.at[1],ransom:Math.round(BREEDS[b.breed].price*.22*scale())}; b.at=null; L.note(b.name+' is not where you left it. Somebody has it, and is not being quiet about it.'); } });
  function recovered(b,how){ const m=M(); m.stolen=null; b.fond=clamp(b.fond+(how==='paid'?0:14),0,100); b.mood=clamp(b.mood-6,0,100); S.counts.fetched=(S.counts.fetched||0)+(how==='paid'?0:1); }
  function ransom(){ const m=M(), q=m.stolen; if(!q)return false; if(!L.pay(q.ransom,'robbed'))return false; const b=find(q.id); recovered(b,'paid'); L.note('A boy walked '+b.name+' back. He was very polite, and counted it twice.'); return true; }
  // What it carries is off your back for as long as it is in reach.
  const cap=L.capacity; let by=0, up=false; L.capacity=()=>cap()+by; const near=(n,riding=false)=>{ by=n; up=riding; };

  // ---- how it goes ------------------------------------------------------------------------
  // b: where it is and what it is doing. i: what is being asked of it (go 1/0/-1, want: a
  // heading, dash, jump: this instant, hold: shells open). env: the ground: floor, solve
  // (pushed out of what?), road, wade.
  const beast=(st,x,z,yaw=0,y=0)=>({st,x,y,z,yaw,vx:0,vz:0,vy:0,om:0,wind:1,blown:false,air:0,open:0,flaps:0,stun:0,go:0,dash:false,slope:0,way:0,ev:null});
  const swing=(st,v)=>st.hand*(2.8-1.3*Math.min(1,Math.abs(v)/27));
  const pace=b=>Math.hypot(b.vx,b.vz), ahead=b=>-b.vx*Math.sin(b.yaw)-b.vz*Math.cos(b.yaw);
  function step(b,i,dt,env){
    const q=b.st; b.ev=null; b.stun=Math.max(0,b.stun-dt); const ctl=b.stun>0?.3:1, grounded=b.air<=0;
    let hx=-Math.sin(b.yaw),hz=-Math.cos(b.yaw), f=b.vx*hx+b.vz*hz, s=b.vx*-hz+b.vz*hx; const brake=i.go<0&&f>.6;
    // turning: it leans into it, and comes out of it a little after you meant to
    const rate=swing(q,f)*(brake?1.3:1)*(grounded?1:.62)*ctl, ask=i.want===null||i.want===undefined?0:clamp(turnTo(b.yaw,i.want)*7,-rate,rate); b.om+=(ask-b.om)*Math.min(1,dt*(grounded?10:5)); b.yaw+=b.om*dt;
    hx=-Math.sin(b.yaw); hz=-Math.cos(b.yaw); f=b.vx*hx+b.vz*hz; s=b.vx*-hz+b.vz*hx;
    // wind: what a dash is made of
    if(b.wind<=0)b.blown=true; if(b.wind>.3)b.blown=false; b.dash=!!(i.dash&&i.go>0&&!b.blown&&b.wind>0&&ctl===1&&f>3);
    if(b.dash)b.wind=Math.max(0,b.wind-dt/q.wind); else if(grounded)b.wind=Math.min(1,b.wind+dt/(f<q.top*.6?7.5:11));
    const wet=env.wade?env.wade(b.x,b.z):0, on=env.road(b.x,b.z); b.way+=((on?1:0)-b.way)*Math.min(1,dt*6); const ground=(q.rough+(1-q.rough)*b.way)*(wet>.45?.5:wet>.12?.78:1), aim=i.go>0?(b.dash?q.dash:q.top)*ground*(i.go):i.go<0?-3.4:0;
    if(grounded){ if(aim>f&&i.go>0)f+=Math.min(aim-f,q.acc*(b.dash?1.75:1)*(1.2-.8*Math.max(0,f)/aim)*ctl*dt); else if(i.go>0)f-=Math.min(f-aim,5.5*dt); else if(i.go<0)f-=Math.min(f-aim,(f>0?23:7)*dt); else f-=Math.sign(f)*Math.min(Math.abs(f),(5+Math.abs(f)*.22)*dt);
      const was=Math.abs(s); s*=Math.exp(-q.grip*(brake?.55:1)*dt); if(f>4&&!brake)f+=(was-Math.abs(s))*.3; }
    else if(b.open>.5&&i.go>0&&f<q.top*1.05)f+=6*dt;
    b.vx=hx*f-hz*s; b.vz=hz*f+hx*s;
    // up and down
    b.spread=!!(i.hold&&!grounded&&b.stun<=0); b.open+=((b.spread?1:0)-b.open)*Math.min(1,dt*(b.spread?11:7));
    if(i.jump&&b.stun<=0){ if(grounded){ b.vy=q.jump; b.air=.001; b.flaps=0; b.ev={jump:1}; } else if(b.wind>.22&&b.air>.16){ b.wind-=.22; b.vy=Math.max(0,b.vy)*.35+(3.9*Math.pow(q.lift,.7)+.5)*Math.pow(.74,b.flaps++); b.ev={flap:1}; } }
    const sp=pace(b), n=Math.max(1,Math.min(7,Math.ceil(sp*dt/.42))), h=dt/n;
    for(let k=0;k<n;k++){ const ox=b.x,oz=b.z; b.x+=b.vx*h; b.z+=b.vz*h; const hit=env.solve(b.x,b.z,b.y);
      if(hit&&hit.stuck){ b.x=ox; b.z=oz; b.ev={...b.ev,bang:pace(b)}; b.vx*=-.25; b.vz*=-.25; break; }
      if(hit){ b.x=hit.x; b.z=hit.z; const vn=b.vx*hit.nx+b.vz*hit.nz; if(vn<0){ const bang=-vn; b.vx-=hit.nx*vn*1.22; b.vz-=hit.nz*vn*1.22; const drag=1-Math.min(.5,bang*.03); b.vx*=drag; b.vz*=drag; if(bang>6.5){ b.stun=Math.max(b.stun,.14+bang*.022); b.wind=Math.max(0,b.wind-.06); } if(!b.ev||(b.ev.bang||0)<bang)b.ev={...b.ev,bang,nx:hit.nx,nz:hit.nz}; } } }
    const fl=env.floor(b.x,b.z,b.y);
    if(b.air>0){ b.air+=dt; const g=b.spread||b.open>.4?b.vy>0?9/Math.sqrt(q.lift):6.4/q.lift:19; b.vy-=g*dt; if(b.open>.4)b.vy=Math.max(b.vy,-3.3/Math.sqrt(q.lift)); b.y+=b.vy*dt; if(b.y<=fl){ const down=-b.vy; b.y=fl; b.vy=0; b.ev={...b.ev,land:down,hung:b.air}; b.air=0; } }
    else { const rise=fl-b.y; const climb=clamp(rise/Math.max(dt,.001),-30,14); if(rise<-.55-sp*dt*.7){ b.air=.001; b.flaps=0; b.vy=clamp(b.slope,0,7); } else { b.slope+=(climb-b.slope)*Math.min(1,dt*9); if(b.slope>2.4&&rise<sp*dt*.02&&sp>13){ b.air=.001; b.flaps=0; b.vy=Math.min(6.5,b.slope*.8); } else b.y=fl; } }
    b.go=i.go; return b;
  }
  // Two of them wanting the same piece of road.
  // They are longer than they are wide, and give way sideways.
  function meet(a,b,long=2.75,wide=1.6){ const dx=b.x-a.x,dz=b.z-a.z; if(dx*dx+dz*dz>=long*long||Math.abs(a.y-b.y)>1.6)return 0; const hx=-Math.sin(a.yaw),hz=-Math.cos(a.yaw), fw=dx*hx+dz*hz, sd=dx*-hz+dz*hx, q=Math.hypot(fw/long,sd/wide); if(q>=1)return 0; let nf=fw/(long*long),ns=(sd||.01)/(wide*wide); const nl=Math.hypot(nf,ns); nf/=nl; ns/=nl; const nx=hx*nf-hz*ns,nz=hz*nf+hx*ns, m=a.st.mass+b.st.mass,ka=b.st.mass/m,kb=a.st.mass/m,o=(1-q)*1.1; a.x-=nx*o*ka; a.z-=nz*o*ka; b.x+=nx*o*kb; b.z+=nz*o*kb; const v=(a.vx-b.vx)*nx+(a.vz-b.vz)*nz; if(v>0){ const j=v*1.3; a.vx-=nx*j*ka; a.vz-=nz*j*ka; b.vx+=nx*j*kb; b.vz+=nz*j*kb; if(v*ka>4.2)a.stun=Math.max(a.stun,.16); if(v*kb>4.2)b.stun=Math.max(b.stun,.16); return v; } return .01; }

  // ---- a road, as something to be ridden -----------------------------------------------------
  // From corners to a line: drawn tight as a string through the street, never closer to a
  // wall than a beetle is wide, and told at every point how fast it can be taken.
  const GAP=2.4;
  function lay(pts,loop,clear,road){
    let P=[], src=loop?[...pts,pts[0]]:pts; for(let i=1;i<src.length;i++){ const [ax,az]=src[i-1],[bx,bz]=src[i],d=Math.hypot(bx-ax,bz-az),n=Math.max(1,Math.round(d/GAP)); for(let k=0;k<n;k++)P.push([ax+(bx-ax)*k/n,az+(bz-az)*k/n]); } if(!loop)P.push(src[src.length-1].slice());
    for(const [gap,far] of [[2.2,2.2],[1.45,5]])for(const p of P)if(!clear(p[0],p[1],gap))for(let r=.4,ok=0;r<far&&!ok;r+=.4)for(let k=0;k<16&&!ok;k++){ const x=p[0]+Math.cos(k/16*TAU)*r,z=p[1]+Math.sin(k/16*TAU)*r; if(clear(x,z,gap)){ p[0]=x; p[1]=z; ok=1; } }
    const n=P.length, paved=P.map(p=>road(p[0],p[1])), at=i=>loop?(i%n+n)%n:clamp(i,0,n-1);
    for(let it=0;it<150;it++)for(let i=loop?0:1;i<(loop?n:n-1);i++){ const a=P[at(i-1)],b=P[at(i+1)],a2=P[at(i-2)],b2=P[at(i+2)],p=P[i]; const mx=((a[0]+b[0])*.66-(a2[0]+b2[0])*.16),mz=((a[1]+b[1])*.66-(a2[1]+b2[1])*.16), x=p[0]+(mx-p[0])*.6,z=p[1]+(mz-p[1])*.6; if(clear(x,z,1.45)&&(!paved[i]||road(x,z))&&(clear(x,z,2.2)||!clear(p[0],p[1],2.2)))P[i]=[x,z]; }
    // Evened out again, since pulling it tight bunched it up.
    const Q=[],D=[0]; const E=loop?[...P,P[0]]:P; for(let i=1;i<E.length;i++)D.push(D[i-1]+Math.hypot(E[i][0]-E[i-1][0],E[i][1]-E[i-1][1])); const len=D[D.length-1], m=Math.max(4,Math.round(len/GAP)); for(let k=0,j=0;k<(loop?m:m+1);k++){ const s=len*k/m; while(j<D.length-2&&D[j+1]<s)j++; const f=(s-D[j])/Math.max(1e-6,D[j+1]-D[j]); Q.push([E[j][0]+(E[j+1][0]-E[j][0])*f,E[j][1]+(E[j+1][1]-E[j][1])*f]); }
    const line=measure(Q,loop,len); line.tight=Q.map(p=>!clear(p[0],p[1],2)); return line;
  }
  function measure(Q,loop,len){ const n=Q.length, gap=loop?len/n:len/(n-1), at=i=>loop?(i%n+n)%n:clamp(i,0,n-1), bend=[]; for(let i=0;i<n;i++){ const a=Q[at(i-2)],b=Q[i],c=Q[at(i+2)]; const h1=Math.atan2(b[0]-a[0],b[1]-a[1]),h2=Math.atan2(c[0]-b[0],c[1]-b[1]); const w=(Math.hypot(b[0]-a[0],b[1]-a[1])+Math.hypot(c[0]-b[0],c[1]-b[1]))/2; bend.push(w<.5?0:turnTo(h1,h2)/w); }
    const soft=bend.map((v,i)=>(bend[at(i-1)]+v*2+bend[at(i+1)])/4); return {pts:Q,loop:!!loop,len,gap,n,bend:soft,at}; }
  // How fast a bend can be held, for this animal.
  const holds=(st,k)=>{ k=Math.abs(k); if(k<.004)return 99; const h=st.hand; return Math.max(5.5,h*2.8/(k+h*1.3/27)*.97); };
  function speeds(line,st,skill){ const top=99, v=line.bend.map((k,i)=>Math.min(holds(st,k)*skill,line.tight?.[i]?19*skill:99)), n=line.n, brake=15.5*(.7+.3*skill); for(let pass=0;pass<(line.loop?2:1);pass++)for(let i=n-1;i>=0;i--){ const j=line.at(i+1); if(j===i)continue; v[i]=Math.min(v[i],Math.sqrt(v[j]*v[j]+2*brake*line.gap)); } return v.map(q=>Math.min(q,top)); }
  // Where on it something is. Looks near where it was, so a line may cross itself.
  function locate(line,x,z,i,back=5,on=16){ let best=i,bd=1e9; for(let k=-back;k<=on;k++){ const j=line.at(i+k),p=line.pts[j],d=(p[0]-x)**2+(p[1]-z)**2; if(d<bd){ bd=d; best=j; } } return best; }
  // Somebody riding a line. w: how they do it.
  function pilot(b,line,o,w,t,others){
    const v=pace(b), i=o.i=locate(line,b.x,b.z,o.i||0); if(!o.v||o.vfor!==line){ o.v=speeds(line,b.st,w.skill); o.vfor=line; }
    const look=Math.round((3.4+v*.34)/line.gap), p=line.pts[line.at(i+Math.max(1,look))], q=line.pts[line.at(i+Math.max(2,look+2))]; let dx=q[0]-p[0],dz=q[1]-p[1],d=Math.hypot(dx,dz)||1; let lane=o.lane||0;
    // Past somebody slower, on whichever side has room.
    if(others)for(const c of others){ if(c===b)continue; const ax=c.x-b.x,az=c.z-b.z,fw=-ax*Math.sin(b.yaw)-az*Math.cos(b.yaw),sd=ax*Math.cos(b.yaw)-az*Math.sin(b.yaw); if(fw>0&&fw<9&&Math.abs(sd)<2.1&&pace(c)<v+1.5)lane+=sd>0?2.4-sd:-2.4-sd; if(w.shove&&Math.abs(fw)<1.6&&Math.abs(sd)<4&&Math.abs(sd)>1.4&&Math.sin(t*.9+w.shove*9)>1-w.shove)lane-=Math.sign(sd)*1.7; }
    if(line.tight)for(let k=0;k<6;k++)if(line.tight[line.at(i+k)]){ lane*=.15; break; }
    lane=clamp(lane,-2.8,2.8); let tx=p[0]-dz/d*-lane,tz=p[1]+dx/d*-lane; if(lane&&o.clear&&!o.clear(tx,tz)){ tx=p[0]; tz=p[1]; }
    let most=o.v[line.at(i+1)]*(o.slip||1); const want=Math.atan2(-(tx-b.x),-(tz-b.z)), off=Math.abs(turnTo(b.yaw,want)); if(off>.9)most=Math.min(most,9); if(off>1.7)most=Math.min(most,5);
    // Nose against something: back off it, and try again.
    if(v<1.4){ if(!o.slow)o.slow=t; else if(t-o.slow>.75){ o.slow=0; o.back=t+.6; } } else if(t>(o.back||0))o.slow=0; if(t<(o.back||0))return {go:-1,want:b.yaw+clamp(turnTo(b.yaw,want),-.7,.7),dash:false,jump:false,hold:false};
    let far=1e9; for(let k=1;k<14;k++)far=Math.min(far,o.v[line.at(i+k)]); const dash=far>b.st.dash*.93&&off<.2&&(b.wind>(o.dashing?.04:w.save??.45)); o.dashing=dash;
    return {go:v>most+1.2?-1:v>most?0:1,want,dash,jump:false,hold:false};
  }

  // ---- who races --------------------------------------------------------------------------------
  // pace: how much of the animal they get out of it. skill: how near the edge of a bend. nerve: how seldom they get it wrong. shove: how
  // often it is on purpose. save: how much wind they keep back. cuts: knows the yards.
  const RIDERS={
    gaunt: {name:'Perpetua Gaunt', beast:'Compline',     breed:'midden',skill:.74,pace:.95,nerve:.95,shove:0,  save:.7, fem:1,elder:1,robe:0x34343c,shell:'soot',mark:'plain',lamp:'white', text:'Eleven years in a convent, two on a dung beetle. Says it is mostly the same.',go:'“Slowly,” she tells it. It has heard that before.',won:'“I was not trying,” she says, and means it kindly.',lost:'“Well ridden. I prayed for you at the second bend.”'},
    amble: {name:'Tobit Amble',    beast:'Both of Us',   breed:'midden',skill:.77,pace:.95,nerve:.8, shove:.1, save:.3,               robe:0x6a4a2a,shell:'own', mark:'hazard',lamp:'amber',text:'Rides for himself and his brother, who is at home, and wants to know how it went.',go:'“This one is for Colm.” They are all for Colm.',won:'“Wait till I tell him.”',lost:'“I will tell him it was close.” It was not close.'},
    sallow:{name:'Corporal Sallow',beast:'Discipline',   breed:'stag',  skill:.79,pace:.94,nerve:.85,shove:.55,save:.45,              robe:0x2e3c55,shell:'tide',mark:'bars', lamp:'white', text:'Left the Northwatch, or was left by it. Leans on people.',go:'“Keep left,” he says, to everybody.',won:'“That was within the rules,” he says. There are no rules.',lost:'“I have your number.” He does not have your number.'},
    wren:  {name:'Wren Tallowick', beast:'Night Light',  breed:'wick',  skill:.84,pace:.97,nerve:.86,shove:.05,save:.4, cuts:1,fem:1, robe:0x5a5a2c,shell:'own', mark:'spots',lamp:'green', text:'Carries letters. Knows every yard in the city, and which ones have dogs.',go:'“Do not follow me,” she says. “Really. There is a wall.”',won:'“There is a gate behind the cooper’s,” she says, and will not say which cooper.',lost:'“You went round? You went ROUND, and won?”'},
    hob:   {name:'Hob Underwater', beast:'Wardrobe',     breed:'ram',   skill:.81,pace:.945,nerve:.9, shove:.35,save:.5,               robe:0x3a5a5a,shell:'ox',  mark:'plain',lamp:'amber', text:'Enormous. Apologises before, during and after.',go:'“Sorry in advance,” says Hob.',won:'“Sorry,” says Hob, holding the purse.',lost:'“No, that is fair,” says Hob. “I hit a house.”'},
    dace:  {name:'Quillon Dace',   beast:'Second Mortgage',breed:'stag',skill:.85,pace:.96,nerve:.7, shove:.2, save:.2,               robe:0x5d3440,shell:'plum',mark:'bars', lamp:'violet',text:'Bets on himself to come second, and is very upset when he wins.',go:'He is still talking to the man with the hat when it starts.',won:'“Oh no,” says Quillon Dace.',lost:'“Second is fine,” he says. “Second is, in fact, wonderful.”'},
    orri:  {name:'Sister Oriflamme',beast:'Vespers',     breed:'salt',  skill:.82,pace:.895,nerve:.62,shove:.1, save:.15,cuts:1,fem:1, robe:0x8a3a24,shell:'bone',mark:'eyes', lamp:'amber', text:'Of the same convent as Perpetua Gaunt. The other half of the argument.',go:'“FASTER THAN THAT,” she says, before it has started.',won:'She has not stopped. Somebody will send word.',lost:'She climbs out of a cart. “Again,” she says.'},
    pell:  {name:'Cosima Pell',    beast:'Inheritance',  breed:'jewel', skill:.88,pace:.94,nerve:.9, shove:.3, save:.35,fem:1,        robe:0x24303c,shell:'own', mark:'plain',lamp:'white', text:'The Pells do not race. She is what they call a disappointment, in a very good saddle.',go:'“Do try to be behind me by the bridge. There is dust.”',won:'“Send the purse to somebody,” she says.',lost:'She looks at you for the first time. It is not better.'},
    widow: {name:'the Widow Harrowgate',beast:'Condolence',breed:'jewel',skill:.95,pace:.985,nerve:.985,shove:.15,save:.3,cuts:1,fem:1,elder:1,robe:0x17151b,shell:'glass',mark:'plain',lamp:'violet',boss:true,text:'Four times a widow and eleven times champion. Nobody has asked whether the two are connected.',go:'She lowers the veil. The beetle lowers its horn.',won:'“You kept your line,” she says. From her it is a great deal.',lost:'She lifts the veil. She is delighted. It is much worse.'}
  };
  const IDS=Object.keys(RIDERS).filter(k=>!RIDERS[k].boss), rating={gaunt:.3,amble:.35,sallow:.5,wren:.62,hob:.58,dace:.72,orri:.66,pell:.88};
  // The table, best first. me stands in it once you have ridden.
  function table(){ const s=M().season, rows=IDS.map(id=>({id,name:RIDERS[id].name,beast:RIDERS[id].beast,pts:s.pts[id]||0})); rows.push({id:'me',name:'You',beast:cur()?.name||'',pts:s.me||0,mine:true}); return rows.sort((a,b)=>b.pts-a.pts||(rating[b.id]||0)-(rating[a.id]||0)); }
  const place=()=>table().findIndex(r=>r.mine)+1, POINTS=[10,6,4,2,1,0];
  // Whoever is near you on it is who turns up.
  function field(c,n=M().ran){ const C=COURSES[c], want=C.field||4, r=L.rng(L.hash(S.seed,'field',S.day,c,n)); if(C.duel)return ['widow']; const T=table().filter(q=>!q.mine), p=clamp(9-place()+C.tier-1,0,8); const asc=IDS.slice().sort((a,b)=>rating[a]-rating[b]); const near=asc.map((id,i)=>({id,w:Math.exp(-Math.abs(i-p*.8)*.5)*(.3+r())})).sort((a,b)=>b.w-a.w).slice(0,want).map(q=>q.id); return T.map(q=>q.id).filter(id=>near.includes(id)); }
  // ---- where they race. Corners only: the streets between are the city's own.
  // laps nought is from one place to another. par: what a gold medal takes. cuts: quicker ways to a ring, found
  // by people with letters to deliver. must: a place a ring has to be. things: ramps
  // and barrels, [how far along, which, how far across].
  const COURSES={
    lid:   {name:'The Kettle Lid',       tier:1,laps:3,field:3,purse:48, every:119,par:62.5,text:'Three times round the citadel wall. The guards on it do not look down, as a courtesy.',at:[[0,-58],[30,-57,1],[56,-56,1],[57,-20,1],[57,20,1],[56,34,1],[53.2,43.5,1],[53.7,48.6,1],[52,54,1],[45,58.6,1],[30,58,1],[0,58,1],[-30,58,1],[-56,56,1],[-57,20,1],[-57,-20,1],[-56,-56,1],[-30,-57,1]],things:[[.3,'barrel',1.5],[.32,'barrel',-1.6],[.78,'barrel',.2]]},
    south: {name:'Hanne’s Washing',      tier:1,laps:2,field:4,purse:62, every:125,par:48,cuts:{3:[[38,-259],[62,-257.5],[66.5,-262],[67,-270],[65.5,-281],[68.5,-292],[70.4,-300],[70.2,-306]]},text:'Out from behind the Drovers’ Rest and home by the lower road, through whatever is on the lines.',at:[[70,-307],[112,-290],[160,-268],[212,-229],[229,-216],[221,-210],[205,-202],[120,-226],[60,-250],[4,-262],[1,-290],[14,-310]],things:[[.12,'ramp',0],[.4,'barrel',1],[.62,'ramp',0],[.8,'barrel',-1.2]]},
    elbow: {name:'Saint’s Elbow',        tier:2,laps:2,field:4,purse:84, every:115,par:42.5,cuts:{0:[[85,7],[109,8],[117,18],[122,28],[130,36]]},text:'Seven corners, and the saint is at the worst of them.',at:[[60,3],[100,2],[140,0],[142,60],[144,100],[144,137],[100,139],[46,139],[42,95],[44,70],[52,54,1],[53.7,48.6,1],[53.2,43.5,1],[56,32,1]],things:[[.2,'barrel',1],[.5,'ramp',0],[.7,'barrel',-1]]},
    dozen: {name:'The Cooper’s Dozen',   tier:2,laps:2,field:4,purse:84, every:115,par:48.5,cuts:{3:[[106,-78],[82,-76],[62,-74.5],[53,-70],[51.6,-64],[48,-58]],4:[[35,-66],[29,-76],[27,-88],[28,-100],[25,-112],[15,-117]]},text:'Up the south avenue and back through the workshops. There are barrels. There were always going to be barrels.',at:[[0,-117],[0,-165],[4,-205],[44,-191],[112,-190],[121,-165],[121,-130],[117,-95],[112,-34],[68,-33],[57,-55,1],[30,-57,1],[3,-60]],things:[[.08,'barrel',1.4],[.1,'barrel',-1.4],[.27,'barrel',0],[.45,'ramp',0],[.6,'barrel',1.2],[.62,'barrel',-.6],[.93,'barrel',0]]},
    gates: {name:'Round the Outside',    tier:2,laps:1,field:4,purse:112,every:150,par:57.5,cuts:{1:[[402,9],[419,26],[433,45],[435,68]]},text:'Out by the east gate, through the dark, and back in by the north before anybody has noticed the gates are open.',at:[[262,20],[290,0],[330,0],[380,0],[425,0],[438,40],[406,169],[311,311],[169,406],[40,438],[0,425],[0,380],[0,300],[4,262],[70,252],[140,222],[205,166],[246,95]],things:[[.12,'ramp',0],[.3,'ramp',0],[.42,'ramp',1],[.68,'barrel',0],[.8,'barrel',1]]},
    grave: {name:'The Graveyard Mile',   tier:2,laps:1,field:5,purse:118,every:150,par:61,cuts:{1:[[-9,-384],[-28,-398],[-45,-415],[-63,-430]]},must:[-319,-336],text:'South gate, the tall grass, the edge of the old graveyard, and in by the west. Mourners are asked to stand back.',at:[[-40,-262],[0,-268],[0,-330],[0,-380],[0,-425],[-40,-438],[-169,-406],[-245,-366],[-288,-350,1],[-302,-344,1],[-311,-348.6,1],[-318.5,-347,1],[-319.6,-341,1],[-318,-334,1],[-318,-327,1],[-321,-318,1],[-331,-300,1],[-352,-264],[-406,-169],[-438,-40],[-425,0],[-380,0],[-300,0],[-264,-8],[-246,-95],[-205,-166],[-140,-222]],things:[[.16,'ramp',0],[.34,'ramp',0],[.5,'barrel',0],[.72,'ramp',0],[.9,'barrel',.8]]},
    lamps: {name:'Lamp to Lamp',         tier:2,laps:0,field:4,purse:96, every:120,par:34.5,cuts:{4:[[-47,56],[-55,48],[-57,36],[-59.5,31],[-67,28.5],[-89,23],[-110,11]]},text:'From the Lamplighters’ Hall to the Cold Assay by whichever side of the castle you like less.',at:[[258,108],[264,60],[257,28],[244,3],[220,2],[140,0],[74,1],[59,7,1],[57,20,1],[56,34,1],[53.2,43.5,1],[53.7,48.6,1],[52,54,1],[45,58.6,1],[30,58,1],[0,58],[-56,57,1],[-57,20,1],[-70,3],[-140,3],[-220,0],[-250,-1],[-262,-22,1],[-266,-50],[-262,-96]],things:[[.2,'barrel',1],[.36,'ramp',0],[.6,'ramp',0],[.76,'barrel',-1]]},
    under: {name:'The Whole Underwall',  tier:3,laps:1,field:5,purse:150,every:160,par:74,hot:1.055,text:'All the way round, inside the wall. The others feed theirs amber for this one, and theirs go accordingly.',at:[[310,0],[275,140],[140,275],[0,305],[-140,275],[-215,215],[-310,20],[-275,-140],[-140,-275],[0,-307],[140,-280],[250,-200],[300,-60]],things:[[.1,'ramp',0],[.23,'barrel',0],[.4,'ramp',0],[.55,'barrel',1],[.7,'ramp',0],[.88,'barrel',-1]]},
    bell:  {name:'The Long Bell',        tier:3,laps:1,field:1,duel:true,purse:420,every:150,par:62,cuts:{2:[[4,-378],[23,-393],[40,-410],[57,-427]]},hot:1.03,text:'The castle, the south gate, a quarter of the dark, the east gate, the castle. One other rider.',at:[[4,-60],[0,-117],[0,-200],[0,-300],[0,-380],[0,-425],[40,-438],[169,-406],[311,-311],[406,-169],[438,-40],[425,0],[380,0],[300,0],[200,0],[110,1],[58,-6],[57,-55,1],[30,-57,1]],things:[[.2,'ramp',0],[.4,'ramp',1],[.55,'ramp',-1],[.75,'ramp',0]]}
  };
  const mountOf=(c,id)=>stats({breed:RIDERS[id].breed,id,name:RIDERS[id].beast,mood:75,fond:60},{k:RIDERS[id].pace*(COURSES[c]?.hot||1)});
  const purse=(c,pos)=>{ const C=COURSES[c]; return Math.round(C.purse*(1+L.rank()*.5)*([1,.42,.16][pos-1]||0)*Math.max(.35,1-M().runs*.22)*(L.calendar(S.day).cup?1.5:1)); };
  const PAID=3, left=()=>Math.max(0,PAID-M().runs);
  const open=()=>['still','ember','market'].includes(L.DAY_WATCHES[S.watch]);
  // What the man with the hat will give you on yourself: less, the better you are known.
  const fancied=(c,f)=>{ const s=M(), mine=stats(cur()||{breed:'midden',id:'x',name:'x',mood:70,fond:0}), form=(s.won+1)/(s.ran+3); let sum=0; for(const id of f){ const q=RIDERS[id], T=BREEDS[q.breed]; sum+=Math.exp((T.top*(.4+.6*q.skill)-mine.top*.95)*.55); } const p=clamp(.35*form*2+.65/(1+sum),.1,.78); return p; };
  const odds=(c,f)=>Math.round(clamp(.9/fancied(c,f),1.15,6)*10)/10;
  const stakes=()=>[10,40,150,600].filter((v,i)=>i<=1+Math.floor(L.rank()/2));
  // The end of one, on the books.
  function finish(c,pos,time,opt={}){ const m=M(), C=COURSES[c], b=cur(), out={pos,coin:0,bet:0,best:false,medal:null}; const T=Math.round(time*100)/100;
    if(pos&&(!m.best[c]||T<m.best[c].t)){ out.best=true; out.was=m.best[c]?.t; m.best[c]={t:T,line:opt.ghost||m.best[c]?.line||'',who:b?.name||'',day:S.day}; }
    if(pos){ const M3=C.par?[[C.par,'gold',3],[C.par*1.08,'silver',2],[C.par*1.2,'bronze',1]]:[]; for(const [lim,name,n] of M3)if(T<=lim&&(m.medal[c]||0)<n){ const pay=[0,15,35,90].slice((m.medal[c]||0)+1,n+1).reduce((a,v)=>a+v,0); m.medal[c]=n; out.medal=name; out.medalPay=Math.round(pay*(1+L.rank()*.5)); L.earn(out.medalPay,'medal'); break; } }
    if(!opt.trial){ m.ran++; if(b)b.ran++; if(!C.duel){ const order=opt.order||[]; order.forEach((id,i)=>{ const p=POINTS[i]||0; if(id==='me')m.season.me+=p; else m.season.pts[id]=(m.season.pts[id]||0)+p; }); m.season.ran++; }
      if(pos){ const paid=m.runs<PAID||C.duel; if(paid){ out.coin=C.duel&&m.champ&&pos===1?Math.round(purse(c,1)*.5):purse(c,pos); L.earn(out.coin,'purse'); } if(!C.duel)m.runs++; } else if(!C.duel)m.runs++;
      if(opt.stake&&pos===1){ out.bet=Math.round(opt.stake*opt.odds); L.earn(out.bet,'bets'); }
      if(b)b.mood=clamp(b.mood+(pos===1?9:pos?-2:-7),0,100); if(pos===1){ m.won++; if(b){ b.won++; b.fond=clamp(b.fond+4,0,100); } L.nerve(10); S.counts.rode=(S.counts.rode||0)+1; }
      if(C.duel){ m.dueled=m.season.n; if(pos===1){ m.glass=1; if(!m.champ){ m.champ=S.day; L.note('You are the champion of the Long Bell. The Widow Harrowgate has sent flowers, the kind you send.'); } } else if(m.champ){ m.champ=0; L.note('The Widow Harrowgate has her title back. She has had it cleaned.'); } } }
    return out; }
  // Beetles race whether you are there or not. Seven days, and then it is counted.
  const PRIZE=[0,260,110,45];
  function seasonMorning(){ const m=M(), s=m.season, r=L.rng(L.hash(S.seed,'season',S.day)); for(let n=0;n<2;n++){ const f=[]; while(f.length<4){ const id=L.pick(IDS,r); if(!f.includes(id))f.push(id); } f.sort((a,b)=>(rating[b]+r()*.7)-(rating[a]+r()*.7)).forEach((id,i)=>{ s.pts[id]=(s.pts[id]||0)+Math.round(POINTS[i]*.6); }); }
    if(L.calendar(S.day).k!==1||S.day<2)return; const T=table(), p=place(), got=Math.round((PRIZE[p]||0)*(1+L.rank()*.5)*(s.me>0?1:0)); if(s.me>0){ m.last={n:s.n,place:p,pts:s.me}; if(got){ L.earn(got,'purse'); L.note('The beetle season is counted. You were '+['','first','second','third'][p]+': '+L.money(got)+'.'+(p<=3?' The Widow Harrowgate would like a word, on the Long Bell.':'')); } else L.note('The beetle season is counted. '+T[0].name+' had it. You were number '+p+'.'); if(p===1)m.crowns=(m.crowns||0)+1; if(p<=3)m.called=1; } m.season={n:s.n+1,pts:{},me:0,ran:0}; }
  // The Widow races nobody who has not earned it: third or better in a season, once.
  const called=()=>!!M().called, mayDuel=()=>called()&&M().dueled!==M().season.n;

  // ---- the Fast Post ---------------------------------------------------------------------------
  // Three doors, a clock, and something that does not like being knocked.
  const FREIGHT={ letters:{name:'letters',frail:.3,pay:1,text:'Ordinary letters. One of them is ticking, but only slightly.'},eggs:{name:'eggs',frail:1.6,pay:1.35,text:'Four dozen eggs, for three people who do not trust each other’s hens.'},soup:{name:'hot soup',frail:1,pay:1.2,text:'Soup, in open tureens. The cook does not believe in lids.'},plates:{name:'wet paintings',frail:1.2,pay:1.3,text:'Three portraits, still wet. The likeness is in your hands.'},wasps:{name:'a nest of paper wasps',frail:.9,pay:1.25,text:'For an apothecary. They are asleep. They are very nearly asleep.'} };
  const POSTS=3, postsLeft=()=>Math.max(0,POSTS-M().posts);
  // metres: the whole way round by the streets.
  const postTime=metres=>Math.round(metres/15+10), postPay=(kind,metres)=>Math.round((9+metres*.026)*FREIGHT[kind].pay*(1+L.rank()*.5)*(1-M().posts*.25));
  function posted(kind,metres,spare,whole){ const m=M(), pay=Math.round(postPay(kind,metres)*(spare>0?1+Math.min(.5,spare/postTime(metres)):.45)*(.3+.7*whole)); m.posts++; m.delivered=(m.delivered||0)+3; L.earn(pay,'post'); const b=cur(); if(b)b.fond=clamp(b.fond+2,0,100); return pay; }

  // ---- a best time, folded small ------------------------------------------------------------------
  // A place every four tenths of a second, a third of a metre fine, four characters each.
  const A64='ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_', put2=v=>{ v=clamp(Math.round((v+760)*2.6),0,4095); return A64[v>>6]+A64[v&63]; }, get2=(s,i)=>(A64.indexOf(s[i])*64+A64.indexOf(s[i+1]))/2.6-760;
  const TICK=.4, fold=a=>a.map(p=>put2(p[0])+put2(p[1])).join(''), unfold=s=>{ const out=[]; for(let i=0;i+3<(s||'').length;i+=4)out.push([get2(s,i),get2(s,i+2)]); return out; };
  function ghostAt(g,t){ const k=t/TICK,i=Math.floor(k),f=k-i; if(i<0||i>=g.length-1)return null; const p0=g[Math.max(0,i-1)],p1=g[i],p2=g[i+1],p3=g[Math.min(g.length-1,i+2)], c=(a,b,d,e)=>.5*((2*b)+(d-a)*f+(2*a-5*b+4*d-e)*f*f+(3*b-a-3*d+e)*f*f*f); return [c(p0[0],p1[0],p2[0],p3[0]),c(p0[1],p1[1],p2[1],p3[1])]; }

  // ---- the race itself --------------------------------------------------------------------------------
  // riders: {id,b,w,line} with me among them, or none of me. rings: places on the line, in
  // order; the last is the finish. Nobody is slowed to wait for anybody.
  function race(o){ const {line,rings,laps=1,env,rand=Math.random}=o, R={t:-(o.count??3.6),line,rings,laps,riders:o.riders,things:o.things||[],over:false,news:[]}; const need=rings.length*laps;
    for(const r of R.riders){ r.got=0; r.o={i:0,lane:r.lane||0,clear:env.clear}; r.done=0; r.gap=0; r.still=0; r.last=[r.b.x,r.b.z]; r.slipAt=3+rand()*6; r.splits=[]; }
    const cuts=o.cuts||{}, main=(r,g)=>{ r.line=line; r.o.i=Math.round(g.s/line.gap)%line.n; };
    // How far round somebody is: rings taken, and the way to the next.
    const far=r=>{ const at=r.got%rings.length, prev=at?rings[at-1].s:0, next=rings[at].s; const at0=r.cut?prev+(next-prev)*r.o.i/r.cut.n:r.o.i*line.gap, s=at0>next+line.len*.5?prev:clamp(at0,prev,next); return Math.floor(r.got/rings.length)*line.len+s; };
    R.far=far; R.order=()=>R.riders.slice().sort((a,b)=>a.done&&b.done?a.done-b.done:a.done?-1:b.done?1:far(b)-far(a)); R.place=id=>R.order().findIndex(r=>r.id===id)+1; R.need=need;
    R.tick=(dt,ask)=>{ R.news.length=0; const was=R.t; R.t+=dt; const off=R.t<0; const bs=R.riders.map(r=>r.b);
      for(const r of R.riders){ const b=r.b, me=r.id==='me'; let i;
        if(me)i=ask||{go:0,want:null}; else if(off)i={go:0,want:null}; else if(r.done)i={...pilot(b,r.line||line,r.o,r.w,R.t,bs),dash:false,go:pace(b)>9?0:1};
        else { r.slipAt-=dt; if(r.slipAt<=0){ r.slipAt=2.2+rand()*4; r.o.slip=rand()>r.w.nerve?1.16+rand()*.22:.965+rand()*.05; r.o.lane=clamp((r.lane||0)*.4+(rand()-.5)*2.2,-1.6,1.6); } i=pilot(b,r.line||line,r.o,r.w,R.t,bs); if(R.t<r.w.wake)i.go=0; }
        // On the line, and not before.
        if(off){ i={go:0,want:i.want===undefined?null:me?i.want:null}; b.vx=b.vz=0; }
        // It learns nothing from a thing in the road until it is in the road.
        for(const q of R.things)if(!q.hit&&!off){ const dx=q.x-b.x,dz=q.z-b.z,d=dx*dx+dz*dz; if(!me&&d<(5+pace(b)*.22)**2&&d>4&&q.k==='barrel'&&b.air<=0&&!r.saw?.includes(q)){ (r.saw||(r.saw=[])).push(q); if(rand()<r.w.nerve&&-dx*Math.sin(b.yaw)-dz*Math.cos(b.yaw)>0&&Math.abs(dx*Math.cos(b.yaw)-dz*Math.sin(b.yaw))<2)i.jump=true; }
          if(d<q.r*q.r&&b.y-q.y<q.h){ if(q.k==='barrel'){ q.hit=R.t+.001; q.by=r.id; q.vx=b.vx*.8; q.vz=b.vz*.8; b.vx*=.74; b.vz*=.74; b.stun=Math.max(b.stun,.12); R.news.push({k:'barrel',r,q}); } else if(q.k==='ramp'&&b.air<=0&&pace(b)>8&&(-Math.sin(b.yaw)*q.dx-Math.cos(b.yaw)*q.dz)>.55){ b.vy=5.4+pace(b)*.11; b.air=.001; b.y+=.3; R.news.push({k:'ramp',r,q}); } } }
        step(b,i,dt,env); if(b.ev?.bang>5)R.news.push({k:'bang',r,n:b.ev.bang});
        if(me)r.o.i=locate(line,b.x,b.z,r.o.i,8,14);
        // Through the next ring, or near enough.
        if(!off&&!r.done){ const g=rings[r.got%rings.length], dx=b.x-g.x,dz=b.z-g.z, fw=dx*g.dx+dz*g.dz, sd=Math.abs(dx*g.dz-dz*g.dx), reach=me?g.r+1.1:g.r+5; if(sd<reach&&fw>-1.4&&fw<5.5&&dx*dx+dz*dz<reach*reach+30){ r.got++; r.splits.push(R.t); if(me||r.cut){ main(r,g); r.cut=null; } R.news.push({k:'ring',r,n:r.got}); { const c=!me&&r.w.cuts&&r.got<need&&cuts[r.got%rings.length], e=c&&c.pts[Math.min(4,c.n-1)]; if(c&&((e[0]-g.x)*g.dx+(e[1]-g.z)*g.dz)/Math.hypot(e[0]-g.x,e[1]-g.z)>.72&&rand()<.8){ r.cut=r.line=c; r.o.i=0; r.o.v=null; } } if(r.got>=need){ r.done=R.t; R.news.push({k:'done',r}); } else if(r.got%rings.length===0)R.news.push({k:'lap',r}); } }
        // Nobody spends the night in a fence.
        if(!me&&!off){ r.still+=dt; if(Math.hypot(b.x-r.last[0],b.z-r.last[1])>2.2){ r.last=[b.x,b.z]; r.still=0; } if(r.still>2.1){ r.still=0; const ln=r.cut||line, p=ln.pts[ln.at(r.o.i+3)],q=ln.pts[ln.at(r.o.i+4)]; b.x=p[0]; b.z=p[1]; b.y=env.floor(p[0],p[1],0); b.vx=b.vz=0; b.yaw=Math.atan2(-(q[0]-p[0]),-(q[1]-p[1])); r.put=(r.put||0)+1; }
          // Somebody who has gone past a ring without it goes back for it by not having.
          const g=rings[r.got%rings.length]; if(!r.done&&g){ const s=r.o.i*line.gap, over=r.cut?0:s-g.s; if(r.cut&&r.o.i>=r.cut.n-2){ main(r,g); r.cut=null; } else if(over>9&&over<60){ r.got++; r.splits.push(R.t); if(r.got>=need){ r.done=R.t; R.news.push({k:'done',r}); } else if(r.got%rings.length===0)R.news.push({k:'lap',r}); } } } }
      for(let a=0;a<bs.length;a++)for(let c=a+1;c<bs.length;c++){ const v=meet(bs[a],bs[c]); if(v>1.5)R.news.push({k:'bump',a:R.riders[a],b:R.riders[c],n:v}); }
      if(was<0&&R.t>=0)R.news.push({k:'go'}); for(let n=3;n>0;n--)if(was<-n*.9&&R.t>=-n*.9)R.news.push({k:'count',n}); return R; };
    return R; }
  // Rings along a line, about so far apart, the last of them where it ends.
  function hang(line,every=130,r=3.9,must=null){ const n=Math.max(3,Math.round(line.len/every)), out=[]; for(let k=1;k<=n;k++){ const last=k===n, s=line.len*k/n; let i=last?(line.loop?0:line.n-1):Math.round(s/line.gap); if(!last){ let best=i,bv=9; for(let j=i-6;j<=i+6;j++){ const v=Math.abs(line.bend[line.at(j)])+Math.abs(j-i)*.001; if(v<bv){ bv=v; best=j; } } i=line.at(best); } const p=line.pts[i],a=line.pts[line.at(i-1)],b=line.pts[line.at(i+1)],d=Math.hypot(b[0]-a[0],b[1]-a[1])||1; out.push({x:p[0],z:p[1],dx:(b[0]-a[0])/d,dz:(b[1]-a[1])/d,s:last?line.len:i*line.gap,r,last}); }
    // One that has to be somewhere in particular takes the nearest one's place.
    if(must){ let i=0,bd=1e9; line.pts.forEach((p,k)=>{ const d=(p[0]-must[0])**2+(p[1]-must[1])**2; if(d<bd){ bd=d; i=k; } }); const s=i*line.gap; let k=0; out.forEach((q,j)=>{ if(!q.last&&Math.abs(q.s-s)<Math.abs(out[k].s-s))k=j; }); const p=line.pts[i],a=line.pts[line.at(i-1)],b=line.pts[line.at(i+1)],d=Math.hypot(b[0]-a[0],b[1]-a[1])||1; out[k]={x:p[0],z:p[1],dx:(b[0]-a[0])/d,dz:(b[1]-a[1])/d,s,r:3.4,last:false}; } return out; }

  // ---- things done
  const c=()=>M();
  L.marks.LIST.push(['ride','It is up there you sit','Ride a beetle the size of a horse',()=>c().km>=.3,15],['ridewin','By a horn','Win a street race',()=>c().won>=1,60],['rideall','Every street in the hat','Hold a medal on every course',()=>Object.keys(COURSES).length>0&&Object.keys(COURSES).every(k=>c().medal[k]),700],['ridefetch','That is mine','Take your beetle back from whoever had it',()=>(S.counts.fetched||0)>=1,120],['ridechamp','The Long Bell','Beat the Widow Harrowgate',()=>!!c().champ||!!c().glass,1500],['ridelove','It would go through a wall','Have a beetle that thinks the world of you',()=>c().list.some(b=>b.fond>=85),300]);
  return {BREEDS,SHELLS,MARKS,LANTERNS,BELLS,KIT,kitCost,FEED,FREIGHT,RIDERS,COURSES,POINTS,PAID,POSTS,TICK,GAP,rating,M,find,cur,stalls,stock,price,buy,sell,worthOf,hire,hireCost,canGrow,growCost,growsTo,grow,stats,whim,feed,keep,ridden,fondness,humour,risk,recovered,ransom,near,beast,step,meet,pace,ahead,swing,turnTo,lay,measure,speeds,locate,pilot,table,place,field,mountOf,purse,left,open,odds,stakes,finish,seasonMorning,called,mayDuel,postsLeft,postTime,postPay,posted,fold,unfold,ghostAt,race,hang,scale};
})();
