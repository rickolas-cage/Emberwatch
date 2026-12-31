// Puffco client tests against a SIMULATED device (tools/puffco/sim-device.js).
// No real Puffco takes part: a pass here is not proof on real hardware.
//
//   node tools/test-puffco.js [index.html] [--only text] [--seeds n] [--seed n] [--trace]
//
// The page's PUFF block is lifted out and run on a clock that never waits.
// One line per case; exit code 1 when any case fails. --seed replays one
// random run, --trace prints the device's log for each failure.
'use strict';
const fs = require('node:fs'), path = require('node:path'), vm = require('node:vm'), { createHash } = require('node:crypto'), { execFileSync } = require('node:child_process');
const { create, virtualClock, TIMINGS, UUIDS } = require('./puffco/sim-device.js');

const args = process.argv.slice(2), flag = name => { const i = args.indexOf('--' + name); return i < 0 ? null : args.splice(i, 2)[1]; };
const only = flag('only'), seeds = Number(flag('seeds') || 300), oneSeed = flag('seed'), trace = args.includes('--trace');
const file = path.resolve(args.find(a => !a.startsWith('--')) || path.join(__dirname, '../app/renderer/index.html'));

function liftClient(source, name) {
  const start = source.indexOf('const PUFF=(function(){'), end = source.indexOf('\n})();', start);
  if (start < 0 || end < 0) throw new Error('No PUFF block in ' + name);
  return new vm.Script(source.slice(start, end + 6) + '\nPUFF;', { filename: 'PUFF' });
}
const client = liftClient(fs.readFileSync(file, 'utf8'), file);

const CODES = ['unsupported', 'insecure', 'bluetooth-off', 'blocked', 'cancelled', 'unreachable', 'pairing-refused', 'pairing-busy', 'pairing-timeout', 'silent', 'unlock-refused', 'not-supported-device', 'dropped', 'timeout', 'gatt-busy', 'rejected', 'superseded', 'range', 'unconfirmed', 'not-sent', 'not-connected', 'format-unknown'];
const STAGES = ['choosing', 'connecting', 'retrying', 'pairing', 'unlocking', 'reading', 'connected'];
const SECOND = 1000, HANG = 240 * SECOND;
const fail = message => { throw new Error(message); };
const check = (condition, message) => { if (!condition) fail(message); };
const equal = (a, b, what) => check(Object.is(a, b), what + ': expected ' + JSON.stringify(b) + ', got ' + JSON.stringify(a));
const near = (a, b, what, by = .06) => check(typeof a === 'number' && Math.abs(a - b) <= by, what + ': expected ' + b + ', got ' + a);
const show = o => o.hung ? 'never settled' : o.error ? 'rejected ' + (o.error.code || 'without a code') + ' "' + String(o.error.message || o.error).slice(0, 150) + '"' : 'resolved ' + JSON.stringify(o.value);

// ---- one page with one simulated device ------------------------------------
const stray = []; process.on('unhandledRejection', e => stray.push('unhandled rejection: ' + String(e && e.message || e))); process.on('uncaughtException', e => stray.push('uncaught: ' + String(e && e.stack || e).slice(0, 300)));
function page(options = {}, script = client) {
  const clock = virtualClock(), sim = create({ ...options, clock: clock.radio }), checkbox = { checked: !!options.showAll };
  class PageDate extends Date { constructor(...a) { if (a.length) super(...a); else super(1.8e12 + clock.now()); } static now() { return 1.8e12 + clock.now(); } }
  const store = new Map(), nothing = () => {};
  const window = { isSecureContext: options.secure !== false, addEventListener: nothing, removeEventListener: nothing };
  const navigator = { userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Safari/537.36', platform: 'Win32' };
  if (options.webBluetooth !== false) navigator.bluetooth = sim.bluetooth;
  const PUFF = script.runInNewContext({
    window, navigator, document: { getElementById: id => id === 'puffAllDevices' ? checkbox : null, addEventListener: nothing, removeEventListener: nothing, visibilityState: 'visible', hidden: false },
    localStorage: { getItem: k => store.has(k) ? store.get(k) : null, setItem: (k, v) => store.set(k, String(v)), removeItem: k => store.delete(k) },
    isSecureContext: window.isSecureContext, addEventListener: nothing, removeEventListener: nothing,
    setTimeout: clock.setTimeout, clearTimeout: clock.clearTimeout, performance: { now: clock.now }, Date: PageDate,
    crypto: { subtle: { digest: async (_name, data) => { const d = createHash('sha256').update(Buffer.from(data.buffer || data, data.byteOffset || 0, data.byteLength)).digest(); return Uint8Array.from(d).buffer; } } },
    TextEncoder, TextDecoder, Uint8Array, DataView, ArrayBuffer, atob, btoa, Error, TypeError, RangeError, DOMException, Event, EventTarget, AbortController, queueMicrotask, console
  });
  const p = {
    PUFF, sim, clock, stages: [], drops: [],
    // Runs until the promise settles, or says that it never did.
    async settle(promise, limit = HANG) {
      const from = clock.now(), out = { hung: true }; let done = false;
      Promise.resolve(promise).then(value => { done = true; delete out.hung; out.value = value; }, error => { done = true; delete out.hung; out.error = error; });
      await new Promise(r => setImmediate(r));
      while (!done && clock.now() - from < limit && await clock.step(from + limit));
      out.ms = clock.now() - from; return out;
    },
    begin(name, how) { // connect or reconnect, watched for writes it must not make
      let promise; sim.handshake(true);
      const call = () => { try { promise = PUFF[name]({ onStage: s => p.stages.push(s) }); } catch (error) { promise = Promise.reject(error); } };
      if (how === 'press') sim.press('connect', call); else call();
      promise = Promise.resolve(promise); const over = () => sim.handshake(false); promise.then(over, over); return mine(promise);
    },
    connect: () => p.settle(p.begin('connect', 'press')),
    reconnect: () => p.settle(p.begin('reconnect')),
    async up() { const r = await p.connect(); check(r.value, 'connect ' + show(r)); return r; },
    // A call from the player's own press, or without one.
    press(kind, f) { let r; sim.press(kind, () => { r = attempt(f); }); return r; },
    heat: () => p.press('heat', () => PUFF.mode('heat', { press: true })),
    boost: () => p.press('boost', () => PUFF.mode('boost', { press: true })),
    stop: () => p.press('stop', () => PUFF.stop()),
    wait: ms => clock.run(ms)
  };
  PUFF.onDrop = reason => p.drops.push(reason);
  return p;
}
const mine = promise => { promise.catch(() => {}); return promise; }; // looked at later, so not a stray rejection
const attempt = f => { try { return mine(Promise.resolve(f())); } catch (error) { return mine(Promise.reject(error)); } };
function coded(outcome, codes, what) {
  check(!outcome.hung, what + ' never settled'); check(outcome.error, what + ' should have been refused but ' + show(outcome));
  check(outcome.error instanceof Error, what + ' rejected with something that is not an Error');
  check(codes.includes(outcome.error.code), what + ': expected ' + (codes === CODES ? 'a code from the contract' : 'code ' + codes.join(' or ')) + ', got ' + show(outcome));
  check(typeof outcome.error.message === 'string' && outcome.error.message.length > 10, what + ' has no message');
}
const settled = (o, what) => { check(!o.hung, what + ' never settled'); if (o.error) coded(o, CODES, what); };
const released = p => { check(!p.sim.connected, 'the link was left open'); equal(p.sim.pendingConnects, 0, 'connects left pending'); };
// After a failure with a cause that has gone, the next press must work.
async function thenConnects(p) { p.sim.clear(); const r = await p.connect(); check(r.value, 'the next connect ' + show(r)); return r; }

const cases = [];
const test = (name, options, run) => { if (typeof options === 'function') { run = options; options = {}; } cases.push({ name, options, run }); };

// ---- connecting --------------------------------------------------------------
for (const kind of ['peak', 'proxy']) for (const timing of Object.keys(TIMINGS)) test(`${kind} connects, ${timing}`, { kind, timing }, async p => {
  const r = await p.up(); equal(r.value.protocol, 'Lorax', 'protocol'); check(r.value.name, 'no name');
  for (let round = 0; round < 3; round++) {
    const read = async name => { const o = await p.settle(p.PUFF[name]()); check('value' in o, name + ' ' + show(o)); return o.value; };
    equal(await read('state'), 5, 'state'); near(await read('temp'), 265.6, 'target °C'); near(await read('sessionTime'), 40, 'session s'); near(await read('heaterTemp'), 19.2, 'heater °C'); near((await read('battery')).percent, 42.07, 'battery'); equal(await read('activeProfile'), 1, 'profile');
  }
  equal(p.PUFF.numberFormat, kind === 'proxy' ? 'integer' : 'float', 'number format'); equal(p.sim.stats.refusals, 0, 'operations the browser refused');
  check(r.ms < 9 * SECOND, 'took ' + r.ms + ' ms');
});
for (const [kind, model] of [['peak', 'Peak Pro'], ['proxy', 'Proxy']]) test(`${kind}: model is ${model}`, { kind }, async p => { const r = await p.up(); equal(r.value.model, model, 'connect().model'); equal(p.PUFF.model, model, 'PUFF.model'); });
test('a plain connect sends limits, seed, unlock, then only reads', async p => {
  await p.up(); const ops = p.sim.log.filter(l => l.op !== undefined).map(l => l.op);
  check([0, 1, 2].every(op => ops.filter(o => o === op).length === 1) && ops.every(op => [0, 1, 2, 16].includes(op)), 'commands: ' + ops.join(' ')); equal(p.sim.writes.length, 0, 'writes');
});
test('the chooser opens inside the click', async p => { await p.up(); equal(p.sim.stats.choosers, 1, 'choosers'); check(p.sim.log.find(l => /^requestDevice/.test(l.what)).inPress, 'requestDevice was called after the click had ended'); });
test('stages run from choosing to connected', async p => {
  await p.up(); check(p.stages.length, 'onStage was never called'); equal(p.stages[0], 'choosing', 'first stage'); equal(p.stages.at(-1), 'connected', 'last stage');
  check(p.stages.every(s => STAGES.includes(s)), 'unknown stage in ' + p.stages); check(['connecting', 'unlocking', 'reading'].every(s => p.stages.includes(s)), 'stages: ' + p.stages);
});
test('"show every device" connects too', { showAll: true }, async p => { await p.up(); });
test('no event channel: still connects', { eventChannel: false }, async p => { await p.up(); });
test('command channel that only takes acknowledged writes', { writeProps: { write: true, writeWithoutResponse: false } }, async p => { await p.up(); });
test('slow link connects', async p => { p.sim.fault('slow-link'); await p.up(); });
test('the members the page already uses are all there', async p => {
  const need = 'connect connected device protocol lastProfileSlotRaw connectLog notePairing numberFormat heaterPath readOnly disconnect battery temp heaterTemp sessionTime profileRgb state activeProfile setTemp activateProfile setSessionTime setProfileRgb mode'.split(' ');
  const added = 'reconnect canReconnect cancelConnect connecting onDrop stop model forget'.split(' '), missing = [...need, ...added].filter(k => !(k in p.PUFF)); equal(missing.join(' '), '', 'missing');
});
test('legacy Peak connects', { kind: 'legacy' }, async p => { const r = await p.up(); equal(r.value.protocol, 'legacy', 'protocol'); equal(p.PUFF.model, 'Puffco', 'model'); near((await p.settle(p.PUFF.temp())).value, 265.6, 'target °C'); });
test('legacy Peak is read only', { kind: 'legacy' }, async p => {
  await p.up(); equal(p.PUFF.readOnly, true, 'readOnly');
  for (const work of [() => p.PUFF.mode('heat', { press: true }), () => p.PUFF.mode('boost', { press: true }), () => p.PUFF.setTemp(260), () => p.PUFF.activateProfile(1, 260)]) equal((await p.settle(work())).error?.code, 'old-firmware', 'refusal');
  equal(p.sim.log.filter(line => /LEGACY WRITE/.test(JSON.stringify(line))).length, 0, 'writes');
});

// ---- pairing -------------------------------------------------------------------
for (const [name, options] of [['answered in 3 s', {}], ['answered in 20 s', { pairMs: 20000 }], ['already under way in Windows, done after 8 s', { pairing: 'busy' }]])
  test('first pairing, ' + name, { bonded: false, ...options }, async p => { await p.up(); check(p.sim.bonded, 'not bonded'); check(p.stages.includes('pairing'), 'no pairing stage: ' + p.stages); });
for (const pairing of ['cancelled', 'rejected', 'failed']) test('pairing ' + pairing + ' is not tried again', { bonded: false, pairing }, async p => {
  const r = await p.connect(); coded(r, ['pairing-refused'], 'connect'); equal(p.sim.stats.bondReads, 1, 'pairing attempts'); released(p); await thenConnects(p);
});
test('pairing stuck in Windows', { bonded: false, pairing: 'stuck' }, async p => {
  const r = await p.connect(); coded(r, ['pairing-busy'], 'connect'); check(r.ms < 60 * SECOND, 'took ' + r.ms + ' ms'); released(p);
  p.sim.restartPC(); const again = await p.connect(); check(again.value, 'after a restart ' + show(again));
});
test('pairing prompt never answered', { bonded: false, pairing: 'never' }, async p => { const r = await p.connect(); coded(r, ['pairing-timeout'], 'connect'); check(r.ms >= 25 * SECOND, 'gave the player only ' + r.ms + ' ms'); check(r.ms < 150 * SECOND, 'took ' + r.ms + ' ms'); equal(p.sim.stats.bondReads, 1, 'pairing attempts'); released(p); await thenConnects(p); });
test('pairing times out in Windows', { bonded: false, pairing: 'timeout' }, async p => { const r = await p.connect(); coded(r, ['pairing-timeout', 'pairing-refused'], 'connect'); equal(p.sim.stats.bondReads, 1, 'pairing attempts'); released(p); });
test('link lost while pairing', { bonded: false, pairing: 'drop' }, async p => { const r = await p.connect(); coded(r, ['pairing-refused', 'dropped'], 'connect'); check(p.sim.stats.bondReads <= 1, 'pairing was tried ' + p.sim.stats.bondReads + ' times'); released(p); await thenConnects(p); });
test('link lost just after bonding: that press or the next connects', { bonded: false, dropAfterBond: 1 }, async p => { const r = await p.connect(); settled(r, 'connect'); if (r.error) await thenConnects(p); });
test('bonded in Windows but silent', { silent: true }, async p => { const r = await p.connect(); coded(r, ['silent'], 'connect'); check(r.ms < 60 * SECOND, 'took ' + r.ms + ' ms'); released(p); await thenConnects(p); });

// ---- refusals before a link exists -----------------------------------------
for (const [name, options, codes] of [
  ['Bluetooth off', { radio: false }, ['bluetooth-off']], ['blocked by policy', { chooser: 'policy' }, ['blocked']], ['switched off in the browser', { chooser: 'disabled' }, ['blocked']], ['permission refused', { chooser: 'denied' }, ['blocked']],
  ['chooser closed', { chooser: 'cancel' }, ['cancelled']], ['nothing in the chooser', { advertising: false }, ['cancelled']],
  ['no Web Bluetooth', { webBluetooth: false }, ['unsupported']], ['opened from a file (such a page has no navigator.bluetooth either)', { webBluetooth: false, secure: false }, ['insecure']]
]) test(name, options, async p => { const r = await p.connect(); coded(r, codes, 'connect'); check(p.sim.stats.choosers <= 1, 'opened ' + p.sim.stats.choosers + ' choosers'); equal(p.PUFF.connected, false, 'connected'); equal(p.sim.stats.connectCalls, 0, 'connects'); });
test('without a click the browser refuses, and nothing hangs', async p => { const r = await p.settle(p.begin('connect')); coded(r, CODES, 'connect'); });

// ---- a link that will not come up -------------------------------------------
for (const fault of ['out-of-range', 'asleep-hang', 'held-by-another-app']) test(fault, async p => { p.sim.fault(fault); const r = await p.connect(); coded(r, ['unreachable'], 'connect'); check(p.sim.stats.connectCalls <= 3, p.sim.stats.connectCalls + ' connects'); check(r.ms < 120 * SECOND, 'took ' + r.ms + ' ms'); released(p); await thenConnects(p); });
for (const n of [1, 2]) test(`first ${n} connects fail, then it works`, { connectFails: n }, async p => { await p.up(); equal(p.sim.stats.connectCalls, n + 1, 'connects'); equal(p.sim.stats.choosers, 1, 'choosers'); check(p.PUFF.connectLog.join(' ').includes('Connection attempt failed'), 'the browser’s own words are not in connectLog'); });
test('every connect fails: three tries, then says so', { connectFails: 99 }, async p => { const r = await p.connect(); coded(r, ['unreachable'], 'connect'); equal(p.sim.stats.connectCalls, 3, 'connects'); released(p); });
test('services missing the first time', { servicesMissing: 1 }, async p => { await p.up(); });
test('no services at all the first time', { noServices: 1 }, async p => { await p.up(); });
test('not a Puffco', { kind: 'other', showAll: true }, async p => { const r = await p.connect(); coded(r, ['not-supported-device'], 'connect'); released(p); });
test('the bond read is refused as busy twice', { busyReads: 2 }, async p => { await p.up(); });
test('unlock refused both ways', { unlock: 'refused' }, async p => { const r = await p.connect(); coded(r, ['unlock-refused'], 'connect'); check(p.sim.stats.counts[1] <= 2, 'unlocked ' + p.sim.stats.counts[1] + ' times'); released(p); });
test('unlock by the second form', { unlock: 'second' }, async p => { await p.up(); equal(p.sim.stats.counts[1], 2, 'unlocks'); });
test('writes that never finish', { hungWrites: true }, async p => { const r = await p.connect(); settled(r, 'connect'); check(r.error, 'connected though no write ever finishes'); released(p); await thenConnects(p); });
test('reads that never finish', { hungReads: true }, async p => { const r = await p.connect(); settled(r, 'connect'); check(r.error, 'connected though no read ever finishes'); released(p); await thenConnects(p); });
for (const action of ['twice', 'garbage']) test('handshake replies: ' + action, async p => { p.sim.onReply({ action }); await p.up(); near((await p.settle(p.PUFF.temp())).value, 265.6, 'target °C'); });
for (const [op, name] of [[2, 'limits'], [0, 'seed'], [1, 'unlock'], [16, 'first read']]) for (const action of ['lose', 'late']) test(`${name} reply ${action === 'lose' ? 'lost' : '6 s late'}`, async p => { p.sim.onReply({ op, nth: 1, action }); const r = await p.connect(); settled(r, 'connect'); if (r.error) { released(p); await thenConnects(p); } else near((await p.settle(p.PUFF.temp())).value, 265.6, 'target °C'); });

// Every GATT step of a first connect, in turn, for each way it can go wrong.
for (const [what, option] of [['the link drops', 'dropAtOp'], ['the browser never answers', 'hangAtOp'], ['the step fails', 'failAtOp']]) test(`${what} at every step of the handshake`, { bonded: false }, async () => {
  const wrong = [], probe = page({ bonded: false }); const good = await probe.connect(); check(good.value, 'plain connect ' + show(good));
  const steps = probe.sim.stats.ops, label = n => (probe.sim.log.find(l => l.n === n) || {}).what;
  for (let n = 1; n <= steps; n++) {
    const p = page({ bonded: false, [option]: n });
    try { const r = await p.connect(); settled(r, 'connect'); if (r.error) released(p); await p.wait(2 * SECOND); const again = await thenConnects(p); check(again.value, 'again'); if (option !== 'hangAtOp') equal(p.sim.stats.refusals, 0, 'refused operations'); clean(p); } catch (error) { wrong.push(label(n) + ': ' + error.message); }
  }
  check(!wrong.length, wrong.length + ' of ' + steps + ' steps: ' + wrong.slice(0, 2).join(' | '));
});
test('drops that leave the browser’s promises hanging', { bonded: false }, async () => { for (const n of [2, 5, 8, 11, 14]) { const p = page({ bonded: false, dropAtOp: n, stuckOnDrop: true }); const r = await p.connect(); settled(r, 'connect, drop at op ' + n); await thenConnects(p); clean(p); } });
test('the page freezes for 4 or 12 s anywhere in the connect', async () => {
  const wrong = []; for (const freeze of [4000, 12000]) for (let at = 1250; at < 4200; at += 97) {
    const p = page(); const connecting = p.begin('connect', 'press'); await p.wait(at); p.clock.stall(freeze); const r = await p.settle(connecting); if (!r.value) wrong.push(freeze + ' ms at ' + at + ' ' + show(r));
  } check(!wrong.length, wrong.length + ' of 62: ' + wrong[0]);
});

// ---- one attempt at a time -----------------------------------------------------
for (const [stage, at, options] of [['connecting', 1500, {}], ['connecting to an absent device', 8000, { reach: 'hang' }], ['pairing', 4000, { bonded: false, pairing: 'never' }], ['waiting out a pairing', 5000, { bonded: false, pairing: 'busy' }], ['unlocking', 3000, { replyMs: 700 }]]) test('cancel while ' + stage, options, async p => {
  const connecting = p.begin('connect', 'press'); await p.wait(at); equal(p.PUFF.connecting, true, 'connecting'); p.PUFF.cancelConnect(); const r = await p.settle(connecting);
  coded(r, ['superseded'], 'connect'); check(r.ms <= 500, 'took ' + r.ms + ' ms to stop'); await p.wait(100); released(p); equal(p.PUFF.connecting, false, 'connecting afterwards'); equal(p.drops.length, 0, 'onDrop calls'); await thenConnects(p);
});
test('a second connect replaces the first', async p => { const first = p.begin('connect', 'press'); await p.wait(2000); const second = p.begin('connect', 'press'); const b = await p.settle(second), a = await p.settle(first); coded(a, ['superseded'], 'the first'); check(b.value, 'the second ' + show(b)); await p.wait(20 * SECOND); check(p.PUFF.connected, 'the old attempt closed the new link'); near((await p.settle(p.PUFF.temp())).value, 265.6, 'target °C'); equal(p.drops.length, 0, 'onDrop calls'); });
test('connecting again while connected', async p => { await p.up(); await p.up(); check(p.PUFF.connected, 'not connected'); equal(p.drops.length, 0, 'onDrop calls'); });

// ---- losing the link and coming back -------------------------------------------
for (const kind of ['peak', 'proxy']) test(kind + ': a drop is reported once, and reconnect needs no chooser', { kind }, async p => {
  await p.up(); p.sim.drop(); await p.wait(50); equal(p.drops.length, 1, 'onDrop calls'); equal(p.PUFF.connected, false, 'connected'); equal(p.PUFF.canReconnect, true, 'canReconnect');
  const r = await p.reconnect(); check(r.value, 'reconnect ' + show(r)); equal(p.sim.stats.choosers, 1, 'choosers'); equal(p.sim.writes.length, 0, 'writes'); near((await p.settle(p.PUFF.temp())).value, 265.6, 'target °C');
});
test('disconnect() is not a drop', async p => { await p.up(); p.PUFF.disconnect(); await p.wait(SECOND); equal(p.drops.length, 0, 'onDrop calls'); released(p); equal(p.sim.listeners(), 0, 'listeners left behind'); });
test('forget() drops the remembered device', async p => { await p.up(); p.PUFF.disconnect(); equal(p.PUFF.canReconnect, true, 'canReconnect before'); p.PUFF.forget(); equal(p.PUFF.canReconnect, false, 'canReconnect after'); coded(await p.reconnect(), CODES, 'reconnect'); equal(p.sim.stats.choosers, 1, 'choosers'); });
test('ten drops and reconnects leak nothing', async p => { await p.up(); const before = p.sim.listeners(); for (let i = 0; i < 10; i++) { p.sim.drop(); await p.wait(50); const r = await p.reconnect(); check(r.value, 'reconnect ' + (i + 1) + ' ' + show(r)); } check(p.sim.listeners() <= before, 'listeners went from ' + before + ' to ' + p.sim.listeners()); equal(p.drops.length, 10, 'onDrop calls'); });
test('reconnect while it is out of range', async p => { await p.up(); p.sim.fault('out-of-range'); p.sim.drop(); await p.wait(50); const r = await p.reconnect(); coded(r, ['unreachable'], 'reconnect'); released(p); equal(p.PUFF.canReconnect, true, 'canReconnect'); equal(p.drops.length, 1, 'onDrop calls'); p.sim.clear(); const again = await p.reconnect(); check(again.value, 'back in range ' + show(again)); });
test('after a reload: one remembered Puffco', { getDevices: 'one' }, async p => { await p.wait(SECOND); equal(p.PUFF.canReconnect, true, 'canReconnect'); const r = await p.reconnect(); check(r.value, 'reconnect ' + show(r)); equal(p.sim.stats.choosers, 0, 'choosers'); });
test('after a reload: two remembered, so it does not guess', { getDevices: 'two' }, async p => { await p.wait(SECOND); equal(p.PUFF.canReconnect, false, 'canReconnect'); coded(await p.reconnect(), CODES, 'reconnect'); equal(p.sim.stats.connectCalls, 0, 'connects'); });
test('three unanswered commands: the link is dead', async p => { await p.up(); p.sim.fault('silent'); for (let i = 0; i < 3; i++) coded(await p.settle(p.PUFF.state()), ['timeout', 'dropped'], 'read ' + (i + 1)); await p.wait(SECOND); equal(p.drops.length, 1, 'onDrop calls'); released(p); });
test('one unanswered command is only that', async p => { await p.up(); p.sim.onReply({ op: 16, nth: 1, action: 'lose' }); coded(await p.settle(p.PUFF.state()), ['timeout'], 'the read'); equal((await p.settle(p.PUFF.state())).value, 5, 'next state'); equal(p.drops.length, 0, 'onDrop calls'); });

// ---- commands ----------------------------------------------------------------------
test('thirty reads at once', { timing: 'reply-first' }, async p => { await p.up(); const all = await p.settle(Promise.all(Array.from({ length: 30 }, (_, i) => p.PUFF[['state', 'temp', 'battery'][i % 3]]()))); check(all.value, show(all)); equal(p.sim.stats.refusals, 0, 'refused operations'); });
test('a refused command carries its status', async p => { await p.up(); p.sim.onReply({ op: 16, nth: 1, action: 'code', code: 9 }); const r = await p.settle(p.PUFF.state()); coded(r, ['rejected'], 'read'); equal(r.error.lorax, 9, 'error.lorax'); });
test('nothing connected: every call says so', async p => { for (const f of [() => p.PUFF.state(), () => p.PUFF.temp(), () => p.PUFF.setTemp(250), () => p.PUFF.stop()]) coded(await p.settle(attempt(f)), ['not-connected'], String(f).slice(6)); coded(await p.settle(p.heat()), ['not-connected', 'not-sent'], 'heat'); });
for (const kind of ['peak', 'proxy']) test(kind + ': settings are stored in the device’s own numbers', { kind }, async p => {
  await p.up(); const ok = async (promise, what) => { const r = await p.settle(promise); check(!r.error && !r.hung, what + ' ' + show(r)); return r.value; };
  await ok(p.PUFF.setTemp(254.4), 'setTemp'); near(p.sim.value('/u/app/hc/1/temp'), 254.4, 'slot °C'); await ok(p.PUFF.setSessionTime(55), 'setSessionTime'); near(p.sim.value('/p/app/thc/time'), 55, 'session s'); near(p.sim.value('/u/app/hc/1/time'), 55, 'slot s');
  await ok(p.PUFF.activateProfile(2, 270), 'activateProfile'); equal(p.sim.table['/p/app/hcs'][0], 2, 'slot'); near(p.sim.value('/p/app/thc/temp'), 270, 'target °C');
  const light = await p.settle(attempt(() => p.PUFF.setProfileRgb([255, 0, 32]))), lit = p.sim.writes.filter(w => /colr/.test(w.path)).length;
  if (kind === 'proxy') { check(light.error, 'the light was not refused'); equal(lit, 0, 'light writes'); } else check(!light.error && lit === 1, 'light ' + show(light));
});
test('temperatures and durations out of range never leave', async p => {
  await p.up(); const n = p.sim.writes.length;
  for (const c of [149, 316, -1, 0, NaN, Infinity, undefined, null, '250']) { coded(await p.settle(attempt(() => p.PUFF.setTemp(c))), ['range'], 'setTemp(' + c + ')'); coded(await p.settle(attempt(() => p.PUFF.activateProfile(1, c))), ['range'], 'activateProfile(1, ' + c + ')'); }
  for (const s of [14, 121, 0, NaN, Infinity, undefined, '40']) coded(await p.settle(attempt(() => p.PUFF.setSessionTime(s))), ['range'], 'setSessionTime(' + s + ')');
  equal(p.sim.writes.length, n, 'writes');
});
test('number format unknown: settings refused, stop works', { zeroNumbers: true }, async p => { await p.up(); coded(await p.settle(attempt(() => p.PUFF.setTemp(250))), ['format-unknown'], 'setTemp'); coded(await p.settle(attempt(() => p.PUFF.setSessionTime(40))), ['format-unknown'], 'setSessionTime'); equal(p.sim.writes.length, 0, 'writes'); const s = await p.settle(p.stop()); check(!s.error && !s.hung, 'stop ' + show(s)); equal(p.sim.modeWrites(8).length, 1, 'stops'); });

// ---- heat ------------------------------------------------------------------------------
for (const kind of ['peak', 'proxy']) test(kind + ': heat, boost and stop from presses', { kind }, async p => {
  await p.up(); let r = await p.settle(p.heat()); check(!r.error && !r.hung, 'heat ' + show(r)); equal((await p.settle(p.PUFF.state())).value, 7, 'state'); await p.wait(21 * SECOND); equal((await p.settle(p.PUFF.state())).value, 8, 'state when hot');
  r = await p.settle(p.boost()); check(!r.error && !r.hung, 'boost ' + show(r)); r = await p.settle(p.stop()); check(!r.error && !r.hung, 'stop ' + show(r)); equal((await p.settle(p.PUFF.state())).value, 9, 'state after stop');
  equal(p.sim.modeWrites().map(w => w.value[0]).join(), '7,9,8', 'mode writes');
});
test('no press, no heat', async p => { await p.up(); for (const f of [() => p.PUFF.mode('heat'), () => p.PUFF.mode('boost'), () => p.PUFF.mode('heat', {}), () => p.PUFF.mode('heat', { press: false }), () => p.PUFF.mode('heat', { press: 1 }), () => p.PUFF.mode('boost', null)]) coded(await p.settle(attempt(f)), CODES, String(f).slice(6)); equal(p.sim.modeWrites().length, 0, 'mode writes'); });
for (const [what, spoil] of [['the reply is lost', p => p.sim.onReply({ op: 17, nth: 1, action: 'lose' })], ['the reply is lost and the write hangs', p => { p.sim.fault('hung-write'); p.sim.onReply({ op: 17, nth: 1, action: 'lose' }); }], ['the write fails', p => p.sim.set({ failAtOp: p.sim.stats.ops + 1 })], ['the link drops', p => p.sim.set({ dropAtOp: p.sim.stats.ops + 1 })]]) test('heat, but ' + what + ': unconfirmed, never sent twice', { replyMs: 60 }, async p => {
  await p.up(); spoil(p); if (what === 'the write fails') p.sim.onReply({ op: 17, nth: 1, action: 'lose' }); coded(await p.settle(p.heat()), ['unconfirmed'], 'heat'); equal(p.sim.modeWrites(7).length, 1, 'heats');
  await p.wait(10 * SECOND); p.sim.clear(); if (!p.PUFF.connected) { const r = await p.reconnect(); check(r.value, 'reconnect ' + show(r)); equal((await p.settle(p.PUFF.state())).value, 7, 'the device carries on'); } await p.wait(60 * SECOND); equal(p.sim.modeWrites(7).length, 1, 'heats later');
});
test('heat refused by the device', async p => { await p.up(); p.sim.onReply({ op: 17, nth: 1, action: 'code', code: 3 }); coded(await p.settle(p.heat()), ['rejected', 'unconfirmed'], 'heat'); await p.wait(30 * SECOND); equal(p.sim.modeWrites(7).length, 1, 'heats'); });
test('a heat held up for 2 s is refused, not sent late', async p => { await p.up(); p.sim.onReply({ op: 16, times: 2, action: 'lose' }); const reads = [mine(p.PUFF.state()), mine(p.PUFF.temp())]; const r = await p.settle(p.heat()); await p.settle(Promise.allSettled(reads)); coded(r, ['not-sent'], 'heat'); await p.wait(30 * SECOND); equal(p.sim.modeWrites(7).length, 0, 'heats'); });
test('a heat caught behind a frozen page is not sent late', async p => { await p.up(); const read = p.settle(p.PUFF.state()), heat = p.heat(); await p.wait(5); p.clock.stall(5000); settled(await p.settle(heat), 'heat'); await read; await p.wait(10 * SECOND); });
test('stop goes ahead of queued work', { replyMs: 80 }, async p => { await p.up(); const reads = Array.from({ length: 12 }, () => p.PUFF.temp().catch(() => {})); await p.wait(5); const from = p.sim.log.length, r = await p.settle(p.stop()); check(!r.error && !r.hung, 'stop ' + show(r)); const ahead = p.sim.log.slice(from).filter(l => l.op !== undefined).findIndex(l => l.op === 17); check(ahead >= 0 && ahead <= 1, ahead + ' commands went before it'); await p.settle(Promise.all(reads)); });
test('stop while another command hangs', async p => { await p.up(); await p.settle(p.heat()); p.sim.onReply({ op: 16, times: 1, action: 'lose' }); const read = p.settle(p.PUFF.temp()); await p.wait(20); const r = await p.settle(p.stop()); check(!r.error && !r.hung, 'stop ' + show(r)); check(r.ms < 4 * SECOND, 'took ' + r.ms + ' ms'); await read; equal((await p.settle(p.PUFF.state())).value, 9, 'state'); });
test('a stop overtakes and cancels a heat still waiting', { replyMs: 500 }, async p => { await p.up(); const read = p.settle(p.PUFF.temp()); await p.wait(5); const heat = p.heat(); const stop = p.stop(); const h = await p.settle(heat), s = await p.settle(stop); await read; coded(h, ['superseded', 'not-sent'], 'heat'); check(!s.error, 'stop ' + show(s)); await p.wait(10 * SECOND); equal(p.sim.modeWrites(7).length, 0, 'heats'); });
test('a write that never finishes does not lock Stop out', async p => { await p.up(); await p.wait(SECOND); p.sim.fault('hung-write'); const h = await p.settle(p.heat()); check(h.error === undefined, 'heat ' + show(h)); p.sim.clear(); const first = await p.settle(p.stop()); if (first.error) { check(!p.PUFF.connected, 'still connected after a failed stop'); equal(p.drops.length, 1, 'drops'); const r = await p.reconnect(); check(r.value, 'reconnect ' + show(r)); const again = await p.settle(p.stop()); check(!again.error, 'stop ' + show(again)); } equal(p.sim.modeWrites(8).length, 1, 'stops'); equal(p.sim.modeWrites(7).length, 1, 'heats'); });
test('the two seconds count from the real press', async p => { await p.up(); const at = p.clock.now(); await p.wait(2500); coded(await p.settle(attempt(() => p.PUFF.mode('heat', { press: true, pressedAt: at }))), ['not-sent'], 'heat'); equal(p.sim.modeWrites(7).length, 0, 'heats'); });
test('a heat pressed before Stop is not sent after it', async p => { await p.up(); const at = p.clock.now(); await p.wait(100); await p.settle(p.stop()); coded(await p.settle(attempt(() => p.PUFF.mode('heat', { press: true, pressedAt: at }))), ['superseded', 'not-sent'], 'heat'); equal(p.sim.modeWrites(7).length, 0, 'heats'); });
test('a stop whose reply is lost is sent again', async p => { await p.up(); await p.settle(p.heat()); p.sim.onReply({ op: 17, nth: 1, action: 'lose' }); const r = await p.settle(p.stop()); check(!r.error, 'stop ' + show(r)); equal(p.sim.modeWrites(8).length, 2, 'stops'); });
test('a stop the device refuses is not called done', async p => { await p.up(); await p.settle(p.heat()); p.sim.onReply({ op: 17, nth: 1, action: 'code', code: 3 }); coded(await p.settle(p.stop()), ['rejected', 'unconfirmed'], 'stop'); });
test('cancelled and tried again while the pairing prompt is still open', { bonded: false, promptMs: 14000 }, async p => { const c = p.begin('connect', 'press'); await p.wait(8000); p.PUFF.cancelConnect(); await p.settle(c); const r = await p.connect(); check(r.value, 'second try ' + show(r)); });
test('odd bytes never settle the number format', async () => { const scope = p => p.PUFF.numberFormat; for (const kind of ['peak', 'proxy']) for (const raw of [[255, 255, 255, 255], [0, 0, 0, 128], [0, 0, 0, 1], [1, 0, 0, 0], [0, 0, 192, 127]]) { const p = page({ kind }); p.sim.set({ rawTime: raw }); await p.up(); equal(scope(p), kind === 'proxy' ? 'integer' : 'float', kind + ' with ' + raw.join()); } });
test('a device that worked is not disowned when Windows lists nothing', async p => { await p.up(); p.sim.set({ noServices: 3 }); p.sim.drop(); await p.wait(50); let r = await p.reconnect(); coded(r, ['unreachable'], 'reconnect'); equal(p.PUFF.canReconnect, true, 'canReconnect'); r = await p.reconnect(); check(r.value, 'reconnect again ' + show(r)); });
test('drop in mid-heat: reconnect only looks', async p => { await p.up(); await p.settle(p.heat()); await p.wait(25 * SECOND); const n = p.sim.writes.length; p.sim.drop(); await p.wait(50); const r = await p.reconnect(); check(r.value, 'reconnect ' + show(r)); equal((await p.settle(p.PUFF.state())).value, 8, 'state'); equal(p.sim.writes.length, n, 'writes'); });

// ---- wording -------------------------------------------------------------------------
test('messages are plain, and a Proxy is not called a Peak', async () => {
  const wrong = []; for (const [kind, options] of [['peak', { reach: 'fail' }], ['peak', { bonded: false, pairing: 'stuck' }], ['peak', { bonded: false, pairing: 'cancelled' }], ['peak', { silent: true }], ['peak', { unlock: 'refused' }], ['peak', { radio: false }], ['proxy', { silent: true }], ['proxy', { reach: 'fail' }]]) {
    const p = page({ kind, ...options }), r = await p.connect(); const m = String(r.error && r.error.message);
    if (/GATT|NetworkError|DOMException|undefined|NaN|\[object|characteristic|UUID/.test(m)) wrong.push('jargon: ' + m.slice(0, 120)); if (kind === 'proxy' && /Peak/.test(m)) wrong.push('Peak for a Proxy: ' + m.slice(0, 120));
  } check(!wrong.length, wrong.length + ': ' + wrong[0]);
});
test('a connected Proxy is never called a Peak', { kind: 'proxy' }, async p => { await p.up(); p.sim.onReply({ op: 16, nth: 1, action: 'code', code: 9 }); const r = await p.settle(p.PUFF.state()); check(r.error && !/Peak/.test(r.error.message), show(r)); });

// ---- what must hold in every case ----------------------------------------------------
function clean(p) { check(!p.sim.violations.length, 'SAFETY: ' + p.sim.violations.slice(0, 3).join('; ')); if (stray.length) fail(stray.splice(0)[0]); }

// ---- random runs -----------------------------------------------------------------------
async function fuzz(seed) {
  let s = seed * 2654435761 >>> 0; const rnd = () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const pick = a => a[Math.floor(rnd() * a.length)], kind = pick(['peak', 'peak', 'proxy']), timing = pick(Object.keys(TIMINGS));
  const p = page({ seed, kind, timing, bonded: rnd() < .8, getDevices: rnd() < .3 }), open = [], said = [];
  const watch = (what, promise) => { said.push(what); const e = { what, from: p.clock.now(), done: false }; open.push(e); Promise.resolve(promise).then(() => { e.done = true; }, error => { e.done = true; if (!(error instanceof Error) || !CODES.includes(error.code)) e.bad = what + ' ' + show({ error }); }); };
  const faults = ['out-of-range', 'asleep-hang', 'connect-fails-once', 'pairing-cancelled', 'pairing-stuck', 'pairing-ignored', 'pairing-busy-then-done', 'services-missing-once', 'silent', 'hung-write', 'hung-read', 'unlock-refused', 'busy-reads', 'slow-link', 'bluetooth-off', 'chooser-cancelled'];
  const actions = [
    [6, () => watch('connect', p.begin('connect', 'press'))], [3, () => watch('reconnect', p.begin('reconnect'))], [2, () => { said.push('cancelConnect'); p.PUFF.cancelConnect(); }],
    [5, () => { const m = pick(['state', 'temp', 'battery', 'heaterTemp', 'sessionTime', 'activeProfile', 'profileRgb']); watch(m, attempt(() => p.PUFF[m]())); }],
    [5, () => watch('heat', p.heat())], [3, () => watch('boost', p.boost())], [3, () => watch('stop', p.stop())], [2, () => watch('heat without a press', attempt(() => p.PUFF.mode(pick(['heat', 'boost']))))],
    [2, () => watch('setTemp', attempt(() => p.PUFF.setTemp(pick([200, 260, 315, 100, NaN]))))], [2, () => watch('setSessionTime', attempt(() => p.PUFF.setSessionTime(pick([15, 60, 120, 500]))))], [1, () => watch('activateProfile', attempt(() => p.PUFF.activateProfile(pick([0, 1, 2, 3]), pick([220, 280]))))],
    [2, () => { said.push('drop'); p.sim.drop(); }], [1, () => { said.push('disconnect'); p.PUFF.disconnect(); }], [1, () => { said.push('device button'); p.sim.deviceButton(); }],
    [4, () => { const f = pick(faults); said.push('+' + f); p.sim.fault(f); }], [4, () => { said.push('clear'); p.sim.clear(); }], [2, () => { const a = pick(['lose', 'late', 'twice', 'garbage', 'code']); said.push('reply ' + a); p.sim.onReply({ times: 1, action: a }); }],
    [1, () => { const ms = pick([500, 3000, 9000]); said.push('freeze ' + ms); p.clock.stall(ms); }]
  ], bag = actions.flatMap(([w, f]) => Array(w).fill(f));
  try {
    if (rnd() < .7) { watch('connect', p.begin('connect', 'press')); await p.wait(6000); }
    for (let i = 0, n = 6 + Math.floor(rnd() * 18); i < n; i++) { pick(bag)(); await p.wait(pick([0, 0, 5, 40, 300, 2500, 8000])); }
    await p.wait(HANG); const stuck = open.filter(e => !e.done); check(!stuck.length, 'never settled: ' + stuck.map(e => e.what).join(', ')); const bad = open.find(e => e.bad); check(!bad, 'no known code: ' + (bad && bad.bad)); clean(p);
    p.sim.restartPC(); p.sim.clear(); p.sim.set({ bonded: true }); await p.wait(SECOND); const last = await p.connect(); check(last.value, 'with every fault gone, connect ' + show(last)); near((await p.settle(p.PUFF.temp())).value, p.sim.value('/p/app/thc/temp'), 'target °C'); clean(p);
  } catch (error) { stray.length = 0; error.message += ' [' + kind + ', ' + timing + ': ' + said.join(', ') + ']'; error.page = p; throw error; }
}

// ---- is the simulation itself worth anything? --------------------------------------------
// Two old versions of the client whose behaviour on a real Windows PC is known:
// 792bf6a connected, b6160b5 stopped after its first reply.
function old(commit) { try { return liftClient(execFileSync('git', ['show', commit + ':app/renderer/index.html'], { cwd: path.join(__dirname, '..'), maxBuffer: 64e6, stdio: ['ignore', 'pipe', 'ignore'] }).toString(), commit); } catch { return null; } }
async function calibrate() {
  const good = old('792bf6a'), broken = old('b6160b5'); if (!good || !broken) { console.log('skip simulation check: the old commits are not in this clone'); return 0; }
  const wrong = []; for (const timing of Object.keys(TIMINGS)) for (const [name, script, works] of [['792bf6a', good, true], ['b6160b5', broken, !['reply-first', 'reply-at-once', 'very-late-write'].includes(timing)]]) {
    const p = page({ timing }, script), r = await p.connect(); if (!!r.value !== works) wrong.push(name + ' ' + timing + ' ' + show(r)); else if (!works && !/already in progress/.test(r.error.message)) wrong.push(name + ' failed for another reason: ' + r.error.message);
  }
  stray.length = 0; console.log((wrong.length ? 'FAIL' : 'ok  ') + ' simulation check: 792bf6a connects in every timing, b6160b5 is refused when the reply beats the write' + (wrong.length ? '\n       ' + wrong.join('\n       ') : '')); return wrong.length ? 1 : 0;
}

(async () => {
  console.log('SIMULATED Puffco, not a real one · ' + file); const started = Date.now(); let failed = 0, ran = 0;
  if (!only && !oneSeed) { failed += await calibrate(); ran++; }
  for (const c of oneSeed ? [] : cases) {
    if (only && !c.name.includes(only)) continue; ran++; stray.length = 0; const p = page(c.options);
    try { await c.run(p); clean(p); console.log('ok   ' + c.name); } catch (error) { failed++; console.log('FAIL ' + c.name + '\n       ' + error.message.slice(0, 500)); if (trace) console.log(p.sim.transcript(60).replace(/^/gm, '         ')); }
  }
  if (oneSeed || !only || 'random runs'.includes(only)) {
    const reasons = new Map(); let bad = 0; const list = oneSeed ? [Number(oneSeed)] : Array.from({ length: seeds }, (_, i) => i + 1); ran++;
    for (const seed of list) { stray.length = 0; try { await fuzz(seed); } catch (error) { bad++; const key = error.message.replace(/\d+/g, '#').slice(0, 60); if (!reasons.has(key)) reasons.set(key, { seed, message: error.message, n: 0 }); reasons.get(key).n++; if (oneSeed) console.log(error.message + '\n' + (error.page ? error.page.sim.transcript(trace ? 400 : 60) : error.stack)); } }
    if (bad) { failed++; console.log('FAIL random runs: ' + bad + ' of ' + list.length); [...reasons.values()].sort((a, b) => /SAFETY/.test(b.message) - /SAFETY/.test(a.message) || b.n - a.n).slice(0, 6).forEach(r => console.log('       ' + r.n + '× --seed ' + r.seed + ' ' + r.message.slice(0, 260))); } else console.log('ok   random runs: ' + list.length);
  }
  console.log((failed ? failed + ' of ' + ran + ' FAILED' : 'all ' + ran + ' passed') + ' in ' + ((Date.now() - started) / 1000).toFixed(1) + ' s (simulated device)'); process.exit(failed ? 1 : 0);
})().catch(error => { console.error(error); process.exit(1); });
