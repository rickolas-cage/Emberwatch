// Use the actual slot adapter and life layer with an in-memory browser store.
'use strict';
const assert = require('node:assert/strict');
const source = require('node:fs').readFileSync(require('node:path').join(__dirname, '../app/renderer/index.html'), 'utf8');
const start = source.indexOf('function gameSlots(db)'), end = source.indexOf('const slots=gameSlots(', start);
assert.ok(start > 0 && end > start);
const open = new Function('db', source.slice(start, end) + 'return gameSlots(()=>db);');
const data = new Map();
let failKey;
const db = {
  getItem: k => data.get(k) ?? null,
  setItem(k,v) { if (k === failKey) throw Error('quota'); data.set(k,String(v)); },
  removeItem: k => data.delete(k)
};
const seed='emberwatch.vaneth.world-seed.v2', npc='emberwatch.vaneth-social-ledger.v1', wild='emberwatch.wilds.v1';
const shared=['emberwatch.personal-strains.v1','emberwatch.grow-smoke-archive.v1','emberwatch.peak-pro.warmups.v3.test','emberwatch.controls'];
for(const k of shared) data.set(k,'keep');
data.set(seed,'17');
assert.equal(open(db).info(1).occupied,false); // obsolete settings alone are not a save
data.set(npc,'memory');
data.set(wild,'forest');
data.set('emberwatch.game-state.v1','legacy');
const core=require('./life-core');
const first=open(db);
const boot=slots=>{ globalThis.EMBER={slotStorage:slots.storage}; return core().L; };
let life=boot(first);
life.newLife(17); life.state().day=8; life.state().coin=121;
assert.ok(life.save());
assert.equal(JSON.parse(data.get('emberwatch.life.v1')).day,8);
assert.equal(first.active,1);
first.rename(1,'  Original  ');
assert.equal(first.info(1).name,'Original');
assert.equal(first.info(2).occupied,false);
first.copy(2);
assert.throws(()=>first.copy(2));
first.select(2);
const second=open(db);
assert.equal(second.active,2);
assert.notEqual(second.recovery,first.recovery);
life=boot(second);
assert.ok(life.load());
assert.equal(life.state().coin,121);
assert.equal(second.storage.getItem(npc),'memory');
assert.equal(second.storage.getItem(wild),'forest');
life.state().day=9; life.save();
assert.equal(second.storage.getItem(seed),null); // copies leave old settings behind
assert.equal(first.info(1).day,8);
assert.equal(first.storage.getItem(seed),'17');
assert.equal(first.info(2).day,9);
failKey='emberwatch.slot.3.'+npc;
assert.throws(()=>second.copy(3),/quota/);
assert.equal(second.info(3).occupied,false);
failKey=undefined;
second.erase(1);
assert.equal(data.has(seed),false);
assert.throws(()=>first.storage.setItem(seed,'stale'));
assert.equal(second.info(1).occupied,false);
assert.equal(data.get('emberwatch.game-state.v1'),undefined);
second.erase(2);
assert.equal(life.save(),false);
assert.equal(open(db).info(2).occupied,false);
assert.notEqual(open(db).recovery,second.recovery);
for(const k of shared)assert.equal(data.get(k),'keep');
assert.throws(()=>open(db).select(5));

// A copied save resumes on the shared map, with a separate one-shot position.
const live=open(db), session=new Map();
live.storage.setItem('emberwatch.game-state.v3',JSON.stringify({world:{seed:5,layoutVersion:9},x:12,z:40,yaw:1}));
live.copy(4);
live.select(4,{setItem:(k,v)=>session.set(k,v),removeItem:k=>session.delete(k)});
const pos=JSON.parse(session.get(open(db).recovery));
assert.deepEqual([pos.x,pos.z,pos.layout,pos.reason],[12,40,9,'slot']);
console.log('Save slots passed legacy loading, copying, isolation, full storage, erasure and stale tabs.');
