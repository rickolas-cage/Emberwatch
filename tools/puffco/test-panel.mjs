// The Puffco panel, driven in a real Chromium against a SIMULATED device
// (sim-device.js). No real Puffco takes part.
//
//   CHROMIUM=/path/to/chromium PLAYWRIGHT_CORE=/path/to/node_modules/playwright-core \
//     node tools/puffco/test-panel.mjs [index.html] [--only text] [--shots dir]
//
// The game is too heavy to start here. The panel's own markup, styles and
// script (from togglePuff to the Dr. Dabber block, PUFF included) are lifted
// into a small page. Anything of the game's they call is answered by a stub,
// but only if the game really defines it, so a misspelt name still fails.
// Time in the page runs ten times fast.
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url)), args = process.argv.slice(2);
const flag = name => { const i = args.indexOf('--' + name); return i < 0 ? null : args.splice(i, 2)[1]; };
const only = flag('only'), shots = flag('shots'), file = path.resolve(args[0] || path.join(here, '../../app/renderer/index.html'));
const { CHROMIUM, PLAYWRIGHT_CORE } = process.env;
if (!CHROMIUM || !fs.existsSync(CHROMIUM)) { console.log('SKIPPED: panel test needs CHROMIUM=<path to a Chromium or Chrome>'); process.exit(0); }
let chromium; try { ({ chromium } = createRequire(import.meta.url)(PLAYWRIGHT_CORE || 'playwright-core')); } catch { console.log('SKIPPED: panel test needs PLAYWRIGHT_CORE=<path to playwright-core>'); process.exit(0); }

const SPEED = 10, ORIGIN = 'http://localhost/';
const source = fs.readFileSync(file, 'utf8');
const between = (from, to) => { const a = source.indexOf(from), b = source.indexOf(to, a); if (a < 0 || b < 0) throw new Error('Not found in ' + file + ': ' + (a < 0 ? from : to)); return source.slice(a, b); };
const styles = [...source.matchAll(/^<style[^>]*>\n([\s\S]*?)^<\/style>/gm)].map(m => m[1]).filter(css => css.includes('#puffPanel')).join('\n');
const markup = between('<button id="puffBtn"', '<div id="loader"').replace(/<script[\s\S]*?<\/script>/g, '');
const script = between("const puffPanel=document.getElementById('puffPanel');", '// ---- Dr. Dabber Switch 2 ---');
const simSource = fs.readFileSync(path.join(here, 'sim-device.js'), 'utf8');
const html = `<!doctype html><meta charset="utf-8"><title>Puffco panel on a simulated device</title><style>${styles}</style><style>body{background:#14121a}*{animation:none!important;transition:none!important}</style><body>${markup}<script src="/panel.js"></script></body>`;
const panelJs = `(function(){
  const made=globalThis.__stubbed=new Set(), noop=function(){ return undefined; };
  const known={ HAS_BLUETOOTH:!!navigator.bluetooth, usingPeakRgb:false, dialogueOpen:false, settingsEl:document.createElement('div'), strainPanel:document.getElementById('strainPanel'),
    canvas:document.createElement('canvas'), strainJournal:{records:[],currentId:null}, sessionRamble:{arm:()=>false,stop:noop,setDuration:noop,onPeakReady:noop},
    smokeSessionTemp:n=>Math.max(302,Math.min(599,Math.round(n))), smokeSessionSeconds:n=>Math.max(15,Math.min(120,Math.round(n))),
    showGameToast:t=>{ (globalThis.__toasts=globalThis.__toasts||[]).push(t); }, isTouch:false, keys:{}, EMBER:undefined };
  const game=new Proxy(known,{ has:(t,k)=>typeof k==='string'&&!(k in globalThis&&!(k in t)), get:(t,k)=>{ if(k===Symbol.unscopables)return undefined; if(k in t)return t[k]; made.add(k); return noop; }, set:(t,k,v)=>{ t[k]=v; return true; } });
  with(game){ (function(){ ${script}
    globalThis.PUFF=PUFF; globalThis.togglePuff=togglePuff; }).call(globalThis); }
})();`;

// Runs in the page before anything else: fast time, then the simulated radio.
function prelude({ SPEED, options, bridge }) {
  const real = { setTimeout: window.setTimeout.bind(window), setInterval: window.setInterval.bind(window), now: performance.now.bind(performance), RealDate: Date }, born = Date.now(), stamp = Object.getOwnPropertyDescriptor(Event.prototype, 'timeStamp').get;
  window.setTimeout = (f, ms, ...a) => real.setTimeout(f, (Number(ms) || 0) / SPEED, ...a); window.setInterval = (f, ms, ...a) => real.setInterval(f, (Number(ms) || 0) / SPEED, ...a);
  performance.now = () => real.now() * SPEED; const now = () => born + Math.round(real.now() * SPEED);
  window.Date = class extends real.RealDate { constructor(...a) { if (a.length) super(...a); else super(now()); } static now() { return now(); } };
  Object.defineProperty(Event.prototype, 'timeStamp', { get() { return stamp.call(this) * SPEED; } });
  // Fast time makes every task look slow, so a heat gets 5 s from its press
  // here; the 2 s rule itself is tested in test-puffco.js.
  const sim = window.PuffcoSim.create({ chooseMs: 300, heatPressMs: 5000, preheatMs: 60000, ...options }); if (options.webBluetooth === false) Object.defineProperty(navigator, 'bluetooth', { value: undefined, configurable: true }); else sim.install(window); window.puffcoSim = sim;
  const seen = e => { if (!e.isTrusted) return; const id = e.target.closest && e.target.closest('button') ? e.target.closest('button').id : ''; sim.notePress({ pHeat: 'heat', pLiveBoost: 'boost', pIdle: 'stop' }[id] || 'other'); };
  addEventListener('click', seen, true);
  if (bridge) { const b = window.__bridge = { calls: [], handlers: {} }; window.emberBluetooth = new Proxy({}, { get: (_t, k) => /^on[A-Z]/.test(k) ? f => { b.handlers[k] = f; } : (...a) => { b.calls.push([String(k), ...a]); return Promise.resolve(); } }); }
}

const fail = message => { throw new Error(message); }, check = (ok, message) => { if (!ok) fail(message); };
const cases = [], test = (name, options, run) => { if (typeof options === 'function') { run = options; options = {}; } cases.push({ name, options, run }); };

function driver(page) {
  const d = {
    page, sleep: ms => page.waitForTimeout(ms / SPEED),
    // What the player can read outside the live controls and the folded extras.
    text: () => page.evaluate(() => { const out = []; const walk = n => { if (n.id === 'puffLive' || n.tagName === 'DETAILS' || n.tagName === 'TEXTAREA' || n.tagName === 'LABEL' || n.id === 'puffHead') return; if (n.nodeType === 3) { if (n.textContent.trim()) out.push(n.textContent.trim()); return; } if (n.nodeType !== 1 || getComputedStyle(n).display === 'none' || getComputedStyle(n).visibility === 'hidden') return; [...n.childNodes].forEach(walk); }; walk(document.getElementById('puffPanel')); return out.join(' '); }),
    status: () => page.locator('#puffStatus').innerText(),
    sim: (f, arg) => page.evaluate(`(${f})(puffcoSim,${JSON.stringify(arg === undefined ? null : arg)})`),
    writes: value => d.sim((s, v) => s.modeWrites(v === null ? undefined : v).length, value),
    // A visible, enabled button of the panel by what it says.
    button: re => page.locator('#puffPanel button:visible').filter({ hasText: re }).first(),
    async has(re, within = 3000) { const end = Date.now() + within / SPEED + 100; for (;;) { const b = d.button(re); if (await b.count() && await b.isEnabled()) return true; if (Date.now() > end) return false; await page.waitForTimeout(15); } },
    async until(what, f, ms = 20000) { const end = Date.now() + ms / SPEED + 200; for (;;) { const v = await f(); if (v) return v; if (Date.now() > end) fail(what + ' did not happen; the panel says "' + (await d.text()).slice(0, 260) + '"'); await page.waitForTimeout(15); } },
    async says(re, ms) { return d.until('text ' + re, async () => { const t = await d.text(); return re.test(t) && t; }, ms); },
    connected: () => page.evaluate(() => PUFF.connected && document.getElementById('puffPanel').classList.contains('online')),
    async connect() { await page.click('#puffConnect'); await d.until('connecting', d.connected, 25000); await d.until('the first reading', async () => /idle/i.test(await page.locator('#pState').innerText()), 15000); },
    enabled: id => page.locator('#' + id).isEnabled()
  };
  return d;
}

test('connect, read, disconnect', async d => {
  await d.connect(); for (const id of ['pHeat', 'pIdle', 'pSet', 'pSessionSet', 'pDisc']) check(await d.enabled(id), id + ' is off while connected'); check(!await d.enabled('pLiveBoost'), 'boost is on with nothing heating');
  check(/511°F|510°F/.test(await d.page.locator('#pTemp').innerText()), 'target reads ' + await d.page.locator('#pTemp').innerText());
  await d.page.click('#pDisc'); await d.until('disconnect', async () => !await d.connected()); await d.sleep(12000); check(!await d.connected(), 'it reconnected by itself after Disconnect'); check(!/reconnecting/i.test(await d.text()), 'it is trying to reconnect after Disconnect'); check(await d.sim(s => s.writes.length) === 0, 'something was written');
});
test('while connecting: stage text and a working Cancel', { connectMs: 6000 }, async d => {
  await d.page.click('#puffConnect'); await d.sleep(1500); const t = await d.text(); check(/connect/i.test(t), 'says "' + t.slice(0, 160) + '"'); check(await d.has(/cancel/i), 'no Cancel button'); await d.button(/cancel/i).click();
  await d.until('Connect to be offered again', async () => await d.page.locator('#puffConnect').isVisible() && await d.enabled('puffConnect'), 5000); await d.sleep(8000); check(!await d.connected(), 'it connected after Cancel'); check(!/⚠/.test(await d.text()), 'cancelling reads as an error: ' + (await d.text()).slice(0, 160));
});
test('a slow first pairing tells the player to answer Windows', { bonded: false, pairMs: 12000 }, async d => { await d.page.click('#puffConnect'); await d.says(/pair/i, 9000); await d.until('connecting', d.connected, 25000); });
test('chooser closed is not an error', { chooser: 'cancel' }, async d => { await d.page.click('#puffConnect'); await d.sleep(2500); const t = await d.text(); check(!/⚠|error|failed|problem/i.test(t), 'says "' + t.slice(0, 200) + '"'); check(await d.enabled('puffConnect'), 'Connect is off'); });
for (const [name, options, words] of [
  ['Bluetooth off', { radio: false }, /bluetooth/i], ['blocked', { chooser: 'disabled' }, /allow|block|setting/i], ['out of range', { reach: 'fail', connectFailMs: 1500 }, /wake|awake|near|close|range/i],
  ['pairing refused', { bonded: false, pairing: 'cancelled' }, /pair/i], ['pairing stuck', { bonded: false, pairing: 'stuck' }, /pair/i], ['silent', { silent: true }, /answer|respond|button/i], ['unlock refused', { unlock: 'refused' }, /unlock|refus|let .* in|update|firmware/i], ['not a Puffco', { kind: 'other', showAll: true }, /not|isn.t|choose|pick/i]
]) test('failure: ' + name, options, async d => {
  if (options.showAll) await d.page.check('#puffAllDevices'); await d.page.click('#puffConnect'); await d.sleep(1000);
  const t = await d.until('a way to try again', async () => { const connecting = await d.page.evaluate(() => PUFF.connecting); return !connecting && await d.has(/try again|connect/i, 0) && await d.text(); }, 90000);
  check(words.test(t), 'says "' + t.slice(0, 300) + '"'); check(!/GATT|NetworkError|undefined|\[object/.test(t), 'jargon: "' + t.slice(0, 300) + '"'); check(!await d.connected(), 'it says connected');
  if (['Bluetooth off', 'out of range', 'silent'].includes(name)) { await d.sim(s => { s.clear(); }); await d.button(/try again|connect/i).click(); await d.until('Try again to connect', d.connected, 30000); }
});
test('a pairing that stays stuck says to restart the PC, by the second try at the latest', { bonded: false, pairing: 'stuck' }, async d => {
  await d.page.click('#puffConnect'); await d.sleep(1000); const over = () => d.until('the end of the attempt', async () => !await d.page.evaluate(() => PUFF.connecting) && await d.has(/try again|connect/i, 0), 90000); await over();
  if (!/restart/i.test(await d.text())) { await d.button(/try again|connect/i).click(); await d.sleep(1000); await over(); } await d.says(/restart/i, 2000);
});
test('Heat is one write, and Stop heat ends it', async d => {
  await d.connect(); await d.page.click('#pHeat'); await d.until('the heat', async () => await d.writes(7) === 1); await d.until('the state to follow', async () => /heat/i.test(await d.page.locator('#pState').innerText()), 8000);
  await d.until('the locks of a running cycle', async () => !await d.enabled('pSet')); check(await d.enabled('pIdle'), 'Stop heat is off during a cycle'); await d.page.click('#pIdle'); await d.until('the stop', async () => await d.writes(8) >= 1); check(await d.writes(7) === 1, 'heats: ' + await d.writes(7));
});
test('Stop heat works while another action is running', async d => {
  await d.connect(); await d.page.click('#pHeat'); await d.until('the heat', async () => await d.writes(7) === 1); await d.sleep(500); await d.sim(s => { s.set({ replyMs: 900 }); }); await d.page.click('#pSleep'); check(await d.enabled('pIdle'), 'Stop heat is off while Sleep is being sent'); await d.page.click('#pIdle'); await d.until('the stop', async () => await d.writes(8) >= 1, 5000);
});
test('a lost heat reply says to look at the device', async d => { await d.connect(); await d.sim(s => { s.onReply({ op: 17, nth: 1, action: 'lose' }); }); await d.page.click('#pHeat'); await d.says(/look at|check the/i, 15000); await d.sleep(20000); check(await d.writes(7) === 1, 'heats: ' + await d.writes(7)); });
test('the status line does not stay on an action’s label', async d => { await d.connect(); await d.page.fill('#pTarget', '500'); await d.page.click('#pSet'); await d.until('the save', () => d.sim(s => Math.abs(s.value('/p/app/thc/temp') - 260) < .5), 5000); await d.until('the status line to go back', async () => /connected/i.test(await d.status()) && !/…$/.test(await d.status()), 6000); });
test('a target out of range is refused on the panel', async d => { await d.connect(); await d.page.fill('#pTarget', '700'); await d.page.click('#pSet'); await d.says(/599/, 4000); check(await d.sim(s => s.writes.length) === 0, 'something was written'); });
test('a drop: counts down and comes back without a chooser', async d => { await d.connect(); await d.sim(s => { s.fault('connect-fails-twice'); s.set({ connectFails: 5 }); s.drop(); }); await d.says(/reconnect/i, 4000); await d.says(/\d+\s*(s\b|sec)/i, 30000); await d.sim(s => { s.clear(); }); await d.until('the reconnect', d.connected, 60000); check(await d.sim(s => s.stats.choosers) === 1, 'a chooser was opened'); check(await d.sim(s => s.writes.length) === 0, 'something was written'); });
test('Reconnect now, and Stop trying', async d => {
  await d.connect(); await d.sim(s => { s.fault('out-of-range', { connectFailMs: 400 }); s.drop(); }); await d.sleep(9000); check(await d.has(/reconnect now/i, 12000), 'no "Reconnect now"'); check(await d.has(/stop trying/i, 12000), 'no "Stop trying"'); await d.until('Stop trying', async () => { try { await d.button(/stop trying/i).click({ timeout: 300 }); return true; } catch { return false; } }); await d.sleep(500);
  const before = await d.sim(s => s.stats.connectCalls); await d.sleep(40000); check(await d.sim(s => s.stats.connectCalls) === before, 'it kept trying after "Stop trying"'); check(await d.has(/connect/i), 'no way back in'); await d.sim(s => { s.clear(); }); await d.button(/connect/i).click(); await d.until('connecting again', d.connected, 30000);
});
test('a drop in mid-heat: says the device carries on, sends nothing, picks the cycle up', async d => {
  await d.connect(); await d.page.click('#pHeat'); await d.until('the heat', async () => await d.writes(7) === 1); await d.until('the state to follow', async () => /heat/i.test(await d.page.locator('#pState').innerText()), 8000); const n = await d.sim(s => s.writes.length); await d.sim(s => { s.fault('out-of-range', { connectFailMs: 300 }); s.drop(); });
  await d.says(/(own|its) button|button on/i, 5000); await d.sim(s => { s.clear(); }); await d.until('the reconnect', d.connected, 60000); await d.until('the running cycle', async () => /heat/i.test(await d.page.locator('#pState').innerText()), 10000); check(await d.sim(s => s.writes.length) === n, 'something was written'); check(await d.enabled('pIdle'), 'Stop heat is off');
});
test('a Proxy is not called a Peak, and its light is off', { kind: 'proxy' }, async d => { await d.connect(); const t = await d.text(); check(/proxy/i.test(t) && !/peak/i.test(t), 'says "' + t.slice(0, 200) + '"'); check(!await d.enabled('pColorSet'), 'the light can be saved'); check(await d.enabled('pSet'), 'the target cannot be set'); await d.sim(s => { s.fault('out-of-range'); s.drop(); }); await d.sleep(1500); check(!/peak/i.test(await d.text()), 'after a drop it says "' + (await d.text()).slice(0, 200) + '"'); });
test('leaving the page lets go of the device', async d => { await d.connect(); await d.page.evaluate(() => { dispatchEvent(new PageTransitionEvent('pagehide', { persisted: false })); }); await d.sleep(300); check(!await d.sim(s => s.connected), 'still connected after pagehide'); });
test('after a reload Reconnect is offered, not started', { getDevices: 'one' }, async d => { await d.sleep(2000); check(await d.sim(s => s.stats.connectCalls) === 0, 'it connected by itself'); check(await d.has(/reconnect/i), 'no Reconnect button'); await d.button(/reconnect/i).click(); await d.until('the reconnect', d.connected, 25000); check(await d.sim(s => s.stats.choosers) === 0, 'a chooser was opened'); });
test('Copy status holds what a report needs', { kind: 'proxy', connectFails: 1 }, async d => { await d.connect(); await d.sim(s => { s.set({ connectFails: 99 }); s.drop(); }); await d.sleep(2500); await d.page.click('#pCopyDiag'); const r = await d.until('the report', () => d.page.locator('#pDiagText').inputValue()); for (const [what, re] of [['model', /Proxy/], ['number format', /integer/i], ['stage', /stage/i], ['last error code', /unreachable|dropped/], ['browser and OS', /Chrome\/\d+|Windows|Linux/], ['connection log', /Connection attempt failed/]]) check(re.test(r), 'no ' + what + ' in the report'); });
test('keyboard and screen reader', async d => {
  check(await d.page.locator('#puffStatus').evaluate(e => !!e.closest('[aria-live],[role=status],[role=alert]')), 'status is not aria-live'); await d.page.focus('#puffConnect'); await d.page.keyboard.press('Enter'); await d.until('connecting', d.connected, 25000); await d.sleep(1500);
  const dead = await d.page.evaluate(() => [...document.querySelectorAll('#puffPanel button,#puffPanel input,#puffPanel a')].filter(e => e.offsetParent && !e.disabled && e.tabIndex < 0).map(e => e.id || e.textContent.trim())); check(!dead.length, 'not reachable by Tab: ' + dead.join(', ')); const hidden = await d.page.evaluate(() => { const e = document.activeElement; return e !== document.body && !e.offsetParent; }); check(!hidden, 'focus is on a hidden control');
});
test('a second window says that another one has it', async (d, { open }) => { await d.connect(); const e = await open(); await e.page.click('#puffConnect'); await e.says(/(another|other|second).{0,40}(tab|window|emberwatch)|(tab|window).{0,30}(already|has it)/i, 20000); });
test('desktop chooser: empty list, choice, cancel', { bridge: true }, async d => {
  const send = list => d.page.evaluate(l => window.__bridge.handlers.onDevices(l), list), calls = () => d.page.evaluate(() => window.__bridge.calls.map(c => c.join(' '))); const box = d.page.locator('#btChooser');
  await send([]); await d.until('the chooser', () => box.isVisible()); check(/awake|wake|scanning|looking/i.test(await box.innerText()), 'empty list says "' + await box.innerText() + '"'); await send([{ deviceId: 'aa:bb', deviceName: 'Peak Pro' }]); await d.page.locator('#btcList button').first().click(); await d.until('the choice', async () => (await calls()).some(c => /aa:bb/.test(c))); check(!await box.isVisible(), 'the chooser stayed open');
  await d.sleep(3000); await send([]); await d.until('the chooser again', () => box.isVisible()); await d.page.click('#btcCancel'); await d.until('the cancel', async () => (await calls()).some(c => /^cancel/.test(c))); check(!await box.isVisible(), 'the chooser stayed open after Cancel');
});
test('no Web Bluetooth: nothing breaks', { webBluetooth: false, closed: true }, async d => { check(await d.page.evaluate(() => typeof PUFF.connect === 'function'), 'PUFF did not load'); });

console.log('SIMULATED Puffco, not a real one · panel of ' + file); const started = Date.now(); let failed = 0, ran = 0;
const browser = await chromium.launch({ executablePath: CHROMIUM, args: ['--no-sandbox', '--disable-gpu'], headless: true });
async function run(c) {
  const context = await browser.newContext({ viewport: { width: 900, height: 800 } }), errors = [], { bridge, closed, ...options } = c.options; let first = null;
  await context.route('**/*', route => { const url = route.request().url(); if (url === ORIGIN) return route.fulfill({ contentType: 'text/html', body: html }); if (url === ORIGIN + 'panel.js') return route.fulfill({ contentType: 'text/javascript', body: panelJs }); return route.fulfill({ status: 404, body: '' }); });
  const open = async () => { const page = await context.newPage(); page.setDefaultTimeout(3000); page.on('pageerror', e => errors.push(e.message)); await page.addInitScript(simSource); await page.addInitScript(prelude, { SPEED, options, bridge: !!bridge }); await page.goto(ORIGIN); if (!closed) await page.evaluate(() => togglePuff(true)); return driver(page); };
  let problem = '';
  try {
    first = await open(); await c.run(first, { open }); const bad = await first.sim(s => s.violations); check(!bad.length, 'SAFETY: ' + bad.slice(0, 2).join('; ')); check(!errors.length, 'page error: ' + errors[0]);
    const unknown = (await first.page.evaluate(() => [...window.__stubbed])).filter(n => !new RegExp('(?:function\\*?|const|let|var|class|,)\\s*' + n.replace(/\$/g, '\\$') + '\\s*[=(,;{]').test(source.replace(script, ''))); check(!unknown.length, 'the panel uses a name the game does not define: ' + unknown.join(', '));
  } catch (error) { problem = errors.length && !/page error/.test(error.message) ? error.message + ' (page error: ' + errors[0] + ')' : error.message; }
  if (shots && first) { fs.mkdirSync(shots, { recursive: true }); await first.page.screenshot({ path: path.join(shots, c.name.replace(/\W+/g, '-') + '.png') }).catch(() => {}); }
  await context.close(); return problem;
}
// Four at a time; results are printed in order.
const list = cases.filter(c => !only || c.name.includes(only)), results = list.map(() => null); let next = 0;
await Promise.all(Array.from({ length: 4 }, async () => { while (next < list.length) { const i = next++; results[i] = await run(list[i]); } }));
list.forEach((c, i) => { ran++; if (results[i]) failed++; console.log((results[i] ? 'FAIL ' : 'ok   ') + c.name + (results[i] ? '\n       ' + results[i].split('\n')[0].slice(0, 420) : '')); });
await browser.close();
console.log((failed ? failed + ' of ' + ran + ' FAILED' : 'all ' + ran + ' passed') + ' in ' + ((Date.now() - started) / 1000).toFixed(1) + ' s (simulated device)'); process.exit(failed ? 1 : 0);
