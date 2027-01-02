// Pack editable map records into the standalone renderer. No random draws or
// asset generation at build time. Invoked by tools/build-life.js.
const fs=require('node:fs'), path=require('node:path');
const root=path.join(__dirname,'../app/world');
function pack(html){
  const start='// >>> Vaneth map', end='// <<< Vaneth map';
  const a=html.indexOf(start), b=html.indexOf(end,a);
  if(a<0||b<a)throw Error('Missing map markers');
  const names=fs.readdirSync(root).filter(s=>s.endsWith('.json')).sort();
  const records=names.map(name=>{
    const json=fs.readFileSync(path.join(root,name),'utf8').trim();
    JSON.parse(json);
    return JSON.stringify(name.slice(0,-5))+':'+json;
  });
  const code='const VANETH={\n'+records.join(',\n')+'\n};\n'+fs.readFileSync(path.join(root,'bell-road.js'),'utf8');
  if(/<\/script/i.test(code))throw Error('Invalid closing tag in map');
  return html.slice(0,a)+start+'\n'+code+'\n'+html.slice(b);
}
module.exports={pack};
