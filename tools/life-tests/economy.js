// Money that comes out of nothing. Each of these was once a way to stand still and get rich.
module.exports = ({ ok, fresh }) => {
  const { L, W, S } = fresh(), D = L.decor, P = L.property;
  S.coin = 1e6; S.debt.amt = 0;
  // ---- the workbench
  const made = D.SOLD.filter(id => D.recipe(id)), parts = id => { const n = D.recipe(id); return Object.keys(n).reduce((v, k) => v + n[k] * L.item(k).base * .7, 0) + D.timber(id); };
  ok('nothing made at a bench sells for what went into it, even in a cheap week', made.length > 60 && made.every(id => parts(id) > D.back(id)));
  ok('nor is it worth it as part of a house', made.every(id => parts(id) > D.P[id].price * .4 * 1.15 * .92));
  ok('a bench still saves you money', made.filter(id => D.P[id].price > 100).every(id => (parts(id) - D.timber(id)) / .7 + D.timber(id) < D.P[id].price));
  { const id = made.find(q => D.P[q].price > 60), n = D.recipe(id); for (const k in n) L.give(k, n[k], { force: true }); S.coin = 0; ok('no coin, no timber', !D.canMake(id) && !D.make(id)); S.coin = 1e6; ok('timber is paid for', D.make(id) && S.coin === 1e6 - D.timber(id)); }
  // ---- doors, bought and sold by somebody who owns most of the street
  const street = W.list.filter(d => d.kind === 'shop' && !d.venue && d.ward === 'Eastreach'), homes = W.list.filter(d => d.kind === 'house' || d.kind !== 'shop' && !d.venue && !d.grand && d.ward === 'Eastreach'); for (const d of homes.slice(0, 13)) P.buy(d.key);
  S.graft = S.graft || {}; const graft = L.graft; L.graft = id => id === 'tongue' || graft(id);
  { let worst = -1e9; for (const d of street.slice(0, 5)) { const had = S.coin; P.buy(d.key); P.repair(d.key); P.sell(d.key); worst = Math.max(worst, S.coin - had); } ok('a shop bought and sold the same day loses money, however well you know the street', street.length > 0 && worst < 0, worst); }
  { const d = street[0], had = S.coin; P.buy(d.key); S.day += 6; ok('after a week it is worth what it is worth', P.offer(d.key) === Math.round(P.value(d.key) * .92)); S.day -= 6; P.sell(d.key); }
  L.graft = graft;
  // ---- beetles, bought poor and sold rich
  { const M = L.mounts; S.coin = 5000; S.peak = 0; const was = S.coin, b = M.buy('midden'); S.peak = 2e5; S.coin = 5000; const v = b && b.id ? M.sell(b.id) : -1; ok('a beetle is not worth more because you are', v > 0 && v < b.paid, v); S.peak = 0; }
  // ---- credit at twice the price
  { const T = L.trade; const will = dear => T.will({ who: 'nobody', known: false, dear }); ok('people sold a thing at twice its worth are less inclined to come back and pay for it', will(2.1) * 2.1 * 1.1 < 1.25 && will(1) > .6); }
  // ---- carts
  { const C = L.carts; let best = 0; for (const id in C.ROADS) { const Q = C.ROADS[id], g = C.guardCost(id, 1000) / 1000; for (const [cost, risk] of [[1, Q.risk], [1 + g, Q.risk * .34]]) best = Math.max(best, (((1 - risk) * (1 + Q.mean) + risk * .2) / cost - 1) / Q.days); } ok('no road doubles your money in under ten days', best < .1, best.toFixed(3)); }
  // ---- a good piece of glass can be sold where a poor maker has to sell it
  { const { L, S } = fresh(), T = L.trade; S.coin = 100; const P = L.glass.imagine('good', .8); L.glass.keep(P, 'crate', () => .5); T.rent(); const ss = T.open('stall'), q = { src: 'glass', pid: P.id, n: 1, up: 1.25 }; let sold = 0, over = 0; for (let i = 0; i < 40; i++) { const c = { who: 'a carter ' + i, keen: .3 + i % 7 / 10, calm: 1, r: i / 40 }, h = T.haggle(c, q, 'stall', ss.pool); if (h.over !== 'dear') sold++; if (Math.min(h.ask, h.most) * .5 > ss.pool + 1) over++; }
    ok('good glass is argued over at the pitch, not walked away from', sold >= 20, sold + ' of 40, worth ' + T.worth(q, 'stall') + ', pool ' + ss.pool); ok('and nobody pays more than the street has', !over); }
};
