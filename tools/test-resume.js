// Exercise the actual save and restore code with a fresh tab for each case.
// No renderer, browser storage or device is needed. Run with node tools/test-resume.js.
'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const read = name => fs.readFileSync(path.join(__dirname, '..', name), 'utf8');
const source = read('app/renderer/index.html');
assert.ok(source === read('index.html'), 'Pages and desktop builds differ');
function section(from, to) {
  const a = source.indexOf(from), b = source.indexOf(to, a);
  assert.ok(a >= 0 && b > a, 'missing game section ' + from);
  return source.slice(a, b);
}
const save = section('function savePosition()', 'function startAgain()');
const restore = section('(function recoverAfterContextLoss()', '\nloop();');
const doorway = {kind:'cell', outsideX:24, outsideZ:121};
function tab(activeInterior, blocked = false) {
  const data = new Map();
  return vm.createContext({
    RESUME:{}, CONTEXT_RECOVERY_KEY:'resume', WORLD_SEED:17, WORLD_LAYOUT_VERSION:1,
    activeInterior, player:{x:activeInterior ? 900 : 30,z:-100}, yaw:1, pitch:-.2,
    sessionStorage:data, visitedWardAtmosphere:new Set(), wardAt:()=>1,
    surfaceAt:()=>2, colliderBlocked:()=>blocked, messages:[],
  });
}
function roundTrip(reason, room, patch = {}, blocked = false) {
  const t = tab(room, blocked);
  vm.runInContext(`
    sessionStorage.setItem = sessionStorage.set;
    sessionStorage.getItem = sessionStorage.get;
    sessionStorage.removeItem = sessionStorage.delete;
    const showGameToast = message => messages.push(message);
    ${save}
  `, t);
  t.keepPlace(reason);
  t.keepPlace('away'); // touch pagehide during reload
  const data = t.sessionStorage;
  const record = JSON.parse(data.get('resume'));
  assert.equal(record.reason, reason);
  data.set('resume', JSON.stringify({...record, ...patch}));
  t.player = {x:0,z:0};
  t.yaw = t.pitch = 0;
  t.RESUME = {};
  vm.runInContext(restore, t);
  assert.equal(data.size, 0, 'resume must be single-use');
  return t;
}
for (const reason of ['controls','graphics','away']) {
  for (const room of [null,doorway]) {
    const t = roundTrip(reason, room);
    assert.equal(t.RESUME.restored, true);
    assert.equal(t.RESUME.skipTitle, reason !== 'away');
    assert.equal(t.messages.length, reason === 'graphics' ? 1 : 0);
    assert.deepEqual([t.player.x,t.player.y,t.player.z,t.yaw,t.pitch],
      [room ? 24 : 30,2,room ? 121 : -100,1,-.2]);
  }
}
for (const patch of [{seed:18},{layout:2},{x:900},{at:Date.now()-130000},{at:null},{z:'12'}]) {
  assert.equal(roundTrip('controls',doorway,patch).player.x,0);
}
assert.equal(roundTrip('graphics',null,{},true).player.x,0);
assert.equal(roundTrip('away',null,{reason:undefined,away:true,at:Date.now()-130000}).RESUME.skipTitle,false);
console.log('Resume checks passed for controls, graphics, phone suspension and invalid saves.');
