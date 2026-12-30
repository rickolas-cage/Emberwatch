// Things that move in the dark: the clock. Something small every half minute or
// so, something great every five to nine, never the last few again, and nothing
// at all while there is a fight on, a book open or a roof overhead.
//
// LOOK.haunts.play(id) puts one on now; LOOK.haunts.stop() clears the street.
const H=LOOK.haunts, W=H.world, E=H.eye, T=H.tenants, S=H.scenes, {hyp,clamp,rnd,any}=H.kit;
// what each of the watches is for. A number is how likely, against 1.
const LIKES={
  face:{still:1.4,ember:1,labour:.7,market:.7}, lamp:{still:1.8,ember:.8,labour:.3,market:.3}, hoops:{ember:1.3,market:.8,labour:.6,still:.7}, mushroom:{labour:1.2,market:1,still:1,ember:1}, rats:{labour:1.2,market:1.4,still:1.2,ember:.8},
  parliament:{labour:1.2,market:1,ember:1,still:.5}, thin:{still:1.3,ember:1,labour:.5,market:.4}, lady:{still:2.2,ember:1.4,labour:.8,market:.6}, shades:{still:5,ember:4,labour:4,market:4}, mobile:{still:1,ember:1.2,labour:.4,market:.5}, bell:{still:.8,ember:.8,labour:.6,market:.4}, eyes:{still:1.6,ember:1.2,labour:.8,market:.5}, fewlanterns:{ember:1.2,market:1,still:.5,labour:.4},
  procession:{still:1.5,ember:1.2,labour:.7,market:.7}, rider:{still:1.3,ember:1.2,labour:.9,market:.8}, giant:{labour:1,market:1,ember:1.2,still:1}, whale:{still:2,ember:.8,labour:.8,market:.6}, tower:{still:1,ember:1,labour:1,market:1}, lanterns:{ember:1.6,market:1.2,still:.7,labour:.4} };
const live=H.live=[], past=[], seen={}; let now=0, small=16, great=rnd(110,190), hazeAt=0, wasAway=true, hushed=0; H.dim=1; H.haze=0x2a3566;
H.started=0;
function begin(id,spot){ const s=S[id], v={id,k:0,age:0,over:false,all:[],...spot}; v.take=n=>{ const p=H.take(n); if(p){ p.a=0; v.all.push(p); } return p; }; v.drop=p=>{ const i=v.all.indexOf(p); if(i>=0)v.all.splice(i,1); p.drop(); }; s.start(v); live.push(v); past.push(id); if(past.length>5)past.shift(); seen[id]=now; H.started++; return v; }
function close(v){ const i=live.indexOf(v); if(i>=0)live.splice(i,1); S[v.id].end?.(v); for(const p of v.all.splice(0))p.drop(); }
const choose=(grand,watch)=>{ const l=Object.keys(S).filter(id=>!!S[id].grand===grand&&!past.slice(grand?-4:-5).includes(id)&&!live.some(v=>v.id===id)&&!(S[id].rare&&seen[id]!==undefined&&now-seen[id]<620)&&!(/lanterns/.test(id)&&past.some(p=>/lanterns/.test(p)))); for(let n=0;n<5&&l.length;n++){ let sum=0; const w=l.map(id=>{ const k=LIKES[id]?.[watch]??1; sum+=k; return k; }); let r=rnd(sum),i=0; while(i<l.length-1&&(r-=w[i])>0)i++; const id=l.splice(i,1)[0], spot=S[id].near(); if(spot)return [id,spot]; } return null; };
H.play=(id,spot)=>{ H.look(); if(!W.ready||!S[id])return 'not yet'; const at=S[id].near(); if(!at&&!spot)return 'nowhere for it here'; const v=begin(id,{...at,...spot}); return {id,x:v.x,z:v.z}; };
H.stop=()=>{ for(const v of[...live])close(v); };
H.quiet=(why)=>{ for(const v of live)if(!v.over){ v.over=true; v.fast=why==='fast'; } };
function tick(t,dt){ if(dt<=0)return; dt=Math.min(dt,.1); now+=dt; if(!W.ready){ W.survey(.3); return; } if(!H.on)return; H.look();
  if(H.away()){ if(!wasAway){ wasAway=true; H.stop(); T.clear(); H.flush(); H.glass(); } return; }
  if(wasAway){ wasAway=false; small=Math.max(small,now+9); great=Math.max(great,now+35); }
  if(now>hazeAt){ hazeAt=now+.5; const c=H.night.uSky.value.copy(scene.fog.color), l=Math.max(c.r,c.g,c.b,.0001), k=Math.max(1.9,Math.min(4,.16/l)); c.multiplyScalar(k); H.haze=c.getHex(); H.watchId=currentWatch()?.id||'still'; hushed=H.busy(); H.quietNow=hushed; if(hushed){ H.quiet('fast'); small=Math.max(small,now+8); great=Math.max(great,now+25); } }
  H.night.uTime.value=t; H.night.uMoonWay.value.copy(auroraUniforms.uMoonDir.value); H.dim=1;
  T.tick(t,dt,H.watchId);
  if(!hushed&&!H.hold){ if(now>small){ if(live.filter(v=>!S[v.id].grand).length<2){ const c=choose(false,H.watchId); if(c)begin(...c); small=now+(c?rnd(22,42):4); } else small=now+5; }
    if(now>great){ if(!live.some(v=>S[v.id].grand)){ const c=choose(true,H.watchId); if(c)begin(...c); great=now+(c?rnd(300,540):7); } else great=now+20; } }
  for(let i=live.length-1;i>=0;i--){ const v=live[i], s=S[v.id]; v.age+=dt; if(!v.far&&hyp(v.x-player.x,v.z-player.z)>(s.grand?150:115)||v.age>(s.secs||40)*1.6)v.over=true; v.k=clamp(v.k+(v.over?-dt*(v.fast?2.2:.9):dt*1.4)); if(v.over&&v.k<=0){ close(v); continue; } s.tick(v,t,dt); }
  if(H.dim<1)moon.intensity*=H.dim;
  H.flush(); H.glass(); }
LIFE_HOOKS.late.push((t,dt)=>{ const a=performance.now(); try{ tick(t,dt); }catch(e){ if(!H.broke){ H.broke=true; console.error('haunts',e); } } H.ms=(H.ms||0)*.98+(performance.now()-a)*.02; });
H.report=()=>({ready:W.ready,perches:W.perches.length,spires:W.spires.length,live:live.map(v=>v.id+' '+v.age.toFixed(0)),birds:T.birds.length,cats:T.cats.length,bats:T.bats.length,saints:T.saints.length,ms:+(H.ms||0).toFixed(3),calls:scene.children.filter(o=>o.visible&&/^haunt-/.test(o.name)).length,
  tris:Object.values(H.species).reduce((n,s)=>n+s.tris*s.live.length,0),next:[+(small-now).toFixed(0),+(great-now).toFixed(0)]});
// where a raven may sit is worked out in the idle moments after loading
SPARE.push(()=>{ W.survey(3); return !W.ready; });
LOOK.report&&(LOOK.report.haunts={scenes:Object.keys(S).length,species:Object.keys(H.make).length});
if(window.EMBER)window.EMBER.haunts=H;
