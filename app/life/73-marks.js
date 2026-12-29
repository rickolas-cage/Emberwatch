// ---- things done ------------------------------------------------------------------------
// Forty of them. Each is worth a little coin, and enough of them are worth more.
L.marks=(()=>{
  const n=k=>S.counts[k]||0, own=()=>Object.keys(S.deeds);
  const LIST=[
    ['first','A day’s work','Finish a job from a board',()=>S.kept>=1,10],['ten','Known to be reliable','Finish ten jobs',()=>S.kept>=10,60],['fifty','The city would stop','Finish fifty jobs',()=>S.kept>=50,500],
    ['house','Just looking','Go through a stranger’s drawers',()=>n('houses')>=1,10],['houses','A feel for mattresses','Go through twenty houses',()=>n('houses')>=20,150],['cat','Not one of them woke','Go through seventy houses',()=>n('houses')>=70,900],
    ['fish','Something bit','Land a fish',()=>n('fish')>=1,10],['fish20','They know your boots','Land twenty fish',()=>n('fish')>=20,120],['fishall','One of each','Land every kind of fish that is a fish',()=>Object.keys(L.FISH).filter(f=>!L.FISH[f].junk&&!L.FISH[f].one).every(f=>S.flags.landed?.[f]),800],['mother','She let you','Land the Well Mother',()=>!!S.flags.caught_wellmother,1500],
    ['grave','It was open already','Open a grave',()=>n('graves')>=1,10],['graves','On first-name terms','Open twenty-five graves',()=>n('graves')>=25,300],
    ['debt','Nothing owed','Clear your page at the Cold Assay',()=>!!S.flags.cleared,250],['died','Twice bitten','Die, and be sent the bill',()=>S.deaths>=1,5],['tolled','Eleven strokes','Be taken by the Toller, and get up again',()=>S.tolls>=1,20],
    ['door','A roof','Own a door',()=>own().length>=1,25],['doors','Landlord','Own ten doors',()=>own().length>=10,400],['street','Whose street is this','Own forty doors',()=>own().length>=40,3000],['shop','Open for business','Own a shop',()=>own().some(k=>W.door(k)?.kind==='shop'),150],
    ['graft','Not as it came','Have something put in',()=>Object.keys(S.grafts).length>=1,60],['graft5','Mostly aftermarket','Fill five slots',()=>Object.keys(S.grafts).length>=5,800],
    ['sign','A letter','Learn a sign',()=>Object.keys(S.runes).length>=1,20],['signs','An alphabet','Learn all twelve signs',()=>Object.keys(S.runes).length>=12,700],['words','Fluent','Know every word',()=>Object.keys(S.spells).length>=Object.keys(L.SPELLS).length,1500],
    ['down','Further down','Go underneath the city',()=>(S.deep||0)>=1,15],['down3','Among the tidy dead','Reach the Ossuary',()=>(S.deep||0)>=3,120],['down6','Old prices','Reach the Drowned Market',()=>(S.deep||0)>=6,500],['down9','The Root','Reach the ninth course',()=>(S.deep||0)>=9,1500],['bell','It rang once','Bring down the Under-Bell',()=>n('foe_underbell')>=1,2500],
    ['fight','You should see them','Put down ten things that wanted you dead',()=>n('foes')>=10,120],['fights','Weather','Put down sixty',()=>n('foes')>=60,900],['thief','Set a thief','Bring in a warrant',()=>n('caught')>=1,30],['thieves','Clanking not required','Bring in ten',()=>n('caught')>=10,600],
    ['race','It looked at the line','Win a beetle race with your own',()=>n('wins')>=1,40],['brew','Something else comes out','Get three things from a kettle',()=>n('brews')>=3,50],['brews','Every lid','Know every receipt',()=>Object.keys(L.BREWS).every(k=>L.BREWS[k].known||S.brews[k]),500],
    ['cart','There and back','Have a cart come home in profit',()=>n('carts')>=1,40],['ward','A say','Have a ward nod when you pass',()=>L.say_.held().length>=1,200],['wards','Several says','Have six wards nod',()=>L.say_.held().length>=6,4000],
    ['chain','Seen through','See one long errand to its end',()=>n('chains')>=1,200],['chains','Everybody’s friend','See all six through',()=>n('chains')>=6,5000],['chair','It fits','Buy the smaller chair',()=>!!S.seat,0]
  ];
  // What enough of them are worth, whoever you are.
  const PERKS=[[5,'Boards let you hold one more job'],[12,'Ten more blood'],[20,'Six more stone on your back'],[28,'Every job pays a tenth more'],[36,'Dying costs half']];
  const count=()=>Object.keys(S.marks).length, perk=n=>count()>=n;
  function check(){ const got=[]; for(const [id,name,,test,pay] of LIST){ if(S.marks[id])continue; let yes=false; try{ yes=test(); }catch{} if(!yes)continue; S.marks[id]=S.day; const before=PERKS.filter(p=>count()-1>=p[0]).length; if(pay)L.earn(pay,'marks'); const p=PERKS.filter(q=>count()>=q[0]).length>before?PERKS.filter(q=>count()>=q[0]).pop()[1]:null; got.push({id,name,pay,perk:p}); L.note('Done: '+name+'.'+(p?' '+p+'.':'')); } return got; }
  return {LIST,PERKS,count,perk,check};
})();
