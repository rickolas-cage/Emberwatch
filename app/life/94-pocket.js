// ---- rooms cut out of the sky --------------------------------------------------------------
// Anything too big or too strange for the street stands far out past the
// houses' rooms, one plot each. The city sees it as a room with a door, so its own
// prompt and its own way out hold, and things in it can be fought.
// Pocket.make takes an id, a plot number, a name, a width, depth and height, and what
// to do on building, entering, each frame and leaving. It hands back go and out.
// In build, R takes places measured from the middle of the room, floor at 0.
const Pocket=(()=>{
  const {M,mat,box,cyl}=Prop, all={}; let busy=false;
  function make(o){
    const CX=2200+o.plot*300, CZ=-1000, Y=()=>P.cellPocket.y, W=o.w, D=o.d, H=o.h||5; let live=false, decked=false, saved=null, field=null, fAt=0, back=null;
    const rec={id:'life-'+o.id,name:o.name,kind:'cell',purpose:o.purpose||'',cx:CX,cz:CZ,w:W,d:D,insideX:CX,insideZ:CZ+D/2-1.6,outsideX:0,outsideZ:0,residents:[],cell:{group:null,folk:[]},cellColliders:[],quietEntry:true};
    const R={rec,w:W,d:D,h:H,get y(){ return Y(); },G:null,data:{},wx:x=>CX+x,wz:z=>CZ+z,lx:()=>player.x-CX,lz:()=>player.z-CZ,
      add:(...m)=>{ m.forEach(q=>R.G.add(q)); return m[0]; },
      // A solid thing: seen and walked into.
      block:(x,z,w,d,h,m=M.stone,y=0,ry=0)=>{ const b=box(w,h,d,m,x,y+h/2,z,ry); R.G.add(b); if(y<1.4)R.stop(x,z,w,d,ry); return b; },
      pillar:(x,z,r=.5,h=H,m=M.stone)=>{ const c=cyl(r*.92,r*1.08,h,9,m,x,h/2,z); R.G.add(c); rec.cellColliders.push({x:CX+x,z:CZ+z,r}); return c; },
      // Only walked into.
      stop:(x,z,w,d,ry=0)=>{ rec.cellColliders.push({box:true,x:CX+x,z:CZ+z,hw:w/2,hd:d/2,co:Math.cos(ry),si:Math.sin(ry),r:0}); return rec.cellColliders[rec.cellColliders.length-1]; },
      unstop:c=>{ const i=rec.cellColliders.indexOf(c); if(i>=0)rec.cellColliders.splice(i,1); fAt=0; },
      lamp:(color,power,range,x,y,z)=>Prop.lamp(R.G,color,power,range,x,y,z),
      foe:(k,x,z,q={})=>Foes.spawn({k,x:CX+x,z:CZ+z,arena:o.id,...q}) };
    const free=(x,z,r=.32)=>Math.abs(x-CX)<W/2-r&&Math.abs(z-CZ)<D/2-r&&!rec.cellColliders.some(c=>P.colliderContains(c,x,z,r));
    function sight(a,b,c,d){ const n=Math.ceil(Math.hypot(c-a,d-b)/.5); for(let i=1;i<n;i++){ const k=i/n; if(rec.cellColliders.some(q=>P.colliderContains(q,a+(c-a)*k,b+(d-b)*k,0)))return false; } return true; }
    // The way to the player, flooded over the floor twice a second.
    const T=.8, NX=Math.ceil(W/T), NZ=Math.ceil(D/T), px=i=>CX-W/2+(i+.5)*T, pz=j=>CZ-D/2+(j+.5)*T;
    function flood(){ field=new Int16Array(NX*NZ).fill(-1); const at=(x,z)=>[Math.floor((x-CX+W/2)/T),Math.floor((z-CZ+D/2)/T)], q=[at(player.x,player.z)]; const [a,b]=q[0]; if(a<0||b<0||a>=NX||b>=NZ)return; field[b*NX+a]=0; for(let i=0;i<q.length;i++){ const [u,v]=q[i], k=field[v*NX+u]; for(const [dx,dz] of [[1,0],[-1,0],[0,1],[0,-1]]){ const m=u+dx,n=v+dz; if(m<0||n<0||m>=NX||n>=NZ||field[n*NX+m]>=0||!free(px(m),pz(n),.34))continue; field[n*NX+m]=k+1; q.push([m,n]); } } }
    function toward(x,z){ if(!field||P.now()-fAt>.5){ fAt=P.now(); flood(); } const a=Math.floor((x-CX+W/2)/T), b=Math.floor((z-CZ+D/2)/T); let best=null, bv=field[b*NX+a]; if(bv===undefined||bv<0)bv=1e9; for(const [dx,dz] of [[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]]){ const m=a+dx,n=b+dz; if(m<0||n<0||m>=NX||n>=NZ)continue; const v=field[n*NX+m]; if(v>=0&&v<bv){ bv=v; best=[px(m),pz(n)]; } } return best; }
    function put(){ R.G=new THREE.Group(); R.G.position.set(CX,Y(),CZ); rec.cell.group=R.G; rec.cellColliders.length=0; R.data={}; R.stop(0,-D/2-.25,W+1,.5); R.stop(0,D/2+.25,W+1,.5); R.stop(-W/2-.25,0,.5,D+1); R.stop(W/2+.25,0,.5,D+1);
      if(o.walls!==false)R.add(P.hooks.rooms.hold({w:W,d:D,h:H,wall:o.wall||M.stone,floor:o.floor||M.stone,roof:o.roof||M.dark,hue:o.hue,seed:o.plot*37}));      // app/look/57
      else { if(o.floor!==false)R.add(box(W,.2,D,o.floor||M.stone,0,-.1,0)); if(o.roof!==false)R.add(box(W+1,.2,D+1,o.roof||M.dark,0,H+.1,0)); } scene.add(R.G); o.build&&o.build(R); }
    function wipe(){ Foes.clear(o.id); Task.cancel(); if(!R.G)return; const G=R.G; scene.remove(G); G.traverse(m=>{ if(m.isLight){ m.intensity=0; m.visible=false; } if(m.geometry)m.geometry.dispose(); if(m.isInstancedMesh)m.dispose(); }); P.dropLamps(G); R.G=null; rec.cell.group=null; field=null; }
    // back: where in the street the way out leads. at: where in the room you arrive.
    function go(q={}){ if(busy||live)return false; busy=true; UI.fade(()=>{ busy=false; if(!on()&&!o.anyone)return; const r=P.interior(); back=q.back||(r?[r.outsideX,r.outsideZ]:[player.x,player.z]); for(const id in all)if(all[id].active())all[id].end('moved'); if(Under.active())Under.end(); rec.outsideX=back[0]; rec.outsideZ=back[1]; rec.wardX=r?r.wardX??r.outsideX:back[0]; rec.wardZ=r?r.wardZ??r.outsideZ:back[1]; live=true; if(!E.doors.includes(rec))E.doors.push(rec); if(!decked&&o.baseDeck!==false){ P.addDeck(rec.id,CX,CZ,0,W/2+.5,D/2+.5,Y()); decked=true; }
        saved={fog:scene.fog.color.getHex(),dens:scene.fog.density,bg:scene.background?.getHex?.()}; Toller.away(); Foes.clear('street'); Street.finish(); put(); const [lx,lz]=q.at||[0,D/2-1.6]; rec.insideX=CX+lx; rec.insideZ=CZ+lz; Move.to(CX+lx,CZ+lz); player.y=Y(); P.syncInterior();      // now, and not after the next step: with a key held, that step is taken at the map's edge
        E.look(q.yaw??Math.atan2(lx,lz),0); fogged(); o.enter&&o.enter(R,q); },()=>{ busy=false; }); return true; }
    const fogged=()=>{ if(o.fog!==undefined)scene.fog.color.setHex(o.fog); if(o.density!==undefined)scene.fog.density=o.density; if(o.sky!==undefined)scene.background?.setHex?.(o.sky); };
    // Taken down without going anywhere: a death, or having walked out by the door.
    function end(why){ if(!live)return; live=false; o.leave&&o.leave(R,why); wipe(); const i=E.doors.indexOf(rec); if(i>=0)E.doors.splice(i,1); if(saved){ scene.fog.color.setHex(saved.fog); scene.fog.density=saved.dens; if(saved.bg!==undefined)scene.background.setHex(saved.bg); saved=null; } HUD.hint(null); L.save(); }
    function out(to){ if(!live||busy)return; busy=true; UI.fade(()=>{ busy=false; const b=to||back; end('out'); if(b)Move.to(...b); },()=>{ busy=false; }); }
    function tick(t,dt){ if(!live||busy)return; if(P.interior()!==rec){ if(Math.abs(player.x-CX)<W&&Math.abs(player.z-CZ)<D&&player.y>Y()-20)return; end('door'); return; } fogged(); o.tick&&o.tick(t,dt,R); }
    const api={id:o.id,rec,R,go,out,end,active:()=>live,free,sight,tick,get back(){ return back; }}; all[o.id]=api; Arenas.add(o.id,{free,sight,toward,floor:Y,active:()=>live,dark:()=>!!(o.dark&&o.dark(R))}); return api; }
  // Whoever is still standing in it when it goes is put back in the street.
  Ext.clear.push(why=>{ for(const id in all)if(all[id].active()){ const R=all[id].R, b=all[id].back; all[id].end(why); if(b&&Math.abs(R.lx())<R.w&&Math.abs(R.lz())<R.d)Move.to(...b); } }); Ext.busy.push(()=>Object.values(all).some(a=>a.active()));
  P.hooks.frame.push((t,dt)=>{ if(on())for(const id in all)all[id].tick(t,dt); });
  return {make,all};
})();
