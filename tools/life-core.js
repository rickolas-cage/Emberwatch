// Loads the rules of the life layer (app/life, files numbered below 80) into
// Node, with a city read from tools/life-city.json standing in for the game.
// That file is a list of the real city's doors, halls, residents and graves,
// written out from the running game. Used by test-life.js and sim-life.js.
const fs = require('fs'), path = require('path');
const SRC = path.join(__dirname, '..', 'app', 'life');
const files = fs.readdirSync(SRC).filter(f => /^[0-7]\d-.*\.js$/.test(f)).sort();
const code = files.map(f => fs.readFileSync(path.join(SRC, f), 'utf8')).join('\n');
const city = JSON.parse(fs.readFileSync(path.join(__dirname, 'life-city.json'), 'utf8'));
module.exports = () => {
  const store = {}, localStorage = { getItem: k => store[k] ?? null, setItem: (k, v) => { store[k] = v; }, removeItem: k => { delete store[k]; } };
  const L = new Function('localStorage', code + '\nreturn L;')(localStorage);
  const doors = new Map(), size = new Map();
  for (const [key, kind, ward, x, z, w, d, trade, grand, vacant, venue, people] of city.doors) {
    const row = { key, kind, ward, x, z, w, d, name: key, called: 'No. ' + key };
    if (kind === 'shop') row.trade_ = trade; else if (trade) row.trade = trade;
    if (grand) row.grand = grand; if (vacant) row.vacant = true; if (venue) row.venue = venue;
    doors.set(key, row); size.set(key, people);
  }
  const list = [...doors.values()], S = () => L.state();
  const halls = Object.fromEntries(city.halls.map(([name, x, z, ward]) => [name, { name, x, z, ward }]));
  const folk = city.folk.map(([name, ward, x, z]) => ({ name, ward, x, z }));
  const graves = city.graves.map(([i, x, z, name]) => ({ i, x, z, name })), wilds = city.wilds.map(([name, x, z]) => ({ name, x, z }));
  const W = {
    list, halls, well: city.well, door: k => doors.get(k), hall: n => halls[n], folk: () => folk, graves: () => graves, wilds: () => wilds,
    houses: () => list.filter(d => d.kind !== 'shop' && !d.venue && !d.vacant && !S().deeds[d.key]), shops: () => list.filter(d => d.kind === 'shop' && !S().deeds[d.key]),
    ties: () => [], householdNames: () => [], householdSize: k => S().deeds[k] ? (S().deeds[k].mode === 'let' ? 2 : 0) : size.get(k), wardHere: () => 'Cinder Market'
  };
  L.setWorld(W); L.strict = true;
  return { L, W, store };
};
