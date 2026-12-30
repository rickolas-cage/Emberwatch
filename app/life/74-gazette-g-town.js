// ---- the Clapper: what else happens in this city ----------------------------------------------------
// The sand under the Keg, the races, the thing that walks round the walls, weddings,
// large thefts, ribbons and cups. Each has a line in what the paper remembers of
// yesterday, a set of words, and a short line for the days when something else led.
(()=>{
  const G=Gazette, W_=G.W, q=k=>S[k]||{}, sum=o=>Object.values(o||{}).reduce((a,b)=>a+(+b||0),0), champOf=f=>L.pit.CHAMPS[L.pit.night(f.id)?.champ], won=()=>Object.values(q('cards').cups||{}).reduce((a,c)=>a+(c.won||0),0);
  // name in the page's memory: how to count it
  const COUNT={ pit:()=>q('pit').won||0, pitlost:()=>q('pit').lost||0, champs:()=>(q('pit').fame||[]).filter(champOf).length, ridden:()=>q('mounts').won||0, champ:()=>q('mounts').champ?1:0, walked:()=>q('colossus').visits||0, porter:()=>q('colossus').beaten||0, tarry:()=>q('colossus').end||'',
    wed:()=>q('social').wed?.done?q('social').wed.day:0, jobs:()=>sum(q('heists').done), jobfail:()=>sum(q('heists').fails), rival:()=>q('heists').rival?.day||0, ribbon:()=>q('glass').show?.wins||0, cups:()=>won(), house:()=>q('decor').won||0 };
  G.WIRE={
    snap(){ const o={}; for(const k in COUNT)try{ o[k]=COUNT[k](); }catch{ o[k]=0; } return o; },
    // p: what the page remembered. A page from before any of this remembers nothing, and says nothing.
    news(p,put){ if(!p.town)return; const now=this.snap(), up=k=>typeof now[k]==='number'?Math.max(0,now[k]-(p.town[k]||0)):now[k]!==(p.town[k]||'')?1:0;
      if(up('champs')){ const f=(q('pit').fame||[]).find(champOf); put('champion',70,{item:f?champOf(f):'somebody large'}); } else if(up('pit'))put('pit',38+Math.min(12,up('pit')*3),{n:up('pit')}); else if(up('pitlost'))put('pitlost',26);
      if(up('champ'))put('longbell',72); else if(up('ridden')){ const b=(q('mounts').list||[]).find(x=>x.id===q('mounts').cur); put('ridden',39,{item:b?b.name:'Old Thursday'}); }
      if(up('tarry'))put('tarry'+q('colossus').end,95); else if(up('porter'))put('porter',74); else if(up('walked'))put('walked',33);
      if(up('wed'))put('wed',88,{who:q('social').wed.who,n:(q('social').wed.came||[]).length,exact:true});
      const H=q('heists'), J=id=>L.heists.JOBS[id]?.at||'an address that we are not to print'; if(up('jobs'))put('heist',80,{item:J(H.last?.job)}); else if(up('jobfail'))put('heistfail',52,{item:J(H.last?.job)}); if(H.rival&&up('rival'))put('cousins',45,{item:J(H.rival.job)});
      if(up('ribbon'))put('ribbon',47); if(up('cups'))put('cup',47); if(up('house'))put('bestroom',50); }
  };
  Object.assign(W_.EVENTS,{
    pit:{
      H:['Applause Heard Under Tavern','{^you} Still Standing','Sand Wants Changing'],
      D:['There is a hatch in the floor of the Cinder and Keg. We are told that there is nothing down it, and what it costs to get in.','{^wn} went down. One came up and asked for cider.'],
      O:['{^you} won {n} of the bouts in the Pit last night, against people who had been told that they would enjoy it.','A noise under the Cinder and Keg has been explained. It was the Pit, and it was {you}, and it was mostly the other party.'],
      M:['“It was over very quickly,” said {who}, who had gone to find a seat.','A tooth was thrown into the third row and has been claimed twice.','Barkeep Varn said that he keeps a cellar, that cellars are loud, and that he had nothing to add but the price of admission.','Cabbages were thrown. The Pit would like it known that they are free with a ticket.'] },
    pitlost:{
      H:['Sand Found in {^you}','Bout Lost; Nobody Else Hurt','Carried Out to Polite Applause'],
      D:['The crowd was on its feet. It was going home.'],
      O:['{^you} was beaten in the Pit last night and is said to have made a very clear mark in the sand.','{^you} went down the hatch at the Cinder and Keg on two feet, and came back up it on four people.'],
      M:['“They got up twice,” said {who}. “I had only paid to see it once.”','The other party has sent a card.','Those with money on it have asked us not to use the word “bout”.'] },
    champion:{
      H:['{^item} Beaten','A Name Comes Off the Wall','Champion Down; Tavern Shakes'],
      D:['It was {you}. We have asked the referee twice.','The chalk was still wet when they wiped it off.'],
      O:['{^item}, who does not lose in the Pit, lost in the Pit last night, to {you}.','{^you} has beaten {item} on the sand under the Cinder and Keg. People who were not there have begun to describe it.'],
      M:['“I have followed the Pit for thirty years,” said {who}, “and I was in the queue for a pie.”','There was a silence of some length, and then somebody remembered that they had money on it.','{^item} is resting, and has asked for the noise to be kept down, and for the name of a good grafter.'] },
    ridden:{
      H:['By a Horn','Beetle First; Rider Close Behind','Washing Down in Three Streets'],
      D:['{^item} won it. {^you} was also present.'],
      O:['{^item}, with {you} on top, won last night’s race through streets that had not all been told.','There was a race, and it was won by {you}, on {item}, who is a beetle, and who did the running.'],
      M:['{^who} was hanging out sheets when it came through. {^who} has got most of them back.','The Drovers’ Rest paid up without being hit.','A constable timed them, and then thought about what he had timed, and put the paper in his boot.'] },
    longbell:{
      H:['Widow Harrowgate Beaten','The Long Bell Has a New Name On It'],
      D:['The Widow is said to have taken it well, and to have taken the names of everyone who clapped.'],
      O:['The Widow Harrowgate has lost the Long Bell, for the first time since there was a Mr Harrowgate, to {you}.'],
      M:['“They were in front,” said {who}, who had been asked to say how it was done.','She has sent flowers. We have looked at the flowers, and would not put them near a bed.','Her beetle would not look at the crowd. Its feelings were plain from the back.'] },
    walked:{
      H:['That Was Not Thunder','Old Tarry Goes By','Building Seen on North Road'],
      D:['Seven floors, one lamp, and somebody’s washing.','The council says that a tenement cannot walk, and has asked it to stop.'],
      O:['The condemned tenement known as Old Tarry went round the outside of the walls again in the Still Hours, looking in.','Tarry Court, which was condemned twice and pulled down once, was out last night, at a walk.'],
      M:['It stopped at the north wall for a while. Those on the wall say that it was like being thought about.','“There was a light on the fourth floor,” said {who}. “I waved. I do not know why I waved.”','A chimney was found in a turnip field. It has been handed in.','It has never done any harm to anyone who was in by the last bell, says the Northwatch, from in.'] },
    porter:{
      H:['Voices Heard in Walking House','Somebody Gets In','Porter Says He Was Pushed'],
      D:['Tarry Court has taken a visitor. The visitor was {you}.'],
      O:['{^you} is said to have climbed Old Tarry while it was going round, got as far as the top landing, and had words with the porter.'],
      M:['All of the bells on the board were ringing, say people on the wall. All of them were ringing for one floor.','“You could see a candle going up the stairs,” said {who}. “It was going up very fast. Then it was coming down.”','There is no porter at Tarry Court. We have that from the council, which would like to know who has told us otherwise.'] },
    tarryyours:{
      H:['Tarry Court Is Let','A New Name on the Board'],
      D:['It is still walking. It no longer looks in at the windows.'],
      O:['Old Tarry went round last night without stopping. Those on the wall say that somebody was at home.'],
      M:['There was a lamp on every floor, and one person going from one to the next, turning them down.','{^you} has been asked for a comment, and looked out of a window to give it.','The council has sent a bill for nineteen years’ rates. It is not known who will take it round.'] },
    tarryhill:{
      H:['Old Tarry Sits Down','Building Comes to Rest'],
      D:['It turned round twice first.'],
      O:['The tenement that has walked round this city for nineteen years went out to the hill last night, and lay down, and has not got up.'],
      M:['There is smoke from two chimneys, and somebody has put out a mat.','{^you} was seen walking back from it alone, and was asked what had been done, and said “Introductions.”','Children have been told not to go up there. They say that a lady gives them bread.'] },
    tarrybell:{
      H:['Old Tarry Stops','Lamp Out on North Road'],
      D:['Nobody has to look out for it now. Several people did, all the same.'],
      O:['The tenement known as Old Tarry stopped last night in the middle of a step, and its lamp went out, and it is being taken away in carts.'],
      M:['Something was carried off before the carts came. It was heavy, and it was {you} who was carrying it, and it was still warm.','People stood on the wall for an hour afterwards. {^who} said that it was only a building, twice.','There were two handbells in the Still Hours. We do not say that there is a connection. We say that there were two.'] },
    wed:{plain:1,
      H:['{^you} Is Married','Wedding: Nobody Arrested','Two People Mean It'],
      D:['Those who came had something to hold on to. Those who did not have sent spoons.'],
      O:['{^you} was married yesterday to {who}. {^wn} people came, and all of them had to be asked to sit.','{^who!} and {you} were married yesterday, before {wn} guests, one goose and a good deal of weather.'],
      M:['It is the first wedding this year at which our reporter was not mistaken for the cake.','There was dancing, and then there was more of it than there was floor.','This newspaper had something unkind ready. We find that we have lost it.','Vows were exchanged, and neither has been brought back.'] },
    heist:{
      H:['Something Large Has Gone From {^item}','{^item}: The Morning After','Northwatch Finds Hole, Looks Through It'],
      D:['It was not a break-in, says the Northwatch. It was more of a visit.','Nobody saw it, and everybody has described it.'],
      O:['There has been a theft at {item}. The amount is not being given out, and the person who is not giving it out was crying.','{^item} opened at the usual hour, and was found to have been opened already.'],
      M:['It was planned, say those who know. There had been somebody up a ladder all week, being helpful.','Inspector Ondine Sark spent the morning there and left with one button, in an envelope.','“They were very well turned out,” said {who}. “I held the door.”','A reward has been spoken of. It has not been spoken of by anybody who has it.'] },
    heistfail:{
      H:['Attempt on {^item} Goes Badly','Would-Be Thieves Leave Hat'],
      D:['Everything is still there, and there is also a crowbar.'],
      O:['Somebody tried to rob {item} last night, and it has been explained to them.','There was a disturbance at {item}. The staff have been given an extra biscuit.'],
      M:['There were plans, says the Northwatch, which has them. One of the rooms was drawn upside down.','“You could tell that they had worked hard on it,” said {who}.','The locks will be changed. They were going to be changed anyway, as the locksmith is somebody’s nephew.'] },
    cousins:{
      H:['{^item} Robbed by Relatives','Quiet Cousins Buying Drinks'],
      D:['They have been very quiet about it. They have been quiet about it in four taverns.'],
      O:['There has been a theft at {item}, and it is thought to be the Quiet Cousins, as they left the place tidier than they found it.'],
      M:['It is understood that somebody else had been looking at the same place, and will be annoyed.','None of them is related. {^who}, who has met all six, says that you can see the likeness.','The Northwatch has asked them about it, and they said nothing, one after another.'] },
    ribbon:{
      H:['Ribbon for {^you}','The Long Table Is Judged'],
      D:['It was held up to the light, and the light was improved.'],
      O:['The ribbon at the Glasshouse’s Long Table has gone to {you}, for a thing that you can see through.'],
      M:['The judges were moved. One was moved as far as the door, having leaned on something.','The Brothers Tench have asked to see it again, separately.','Nothing was dropped this year. {^who} was watched throughout.'] },
    cup:{
      H:['Cup Won With Cards','{^you} Wins at Knell, Looks Surprised'],
      D:['The loser has asked to count the pack.'],
      O:['A cup was played for at Knell yesterday, and {you} has it. It is a real cup. It has been drunk out of.'],
      M:['“They never looked at their cards,” said {who}. “They looked at me. I went home.”','Nan Furlong says that she taught them everything they know, and has kept back the rest.','There was a pause before the last card in which somebody got married, or at any rate engaged.'] },
    bestroom:{
      H:['Best House in Vaneth Has Somebody In It','Open Doors Go to {^you}'],
      D:['There is a rosette on the door, and there are finger marks on everything else.'],
      O:['The Open Doors have been won by {you}, whose rooms were visited by most of the city and sat in by some of it.'],
      M:['“You would not think it, to look at them,” said {who}, who was asked to look at the ceiling.','Three people were found in a cupboard, admiring it.','The runner-up has painted everything grey, and is not receiving.'] }
  });
  Object.assign(G.WORTH,{pit:[3,1],pitlost:[1,0],champion:[7,1],ridden:[4,0],longbell:[9,0],walked:[0,0],porter:[5,0],tarryyours:[8,2],tarryhill:[10,-4],tarrybell:[5,6],wed:[6,-4],heist:[0,8],heistfail:[0,5],cousins:[0,0],ribbon:[5,0],cup:[4,0],bestroom:[6,-1]});
  // Things that happened and did not get a headline.
  W_.ALSO={
    pit:['{^you} won in the Pit. The sand has been turned over.','There was a bout under the Keg. {^you} did not fall down.'],pitlost:['{^you} lost in the Pit, and has kept the sand.'],champion:['{^item} has been beaten in the Pit, by {you}.'],ridden:['{^item} won a street race. The street has been swept.'],longbell:['The Widow Harrowgate has lost the Long Bell, to {you}.'],
    walked:['Old Tarry went round in the Still Hours. It did not stop.','Old Tarry was out last night. A gutter has been found at the Outer Gates.'],porter:['There was shouting from the top floor of Old Tarry. It was {you}.'],wed:['Married: {who} and {you}. {^n} came.'],heist:['There is something missing from {item}, and it is most of it.'],heistfail:['Somebody tried {item}, and will not be trying it again this week.'],cousins:['The Quiet Cousins have been to {item}.'],ribbon:['The Long Table went to {you}.'],cup:['{^you} has won a cup at cards, and has been seen drinking from it.'],bestroom:['The Open Doors went to {you}.'],
    robbed:['There were burglaries in {ward}. See your own drawers.'],arrest:['{^you} spent the night in the good cell.'],death:['{^you} died, and is better.'],toll:['The one with the handbell met somebody. It was {you}.'],shop:['{^place} has been sold to {you}.'],door:['{^place} has been sold to {you}, with the damp.'],race:['{^item} won at the beetles.'],ward:['{^ward} has been nodding at {you}.'],fight:['There was a fight. {^you} was at the winning end of it.'],mate:['{^who} has moved in with {you}.'],debt:['{^you} has missed a reckoning. Two men in grey gloves have bought a newspaper.'],hollow:['A door in {ward} is standing open, and nobody will go in to shut it.'] };
  // Up to two of them, set among the short lines.
  G.also=(ev,r)=>ev.slice(0,7).filter(e=>W_.ALSO[e[0]]).slice(0,2).map(e=>{ const c={you:G.epithet()}; for(const k in e[2])if(e[2][k]!==undefined)c[k]=e[2][k]; if(typeof c.n==='number')c.n=G.words(c.n); return L.cap(G.fill(L.pick(W_.ALSO[e[0]],r),c,r)); });
})();
