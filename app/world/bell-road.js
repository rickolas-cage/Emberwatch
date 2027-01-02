// Each bend has a surveyed height. Feather the slopes into the surrounding
// relief and level the station yards before the terrain mesh is built.
const bellRoad=VANETH['bell-road'];
function carveBellRoad(H,V){
  const {path,stations}=bellRoad;
  WILD_PATHS.push({pts:path.map(([x,z])=>[x,z]),w:4.2});
  for(let j=0;j<V;j++)for(let i=0;i<V;i++){
    const x=i*TERRAIN_STEP-M/2,z=j*TERRAIN_STEP-M/2;
    let d=18,y=H[i+j*V];
    for(let k=1;k<path.length;k++){
      const [a,b,h]=path[k-1],[c,e,f]=path[k],u=c-a,v=e-b;
      const t=Math.max(0,Math.min(1,((x-a)*u+(z-b)*v)/(u*u+v*v)));
      const r=Math.hypot(x-a-t*u,z-b-t*v);
      if(r<d){d=r;y=h+t*(f-h);}
    }
    const n=i+j*V;
    H[n]+=(y-H[n])*(1-terrainSmooth(6,18,d));
    for(const s of stations)H[n]+=(s.height-H[n])*(1-terrainSmooth(13,22,Math.hypot(x-s.x,z-s.z)));
  }
}
const bellAngles={toll:-.9,kiln:-.42,choir:.25,winch:.28,chapel:1.86};
function bellPoint(s,u,v){
  const a=bellAngles[s.id],c=Math.cos(a),t=Math.sin(a);
  return [s.x+c*u+t*v,s.z-t*u+c*v];
}
function buildBellRoad(){
  for(const [x,z] of [[2.5,438],...bellRoad.lanterns]){
    const y=terrainAt(x,z);
    kitLampPost(x,y,z,2.6,.49); addCollider(x,z,.22);
  }
  aBox(2,.6,.16,2.5,1.8,438,'wood');
  aBox(1.5,.08,.19,2.5,1.8,438,'brass');
  for(const s of bellRoad.stations){
    const b=kitAt(s.x,s.height,s.z,bellAngles[s.id]);
    const solid=(u,v,r)=>addCollider(...bellPoint(s,u,v),r);
    function pillar(u,v,h){
      b.turned('stone',[[.96,-.55],[.96,.32],[.68,.62],[.54,h-.7],[.87,h-.3],[.87,h]],8,u,0,v);
      b.turned('brass',[[.72,.7],[.72,.87],[.63,.87]],8,u,0,v);
      solid(u,v,.97);
    }
    function bell(u,y,v,r){
      b.turned('brass',[[0,.13],[1,.13],[1,0],[.65,.45],[.5,1.1],[.18,1.35],[0,1.35]].map(([a,h])=>[a*r,h*r]),16,u,y,v);
      b.turned('amber',[[0,-.3*r],[.21*r,-.17*r],[.1*r,.15*r]],8,u,y,v);
    }
    // The small bell and ledger mark every place where the player can stop.
    b.box('stone',1.28,1.32,.9,0,.47,-2.6,{top:[.76,.8]});
    b.box('linen',.76,.09,.55,0,1.19,-2.44,{r:[.32,0,0]});
    bell(0,1.24,-2.9,.32); solid(0,-2.6,.6);
    const [x,z]=bellPoint(s,0,-2);
    const light=lampLight(0xffac54,1.3,11);
    light.position.set(x,s.height+2,z); scene.add(light); lights.push({light,base:1.3,phase:0});
    if(s.id==='toll'){
      for(const v of [-4,4]){
        pillar(0,v,6);
        b.box('roof',2.4,2,2.4,0,7,v,{top:[.08,.08]});
        b.box('wood',.38,3,.38,0,4.9,v*.71,{r:[-Math.sign(v)*.77,0,0]});
      }
      b.box('wood',.68,.64,10,0,5.9,0); bell(0,4.12,0,1.1);
    }
    if(s.id==='kiln'){
      for(const [u,v,h] of [[-3,6,7],[3,-7,5]]){
        b.turned('brick',[[2.8,-1],[2.8,2.4],[1.45,3.8],[1,h],[.77,h],[.77,h-.7]],16,u,0,v);
        for(const y of [2,2.35,h-.3])b.turned('iron',[[y<3?2.87:1.16,0],[y<3?2.87:1.16,.19]],16,u,y,v);
        b.box('dark',2,2,.5,u,.91,v-Math.sign(v)*2.6);
        for(const i of [-1,0,1])b.box('amber',.26,1.28,.17,u+i*.49,.76,v-Math.sign(v)*2.84);
        solid(u,v,2.9);
      }
    }
    if(s.id==='choir'){
      for(const v of [-5,5])for(const u of [-5,0,5]){
        pillar(u,v,10); b.box('slate',2.2,6,2.2,u,13,v,{top:[.04,.04]});
        b.box('arcane',.29,1,.29,u,15.8,v);
        b.box('stone',.9,7.4,.9,u,11.2,v/2,{r:[-.83*Math.sign(v),0,0]});
      }
      for(const v of [-5,5])b.box('stone',12,.75,1.7,0,9.78,v);
      b.box('wood',12,.58,.6,0,13.65,0);
      for(const u of [-4,0,4]){
        const r=u?1.25:2.32;
        bell(u,13.5-r*1.35,0,r);
      }
    }
    if(s.id==='winch'){
      for(const u of [-2,2]){
        b.box('wood',.9,5,.9,u,2,6); solid(u,6,.64);
        for(let k=0;k<11;k++){
          const a=k*Math.PI/6;
          b.box('iron',.48,1.72,.4,u,3.3+3*Math.sin(a),6+3*Math.cos(a),{r:[-a,0,0]});
          if(k%2===0)b.box('wood',.32,.28,3,u,3.3+1.5*Math.sin(a),6+1.5*Math.cos(a),{r:[-a,0,0]});
        }
      }
      b.turned('rope',[[0,-2.3],[1,-2.3],[1,2.3],[0,2.3]],12,0,3.3,6,{r:[0,0,Math.PI/2]});
    }
    if(s.id==='chapel'){
      for(const side of [-1,1]){
        for(const u of [-6,6])pillar(u,5*side,6);
        b.box('slate',15,.52,7.9,0,8,3*side,{r:[.63*side,0,0]});
        for(let i=0;i<15;i++){
          const u=(i-7)*.66;
          b.box('marble',.59,2.64,.5,u,1.16,5*side);
          b.box('amber',.1,.65,.56,u,1.8,5*side);
        }
        addBoxCollider(...bellPoint(s,0,5*side),10,.6,bellAngles[s.id]);
      }
      b.box('brass',15,.45,.46,0,10.27,0); bell(0,7.34,0,2);
    }
    b.done();
  }
}
// Compass labels are local. The regional ward used by residents stays intact.
function bellRoadName(x,z){
  if(z<330||x< -12)return '';
  for(const s of bellRoad.stations)if(Math.hypot(s.x-x,s.z-z)<14)return s.name;
  return bellRoad.path.some(([u,v])=>Math.hypot(u-x,v-z)<14)?'Bell Road':'';
}
function bellRoadOffers(){
  const guide={id:'bell-guide',label:'read the brass sign',x:2.5,z:438,r:4,title:'Bell Road',
    text:'Follow the amber lamps east to the toll gate. Four records tell what happened to the thirty. Carry their words to the chapel.'};
  return [guide,...bellRoad.stations.map((s,i)=>{
    const [x,z]=bellPoint(s,0,-2.6);
    return {id:'bell-'+s.id,label:'read · '+s.name,x,z,r:4,title:s.name,text:s.note,act(){
      const before=wildMemory.bells;
      let line=s.note;
      if(s.id!=='chapel')wildMemory.bells|=1<<i;
      else if((wildMemory.bells&15)===15){
        line=wildMemory.bells&16?'HEARD. Thirty names, each answered.':'You carve HEARD into the stone. From the ridge a single bell answers. Then the little bells, one by one, all the way home.';
        wildMemory.bells|=16;
      }else{
        const missing=bellRoad.stations.find((_,j)=>!(wildMemory.bells&(1<<j)));
        line+=' Seek the record at '+missing.name+'.';
      }
      showGameToast(line,9500);
      if(before===wildMemory.bells)return;
      saveWildMemory();
      if(SOUND.on&&SOUND.ctx?.state==='running'){
        const {ctx,master,verb,noise}=SOUND;
        soundBellVoice(ctx,master,verb,ctx.currentTime+.05,i===4?126:418,.22,noise);
        if(i===4)for(const delay of [1.2,2,2.9,4])soundBellVoice(ctx,master,verb,ctx.currentTime+delay,418,.1,noise);
      }
    }};
  })];
}
