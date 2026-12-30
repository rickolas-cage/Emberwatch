// What the page must keep to if it is not to stop and think in the middle of play.
const fs=require('fs'), path=require('path');
module.exports=({ok})=>{
  const root=path.join(__dirname,'..','..','app'), page=fs.readFileSync(path.join(root,'renderer','index.html'),'utf8');
  ok('the engine tells unlit materials that there are no lights (tools/build-three.js --patch)',page.includes('EMBER_NO_LIGHTS'));
  const tiers=JSON.parse((page.match(/const LIGHT_TIERS=(\[[^\]]*\]);/)||[])[1]||'[]');
  ok('at most two sizes of lamp budget, and never none: every size is each lit shader over again',tiers.length>0&&tiers.length<=2&&tiers[0]>0,tiers.join());
  // A number written into a shader makes another shader. It belongs in a uniform.
  const loose=[]; for(const dir of ['life','look'])for(const f of fs.readdirSync(path.join(root,dir))){ if(!f.endsWith('.js'))continue; const s=fs.readFileSync(path.join(root,dir,f),'utf8'); if(/customProgramCacheKey=\(\)=>'[\w-]+'\+(own|edge|gain|tiles)\b/.test(s))loose.push(f); }
  ok('no material is its own shader for the sake of a number',!loose.length,loose.join(', '));
  // A life puts you on your own doorstep when it loads, unless the card fell over.
  const main=fs.readFileSync(path.join(root,'life','99-main.js'),'utf8'); ok('a lost graphics context puts you back where you stood, in a life too',/back=!fresh&&E\.recovered\(\)/.test(main)&&/recovered:\(\)=>/.test(page));
};
