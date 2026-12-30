// ---- Knell, drawn ---------------------------------------------------------------------------
// Every card is cut here, not loaded: a small scene painted in soft light on a grid
// of 144 by 108, and then taken down to ink, colour and paper by a line screen,
// which is what gives them all the look of having come out of one worn block.
const Knell={};
Knell.press=(()=>{
  const AW=144, AH=108, TAU=6.2832;
  const INK={bells:[24,17,30],beetles:[17,22,14],graves:[20,18,34],debt:[32,13,14],trades:[14,20,30],stray:[21,20,24]};
  // ---- the pen
  const mix=(a,b,k)=>{ const p=h=>[parseInt(h.slice(1,3),16),parseInt(h.slice(3,5),16),parseInt(h.slice(5,7),16)], x=p(a), y=p(b); return '#'+x.map((v,i)=>Math.round(v+(y[i]-v)*k).toString(16).padStart(2,'0')).join(''); };
  const dark=(c,k)=>mix(c,'#0c0a10',k), light=(c,k)=>mix(c,'#fff2d2',k);
  const RIM='#120e16';
  function pen(g){
    const Q={g};
    Q.lin=(x0,y0,x1,y1,...s)=>{ const q=g.createLinearGradient(x0,y0,x1,y1); s.forEach((c,i)=>Array.isArray(c)?q.addColorStop(c[0],c[1]):q.addColorStop(i/(s.length-1),c)); return q; };
    Q.rad=(x,y,r0,r1,...s)=>{ const q=g.createRadialGradient(x,y,r0,x,y,r1); s.forEach((c,i)=>Array.isArray(c)?q.addColorStop(c[0],c[1]):q.addColorStop(i/(s.length-1),c)); return q; };
    // A shape from points. A point with four numbers is a curve through the first two.
    Q.path=(pts,shut=true)=>{ g.beginPath(); pts.forEach((p,i)=>i?(p.length===4?g.quadraticCurveTo(...p):p.length===6?g.bezierCurveTo(...p):g.lineTo(p[0],p[1])):g.moveTo(p[0],p[1])); if(shut)g.closePath(); };
    Q.shape=(pts,fill,w=1.3,ink=RIM)=>{ Q.path(pts); if(fill){ g.fillStyle=fill; g.fill(); } if(w){ g.lineWidth=w; g.lineJoin='round'; g.strokeStyle=ink; g.stroke(); } };
    Q.line=(pts,ink=RIM,w=1.2,cap='round')=>{ Q.path(pts,false); g.lineWidth=w; g.lineCap=cap; g.lineJoin='round'; g.strokeStyle=ink; g.stroke(); };
    Q.oval=(x,y,rx,ry,fill,w=1.3,ink=RIM,a=0)=>{ g.beginPath(); g.ellipse(x,y,Math.abs(rx),Math.abs(ry),a,0,TAU); if(fill){ g.fillStyle=fill; g.fill(); } if(w){ g.lineWidth=w; g.strokeStyle=ink; g.stroke(); } };
    Q.box=(x,y,w,h,fill,b=1.3,ink=RIM)=>{ if(fill){ g.fillStyle=fill; g.fillRect(x,y,w,h); } if(b){ g.lineWidth=b; g.strokeStyle=ink; g.strokeRect(x,y,w,h); } };
    Q.at=(x,y,s,a,f)=>{ g.save(); g.translate(x,y); if(a)g.rotate(a); if(Array.isArray(s))g.scale(s[0],s[1]); else if(s!==1)g.scale(s,s); f(Q); g.restore(); };
    Q.clip=(pts,f)=>{ g.save(); Q.path(pts); g.clip(); f(Q); g.restore(); };
    Q.glow=(x,y,r,c,k=.8)=>{ g.save(); g.globalCompositeOperation='lighter'; g.globalAlpha=k; g.fillStyle=Q.rad(x,y,0,r,c,'rgba(0,0,0,0)'); g.fillRect(x-r,y-r,r*2,r*2); g.restore(); };
    Q.shade=(x,y,w,h,c,k)=>{ g.save(); g.globalAlpha=k; g.fillStyle=c; g.fillRect(x,y,w,h); g.restore(); };
    Q.fill=c=>{ g.fillStyle=c; g.fillRect(0,0,AW,AH); };
    return Q;
  }
  // ---- the screen: soft light in, cut lines out
  // way: which way the lines run. 0 is level, 1 is slanted, 2 bends round the middle.
  function cut(src,ink,o={}){
    const w=src.width,h=src.height,g=src.getContext('2d'),im=g.getImageData(0,0,w,h),d=im.data, per=o.per||3, way=o.way||0, wob=o.wob??1.1;
    for(let y=0;y<h;y++)for(let x=0;x<w;x++){ const i=(y*w+x)*4, R=d[i],G=d[i+1],B=d[i+2], l=Math.pow((R*.3+G*.59+B*.11)/255,o.lift||.8);
      let f; if(way===1)f=(y+x*.7+Math.sin(x*.09)*wob)/per; else if(way===2)f=Math.hypot(x-w*(o.cx??.5),(y-h*(o.cy??.5))*1.15)/per; else f=(y+Math.sin(x*.075+y*.02)*wob*1.4+Math.sin(x*.21)*.35)/per;
      const t=Math.abs((f-Math.floor(f))*2-1), g2=((x*.62-y+900)/per), t2=Math.abs((g2-Math.floor(g2))*2-1);
      // Three screens: ink lines in the half dark, a second set across them in the
      // deep dark, and lines of light where it is brightest.
      let a,b,c; if(l<.07||l<.31*t+.05||l<.17&&t2>.45&&t<.9&&l<.15){ [a,b,c]=ink; if(l>.05&&t<.22){ a=a*.55+R*.62; b=b*.55+G*.62; c=c*.55+B*.62; } }
      else { const k=l>.62+.3*(1-t)?1.22:l>.42+.22*t?1.06:.86; const lift=l<.36?1.5:1.14; a=R*k*lift; b=G*k*lift; c=B*k*lift; }
      const q=o.steps||26; d[i]=Math.min(255,Math.round(a/q)*q+3); d[i+1]=Math.min(255,Math.round(b/q)*q+2); d[i+2]=Math.min(255,Math.round(c/q)*q+4); d[i+3]=255; }
    g.putImageData(im,0,0); return src;
  }
  // ---- things that turn up on more than one card
  const lib=Q=>{ const {g,shape,line,oval,box,lin,rad,at,glow}=Q; const T={};
    T.sky=(a,b,c)=>Q.fill(lin(0,0,0,AH,a,b,c||b));
    T.stars=(n,seed=1,top=60)=>{ for(let i=0;i<n;i++){ const x=L.unit(seed,i,'x')*AW,y=L.unit(seed,i,'y')*top; g.fillStyle=i%4?'#b9b0d8':'#fff6d8'; g.fillRect(Math.round(x),Math.round(y),i%7?1:2,i%7?1:2); } };
    T.moon=(x,y,r,o={})=>{ if(!o.quiet)glow(x,y,r*2.6,o.glow||'#8a7fc0',.55); oval(x,y,r,r,rad(x-r*.35,y-r*.35,r*.1,r*1.25,o.a||'#fff4cf',o.b||'#e4d3a0',o.c||'#8d7f86'),1.2); if(o.bite){ oval(x+r*o.bite,y-r*.18,r*.92,r*.92,o.dark||'#1b1730',0); } else { oval(x-r*.3,y+r*.2,r*.17,r*.13,'#b7a57e',0); oval(x+r*.35,y-r*.25,r*.22,r*.16,'#b9a884',0); oval(x+r*.12,y+r*.48,r*.13,r*.09,'#a8987a',0); }
      if(o.face){ line([[x-r*.42,y-r*.1],[x-r*.2,y-r*.16]],RIM,1.1); line([[x+r*.2,y-r*.16],[x+r*.42,y-r*.1]],RIM,1.1); line([[x,y-r*.05],[x-r*.12,y+r*.2],[x+r*.04,y+r*.22]],'#6d5f58',1); line([[x-r*.28,y+r*.46],[x,y+r*(o.face>0?.58:.38),x+r*.28,y+r*.46]],RIM,1.1); } };
    T.bell=(x,y,s,o={})=>at(x,y,s,o.tilt||0,()=>{ const c=o.c||'#c99a3e';
      if(o.yoke!==false){ shape([[-5,-24],[5,-24],[4,-19],[-4,-19]],dark(c,.35)); oval(0,-26,3.4,3.2,null,1.8,dark(c,.45)); }
      if(o.clapper!==false)oval((o.swing||0)*1,16,3.6,3.8,lin(-3,12,3,20,'#8d8490','#2a2430'),1.2);
      shape([[-6,-20],[0,-23,6,-20],[10,-14,11,-4],[12,6,19,13],[0,18,-19,13],[-12,6,-11,-4],[-10,-14,-6,-20]],lin(-18,0,18,0,dark(c,.45),c,light(c,.72),c,dark(c,.62)),1.5);
      line([[-12.2,3],[0,6.4,12.2,3]],dark(c,.62),1.1); line([[-10.8,-7],[0,-4.6,10.8,-7]],dark(c,.55),1); line([[-17.4,11.4],[0,16,17.4,11.4]],dark(c,.6),1.2); if(o.mark)o.mark(); });
    T.rope=(pts,w=3,c='#c9ae7a')=>{ line(pts,RIM,w+1.8); line(pts,c,w); g.save(); g.setLineDash([1.2,2.2]); line(pts,dark(c,.5),w*.8,'butt'); g.restore(); };
    T.beetle=(x,y,s,a,o={})=>at(x,y,s,a||0,()=>{ const c=o.c||'#6f8f3a', k=o.legs||0; for(const m of [-1,1])for(let i=0;i<3;i++){ const y0=-5+i*6, b=(i-1)*4+Math.sin(k+i*2+m)*1.6; line([[m*6,y0],[m*(12.5),y0+b-1.5],[m*(16),y0+b+3.5]],RIM,1.7); }
      if(o.horns){ for(const m of [-1,1])shape([[m*2,-15],[m*8,-19],[m*9.5,-28,m*3,-31],[m*6,-26,m*4.4,-23],[m*1,-21,m*1,-16]],lin(-9,-30,9,-14,light(c,.35),dark(c,.4)),1.2); } else for(const m of [-1,1])line([[m*2,-15],[m*5,-21,m*9,-22]],RIM,1.1);
      oval(0,-13,4.8,4,lin(-4,-16,4,-9,light(c,.3),dark(c,.55)),1.2); shape([[-7,-10],[0,-13,7,-10],[8.4,-5],[0,-3,-8.4,-5]],lin(-8,0,8,0,dark(c,.3),light(c,.35),dark(c,.5)),1.2);
      shape([[-8.6,-4],[0,-7,8.6,-4],[11.5,8,0,16.5],[-11.5,8,-8.6,-4]],lin(-10,-6,9,12,light(c,.55),c,dark(c,.62)),1.4); line([[0,-5],[0,16]],RIM,1.1); if(o.spots)for(const [u,v] of [[-4,1],[4,1],[-4,7],[4,7]])oval(u,v,1.5,1.8,o.spots,0); if(o.stripe)for(const v of [0,4,8])line([[-6.4,v],[-2,v+1.2]],o.stripe,1),line([[6.4,v],[2,v+1.2]],o.stripe,1); for(const m of [-1,1]){ g.fillStyle='#ffe9a8'; g.fillRect(m*2.6-.6,-14.8,1.3,1.3); } if(o.number){ oval(0,4,4.6,4.8,'#efe3c2',1); g.fillStyle=RIM; g.font='bold 8px Georgia'; g.textAlign='center'; g.fillText(o.number,0,7); } });
    T.grub=(x,y,s,a=0)=>at(x,y,s,a,()=>{ for(let i=5;i>=0;i--){ const t=i/5, u=-9+t*18, v=-Math.sin(t*3.14)*6; oval(u,v,5.2-Math.abs(t-.45)*2.4,5.4-Math.abs(t-.45)*2.2,rad(u-1,v-2,0,6.5,'#fff7dc','#e2cf9c','#9d8452'),1); } oval(-11.5,.6,2.8,2.7,lin(-14,-2,-9,3,'#b46a34','#5a2c18'),1); g.fillStyle='#fff'; g.fillRect(-13,-.8,1.2,1.2); });
    T.candle=(x,y,h,o={})=>{ const w=o.w||5; if(!o.out)glow(x,y-h-5,o.r||26,'#ff9a3a',.75); shape([[x-w/2,y],[x-w/2,y-h+1],[x,y-h-1.4,x+w/2,y-h+1],[x+w/2,y]],lin(x-w/2,0,x+w/2,0,'#f6ecd0','#d8c596','#8c7650'),1); shape([[x-w/2,y-h+1],[x-w/2+1,y-h+7],[x-w/2+2,y-h+2]],'#fff8e2',0); if(!o.out)shape([[x,y-h-9],[x+3,y-h-4,x,y-h-1],[x-3,y-h-4,x,y-h-9]],lin(0,y-h-9,0,y-h-1,'#ffd35c','#fff8d8','#ff8f2e'),0); else line([[x,y-h-1],[x+1,y-h-5,x-2,y-h-9],[x-4,y-h-14,x+1,y-h-19]],'#8a8494',1); };
    T.lamp=(x,y,s,o={})=>{ if(!o.out)glow(x,y,s*(o.r||4.2),o.glow||'#ffa23c',.8); at(x,y,s/8,0,()=>{ line([[-3,-12],[0,-17,3,-12]],RIM,1.6); shape([[-5,-8],[0,-13],[5,-8]],'#3a3036'); shape([[-5,-8],[5,-8],[6.4,7],[-6.4,7]],o.out?'#2d2a38':rad(0,1,0,9,'#fffbe0','#ffc861','#c8742a')); line([[0,-8],[0,7]],RIM,1.1); shape([[-7,7],[7,7],[6,10.5],[-6,10.5]],'#3a3036'); }); };
    T.house=(x,y,w,h,o={})=>{ const c=o.c||'#2b2740', r=o.roof??w*.55; shape([[x,y],[x,y-h],[x+w,y-h],[x+w,y]],lin(x,0,x+w,0,light(c,.12),dark(c,.35)),1); shape([[x-1.6,y-h],[x+w*(o.peak??.5),y-h-r],[x+w+1.6,y-h]],lin(x,y-h-r,x+w,y-h,light(o.tile||c,.18),dark(o.tile||c,.5)),1); if(o.lit)for(const [u,v] of o.lit){ box(x+w*u-1.4,y-h*v-2,2.8,4,'#ffc65a',.8); } };
    T.town=(y,seed,c='#241f38',n=11,lit=.4,H=20)=>{ let x=-6; for(let i=0;x<AW+4;i++){ const w=9+L.unit(seed,i,1)*11, h=H*.5+L.unit(seed,i,2)*H; const wins=[]; for(let k=0;k<3;k++)if(L.unit(seed,i,k,3)<lit)wins.push([.25+.5*L.unit(seed,i,k,4),.2+.6*L.unit(seed,i,k,5)]); T.house(x,y,w,h,{c:mix(c,'#4a4066',L.unit(seed,i,6)*.35),lit:wins,peak:.3+L.unit(seed,i,7)*.4,roof:4+L.unit(seed,i,8)*10}); x+=w-.5; } };
    T.tower=(x,y,w,h,c='#3a3450',o={})=>{ shape([[x-w/2,y],[x-w*.44,y-h],[x+w*.44,y-h],[x+w/2,y]],lin(x-w/2,0,x+w/2,0,light(c,.22),dark(c,.4)),1.2); for(let i=6;i<h;i+=6)line([[x-w*.44,y-i],[x-w*.1,y-i]],dark(c,.4),.7); shape([[x-w*.62,y-h],[x,y-h-(o.spire||w*1.3)],[x+w*.62,y-h]],lin(x-w/2,0,x+w/2,0,light(c,.1),dark(c,.6)),1.2); if(o.arch){ const v=y-h+w*.95; shape([[x-w*.24,v],[x-w*.24,v-w*.4],[x,v-w*.85,x+w*.24,v-w*.4],[x+w*.24,v]],o.arch,1); } };
    T.stone=(x,y,w,h,o={})=>{ at(x,y,1,o.tilt||0,()=>{ const c=o.c||'#8d869c'; const top=o.top==='cross'?null:1; if(!top){ shape([[-w*.13,0],[-w*.13,-h*.6],[-w*.5,-h*.6],[-w*.5,-h*.78],[-w*.13,-h*.78],[-w*.13,-h],[w*.13,-h],[w*.13,-h*.78],[w*.5,-h*.78],[w*.5,-h*.6],[w*.13,-h*.6],[w*.13,0]],lin(-w/2,0,w/2,0,light(c,.4),c,dark(c,.45)),1.3); return; } shape([[-w/2,0],[-w/2,-h*.68],[-w*.48,-h,0,-h],[w*.48,-h,w/2,-h*.68],[w/2,0]],lin(-w/2,-h,w/2,0,light(c,.5),c,dark(c,.5)),1.4); if(o.words){ for(let i=0;i<o.words;i++)line([[-w*.28,-h*.62+i*4.2],[w*(.12+.16*L.unit('w',i,w)),-h*.62+i*4.2]],dark(c,.62),1.1); } }); };
    T.coin=(x,y,r,o={})=>{ oval(x,y+r*.24,r,r*(o.flat||.45),lin(x-r,y,x+r,y,'#8c6424','#d9a848','#7a5420'),.8,'#4a2e10'); oval(x,y,r,r*(o.flat||.45),lin(x-r,y,x+r,y,'#a8792c','#ffe9a0','#d9a848'),.8,'#4a2e10'); };
    T.stack=(x,y,n,r=6)=>{ for(let i=0;i<n;i++)T.coin(x+(L.unit(x,i)-.5)*1.6,y-i*2.5,r); };
    T.skull=(x,y,s,o={})=>at(x,y,s,o.tilt||0,()=>{ const c=o.c||'#dccfae'; shape([[-8,-3],[-9,-13,0,-13],[9,-13,8,-3],[8,2,5,3],[5,8],[-5,8],[-5,3],[-8,2,-8,-3]],lin(-8,-12,8,8,'#fff6dc',c,dark(c,.5)),1.2); oval(-3.4,-2,2.4,2.6,RIM,0); oval(3.4,-2,2.4,2.6,RIM,0); shape([[0,1],[-1.2,3.6],[1.2,3.6]],RIM,0); for(const u of [-3,-1,1,3])line([[u,5],[u,8]],RIM,.8); });
    T.bone=(x,y,len,a,w=2.6)=>at(x,y,1,a,()=>{ for(const m of [-1,1]){ oval(m*len/2,-1.6,2.3,2.2,'#e8dcba',1); oval(m*len/2,1.6,2.3,2.2,'#d2c39b',1); } box(-len/2,-w/2,len,w,lin(0,-w/2,0,w/2,'#f4ead0','#b5a47a'),0); line([[-len/2+2,-w/2],[len/2-2,-w/2]],RIM,.9); line([[-len/2+2,w/2],[len/2-2,w/2]],RIM,.9); });
    T.fish=(x,y,s,a=0,c='#7fa3a8')=>at(x,y,s,a,()=>{ shape([[14,0],[23,-8],[21,0],[23,8]],lin(14,-8,23,8,light(c,.3),dark(c,.5)),1.2); shape([[-20,1],[-8,-11,14,-1],[14,2],[-6,12,-20,1]],lin(0,-9,0,9,dark(c,.35),c,light(c,.8)),1.3); shape([[-2,-7],[4,-13],[8,-5]],dark(c,.3),1); line([[-11,-4],[-8,1,-11,6]],dark(c,.6),1); oval(-14.5,-.8,2,2,'#fff6d0',.9); g.fillStyle=RIM; g.fillRect(-15,-1.3,1.2,1.2); for(let i=0;i<4;i++)for(let k=0;k<2;k++)line([[-5+i*4.4,-2+k*4],[-3+i*4.4,0+k*4,-5+i*4.4,2+k*4]],dark(c,.4),.7); });
    T.key=(x,y,s,a=0,c='#c99a3e')=>at(x,y,s,a,()=>{ oval(0,-9,5.5,5.5,null,3.6,RIM); oval(0,-9,5.5,5.5,null,2,light(c,.3)); box(-1.4,-4,2.8,20,lin(-1.4,0,1.4,0,light(c,.5),dark(c,.4)),1); box(1.4,9,4.4,2.6,c,.9); box(1.4,13,5.6,2.8,c,.9); });
    T.book=(x,y,w,h,c,a=0)=>at(x,y,1,a,()=>{ box(-w/2,-h/2,w,h,lin(-w/2,0,w/2,0,dark(c,.4),light(c,.2),c),1.3); box(-w/2+1,h/2-3.4,w-2,2.6,'#e8dcba',.8); line([[-w/2+3.6,-h/2],[-w/2+3.6,h/2]],dark(c,.55),1); });
    T.smoke=(x,y,h,w=6,c='#6d6478')=>{ for(let i=0;i<7;i++){ const t=i/6; oval(x+Math.sin(t*5+x)*w*t*1.4,y-h*t,w*(.35+t),w*(.3+t*.7),rad(x-2,y-h*t-2,0,w*1.6,light(c,.15),dark(c,.35)),0); } };
    T.flame=(x,y,w,h,o={})=>{ glow(x,y-h*.45,h*1.3,'#ff7a22',.7); const f=(k,c)=>shape([[x-w*.5*k,y],[x-w*.66*k,y-h*.4*k,x-w*.22*k,y-h*.62*k],[x-w*.2*k,y-h*.36*k,x-w*.02*k,y-h*k],[x+w*.36*k,y-h*.6*k,x+w*.26*k,y-h*.44*k],[x+w*.42*k,y-h*.6*k,x+w*.44*k,y-h*.74*k],[x+w*.74*k,y-h*.3*k,x+w*.5*k,y]],c,k===1?1.2:0,'#5a1f12'); f(1,lin(0,y-h,0,y,'#ff9a30','#e2561c','#9c2c14')); f(.72,'#ffb63e'); f(.42,'#fff3b8'); };
    // A hand: fingers together, thumb out. grip closes it round something.
    T.hand=(x,y,s,a,o={})=>at(x,y,[s*(o.flip?-1:1),s],a,()=>{ const c=o.c||'#c99c78', f=lin(-7,-8,8,8,light(c,.45),c,dark(c,.5)); if(o.cuff!==false)shape([[-6.5,9],[6.5,9],[8,22],[-8,22]],lin(-8,0,8,0,light(o.cuff||'#5a4a5c',.25),dark(o.cuff||'#5a4a5c',.4)),1.2);
      if(o.grip){ shape([[-6,10],[-7.4,-2],[-6,-7],[6,-7],[7.6,-2],[6,10]],f,1.2); for(let i=0;i<4;i++)shape([[-7+i*3.7,-6.5],[-7+i*3.7+.4,1.6,-5.2+i*3.7,2],[-3.6+i*3.7,1.6,-3.5+i*3.7,-6.5],[-5.2+i*3.7,-8.8,-7+i*3.7,-6.5]],f,1); shape([[7,4],[9,-1,4.6,-1.6],[-1.6,.2],[-1,4,4,5]],f,1.1); }
      else { shape([[-6,10],[-6.6,-1],[-5,-14,-3.4,-14],[-2.4,-13,-2.4,-6],[-1.6,-17,.4,-16.6],[1.6,-16,1.4,-6],[2.4,-14.4,4,-13.6],[5,-12,4.6,-3],[6.8,-9,8,-7.4],[8.2,-3,6.2,3],[6,10]],f,1.2); shape([[-6,6],[-12,-1,-11,-4],[-8.6,-5,-5.6,1]],f,1.1); } });
    // ---- a person, from the chest up. x, y is the chin; s makes the head about 30 high.
    T.bust=(x,y,s,o={})=>at(x,y,s,0,()=>{ const sk=o.skin||'#c9a27f', cl=o.cloth||'#4c4460', hr=o.hair||'#4a3526', t=(o.turn||0)*4, lit=o.lit||-1; const L2=(a,b,c)=>lit<0?lin(-14,-24,13,4,a,b,c):lin(14,-24,-13,4,a,b,c);
      if(o.back)o.back();
      if(o.long)shape([[-14,-20],[-19,4,-17,22],[17,22],[19,4,14,-20],[0,-34,-14,-20]],lin(-16,0,16,0,light(hr,.2),hr,dark(hr,.5)),1.2);
      if(o.hood)shape([[-17,8],[-20,-16,-6,-32],[0,-37,7,-31],[20,-14,17,8],[10,16],[-10,16]],lin(-18,-20,18,6,light(cl,.28),cl,dark(cl,.55)),1.4);
      // shoulders
      const wide=o.wide||1; shape([[-30*wide,46],[-28*wide,16,-13,7.5],[-6,4],[6,4],[13,7.5],[28*wide,16,30*wide,46]],lin(-28*wide,8,28*wide,40,lit<0?light(cl,.32):dark(cl,.45),cl,lit<0?dark(cl,.6):light(cl,.3)),1.5); if(o.folds!==false){ line([[-17,15],[-20,28,-17,44]],dark(cl,.5),1.1); line([[16,15],[20,28,16,44]],dark(cl,.6),1.1); line([[-7,24],[-5,34,-8,44]],dark(cl,.45),1); }
      if(o.apron)shape([[-10,15],[10,15],[15,46],[-15,46]],lin(-12,0,12,0,'#f0e4c6','#cdbb94','#8d7c5c'),1.2);
      if(o.collar)shape([[-10,6],[0,15],[10,6],[14,10],[2,21],[-2,21],[-14,10]],o.collar,1.1);
      shape([[-5.6,-4],[-6.4,7],[0,12,6.4,7],[5.6,-4]],lin(-6,0,6,0,sk,dark(sk,.35),dark(sk,.6)),1.1);
      // head
      const jaw=o.jaw||0; if(!o.hood&&!o.ears)for(const m of [-1,1])if(m*t<2.4)oval(m*12.4+t*.3,-13,2.7,3.8,L2(light(sk,.2),sk,dark(sk,.4)),1);
      shape([[-12,-18],[-12.5,-31,0,-31.5],[12.5,-31,12,-18],[12.4,-8,9+jaw,-3],[5,2.4,0+t*.4,2.6],[-5,2.4,-9-jaw,-3],[-12.4,-8,-12,-18]],L2(light(sk,.5),sk,dark(sk,.52)),1.4);
      // eyes, brow, nose, mouth
      const ey=-14.5+(o.down?1.2:0), ex=5; if(o.eyes!=='none')for(const m of [-1,1]){ const px=m*ex+t; if(o.eyes==='shut'||o.wink===m){ line([[px-2.6,ey],[px,ey+1.6,px+2.6,ey]],RIM,1.2); continue; } if(o.eyes==='blind'){ oval(px,ey,2.8,2,'#e9e6dc',1); continue; } if(o.eyes==='pit'){ oval(px,ey,2.8,3,RIM,0); if(o.glint){ g.fillStyle=o.glint; g.fillRect(px-.7,ey-.7,1.5,1.5); } continue; } oval(px,ey,2.9,2+(o.wide_||0),'#fbf3dc',1); const lx=(o.look||0)*1.2; oval(px+lx,ey+(o.down?.8:.1),1.4,1.6,o.iris||'#2c2018',0); if(o.heavy)shape([[px-3.2,ey-.2],[px-3,ey-2.8,px,ey-2.8],[px+3,ey-2.8,px+3.2,ey-.2]],dark(sk,.25),.8); }
      if(o.eyes!=='none'){ const b=o.brow||0; for(const m of [-1,1])line([[m*(ex-3)+t,ey-4.4+b*1.6],[m*(ex+.5)+t,ey-5.6,m*(ex+3.6)+t,ey-3.8-b*1.2]],o.browc||dark(hr,.25),1.7); line([[t*1.3-.4,ey+1],[t*1.9-2.2+(lit>0?4:0),ey+7.2],[t*1.6+1.6,ey+8]],dark(sk,.55),1.3); const my=ey+12.2, mo=o.mouth||'flat'; if(mo==='flat')line([[t-3.8,my],[t+3.8,my]],'#4a1f1c',1.4); else if(mo==='smile')line([[t-4.6,my-1],[t,my+2.6,t+4.6,my-1.2]],'#4a1f1c',1.5); else if(mo==='sour')line([[t-4.2,my+1.2],[t,my-1.6,t+4.2,my+1.2]],'#4a1f1c',1.5); else if(mo==='open')oval(t,my+.4,2.9,2.4,'#3a1214',1); else if(mo==='grin')shape([[t-5,my-1.6],[t,my+4.6,t+5,my-1.6]],'#f4ead0',1.1); }
      if(o.old){ line([[t-8.6,-9],[t-6.6,-5]],dark(sk,.45),.9); line([[t+8.6,-9],[t+6.6,-5]],dark(sk,.45),.9); line([[t-4,-23],[t+4,-23]],dark(sk,.35),.8); line([[t-3,-25.6],[t+5,-25.4]],dark(sk,.35),.8); }
      // hair and what is on it
      if(o.beard){ const bc=o.beardc||hr; shape([[-12,-12],[-13,2,-7,9+o.beard*3],[0,13+o.beard*8,7,9+o.beard*3],[13,2,12,-12],[8,-6],[t+5,-5.4],[t,-3.8],[t-5,-5.4],[-8,-6]],lin(-12,-8,12,10,light(bc,.3),bc,dark(bc,.5)),1.2); line([[t-3.6,-2.2],[t+3.6,-2.2]],'#4a1f1c',1.5); }
      if(o.tash)shape([[t,-6.6],[t+5,-8,t+8.6,-3.4],[t+4,-3.2,t,-4.4],[t-4,-3.2,t-8.6,-3.4],[t-5,-8,t,-6.6]],hr,1);
      const crown=(k=0)=>shape([[-12.6,-15],[-15,-33-k,0,-34.5-k],[15,-33-k,12.6,-15],[10,-22],[4+t,-26.5],[-6+t,-25],[-10.4,-20]],lin(-13,-32,13,-14,light(hr,.4),hr,dark(hr,.45)),1.2);
      if(o.top==='short')crown(); if(o.top==='bun'){ oval(1,-36,6,5,lin(-5,-40,6,-32,light(hr,.4),dark(hr,.4)),1.2); crown(); } if(o.top==='curls')for(let i=0;i<9;i++){ const a=3.4+i*.36; oval(Math.cos(a)*13,-19+Math.sin(a)*13,4.8,4.6,rad(Math.cos(a)*13-1.5,-21+Math.sin(a)*13,0,6,light(hr,.5),hr,dark(hr,.4)),1); }
      if(o.top==='wild')shape([[-13,-13],[-19,-20],[-14,-24],[-18,-33],[-9,-31],[-6,-40],[0,-33],[7,-39],[8,-31],[17,-32],[14,-23],[19,-18],[13,-13],[9,-24],[0,-27],[-9,-24]],lin(-14,-34,14,-14,light(hr,.35),hr,dark(hr,.45)),1.2);
      if(o.top==='sweep')shape([[-12.6,-13],[-17,-30,-2,-35],[13,-36,14,-22],[13,-14],[10,-22],[-3,-25],[-10,-19]],lin(-13,-34,13,-14,light(hr,.4),hr,dark(hr,.5)),1.2); if(o.top==='thin')for(const m of [-1,1])shape([[m*12.4,-10],[m*15,-20,m*11,-26],[m*10,-20,m*11,-11]],hr,1);
      if(o.scarf)shape([[-14,4],[-18,-16,-11,-30],[0,-39,11,-30],[18,-16,14,4],[8,7],[11.6,-10,9,-22],[0,-29,-9,-22],[-11.6,-10,-8,7]],lin(-15,-30,15,0,light(o.scarf,.4),o.scarf,dark(o.scarf,.5)),1.3);
      const H=o.hat, hc=o.hatc||'#3a3036'; if(H==='flat')shape([[-17,-22],[-16,-32,-2,-35],[14,-35,16,-26],[17,-22],[0,-25]],lin(-16,-34,16,-22,light(hc,.35),hc,dark(hc,.4)),1.3); if(H==='tall'){ shape([[-11,-26],[-12,-52],[12,-52],[11,-26]],lin(-12,0,12,0,light(hc,.35),hc,dark(hc,.6)),1.3); box(-11.4,-32,22.8,4,o.band||'#8a3a30',1); shape([[-20,-25],[0,-31,20,-25],[0,-19,-20,-25]],lin(-18,0,18,0,light(hc,.25),dark(hc,.5)),1.3); }
      if(H==='wide'){ shape([[-10,-27],[-9,-41,0,-41],[9,-41,10,-27]],lin(-10,0,10,0,light(hc,.3),hc,dark(hc,.55)),1.3); shape([[-26,-24],[0,-33,26,-24],[0,-20,-26,-24]],lin(-24,0,24,0,light(hc,.3),dark(hc,.5)),1.3); }
      if(H==='helm'){ shape([[-14,-19],[-15,-38,0,-41],[15,-38,14,-19],[0,-24]],lin(-14,0,14,0,'#e4e6ec','#8d94a6','#3c4256'),1.4); shape([[-18,-18],[0,-25,18,-18],[0,-16,-18,-18]],lin(-16,0,16,0,'#c5c9d4','#444a5e'),1.2); }
      if(H==='wimple'){ shape([[-15,14],[-17,-18,-10,-30],[0,-37,10,-30],[17,-18,15,14],[7,17],[10,-8,8,-22],[0,-27,-8,-22],[-10,-8,-7,17]],lin(-14,-28,14,8,'#fff8e6','#d9ccb0','#8f836e'),1.3); } if(H==='cap')shape([[-14,-21],[-15,-38,0,-39],[15,-38,14,-21],[0,-26]],lin(-14,-38,14,-20,light(hc,.45),hc,dark(hc,.4)),1.3); if(H==='baker')shape([[-13,-24],[-22,-36,-12,-41],[-6,-49,2,-45],[12,-49,16,-39],[21,-33,13,-24],[0,-28]],lin(-16,-44,16,-24,'#fffaf0','#e4d8bd','#a3957a'),1.3);
      if(H==='veil'){ shape([[-15,16],[-18,-16,-10,-31],[0,-38,10,-31],[18,-16,15,16]],'rgba(16,13,22,.4)',1.3); line([[-12,-20],[0,-16,12,-20]],'#4a4258',.8); line([[-14,-6],[0,-2,14,-6]],'#4a4258',.8); }
      if(o.patch){ line([[-12,-22],[12,-17]],RIM,1.2); oval(ex+t,ey,3.8,3.6,RIM,0); } if(o.glasses){ for(const m of [-1,1]){ oval(m*ex+t,ey,4.6,4.1,null,2.6,RIM); oval(m*ex+t,ey,4.6,4.1,null,1.1,'#c98a2a'); } line([[t-1,ey],[t+1,ey]],RIM,1.6); } if(o.front)o.front(); });
    // A small whole person, for further off. x, y is where they stand.
    T.small=(x,y,h,o={})=>at(x,y,h/40,0,()=>{ const c=o.cloth||'#3a3450', sk=o.skin||'#c9a27f', lean=o.lean||0; if(o.behind)o.behind(); if(o.legs){ line([[-3,-13],[-5+o.legs*2,-6],[-5-o.legs,0]],RIM,4.6); line([[3,-13],[5+o.legs,-6],[7+o.legs*2,0]],RIM,4.6); line([[-3,-13],[-5+o.legs*2,-6],[-5-o.legs,0]],dark(c,.2),2.4); line([[3,-13],[5+o.legs,-6],[7+o.legs*2,0]],c,2.4); } const foot=o.legs?-11:0, wd=o.legs?6:9; shape([[-wd,foot],[-6+lean*.5,-24],[-5+lean,-31],[5+lean,-31],[7+lean*.6,-24],[wd,foot]],lin(-8,0,8,0,light(c,.35),c,dark(c,.5)),1.4); if(o.hood)shape([[-6+lean,-28],[-7+lean,-39,lean,-42],[7+lean,-39,6+lean,-28]],lin(-6,0,6,0,light(c,.3),dark(c,.4)),1.3); else { oval(lean,-35,4.4,5,lin(-4,-39,4,-31,light(sk,.4),dark(sk,.35)),1.2); g.fillStyle=RIM; g.fillRect(lean-2.2,-36,1.3,1.7); g.fillRect(lean+1,-36,1.3,1.7); if(o.hat==='wide'){ shape([[lean-9,-37],[lean,-40,lean+9,-37],[lean,-36,lean-9,-37]],RIM,1); shape([[lean-4,-38],[lean-3,-44],[lean+3,-44],[lean+4,-38]],'#3a3036',1); } if(o.hat==='tall')box(lean-4,-48,8,9,'#2d2630',1),line([[lean-7,-39],[lean+7,-39]],RIM,2); if(o.hat==='cap')shape([[lean-5,-36],[lean-5,-42,lean,-42],[lean+5,-42,lean+5,-36]],o.hatc||'#5a4436',1); } for(const a of o.arms||[]){ line([[a[0]<0?-5+lean:5+lean,-28],a[1]!==undefined&&a.length>2?[a[0],a[1]]:[a[0],a[1]],...(a.length>2?[[a[2],a[3]]]:[])],RIM,4.4); line([[a[0]<0?-5+lean:5+lean,-28],[a[0],a[1]],...(a.length>2?[[a[2],a[3]]]:[])],a[0]<0?light(c,.2):dark(c,.15),2.4); const e=a.length>2?[a[2],a[3]]:[a[0],a[1]]; oval(e[0],e[1],1.9,1.9,sk,.9); } if(o.front)o.front(); });
    T.cobbles=(y,c='#4a4458')=>{ Q.box(0,y,AW,AH-y,lin(0,y,0,AH,c,dark(c,.55)),0); for(let r=0,v=y+2;v<AH;r++,v+=3+r*1.1){ for(let x=(r%2)*(4+r)-4;x<AW;x+=8+r*2)oval(x,v,3.4+r*.9,1.3+r*.36,lin(0,v-2,0,v+2,light(c,.22),dark(c,.3)),.7); } };
    T.boards=(y,c='#5b4330',vx=72)=>{ Q.box(0,y,AW,AH-y,lin(0,y,0,AH,dark(c,.25),light(c,.12)),0); for(let i=-9;i<=9;i++)line([[vx+i*9,y],[vx+i*23,AH]],dark(c,.55),1); line([[0,y],[AW,y]],RIM,1.4); };
    T.tint=(c,k)=>{ g.save(); g.globalCompositeOperation='multiply'; g.globalAlpha=k; g.fillStyle=c; g.fillRect(0,0,AW,AH); g.restore(); };
    T.vignette=(k=.6)=>{ g.fillStyle=rad(AW/2,AH/2,AH*.42,AW*.66,'rgba(0,0,0,0)','rgba(6,4,10,'+k+')'); g.fillRect(0,0,AW,AH); };
    return T; };
  const SCENES={};
  return {AW,AH,TAU,INK,RIM,mix,dark,light,pen,cut,lib,SCENES};
})();
