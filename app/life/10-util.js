// ---- small tools the rest of the life layer shares ------------------------------
const L={};
L.DAY_WATCHES=['labour','market','still','ember'];
L.clamp=(v,a,b)=>v<a?a:v>b?b:v;
L.round=v=>Math.round(v);
// A small seeded generator. The city's own worldRandom() is never touched from
// here: it decides where the streets are.
L.rng=seed=>{ let a=seed>>>0; return ()=>{ a=(a+0x6D2B79F5)>>>0; let t=Math.imul(a^(a>>>15),1|a); t=(t+Math.imul(t^(t>>>7),61|t))^t; return ((t^(t>>>14))>>>0)/4294967296; }; };
L.hash=(...parts)=>{ let h=2166136261; for(const c of parts.join('|')){ h^=c.charCodeAt(0); h=Math.imul(h,16777619); } h^=h>>>13; h=Math.imul(h,0x5bd1e995); h^=h>>>15; return h>>>0; };
L.unit=(...parts)=>L.hash(...parts)/4294967296;
L.pick=(list,r)=>list[Math.min(list.length-1,Math.floor(r()*list.length))];
L.gauss=r=>{ let s=0; for(let i=0;i<6;i++)s+=r(); return (s-3)*1.414; };          // near enough a unit normal
L.weighted=(rows,r,weight)=>{ let sum=0; for(const row of rows)sum+=Math.max(0,weight(row)); let at=r()*sum; for(const row of rows){ at-=Math.max(0,weight(row)); if(at<0)return row; } return rows[rows.length-1]; };
L.coin=v=>{ const n=Math.round(v); return (n<0?'−':'')+Math.abs(n).toLocaleString('en-US'); };
L.money=v=>L.coin(v)+' cinders';
L.cap=s=>s.charAt(0).toUpperCase()+s.slice(1);
L.plural=(n,one,many)=>n===1?one:(many||one+'s');
L.esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
L.listing=a=>a.length<2?a.join(''):a.slice(0,-1).join(', ')+' and '+a[a.length-1];
