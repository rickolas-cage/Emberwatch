// Packs the look layer (app/look) into the game file. Run by tools/build-life.js,
// so one command packs both.
//
// The look layer is how the city is dressed: stone, roofs, streets, sky, people.
// It is there for everybody, with or without a life started. Its sources sit
// inside the game's own scope, so they use the builders' tools directly:
//
//   1x-4x  read last of all while the city is being built, just before the
//          pieces are merged: aBox, aCyl, kitAt, collect, MATS, TX, addCollider
//   5x-9x  read at the end of the game's script: everything, moving things too
//   look.css  read after every other stylesheet
//
// Each source is wrapped in a function of its own, so its names stay its own,
// and one that fails says so and leaves the rest of the city standing.
// What another source needs goes on LOOK.
const fs = require('fs'), path = require('path');
const SRC = path.join(__dirname, '..', 'app', 'look');
const MARK = { build: ['// >>> LOOK build (packed by tools/build-life.js from app/look)', '// <<< LOOK build'], live: ['// >>> LOOK live (packed by tools/build-life.js from app/look)', '// <<< LOOK live'], css: ['<!-- look layer: stylesheet, packed from app/look -->', '<!-- end of the look layer -->'] };
const all = () => fs.readdirSync(SRC).filter(f => /^\d\d-.*\.js$/.test(f)).sort();
const read = f => fs.readFileSync(path.join(SRC, f), 'utf8').replace(/\r\n/g, '\n').trimEnd();
function join(list) { return list.map(f => { const js = read(f); if (/<\/script/i.test(js)) throw new Error(f + ' holds a closing script tag'); new Function(js); return `try{ (()=>{ // app/look/${f}\n${js}\n})(); }catch(err){ console.error('look: ${f}',err); }\n`; }).join(''); }
function between(html, [a, b], text) { const i = html.indexOf(a), j = html.indexOf(b, i); if (i < 0 || j < 0) throw new Error('missing marker: ' + a); return html.slice(0, i + a.length) + '\n' + text + html.slice(j); }
function pack(html) {
  const list = all(), css = path.join(SRC, 'look.css');
  html = between(html, MARK.build, join(list.filter(f => f < '5')));
  html = between(html, MARK.live, join(list.filter(f => f >= '5')));
  const [a, b] = MARK.css, i = html.indexOf(a); if (i >= 0) html = html.slice(0, i) + html.slice(html.indexOf(b, i) + b.length).replace(/^\n/, '');
  const at = html.lastIndexOf('</body>');
  return fs.existsSync(css) ? html.slice(0, at) + `${a}\n<style>\n${read('look.css')}\n</style>\n${b}\n` + html.slice(at) : html;
}
const said = () => { const l = all(); return 'look layer: packed ' + l.length + ' sources, ' + Math.round(l.reduce((n, f) => n + read(f).length, 0) / 1024) + ' KB'; };
module.exports = { pack, said, MARK };
