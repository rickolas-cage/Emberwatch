// The city's own few trees are sown with the forest, so that they share its
// models and its three distances: a bare hand in most yards, now and then an oak.
const S=LOOK.streets, W=LOOK.wilds;
if(S.trees&&W&&W.sowForest){ const sow=W.sowForest; W.sowForest=function(){ const all=sow.call(W); S.trees.forEach((t,i)=>{ const k=LOOK.seed(t.x,t.z,3), oak=k>.62; all.push({kind:oak?'oak':'hand',x:t.x,z:t.z,s:(oak?.42:.6)*(.85+.4*LOOK.seed(t.x,t.z,4)),sy:1,ry:k*40,y:-.05,tree:false,i:9000+i}); }); return all; }; }
