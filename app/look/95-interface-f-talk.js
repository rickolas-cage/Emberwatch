// Whoever is talking has their likeness stood on the edge of the frame, in the
// same niche as yours. The likeness is the one the social pages draw: made once a
// person, a moment after the frame is up, so that opening it is never late.
const who=document.createElement('i'); who.className='vn-who'; who.innerHTML='<img alt="">'; dialoguePanel.prepend(who); const pic=who.firstChild; let sat=null;
LIFE_HOOKS.late.push(()=>{ const n=dialogueOpen&&activeDialogueNpc||null; if(n===sat)return; sat=n; who.classList.remove('on'); if(!n||!n.name)return;
  setTimeout(async()=>{ const like=globalThis.EMBER?.life?.Circle?.likeness; if(sat!==n||!like)return; try{ await like.warm(n.name); }catch{} if(sat!==n)return; const t=performance.now(), url=like(n.name)||''; LOOK.report.likeness=Math.round(performance.now()-t); if(url){ pic.src=url; who.classList.add('on'); } },90); });
