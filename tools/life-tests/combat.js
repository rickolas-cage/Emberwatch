// A few hundred fights, had on paper. Each foe is fought with each weapon by somebody
// careless, who swings until one of them stops, and by somebody careful, who waits for
// the blow, stops most of them, steps out of the red ones and hits back in the gap.
// Both use the sums the game uses (app/life/74-combat.js). Nobody walks: having to
// close up on somebody who has stepped back is a pause, and longer for a short arm.
module.exports = ({ ok, fresh }) => {
  const { L, S } = fresh(51), F = L.fight, FOES = L.under.FOES, r = L.rng(77);
  const DT = .02, pick = (list, w) => L.weighted(list, r, w);
  // One foe, or several taking turns, until somebody is down. Hands back seconds and blood.
  function bout(k, arm, careful, o = {}) {
    const Q = FOES[k], A = L.ARMS[arm], tough = o.tough || 1, hard = F.harder(tough), n = o.n || 1; let hp = Q.hp * tough, lost = 0, wind = F.WIND, t = 0, tired = 0, chain = 0;
    let me = null, st = 'idle', left = .8, move = null, bal = F.poise(Q), sure = 0, door = Q.door || 0, low = 0, open = 0, bleed = 0, seen = null, load = 1, down = 0, near = 0; const gap = Math.max(0, 3.4 - A.reach - .45) * .55;
    const hurt = (d, stag, breaks, stun) => { const front = st !== 'reel' && st !== 'stun'; if (door > 0 && low <= 0 && front) { door -= breaks ? 1.7 : stag * (A.sort === 'cut' ? .5 : A.sort === 'pierce' ? .25 : .36); if (door <= 0) { st = 'stun'; left = 1.3; } else if (breaks) { low = 1.25; st = 'rest'; left = .9; } return; } if (Q.guards && !stun && front && st !== 'wind' && st !== 'act' && r() < Q.guards && A.sort) { if (breaks) { st = 'stun'; left = 1.15; } else { bal -= stag * .45; } return; }
      hp -= d * F.against(Q, A.sort) * (st === 'stun' ? F.OPEN : 1); if (A.bleed && !Q.dry && !Q.sheds && stun !== undefined) bleed = A.bleed; if (t > sure) { bal -= stag; if (bal <= 0) { bal = F.poise(Q); sure = t + 1.7; if (st !== 'stun') { st = 'reel'; left = Q.boss ? .25 : .42; } } } };
    for (; t < 240 && lost < 4000; t += DT) {
      if (hp <= 0) { if (++down >= n) break; hp = Q.hp * tough; st = 'idle'; left = .6; near = gap * 1.5; door = Q.door || 0; bal = F.poise(Q); bleed = 0; }
      if (bleed > 0) { bleed -= DT; hp -= 2.6 * DT / .55; } if (low > 0) low -= DT; tired -= DT; if (tired <= 0) wind = Math.min(F.WIND, wind + F.BACK * DT); if (A.shoots && load < 1 && !me) load = Math.min(1, load + DT / A.secs);
      // them
      left -= DT; if (st === 'idle' && left <= 0) { move = pick(F.first(Q).filter(m => m.dmg > 0), m => m.odds); if (move) { st = 'wind'; left = move.secs; seen = null; } else left = 1; }
      else if (st === 'wind' && left <= 0) { let d = move.dmg * hard * (.9 + r() * .2); const plan = careful ? seen || 'hit' : 'hit'; if (plan === 'parry') { st = 'stun'; left = 1.25; open = left; } else { if (plan === 'block') { const h = F.held(arm, d, move.tell); d = h.blood; wind = Math.max(0, wind - h.wind); } if (plan === 'step') d = 0; lost += d; const then = move.then && F.moves(Q).find(m => m.id === move.then); if (then) { move = then; st = 'wind'; left = then.secs; seen = null; } else { st = 'rest'; left = move.rest; if (Q.door) low = left; } } }
      else if (st === 'rest' && left <= 0) { st = 'idle'; left = .35 + r() * .9; near = gap; } else if ((st === 'reel' || st === 'stun') && left <= 0) { st = 'idle'; left = .2; }
      // you: a careful hand is fresh one time in four, late one in ten, and in the way the rest
      if (careful && st === 'wind' && !seen && left < .3) { const q = r(); seen = move.tell === 'r' ? (q < .82 ? 'step' : 'hit') : q < .25 ? 'parry' : q < .88 ? 'block' : 'hit'; if (seen !== 'hit') me = null; }
      const safe = !careful || st === 'rest' || st === 'stun' || st === 'reel' || st === 'idle' && left > .25 || st === 'wind' && left > A.secs * .5 + .25;
      if (me) { me.t += DT; if (!me.done && me.t >= me.at) { me.done = true; hurt(me.b.dmg * (.9 + r() * .2), me.b.stag, me.b.breaks, me.b.last || me.b.heavy); } if (me.t >= me.T) me = null; }
      else if (near > 0 && st === 'idle') near -= DT;
      else if (safe && (!careful || wind > 25)) { if (A.shoots) { if (load >= 1) { load = 0; me = { t: 0, at: .1, T: .3, b: { dmg: A.dmg, stag: A.stag } }; } }
        else { const need = careful && (door > 0 && low <= 0 || st === 'stun' && left > F.hold(arm) + .3); const b = need ? F.heavy(arm, 1) : F.light(arm, chain++, wind < 6), pre = need ? F.hold(arm) : 0; wind = Math.max(0, wind - A.tire * (need ? 1.9 : 1)); tired = .38 + pre; me = { t: 0, at: pre + b.secs * (need ? .2 : .34), T: pre + b.secs, b }; } } }
    return { t, lost };
  }
  const mean = (k, arm, careful, o = {}, runs = 120) => { let t = 0, lost = 0; for (let i = 0; i < runs; i++) { const b = bout(k, arm, careful, o); t += b.t; lost += b.lost; } return { t: t / runs, lost: lost / runs }; };
  const arms = Object.keys(L.ARMS), kinds = Object.keys(FOES).filter(k => FOES[k].dmg > 0 && !FOES[k].flees), tab = {};
  for (const k of kinds) for (const a of arms) tab[k + a] = [mean(k, a, false), mean(k, a, true)];
  if (process.argv.includes('table')) for (const k of kinds) console.log(k.padEnd(11) + arms.map(a => { const [x, y] = tab[k + a]; return (x.t.toFixed(0) + 's' + x.lost.toFixed(0) + '/' + y.t.toFixed(0) + 's' + y.lost.toFixed(0)).padEnd(14); }).join(''));
  const c = (k, a) => tab[k + a][0], w = (k, a) => tab[k + a][1];
  ok('every kind has a move it can start with, and none is a surprise', kinds.every(k => F.first(k).length && F.moves(k).every(m => m.secs >= (m.odds ? .3 : .22) && m.reach > 0)));
  ok('what cannot be blocked is always held up longer', kinds.every(k => F.moves(k).filter(m => m.tell === 'r').every(m => m.secs >= .5)));
  ok('the bigger ones can do at least two things', kinds.filter(k => FOES[k].hp >= 40).every(k => F.first(k).length > 1));
  ok('a cudgel is enough for the street and the drains', ['gnawer', 'drowned', 'cutthroat', 'bottler'].every(k => c(k, 'cudgel').t < 8 && c(k, 'cudgel').lost < 45), ['gnawer', 'drowned', 'cutthroat', 'bottler'].map(k => c(k, 'cudgel').t.toFixed(1) + 's, ' + c(k, 'cudgel').lost.toFixed(0) + ' blood').join('; '));
  ok('even bare hands will do for one of them, carefully', w('drowned', 'fists').lost < 25 && w('cutthroat', 'fists').lost < 30, w('drowned', 'fists').lost.toFixed(0) + ', ' + w('cutthroat', 'fists').lost.toFixed(0));
  const big = kinds.filter(k => FOES[k].hp >= 70 && !FOES[k].boss), melee = arms.filter(a => !L.ARMS[a].shoots), rash = big.flatMap(k => melee.filter(a => c(k, a).lost > 12 && w(k, a).lost >= c(k, a).lost * .66).map(a => k + ' ' + a));
  ok('taking care saves a third or more of what a big fight costs, whatever is in your hand', !rash.length, rash.join(', '));
  const deep = ['founder', 'lintel'].map(k => mean(k, 'halberd', false, { tough: 1.42 })), calm = ['founder', 'lintel'].map(k => mean(k, 'halberd', true, { tough: 1.42 }));
  ok('on the eighth course, one careless fight is most of a life', deep.every(b => b.lost > 65), deep.map(b => b.lost.toFixed(0)).join(', '));
  ok('and a careful one is not', calm.every(b => b.lost < 45), calm.map(b => b.lost.toFixed(0)).join(', '));
  ok('a cudgel is not enough down there', mean('founder', 'cudgel', false, { tough: 1.42 }).lost > 90, mean('founder', 'cudgel', false, { tough: 1.42 }).lost.toFixed(0));
  const boss = mean('underbell', 'bellhammer', true); ok('the Under-Bell can be brought down, and it costs', boss.t < 75 && boss.lost > 15 && boss.lost < 170, boss.t.toFixed(0) + 's, ' + boss.lost.toFixed(0) + ' blood');
  // The weapons against each other: seconds to put down one of each of four plain foes.
  const four = a => ['drowned', 'cutthroat', 'sexton', 'glazed'].reduce((s, k) => s + c(k, a).t, 0); ok('paying more for a weapon gets you more of one', four('fists') > four('cudgel') && four('cudgel') > four('cleaver') && four('boathook') > four('halberd') && four('halberd') > four('bellhammer'), arms.map(a => a + ' ' + four(a).toFixed(0)).join(', '));
  ok('a blow held back beats two that were not, for the wind it costs', arms.filter(a => !L.ARMS[a].shoots).every(a => { const h = F.heavy(a, 1), l = F.light(a, 0); return h.dmg / l.dmg > 1.3 && h.dmg / (F.hold(a) + h.secs) < l.dmg / l.secs * 1.5; }));
  ok('nothing stops a red blow, and a halberd stops most of the rest', arms.every(a => F.held(a, 20, 'r').blood >= 12) && F.held('halberd', 20, 'a').blood < 4);
  ok('no more than two come at once', F.turns(9, 9, true) === 2 && F.turns(2, 1, false) === 1);
  ok('and a kind made by somebody else still knows how to hit', (() => { const m = F.moves({ hp: 10, dmg: 6, reach: 1.4, wind: .5 }); return m.length === 1 && m[0].dmg === 6 && m[0].to >= 1.4; })());
  // Depth by depth: what lives there, all told, and that it goes up.
  const heavy = []; for (let d = 1; d <= 9; d++) { let sum = 0; for (let s = 0; s < 40; s++) { const lv = L.under.make(s * 31 + d, d); for (const f of lv.foes) { const Q = FOES[f.k]; if (!Q.boss) sum += Q.hp * (Q.dmg + 4) / 100; } } heavy.push(Math.round(sum / 40)); } ok('each pair of courses is worse than the last', heavy[2] > heavy[0] && heavy[4] > heavy[2] && heavy[6] > heavy[4] && heavy[7] > heavy[0] * 5, heavy.join(' '));
  { let two = 0, rooms = 0; for (let d = 1; d <= 9; d++) for (let s = 0; s < 60; s++) { const lv = L.under.make(s * 13 + d, d), n = new Map(); for (const f of lv.foes) { const q = lv.rooms.findIndex(R => f.x >= R.x && f.x < R.x + R.w && f.y >= R.y && f.y < R.y + R.h); if (!FOES[f.k].boss && (FOES[f.k].cost || 1) >= 1.5) n.set(q, (n.get(q) || 0) + 1); } rooms += n.size; for (const v of n.values()) if (v > 1) two++; } ok('no two big ones share a room under the city', rooms > 100 && two === 0, two + ' of ' + rooms); }
  const met = new Set(); for (let d = 1; d <= 9; d++) for (let s = 0; s < 60; s++) L.under.make(s * 17 + d, d).foes.forEach(f => met.add(f.k)); ok('all of them can be met down there', ['bottler', 'doorman', 'paperhound', 'crier', 'wick', 'lintel'].every(k => met.has(k)));
  ok('the ironmonger’s new things can be bought', ['handbow', 'plumb', 'throwknife', 'bolt'].every(i => L.item(i) && L.TOOLS[i].sold.length));
  { const old = JSON.parse(JSON.stringify(S)); delete old.combat; const { L: L2 } = (() => { const q = fresh(52); q.store[q.L.KEY] = JSON.stringify(old); return q; })(); ok('a life from before all this knows nothing and minds nothing', L2.load() && L2.state().combat.told && L2.marks.check().length === 0); }
};
