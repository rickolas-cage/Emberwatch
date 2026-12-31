// A SIMULATION. No real Puffco and no radio is involved: this file pretends to
// be Chrome's Web Bluetooth on Windows with one Puffco (or something else)
// nearby. What passes here can still fail on a real device.
//
// Node:  const { create } = require('./sim-device.js')
// Page:  inject the file before the page's scripts, then
//        PuffcoSim.create({ kind: 'peak' }).install(window)
//
// Taken from Chromium's source (bluetooth_remote_gatt_characteristic_winrt.cc,
// blink bluetooth_error.cc, bluetooth_remote_gatt_{server,characteristic}.cc):
// a read or write is refused while either is pending on the same
// characteristic, but startNotifications is not; error names and messages; a
// value arriving during startNotifications is held back until it finishes; a
// read also fires characteristicvaluechanged; disconnect() fires
// gattserverdisconnected at once and makes old characteristics invalid.
// Taken from readings of real devices: the path tables, the limits reply, the
// silence of a device that is not bonded, the ~60 ms "already in progress" of a
// stuck Windows pairing. Everything marked GUESS below is a guess.
(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api; else root.PuffcoSim = api;
})(typeof globalThis === 'object' ? globalThis : this, function () {
  'use strict';
  const U = {
    lorax: 'e276967f-ea8a-478a-a92e-d78f5dd15dd5', version: '05434bca-cc7f-4ef6-bbb3-b1c520b9800c',
    command: '60133d5c-5727-4f2c-9697-d842c5292a3c', reply: '8dc5ec05-8f7d-45ad-99db-3fbde65dbd9c',
    event: '43312cd1-7d34-46ce-a7d3-0a98fd9b4cb8',
    pup: '420b9b40-457d-4abe-a3bf-71609d79581b', pupVersion: '58b0a7aa-d89f-4bf2-961d-0d892d7439d8',
    silabs: '1d14d6ee-fd63-4fa1-bfa4-8f47b42119f0', silabsVersion: '0d77cc11-4ac1-49f2-bfa9-cd96ac7a92f8',
    legacy: '06caf9c0-74d3-454f-9be9-e30cd999c17a', battery: '0000180f-0000-1000-8000-00805f9b34fb',
    // The published base is ...d100bf5800 followed by the two-digit offset.
    legacyChar: off => 'f9a98c15-c651-4f34-b656-d100bf5800' + off
  };
  const NAMES = { [U.version]: 'lorax-version', [U.command]: 'command', [U.reply]: 'reply', [U.event]: 'event', [U.pupVersion]: 'bond', [U.silabsVersion]: 'bond' };
  const KEY = 'ZMZFYlbyb1scoSc3pd1x+w==', LEGACY_KEY = 'FUrZc0WilhUBteT2JlCc+A==';

  // ---- small helpers ------------------------------------------------------
  const unbase64 = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));
  const u16 = (b, at) => b[at] | (b[at + 1] << 8);
  const f32 = n => { const b = new Uint8Array(4); new DataView(b.buffer).setFloat32(0, n, true); return b; };
  const i32 = n => { const b = new Uint8Array(4); new DataView(b.buffer).setInt32(0, n, true); return b; };
  const rf32 = b => new DataView(b.buffer, b.byteOffset, 4).getFloat32(0, true);
  const ri32 = b => new DataView(b.buffer, b.byteOffset, 4).getInt32(0, true);
  const text = b => new TextDecoder().decode(b), hex = b => Array.from(b, x => x.toString(16).padStart(2, '0')).join(' ');
  const same = (a, b) => a.length === b.length && a.every((x, i) => x === b[i]);
  const bytesOf = data => Uint8Array.from(ArrayBuffer.isView(data) ? new Uint8Array(data.buffer, data.byteOffset, data.byteLength) : new Uint8Array(data));
  function sha256(input) { // synchronous, so the device can answer without a promise
    const K = [], H = []; let c = 2;
    const frac = x => ((x - Math.floor(x)) * 4294967296) | 0;
    while (K.length < 64) { let prime = true; for (let d = 2; d * d <= c; d++) if (c % d === 0) { prime = false; break; } if (prime) { if (H.length < 8) H.push(frac(Math.sqrt(c))); K.push(frac(Math.cbrt(c))); } c++; }
    const n = input.length, size = ((n + 9 + 63) >> 6) << 6, m = new Uint8Array(size), dv = new DataView(m.buffer), w = new Int32Array(64);
    m.set(input); m[n] = 128; dv.setUint32(size - 4, n * 8, false);
    const rot = (x, r) => (x >>> r) | (x << (32 - r));
    for (let at = 0; at < size; at += 64) {
      for (let i = 0; i < 64; i++) { if (i < 16) w[i] = dv.getInt32(at + i * 4, false); else { const a = w[i - 15], b = w[i - 2]; w[i] = (w[i - 16] + (rot(a, 7) ^ rot(a, 18) ^ (a >>> 3)) + w[i - 7] + (rot(b, 17) ^ rot(b, 19) ^ (b >>> 10))) | 0; } }
      const v = H.slice();
      for (let i = 0; i < 64; i++) {
        const t1 = (v[7] + (rot(v[4], 6) ^ rot(v[4], 11) ^ rot(v[4], 25)) + ((v[4] & v[5]) ^ (~v[4] & v[6])) + K[i] + w[i]) | 0;
        const t2 = ((rot(v[0], 2) ^ rot(v[0], 13) ^ rot(v[0], 22)) + ((v[0] & v[1]) ^ (v[0] & v[2]) ^ (v[1] & v[2]))) | 0;
        v.unshift((t1 + t2) | 0); v[4] = (v[4] + t1) | 0; v.length = 8;
      }
      for (let i = 0; i < 8; i++) H[i] = (H[i] + v[i]) | 0;
    }
    const out = new Uint8Array(32); H.forEach((x, i) => new DataView(out.buffer).setInt32(i * 4, x, false)); return out;
  }
  const token = (key, seed) => { const b = new Uint8Array(key.length + seed.length); b.set(key); b.set(seed, key.length); return sha256(b).slice(0, 16); };

  // ---- faults -------------------------------------------------------------
  // sim.fault(name) at any moment; sim.clear(name) or sim.clear() undoes it.
  const FAULTS = {
    'bluetooth-off': { radio: false },
    'permission-refused': { chooser: 'denied' }, 'policy-blocked': { chooser: 'policy' }, 'globally-disabled': { chooser: 'disabled' },
    'chooser-cancelled': { chooser: 'cancel' }, 'chooser-empty': { advertising: false },
    'out-of-range': { reach: 'fail' }, 'asleep-hang': { reach: 'hang' },
    'held-by-another-app': { reach: 'fail', connectFailMs: 9000 },
    'connect-fails-once': { connectFails: 1 }, 'connect-fails-twice': { connectFails: 2 },
    'pairing-cancelled': { pairing: 'cancelled' }, 'pairing-rejected': { pairing: 'rejected' }, 'pairing-failed': { pairing: 'failed' },
    'pairing-stuck': { pairing: 'stuck' }, 'pairing-busy-then-done': { pairing: 'busy' }, 'pairing-slow': { pairMs: 20000 },
    'pairing-ignored': { pairing: 'never' }, 'pairing-times-out': { pairing: 'timeout' }, 'pairing-drops': { pairing: 'drop' },
    'drop-after-bond': { dropAfterBond: 1 },
    'services-missing-once': { servicesMissing: 1 }, 'no-services-once': { noServices: 1 },
    silent: { silent: true }, 'hung-write': { hungWrites: true }, 'hung-read': { hungReads: true },
    'unlock-refused': { unlock: 'refused' }, 'unlock-second-form': { unlock: 'second' },
    'busy-reads': { busyReads: 2 }, 'numbers-all-zero': { zeroNumbers: true },
    'slow-link': { connectMs: 4000, servicesMs: 1800, opMs: 260, notifyMs: 400, writeMs: 220, replyMs: 600 },
    'write-needs-response': { writeProps: { write: true, writeWithoutResponse: false } }
  };
  // How long a write takes to finish against how long its reply takes. The first
  // is what broke the client: Windows still counts the write as pending.
  const TIMINGS = {
    'reply-first': { writeMs: 40, replyMs: 15 }, 'write-first': { writeMs: 8, replyMs: 30 }, together: { writeMs: 20, replyMs: 20 },
    'reply-at-once': { writeMs: 30, replyMs: 0 }, 'very-late-write': { writeMs: 400, replyMs: 15 }
  };
  const DEFAULTS = {
    kind: 'peak', name: '', bonded: true, radio: true, chooser: 'pick', chooseMs: 1200, advertising: true, activation: true, getDevices: false,
    reach: 'ok', connectMs: 700, connectFailMs: 5000, connectFails: 0, servicesMs: 500, opMs: 30, notifyMs: 60, writeMs: 40, replyMs: 15,
    settleMs: 200, // GUESS: commands sooner than this after both subscriptions are ignored
    pairing: 'accept', pairMs: 3000, pairBusyMs: 8000, pairTimeoutMs: 30000, dropAfterBond: 0, servicesMissing: 0, noServices: 0,
    silent: false, hungWrites: false, hungReads: false, unlock: 'normal', busyReads: 0, zeroNumbers: false, rawTime: null, promptMs: 0, eventChannel: true,
    writeProps: { write: false, writeWithoutResponse: true }, dropAtOp: 0, hangAtOp: 0, failAtOp: 0, stuckOnDrop: false,
    preheatMs: 20000, cooldownMs: 12000, cycleScale: 1, heatPressMs: 2100, cancelConnect: true
  };

  function create(options = {}) {
    const clock = options.clock || { now: () => performance.now(), setTimeout: (f, ms) => setTimeout(f, ms) };
    const DOMEx = options.DOMException || DOMException;
    let rand = (options.seed || 1) >>> 0;
    const random = () => { rand = (rand + 0x6D2B79F5) | 0; let t = Math.imul(rand ^ (rand >>> 15), 1 | rand); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
    const opt = { ...DEFAULTS, ...(TIMINGS[options.timing] || {}), ...options };
    const base = { ...opt };
    const log = [], writes = [], violations = [], replyRules = [], presses = [];
    let opCount = 0, connection = null, connectionSerial = 0, connectCalls = 0, disconnectCalls = 0, choosers = 0, refusals = 0, bondReads = 0, handshaking = 0, activationUntil = -1, inPress = false, stuckPairing = false, granted = [];
    const pendingConnects = new Set(), targets = [];
    const now = () => clock.now(), after = (ms, f) => clock.setTimeout(f, Math.max(0, ms));
    const note = (what, extra = {}) => { log.push({ t: Math.round(now()), what, ...extra }); };
    const violate = what => { violations.push('+' + Math.round(now()) + ' ms: ' + what); };
    const error = (name, message) => new DOMEx(message, name);
    const E = {
      busy: () => error('NetworkError', 'GATT operation already in progress.'),
      gone: what => error('NetworkError', 'GATT Server is disconnected. Cannot ' + what + '. (Re)connect first with `device.gatt.connect`.'),
      stale: uuid => error('InvalidStateError', 'Characteristic with UUID ' + uuid + ' is no longer valid. Remember to retrieve the characteristic again after reconnecting.'),
      failed: () => error('NotSupportedError', 'GATT operation failed for unknown reason.'),
      notPermitted: () => error('NotSupportedError', 'GATT operation not permitted.'),
      attempt: () => error('NetworkError', 'Connection Error: Connection attempt failed.'),
      noServices: () => error('NotFoundError', 'No Services found in device.')
    };

    // An EventTarget that also counts its listeners, to find leaks.
    class Target extends EventTarget {
      constructor() { super(); this._listeners = []; targets.push(this); }
      addEventListener(type, f, o) {
        if (!f || this._listeners.some(l => l.type === type && l.f === f)) return;
        const once = !!(o && typeof o === 'object' && o.once), entry = { type, f }; this._listeners.push(entry);
        entry.run = event => { if (once) this.removeEventListener(type, f); if (typeof f === 'function') f.call(this, event); else f.handleEvent(event); };
        super.addEventListener(type, entry.run);
        if (o && o.signal) o.signal.addEventListener('abort', () => this.removeEventListener(type, f));
      }
      removeEventListener(type, f) { const i = this._listeners.findIndex(l => l.type === type && l.f === f); if (i < 0) return; super.removeEventListener(type, this._listeners[i].run); this._listeners.splice(i, 1); }
      fire(type) { const event = new Event(type, { bubbles: true }); if (typeof this['on' + type] === 'function') this['on' + type](event); this.dispatchEvent(event); }
    }

    // ---- the device -------------------------------------------------------
    const integer = opt.kind === 'proxy', number = (value, scale) => integer ? i32(Math.round(value * scale)) : f32(value);
    const decode = (b, scale) => integer ? ri32(b) / scale : rf32(b);
    const slots = [243.3, 265.6, 276.7, 285], times = [120, 40, 40, 40];
    // {lamp:{name:'solid',param:{color:h'9d7bff'}}}; the Proxy's keys are integers (layout GUESSED).
    const light = integer ? Uint8Array.of(0xa1, 0x01, 0xa2, 0x02, 0x03, 0x04, 0x43, 0x9d, 0x7b, 0xff)
      : Uint8Array.from([0xa1, 0x64, ...new TextEncoder().encode('lamp'), 0xa2, 0x64, ...new TextEncoder().encode('name'), 0x65, ...new TextEncoder().encode('solid'), 0x65, ...new TextEncoder().encode('param'), 0xa1, 0x65, ...new TextEncoder().encode('color'), 0x43, 0x9d, 0x7b, 0xff]);
    const table = { '/p/app/hcs': Uint8Array.of(1), '/p/sys/fw/ver': Uint8Array.of(integer ? 7 : 30, 0, 0, 0), '/p/bat/soc': number(42.07, 100), '/p/app/thc/temp': number(slots[1], 10), '/p/app/thc/time': number(times[1], 200), '/p/app/thc/colr': light };
    slots.forEach((c, i) => { table['/u/app/hc/' + i + '/temp'] = number(c, 10); table['/u/app/hc/' + i + '/time'] = number(times[i], 200); table['/u/app/hc/' + i + '/colr'] = light.slice(); });
    const heaterPath = integer ? '/p/app/htr/temp' : '/p/htr/temp', AMBIENT = 19.2;
    let mode = { state: 5, since: now(), boost: 0 }, bonded = !!opt.bonded;
    function enter(state, at = now()) { if (state !== mode.state) note('state ' + state); mode = { state, since: at, boost: state === 8 ? 0 : mode.boost }; }
    // The heat cycle, worked out when it is looked at so no timer is needed:
    // 7 preheat, 8 active for the session's length, 9 cooldown, 5 idle.
    function state() {
      for (let guard = 0; guard < 4; guard++) {
        const passed = (now() - mode.since) * opt.cycleScale;
        const length = mode.state === 7 ? opt.preheatMs : mode.state === 8 ? decode(table['/p/app/thc/time'], 200) * 1000 + mode.boost : mode.state === 9 ? opt.cooldownMs : Infinity;
        if (!(passed >= length)) break;
        enter({ 7: 8, 8: 9, 9: 5 }[mode.state], mode.since + length / opt.cycleScale);
      }
      return mode.state;
    }
    function heater() {
      const s = state(), target = decode(table['/p/app/thc/temp'], 10), passed = (now() - mode.since) * opt.cycleScale;
      return s === 7 ? AMBIENT + (target - AMBIENT) * Math.min(1, passed / opt.preheatMs) : s === 8 ? target : s === 9 ? target - (target - AMBIENT) * .5 * Math.min(1, passed / opt.cooldownMs) : AMBIENT;
    }
    function command(value) { // /p/app/mc
      const s = state();
      if (value === 7) { if (s !== 7 && s !== 8) enter(7); }
      else if (value === 8) { if (s === 7 || s === 8) enter(9); }
      else if (value === 9) { if (s === 8) mode.boost += 15000; } // GUESS: a boost lengthens the active phase
      else if (value === 1) enter(4);
      else return 4;
      return 0;
    }
    function readPath(path) {
      if (path === '/p/app/stat/id') return Uint8Array.of(state());
      if (path === heaterPath) return opt.zeroNumbers ? new Uint8Array(4) : number(heater(), 10);
      if (opt.rawTime && path === '/p/app/thc/time') return Uint8Array.from(opt.rawTime);
      const entry = table[path];
      return entry && opt.zeroNumbers && entry.length === 4 && !/fw/.test(path) ? new Uint8Array(4) : entry;
    }
    // Returns the status byte. 2 (no such path) was seen on a real Proxy; the
    // code for a value the device cannot take is a GUESS.
    function writePath(path, value, sentAt) {
      const settings = path.match(/^\/(?:u\/app\/hc\/\d|p\/app\/thc)\/(temp|time|colr)$/);
      writes.push({ t: Math.round(sentAt), path, value: Array.from(value), hex: hex(value), state: state() });
      note('WRITE ' + path + ' = ' + hex(value));
      if (handshaking && !(path === '/p/app/mc' && value[0] === 8)) violate('wrote ' + path + ' while connecting');
      if (path === '/p/app/mc') { if (value.length !== 1) { violate('mode written as ' + value.length + ' bytes'); return 4; } return command(value[0]); }
      if (path === '/p/app/hcs') { if (value.length !== 1 || value[0] > 3) { violate('bad profile slot ' + hex(value)); return 4; } table[path] = value; for (const k of ['temp', 'time', 'colr']) table['/p/app/thc/' + k] = table['/u/app/hc/' + value[0] + '/' + k].slice(); return 0; }
      if (!settings || !table[path]) { violate('wrote an unexpected path ' + path); return 2; }
      if (settings[1] === 'colr') { if (integer) { violate('wrote a light to a Proxy'); return 4; } }
      else {
        if (value.length !== 4) { violate(path + ' written as ' + value.length + ' bytes'); return 4; }
        const v = decode(value, settings[1] === 'temp' ? 10 : 200), low = settings[1] === 'temp' ? 149.9 : 14.9, high = settings[1] === 'temp' ? 315.1 : 120.1;
        if (!(v >= low && v <= high)) { violate(path + ' written as ' + v + ' (' + hex(value) + '), outside ' + low + '–' + high); return 4; }
      }
      table[path] = value;
      const slot = '/u/app/hc/' + table['/p/app/hcs'][0] + '/'; if (path.startsWith(slot)) table['/p/app/thc/' + settings[1]] = value.slice();
      return 0;
    }

    // ---- the Lorax server -------------------------------------------------
    const LORAX_NAMES = { 0: 'seed', 1: 'unlock', 2: 'limits', 0x10: 'read', 0x11: 'write' }, counts = {};
    function checkPress(packet) { // judged when the page hands the packet over, not when the device gets it
      if (packet[2] !== 0x11) return;
      const rest = packet.slice(6), end = rest.indexOf(0); if (text(rest.slice(0, end)) !== '/p/app/mc') return;
      const value = rest[end + 1], kind = { 7: 'heat', 9: 'boost' }[value]; if (!kind) return;
      const i = presses.findLastIndex(p => p.kind === kind && !p.used); // the newest: an older one was refused
      if (i < 0) { violate(kind + ' sent with no press behind it'); return; }
      const late = now() - presses[i].t; presses[i].used = true;
      if (late > opt.heatPressMs) violate(kind + ' sent ' + Math.round(late) + ' ms after its press');
    }
    function receive(link, packet, sentAt) {
      if (link !== connection) return;
      const id = u16(packet, 0), op = packet[2], body = packet.slice(3), name = LORAX_NAMES[op] || 'opcode 0x' + op.toString(16);
      const detail = op === 0x10 ? ' ' + text(body.slice(4)) : '';
      if (!LORAX_NAMES[op]) violate('sent an unexpected Lorax opcode 0x' + op.toString(16));
      const listening = link.subscribed.has(U.reply) && (!opt.eventChannel || link.subscribed.has(U.event)) && now() - link.subscribedAt >= opt.settleMs;
      const deaf = opt.silent ? 'silent' : !bonded ? 'not bonded' : !listening ? 'notifications not both on' : '';
      note(name + detail + (deaf ? ' (ignored: ' + deaf + ')' : ''), { op });
      if (deaf) return;
      const answer = (status, payload = []) => sendReply(link, op, Uint8Array.from([id & 255, id >> 8, status, ...payload]));
      if (op === 2) return answer(0, [0x7d, 0, 0, 0, 8, 0]);
      if (op === 0) { link.seed = Uint8Array.from({ length: 16 }, () => Math.floor(random() * 256)); return answer(0, link.seed); }
      if (op === 1) {
        const good = link.seed && opt.unlock !== 'refused' && same(body, token(opt.unlock === 'second' ? new Uint8Array(16) : unbase64(KEY), link.seed));
        if (good) link.unlocked = true; return answer(good ? 0 : 22);
      }
      if (!link.unlocked) return answer(1); // GUESS: the code of a locked device
      if (op === 0x10) { const entry = readPath(text(body.slice(4))), at = u16(body, 0); return entry ? answer(0, entry.slice(at, at + Math.min(125, u16(body, 2)))) : answer(2); }
      if (op === 0x11) { const end = body.indexOf(0, 3); return answer(writePath(text(body.slice(3, end)), body.slice(end + 1), sentAt)); }
      answer(1);
    }
    // sim.onReply({ op, nth, times, action, ms, code }): what happens to a reply.
    // action: lose, late, twice, garbage (junk first), code (refuse with code).
    function sendReply(link, op, packet) {
      counts[op] = (counts[op] || 0) + 1;
      const rule = replyRules.find(r => (r.op === undefined || r.op === op) && (r.nth === undefined ? r.times !== 0 : --r.nth === 0));
      let wait = opt.replyMs;
      if (rule) {
        if (rule.times) rule.times--;
        note('reply ' + rule.action);
        if (rule.action === 'lose') return;
        if (rule.action === 'late') wait += rule.ms || 6000;
        if (rule.action === 'code') packet = Uint8Array.from([packet[0], packet[1], rule.code || 5]);
        if (rule.action === 'garbage') { notify(link, U.reply, Uint8Array.of(1), wait); notify(link, U.reply, Uint8Array.of((packet[0] + 77) & 255, packet[1], 0, 9, 9), wait); notify(link, U.reply, new Uint8Array(0), wait); }
        if (rule.action === 'twice') notify(link, U.reply, packet, wait + 25);
      }
      notify(link, U.reply, packet, wait);
    }
    function notify(link, uuid, packet, ms) {
      after(ms, () => {
        const ch = link.chars.get(uuid); if (link !== connection || !ch || !link.subscribed.has(uuid)) return;
        const deliver = () => { if (link !== connection) return; ch.value = new DataView(Uint8Array.from(packet).buffer); ch.fire('characteristicvaluechanged'); };
        if (ch._registering) ch._held.push(deliver); else deliver();
      });
    }

    // ---- the browser's side ----------------------------------------------
    // Every GATT operation is numbered, so a drop, a hang or a failure can be
    // placed at each one in turn. onSettled runs before the promise settles.
    function operation(link, label, ms, work, { goneText = 'perform GATT operations', onSettled = () => {} } = {}) {
      const n = ++opCount; note('op ' + n + ' ' + label, { n });
      return new Promise((resolve, reject) => {
        let done = false;
        const settle = (f, v) => { if (done) return; done = true; link.inFlight.delete(gone); onSettled(); f(v); };
        const gone = () => { if (!opt.stuckOnDrop) after(3, () => settle(reject, E.gone(goneText))); };
        link.inFlight.add(gone);
        if (opt.hangAtOp === n) { note('op ' + n + ' never settles'); return; }
        if (opt.dropAtOp === n) { after(ms / 2, () => drop('at op ' + n)); }
        after(ms, () => {
          if (done || link !== connection) return;
          if (opt.failAtOp === n) return settle(reject, E.failed());
          try { work(v => settle(resolve, v), e => settle(reject, e)); } catch (e) { settle(reject, e); }
        });
      });
    }
    class Characteristic extends Target {
      constructor(link, service, uuid, properties) { super(); this._link = link; this.service = service; this.uuid = uuid; this.value = null; this._busy = false; this._registering = 0; this._held = []; this.properties = { broadcast: false, read: false, writeWithoutResponse: false, write: false, notify: false, indicate: false, authenticatedSignedWrites: false, reliableWrite: false, writableAuxiliaries: false, ...properties }; }
      _guard() { if (!connection) return E.gone('perform GATT operations'); if (this._link !== connection) return E.stale(this.uuid); return null; }
      async readValue() {
        const bad = this._guard(); if (bad) throw bad; if (!this.properties.read) throw E.notPermitted();
        const label = NAMES[this.uuid] || this.uuid.slice(-4), bond = label === 'bond'; if (bond) bondReads++;
        if (this._busy) { refusals++; note('REFUSED read ' + label); throw E.busy(); }
        if (opt.busyReads > 0) { opt.busyReads--; note('refused read ' + label + ' (busy)'); await new Promise(r => after(5, r)); throw E.busy(); }
        this._busy = true; const link = this._link;
        return operation(link, 'read ' + label, opt.hungReads ? 1e9 : opt.opMs, (resolve, reject) => {
          const finish = () => { this.value = new DataView(Uint8Array.from(this._read()).buffer); this._busy = false; this.fire('characteristicvaluechanged'); resolve(this.value); };
          if (bond && !bonded) pair(link, finish, reject); else finish();
        }, { onSettled: () => { this._busy = false; } });
      }
      _read() { return this.uuid === U.version ? [1, 0] : this.uuid.includes('d100bf58') ? legacyRead(this.uuid.slice(-2), this._link) : [7, 0, 0, 0]; }
      async _write(data, how) {
        const packet = bytesOf(data), bad = this._guard(), p = this.properties, label = NAMES[this.uuid] || this.uuid.slice(-4); if (bad) throw bad;
        if (packet.length > 512) throw error('InvalidModificationError', "Value can't exceed 512 bytes.");
        if (how === 'with' ? !p.write : how === 'without' ? !p.writeWithoutResponse : !(p.write || p.writeWithoutResponse)) throw E.notPermitted();
        if (this._busy) { refusals++; note('REFUSED write ' + label); throw E.busy(); }
        this._busy = true; const link = this._link, sentAt = now();
        if (this.uuid === U.command) checkPress(packet);
        // The device has the packet well before Windows reports it written, and
        // it has it even when that report never comes.
        if (this.uuid === U.command) after(1, () => receive(link, packet, sentAt)); else after(1, () => { if (link === connection) legacyWrite(this.uuid.slice(-2), packet, link, sentAt); });
        return operation(link, 'write ' + label, opt.hungWrites ? 1e9 : opt.writeMs, resolve => resolve(), { onSettled: () => { this._busy = false; } });
      }
      writeValue(data) { return this._write(data, 'any'); }
      writeValueWithResponse(data) { return this._write(data, 'with'); }
      writeValueWithoutResponse(data) { return this._write(data, 'without'); }
      async startNotifications() {
        const bad = this._guard(); if (bad) throw bad; if (!this.properties.notify) throw error('NotSupportedError', 'GATT Error: Not supported.');
        const link = this._link; this._registering++;
        return operation(link, 'subscribe ' + (NAMES[this.uuid] || this.uuid.slice(-4)), opt.notifyMs, resolve => {
          if (!link.subscribed.has(this.uuid)) { link.subscribed.add(this.uuid); link.subscribedAt = now(); }
          resolve(this);
        }, { onSettled: () => { this._registering--; if (!this._registering) this._held.splice(0).forEach(f => after(0, f)); } });
      }
      async stopNotifications() { const bad = this._guard(); if (bad) throw bad; const link = this._link; return operation(link, 'unsubscribe', opt.notifyMs, resolve => { link.subscribed.delete(this.uuid); resolve(this); }); }
    }

    let promptUntil = 0;
    // Windows' pairing, started by reading a characteristic that needs a bond.
    function pair(link, finish, reject) {
      // With a prompt from an earlier try still open, Chromium turns a second
      // pairing of the same device away at once (WebBluetoothPairingManager).
      if (promptUntil > now()) { note('second pairing turned away'); after(2, () => reject(error('NetworkError', 'Authentication canceled.'))); return; }
      note('pairing starts');
      if (opt.promptMs) { promptUntil = now() + opt.promptMs; after(opt.promptMs, () => { bonded = true; note('the player answers the prompt'); }); return; }
      const kind = stuckPairing ? 'stuck' : opt.pairing, no = message => () => { note('pairing: ' + message); reject(error('NetworkError', message)); };
      const done = () => { if (link !== connection) return; bonded = true; note('bonded'); finish(); if (opt.dropAfterBond > 0) { opt.dropAfterBond--; after(20, () => drop('after bonding')); } };
      if (kind === 'accept') after(opt.pairMs, done);
      else if (kind === 'cancelled') after(2500, no('Authentication canceled.'));
      else if (kind === 'rejected') after(2500, no('Authentication rejected.'));
      else if (kind === 'failed') after(2500, no('Authentication failed.'));
      else if (kind === 'timeout') after(opt.pairTimeoutMs, no('Authentication timeout.'));
      else if (kind === 'stuck') { stuckPairing = true; after(60, no('Connection already in progress.')); } // until restartPC()
      else if (kind === 'busy') { if (link.busyFrom === undefined) { link.busyFrom = now(); after(opt.pairBusyMs, () => { if (link === connection) { bonded = true; note('bonded by Windows itself'); } }); } after(60, no('Connection already in progress.')); }
      else if (kind === 'drop') after(1500, () => drop('while pairing'));
      // 'never': the prompt is ignored and nothing settles.
    }

    // The first Peak Pros: a characteristic per value, float32 throughout.
    function legacyRead(off, link) {
      if (off === 'e0') { link.seed = Uint8Array.from({ length: 16 }, () => Math.floor(random() * 256)); return link.seed; }
      if (!link.unlocked) return [0, 0, 0, 0]; // GUESS
      return off === '20' ? f32(42) : off === '22' ? f32(state()) : off === '25' || off === '26' ? table['/p/app/thc/temp'] : [0, 0, 0, 0];
    }
    function legacyWrite(off, value, link, sentAt) {
      if (off === 'e0') { link.unlocked = !!link.seed && same(value, token(unbase64(LEGACY_KEY), link.seed)); note('legacy unlock ' + (link.unlocked ? 'accepted' : 'refused')); return; }
      note('LEGACY WRITE ' + off + ' = ' + hex(value)); if (handshaking) violate('wrote legacy ' + off + ' while connecting');
      if (!link.unlocked) return;
      if (off === '26') writePath('/p/app/thc/temp', value, sentAt); // GUESS: which slot it lands in
      if (off === '40') { const v = rf32(value); writes.push({ t: Math.round(sentAt), path: '/p/app/mc', value: [v], hex: hex(value) }); if (v === 7) { const i = presses.findIndex(p => p.kind === 'heat' && !p.used); if (i < 0) violate('heat sent with no press behind it'); else presses[i].used = true; } command(v === 2 ? 8 : v); }
    }

    // Tear a live connection down, as a lost link or the page's own call does.
    function closeLink(why) {
      const link = connection; if (!link) return; connection = null; link.subscribed.clear();
      device.gatt.connected = false; note('disconnected ' + why);
      for (const gone of [...link.inFlight]) gone();
      device.fire('gattserverdisconnected');
    }
    function drop(why = 'by itself') { closeLink(why); }

    const profile = {
      peak: { name: 'Peak Pro', services: () => [[U.lorax, [[U.version, { read: true }], [U.command, opt.writeProps], [U.reply, { notify: true }], ...(opt.eventChannel ? [[U.event, { notify: true }]] : [])]], [U.pup, [[U.pupVersion, { read: true }]]], [U.silabs, [[U.silabsVersion, { read: true }]]]] },
      legacy: { name: 'Peak Pro', services: () => [[U.legacy, ['e0', '20', '22', '25', '26', '40'].map(off => [U.legacyChar(off), { read: true, write: true }])]] },
      other: { name: 'Kitchen Speaker', services: () => [[U.battery, [['00002a19-0000-1000-8000-00805f9b34fb', { read: true }]]]] }
    };
    profile.proxy = { ...profile.peak, name: 'Puffco Proxy' };
    const me = profile[opt.kind]; let allowed = new Set();
    const device = new Target(); device.id = 'simulated-' + opt.kind; device.name = opt.name || me.name;
    const server = {
      device, connected: false,
      connect() {
        connectCalls++; const n = ++opCount; note('op ' + n + ' connect', { n });
        if (connection) return new Promise(r => after(1, () => r(server)));
        return new Promise((resolve, reject) => {
          const attempt = { over: false, end(f, v) { if (attempt.over) return; attempt.over = true; pendingConnects.delete(attempt); f(v); }, cancel() { if (opt.cancelConnect) attempt.end(reject, error('AbortError', 'The GATT connect attempt was cancelled.')); else attempt.end(reject, E.attempt()); } };
          pendingConnects.add(attempt);
          if (!opt.radio) return after(5, () => attempt.end(reject, error('NotFoundError', 'Bluetooth adapter not available.')));
          if (opt.hangAtOp === n || opt.reach === 'hang') return;
          // How long Windows takes to give up on an absent device is a GUESS.
          if (opt.reach === 'fail' || opt.failAtOp === n || opt.connectFails > 0) { if (opt.connectFails > 0) opt.connectFails--; return after(opt.reach === 'fail' ? opt.connectFailMs : 600, () => attempt.end(reject, E.attempt())); }
          after(opt.connectMs, () => {
            if (attempt.over) return;
            if (opt.reach !== 'ok' || !opt.radio) return attempt.end(reject, E.attempt());
            if (!connection) { connection = { id: ++connectionSerial, subscribed: new Set(), subscribedAt: Infinity, inFlight: new Set(), chars: new Map(), services: null }; server.connected = true; note('connected'); if (opt.dropAtOp === n) after(2, () => drop('at op ' + n)); }
            attempt.end(resolve, server);
          });
        });
      },
      disconnect() { disconnectCalls++; note('disconnect() called'); for (const a of [...pendingConnects]) a.cancel(); closeLink('by the page'); },
      async getPrimaryServices(wanted) { return discover(wanted); },
      async getPrimaryService(wanted) { return (await discover(wanted))[0]; }
    };
    device.gatt = server;
    async function discover(wanted) {
      const link = connection; if (!link) throw E.gone('retrieve services');
      return operation(link, 'services', opt.servicesMs, (resolve, reject) => {
        if (opt.noServices > 0) { opt.noServices--; return reject(E.noServices()); }
        const missing = opt.servicesMissing > 0; if (missing) opt.servicesMissing--;
        if (!link.services) link.services = me.services().filter(([uuid]) => allowed.has(uuid)).map(([uuid, chars]) => {
          const service = new Target(); Object.assign(service, { device, uuid, isPrimary: true });
          service._chars = chars.map(([id, props]) => { const ch = new Characteristic(link, service, id, props); link.chars.set(id, ch); return ch; });
          const get = async id => { if (connection !== link) throw E.gone('retrieve characteristics'); return operation(link, 'characteristics', opt.opMs, (ok, no) => { const found = service._chars.filter(ch => !id || ch.uuid === id); found.length ? ok(found) : no(error('NotFoundError', id ? 'No Characteristics matching UUID ' + id + ' found in Service with UUID ' + uuid + '.' : 'No Characteristics found in service.')); }, { goneText: 'retrieve characteristics' }); };
          service.getCharacteristics = id => get(id); service.getCharacteristic = async id => (await get(id))[0]; return service;
        });
        const found = link.services.filter(s => (!wanted || s.uuid === wanted) && !(missing && s.uuid !== U.pup));
        found.length ? resolve(found) : reject(wanted ? error('NotFoundError', 'No Services matching UUID ' + wanted + ' found in Device.') : E.noServices());
      }, { goneText: 'retrieve services' });
    }

    const bluetooth = new Target();
    bluetooth.getAvailability = async () => opt.radio;
    bluetooth.requestDevice = async function (request) {
      const active = !opt.activation || inPress || now() <= activationUntil;
      choosers++; note('requestDevice' + (inPress || !opt.activation ? '' : ' (not in the click itself)'), { inPress });
      if (!request || (!request.filters && !request.acceptAllDevices) || (request.filters && request.acceptAllDevices)) throw new TypeError("Failed to execute 'requestDevice' on 'Bluetooth': Either 'filters' should be present or 'acceptAllDevices' should be true, but not both.");
      if (request.filters && !request.filters.length) throw new TypeError("Failed to execute 'requestDevice' on 'Bluetooth': 'filters' member must be non-empty to find any devices.");
      if (!active) throw error('SecurityError', "Failed to execute 'requestDevice' on 'Bluetooth': Must be handling a user gesture to show a permission request.");
      // Chrome's blocklist bars the SiLabs update service in a filter, and drops it quietly from optionalServices.
      if ((request.filters || []).some(f => (f.services || []).includes(U.silabs))) throw error('SecurityError', 'requestDevice() called with a filter containing a blocklisted UUID or manufacturer data. https://goo.gl/4NeimX');
      await new Promise(r => after(5, r));
      if (!opt.radio) throw error('NotFoundError', 'Bluetooth adapter not available.');
      if (opt.chooser === 'policy') throw error('NotFoundError', 'User or their enterprise policy has disabled Web Bluetooth.');
      if (opt.chooser === 'disabled') throw error('NotFoundError', 'Web Bluetooth API globally disabled.');
      if (opt.chooser === 'denied') throw error('NotFoundError', 'User denied the browser permission to scan for Bluetooth devices.');
      if (opt.chooser === 'never') return new Promise(() => {});
      await new Promise(r => after(opt.chooseMs, r));
      const named = f => (!f.services || f.services.every(u => me.services().some(s => s[0] === u))) && (!f.name || f.name === device.name) && (!f.namePrefix || device.name.startsWith(f.namePrefix)) && (!f.manufacturerData || (opt.kind !== 'other' && f.manufacturerData.some(m => m.companyIdentifier === 3075)));
      if (opt.chooser === 'cancel' || !opt.advertising || (request.filters && !request.filters.some(named))) throw error('NotFoundError', 'User cancelled the requestDevice() chooser.');
      allowed = new Set([...(request.optionalServices || []), ...(request.filters || []).flatMap(f => f.services || [])].filter(u => u !== U.silabs));
      if (!granted.includes(device)) granted.push(device);
      note('chose ' + device.name); return device;
    };
    // Behind a flag in Chrome, so absent unless asked for.
    if (opt.getDevices) { bluetooth.getDevices = async () => granted.slice(); if (opt.getDevices !== true) { granted.push(device); if (opt.getDevices === 'two') { const twin = new Target(); twin.name = 'Peak Pro'; twin.id = 'simulated-second'; twin.gatt = { connected: false, connect: async () => { throw E.attempt(); }, disconnect() {} }; granted.push(twin); } allowed = new Set([U.lorax, U.pup, U.legacy]); } }

    const sim = {
      simulated: true, options: opt, bluetooth, device, log, writes, violations, presses, table, TIMINGS, FAULTS,
      install(target) { Object.defineProperty(target.navigator, 'bluetooth', { value: bluetooth, configurable: true }); target.puffcoSim = sim; return sim; },
      set(values) { Object.assign(opt, values); return sim; },
      fault(name, extra) { if (!FAULTS[name]) throw new Error('No such simulated fault: ' + name); note('fault: ' + name); Object.assign(opt, FAULTS[name], extra); return sim; },
      // Faults go back to normal even when the device was made with them; the
      // timing it was made with stays.
      clear(name) {
        const keys = name ? Object.keys(FAULTS[name]) : [...Object.values(FAULTS).flatMap(Object.keys), 'dropAtOp', 'hangAtOp', 'failAtOp', 'stuckOnDrop'];
        for (const k of keys) opt[k] = /^(connect|services|op|notify|write|reply)Ms$/.test(k) ? base[k] : DEFAULTS[k];
        if (!name) replyRules.length = 0; return sim;
      },
      onReply(rule) { replyRules.push(rule); return sim; },
      drop, state, heater, enter,
      restartPC() { stuckPairing = false; opt.pairing = 'accept'; note('PC restarted'); closeLink('by the restart'); },
      // The player's own press: opens the browser's five-second activation and,
      // for heat and boost, allows exactly one such command. A stop press
      // withdraws any heat or boost still on its way.
      press(kind, f) { notePress(kind); inPress = true; try { return f && f(); } finally { inPress = false; } },
      notePress: kind => notePress(kind),
      deviceButton() { note('the device’s own button'); if ([7, 8].includes(state())) enter(9); else enter(7); },
      handshake(on) { handshaking += on ? 1 : -1; },
      get connected() { return !!connection; }, get bonded() { return bonded; }, set bonded(v) { bonded = v; }, get pendingConnects() { return pendingConnects.size; },
      get stats() { return { ops: opCount, connectCalls, disconnectCalls, choosers, refusals, bondReads, counts: { ...counts } }; },
      listeners() { return targets.reduce((n, t) => n + t._listeners.length, 0); },
      modeWrites: value => writes.filter(w => w.path === '/p/app/mc' && (value === undefined || w.value[0] === value)),
      value(path) { const b = path === heaterPath ? number(heater(), 10) : table[path]; return b && b.length === 4 ? decode(b, /time/.test(path) ? 200 : /soc/.test(path) ? 100 : 10) : b; },
      transcript(n = 40) { return log.slice(-n).map(l => '+' + l.t + ' ' + l.what).join('\n'); }
    };
    function notePress(kind) { activationUntil = now() + 5000; if (kind === 'stop') presses.forEach(p => { p.used = true; }); if (kind === 'heat' || kind === 'boost') { presses.push({ t: now(), kind, used: false }); } }
    return sim;
  }

  // A clock that never waits: time jumps to the next timer. Timers of the page
  // and events of the radio are kept apart, because after the main thread has
  // been stuck the browser may run overdue timers before the notifications
  // that were waiting too; stall() plays that worst order.
  function virtualClock() {
    let time = 1000, serial = 0; const queue = new Map();
    const add = (radio, f, ms, args) => { const id = ++serial; queue.set(id, { id, radio, f: args && args.length ? () => f(...args) : f, at: time + Math.max(radio ? 0 : 1, Number(ms) || 0) }); return id; };
    const clock = {
      now: () => time, radio: { now: () => time, setTimeout: (f, ms) => add(true, f, ms) },
      setTimeout: (f, ms, ...args) => add(false, f, ms, args), clearTimeout: id => { queue.delete(id); },
      get size() { return queue.size; },
      stall(ms) { time += ms; },
      // One task, then every microtask it caused.
      async step(limit = Infinity) {
        // Soonest first; among those already overdue, the page's timers first.
        const before = (e, f) => {
          const a = Math.max(e.at, time), b = Math.max(f.at, time); if (a !== b) return a < b;
          if (a === time && e.radio !== f.radio) return f.radio;
          return e.at !== f.at ? e.at < f.at : e.id < f.id;
        };
        let next = null; for (const e of queue.values()) if (!next || before(e, next)) next = e;
        if (!next || next.at > limit) { if (limit !== Infinity) time = Math.max(time, limit); return false; }
        queue.delete(next.id); time = Math.max(time, next.at); next.f(); await new Promise(r => setImmediate(r)); return true;
      },
      async run(ms) { const end = time + ms; await new Promise(r => setImmediate(r)); while (await clock.step(end)); }
    };
    return clock;
  }
  return { create, virtualClock, FAULTS, TIMINGS, DEFAULTS, UUIDS: U, sha256 };
});
