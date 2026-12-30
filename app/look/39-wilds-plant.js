// The wilds, last part of the building: everything set down so far goes into
// the one batch.
const W=LOOK.wilds, all=W.sowForest();
W.mapTex.needsUpdate=true; FOREST.spots=all.filter(t=>t.tree); W.plantForest(all).userData.wilds=W;
