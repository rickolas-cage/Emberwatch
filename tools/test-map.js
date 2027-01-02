// Verify the shipped map and interaction code without booting WebGL.
'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path');
const read=name=>fs.readFileSync(path.join(__dirname,'..',name),'utf8');
const html=read('app/renderer/index.html');
assert.ok(html===require('./build-map').pack(html),'repack app/world');
assert.ok(!/WORLD_SEED|worldSeedCopy|worldRandom\(|useWorldStream\(|forge a new vaneth/i.test(html));
const relief=require('../app/world/relief.json');
assert.equal(relief.length,251);
for(const row of relief)assert.ok(row.length===251&&row.every(Number.isFinite));

const road=require('../app/world/bell-road.json');
const memory={bells:0};
let saved=0;
const {offers,name}=new Function('VANETH','wildMemory','saveWildMemory','showGameToast','SOUND',
  read('app/world/bell-road.js')+'\nreturn {offers:bellRoadOffers(),name:bellRoadName};')(
    {'bell-road':road},memory,()=>saved=memory.bells,()=>{},{on:false});
for(const s of road.stations){
  assert.equal(name(s.x,s.z),s.name);
  assert.ok(road.path.some(([x,z,h])=>x===s.x&&z===s.z&&h===s.height));
  const e=offers.find(e=>e.id==='bell-'+s.id);
  assert.ok(Math.hypot(e.x-s.x,e.z-s.z)<e.r);
}
const [,gate,kilns,choir,winch,chapel]=offers;
for(const stop of [choir,winch,gate,choir,chapel])stop.act();
assert.equal(saved,13);
kilns.act();
assert.equal(saved,15);
chapel.act();
chapel.act();
assert.equal(saved,31);

const U=require('./life-core')().L.under;
const layouts=new Set();
for(let d=1;d<=U.LAST;d++){
  const a=U.make(1,d),b=U.make(887,d);
  for(const k of ['g','start','rooms','down','den','props','caches','torches'])assert.deepEqual(a[k],b[k],d+' '+k);
  layouts.add(JSON.stringify(a.g));
  const distances=U.flood(a.g,a.start.x,a.start.y);
  for(const {x,y} of [...a.caches,a.down||a.den])assert.ok(distances[y][x]>=0);
}
assert.equal(layouts.size,9);
console.log('Map checks passed for terrain, Bell Road, the chapel and nine distinct permanent floors.');
