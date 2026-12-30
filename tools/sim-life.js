// Plays the life layer's economy without the city: a few kinds of player, many
// lives each, a clock that charges them for walking. It answers one question,
// which is whether the money is worth worrying about.
//
//   node tools/sim-life.js [lives] [days] [player]
//   node tools/sim-life.js rates        what a minute of each trade pays, by rank
//
// The odds of being caught, woken or tolled are estimates; everything else (the
// prices, jobs, drawers, graves, rents, the debt) is the game's own code.
const core = require('./life-core');
const LIVES = +process.argv[2] || 40, DAYS = +process.argv[3] || 80, only = process.argv[4];
const RUN = 10.5, WIND = 1.35;                                   // metres a second, and how much longer a street is than a line

function life(kind, seed) {
  const { L, W } = core(), r = L.rng(L.hash('bot', kind, seed)), S = L.newLife(L.hash('life', seed));
  const me = { x: -271, z: -106, t: 0 }, by = {}, log = { cleared: null, seat: null, firstDoor: null, at: {} };
  const skill = { novice: .55, steady: .8, sharp: 1 }[kind.skill || 'steady'];
  L.hooks.changed = (what, n, why) => { if (what === 'coin' && n > 0) by[why] = (by[why] || 0) + n; };
  const left = () => 170 - me.t;
  const far = p => Math.hypot(p.x - me.x, p.z - me.z) * WIND / RUN;
  const go = p => { const t = far(p) + 4; me.t += t; me.x = p.x; me.z = p.z; if (watch === 'still' && Math.hypot(p.x, p.z) < 380 && r() < t / 170 * .3 * (1.3 - skill)) toll(); };
  const spend = s => { me.t += s; };
  let watch = 'labour', stop = false;
  function die() { L.days.die(''); me.x = -271; me.z = -106; stop = true; }
  function toll() { S.tolls++; const c = Math.round(S.coin * .22); S.coin -= c; L.nerve(-30); if (L.hurt(38)) die(); }
  function caught(ward, by) { L.wanted(ward, by); S.bounty += 25; if (r() < .3 * (1.4 - skill)) { S.arrests++; for (const id of L.hotHeld()) { L.take(id, L.count(id)); } const f = Math.min(S.coin, S.bounty + 10); S.coin -= f; S.bounty = 0; stop = true; me.t = 170; } else if (L.hurt(12)) die(); }
  const hall = b => W.hall(L.jobs.BOARDS[b].hall);
  const well = { x: W.well[0], z: W.well[1] };
  function sellHot() { const fence = W.list.find(d => d.venue === 'fence'), hot = Object.keys(S.sat).filter(id => L.item(id).cat === 'loot'); if (!hot.length || far(fence) + 6 > left()) return; go(fence); spend(6); for (const id of hot) while (L.has(id)) { const p = Math.floor(L.market.value(id) * .52); L.take(id); L.earn(p, 'theft'); L.market.push(id, -p); } }
  function sellGround() { for (const [cat, board] of [['organ', 'assay'], ['relic', 'script']]) { const ids = Object.keys(S.sat).filter(id => L.item(id).cat === cat); if (!ids.length || far(hall(board)) + 6 > left()) continue; go(hall(board)); spend(6); L.jobs.did('board', { board }); for (const id of ids) while (L.has(id)) { const p = Math.floor(L.market.value(id) * L.market.fresh(id) * .95); L.take(id); L.earn(p, 'graves'); L.market.push(id, -p); } } }
  function sellFish() { const ids = Object.keys(S.sat).filter(id => L.item(id).cat === 'fish'); if (!ids.length || far(well) + 5 > left()) return; go(well); spend(5); for (const id of ids) L.market.sell(id, 99, 'board'); }
  // ---- ways to spend a watch
  const does = {
    jobs() { const okay = kind.jobs || ['parcel', 'letter', 'goods', 'flowers', 'tail', 'debt'];
      const boards = Object.keys(L.jobs.BOARDS).filter(b => L.jobs.BOARDS[b].kinds.some(k => okay.includes(k))).sort((a, b) => far(hall(a)) - far(hall(b)));
      for (const b of boards.slice(0, 3)) { if (stop || S.jobs.length >= L.jobs.LIMIT() || far(hall(b)) > left() - 20) break; go(hall(b)); spend(9); L.jobs.did('board', { board: b });
        for (const j of L.jobs.board(b).slice().sort((p, q) => q.pay - p.pay)) if (okay.includes(j.kind) && !(j.kind === 'goods' && L.GOODS[j.item].base * j.n * 1.25 > S.coin)) L.jobs.take(j); }
      for (let n = 0; n < 6 && !stop; n++) { const todo = S.jobs.filter(j => okay.includes(j.kind) && !j.have && j.kind !== 'watch').sort((a, b) => far(a) - far(b))[0]; if (!todo || far(todo) + 15 > left()) break;
        if (todo.kind === 'goods') { const need = todo.n - L.count(todo.item); if (need > 0) { go(well); spend(5); L.market.buy(todo.item, need, 'board'); if (L.count(todo.item) < todo.n) { L.jobs.drop(todo); continue; } } }
        go(todo); spend(todo.kind === 'tail' ? 50 : 7);
        if (todo.kind === 'letter') L.jobs.did('place', { x: todo.x, z: todo.z }); else if (todo.kind === 'goods') L.jobs.did('goods', { key: todo.door }); else if (todo.kind === 'flowers') L.jobs.did('flowers', { grave: todo.grave });
        else if (todo.kind === 'debt') { if (r() < .75) { L.earn(todo.amt, 'held'); todo.have = true; if (far(hall(todo.board)) < left()) { go(hall(todo.board)); spend(5); L.jobs.did('board', { board: todo.board }); } } else L.jobs.drop(todo); }
        else if (todo.kind === 'tail') { if (r() < skill) L.jobs.did('tick', { id: todo.id, dt: 99 }); else L.jobs.drop(todo); }
        else L.jobs.did('door', { key: todo.door });
        if (todo.kind === 'smuggle' && r() < .1) caught(todo.ward, 8); } },
    rob() { const ward = kind.ward || ['Eastreach', 'Old Vaneth', 'North Ward'][S.day % 3]; let n = 0;
      while (!stop && left() > 45 && n++ < 6 && S.nerve > 20) { const d = W.houses().filter(q => q.ward === ward && !L.finds.record(q.key)).sort((a, b) => far(a) - far(b))[0]; if (!d || !L.has('picks')) break; go(d); if (stop) break;
        const g = L.finds.grade(d); spend(5 + g * 3); if (r() < .3) L.take('picks'); S.doorDay[d.key] = { e: L.finds.epochOf(d.key), got: [0] }; S.counts.houses++;
        const spots = 2 + Math.floor(r() * 3); let woke = false; for (let i = 0; i < spots && !woke; i++) { spend(5); const c = L.finds.drawer(d, { i, k: 'chest' }); L.earn(c.coin, 'theft'); for (const [id, k] of c.items) L.give(id, k); if (r() < .06 + (1 - skill) * .16) woke = true; }
        L.market.act('theft'); if (woke) { L.nerve(-10); caught(d.ward, 19); } else { L.wanted(d.ward, 3); L.nerve(-6); } } },
    dig() { if (!L.has('spade')) { if (S.coin < 26) return does.jobs(); L.pay(24, 'tools'); L.give('spade', 1); spend(30); } let n = 0; go({ x: -326, z: -334 }); while (!stop && left() > 16 && S.nerve > 24 && L.load_() < L.capacity() - 3) { const g = W.graves().find(q => L.finds.graveAge(q.i) >= L.finds.FRESH); if (!g || ++n > 9) break; const h = L.finds.grave(g.i); L.finds.dug(g.i); spend(16); if (h.bad && L.hurt(17)) { die(); break; } if (h.bad) L.nerve(-16); L.earn(h.coin, 'graves'); for (const id of h.items) L.give(id, 1); L.taint(6); L.nerve(-11); } if (!stop) sellGround(); },
    fish() { if (!L.has('rod')) { if (S.coin < 20) return does.jobs(); L.pay(17, 'tools'); L.give('rod', 1); spend(30); } const spot = [['pond', -340, 320], ['mere', 382, 322], ['well', ...W.well]][kind.water ?? 2]; go({ x: spot[1], z: spot[2] }); while (left() > 40) { spend(9 + r() * 14); if (r() > .35 + skill * .4) continue; const rows = Object.keys(L.FISH).filter(id => L.FISH[id].water.includes(spot[0]) && (!L.FISH[id].watch || L.FISH[id].watch.includes(watch)) && !L.FISH[id].one); const id = L.weighted(rows, r, q => L.FISH[q].odds); if (!L.FISH[id].organ && id !== 'purse') L.give(id, 1); } sellFish(); },
    trade() { go(well); spend(12); for (const id in S.scrip) if ((S.mk.x['s_' + id] || 0) > .1) L.market.sellScrip(id, S.scrip[id]);
      const m = [1, 2].map(i => L.market.rumour('r' + i)); for (const q of m) if (q.up && L.GOODS[q.id] && L.GOODS[q.id].cat !== 'contraband') L.market.buy(q.id, Math.floor(S.coin * .4 / L.market.value(q.id)), 'board'); else if (q.up && q.id.startsWith('s_')) L.market.buyScrip(q.id.slice(2), Math.floor(S.coin * .4 / L.market.scrip(q.id.slice(2))));
      const cheap = Object.keys(L.SCRIP).sort((a, b) => S.mk.x['s_' + a] - S.mk.x['s_' + b])[0]; if (S.mk.x['s_' + cheap] < -.25 && S.coin > 200) L.market.buyScrip(cheap, Math.floor(S.coin * .25 / L.market.scrip(cheap))); },
    unload() { go(well); spend(5); for (const id of Object.keys(S.sat)) if (L.GOODS[id] && L.GOODS[id].cat !== 'contraband' && !['bread'].includes(id) && !S.jobs.some(j => j.item === id)) L.market.sell(id, 99, 'board'); },
    dice() { go(hall('keg')); spend(5); while (left() > 20 && S.coin > 20) { const g = L.dice.start(20, r); if (!L.pay(20, 'dice')) break; while (!g.over && (g.pot < 42 && g.bells < 2 || g.pot < 18)) { L.dice.roll(g); spend(2.5); } if (!g.over) L.earn(L.dice.bank(g), 'dice'); } },
    // ---- the later trades. How often a hand wins, how long it takes and how well a
    // piece turns out are guesses, by skill; the coin is the game's own arithmetic.
    cards() { const K = L.cards.mine; K.starter(); const win = .3 + skill * .4, seats = K_SEATS.filter(id => K.left(id) > 0 && K.stakeOf(L.cards.FOLK.get(id)) <= S.coin * .3).sort((a, b) => L.cards.FOLK.get(b).stake - L.cards.FOLK.get(a).stake); go(hall('keg'));
      for (const id of seats) { if (left() < 85) break; spend(15); for (let i = 0; i < 2 && left() > 70; i++) { if (!K.sit(id, 'coin')) break; spend(75); K.finish(r() < win); } } },
    blow() { go(hall('assay')); while (left() > 60 && L.glass.pour() === 'ok') { spend(62); if (r() < .3 * (1.3 - skill)) { S.glass.floor++; continue; } const list = L.glass.commissions().filter(c => !c.done), c = list[0], P = L.glass.imagine(L.hash('sim', seed, S.day, S.glass.serial), L.clamp(skill - .2 + r() * .25, .1, .95), c?.t, c ? { sketch: c.sk, colours: c.c.length ? [c.c[0], c.c[0]] : undefined } : {});
        L.glass.keep(P, 'crate', r); L.glass.sign(P.id, 1); if (c && L.glass.answer(c, P).ok) { L.glass.deliver(c.id, P.id); continue; } if (L.glass.crate().length > 5) L.glass.sell(P.id); } },
    counter() { const T = L.trade, own = Object.keys(S.deeds).filter(k => W.door(k).kind === 'shop').sort((a, b) => T.pool(b) - T.pool(a))[0], k = own || 'stall'; go(own ? W.door(own) : well); if (!own && T.rent() !== 'ok') return; const ss = T.open(k); if (!ss) return; const shelf = T.goods(k).filter(q => q.src !== 'sat' || !S.jobs.some(j => j.item === q.id)).sort((a, b) => T.worth(b, k) - T.worth(a, k)).slice(0, T.slots(k)); for (const q of shelf) q.up = 1.5;
      for (const c of T.crowd(k, 1)) { if (c.kind === 'thief' || c.kind === 'back') continue; const q = T.drawn(c, shelf, k); if (!q || ss.pool < 2) continue; if (c.kind === 'credit') { T.lend(q, k, c.who, T.price(q, k), c.known); continue; } const h = T.haggle(c, q, k, ss.pool); if (h.over === 'dear') continue; const got = h.over === 'flat' ? h.offer : h.offer + (Math.min(h.ask, h.most) - h.offer) * skill * .85, o = T.sale(q, k, got, c.who, c.known); if (o) T.spend(ss, q, o.paid); } T.shut(ss); spend(T.SECS + 10); },
    heist() { const H = L.heists, j = Object.keys(H.JOBS).filter(q => q !== 'page' && !H.why(q)).sort((a, b) => H.JOBS[b].worth - H.JOBS[a].worth)[0]; if (!j) return does[kind.night.find(k => k !== 'heist') || 'jobs'](); L.pay(Math.min(S.coin, 110 * (1 + L.rank() * .3)), 'jobs'); me.t = 170; const ok = r() < .25 + skill * .55; H.settle({ job: j, way: 'quiet', out: ok, loot: ok ? [{ n: 'what was in there', v: H.JOBS[j].worth * (.45 + skill * .4) }] : [], alarm: r() > skill, seen: r() > skill, crew: {}, mask: 'ragmask', secs: 200 }); if (!ok) caught(H.JOBS[j].ward, 20); },
    decorate() { const D = L.decor; go(well); const b = D.offersFor()[0]; if (!b) return does.jobs(); spend(150); S.decor.donec = (S.decor.donec || []).concat(b.id); L.earn(b.pay * (skill > .9 ? 1.25 : skill), 'commission'); },
    pit() { const P = L.pit; go(hall('keg')); spend(10); while (P.left() > 0 && left() > 50 && S.blood > 45) { const n = P.next(), id = n && !n.death && S.blood > 80 ? n.id : P.open('special') ? 'special' : P.NIGHTS[Math.max(0, S.pit.rung - 1)].id, st = P.stakes(id).filter(v => v < S.coin * .3).pop() || 0; if (!P.enter(id, st)) break; spend(50); const won = r() < .3 + skill * .45 - (n && n.champ && id === n.id ? .2 : 0); L.hurt(won ? 22 : 45); P.settle({ won, favour: 45 + skill * 25, secs: 45 }); P.mend(); } },
    race() { const M = L.mounts; if (!M.cur()) { if (S.coin > M.price('midden') + 60) { if (typeof M.buy('midden') !== 'object') M.hire(); } else M.hire(); } go(hall('drove')); while (left() > 80 && M.left() > 0) { const c = L.rank() > 2 ? 'under' : L.rank() > 0 ? 'grave' : 'south'; spend(80); const u = r(), pos = u < skill * .55 ? 1 : u < skill * .85 ? 2 : u < .9 ? 3 : 4; M.finish(c, pos, 99, {}); } },
    post() { const M = L.mounts; if (!M.cur()) M.hire(); go(hall('drove')); while (left() > 60 && M.postsLeft() > 0) { const m = 700; spend(M.postTime(m) * .95); M.posted('letters', m, 5, .75 + skill * .2); } },
    bench() { let n = 0; go(well); spend(6); const D = L.decor, id = D.SOLD.filter(q => D.recipe(q)).map(q => { const p = D.recipe(q); return [q, D.back(q) - D.timber(q) - Object.keys(p).reduce((v, k) => v + p[k] * L.market.ask(k, 'board'), 0)]; }).sort((a, b) => b[1] - a[1])[0]; if (id[1] <= 0) return; while (left() > 8 && n++ < 9) { const p = D.recipe(id[0]); for (const k in p) L.market.buy(k, p[k], 'board'); if (!D.make(id[0])) break; spend(6); D.sellPiece(D.tag ? D.tag(id[0], 0) : id[0]); } },
    flip() { const k = W.list.filter(d => !d.venue && !S.deeds[d.key] && L.property.ask(d.key) < S.coin * .8).sort((a, b) => L.property.value(b.key) - L.property.value(a.key))[0]; if (!k) return; go(k); let n = 0; while (left() > 6 && n++ < 20 && L.property.buy(k.key) === 'ok') { spend(4); L.property.sell(k.key); } },
    idle() { me.t = 170; }
  };
  function carts() { while (S.carts.length < L.carts.limit()) { const n = L.carts.STAKES().filter(v => v < S.coin * .22).pop(); if (!n || L.carts.send('march', n, true) !== 'ok') break; } }
  if (kind.rates) return { L, W, S, does, me, set: w => { watch = w; me.t = 0; stop = false; } };
  function keep() { // food, picks, the page, doors
    if (S.belly < 55) { if (L.has('bread')) L.eat('bread'); else if (L.pay(7, 'food')) S.belly = 100; } if (S.coin > 30 && L.count('picks') < 4 && kind.night.includes('rob')) { L.pay(16, 'tools'); L.give('picks', 4); }
    if (S.blood < 55 && S.coin > 14) { L.pay(10, 'mend'); L.heal(40); }
    const need = Math.max(0, L.debt.least() - S.debt.paid); if (S.debt.amt > 0) { if (S.debt.due - S.day <= 1 && need) L.debt.pay(need); if (kind.clear !== false && S.coin > need + 120) L.debt.pay(S.coin - need - 90); }
    if (S.debt.amt <= 0 && log.cleared === null) log.cleared = S.day;
    if (kind.owns && (S.debt.amt <= 0 || kind.clear === false)) { let n = 0; while (S.coin > 160 + need && n++ < 3) { let d = null, best = -1; const wallet = S.coin - need - 80; for (const q of W.list) { if (q.venue || q.grand || S.deeds[q.key]) continue; const b = L.property.base(q.key); if (b * .7 > wallet || b < wallet * .3 && n < 2 && wallet < 6000) continue; const p = L.property.ask(q.key); if (p > wallet) continue; const v = (q.kind === 'shop' ? .046 : .042) * b / p + Math.min(p, 5000) * 1e-6; if (v > best) { best = v; d = q; } } if (!d) break; if (L.property.buy(d.key) !== 'ok') break; spend(kind.quick ? 6 : 14); if (!log.firstDoor) log.firstDoor = S.day; if (S.deeds[d.key].mode === 'live' && S.home !== d.key) S.deeds[d.key].mode = 'let'; } for (const k in S.deeds) if (S.deeds[k].cond < .7) L.property.repair(k); }
    if (S.debt.amt <= 0 && S.bounty <= 0) { const hs = W.list.find(d => d.grand === 46000), p = L.property.ask(hs.key); if (!S.deeds[hs.key] && L.worth() > 170000 && S.coin < p) { for (const k of Object.keys(S.deeds)) { if (S.coin >= p + 120000) break; L.property.sell(k); } } if (!S.deeds[hs.key] && S.coin > p + 100000) L.property.buy(hs.key); if (S.deeds[hs.key] && S.coin >= 120000 && !log.seat) log.seat = S.day; }
  }
  while (S.day <= DAYS && !S.over && !log.seat) {
    for (const w of ['labour', 'market', 'still']) { watch = w; me.t = 0; stop = false; keep(); if (kind.carts && S.debt.amt <= 0) carts(); if (w === 'labour' && (kind.hot || kind.night[0] === 'dig')) { sellHot(); sellGround(); } const plan = kind[w === 'still' ? 'night' : w === 'labour' ? 'morning' : 'evening']; for (const p of plan) if (!stop && left() > 25) does[p](); if (w !== 'still') L.days.bell(L.DAY_WATCHES[L.DAY_WATCHES.indexOf(w) + 1]); if (S.blood <= 0) die(); if (S.over) break; }
    if (S.over) break; L.days.sleep(S.home); if (S.blood <= 0) die();
    if (S.day % 5 === 0) log.at[S.day] = L.worth();
  }
  return { ...log, over: S.over ? S.day : null, day: S.day, worth: L.worth(), deaths: S.deaths, tolls: S.tolls, arrests: S.arrests, by, doors: Object.keys(S.deeds).length, debt: Math.round(S.debt.amt), kept: S.kept };
}
const K_SEATS = ['nan', 'ditch', 'pim', 'hask', 'dob', 'agnes', 'osric', 'tew', 'nettle', 'lisle', 'pike', 'loom', 'quince'];
const honest = ['parcel', 'letter', 'goods', 'flowers', 'tail', 'debt'], all = [...honest, 'smuggle'];
const KINDS = {
  'does nothing':        { morning: ['idle'], evening: ['idle'], night: ['idle'] },
  'a job a day, novice': { skill: 'novice', morning: ['jobs'], evening: ['idle'], night: ['idle'] },
  'honest work':         { morning: ['jobs'], evening: ['jobs'], night: ['idle'], jobs: honest },
  'honest, then rents':  { morning: ['jobs'], evening: ['jobs'], night: ['idle'], jobs: honest, owns: true },
  'fisher':              { morning: ['fish'], evening: ['fish'], night: ['fish'], water: 2 },
  'novice burglar':      { skill: 'novice', morning: ['jobs'], evening: ['idle'], night: ['rob'], jobs: honest, hot: true },
  'burglar':             { morning: ['jobs'], evening: ['jobs'], night: ['rob'], jobs: all, hot: true, owns: true },
  'gravedigger':         { morning: ['jobs'], evening: ['idle'], night: ['dig'], jobs: honest, owns: true },
  'board speculator':    { morning: ['unload', 'trade', 'jobs'], evening: ['jobs'], night: ['idle'], jobs: honest },
  'gambler':             { morning: ['jobs'], evening: ['dice'], night: ['idle'], jobs: honest },
  'sharp, does it all':  { skill: 'sharp', morning: ['unload', 'trade', 'jobs'], evening: ['jobs'], night: ['rob'], jobs: all, hot: true, owns: true, quick: true },
  'card player':         { morning: ['jobs'], evening: ['cards'], night: ['idle'], jobs: honest },
  'glassblower':         { morning: ['jobs'], evening: ['blow'], night: ['counter'], jobs: honest },
  'pit fighter':         { morning: ['jobs'], evening: ['pit'], night: ['idle'], jobs: honest },
  'rider':               { morning: ['post', 'jobs'], evening: ['race'], night: ['idle'], jobs: honest },
  'cracksman':           { morning: ['jobs'], evening: ['decorate'], night: ['heist', 'rob'], jobs: honest, hot: true },
  'greedy, all of it':   { skill: 'sharp', morning: ['unload', 'trade', 'jobs'], evening: ['pit', 'blow', 'counter'], night: ['heist', 'rob'], jobs: all, hot: true, owns: true, quick: true, carts: true }
};
// ---- what a minute of it pays: one watch of each trade, a good hand, forty times
function rates() {
  const at = [[2, 60, 0], [8, 1500, 1500], [20, 6000, 6000], [40, 40000, 40000], [70, 140000, 140000]], trades = ['jobs', 'rob', 'dig', 'fish', 'trade', 'dice', 'cards', 'blow', 'counter', 'heist', 'decorate', 'pit', 'race', 'post', 'bench', 'flip'];
  console.log('coin a minute'.padEnd(16) + at.map(a => ('day ' + a[0] + ', rank ' + [0, 2, 3, 5, 7][at.indexOf(a)]).padStart(16)).join(''));
  for (const t of trades) console.log(t.padEnd(16) + at.map(([day, coin, peak]) => { let sum = 0, secs = 0; for (let i = 0; i < 40; i++) { const g = life({ rates: true, skill: 'sharp', morning: [], evening: [], night: ['jobs'], jobs: all }, 900 + i), { L, S, me } = g; S.day = day; S.coin = coin; S.peak = peak; S.debt.amt = 0; L.give('picks', 6, { force: true }); L.give('spade', 1, { force: true }); L.give('rod', 1, { force: true });
      if (peak >= 6000 && t === 'counter') { const d = g.W.list.filter(d => d.kind === 'shop' && !d.venue).sort((a, b) => L.property.base(b.key) - L.property.base(a.key)).find(d => L.property.ask(d.key) < coin * .5); if (d) L.property.buy(d.key); }
      g.set(['rob', 'dig', 'heist'].includes(t) ? 'still' : 'market'); me.x = 0; me.z = 100; if (t === 'pit') S.pit.rung = Math.min(17, Math.floor(day / 3)); if (t === 'blow') S.glass.name = Math.min(80, day); if (t === 'counter') for (let k = 0; k < 4; k++) { const P = L.glass.imagine('c' + i + k, .75); L.glass.keep(P, 'crate', Math.random); S.glass.name = Math.min(80, day); }
      const had = S.coin, hoard = L.heists.hoard ? L.heists.hoard() : 0; const goods = () => Object.keys(S.sat).reduce((v, id) => v + (L.item(id).cat === 'tool' ? 0 : L.market.value(id) * L.count(id) * .75), 0), g0 = goods(); g.does[t](); sum += S.coin - had + goods() - g0 + ((L.heists.hoard ? L.heists.hoard() : 0) - hoard) * L.heists.CUT; secs += Math.max(20, me.t); } return String(Math.round(sum / secs * 60)).padStart(16); }).join(''));
}
if (process.argv[2] === 'rates') { rates(); process.exit(); }
const mid = a => { const s = a.filter(v => v !== null && v !== undefined).sort((p, q) => p - q); return s.length ? s[Math.floor(s.length / 2)] : null; };
const n0 = v => v === null || v === undefined ? '-' : Math.round(v).toLocaleString('en-US');
console.log('player'.padEnd(22) + ['lost', 'day lost', 'debt gone', '1st door', 'day 10', 'day 20', 'day 40', 'day ' + DAYS, 'seat', 'deaths', 'arrests'].map(h => h.padStart(10)).join(''));
for (const k in KINDS) { if (only && !(only === "burglar" ? k === only : k.includes(only))) continue; const runs = []; for (let i = 0; i < LIVES; i++) runs.push(life(KINDS[k], i)); const at = d => mid(runs.map(q => q.at[d])), over = runs.filter(q => q.over);
  console.log(k.padEnd(22) + [Math.round(over.length / LIVES * 100) + '%', n0(mid(over.map(q => q.over))), n0(mid(runs.map(q => q.cleared))), n0(mid(runs.map(q => q.firstDoor))), n0(at(10)), n0(at(20)), n0(at(40)), n0(mid(runs.map(q => q.worth))), n0(mid(runs.map(q => q.seat))), n0(mid(runs.map(q => q.deaths))), n0(mid(runs.map(q => q.arrests)))].map(h => String(h).padStart(10)).join(''));
  if (process.env.BY) { const sum = {}; for (const q of runs) for (const w in q.by) sum[w] = (sum[w] || 0) + q.by[w] / q.day / LIVES; console.log('   a day: ' + Object.entries(sum).sort((a, b) => b[1] - a[1]).map(([w, v]) => w + ' ' + Math.round(v)).join(', ')); } }
