// Packs the life layer (app/life) into the game file.
//
//   node tools/build-life.js            write it into app/renderer/index.html
//   node tools/build-life.js --check    fail if the packed copy is out of date
//
// The game is one HTML file, and this keeps it one: the sources are read in
// order of their numbers, wrapped in one function, and laid between two marker
// comments just before </body>, stylesheet first. Edit app/life, never the
// packed block. This also refreshes the look and map blocks.
const fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..'), SRC = path.join(ROOT, 'app', 'life');
const OPEN = '<!-- life layer: packed by tools/build-life.js from app/life -->', CLOSE = '<!-- end of the life layer -->';
const files = fs.readdirSync(SRC).filter(f => /^\d\d-.*\.js$/.test(f)).sort();
function block() {
  const css = fs.readFileSync(path.join(SRC, 'life.css'), 'utf8').replace(/\r\n/g, '\n').trimEnd();
  const js = files.map(f => fs.readFileSync(path.join(SRC, f), 'utf8').replace(/\r\n/g, '\n').trimEnd()).join('\n');
  if (/<\/script/i.test(js)) throw new Error('a source holds a closing script tag');
  new Function(js);                                    // it must at least parse
  return `${OPEN}\n<style>\n${css}\n</style>\n<script>\n(function(){\n'use strict';\n${js}\n})();\n</script>\n${CLOSE}\n`;
}
function strip(html) { const a = html.indexOf(OPEN); if (a < 0) return html; const b = html.indexOf(CLOSE, a); if (b < 0) throw new Error('the closing marker is missing'); return html.slice(0, a) + html.slice(b + CLOSE.length).replace(/^\n/, ''); }
function pack(html) { const bare = strip(html), at = bare.lastIndexOf('</body>'); if (at < 0) throw new Error('no </body>'); return bare.slice(0, at) + block() + bare.slice(at); }
module.exports = { strip, pack, block, OPEN, CLOSE };
const look = require('./build-look.js');
if (require.main === module) {
  const file = path.join(ROOT, 'app', 'renderer', 'index.html'), now = fs.readFileSync(file, 'utf8'), want = require('./build-map').pack(look.pack(pack(now)));
  if (process.argv.includes('--check')) { if (now !== want) { console.log('life layer: the packed copy is out of date; run node tools/build-life.js'); process.exit(1); } console.log('life layer: packed copy matches app/life (' + files.length + ' sources)'); }
  else { fs.writeFileSync(file, want); console.log('life layer: packed ' + files.length + ' sources, ' + Math.round(block().length / 1024) + ' KB'); console.log(look.said()); }
}
