// ---- a life, and keeping it -------------------------------------------------------
// S is the whole of it: plain data, saved as it stands. Everything that can be
// worked out from the city (where a door is, who sleeps behind it) stays in W,
// the view of the world the layer is given; tools/test-life.js gives it another.
let S=null, W=null;
L.BILL=900;
L.KEY='emberwatch.life.v1';
L.hooks={say:()=>{},log:()=>{},changed:()=>{},sound:()=>{}};
L.setWorld=w=>{ W=w; }; L.state=()=>S; L.setState=s=>{ S=s; };
// What was added to a life after some had already begun. An older save grows
// these the first time it is opened.
L.grow=()=>{ const add={crew:[],carts:[],sway:{},spite:{},mask:null,hand:'fists',brews:{},beetles:[],deep:0,fell:null,story:{},marks:{},warrants:null}; for(const k in add)if(S[k]===undefined)S[k]=add[k]; return S; };
L.newLife=(seed,heir)=>{
  S={v:1,seed:seed>>>0,day:1,tick:0,watch:0,coin:14,spent:0,earned:0,
    debt:{amt:L.BILL,due:5,missed:0,paid:0},
    blood:100,bloodCut:0,belly:80,nerve:85,awake:0,
    sat:{bread:2,picks:2},age:{},stash:{},hotSince:{},
    heat:{},bounty:0,taint:0,tolls:0,deaths:0,arrests:0,
    mk:{x:{},next:{},hist:{},ward:{},events:[],busts:0},scrip:{},cost:{},
    shopDay:{},doorDay:{},graves:{},standing:{},met:{},hollow:{},debts:{},
    deeds:{},home:null,lodge:{kind:'wayhouse',until:4},
    jobs:[],board:{},jobSerial:0,done:{},kept:0,broken:0,
    grafts:{},runes:{},spells:{},spoken:0,ready:null,clues:{},
    slag:0,rumours:[],log:[],counts:{fish:0,houses:0,graves:0,jobs:0,sold:0,dice:0,leaf:0,shops:0},best:{fish:null},
    mate:null,seat:false,over:null,heir:heir||0,flags:{}};
  L.grow(); L.market.begin();
  L.note('You died on the north road, in the rain, and the Cold Assay brought you back. They have sent the bill: '+L.BILL+' cinders, first reckoning on day 5.');
  return S;
};
L.save=()=>{ if(!S)return; try{ localStorage.setItem(L.KEY,JSON.stringify(S)); }catch{} };
L.load=()=>{ try{ const raw=JSON.parse(localStorage.getItem(L.KEY)||'null'); if(raw&&raw.v===1&&raw.sat&&raw.mk){ S=raw; L.grow(); return true; } }catch{} return false; };
L.wipe=()=>{ S=null; try{ localStorage.removeItem(L.KEY); }catch{} };
L.say=(m,ms)=>L.hooks.say(m,ms);
L.note=m=>{ S.log.unshift({d:S.day,m}); if(S.log.length>60)S.log.length=60; L.hooks.log(m); };
L.chance=(...k)=>L.unit(S.seed,...k);
// ---- coin
L.earn=(n,why)=>{ n=Math.round(n); if(n<=0)return 0; S.coin+=n; S.earned+=n; L.hooks.changed('coin',n,why); return n; };
L.pay=(n,why)=>{ n=Math.round(n); if(n>S.coin)return false; S.coin-=n; S.spent+=n;
  if(S.slag>0&&why!=='debt'){ const used=Math.min(S.slag,n); S.slag-=used; S.slagSpent=(S.slagSpent||0)+used; }
  L.hooks.changed('coin',-n,why); return true; };
// ---- what you carry
L.has=(id,n=1)=>(S.sat[id]||0)>=n;
L.count=id=>S.sat[id]||0;
L.load_=()=>{ let w=0; for(const id in S.sat){ const it=L.item(id); if(it)w+=it.wt*S.sat[id]; } return w; };
L.capacity=()=>{ let c=24; if(L.has('satchel'))c+=8; if(S.grafts.mouth==='gullet')c+=10; if(S.grafts.legs==='mothlegs')c*=.67; if(L.marks.perk(20))c+=6; return Math.round(c); };
L.room=id=>{ const it=L.item(id); return Math.max(0,Math.floor((L.capacity()-L.load_()+1e-6)/Math.max(.01,it.wt))); };
L.give=(id,n=1,opt={})=>{ const it=L.item(id); if(!it||n<=0)return 0; const take=opt.force?n:Math.min(n,L.room(id)); if(take<=0)return 0;
  const had=S.sat[id]||0; S.sat[id]=had+take;
  if(it.cat==='fish'||it.cat==='organ')S.age[id]=((S.age[id]||0)*had+(opt.age||0)*take)/(had+take);
  L.hooks.changed('item',id,take); return take; };
L.take=(id,n=1)=>{ const had=S.sat[id]||0; if(had<n)return false; if(had-n<=0){ delete S.sat[id]; delete S.age[id]; } else S.sat[id]=had-n; L.hooks.changed('item',id,-n); return true; };
L.isHot=id=>{ const it=L.item(id); return !!(it.hot||it.cat==='loot'||it.cat==='organ'); };
L.hotHeld=()=>Object.keys(S.sat).filter(L.isHot);
// ---- standing with a resident, and through them with the people they know
L.standing=name=>S.standing[name]||0;
L.like=(name,by,why)=>{ if(!name)return 0; if(by>0&&S.grafts.mouth==='tongue')by*=.5; if(by>0&&S.mask&&L.MASKS[S.mask].like)by*=L.MASKS[S.mask].like; const v=L.clamp((S.standing[name]||0)+by,-100,100); S.standing[name]=Math.round(v*10)/10; L.hooks.changed('like',name,by,why); return v; };
L.likeKin=(name,by)=>{ for(const tie of (W.ties?W.ties(name):[]))L.like(tie.name,tie.kind==='a rival'?-by*.5:by,'kin'); };
// ---- trouble
L.heat=ward=>S.heat[ward]||0;
L.wanted=(ward,by)=>{ if(!ward)return 0; if(by>0){ if(S.mask)by*=L.MASKS[S.mask].heat; if(by>4)L.say_.raise(ward,-by*.16); } const v=L.clamp((S.heat[ward]||0)+by*(by>0?L.wardOf(ward).watch:1),0,100); S.heat[ward]=v; L.hooks.changed('heat',ward,by); return v; };
L.taint=by=>{ if(by<0&&S.flags.kept)by*=2; S.taint=L.clamp(S.taint+by,0,100); };
L.strange=()=>{ let v=0; for(const k in S.grafts)v+=L.GRAFTS[S.grafts[k]].strange; return Math.min(100,v+S.taint*.35); };
L.graft=id=>Object.values(S.grafts).includes(id);
// ---- the body
L.bloodMax=()=>100-(S.bloodCut||0)+(L.graft('boneplate')?40:0)+(L.marks.perk(12)?10:0);
L.heal=n=>{ S.blood=L.clamp(S.blood+n,0,L.bloodMax()); };
L.hurt=(n,why)=>{ S.blood-=n; L.hooks.changed('hurt',n,why);
  if(S.blood<=0&&L.graft('secondheart')&&S.flags.heartDay!==S.day){ S.flags.heartDay=S.day; S.blood=35; L.say('The first heart stops. The other one clears its throat and carries on.',5200); }
  return S.blood<=0; };
L.nerve=by=>{ S.nerve=L.clamp(S.nerve+by,0,100); };
L.eat=id=>{ const it=L.item(id); if(!it||!L.has(id))return false; if(it.eat&&S.belly>=98&&!it.nerve)return false;
  L.take(id); if(it.eat)S.belly=L.clamp(S.belly+it.eat*(L.graft('gullet')?.5:1),0,100); if(it.nerve)L.nerve(it.nerve*(it.cat==='leaf'&&L.graft('bellows')?.5:1)); if(it.blood)L.heal(it.blood); return true; };
// One watch goes by, whether you walked it or slept it.
L.bodyWatch=(asleep=false)=>{
  const hungry=L.graft('houndlegs')?1.7:1;
  S.belly=L.clamp(S.belly-(asleep?7:12)*hungry,0,100);
  if(S.belly<=0){ L.hurt(11,'hunger'); L.say('You have not eaten in too long. It is starting to eat you.',4600); }
  else if(!asleep&&S.belly>45)L.heal(L.graft('coldskin')?1:3);
  if(L.graft('bellear')&&!asleep)L.nerve(-5);
  if(!asleep){ S.awake++; if(S.awake>6){ L.nerve(-9); if(S.awake===7)L.say('You have been up too long. The edges of things are humming.',4600); } }
};
// ---- what you are worth, and what that makes you
L.stashAll=function*(){ for(const k in S.deeds)for(const id in S.deeds[k].stash||{})yield [id,S.deeds[k].stash[id]]; for(const id in S.stash)yield [id,S.stash[id]]; };
L.worth=()=>{ let v=S.coin-S.debt.amt; for(const id in S.sat)v+=L.market.value(id)*S.sat[id]*.6; for(const [id,n] of L.stashAll())v+=L.market.value(id)*n*.6;
  for(const s in S.scrip)v+=L.market.scrip(s)*S.scrip[s]; for(const k in S.deeds)v+=L.property.value(k)*.9; return Math.round(v); };
L.RANKS=[[-1e9,'Nobody'],[250,'Lodger'],[1200,'Tenant'],[4500,'Householder'],[14000,'Burgess'],[35000,'Magnate'],[75000,'Alderman'],[130000,'A Name in Vaneth']];
L.rank=()=>{ if(S.seat)return L.RANKS.length; const v=Math.max(S.peak||-1e9,L.worth()); let r=0; L.RANKS.forEach((row,i)=>{ if(v>=row[0])r=i; }); return r; };
L.rankName=()=>S.seat?'The One in the Smaller Chair':L.RANKS[Math.min(L.rank(),L.RANKS.length-1)][1];
