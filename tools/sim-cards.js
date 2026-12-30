// Plays Knell against itself, to see whether the table is level: who goes first,
// which houses win together, and what each card is worth to have in the hand.
//
//   node tools/sim-cards.js [matches] [hands imagined a move] [seed]
//
// Both sides are the same player with random legal decks, so anything far from
// even is the fault of the cards. The worths are a fit of who won against what
// was held as each hour began; the average card is 100.
const { L } = require('./life-core')(), K = L.cards, M = K.mind, D = K.D;
const N = +process.argv[2] || 1000, RUNS = +process.argv[3] || 80, r = L.rng(+process.argv[4] || 1), HS = ['bells', 'beetles', 'graves', 'debt', 'trades'];
const strays = K.ALL.filter(c => c.house === 'stray').map(c => c.id), pct = a => (100 * a[0] / a[1]).toFixed(1);
function deck(h) { const pool = K.ALL.filter(c => h.includes(c.house)).flatMap(c => 'cf'.includes(c.rar) ? [c.id, c.id] : [c.id]), out = []; while (out.length < K.DECK) { const s = L.pick(strays, r); if (r() < .06 && !out.includes(s)) out.push(s); else out.push(pool.splice(Math.floor(r() * pool.length), 1)[0]); } return out; }
const two = () => { const a = Math.floor(r() * 5), b = (a + 1 + Math.floor(r() * 4)) % 5; return [HS[a], HS[b]].sort(); };
const add = (t, k, w) => { const c = t[k] || (t[k] = [0, 0]); c[0] += w; c[1]++; }, house = {}, pair = {}, rows = []; let first = 0, hours = 0, longest = 0, moves = 0, stuck = 0, back = [0, 0];
for (let i = 0; i < N; i++) {
  const h = [two(), two()], g = K.deal(h.map(deck), (r() * 4294967296) >>> 0, i % 2, { houses: h }), mine = []; let hour = 0, n = 0, down = -1;
  while (g.win < 0 && n++ < 900) { if (g.hour !== hour) { hour = g.hour; const f = {}; g.p.forEach((p, s) => p.h.forEach(u => { const id = g.all[u]; f[id] = (f[id] || 0) + (s ? -1 : 1); })); mine.push([g.p[0].c, g.p[1].c, g.lead ? 1 : -1, f]); if (down < 0 && Math.abs(g.p[0].c - g.p[1].c) >= 2) down = g.p[0].c < g.p[1].c ? 0 : 1; } const p = g.ask >= 0 ? g.ask : g.turn; K.play(g, M.choose(g, p, RUNS, { r })); }
  if (g.win < 0) { stuck++; continue; } if (g.win === i % 2) first++; hours += g.hour; moves += n; longest = Math.max(longest, g.hour); if (down >= 0) { back[1]++; if (g.win === down) back[0]++; }
  h.forEach((q, p) => { q.forEach(x => add(house, x, g.win === p ? 1 : 0)); add(pair, q.join(' and '), g.win === p ? 1 : 0); }); for (const m of mine) rows.push([...m, g.win === 0 ? 1 : 0]);
}
console.log(N + ' matches at ' + RUNS + '. Whoever goes first wins ' + (100 * first / N).toFixed(1) + '%. ' + (hours / N).toFixed(1) + ' hours and ' + (moves / N).toFixed(0) + ' moves on average, ' + longest + ' hours at most, ' + stuck + ' never ended. Two candles down and still won: ' + pct(back) + '%.');
console.log('Houses:  ' + Object.keys(house).map(k => k + ' ' + pct(house[k])).join('  ')); console.log('Together:  ' + Object.keys(pair).sort((a, b) => pair[b][0] / pair[b][1] - pair[a][0] / pair[a][1]).map(k => k + ' ' + pct(pair[k])).join(',  '));
// ---- the worth of each card: a logistic fit, with a gentle pull to the middle
const ids = K.ALL.map(c => c.id), at = {}, W = ids.length + 2, w = new Float64Array(W).fill(.3); ids.forEach((d, i) => at[d] = i + 2); w[0] = 1; w[1] = 0;
const X = rows.map(([a, b, lead, f]) => [[0, (a - b) / Math.sqrt((a + b) / 2)], [1, lead], ...Object.keys(f).filter(k => f[k] && at[k]).map(k => [at[k], f[k]])]);
for (let round = 0; round < 10; round++) { const H = Array.from({ length: W }, () => new Float64Array(W + 1)); let mean = 0; for (let i = 2; i < W; i++) mean += w[i] / (W - 2);
  X.forEach((x, k) => { let s = 0; for (const [i, v] of x) s += w[i] * v; const p = 1 / (1 + Math.exp(-s)), e = rows[k][4] - p, q = p * (1 - p); for (const [i, v] of x) { H[i][W] += e * v; for (const [j, u] of x) H[i][j] += q * v * u; } }); for (let i = 0; i < W; i++) { H[i][i] += i > 1 ? 60 : 1e-6; if (i > 1) H[i][W] -= 60 * (w[i] - mean); }
  for (let i = 0; i < W; i++) for (let k = i + 1; k < W; k++) { const f = H[k][i] / H[i][i]; if (f) for (let j = i; j <= W; j++) H[k][j] -= f * H[i][j]; } const d = new Float64Array(W); for (let i = W - 1; i >= 0; i--) { let s = H[i][W]; for (let j = i + 1; j < W; j++) s -= H[i][j] * d[j]; d[i] = s / H[i][i]; w[i] += d[i]; } }
let mean = 0; for (let i = 2; i < W; i++) mean += w[i] / (W - 2); console.log('Cards:  ' + ids.sort((a, b) => w[at[b]] - w[at[a]]).map(d => D[d].name + ' ' + Math.round(100 * w[at[d]] / mean)).join(',  '));
