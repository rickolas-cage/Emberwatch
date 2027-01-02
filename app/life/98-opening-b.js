// ---- the shots, one after another ------------------------------------------------------------------
// Each has a length, somewhere for the body to stand (the city lights its lamps
// and turns out its people round the player), what the camera does and what
// happens in front of it. k runs 0 to 1 over the shot, q is seconds into it.
(()=>{
  const O=Opening, {Snd,ease,span,mix,mix3,lit,calm}=O, ground=(x,z)=>P.surfaceAt(x,z);
  // Where you walk, and where that stops.
  const roadZ=q=>q<8.6?452-2.55*q:mix(452-2.55*8.6,429.2,ease((q-8.6)/.9)), ROAD_X=.5, FALL=12.5;
  const SHOTS={
    // The last of the road. You look back, and there is nothing there.
    road:{secs:19,in_:2.2,out:.7,rain:true,stand:()=>[ROAD_X,428],
      draw(q,k,t){ const z=roadZ(q), walk=calm?.3:1-ease((q-8.4)/1.1), gy=ground(ROAD_X,z), st=q*5.4, bob=Math.abs(Math.sin(st))*.055*walk; const back=ease((q-8.9)/1.0)*(1-ease((q-10.6)/.62)), yaw=Math.PI*.985*back+Math.sin(q*.7)*.045*(1-back), pitch=.09*(1-back)-.02+.17*ease((q-10.7)/.6)+Math.sin(st*.5)*.008*walk;
        const down=ease((q-FALL)/.78), settle=q>FALL+.78?Math.exp(-(q-FALL-.78)*5)*Math.sin((q-FALL)*17)*.03:0, p=[ROAD_X+Math.sin(st*.5)*.03*walk+.5*down,gy+mix(1.62+bob,.27+settle,down*down),z-.35*down];
        // Upright, then on one cheek with the gate the wrong way up.
        const eye=O.ahead(p,yaw,pitch), low=[p[0]-.4,gy+1.15,p[2]-12]; O.look(p,mix3(eye,low,down),(calm?.5:1.28)*down+Math.sin(st*.5)*.006*walk,mix(62,54,down));
        const A=O.cast, H=A.hand, out=q>10.45, f=[p[0]+Math.cos(yaw)*.42-Math.sin(yaw)*.72,p[1]-.34+bob*.6,p[2]-Math.sin(yaw)*.42-Math.cos(yaw)*.72]; H.visible=true; if(down<=.02){ H.position.set(...f); H.rotation.set(Math.sin(st*.5)*.12*walk,yaw,Math.sin(st)*.05*walk); } else { const y=ground(ROAD_X+1.5,z-2.4); H.position.set(mix(f[0],ROAD_X+1.5,down),mix(f[1],y+.13,down),mix(f[2],z-2.4,down)); H.rotation.set(1.5*down,.6,.2); }
        H.children[0].visible=!out; A.l2.intensity=out?0:.7*A.l2.userData.lampScale*(.92+.08*Math.sin(t*13)); A.l1.intensity=0;
        // In front of you, when you turn round again. Then, when it has done, going home.
        if(q>10.5){ const go=Math.max(0,q-FALL-1.5), bz=z-2.75-go*3.1-ease((q-FALL)/.8)*.25; O.tolls(ROAD_X+.12-ease(go/2)*1.0,bz,go>.05?Math.PI*ease(go*1.3):0,t,{ring:O.strokes(q,[11.55,12.15,15.0,16.3,17.6]),nod:.34*(1-ease(go)),lift:.75*ease((q-11.9)/.55)*(1-down),reach:q>11.9&&q<FALL+1?1.3*ease((q-11.9)/.5)*(1-ease((q-FALL)/.7)):0}); }
        O.show(O.vig,Math.max(.35*back,q>11?.45:0,.85*ease((q-15.6)/3))); if(q>FALL&&q<FALL+.2)O.show(O.black,.92); },
      cues:[[8.15,()=>O.bellAt(.6,440,.34)],[10.3,()=>O.bellAt(.6,420,.5)],[10.45,()=>Snd.play('latch')],[11.0,()=>Snd.play('heart',.7)],[11.55,()=>O.bellAt(.6,427,.7)],[11.9,()=>Snd.play('heart',1)],[12.15,()=>O.bellAt(.6,427,.85)],[FALL,()=>Snd.play('fall')],[13.6,()=>Snd.play('heart',.8)],[14.2,()=>Snd.play('breath')],[15,()=>O.bellAt(0,422,.4)],[15.3,()=>Snd.play('heart',.55)],[16.3,()=>O.bellAt(0,416,.3)],[17.1,()=>Snd.play('heart',.3)],[17.6,()=>O.bellAt(0,411,.2)],...[...Array(15)].map((_,i)=>[.45+i*.582,()=>Snd.play('step')])],
      drone:[[0,[55,82.4,110,164.8],.05,4],[10.4,[52,55,104,110],.085,.8],[13.4,[49,73.4,98,147],.04,3]] },
    // Somebody is sent for. Then up, until all of it is in the window.
    rise:{secs:8.6,in_:.9,out:.6,rain:true,fog:k=>mix(1,.24,ease(k*1.3)),stand:k=>k<.5?[0,430]:[0,424],
      draw(q,k,t){ const u=ease((q-.6)/7.4), p=[mix(3.2,-9,u),mix(3.7,41,u*u*.55+u*.45),mix(435.6,452,u)], to=[mix(-1.5,3,u),mix(-.4,37,ease((q-1.2)/6.4)),mix(423,60,u)]; O.look(p,to,0,mix(46,52,u));
        const A=O.cast, y=A.you; A.hand.visible=true; A.hand.children[0].visible=false; A.hand.position.set(ROAD_X+1.9,ground(2,424.6)+.13,424.6); A.hand.rotation.set(1.5,.6,.2); Figures.put(y,ROAD_X+.2,ground(.7,427)+.2,427,.5); y.g.rotation.set(1.52,.5,0,'YXZ'); y.parts.leftArm.rotation.x=-2.3; y.parts.rightArm.rotation.x=-.5; y.parts.leftKnee.rotation.x=.5;
        const gone=Math.min(9.2,q*2.5), z=409+gone; O.haul(-.7,z,0,gone,1-ease((q-3.3)/.5),t); O.show(O.vig,.25); lamps(t); },
      cues:[[.4,()=>Snd.play('wheel',{x:-.7,z:411})],[1.2,()=>Snd.play('wheel',{x:-.7,z:413})],[2.1,()=>Snd.play('wheel',{x:-.7,z:415})],[3.4,()=>Snd.play('bump',{x:-.7,z:418})]], drone:[[0,[49,73.4,98,146.8],.05,1],[3,[65.4,98,130.8,196],.12,3]] },
    // In at the gate, by the front, for once.
    gate:{secs:7,in_:.6,out:.5,rain:true,stand:()=>[0,398],
      draw(q,k,t){ const z=399.5-q*1.55, cx=mix(2.3,1.5,ease(k)), cz=mix(406.4,400.4,ease(k*.92+.04)); O.look([cx,ground(cx,cz)+mix(.62,.78,k),cz],[mix(-.4,-.2,k),mix(1.9,2.6,k),380],0,50); O.haul(-.35,z,Math.PI,q*1.55,1,t); O.show(O.vig,.3); lamps(t); },
      cues:[.2,1.0,1.9,2.8,3.7,4.6,5.5,6.3].map((s,i)=>[s,()=>Snd.play(i===4?'bump':'wheel',{x:0,z:399-s*1.55})]), drone:[[0,[58.3,87.3,116.5,174.6],.08,1.5]] },
    // The other one who is out at this hour.
    street:{secs:9,in_:.6,out:.12,rain:true,stand:()=>[0,350],
      draw(q,k,t){ O.look([mix(-3.5,-3.0,ease(k)),mix(1.25,1.12,k),mix(365,361.4,ease(k))],[mix(1.4,.5,ease(k)),mix(2.7,2.5,k),mix(306,332,ease(k))],0,mix(46,42,ease(k))); O.haul(3.35,350.4,Math.PI-.06,.4+Math.min(q,.9)*1.1,1-ease((q-.5)/.7),t,ease((q-.7)/.8));
        const go=Math.min(q,7.3), z=330+go*2.9, stop=ease((q-7.0)/.5); O.tolls(-.45,z,mix(0,-.22,stop),t,{ring:O.strokes(q,[.6,1.7,3.1,3.9,5.4,6.6,8.35]),turn:-.5*ease((q-7.5)/.5),nod:mix(.05,.3,stop),reach:0}); O.show(O.vig,.3+.4*ease((q-7)/1.6)); lamps(t); },
      cues:[[.1,()=>Snd.play('wheel',{x:3,z:351})],[.8,()=>Snd.play('bump',{x:3,z:350})],...[.6,1.7,3.1,3.9,5.4,6.6].map(s=>[s,()=>O.bellAt(-.4,330+s*2.9,.42+s*.05)]),[7.6,()=>Snd.play('heart',.8)],[8.35,()=>O.bellAt(-1.5,358,.95)]], drone:[[0,[52,55,104,155.6],.06,1],[6.8,[51.9,55,58.3,103.8],.11,1]] },
    // Goods inward.
    assay:{secs:7.6,in_:.6,out:.7,rain:true,stand:k=>k<.28?[-265,-100.5]:[-270.7,-102.3],
      draw(q,k,t){ O.look([mix(-264.5,-266.0,ease(k)),mix(1.5,1.66,k),mix(-99.5,-100.2,ease(k))],[mix(-276,-272.4,ease(k*1.2)),mix(1.6,1.75,k),mix(-101.6,-103.4,ease(k))],0,mix(52,45,ease(k)));
        const d=9.4*ease(Math.min(1,q/6)*.94+.03), x=-284.6+d, z=-99.4-ease((x+278)/5)*.9, yaw=Math.PI/2+.32*ease((x+279)/4)*(1-ease((x+275.6)/1.4)*.4); O.haul(x,z,yaw,d,1-ease((q-5.1)/.8),t); const v=O.clerk(), open=ease((q-3.2)/.8); if(q>3.15){ Figures.put(v,-271.9,.06,-104.5+open*.45,-.6); v.parts.rightArm.rotation.x=-.9*open; v.parts.leftArm.rotation.x=-.25; v.parts.headPivot.rotation.x=.12; } else v.g.visible=false; O.show(O.vig,.3); lamps(t); },
      cues:[[.2,()=>Snd.play('wheel',{x:-283,z:-99})],[1.1,()=>Snd.play('wheel',{x:-281,z:-99})],[2.1,()=>Snd.play('wheel',{x:-279,z:-99})],[3.1,()=>Snd.play('latch',{x:-271.6,z:-104})],[3.4,()=>Snd.play('wheel',{x:-277,z:-99})],[5.2,()=>Snd.play('bump',{x:-275,z:-100})]], drone:[[0,[49,73.4,98,123.5],.07,1.5],[5.5,[49,73.4,98,146.8],.03,2]] },
    // Dark, and somebody is sewing.
    needle:{secs:6.7,in_:.01,out:.01,dark:true,stand:()=>[-271.6,-108.4],
      draw(q){ O.look([-271.6,1.2,-108.4],[-271.6,1.2,-112],0,50); O.show(O.seam,lit(q,.2,6.5,.5,.4)); O.sew(q-.3); }, cues:[...Array(O.HOLES)].map((_,i)=>[.36+i*O.STITCH,()=>Snd.play('needle')]), drone:[[0,[49,73.4,98,146.8],0,.5]] },
    // Somebody else, later on. The same road.
    again:{secs:4.2,in_:.8,out:.6,rain:true,stand:()=>[ROAD_X,428], draw(q,k,t){ const y=ground(1,429); O.look([1,y+.27,428.9],[.6,y+1.15,417],calm?.5:1.28,54); const go=1.5+q; O.tolls(-.4,426.2-go*2.6,Math.PI,t,{ring:O.strokes(q,[.5,1.8,3.1])}); O.cast.hand.visible=true; O.cast.hand.children[0].visible=false; O.cast.hand.position.set(2.1,ground(2,426)+.13,426.2); O.cast.hand.rotation.set(1.5,.6,.2); O.show(O.vig,.45+.4*k); },
      cues:[[.2,()=>Snd.play('fall')],[.5,()=>O.bellAt(0,422,.5)],[1.8,()=>O.bellAt(0,418,.36)],[3.1,()=>O.bellAt(0,414,.24)]], drone:[[0,[49,73.4,98,147],.05,1]] },
    stitch:{secs:1.9,in_:.01,out:.01,dark:true,stand:()=>[-271.6,-108.4], draw(q){ O.look([-271.6,1.2,-108.4],[-271.6,1.2,-112],0,50); O.show(O.seam,lit(q,.05,1.85,.2,.2)); O.sew(q*2.4+.4); }, cues:[[.1,()=>Snd.play('needle')],[.6,()=>Snd.play('needle')],[1.1,()=>Snd.play('needle')]], drone:[[0,[49,73.4,98,147],0,.3]] }
  };
  const lamps=t=>{ const A=O.cast; A.l1.intensity=.4*A.l1.userData.lampScale*(.93+.07*Math.sin(t*11)); A.l2.intensity=0; };
  // What is written over them: which shot, from, to, the line, and the smaller line.
  const LONG=['road','rise','gate','street','assay','needle'], SHORT=['again','stitch'];
  const CARDS={
    road:[[1.2,4.9,'The north road','In the rain, after the last bell.'],[5.7,8.3,'You were nearly there.',''],[14.3,18.6,'You died.','Nobody saw what it was. Three people said so.']],
    rise:[[.7,3.4,'It happens.','There is a firm that sees to it.'],[4.3,8.3,'Vaneth','It is always night here. You get used to it, or you do not.','op-name']],
    gate:[[.9,6.5,'Two men were sent for you.','They are paid by the stone.','op-right']],
    street:[[.8,3.9,'After the last bell, one thing walks.',''],[4.3,7.5,'The men do not look at it.','That is the whole of the training.']],
    assay:[[.7,6.9,'The Cold Assay buys what the road leaves.','Now and then it puts some of it back.','op-right']],
    needle:[[.7,2.2,'','“Hold the lamp.”','op-low'],[2.6,4.2,'','“Is that bit theirs?”','op-low'],[4.7,6.3,'','“It is now.”','op-low']],
    again:[[.3,3.9,'Someone else dies on the north road.','The same rain.']], stitch:[[.1,1.8,'','“Use the same thread.”','op-low']]
  };
  // The clerk of the Assay is the same man who stands in his hall.
  O.clerk=()=>{ const V=VENUES.assay; const q=Venues.at.assay; return q.f||(q.f=Figures.make(V.name,V)); };
  const clerkHome=()=>{ const q=Venues.at.assay, f=O.clerk(), p=f.parts; for(const a of ['leftArm','rightArm','headPivot'])p[a].rotation.set(0,0,0); f.g.rotation.set(0,0,0); Figures.put(f,q.x,P.surfaceAt(q.x,q.z),q.z,Math.atan2(q.rec.insideX-q.x,q.rec.insideZ-q.z)); f.g.visible=P.interior()===q.rec&&on(); };

  // ---- running it
  let run=null, saved=null; const now=()=>performance.now();
  function lend(){ if(saved)return; saved={rain:P.canon.rain?.forced,fog:scene.fog.density}; document.body.classList.add('op-run'); P.clearKeys(); document.exitPointerLock?.(); }
  // Everything that was borrowed goes back as it was.
  function giveBack(){ if(!saved)return; if(P.canon.rain)P.canon.rain.forced=saved.rain; scene.fog.density=saved.fog; if(saved.sky)P.holdSky?.(null); saved=null; document.body.classList.remove('op-run'); document.querySelector('#gameToast')?.classList.remove('show'); O.show(O.stage.querySelector('.op-foot i'),0); O.say_(null); for(const e of [O.vig,O.black,O.seam,O.lids,O.bill])O.show(e,0); O.bars(0); O.blur(0); O.strike(); O.candle(false); E.lens(0); cam.rotation.set(P.pitch(),P.yaw(),0); P.clearKeys(); }
  const cam=E.camera;
  // name: long or short. then: what to do when it is over, however it ends.
  O.film=(name,then,quiet)=>{ if(run)return false; lend(); O.troupe(); O.light(); const list=name==='short'?SHORT:LONG; let at=0; const cut=list.map(id=>{ const s={id,at,...SHOTS[id]}; at+=s.secs; s.fired=0; s.score=0; s.cues=s.cues.slice().sort((a,b)=>a[0]-b[0]); return s; }); run={kind:'film',t:0,last:now(),cut,secs:at,i:-1,then,quiet,since:now()}; if(P.canon.rain){ P.canon.rain.forced=1; P.canon.rain.level=Math.max(P.canon.rain.level,.8); } if(!quiet)E.setWatch('still'); else if(P.holdSky){ saved.sky=true; P.holdSky('still'); } O.show(O.black,1); O.bars(0); film(0); return true; };
  function endFilm(cut){ const r=run; if(!r||r.kind!=='film')return; run=null; back(); Snd.hush(cut?.06:.5); O.say_(null); O.show(O.seam,0); O.show(O.vig,0); for(const g of O.cast.all)g.visible=false; O.cast.l1.intensity=O.cast.l2.intensity=0; O.clerk().g.visible=false; const f=r.then; if(r.quiet){ giveBack(); f&&f(); } else { O.show(O.black,1); f&&f(); if(!run)giveBack(); } }
  function film(d){ const r=run; if(!r.hold)r.t+=d; const t=r.t; if(t>=r.secs){ endFilm(false); return; }
    let i=r.cut.findIndex(s=>t<s.at+s.secs); if(i<0)i=r.cut.length-1; const s=r.cut[i], q=t-s.at, k=q/s.secs; if(i!==r.i){ r.i=i; for(const g of O.cast.all)g.visible=false; O.clerk().g.visible=false; O.show(O.seam,0); O.show(O.vig,0); }
    const [x,z]=s.stand(k); if(player.x!==x||player.z!==z)Move.to(x,z); player.vy=0; scene.fog.density=saved.fog*(s.fog?s.fog(k):1);
    O.show(O.black,s.dark?1:Math.max(1-ease(q/s.in_),1-ease((s.secs-q)/s.out))); s.draw(q,k,t); clearOf(s); const c=cam.position; O.rainAt(t,c.x,c.y,c.z,!!s.rain);
    let line=null, v=0; for(const w of CARDS[s.id]||[])if(q>w[0]&&q<w[1]){ line=w.o||(w.o={big:w[2],small:w[3],cls:w[4]}); v=lit(q,w[0],w[1],line.cls==='op-low'?.3:.8,line.cls==='op-low'?.3:.6); } O.say_(line,v); O.bars(ease(t/1.4)); O.show(O.hintEl,t>1.6?.62*ease((t-1.6)/.8)*(t>9?1-ease((t-9)/2)*.55:1):0);
    if(!r.hold){ while(s.fired<s.cues.length&&s.cues[s.fired][0]<=q)s.cues[s.fired++][1](); while(s.score<s.drone.length&&s.drone[s.score][0]<=q){ const [,n,lv,sec]=s.drone[s.score++]; Snd.drone(n,lv,sec); } } }
  // Anybody still on their way home keeps out of the picture's way.
  const aside=new Set(), back=()=>{ for(const v of aside)v.g.visible=!v.indoors; aside.clear(); };
  function clearOf(s){ back(); if(!s.rain)return; const A=O.cast, a=[A.cart,A.bell.g].filter(g=>g.visible), c=cam.position; for(const v of E.villagers){ const g=v.g.position; if(!v.g.visible||Math.abs(g.x-c.x)>70||Math.abs(g.z-c.z)>70)continue; if(Math.hypot(g.x-c.x,g.z-c.z)<5.5||a.some(o=>Math.hypot(g.x-o.position.x,g.z-o.position.z)<4.2)){ v.g.visible=false; aside.add(v); } } }

  // ---- waking up. You are on the long table. It is not your first time on a table.
  const HEAD=[-271.72,1.16,-110.2], BY=[-270.35,-111.35], STAND=[-269.7,-108.7], OUT_YAW=Math.PI-.42;
  // how: undefined after the film, 'quick' for somebody who would rather not watch it.
  O.wake=how=>{ lend(); if(saved){ scene.fog.density=saved.fog; if(P.canon.rain)P.canon.rain.forced=saved.rain; } S.opening.begun=1; const rec=World.halls['The Cold Assay'].rec; Move.to(...STAND); E.look(OUT_YAW,0); run={kind:'wake',t:how==='quick'?2.2:0,last:now(),phase:'open',rec,bars:how==='quick'?0:1}; O.show(O.black,0); O.show(O.hintEl,0); O.candle(true); Snd.play('breath'); if(how==='quick')form(true); wake(0); };
  // What was under the sheet on it was you.
  function wake(d){ const r=run; if(!r.hold)r.t+=d; const t=r.t, f=O.clerk(), p=f.parts; if(P.interior()!==r.rec&&t>4){ done(); return; } player.x=STAND[0]; player.z=STAND[1]; player.vy=0;
    // He comes in over you from the side, looks, and then stands back up with the paper.
    const lean=ease((t-1.5)/1.0)*(1-.55*ease((t-3.9)/1.1)), hold=ease((t-4.2)/.7); if(r.phase!=='up'){ Figures.put(f,BY[0]-lean*.34,P.surfaceAt(...BY),BY[1]+lean*.12,Math.atan2(HEAD[0]-BY[0],HEAD[2]-BY[1])); f.g.rotation.order='YXZ'; f.g.rotation.x=.42*lean+.05; p.headPivot.rotation.x=.3+.3*lean; p.headPivot.rotation.z=Math.sin(t*.7)*.05; p.leftArm.rotation.x=-.2-.55*lean; p.rightArm.rotation.x=-1.15*hold-.35*lean+Math.sin(t*1.1)*.02; f.g.visible=true; }
    const breath=Math.sin(t*1.5)*.012, shut=t<3.4?[span(t,.35,1.0)*.35*(1-ease((t-1.15)/.3)),ease((t-1.75)/1.0)]:[0,1], face=[f.g.position.x,1.72-lean*.22,f.g.position.z], up=[HEAD[0]+.25,4.2,HEAD[2]-1.7], toFace=ease((t-2.0)/1.6);
    const lie=[HEAD[0],HEAD[1]+breath,HEAD[2]], eye=mix3(up,[mix(HEAD[0],face[0],.8),face[1]-.12-.36*ease((t-3.5)/1.3),mix(HEAD[2],face[2],.8)],toFace);
    if(r.phase==='up'){ r.up=(r.up||0)+d; const u=ease(r.up/2.3), a=P.surfaceAt(...STAND)+E.CONFIG.eyeHeight, mid=[mix(HEAD[0],STAND[0],u),mix(HEAD[1],a,ease(r.up/1.5)),mix(HEAD[2],STAND[1],u)], look=O.ahead([STAND[0],a,STAND[1]],OUT_YAW,0); O.look(mid,mix3(eye,look,u),.1*(1-ease(r.up/1.2)),mix(56,E.CONFIG.fov,u)); O.eyes(1); O.blur(0); O.bars(1-ease((r.up-.6)/1.4)); O.show(O.vig,.35*(1-u)); clerkBack(f,r.up); if(r.up>=2.35)done(); return; }
    O.look(lie,eye,calm?0:.1*(1-toFace*.4),56); O.eyes(Math.max(...shut)); O.blur(calm?0:5*(1-ease((t-1.9)/1.7))); O.bars(r.bars?1:ease((t-2.2)/.8)); O.show(O.vig,.35); if(r.phase==='open'&&t>=3.5)form(true); if(r.phase==='form'&&!UI.isOpen('opening'))done(); }
  const clerkBack=(f,u)=>{ const q=Venues.at.assay, k=ease(u/2.3), x=mix(BY[0],q.x+1.4,k), z=mix(BY[1],q.z+.6,k); Figures.put(f,x,P.surfaceAt(x,z),z,Math.atan2(q.x+1.4-BY[0],q.z+.6-BY[1])); f.g.rotation.x=0; Figures.stride(f,u*7,(1-ease((u-1.7)/.5))*.8); f.parts.headPivot.rotation.set(.1,0,0); };
  function done(){ const r=run; run=null; UI.panel.classList.remove('op-form'); Snd.hush(1.2); giveBack(); if(r.kind==='wake'){ clerkHome(); if(on()){ Move.to(...STAND); E.look(OUT_YAW,0); HUD.title('Day '+S.day,S.debt.amt>0?'You owe '+L.money(S.debt.amt)+'.':''); O.begun?.(); L.save(); } } }

  // ---- the form. Four boxes, and most of them are filled in already.
  let ex=null; const T=L.opening, say=s=>'<p class="op-say">'+s+'</p>';
  const paper=()=>{ const o=T.O(), rows=T.BILL.concat(o.past==='books'?[['As between colleagues',-90]]:[],o.terms==='time'?[['Longer',60]]:[],o.terms==='flesh'?[['Sundry flesh, credited',-140]]:[]), n=v=>(v<0?'−':'')+Math.abs(v); return '<h5>The Cold Assay</h5><small>to a traveller, for getting up again</small><table>'+rows.map(([a,v],i)=>'<tr'+(i>=T.BILL.length?' class="new"':'')+'><td>'+a+'</td><td>'+n(v)+'</td></tr>').join('')+'<tr class="sum"><td>Cinders</td><td>'+rows.reduce((s,q)=>s+q[1],0)+'</td></tr></table>'; };
  const STEPS={
    hello:()=>[S.heir?'“Another one. Same road, same cart. Do not get up.” He holds a paper where you can see it. “Vole. I am the clerk. This is for the thread.”':'“Do not get up. People get up, and then there is the rug.” He holds a paper where you can see it. “Vole. I am the clerk here. You died, and that has been seen to. This is for the thread.”',
      [['“I did not ask for this.”','','“No. That is on the second page, under Consent, Presumed.”'],['“Nine hundred?”','','“It was a long night. You had come undone in several places, and one of them was not listed.”'],['“Who found me?”','','“Two men with a cart. They are paid by the stone, so you might thank the rain. You were heavier wet.”']].map(c=>({t:c[0],go(){ ex.said=c[2]; ex.at=T.O().past?'terms':'past'; }}))],
    past:()=>[(ex.said?ex.said+' He turns the page. ':'')+'“For the form. What were you, before?”',Object.keys(T.PASTS).map(id=>{ const p=T.PASTS[id]; return {t:p.ask,good:p.good,bad:p.bad,go(){ T.past(id); ex.said=p.say; ex.at=T.O().terms?'leave':'terms'; }}; })],
    terms:()=>[(ex.said?ex.said+'</p><p class="op-say">':'')+'“It is '+L.money(S.debt.amt)+'. The first reckoning is on day '+S.debt.due+', and we like to see '+L.debt.least()+' of it. Can you pay?”',Object.keys(T.TERMS).map(id=>{ const q=T.TERMS[id]; return {t:q.ask,note:q.note,go(){ T.terms(id); ex.said=q.say; ex.at='leave'; }}; })],
    leave:()=>[(ex.said||'')+' He blots it. “There is work chalked up in the taverns. After the last bell, be indoors. Shall I write down where things are?”',[{t:'“Write it down.”',note:'A short list of first things, one at a time.',go(){ T.guide(); ex.at=null; }},{t:'“I know the city.”',note:'No list. Something to try next, if you ever want it.',go(){ T.know(); ex.at=null; }}]]
  };
  function form(scene_){ if(!UI.acts.opsay)UI.acts.opsay=i=>choose(+i); const o=T.O(); ex={at:scene_?'hello':'past',said:'',scene:scene_,since:now()}; if(ex.at==='past'&&o.past)return; if(run?.kind==='wake')run.phase='form';
    UI.open({id:'opening',small:true,locked:!!scene_,title:'Clerk Ansgar Vole',sub:scene_?'The Cold Assay':'He has kept the form.',body:()=>{ const [t,c]=STEPS[ex.at](); return say(t)+'<div class="op-picks">'+c.map((q,i)=>'<button type="button" class="lb wide" data-do="opsay" data-a="'+i+'"><kbd>'+(i+1)+'</kbd><span>'+q.t+(q.good||q.bad||q.note?'<small>'+(q.good?'<em class="up">'+q.good+'</em> ':'')+(q.bad?'<em class="down">'+q.bad+'</em>':'')+(q.note||'')+'</small>':'')+'</span></button>').join('')+'</div>'; },
      after:()=>{ if(ex.scene){ if(['hello','terms','leave'].includes(ex.at)){ O.bill.innerHTML=paper(); O.bill.classList.add('on'); O.show(O.bill,1); } else { O.bill.classList.remove('on'); O.show(O.bill,0); } } },
      key:e=>{ const m=/^(?:Digit|Numpad)([1-9])$/.exec(e.code); if(m){ if(!e.repeat)choose(m[1]-1); return true; } if(e.code==='Escape'){ if(ex.scene)leave(); else return false; return true; } return !!ex.scene&&!/^F\d/.test(e.code)&&!e.ctrlKey&&!e.metaKey&&e.code!=='Tab'&&e.code!=='Enter'&&e.code!=='Space'; },
      closed:()=>{ UI.panel.classList.remove('op-form'); const r=run; if(r?.kind==='wake'&&!ex?.answered)done(); ex=null; }});
    if(scene_)UI.panel.classList.add('op-form'); Snd.play('slip'); }
  function choose(i){ if(!ex||!ex.at||now()-ex.since<300)return; const c=STEPS[ex.at]()[1][i]; if(!c)return; ex.since=now(); c.go(); Snd.play('slip'); if(!ex.at)leave(); else UI.draw(true); }
  // Up, by the ordinary way: he takes the lamp with him.
  function leave(){ const r=run; ex.answered=true; UI.close(true); O.show(O.bill,0); if(r?.kind==='wake'){ r.phase='up'; r.up=0; Snd.play('breath'); } }
  O.form=()=>form(false);
  O.step=()=>{ if(!run)return; const n=now(), d=Math.min(.25,Math.max(0,(n-run.last)/1000)); run.last=n; if(run.kind==='film')film(d); else wake(d); };
  // Held still at t, for looking at.
  O.hold=t=>{ if(run){ if(t!==null)run.t=t; run.hold=t!==null; } return run&&{t:run.t,secs:run.secs,shots:run.cut?.map(s=>[s.id,s.at,s.secs])}; };
  O.skip=()=>{ if(run?.kind==='film')endFilm(true); else if(run?.kind==='wake'){ if(UI.isOpen('opening'))UI.close(true); else done(); } };
  Object.defineProperty(O,'running',{get:()=>run?run.kind:null});

  // ---- any key. Not the ones people press to do something to the machine.
  let deaf=0; const machine=e=>e.ctrlKey||e.metaKey||e.altKey||/^(F\d+|Shift|Control|Alt|Meta|OS|CapsLock|NumLock|ScrollLock|PrintScreen|Pause|ContextMenu|Audio|Volume|Media|Launch|Browser|Unidentified)/.test(e.code||e.key||'');
  addEventListener('keydown',e=>{ if(!run||UI.isOpen())return; if(machine(e))return; e.preventDefault(); e.stopImmediatePropagation(); if(e.repeat)return; if(run.kind==='film'){ if(now()-run.since>250)O.skip(); } else if(run.phase==='up')done(); else if(run.t<3.4)run.t=3.4; },true);
  for(const type of ['pointerdown','mousedown','touchstart'])addEventListener(type,e=>{ if(!run||UI.isOpen())return; e.preventDefault(); e.stopImmediatePropagation(); if(run.kind==='film'&&now()-run.since>250){ deaf=now()+450; O.skip(); } },{capture:true,passive:false});
  addEventListener('click',e=>{ if(now()<deaf||run&&!UI.isOpen()){ e.preventDefault(); e.stopImmediatePropagation(); } },true);
  P.hooks.overlay.push(()=>!!run); Ext.busy.push(()=>!!run); Ext.clear.push(()=>{ if(run?.kind==='wake')done(); });
  P.hooks.frame.push(()=>O.step()); Ext.out.Opening=O;
})();
