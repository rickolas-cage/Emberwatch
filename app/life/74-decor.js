// ---- what a home is made of -----------------------------------------------------------
// Every piece of furniture there is, where it is sold, how much room it takes, and what a
// room full of it amounts to. All of it arithmetic: the same rules furnish your house, a
// rival's, and a client's, and the same rules judge them.
//
// A piece that is standing somewhere is a row: [id, x, z, turn, finish, y, state], in
// centimetres from the middle of the room and in degrees. The door is always at +z, and a
// piece looks along its own +z, so nought degrees has its back to the far wall.
L.decor=(()=>{
  const WOODS=['pine','oak','walnut','black ash','limed','green-painted','blue-painted','ox-red'], DYES=['madder','moss','indigo','plum','ochre','bone','soot','rose','sea'], METALS=['iron','brass','silver','copper'], STONES=['grey stone','white marble','black marble','red stone'];
  const CATS={bed:'Beds',seat:'Seats',table:'Tables',store:'Shelves and cupboards',light:'Fire and light',rug:'Floors to stand on',wall:'On the walls',green:'Green things',play:'Pastimes',wash:'Kitchen and bath',odd:'Things with a history',trophy:'Things you did',work:'Windows and ways through',fix:'Fixtures'};
  const TRADES={stall:'the furniture stall in the Cinder Market',ironmonger:'ironmongers',draper:'drapers',chandler:'chandlers',bookseller:'booksellers',apothecary:'apothecaries',saddler:'saddlers',grocer:'grocers',night:'the handcart, in the Still Hours'};
  const T={s:'stall',i:'ironmonger',d:'draper',c:'chandler',b:'bookseller',a:'apothecary',l:'saddler',g:'grocer',n:'night'};
  // stands: f floor, b floor with its back to a wall, w wall, c ceiling, t on top of something, r flat on the floor.
  // finish: w wood, m metal, s stone, c cloth, x as it comes; two letters, two choices.
  const P={}, row=(id,name,cat,stands,w,d,h,price,sold,finish,c,t,s,o,text)=>{ P[id]={id,name,cat,stands,w,d,h,price,sold:[...sold].map(q=>T[q]),finish,c,t,s,text,...o}; };
  // ---- beds. bed: how good, one to five.
  row('straw','heap of straw','bed','f',1,1.9,.3,4,'s','x',1,-4,0,{bed:1,set:'straw'},'Something else is using it too.');
  row('cot','folding cot','bed','f',.8,1.9,.5,18,'sl','wc',3,-1,0,{bed:2,set:'straw'},'It folds. It does not always ask first.');
  row('plank','plank bed','bed','f',1.05,2,.7,34,'s','wc',4,0,0,{bed:2,set:'cottage'},'Four planks and an understanding.');
  row('hammock','hammock on a frame','bed','f',1,2.4,1.2,40,'sl','wc',4,1,1,{bed:2,set:'river'},'For people who miss being at sea, or never went.');
  row('boatbed','rowing boat with a mattress in it','bed','f',1.3,2.4,.8,95,'s','wc',5,2,5,{bed:3,set:'river'},'Seaworthy, in the sense that it was once worthy of the sea.');
  row('oakbed','oak bed','bed','f',1.45,2.1,1.15,110,'s','wc',7,3,0,{bed:3,set:'oak'},'It has been slept in by one family for ninety years. They would like it back.');
  row('boxbed','cupboard bed','bed','b',2.15,1.15,2.1,180,'s','wc',9,4,1,{bed:4,set:'cottage'},'You close the doors behind you. It is like being posted.');
  row('sleigh','sleigh bed','bed','f',1.5,2.3,1.1,240,'s','wc',9,6,0,{bed:4,set:'salon'},'No horses. One waits for them all the same.');
  row('fourposter','four-poster bed','bed','f',1.8,2.25,2.35,460,'s','wc',12,9,1,{bed:5,set:'citadel'},'A room inside a room, for people who found the first room too public.');
  row('coffin','coffin, lined','bed','f',.9,2.1,.6,60,'n','wc',2,1,11,{bed:3,set:'unquiet'},'Never used. The seller said “never” twice.');
  // ---- seats. seat: how high you sit. tuck: goes in under a table.
  row('milkstool','milking stool','seat','f',.36,.36,.4,5,'s','w',1,0,0,{seat:.4,tuck:1,set:'cottage'},'Three legs, so that it is always sure.');
  row('stool','tall stool','seat','f',.42,.42,.62,8,'s','w',1,0,0,{seat:.62,tuck:1,set:'straw'},'Good for a bar and for being told things.');
  row('chair','plain chair','seat','f',.46,.48,.95,14,'s','w',2,1,0,{seat:.46,tuck:1,set:'cottage'},'A chair. Someone meant it.');
  row('ladder','ladderback chair','seat','f',.48,.5,1.15,26,'s','wc',2,3,0,{seat:.47,tuck:1,set:'oak'},'It will not let you slouch. It has views.');
  row('barrel','barrel cut into a chair','seat','f',.66,.66,.85,22,'sg','wc',3,1,1,{seat:.44,set:'river'},'Holds sixty gallons, or you.');
  row('rocker','rocking chair','seat','f',.62,.86,1.1,44,'s','wc',5,2,0,{seat:.45,rock:1,set:'cottage'},'It goes on a little while after you get up.');
  row('bench','bench','seat','f',1.4,.38,.47,18,'s','w',2,0,0,{seat:.47,tuck:1,set:'straw'},'Seats three, or two who have quarrelled.');
  row('settle','high-backed settle','seat','b',1.4,.6,1.4,70,'s','wc',4,4,0,{seat:.45,set:'oak'},'Keeps the draught off your neck and other people off your left.');
  row('pew','pew','seat','b',1.5,.55,1,55,'s','w',1,3,2,{seat:.46,set:'vestry'},'Polished by several hundred years of guilt.');
  row('pouf','leather pouffe','seat','f',.56,.56,.4,28,'dl','c',3,2,0,{seat:.4,set:'salon'},'Nobody knows how to sit on it. Everybody has a go.');
  row('armchair','armchair','seat','f',.86,.86,1,95,'sd','wc',8,3,0,{seat:.46,set:'cottage'},'Shaped by a stranger. In a month it will be shaped by you.');
  row('wing','wing chair','seat','f',.86,.92,1.25,150,'sd','wc',9,6,0,{seat:.47,set:'salon'},'Has ears, and keeps your secrets in them.');
  row('club','hide armchair','seat','f',.95,.92,.9,170,'l','c',9,5,0,{seat:.44,set:'scholar'},'It smells of tobacco. Yours, or a previous owner’s, or the cow’s.');
  row('sofa','sofa','seat','b',1.9,.9,.95,260,'sd','wc',11,6,0,{seat:.45,set:'salon'},'Long enough to lie down on and short enough to regret it.');
  row('chaise','fainting couch','seat','f',1.8,.76,.95,230,'sd','wc',8,7,1,{seat:.45,set:'salon'},'Comes with a cushion for the back of the hand.');
  row('otherchair','the other chair','seat','f',.48,.5,1,66,'n','w',1,1,9,{seat:.46,tuck:1,odd:'chair',set:'unquiet'},'Where you left it. Mostly.');
  row('throne','throne','seat','b',1.3,1.05,2.3,980,'s','wc',5,9,4,{seat:.62,set:'citadel'},'Made for someone only slightly larger. Your feet do not quite touch the floor.');
  // ---- tables. top: how high, how wide and how deep you can stand things on.
  row('crate','packing crate','table','f',.6,.5,.5,3,'gs','w',0,-3,0,{top:[.5,.5,.4],set:'straw'},'It said THIS WAY UP. You did not listen.');
  row('trestle','trestle table','table','f',1.6,.75,.75,24,'s','w',2,0,0,{top:[.75,1.5,.65],board:1,set:'straw'},'Weddings, wakes, wallpaper.');
  row('kitchen','kitchen table','table','f',1.4,.8,.78,45,'s','w',3,2,0,{top:[.78,1.3,.7],board:1,set:'cottage'},'Scrubbed so often that it has a grain you could lose a pea in.');
  row('round','round table','table','f',1.05,1.05,.76,38,'s','w',3,3,0,{top:[.76,.78,.78],board:1,set:'cottage'},'Nobody sits at the head. Somebody always thinks they are.');
  row('dining','long dining table','table','f',2.2,1,.78,160,'s','w',5,6,0,{top:[.78,2.1,.9],board:1,set:'oak'},'Eight could eat here. It is a kind of question.');
  row('cards','card table','table','f',.86,.86,.74,75,'s','wc',3,4,0,{top:[.74,.76,.76],board:1,set:'scholar'},'Baize. There is a burn in it the shape of a lost house.');
  row('side','side table','table','f',.46,.46,.62,16,'s','w',1,2,0,{top:[.62,.4,.4],set:'cottage'},'For a glass, and later a ring where the glass was.');
  row('low','low table','table','f',.95,.56,.42,34,'s','w',2,3,0,{top:[.42,.88,.5],set:'salon'},'Exactly the height of a shin.');
  row('desk','writing desk','table','b',1.3,.66,1.02,90,'sb','w',3,5,0,{top:[.78,1.2,.4],board:1,set:'scholar'},'Eleven drawers. One of them has never opened, and hums.');
  row('console','marble console','table','b',1.2,.42,.86,210,'s','s',1,8,0,{top:[.86,1.1,.36],set:'citadel'},'Too narrow to be of use. That is how you can tell what it cost.');
  row('vanity','dressing table','table','b',1.1,.5,1.55,140,'sd','wc',3,5,0,{top:[.76,1,.34],mirror:1,set:'salon'},'Three mirrors, so that you can disagree with yourself.');
  row('bench2','workbench','table','b',1.6,.7,1.15,85,'i','w',1,0,0,{top:[.9,1.4,.4],craft:1,set:'trade'},'With this and some patience you can make most of what is in the shops, slightly crooked.');
  row('lectern','lectern','table','f',.56,.5,1.2,48,'b','w',0,4,1,{read:1,set:'vestry'},'It makes whatever is on it sound true.');
  row('bar','bar','table','b',1.9,.62,1.08,220,'sg','w',5,3,1,{top:[1.08,1.7,.4],bar:1,set:'river'},'Now you are the one who says that is enough.');
  // ---- shelves and cupboards
  row('shelf','wall shelf','store','w',1,.27,.3,12,'s','w',1,1,0,{top:[.3,.95,.24],y:[.9,1.8],set:'cottage'},'A plank with ambitions.');
  row('pegs','row of pegs','store','w',.9,.16,.34,7,'s','w',1,1,0,{y:[1.2,1.8],set:'cottage'},'A coat, a rope, and one peg nobody admits to using.');
  row('trunk','travelling trunk','store','f',.95,.52,.55,26,'sl','wc',1,2,0,{top:[.55,.85,.44],set:'river'},'Labels from eleven places. You have been to none of them.');
  row('drawers','chest of drawers','store','b',1,.5,.95,80,'s','w',2,3,0,{top:[.95,.92,.44],set:'oak'},'The bottom one sticks. The bottom one has always stuck.');
  row('wardrobe','wardrobe','store','b',1.2,.6,2.05,130,'s','w',3,4,0,{set:'oak'},'It is not deep. You did check.');
  row('dresser','kitchen dresser','store','b',1.35,.5,2,150,'s','w',4,5,0,{top:[.92,1.25,.4],set:'cottage'},'Blue plates in a row, one of them glued.');
  row('bookcase','bookcase','store','b',1.1,.36,2.05,120,'sb','w',3,6,0,{read:1,set:'scholar'},'Thirty-odd books, all of which you can read, some of which you should not.');
  row('display','display shelves','store','b',1.2,.38,1.9,130,'s','w',1,5,1,{shows:1,set:'scholar'},'Whatever is in your chest, out where people can price it.');
  row('larder','larder shelves','store','b',.95,.38,1.75,34,'g','w',3,1,0,{set:'cottage'},'Jars, a ham, and an onion you are saving.');
  row('winerack','rack of bottles','store','b',.85,.36,1.25,60,'gs','w',2,3,0,{top:[1.25,.75,.3],set:'river'},'Some of them are wine.');
  row('sticks','stand of sticks','store','f',.32,.32,.95,11,'sl','mc',0,1,0,{set:'scholar'},'Two canes, an umbrella, and something with a blade in it.');
  // ---- fire and light. lit: colour, how strong, how far, how high, how far forward. fire: heat.
  row('stub','tallow stub in a dish','light','t',.18,.18,.16,2,'c','x',0,-1,0,{lit:[0xffb060,.34,4,.2,0],set:'straw'},'It smells like the end of a sheep.');
  row('stick','candlestick','light','t',.15,.15,.36,9,'ci','m',1,1,0,{lit:[0xffb868,.4,4.6,.42,0],set:'cottage'},'Plain. It has nothing to prove.');
  row('branch','three-branched candlestick','light','t',.38,.16,.48,38,'ci','m',1,4,0,{lit:[0xffb868,.52,5.4,.52,0],set:'salon'},'For signing things by.');
  row('oil','oil lamp','light','t',.2,.2,.44,24,'c','m',2,2,0,{lit:[0xffc078,.56,5.6,.34,0],set:'scholar'},'You can read by it, which is more than you can say for the moon.');
  row('jarlight','jar of something alight','light','t',.2,.2,.32,45,'n','x',0,1,7,{lit:[0x7fe0b0,.46,5,.2,0],set:'unquiet'},'It turns to look when you come in.');
  row('sconce','wall sconce','light','w',.2,.2,.5,16,'ci','m',1,2,0,{lit:[0xffb060,.42,5,.44,.14],y:[1.2,1.9],set:'cottage'},'Burns a little moon of soot on the ceiling, in time.');
  row('glasssconce','looking-glass sconce','light','w',.34,.18,.66,46,'cd','m',1,5,0,{lit:[0xffc890,.5,5.4,.34,.16],y:[1.1,1.9],set:'citadel'},'One candle, twice.');
  row('lantern','hung lantern','light','c',.3,.3,.62,20,'ci','m',2,2,0,{lit:[0xffb868,.6,6.4,.2,0],set:'river'},'Swings a little when nobody has touched it. Houses move.');
  row('wheel','cartwheel of candles','light','c',1.1,1.1,.75,58,'si','w',3,3,0,{lit:[0xffb868,.86,8.5,.3,0],set:'oak'},'It came off a cart. The cart has been told.');
  row('crystal','crystal chandelier','light','c',1,1,.95,520,'s','m',3,10,0,{lit:[0xffe0b0,1,9.5,.35,0],set:'citadel'},'Four hundred pieces of glass, all of them yours to dust.');
  row('stand','standing candelabrum','light','f',.5,.5,1.65,70,'ci','m',2,5,1,{lit:[0xffb868,.68,6.6,1.6,0],set:'vestry'},'Five candles at the height of a face.');
  row('brazier','brazier','light','f',.62,.62,.8,40,'i','m',3,0,1,{lit:[0xff7a34,.72,6,.95,0],fire:1,set:'trade'},'Warm, provided that you like being warm on one side.');
  row('stove','pot-bellied stove','light','b',.72,.72,2.4,130,'i','m',7,2,0,{lit:[0xff8038,.66,5.6,.7,.55],fire:2,set:'cottage'},'Ticks when it is hot. Ticks when it is not.');
  row('hearth','brick hearth','light','b',1.5,.62,2.4,150,'s','x',9,3,0,{lit:[0xff8a40,.92,7.5,.62,.62],fire:3,top:[1.24,1.4,.2],tall:1,set:'cottage'},'The thing the rest of the house is for.');
  row('greathearth','great stone hearth','light','b',2.3,.8,2.4,360,'s','s',12,6,0,{lit:[0xff8a40,1.15,9,.7,.8],fire:4,top:[1.5,2.1,.24],tall:1,set:'oak'},'You could stand in it. Somebody has carved a tally of who did.');
  row('marblehearth','marble chimneypiece','light','b',1.9,.6,2.4,820,'s','s',9,11,0,{lit:[0xff9450,.96,8,.6,.62],fire:3,top:[1.28,1.8,.22],tall:1,set:'citadel'},'Two stone women hold up the shelf. They have been told it is temporary.');
  // ---- flat on the floor
  row('rushes','rush matting','rug','r',2,1.4,.02,5,'sg','x',1,-1,0,{set:'straw'},'Changed every spring, in the better sort of house.');
  row('rag','rag rug','rug','r',1.3,.85,.03,6,'sd','c',2,1,0,{set:'cottage'},'Somebody’s shirts, somebody’s curtains, somebody’s brother’s coat.');
  row('hide','hide rug','rug','r',1.35,1.7,.03,26,'l','x',3,2,1,{set:'river'},'It still has an opinion about dogs.');
  row('runner','drover’s runner','rug','r',.8,2.4,.03,22,'d','c',2,3,0,{set:'oak'},'Long and narrow, like the road it was bought beside.');
  row('check','chequered mat','rug','r',1.6,1.6,.03,40,'d','c',2,3,0,{set:'scholar'},'If you know the rules you can play the furniture.');
  row('moonrug','moon rug','rug','r',1.8,1.8,.03,90,'d','c',4,6,1,{round:1,set:'scholar'},'All the phases. You stand on the full one without meaning to.');
  row('carpet','Citadel carpet','rug','r',2.7,1.85,.03,260,'d','c',6,9,0,{set:'citadel'},'Nine hundred knots to the hand. Nobody asks whose hand.');
  row('cityrug','carpet of the whole city','rug','r',2.4,2.4,.03,480,'db','c',5,9,2,{round:1,set:'scholar'},'Every street in Vaneth, to scale. There is a small mark where you are standing. There was always a mark there.');
  // ---- on the walls. y: how low and how high its foot may hang.
  row('curtains','curtains','wall','w',1.35,.16,1.55,20,'d','c',2,2,0,{y:[.6,1.3],drape:1,set:'cottage'},'Drawn, they keep the street out. Not drawn, they say you could if you liked.');
  row('drapes','floor-length drapes','wall','w',1.7,.2,2.4,90,'d','c',3,6,0,{y:[.02,.3],drape:1,set:'salon'},'There is room behind them for one person who does not breathe much.');
  row('mirror','small mirror','wall','w',.42,.05,.58,28,'sd','m',1,2,0,{y:[1.1,1.6],mirror:1,set:'cottage'},'It has you in it.');
  row('cheval','long mirror','wall','f',.76,.5,1.78,140,'sd','w',1,5,1,{mirror:1,set:'salon'},'All of you at once. It is a good deal to take in.');
  row('portrait','portrait','wall','w',.64,.06,.82,120,'b','m',0,6,0,{y:[.9,1.6],art:'face',set:'citadel'},'Painted to order. Say who, and whether they are to look sorry.');
  row('landscape','view of the city','wall','w',1.15,.06,.8,160,'b','m',0,7,0,{y:[.9,1.6],art:'place',set:'salon'},'Painted to order, on the spot, by someone who complained about the rain.');
  row('smallart','small dark painting','wall','w',.5,.05,.42,34,'bs','m',0,2,1,{y:[1,1.8],art:'still',set:'scholar'},'A jug, a lemon, a pheasant, and somebody’s patience.');
  row('tapestry','tapestry','wall','w',1.7,.06,1.75,240,'d','c',3,7,1,{y:[.3,1.1],set:'oak'},'A hunt. The stag looks pleased. The hunters look at you.');
  row('banner','ward banner','wall','w',.72,.06,1.55,18,'d','c',1,2,0,{y:[.5,1.4],set:'oak'},'Loyalty, by the yard.');
  row('sampler','stitched sampler','wall','w',.52,.04,.42,9,'d','c',1,1,1,{y:[1.1,1.8],set:'cottage'},'A motto, in thread, by a child who had started to have doubts.');
  row('wardmap','map of the wards','wall','w',1.05,.04,.82,44,'b','x',0,4,0,{y:[1,1.6],set:'scholar'},'Your own doors are marked on it. You did that. It is for guests.');
  row('horns','set of antlers','wall','w',.85,.42,.62,22,'l','x',0,1,1,{y:[1.4,2],set:'oak'},'You did not shoot it. Nobody has asked yet.');
  row('wallclock','wall clock','wall','w',.36,.2,.86,90,'i','w',2,4,0,{y:[1,1.6],clock:1,set:'scholar'},'Keeps the city’s own time, while somebody winds it.');
  row('longclock','long-case clock','wall','b',.52,.36,2.1,230,'ib','w',3,7,1,{clock:1,set:'oak'},'It has a heartbeat, which is company, and it counts, which is not.');
  row('mantelclock','brass mantel clock','wall','t',.34,.18,.38,64,'i','m',1,4,0,{clock:1,set:'salon'},'Eleven inches of brass being right.');
  // ---- green things. grows: wants water.
  row('fern','fern in a pot','green','t',.42,.42,.52,8,'ag','m',2,2,0,{grows:1,set:'cottage'},'Lives on neglect, up to a point. The point is about four days.');
  row('aloe','spiked aloe','green','f',.5,.5,.85,24,'a','m',1,3,1,{grows:1,set:'scholar'},'Good for burns. Causes the other thing.');
  row('ivy','hanging ivy','green','c',.55,.55,.95,16,'ag','m',2,3,0,{grows:1,set:'river'},'It is only passing through the house, slowly.');
  row('vase','vase of cut flowers','green','t',.24,.24,.5,12,'ad','c',2,4,0,{set:'salon'},'Dead already. They are being very good about it.');
  row('herbs','rack of drying herbs','green','w',.8,.22,.45,7,'ag','x',2,1,0,{y:[1.3,2],set:'cottage'},'Sage, rue, and the one that was labelled in a hurry.');
  row('thorn','thorn tree in a tub','green','f',.75,.75,1.95,58,'a','w',1,4,3,{grows:1,set:'vestry'},'It flowers in winter. It is always winter somewhere.');
  row('lily','moon lily','green','f',.52,.52,1.05,70,'a','m',2,6,3,{grows:1,lit:[0x9fc8ff,.34,4,.95,0],set:'unquiet'},'Opens in the Still Hours and gives back the light it has been keeping.');
  row('caps','log of lantern caps','green','f',.85,.42,.5,40,'an','x',1,2,4,{grows:1,lit:[0x7fd8ff,.32,3.6,.4,0],set:'river'},'They grow faster if you do not talk about money in front of them.');
  // ---- pastimes. tune: can be played, and how it sounds.
  row('drum','hand drum','play','f',.46,.46,.5,22,'sl','wc',1,1,0,{tune:'drum',set:'river'},'The neighbours have asked you, in writing, which end is the front.');
  row('fiddle','fiddle on a stand','play','f',.42,.42,1.15,60,'s','w',2,4,0,{tune:'string',set:'cottage'},'Four strings and every sad thing that ever happened.');
  row('harp','harp','play','f',.5,.9,1.65,290,'s','w',2,8,1,{tune:'harp',set:'salon'},'Heavier than it sounds.');
  row('spinet','spinet','play','b',1.5,.6,1,340,'s','w',3,8,0,{tune:'keys',top:[1,1.3,.3],set:'salon'},'Fifty keys. Seven of them will tell people what you paid for it.');
  row('glassbells','rack of glass bells','play','b',1.15,.42,1.15,180,'na','m',1,6,5,{tune:'glass',set:'unquiet'},'It answers, very quietly, in the next note up.');
  row('musicbox','music box','play','t',.24,.17,.17,110,'sn','w',2,4,2,{box:1,set:'salon'},'Plays back the last thing you played on anything. It was listening.');
  row('stones','board of Nine Stones','play','t',.42,.42,.08,15,'sb','w',2,2,0,{set:'scholar'},'Left halfway through a game. It is your turn. It has been for years.');
  row('spinwheel','spinning wheel','play','f',.95,.5,1.15,48,'d','w',2,3,1,{set:'cottage'},'Wool in, evenings out.');
  row('globe','globe','play','f',.62,.62,1.1,190,'b','w',1,6,0,{globe:1,set:'scholar'},'Mostly sea. Vaneth is not marked. Somebody has added it in pencil.');
  row('telescope','telescope','play','f',.66,1.1,1.5,280,'b','m',1,7,1,{scope:1,set:'scholar'},'Points at the smaller moon. The smaller moon, some nights, points back.');
  row('press','printing press','play','b',1.25,.95,1.85,420,'b','w',0,4,3,{print:1,set:'trade'},'Say a thing once and it is gossip. Say it two hundred times and it is news.');
  row('dollhouse','model of a house','play','t',.56,.5,.42,160,'ns','w',1,5,8,{doll:1,set:'unquiet'},'One room, with the front off. The furniture is very like yours. So is where it is standing.');
  // ---- kitchen and bath. bath: how much of the day it takes off.
  row('washstand','washstand','wash','b',.72,.42,.95,36,'sg','w',3,2,0,{set:'cottage'},'A jug, a basin, and the start of a better person.');
  row('sink','stone sink','wash','b',.95,.52,.9,40,'s','s',2,1,0,{set:'trade'},'It drains. Do not ask to where.');
  row('tinbath','tin bath','wash','f',.75,1.35,.55,48,'i','m',4,0,0,{bath:1,set:'cottage'},'Knees or shoulders. Choose.');
  row('copperbath','copper bath','wash','f',.88,1.7,.68,210,'i','m',7,5,0,{bath:2,set:'oak'},'Long enough to lie down in and take back things you said.');
  row('marblebath','marble bath on feet','wash','f',.98,1.85,.72,640,'s','s',9,9,1,{bath:3,set:'citadel'},'The feet are lions’. They seem to be edging toward the door.');
  row('pans','rack of pans','wash','c',.95,.42,.75,30,'i','m',2,2,0,{set:'cottage'},'Arranged by size, and by what they have been through.');
  row('range','kitchen range','wash','b',1.35,.7,2.4,240,'i','m',7,3,0,{lit:[0xff8038,.6,5.4,.62,.55],fire:2,top:[.92,1.2,.4],set:'trade'},'Four doors. One is for bread, one is for meat, and two are for burning yourself.');
  row('keg','keg on a stand','wash','f',.6,.62,1,45,'g','w',3,0,0,{keg:1,set:'river'},'Tapped. That was always going to happen.');
  // ---- things with a history
  row('skull','skull with a candle on it','odd','t',.2,.24,.32,14,'n','x',-1,1,6,{lit:[0xffb060,.32,4,.36,0],set:'unquiet'},'He was a clerk, the seller says, and is used to working late.');
  row('saint','saint in a niche','odd','w',.42,.22,.78,52,'cs','s',1,4,2,{y:[1,1.6],set:'vestry'},'Patron of people who meant to. Blesses the room about as well as you would expect.');
  row('votive','rack of votive lights','odd','b',.85,.42,1.05,44,'c','m',1,3,3,{lit:[0xff9a50,.6,5.4,.95,0],set:'vestry'},'Two dozen small flames, each of them about somebody.');
  row('prayer','kneeling desk','odd','f',.6,.75,.95,38,'s','wc',0,3,2,{kneel:1,set:'vestry'},'For asking.');
  row('eyes','portrait of somebody else','odd','w',.64,.06,.84,88,'n','m',-1,4,9,{y:[.9,1.6],odd:'eyes',set:'unquiet'},'The seller did not know who it was. The seller stood where it could not see him.');
  row('upglass','hourglass, running up','odd','t',.19,.19,.34,120,'n','m',0,3,8,{odd:'glass',set:'unquiet'},'You find you remember tomorrow, but only the dull parts.');
  row('weather','bottle of weather','odd','t',.24,.24,.42,95,'n','x',0,4,7,{odd:'weather',set:'unquiet'},'A small storm, corked. It always knows what it is doing outside.');
  row('blackcandles','candelabrum of black candles','odd','f',.5,.5,1.65,130,'n','x',-2,3,10,{lit:[0x8a6bff,.5,5.4,1.6,0],odd:'dark',set:'unquiet'},'Lit, the room gets a little darker and a good deal clearer.');
  row('stone','standing stone','odd','f',.8,.5,1.75,77,'n','s',-1,2,9,{odd:'stone',set:'unquiet'},'It was in a field. It let itself be moved. It is thinking about why.');
  row('hand','hand on a cushion','odd','t',.26,.26,.3,35,'n','c',-1,1,8,{odd:'hand',set:'unquiet'},'Points. If you turn it, it waits until you have gone and points again.');
  row('shell','shell that whispers','odd','t',.26,.22,.2,48,'n','x',0,3,6,{odd:'shell',set:'unquiet'},'Not the sea. The street, about four days ago.');
  row('cage','empty cage, door open','odd','c',.46,.46,1.15,39,'n','m',-1,2,6,{odd:'cage',set:'unquiet'},'Sings, some nights.');
  row('wrongclock','clock that disagrees','odd','w',.52,.18,.56,105,'n','w',-1,2,8,{y:[1.1,1.7],clock:2,odd:'clock',set:'unquiet'},'Runs backward, and is right more often than it should be.');
  row('nodoor','door to nowhere','odd','b',1.05,.18,2.15,150,'n','w',-2,2,12,{odd:'door',set:'unquiet'},'It leans on the wall. There is wall behind it. There is a light under it.');
  // ---- things you did. earned: what it takes. One of each, and nobody can sell you one.
  const n=k=>S.counts[k]||0;
  row('t_fish','fish on a board','trophy','w',.95,.16,.42,0,'','x',1,2,1,{y:[1.1,1.9],earned:()=>!!S.best.fish,how:'Land a fish'},'It was bigger. They always were.');
  row('t_bill','your first bill, framed','trophy','w',.44,.04,.58,0,'','x',0,3,1,{y:[1,1.7],earned:()=>S.debt.paid>0||S.debt.amt<L.BILL||!!S.flags.cleared,how:'Pay the Assay something'},'Nine hundred cinders, for services rendered. They spelled your name right. That was the worst of it.');
  row('t_bell','the Toller’s bell','trophy','t',.22,.22,.34,0,'','x',-1,3,7,{odd:'bell',earned:()=>S.tolls>=1||n('foe_underbell')>=1,how:'Be taken by the Toller, and get up'},'It was in your hand when you woke. It has no clapper. It rings.');
  row('t_foe','something’s head','trophy','w',.5,.5,.55,0,'','x',0,2,4,{y:[1.3,1.9],earned:()=>n('foes')>=10,how:'Put down ten things'},'From underneath. Stuffed by someone who had not seen one alive, and guessed.');
  row('t_cup','beetle cup','trophy','t',.26,.2,.36,0,'','x',0,4,0,{earned:()=>n('wins')>=1,how:'Win a race with your own beetle'},'Engraved with the winner’s name. The winner cannot read, and was not invited.');
  row('t_locks','board of locks','trophy','w',.7,.08,.5,0,'','x',0,3,2,{y:[1,1.8],earned:()=>n('houses')>=10,how:'Go through ten houses'},'One from every tenth door. Guests take it for ironmongery.');
  row('t_rubbing','grave rubbing','trophy','w',.56,.04,.86,0,'','x',0,3,3,{y:[.8,1.5],earned:()=>n('graves')>=5,how:'Open five graves'},'Charcoal on paper. You left the stone. You left that much.');
  row('t_warrant','a warrant, served','trophy','w',.4,.04,.52,0,'','x',0,2,0,{y:[1,1.7],earned:()=>n('caught')>=1,how:'Bring in a warrant'},'With the thumbprint. They were very good about the thumbprint.');
  row('t_course','cut stone from under the city','trophy','f',.55,.45,.6,0,'','x',0,2,5,{top:[.6,.4,.34],earned:()=>(S.deep||0)>=3,how:'Reach the third course'},'Warm on one face. Not always the same face.');
  row('t_ribbon','the Open Doors rosette','trophy','w',.34,.06,.5,0,'','x',1,5,0,{y:[1,1.8],earned:()=>(S.decor?.won||0)>=1,how:'Win the Open Doors'},'For the best house in Vaneth, as judged by three people who live in worse ones.');
  // ---- windows and ways through. hole: cuts the wall.
  row('window','casement window','work','w',1,.08,1.15,60,'s','w',3,2,0,{y:[.7,1.4],hole:1},'The street, for looking at. It looks back.');
  row('tallwindow','tall window','work','w',.86,.08,1.95,120,'s','w',3,5,0,{y:[.2,.8],hole:1},'More of the street than some people can stand.');
  row('oculus','round window','work','w',.86,.08,.86,90,'s','s',2,5,1,{y:[.9,1.9],hole:1,round:1},'Every house wants an eye.');
  row('stained','stained window','work','w',.95,.08,1.5,260,'s','s',2,8,2,{y:[.5,1.2],hole:1,stain:1},'Saint Orrel, being talked out of it. On a bright night he gets as far as the rug.');
  row('x_parlour','double door to the parlour','work','w',1.4,.14,2.12,0,'','w',0,1,0,{y:[0,0],way:'parlour',fixed:1},'');
  row('x_attic','ladder to the attic','work','b',.66,.7,2.6,0,'','w',0,0,0,{way:'attic',fixed:1},'');
  row('x_cellar','trapdoor to the cellar','work','r',1,1,.05,0,'','w',0,0,1,{way:'cellar',fixed:1},'');
  row('x_garden','garden door','work','w',1.1,.14,2.12,0,'','w',1,2,0,{y:[0,0],way:'garden',fixed:1},'');
  // ---- fixtures: what the deed book sells for a home, standing where you put it
  row('chest','the chest','fix','f',.96,.58,.72,0,'','w',0,0,0,{top:[.72,.8,.4],fixed:1,up:'chest0'},'What you own that is not on you.');
  row('pot','clay pot','fix','f',.5,.5,.5,0,'','x',1,0,0,{fixed:1,up:'pots'},'Emberleaf, in three days.');
  row('rpress','rosin press','fix','f',.55,.45,1.35,0,'','x',0,0,1,{fixed:1,up:'press'},'Three leaves to a puck.');
  row('still','cider still','fix','f',.7,.7,1.1,0,'','x',0,0,1,{fixed:1,up:'still'},'Two flasks every morning.');
  row('shrine','corner shrine','fix','b',.55,.36,1.35,0,'','x',1,2,2,{fixed:1,up:'shrine',lit:[0xb89aff,.34,4,1.1,.2]},'Taint wears off faster near it.');
  row('kettle','the kettle','fix','f',.85,.85,1.4,0,'','x',2,0,3,{fixed:1,up:'kettle',lit:[0xff8038,.42,4.4,.5,0],fire:1},'Two things go in.');
  row('cabinet','cabinet of relics','fix','b',1,.4,1.8,0,'','x',0,4,3,{fixed:1,up:'cabinet'},'People pay to look in it.');
  row('hutch','beetle hutch','fix','f',.85,.48,.7,0,'','x',0,0,1,{fixed:1,up:'hutch'},'They can hear you.');
  row('slab','marble slab','fix','f',1.05,.6,.62,0,'','x',-1,0,5,{fixed:1,up:'slab'},'Things keep on it.');
  const IDS=Object.keys(P), SOLD=IDS.filter(k=>P[k].sold.length);
  // ---- papers, floors, ceilings. dye: comes in every colour.
  const WALLS={stone:['bare stone',0,-1,-2],lime:['limewash',18,1,1,1],boards:['tarred boards',24,2,0],oakpanel:['oak panelling',160,4,7],stripe:['striped paper',46,2,3,1],damask:['damask paper',120,3,7,1],vines:['paper of vines',70,3,4,1],moons:['paper of moons',85,2,5,1],leaves:['pressed-leaf paper',64,3,4,1],gazettes:['old gazettes, pasted',6,1,-2],brick:['scrubbed brick',30,1,1],tiles:['painted tiles',140,1,6,1],hide:['gilded leather',380,4,9,1],velvet:['velvet hangings',300,5,6,1],mural:['a painted sky',210,2,7],eyespaper:['paper with a pattern of eyes',75,-2,3,1]};
  const FLOORS={boards:['worn boards',0,1,0],wide:['wide oak boards',60,2,3],herring:['herringbone',140,2,6],flags:['flagstones',40,-1,1],earth:['beaten earth',2,-2,-4],redtile:['red tile',55,0,3],chequer:['marble chequer',320,-1,9],painted:['painted boards',38,1,3,1],mosaic:['a mosaic of the moons',460,0,10],inlay:['inlaid parquet',260,2,8]};
  const CEILS={beams:['beams and plaster',0,1,1],planks:['close boards',20,1,0],plaster:['smooth plaster',45,1,3],coffer:['coffered oak',190,2,7],stars:['painted stars',90,1,5],tin:['pressed tin',75,0,4],tent:['hung cloth',110,4,4,1],soot:['soot',0,-1,-3]};
  const FIN={w:WALLS,f:FLOORS,c:CEILS}, FIN_NAME={w:'walls',f:'floor',c:'ceiling'}, FIN_SOLD={w:'draper',f:'stall',c:'stall'};
  const finOf=(k,v)=>{ const [id,dye]=String(v||'').split(':'); const row=FIN[k][id]||Object.values(FIN[k])[0]; return {id:FIN[k][id]?id:Object.keys(FIN[k])[0],dye:+dye||0,name:row[0],price:row[1],c:row[2],t:row[3],dyed:!!row[4]}; };
  const finName=(k,v)=>{ const q=finOf(k,v); return q.name+(q.dyed?' in '+DYES[q.dye]:''); };
  // ---- finishes of pieces: one number holds both
  const FAM={w:WOODS,m:METALS,s:STONES,c:DYES};
  const ways=id=>{ const f=P[id].finish; return {a:f==='x'?1:FAM[f[0]].length,b:f.length>1?FAM[f[1]].length:1}; };
  const look=(id,v)=>{ const f=P[id].finish, a=v%16, b=v>>4; return {wood:f[0]==='w'?a:null,metal:f[0]==='m'?a:null,stone:f[0]==='s'?a:null,dye:f[0]==='c'?a:f[1]==='c'?b:null}; };
  const nextLook=(id,v,dye)=>{ const q=ways(id); let a=v%16, b=v>>4; if(dye&&q.b>1)b=(b+1)%q.b; else a=(a+1)%q.a; return a+b*16; };
  const nameOf=(id,v=0)=>{ const p=P[id], q=look(id,v), a=q.wood!==null&&id!=='oakbed'&&id!=='chest'?WOODS[q.wood]:q.metal!==null&&!/brass|iron|tin|copper/.test(p.name)?METALS[q.metal]:q.stone!==null&&!/marble|stone/.test(p.name)?STONES[q.stone]:''; const head=/^the |^your |’s /.test(p.name)&&a?p.name:(a?a+' ':'')+p.name; return q.dye===null?head:p.finish==='c'?(/^the /.test(head)?head+' in '+DYES[q.dye]:DYES[q.dye]+' '+head):head+' in '+DYES[q.dye]; };
  const a_=s=>/^(the|your|a|an|somebody|something) /.test(s)||/(curtains|drapes|matting)( |$)/.test(s)?s:(/^[aeiou]/i.test(s)?'an ':'a ')+s;

  // ---- the room, and what fits in it -------------------------------------------------
  // body: how near a thing you can stand. The colliders in the game are cut to match.
  const BODY=.36, RAD=Math.PI/180;
  const WALLS4=[{n:0,ax:'z',s:-1},{n:180,ax:'z',s:1},{n:90,ax:'x',s:-1},{n:270,ax:'x',s:1}];      // the way each wall looks
  const EXT={
    parlour:{name:'the parlour',w:8,d:6.8,h:3.1,price:420,rate:1.1,text:'Next door will sell you their front room. They will be glad of the quiet.',wall:'lime:5',floor:'boards',ceil:'beams'},
    attic:  {name:'the attic',w:7.4,d:5,h:2.9,price:240,rate:.7,text:'It is up there already. Nobody has been.',wall:'boards',floor:'boards',ceil:'planks',slope:true},
    cellar: {name:'the cellar',w:6.6,d:5.6,h:2.6,price:210,rate:.6,text:'Somebody dug it once. Somebody filled it in.',wall:'stone',floor:'flags',ceil:'soot',dark:true},
    garden: {name:'the garden',w:11,d:9.5,h:3,price:320,rate:.9,text:'A courtyard behind the house, with four walls and no lid.',wall:'brick',floor:'flags',ceil:'beams',sky:true}
  };
  function space(key){ const [k,ext]=key.split('/'); if(ext){ const e=EXT[ext]; return {key,ext,w:e.w,d:e.d,h:e.h,sky:!!e.sky,slope:!!e.slope}; } const d=W.door(k); return {key,w:d.w,d:d.d,h:d.grand?3.5:d.w>7.4?3.1:2.8,grand:!!d.grand}; }
  const box=(p,sp)=>{ const q=P[p[0]], y=(p[5]||0)/100, a=p[3]*RAD; return {x:p[1]/100,z:p[2]/100,hw:q.w/2,hd:q.d/2,co:Math.cos(a),si:Math.sin(a),y0:q.stands==='c'?(sp?sp.h:2.8)-q.h:y,y1:q.stands==='c'?(sp?sp.h:2.8):q.tall&&sp?sp.h:y+q.h,q}; };
  const local=(b,x,z)=>{ const dx=x-b.x, dz=z-b.z; return [dx*b.co-dz*b.si,dx*b.si+dz*b.co]; };
  const inside=(b,x,z,m=0)=>{ const [u,v]=local(b,x,z); return Math.abs(u)<b.hw+m&&Math.abs(v)<b.hd+m; };
  const corners=b=>[[1,1],[1,-1],[-1,-1],[-1,1]].map(([u,v])=>[b.x+u*b.hw*b.co+v*b.hd*b.si,b.z-u*b.hw*b.si+v*b.hd*b.co]);
  // Two turned boxes, seen from above: apart if any of the four edge directions parts them.
  function meet(a,b,slack=.015){ if(a.y1<=b.y0+.01||b.y1<=a.y0+.01)return false; const dx=b.x-a.x, dz=b.z-a.z; for(const [q,o] of [[a,b],[b,a]])for(const [ux,uz,h] of [[q.co,-q.si,q.hw],[q.si,q.co,q.hd]]){ const reach=h+o.hw*Math.abs(o.co*ux-o.si*uz)+o.hd*Math.abs(o.si*ux+o.co*uz); if(Math.abs(dx*ux+dz*uz)>reach-slack)return false; } return true; }
  const flat=q=>q.stands==='r', solid=q=>(q.stands==='f'||q.stands==='b')&&!q.flat;
  const door=(x,z,w,d)=>({x,z,hw:w/2,hd:d/2,co:1,si:0,y0:0,y1:2});
  // What must stay clear: the way in, and a pace in front of every other way.
  function lanes(sp,list,skip=-1){ const out=[door(0,sp.d/2-.85,1.25,1.7)]; list.forEach((p,i)=>{ if(i===skip)return; const q=P[p[0]]; if(!q||!q.way||flat(q))return; const b=box(p,sp); out.push({x:b.x+b.si*(b.hd+.45),z:b.z+b.co*(b.hd+.45),hw:.45,hd:.45,co:b.co,si:b.si,y0:0,y1:2,way:1}); }); return out; }
  // The floor as a grid, and how much of it can be walked to from the door.
  const STEP=.2;
  function walk(sp,list){ const nx=Math.ceil(sp.w/STEP), nz=Math.ceil(sp.d/STEP), g=new Uint8Array(nx*nz), bs=list.map(p=>box(p,sp)).filter(b=>solid(b.q)&&b.y0<1.5&&b.q.h>.12).concat(sp.blocks||[]); let open=0;
    for(let j=0;j<nz;j++)for(let i=0;i<nx;i++){ const x=-sp.w/2+(i+.5)*STEP, z=-sp.d/2+(j+.5)*STEP; if(Math.abs(x)>sp.w/2-BODY||Math.abs(z)>sp.d/2-BODY)continue; if(bs.some(b=>inside(b,x,z,BODY-.02)))continue; g[j*nx+i]=1; open++; }
    const at=(x,z)=>Math.min(nz-1,Math.max(0,Math.floor((z+sp.d/2)/STEP)))*nx+Math.min(nx-1,Math.max(0,Math.floor((x+sp.w/2)/STEP))); const from=at(0,sp.d/2-1.25), q=[]; let reached=0; if(g[from]){ g[from]=2; q.push(from); } while(q.length){ const c=q.pop(); reached++; const i=c%nx; for(const n_ of [i?c-1:-1,i<nx-1?c+1:-1,c-nx,c+nx])if(n_>=0&&n_<nx*nz&&g[n_]===1){ g[n_]=2; q.push(n_); } }
    // can somebody who came in by the door stand within r of (x, z)
    const near=(x,z,r)=>{ for(let u=-r;u<=r;u+=STEP)for(let v=-r;v<=r;v+=STEP)if(u*u+v*v<=r*r&&Math.abs(x+u)<sp.w/2&&Math.abs(z+v)<sp.d/2&&g[at(x+u,z+v)]===2)return true; return false; };
    return {open,reached,cells:nx*nz,near,at:(x,z)=>g[at(x,z)],g,nx,nz}; }
  // What a thing standing on another thing stands on.
  function under(sp,list,p,skip=-1){ const x=p[1]/100, z=p[2]/100, y=(p[5]||0)/100; for(let i=0;i<list.length;i++){ if(i===skip)continue; const q=P[list[i][0]]; if(!q||!q.top)continue; const b=box(list[i],sp); if(Math.abs(b.y0+q.top[0]-y)>.03)continue; if(inside({...b,hw:q.top[1]/2,hd:q.top[2]/2},x,z,.02))return i; } return -1; }
  const NO={wall:'It wants a wall.',out:'It does not fit in the room.',door:'That is where the door opens.',way:'You would be blocking the other door.',there:'Something is there already.',trap:'You would be walling yourself in.',top:'It wants something to stand on.',high:'The ceiling is lower than that.',shut:'You could not get to the bed, or the chest, or a door.'};
  // Under a sloping roof there is less room at the sides.
  const roof=(sp,x)=>sp.slope?Math.min(sp.h,1.45+(sp.w/2-Math.abs(x))*(sp.h-1.45)/(sp.w*.27)):sp.h;
  // Can this stand here? Everything else in the room is taken as it is. you: where the player is, if they are in the room.
  function fits(sp,list,p,skip=-1,you=null){
    const q=P[p[0]], b=box(p,sp), hw=sp.w/2+.005, hd=sp.d/2+.005; if(!q)return 'out';
    if(corners(b).some(([x,z])=>Math.abs(x)>hw||Math.abs(z)>hd))return 'out';
    if(q.stands!=='c'&&!q.tall&&b.y0+q.h>sp.h+.01)return 'high'; if(q.stands==='c'&&sp.sky)return 'high';
    if(q.stands==='w'){ const w=WALLS4.find(o=>o.n===((p[3]%360)+360)%360); if(!w)return 'wall'; const c=w.ax==='z'?b.z:b.x; if(Math.abs(c-w.s*((w.ax==='z'?sp.d:sp.w)/2-q.d/2))>.02)return 'wall'; if(w.n===180&&Math.abs(b.x)<.75+b.hw&&b.y0<2.3)return 'door'; }
    if(sp.slope&&q.stands!=='c'&&b.y1>roof(sp,Math.max(...corners(b).map(c=>Math.abs(c[0])))-(q.stands==='w'?.12:.05))+.02)return 'high';
    if(sp.blocks&&!flat(q)&&q.stands!=='t')for(const c of sp.blocks)if(meet(b,c,.06))return 'there';
    if(q.stands==='t'&&under(sp,list,p,skip)<0)return 'top';
    if(solid(q)){ for(const l of lanes(sp,list,skip))if(meet(b,l))return l.way?'way':'door'; }
    if(q.way&&!flat(q)){ const l={x:b.x+b.si*(b.hd+.45),z:b.z+b.co*(b.hd+.45),hw:.45,hd:.45,co:b.co,si:b.si,y0:0,y1:2}; for(let i=0;i<list.length;i++)if(i!==skip&&P[list[i][0]]&&solid(P[list[i][0]])&&meet(l,box(list[i],sp)))return 'way'; }
    for(let i=0;i<list.length;i++){ if(i===skip)continue; const o=P[list[i][0]]; if(!o)continue; const c=box(list[i],sp);
      if(flat(q)||flat(o)){ if(flat(q)&&flat(o)&&(q.way||o.way)&&meet({...b,y1:1},{...c,y1:1}))return 'there'; if((q.way&&flat(q)&&solid(o)||o.way&&flat(o)&&solid(q))&&meet({...b,y1:1},{...c,y1:1}))return 'way'; continue; }
      if(q.drape&&o.hole||q.hole&&o.drape)continue;                                             // curtains go over windows
      if(q.stands==='t'&&o.top&&under(sp,[list[i]],p)===0||o.stands==='t'&&q.top&&under(sp,[p],list[i])===0)continue;   // the one is standing on the other
      if(q.tuck&&o.board||o.tuck&&q.board){ const [s,t]=q.board?[c,b]:[b,c]; if(!meet(s,{...t,hw:Math.max(.08,t.hw-.34),hd:Math.max(.08,t.hd-.34)}))continue; }
      if(meet(b,c))return 'there'; }
    if(solid(q)&&q.h>.12){ const all=list.filter((_,i)=>i!==skip); all.push(p); const w=walk(sp,all); if(!w.reached)return 'door'; if(you&&!w.near(you[0],you[1],.3))return 'trap'; const lost=w.open-w.reached; if(lost>Math.max(14,w.open*.22))return 'trap'; for(const o of all){ const r=P[o[0]]; if(r.bed||r.way||r.up==='chest0'){ const c=box(o,sp); if(!w.near(c.x,c.z,Math.max(c.hw,c.hd)+.75))return 'shut'; } } }
    return null; }
  // Puts a thing where it would go if you let go of it near (x, z): against the wall, at a sane height, on the table.
  function snap(sp,list,id,v,x,z,turn,y=null,skip=-1,hint=null){ const q=P[id]; let r=((turn%360)+360)%360; const c=n_=>Math.round(n_*100);
    if(q.stands==='w'||q.stands==='b'&&(hint||true)){ let best=null; for(const w of WALLS4){ const gap=w.ax==='z'?sp.d/2-w.s*z:sp.w/2-w.s*x; if(!best||gap<best.gap)best={w,gap}; } if(hint)best={w:WALLS4.find(w=>w.n===hint.n),gap:0}; const w=best.w;
      if(q.stands==='w'||best.gap<q.d/2+.55){ r=w.n; const off=w.s*((w.ax==='z'?sp.d:sp.w)/2-q.d/2), lim=(w.ax==='z'?sp.w:sp.d)/2-q.w/2; if(w.ax==='z'){ z=off; x=L.clamp(x,-lim,lim); } else { x=off; z=L.clamp(z,-lim,lim); }
        if(q.stands==='w'){ const lo=q.y[0], hi=Math.min(q.y[1],sp.h-q.h-.03); y=L.clamp(y===null?(lo+hi)/2:y-q.h/2,Math.min(lo,hi),Math.max(lo,hi)); y=Math.round(y*20)/20; return [id,c(x),c(z),r,v,c(y),0]; } return [id,c(x),c(z),r,v,0,0]; } }
    if(q.stands==='t'){ let on_=null; list.forEach((p,i)=>{ if(i===skip)return; const o=P[p[0]]; if(!o||!o.top)return; const b=box(p,sp), t={...b,hw:Math.max(.01,o.top[1]/2-q.w*.35),hd:Math.max(.01,o.top[2]/2-q.d*.35)}; const [u,w]=local(b,x,z); if(Math.abs(u)>o.top[1]/2+.12||Math.abs(w)>o.top[2]/2+.12)return; const h=b.y0+o.top[0]; if(y!==null&&Math.abs(h-y)>.35)return; if(!on_||h>on_.h){ const uu=L.clamp(u,-t.hw,t.hw), ww=L.clamp(w,-t.hd,t.hd); on_={h,x:b.x+uu*b.co+ww*b.si,z:b.z-uu*b.si+ww*b.co}; } }); if(on_)return [id,c(on_.x),c(on_.z),r,v,c(on_.h),0]; return [id,c(x),c(z),r,v,c(y||0),0]; }
    // free on the floor, kept inside the walls and pulled flush to one that is close
    const b={hw:q.w/2,hd:q.d/2,co:Math.cos(r*RAD),si:Math.sin(r*RAD)}, ex=b.hw*Math.abs(b.co)+b.hd*Math.abs(b.si), ez=b.hw*Math.abs(b.si)+b.hd*Math.abs(b.co), lx=Math.max(0,sp.w/2-ex), lz=Math.max(0,sp.d/2-ez);
    x=L.clamp(x,-lx,lx); z=L.clamp(z,-lz,lz); if(r%90===0&&q.stands!=='c'){ if(lx-Math.abs(x)<.14)x=Math.sign(x)*lx; if(lz-Math.abs(z)<.14)z=Math.sign(z)*lz; } return [id,c(x),c(z),r,v,0,0]; }

  // ---- what it all amounts to ------------------------------------------------------
  const SETS={straw:['Straw and Sorry','You know where everything is, because there is not much of it.',{comfort:4}],cottage:['The Good Kitchen','People stay longer than they meant to.',{comfort:10,taste:2}],oak:['Ninety Years of Oak','It was here before you and is being patient.',{comfort:6,taste:7}],river:['Below Decks','The floor seems to move. Sailors sleep well here.',{comfort:7,strange:4}],scholar:['The Reading Room','Quiet, with opinions.',{taste:10,comfort:2}],salon:['The Salon','Somebody is about to say something clever. Not you.',{taste:12}],citadel:['High Step Manner','You could be asked to resign from this room.',{taste:16,comfort:2}],vestry:['The Vestry','The dust kneels.',{taste:6,strange:6,taint:1}],trade:['The Working Room','Everything in it is for something.',{comfort:3,taste:3,craft:1}],unquiet:['The Unquiet Room','It is full when you are not in it.',{strange:18,taste:4}]}, SET_NEED=5;
  const CLASH=[[0,3],[0,7],[1,0],[3,4],[4,7],[2,4],[1,7],[8,0],[3,1]], clash=(a,b)=>a!==b&&CLASH.some(c=>c[0]===a&&c[1]===b||c[0]===b&&c[1]===a);
  const facing=(b,x,z)=>{ const dx=x-b.x, dz=z-b.z, l=Math.hypot(dx,dz)||1; return (b.si*dx+b.co*dz)/l; };
  // Counts everything, and keeps a list of why: the same list the decorator reads from.
  function score(sp,R,o={}){ const list=(R.p||[]).filter(p=>P[p[0]]), bs=list.map(p=>box(p,sp)), F=[], add=(k,c,t,s,...of)=>{ F.push({k,c,t,s,of}); }; const seen={}; let c=0,t=0,s=0;
    const area=sp.w*sp.d, by=f=>list.map((p,i)=>i).filter(i=>f(P[list[i][0]],list[i])), lit=by((q,p)=>q.lit&&!(p[6]&1)), fires=by((q,p)=>q.fire&&!(p[6]&1)), seats=by(q=>q.seat), boards=by(q=>q.board), beds=by(q=>q.bed), rugs=by(q=>q.stands==='r'&&!q.way), holes=by(q=>q.hole), art=by(q=>q.art||q.odd==='eyes'||q.id==='tapestry'), plants=by(q=>q.cat==='green'), tro=by(q=>q.cat==='trophy');
    // every piece for itself, and less for its twin
    list.forEach((p,i)=>{ const q=P[p[0]], n_=seen[p[0]]=(seen[p[0]]||0)+1, k=n_===1?1:n_===2?.6:.25; c+=q.c*k*.8; t+=q.t*(q.t<0?1:k)*.8; s+=q.s*k; });
    // the shell
    for(const k of ['w','f','c']){ if(sp.sky&&k==='c')continue; const f=finOf(k,R[k]); c+=f.c*1.4; t+=f.t*1.4; } if(finOf('w',R.w).id==='eyespaper')s+=8; if(finOf('w',R.w).id==='stone'&&!sp.sky&&sp.ext!=='cellar')add('barewall',-3,-3,0);
    // sleep
    if(beds.length){ const best=beds.reduce((m,i)=>P[list[i][0]].bed>P[list[m][0]].bed?i:m,beds[0]), tier=P[list[best][0]].bed, b=bs[best]; add('bed',tier*3,0,0,best); if(o.feather)add('feather',5,0,0,best); if(Math.abs(b.x)<1.1&&b.z>sp.d/2-3)add('beddoor',-5,-3,0,best); if(beds.length>2&&!sp.ext)add('dormitory',-3,-5,1,best); for(const i of fires)if(Math.hypot(bs[i].x-b.x,bs[i].z-b.z)<b.hd+.55&&P[list[i][0]].fire<4)add('bedfire',-4,-1,0,best,i); for(const i of by(q=>q.mirror))if(!meet({...bs[i],y0:0,y1:1},{...b,y0:0,y1:1})&&facing(bs[i],b.x,b.z)>.86&&Math.hypot(bs[i].x-b.x,bs[i].z-b.z)<3){ add('bedmirror',-2,0,5,best,i); break; } } else if(!sp.ext)add('nobed',-10,-4,0);
    // warmth and light
    if(fires.length){ const heat=Math.min(6,fires.reduce((v,i)=>v+P[list[i][0]].fire,0)); add('fire',5+heat*2,1,0,fires[0]); if(fires.length>3)add('manyfires',-4,-4,2,fires[1]); } else if(!sp.sky)add('cold',-8,0,0);
    const glow=lit.reduce((v,i)=>v+P[list[i][0]].lit[1]*P[list[i][0]].lit[2],0)/Math.max(18,area); if(glow<.07&&!sp.sky)add('dark',-7,-3,3); else if(glow>.16)add('bright',5,3,0,lit[0]); else add('lamp',2,1,0,lit[0]??-1);
    // a seat by the fire, looking at it
    let cosy=0; for(const i of seats){ const near=fires.find(f=>Math.hypot(bs[f].x-bs[i].x,bs[f].z-bs[i].z)<2.7&&facing(bs[i],bs[f].x,bs[f].z)>.45); if(near!==undefined){ if(cosy<4){ add('seatfire',4+P[list[i][0]].c*.25,1,0,i,near); cosy++; } } else { const b=bs[i], x=b.x+b.si*.8, z=b.z+b.co*.8; if((Math.abs(x)>sp.w/2-.12||Math.abs(z)>sp.d/2-.12)&&P[list[i][0]].stands==='f'&&!boards.some(k=>Math.hypot(bs[k].x-b.x,bs[k].z-b.z)<1.5))add('facewall',-1,-3,1,i); } }
    // tables with somebody to sit at them
    for(const i of boards){ const b=bs[i], who=seats.filter(k=>{ const e=bs[k], [u,v]=local(b,e.x,e.z); return Math.abs(u)<b.hw+.62&&Math.abs(v)<b.hd+.62&&facing(e,b.x,b.z)>.6; }); if(who.length){ add('table',2+Math.min(4,who.length)*1.8,1+Math.min(4,who.length)*.6,0,i,...who); if(new Set(who.map(k=>list[k][0]+list[k][4])).size===1&&who.length>1)add('matched',0,4,0,i,...who); } else if(!P[list[i][0]].craft)add('alonetable',-1,-2,0,i); }
    // what is underfoot, and whether anything sits squarely on it
    rugs.slice(0,4).forEach(i=>{ add('rug',2.5,1,0,i); const on_=by(q=>q.board||q.bed||q.id==='low').find(k=>Math.hypot(bs[k].x-bs[i].x,bs[k].z-bs[i].z)<.3); if(on_!==undefined&&bs[i].hw*bs[i].hd>.6)add('squared',1,4,0,i,on_); }); if(rugs.length>4)add('manyrugs',0,-4,1,rugs[4]);
    // windows, and whether the neighbours can see in
    holes.slice(0,4).forEach(i=>{ const cover=by(q=>q.drape).find(k=>list[k][3]===list[i][3]&&Math.hypot(bs[k].x-bs[i].x,bs[k].z-bs[i].z)<.5); if(cover!==undefined)add('dressed',3.5,3,0,i,cover); else add('window',1.5,.5,0,i); }); for(const k of by(q=>q.drape))if(!holes.some(i=>list[k][3]===list[i][3]&&Math.hypot(bs[k].x-bs[i].x,bs[k].z-bs[i].z)<.5)){ add('blindcurtain',-1,-4,3,k); break; } if(!holes.length&&!sp.ext)add('nowindow',-4,-2,1);
    // pictures, and the height of them
    for(const i of art){ const m=(bs[i].y0+bs[i].y1)/2; if(m>1.95)add('hunghigh',0,-2,0,i); else if(m<1.15)add('hunglow',0,-2,0,i); else add('hung',0,1.5,0,i); }
    if(plants.length){ const dry=plants.filter(i=>P[list[i][0]].grows&&(list[i][6]>>8&255)>=4); if(dry.length)add('dryplant',-1,-2,1,dry[0]); if(plants.length>1)add('plants',Math.min(5,plants.length*1.2),Math.min(4,plants.length),0,plants[0],plants[1]); if(plants.length>7&&!sp.sky)add('jungle',-2,-3,4,plants[0]); }
    if(by(q=>q.bath||q.id==='washstand').length)add('wash',4,1,0,by(q=>q.bath||q.id==='washstand')[0]); if(tro.length>4)add('boasting',0,-4,1,tro[0]);
    if(by(q=>q.cat==='store'||q.up==='chest0').length>=3)add('stored',3,1,0,by(q=>q.cat==='store')[0]);
    // two of a kind, either side of something
    let sym=0; for(const m of by(q=>q.fire||q.bed||q.art||q.hole||q.id==='sofa'||q.id==='throne'||q.id==='console')){ const b=bs[m]; for(let i=0;i<list.length&&sym<3;i++)for(let k=i+1;k<list.length;k++){ if(list[i][0]!==list[k][0]||i===m||k===m||P[list[i][0]].hole)continue; const [u,v]=local(b,bs[i].x,bs[i].z), [u2,v2]=local(b,bs[k].x,bs[k].z); if(Math.abs(u+u2)<.16&&Math.abs(v-v2)<.16&&Math.abs(u)>.25&&Math.abs(u)<b.hw+1.4&&Math.abs(v)<2){ add('pair',0,5,0,i,k,m); sym++; break; } } if(sym>=3)break; }
    // colours that are not speaking, and timber from everywhere
    const dyes={}, woods={}; let cloths=0, timbers=0; list.forEach((p,i)=>{ const q=look(p[0],p[4]||0), big=P[p[0]].w*Math.max(P[p[0]].d,P[p[0]].h); if(q.dye!==null&&big>.2){ cloths++; (dyes[q.dye]||(dyes[q.dye]=[])).push(i); } if(q.wood!==null&&!P[p[0]].fixed&&P[p[0]].cat!=='work'){ timbers++; (woods[q.wood]||(woods[q.wood]=[])).push(i); } }); const wf=finOf('w',R.w); const dk=Object.keys(dyes).map(Number); let bad=0;
    for(let i=0;i<dk.length;i++)for(let k=i+1;k<dk.length;k++)if(clash(dk[i],dk[k])&&bad<4){ bad++; add('clash',0,-4,0,dyes[dk[i]][0],dyes[dk[k]][0]); } if(wf.dyed)for(const k of dk)if(clash(wf.dye,k)&&dyes[k].length&&bad<4){ bad++; add('wallclash',0,-4,0,dyes[k][0]); }
    if(cloths>=4&&dk.length<=2&&!bad)add('restraint',2,8,0,dyes[dk[0]][0]); else if(dk.length>=6)add('motley',0,-6,3,dyes[dk[0]][0]);
    const wk=Object.keys(woods).sort((a,b)=>woods[b].length-woods[a].length); if(timbers>=4&&woods[wk[0]].length/timbers>=.75)add('onewood',1,6,0,woods[wk[0]][0]); else if(wk.length>=5)add('timberyard',0,-6,0,woods[wk[wk.length-1]][0]);
    // a crate beside a chandelier
    const poor=by(q=>q.set==='straw'&&q.stands!=='r'), rich=by(q=>q.price>=200); if(poor.length&&rich.length>=2)add('mismatch',0,-4,2,poor[0],rich[0]); if(rich.length>=6)add('money',0,4,0,rich[0]);
    const kinds={}; list.forEach(p=>{ const k=P[p[0]].set; if(k)(kinds[k]||(kinds[k]=new Set())).add(p[0]); }); if(Object.values(kinds).filter(q=>q.size>=2).length>=8)add('medley',0,-26,4,rich[0]??0);
    // how much floor is left
    const floor=walk(sp,list), free=floor.reached*STEP*STEP/area; if(list.filter(p=>!P[p[0]].fixed).length<4)add('empty',-7,-7,1); if(free<.2)add('crowded',-11,-9,2); else if(free<.3)add('tight',-4,-3,0); else if(list.length>=9&&free<.6)add('air',3,2,0);
    const got=[]; for(const k in SETS){ const m=by(q=>q.set===k), kinds=new Set(m.map(i=>list[i][0])).size; if(kinds>=SET_NEED){ const b=SETS[k][2]; got.push(k); add('set',b.comfort||0,b.taste||0,b.strange||0,m[0]); F[F.length-1].set=k; } }
    for(const f of F){ c+=f.c; t+=f.t; s+=f.s; } const curve=(v,k)=>v<=0?0:Math.round(100*(1-Math.exp(-v/k)));
    return {comfort:curve(c,140),taste:curve(t,115),strange:curve(s,56),facts:F,sets:got,free,glow,heat:fires.length?Math.max(...fires.map(i=>P[list[i][0]].fire)):0,count:list.length,raw:[c,t,s]}; }
  const WORDS={comfort:[[12,'a place to be cold in'],[26,'shelter'],[42,'fairly snug'],[58,'comfortable'],[74,'hard to leave'],[101,'indecently comfortable']],taste:[[12,'no taste'],[26,'effort'],[42,'some taste'],[58,'good taste'],[74,'very good taste'],[101,'taste you could be arrested for']],strange:[[10,'ordinary'],[26,'a little off'],[45,'odd'],[65,'distinctly wrong'],[101,'not entirely here']]};
  const word=(k,v)=>WORDS[k].find(q=>v<q[0])[1];

  // ---- your rooms --------------------------------------------------------------------
  L.FRESH.decor={rooms:{},store:{},orders:[],ext:{},n:0,won:0,tune:[],guest:0,rev:null,comm:null,fair:null,read:{},made:0,done:0,seen:0};
  const D=()=>{ const d=S.decor||(S.decor={}); for(const k in L.FRESH.decor)if(d[k]===undefined)d[k]=JSON.parse(JSON.stringify(L.FRESH.decor[k])); return d; };
  const room=key=>D().rooms[key]||null, extsOf=key=>D().ext[key]||[], roomsOf=key=>[key,...extsOf(key).map(e=>key+'/'+e)].filter(room);
  const cost=(id,v)=>P[id].price;
  // What is in a house when you first turn the key: whatever they could not get down the stairs.
  function moveIn(key){ const d=W.door(key), sp=space(key), r=L.rng(L.hash(S.seed,'movein',key)), w=L.wardOf(d.ward).wealth, style=d.grand?'faded':w>1.3?'cottage0':'poor0', R=compose(sp,style,L.hash(S.seed,'movein',key)); return R; }
  function open(key){ const d=D(); if(!d.rooms[key]){ if(key.includes('/')){ const e=EXT[key.split('/')[1]]; d.rooms[key]={p:key.endsWith('garden')?compose(space(key),'yard0',L.hash(S.seed,key)).p:key.endsWith('cellar')?[['lantern',0,0,0,0,0,0]]:key.endsWith('attic')?compose(space(key),'attic0',L.hash(S.seed,key)).p:compose(space(key),'bare0',L.hash(S.seed,key)).p,w:e.wall,f:e.floor,c:e.ceil}; } else d.rooms[key]=moveIn(key); } if(!key.includes('/'))fixtures(key); return d.rooms[key]; }
  // Things bought from the deed book, and doors knocked through, find themselves a place.
  function fixtures(key){ const R=room(key), dd=S.deeds[key]; if(!R||!dd)return; const sp=space(key), up=dd.up||{}, want=[['chest',1]]; for(const id in P){ const u=P[id].up; if(u&&u!=='chest0')want.push([id,up[u]===true?1:up[u]||0]); } for(const e of extsOf(key))want.push(['x_'+e,1]);
    for(const [id,k] of want){ let have=R.p.filter(p=>p[0]===id).length; while(have<k){ const at=place(sp,R.p,id,0,L.hash(key,id,have)); if(!at){ if(!shift(sp,R,id))break; continue; } R.p.push(at); have++; } while(have>k){ R.p.splice(R.p.findIndex(p=>p[0]===id),1); have--; } } }
  // Nowhere to put it: the least of the furniture goes back in its crate until there is.
  function shift(sp,R,id){ const i=R.p.map((p,k)=>[k,P[p[0]]]).filter(q=>!q[1].fixed&&solid(q[1])).sort((a,b)=>a[1].price-b[1].price)[0]; if(!i)return false; stow(R,i[0]); return true; }
  function stow(R,i){ const p=R.p[i]; if(!p)return; R.p.splice(i,1); if(!P[p[0]].fixed)keep(p[0],p[4]); drop(R); }
  // Whatever was standing on something that has gone comes down too.
  function drop(R){ for(let i=R.p.length-1;i>=0;i--){ const p=R.p[i]; if(P[p[0]].stands==='t'&&under(null,R.p,p,i)<0){ R.p.splice(i,1); keep(p[0],p[4]); } } }
  // ---- crates: what you own that is not standing anywhere. "id" or "id~finish"; papers are "w:damask:3".
  const tag=(id,v)=>v?id+'~'+v:id, untag=q=>{ const [id,v]=q.split('~'); return [id,+v||0]; };
  function keep(id,v=0,n_=1){ const st=D().store, k=tag(id,v); st[k]=(st[k]||0)+n_; } const takeOut=(id,v=0)=>{ const st=D().store, k=tag(id,v); if(!st[k])return false; if(--st[k]<=0)delete st[k]; return true; };
  const crates=()=>Object.entries(D().store).map(([k,n_])=>{ if(/^[wfc]:/.test(k))return {k,fin:k[0],v:k.slice(2),n:n_}; const [id,v]=untag(k); return P[id]?{k,id,v,n:n_}:null; }).filter(Boolean);
  const rate=()=>1+L.rank()*.18, price=(id,where)=>Math.max(1,Math.round(P[id].price*rate()*(where==='book'?1.34:1)*(L.graft('tongue')?.9:1))), finPrice=(k,v,where)=>Math.max(1,Math.round((finOf(k,v).price||4)*rate()*(where==='book'?1.34:1)*(L.graft('tongue')?.9:1)));
  // Bought tonight, and on the step in the morning.
  function order(id,v,where){ if(!L.pay(price(id,where),'furniture'))return 'poor'; D().orders.push([id,v||0,S.day+1]); return 'ok'; }
  function orderFin(k,v,where){ if(!L.pay(finPrice(k,v,where),'furniture'))return 'poor'; D().orders.push([k+':'+v,0,S.day+1]); return 'ok'; }
  const back=(id)=>Math.floor(P[id].price*.4);
  function sellPiece(k){ const [id,v]=untag(k); if(!P[id]||P[id].cat==='trophy'||!takeOut(id,v))return 0; const m=back(id); if(m)L.earn(m,'furniture'); return m; }
  // What each counter has out today.
  function stock(trade,day=S.day,where=''){ const pool=SOLD.filter(id=>P[id].sold.includes(trade)), r=L.rng(L.hash(S.seed,'furn',trade,day,where)), n_={stall:16,night:6}[trade]||8, out=[]; const left=pool.slice(); while(out.length<n_&&left.length)out.push(left.splice(Math.floor(r()*left.length),1)[0]); return out.sort((a,b)=>P[a].price-P[b].price).map(id=>{ const q=ways(id); return [id,Math.floor(r()*q.a)+16*Math.floor(r()*q.b)]; }); }
  function finStock(trade,day=S.day){ const r=L.rng(L.hash(S.seed,'fin',trade,day)), out=[]; for(const k of ['w','f','c'])if(FIN_SOLD[k]===trade)for(const id in FIN[k])if(FIN[k][id][1]>0&&r()<.62)out.push([k,FIN[k][id][4]?id+':'+Math.floor(r()*DYES.length):id]); return out; }
  // Made at your own bench, out of what the shops sell for something else.
  function recipe(id){ const q=P[id], f=q.finish, need={}, u=q.price; if(!q.sold.length||q.sold[0]==='night'&&q.sold.length===1||u>320||q.art||q.cat==='green')return null; need.nails=Math.max(1,Math.round(u/45)); if(f.includes('c')||q.bed)need[u>150?'dyecloth':'wool']=Math.max(1,Math.round(u/(u>150?95:70))); if(f[0]==='m'||q.clock)need.hinges=Math.max(1,Math.round(u/60)); if(q.lit&&!q.fire)need.beeswax=1; if(q.id==='club'||q.id==='pouf'||q.id==='hide'||q.id==='drum')need.hide=2; if(q.read)need.psalter=1; return need; }
  // The wood is bought as it stands, so that a bench saves you money and never makes any.
  const timber=id=>{ const n_=recipe(id); return n_?Math.max(2,Math.ceil(P[id].price*.62-Object.keys(n_).reduce((v,k)=>v+n_[k]*L.item(k).base,0))):0; };
  const canMake=id=>{ const n_=recipe(id); return !!n_&&S.coin>=timber(id)&&Object.keys(n_).every(k=>L.has(k,n_[k])); };
  function make(id,v=0){ const n_=recipe(id); if(!canMake(id)||!L.pay(timber(id),'furniture'))return false; for(const k in n_)L.take(k,n_[k]); keep(id,v); D().made++; return true; }
  // ---- other rooms
  const extPrice=(key,e)=>Math.round(EXT[e].price*Math.max(.7,L.wardOf(W.door(key).ward).wealth)*(W.door(key).grand?2.2:1)*(1+L.rank()*.2));
  function knock(key,e){ if(extsOf(key).includes(e))return 'have'; if(!L.pay(extPrice(key,e),'house'))return 'poor'; (D().ext[key]||(D().ext[key]=[])).push(e); open(key); open(key+'/'+e); return 'ok'; }
  // ---- a whole house, as one judgement
  function judge(key){ const rs=roomsOf(key); if(!rs.length)return null; const up=S.deeds[key]?.up||{}; const each=rs.map(k=>({key:k,...score(space(k),room(k),{feather:up.bed})})), m=each[0], sum=q=>Math.min(100,Math.round(m[q]+each.slice(1).reduce((v,r)=>v+r[q]*.16,0))); const out={rooms:each,comfort:sum('comfort'),taste:sum('taste'),strange:sum('strange'),sets:[...new Set(each.flatMap(r=>r.sets))],heat:Math.max(...each.map(r=>r.heat))}; out.total=Math.round(out.taste*.55+out.comfort*.45+Math.min(12,out.strange*.12)); return out; }
  const worthOf=key=>roomsOf(key).reduce((v,k)=>{ const R=room(k); for(const p of R.p)if(P[p[0]]&&!P[p[0]].fixed)v+=P[p[0]].price*.4; for(const f of ['w','f','c'])v+=finOf(f,R[f]).price*.35; return v; },0)+extsOf(key).reduce((v,e)=>v+EXT[e].price*.6,0);
  // A furnished house is worth more by what is in it, and a well-judged one by a little more than that. Never by as much as it cost.
  { const pr=L.property, value=pr.value, sell=pr.sell, lose=pr.lose;
    pr.value=k=>{ const v=value(k); if(!S.decor||!S.deeds[k]||!room(k))return v; return v+Math.round(worthOf(k)*(D().rev?.key===k?.9+D().rev.spoons*.05:1)); };
    const gone=(k,why)=>{ const d=D(); if(!room(k)&&!d.ext[k])return; let n_=0; for(const r of roomsOf(k))n_+=room(r).p.filter(p=>!P[p[0]]?.fixed).length; for(const r of Object.keys(d.rooms))if(r===k||r.startsWith(k+'/'))delete d.rooms[r]; delete d.ext[k]; if(d.rev?.key===k)d.rev=null; if(n_)L.note(why==='sold'?'The furniture went with the house. It looked at you as you left.':'They took the house with everything in it: '+n_+' '+L.plural(n_,'piece')+'. Somebody else is sitting in your chair.'); };
    pr.sell=k=>{ if(!pr.owned(k))return 0; const extra=pr.value(k)-value(k), v=sell(k); if(v&&extra>0)L.earn(Math.round(extra*.92),'deed'); gone(k,'sold'); return v+Math.max(0,Math.round(extra*.92)); };
    pr.lose=k=>{ lose(k); gone(k,'lost'); }; }
  // Everything you can carry out of a house before you give it up.
  function pack(key){ let n_=0; for(const r of roomsOf(key)){ const R=room(r); for(let i=R.p.length-1;i>=0;i--){ const p=R.p[i]; if(!P[p[0]]||P[p[0]].fixed||P[p[0]].hole)continue; R.p.splice(i,1); keep(p[0],p[4]); n_++; } } return n_; }

  // ---- arranging a room by itself -------------------------------------------------------
  // How a sensible person would do it: the bed at the back, the fire on a side wall, chairs
  // round the table and turned to the fire, pictures at the height of a face.
  function place(sp,list,id,v,seed,how=null){ const q=P[id], r=L.rng(seed), tries=[], hw=sp.w/2, hd=sp.d/2; how=how||q.stands; const push=(x,z,a,s=0,y=null,hint=null)=>tries.push([snap(sp,list,id,v,x,z,a,y,-1,hint),s+r()*.12]);
    const fire=list.find(p=>P[p[0]].fire&&P[p[0]].stands==='b')||list.find(p=>P[p[0]].fire), table=list.filter(p=>P[p[0]].board&&P[p[0]].stands==='f').pop(), bed=list.find(p=>P[p[0]].bed), hole=list.filter(p=>P[p[0]].hole);
    const along=(f)=>{ for(const w of WALLS4)for(let k=0;k<=14;k++){ const u=(k/14*2-1)*((w.ax==='z'?hw:hd)-q.w/2); f(w,w.ax==='z'?u:w.s*(hw-q.d/2),w.ax==='z'?w.s*(hd-q.d/2):u,u); } };
    const corner=(x,z)=>-(hw-Math.abs(x))-(hd-Math.abs(z));
    if(how==='bed'){ if(q.stands==='b')along((w,x,z,u)=>push(x,z,w.n,(w.n===180?-6:0)-Math.abs(z+hd)*.5+Math.abs(u)*.3)); else for(let k=0;k<=12;k++){ const u=(k/12*2-1)*(hw-q.w/2); push(u,-hd+q.d/2,0,3+Math.abs(u)*.6); for(const s of [-1,1])push(s*(hw-q.w/2),-hd+q.d/2+k/12*(sp.d-q.d-1.6),0,2-k*.12); for(const s of [-1,1]){ const e=s<0?90:270; push(s*(hw-q.d/2),(k/12*2-1)*(hd-q.w/2),e,1-Math.abs(k/12*2-1+.9)*.6); } } }
    else if(how==='fire'||id==='throne')along((w,x,z,u)=>{ push(x,z,w.n,(w.n===180?-9:w.n===0?(id==='throne'?3:-.4):1.2)-Math.abs(u)*.55-(bed&&Math.hypot(x-bed[1]/100,z-bed[2]/100)<1.9?3:0)); });
    else if(how==='seatfire'&&fire){ const b=box(fire,sp), lone=list.filter(p=>P[p[0]].seat&&Math.hypot(p[1]/100-b.x,p[2]/100-b.z)<2.7).length; for(let a=-75;a<=75;a+=15)for(const R of [1.45,1.7,1.95,2.25]){ const t_=Math.atan2(b.si,b.co)+a*RAD, x=b.x+Math.sin(t_)*R, z=b.z+Math.cos(t_)*R, turn=Math.round(((t_+Math.PI)/RAD)/15)*15; const mate=list.find(p=>p[0]===id&&Math.abs(local(b,p[1]/100,p[2]/100)[0]+local(b,x,z)[0])<.12&&Math.abs(local(b,p[1]/100,p[2]/100)[1]-local(b,x,z)[1])<.12); push(x,z,turn,3-Math.abs(R-1.75)-(lone?0:Math.abs(Math.abs(a)-45)*.012)+(mate?3:0)-(q.w>1.3?Math.abs(a)*.03:0)); } }
    else if(how==='attable'&&table){ const b=box(table,sp), o=P[table[0]]; for(const [u,w,e] of [[0,1,180],[0,-1,0],[1,0,270],[-1,0,90]]){ const wide=u?b.hd:b.hw, n_=Math.max(1,Math.floor(wide*2/(q.w+.12))); for(let k=0;k<n_;k++){ const s_=n_===1?0:(k/(n_-1)*2-1)*(wide-q.w/2-.08), dip=q.tuck?-.14:.03, lx=u?u*(b.hw+q.d/2+dip):s_, lz=w?w*(b.hd+q.d/2+dip):s_; push(b.x+lx*b.co+lz*b.si,b.z-lx*b.si+lz*b.co,table[3]+e,2-Math.abs(s_)*.2); } } }
    else if(how==='table'){ for(let i=-5;i<=5;i++)for(let j=-5;j<=5;j++)for(const a of [0,90])push(i/5*(hw-.9),j/5*(hd-.9),a,1.5-Math.abs(i)*.08-Math.abs(j+.6)*.05-(fire&&Math.hypot(i/5*(hw-.9)-fire[1]/100,j/5*(hd-.9)-fire[2]/100)<2.3?2:0)-(a?.2:0)); }
    else if(how==='rugtable'&&table)push(table[1]/100,table[2]/100,q.w>q.d&&P[table[0]].d>P[table[0]].w?table[3]+90:table[3],5); else if(how==='rugfire'&&fire){ const b=box(fire,sp), t_=fire[3]; for(const R of [b.hd+q.d/2+.12,b.hd+q.d/2+.4])push(b.x+b.si*R,b.z+b.co*R,t_,5-R*.2); }
    else if(how==='rugbed'&&bed){ const b=box(bed,sp); for(const s of [-1,1])push(b.x+s*(b.hw+q.d/2+.05)*b.co,b.z-s*(b.hw+q.d/2+.05)*b.si,bed[3]+90,3-Math.abs(b.x+s*(b.hw+.5)*b.co)*.4); push(b.x+b.si*(b.hd+q.d/2+.08),b.z+b.co*(b.hd+q.d/2+.08),bed[3],2); }
    else if(how==='curtain')hole.forEach(p=>{ if(!list.some(o=>P[o[0]].drape&&o[3]===p[3]&&Math.hypot(o[1]-p[1],o[2]-p[2])<40)){ const b=box(p,sp), w=WALLS4.find(o=>o.n===p[3]); push(b.x,b.z,p[3],5,(b.y0+b.y1)/2,w); } });
    else if(how==='window'){ along((w,x,z,u)=>push(x,z,w.n,(w.n===180?2:w.n===0?1:.3)-Math.abs(Math.abs(u)-(w.ax==='z'?hw:hd)*.56)*1.6-(hole.some(p=>Math.hypot(p[1]/100-x,p[2]/100-z)<1.6)?3:0),(q.y[0]+q.y[1])/2+q.h/2,w)); }
    else if(how==='over'){ along((w,x,z,u)=>{ const back_=list.find(p=>p[3]===w.n&&['b','f'].includes(P[p[0]].stands)&&Math.abs((w.ax==='z'?p[1]:p[2])/100-u)<.06&&Math.hypot(p[1]/100-x,p[2]/100-z)<1.4); push(x,z,w.n,(back_?3:0)-Math.abs(u)*.2-(w.n===180?1:0)-(list.some(p=>P[p[0]].stands==='w'&&p[3]===w.n&&Math.hypot(p[1]/100-x,p[2]/100-z)<q.w/2+P[p[0]].w/2+.18)?4:0),L.clamp(1.58,q.y[0]+q.h/2,q.y[1]+q.h/2),w); }); const f=list.filter(p=>P[p[0]].stands==='b'||P[p[0]].bed); f.forEach(p=>{ const w=WALLS4.find(o=>o.n===p[3]); if(w)push(p[1]/100,p[2]/100,w.n,3.4,1.62,w); }); }
    else if(how==='flank'){ const m=list.filter(p=>P[p[0]].fire&&P[p[0]].stands==='b'||P[p[0]].bed||P[p[0]].art||P[p[0]].id==='sofa'||P[p[0]].id==='console'); for(const p of m){ const b=box(p,sp), w=WALLS4.find(o=>o.n===p[3]); if(!w)continue; for(const s of [-1,1])for(const g_ of [.12,.25,.4]){ const u=s*(b.hw+q.w/2+g_), x=b.x+u*b.co, z=b.z-u*b.si, other=list.some(o=>o[0]===id&&Math.abs(local(b,o[1]/100,o[2]/100)[0]+u)<.1); push(x-(q.stands==='w'?0:0),z,p[3],2+(other?4:0)-g_*.6,q.stands==='w'?L.clamp(1.7,q.y[0]+q.h/2,q.y[1]+q.h/2):null,q.stands==='w'?w:null); } } }
    else if(how==='t'){ list.forEach(p=>{ const o=P[p[0]]; if(!o.top)return; const b=box(p,sp); for(const [u,w] of [[0,0],[-.62,0],[.62,0],[.3,.2],[-.3,-.2],[-.8,.1],[.8,-.1]]){ const x=u*Math.max(0,o.top[1]/2-q.w*.35), z=w*Math.max(0,o.top[2]/2-q.d*.35); push(b.x+x*b.co+z*b.si,b.z-x*b.si+z*b.co,p[3],(o.board?1.2:o.tall?1.4:1)-(P[p[0]].id==='chest'?1.5:0)-list.filter(e=>P[e[0]].stands==='t'&&Math.hypot(e[1]/100-b.x,e[2]/100-b.z)<b.hw+.1).length*.5-Math.abs(u)*.2,b.y0+o.top[0]); } }); }
    else if(how==='c'){ if(table)push(table[1]/100,table[2]/100,0,3); push(0,0,0,2); for(let i=-2;i<=2;i++)for(let j=-2;j<=2;j++)push(i*hw*.4,j*hd*.4,0,1-Math.abs(i)*.1-Math.abs(j)*.1); }
    else if(how==='r')for(let i=-4;i<=4;i++)for(let j=-4;j<=4;j++)for(const a of [0,90])push(i/4*(hw-.6),j/4*(hd-.6),a,1-Math.abs(i)*.1-Math.abs(j)*.1);
    else if(how==='b'||how==='w')along((w,x,z,u)=>push(x,z,w.n,(w.n===180?-.6:.4)+Math.abs(u)*.18-(how==='w'&&list.some(p=>P[p[0]].stands==='w'&&p[3]===w.n&&Math.hypot(p[1]/100-x,p[2]/100-z)<q.w/2+P[p[0]].w/2+.12)?2:0),null,how==='w'?w:null));
    else { along((w,x,z,u)=>push(x,z,w.n,.6+corner(x,z)*.45)); for(let i=-4;i<=4;i++)for(let j=-4;j<=4;j++)push(i/4*(hw-q.w/2),j/4*(hd-q.d/2),0,corner(i/4*hw,j/4*hd)*.3-1); }
    tries.sort((a,b)=>b[1]-a[1]); for(const [p] of tries.slice(0,90))if(!fits(sp,list,p))return p; return null; }
  // A style is a list of wants, in order. * after a name: as many as will go, up to the number.
  const STYLES={
    poor0:{w:'stone',f:'boards',c:'soot',wood:0,dye:6,want:['window:window','plank:bed','hearth:fire','crate:b','stool:attable','trestle:table','stool:attable','bench:attable','stub:t','rushes:r','pegs:w']},
    cottage0:{w:'lime:5',f:'boards',c:'beams',wood:1,dye:0,want:['window:window','window:window','hearth:fire','oakbed:bed','kitchen:table','chair:attable','chair:attable','rag:rugfire','shelf:w','stick:t','curtains:curtain']},
    faded:{w:'damask:3',f:'wide',c:'plaster',wood:2,dye:3,want:['tallwindow:window','tallwindow:window','marblehearth:fire','oakbed:bed','sofa:seatfire','wardrobe:b','sconce:flank','sconce:flank','carpet:rugfire']},
    bare0:{w:'lime:5',f:'boards',c:'beams',wood:0,dye:5,want:['window:window','window:window','lantern:c']},
    attic0:{w:'boards',f:'boards',c:'planks',wood:0,dye:6,want:['oculus:over','trunk:b','crate:b','oil:t']},
    yard0:{w:'brick',f:'flags',c:'beams',wood:0,dye:1,want:['bench:b','thorn:f','brazier:f','aloe:f']},
    poor:{w:'gazettes',f:'boards',c:'soot',wood:0,dye:6,want:['window:window','straw:bed','brazier:f','crate:table','stool:attable','crate:b','stub:t','rushes:r','pegs:w','sampler:w','keg:f']},
    cottage:{w:'vines:1',f:'wide',c:'beams',wood:1,dye:0,want:['window:window','window:window','hearth:fire','oakbed:bed','round:table','rag:rugtable','ladder:attable*3','armchair:seatfire','rocker:seatfire','rag:rugfire','dresser:b','curtains:curtain','curtains:curtain','shelf:w','stick:t','fern:t','sampler:over','herbs:w','wheel:c','washstand:b','vase:t','oil:t','mantelclock:t','sconce:flank','sconce:flank','side:b']},
    river:{w:'boards',f:'boards',c:'planks',wood:6,dye:2,want:['oculus:window','window:window','stove:fire','boatbed:bed','round:table','check:rugtable','barrel:attable*3','bar:b','stool:f*2','lantern:c','lantern:c','hide:rugfire','rocker:seatfire','winerack:b','keg:f','t_fish:over','trunk:f','ivy:c','horns:over','curtains:curtain','oil:t','stick:t','sconce:w','trunk:b','drum:f','rag:rugbed','shelf:w','pegs:w','aloe:f']},
    scholar:{w:'oakpanel',f:'herring',c:'coffer',wood:2,dye:1,want:['tallwindow:window','window:window','hearth:fire','bookcase:b*3','desk:b','ladder:attable','cityrug:rugfire','wing:seatfire*2','oakbed:bed','globe:f','telescope:f','drapes:curtain','drapes:curtain','low:table','wardmap:over','smallart:over','oil:t','oil:t','mantelclock:t','sconce:flank*2','longclock:b','stones:t','wheel:c','cards:table','moonrug:rugtable','ladder:attable*2','aloe:f','stand:f','bookcase:b','runner:rugbed','trunk:f','side:b','branch:t','fern:t']},
    burgher:{w:'stripe:0',f:'wide',c:'beams',wood:1,dye:0,want:['tallwindow:window*2','greathearth:fire','oakbed:bed','dining:table','runner:rugtable','ladder:attable*6','settle:seatfire','carpet:rugfire','armchair:seatfire*2','wardrobe:b','drawers:b','drapes:curtain*2','longclock:b','tapestry:over','branch:t','wheel:c','sconce:flank*2','landscape:over','vase:t','mirror:over','stick:t*2','trunk:f','fern:t','dresser:b','rag:rugbed*2','side:b','thorn:f','oil:t*2']},
    salon:{w:'damask:8',f:'inlay',c:'plaster',wood:2,dye:8,want:['tallwindow:window*2','marblehearth:fire','sleigh:bed','sofa:seatfire','wing:seatfire*2','carpet:rugfire','spinet:b','pouf:attable','vanity:b','low:table','drapes:curtain*2','glasssconce:flank*2','portrait:over','landscape:over','crystal:c','vase:t*2','branch:t*2','harp:f','cheval:f','chaise:f','longclock:b','lily:f','cards:table','moonrug:rugtable','pouf:attable*3','runner:rugbed','console:b','globe:f','thorn:f','display:b','branch:t']},
    citadel:{w:'hide:3',f:'chequer',c:'coffer',wood:3,dye:3,want:['stained:window','tallwindow:window*2','marblehearth:fire','fourposter:bed','throne:fire','carpet:rugfire','console:b*2','wing:seatfire*2','glasssconce:flank*4','portrait:over*2','crystal:c','drapes:curtain*3','stand:flank*2','longclock:b','cheval:f','tapestry:over','branch:t*2','vase:t*2','marblebath:f','landscape:over','mantelclock:t','dining:table','cityrug:rugtable','ladder:attable*6','runner:rugbed*2','branch:t','thorn:f*2','drawers:b','display:b','globe:f']},
    vestry:{w:'lime:5',f:'flags',c:'planks',wood:3,dye:6,want:['stained:window*2','hearth:fire','cot:bed','pew:b*2','lectern:f','votive:b','stand:f*2','saint:over*2','prayer:f','thorn:f','runner:rugfire','settle:seatfire','stick:t*2','tapestry:over','bookcase:b','trestle:table','bench:attable*2','rag:rugbed','branch:t','caps:f','trunk:b','vase:t','pew:b']},
    unquiet:{w:'eyespaper:6',f:'painted:6',c:'stars',wood:3,dye:6,want:['stained:window','window:window','hearth:fire','coffin:bed','blackcandles:f*2','otherchair:seatfire','round:table','otherchair:attable','upglass:t','skull:t*2','jarlight:t*2','eyes:over*2','nodoor:b','stone:f','cage:c','wrongclock:over','moonrug:rugtable','lily:f','glassbells:b','hand:t','shell:t','side:b','shelf:w','weather:t','dollhouse:t','cheval:f','drapes:curtain','runner:rugbed','wardrobe:b','spinet:b','otherchair:attable*2','thorn:f','stand:f','caps:f']},
    trade:{w:'brick',f:'flags',c:'beams',wood:0,dye:4,want:['window:window*2','range:fire','plank:bed','bench2:b','kitchen:table','stool:attable*3','press:b','larder:b','pans:c','sink:b','lantern:c','rushes:r','trunk:f','oil:t*2','shelf:w*2','herbs:w','barrel:seatfire','keg:f','drawers:b','bench2:b','rag:rugbed','sticks:f','stool:f','pegs:w','lantern:c','aloe:f']},
    folly:{w:'mural',f:'mosaic',c:'tent:4',wood:7,dye:7,want:['oculus:window*2','stained:window','brazier:f*2','boatbed:bed','throne:fire','marblebath:f','cityrug:r','stone:f','harp:f','spinet:b','horns:over*3','t_fish:over','crystal:c','cage:c','ivy:c*2','dollhouse:t','thorn:f*2','globe:f','bar:b','stool:f*2','lily:f','tapestry:over','pouf:f','landscape:over','skull:t*2','hide:r','caps:f','aloe:f','glasssconce:flank*2','trunk:f','side:b']}
  };
  function compose(sp,style,seed,o={}){ const Q=STYLES[style]||STYLES.cottage, r=L.rng(seed), R={p:[],w:o.w||Q.w,f:o.f||Q.f,c:o.c||Q.c}, wood=o.wood??Q.wood, dye=o.dye??Q.dye, second=[5,0,8,2,1][Math.floor(r()*5)]; let left=o.budget??1e9;
    for(const line of Q.want){ const [,id,how,n_]=line.match(/^(\w+):(\w+)\*?(\d*)$/); if(o.skip&&r()<o.skip&&!P[id].bed&&!P[id].fire&&!P[id].hole)continue; const q=P[id], f=q.finish; if(sp.sky&&(q.stands==='c'||q.hole))continue; const pr=q.finish[0]; const a=pr==='w'?wood:pr==='c'?(r()<.8?dye:second):pr==='m'?(q.price>150||wood>2?1:Math.floor(r()*2)):pr==='s'?(q.price>200?1:0):0, b=f.length>1?(r()<.82?dye:second):0;
      const how2=how==='f'||how==='b'||how==='w'||how==='r'?null:how; for(let k=0;k<(+n_||1);k++){ if(q.price>left)break; const at=place(sp,R.p,id,a+16*b,L.hash(seed,id,k),how2||(how==='f'?'f':q.stands)); if(!at)break; at[4]=a+16*b; R.p.push(at); left-=q.price; } }
    return R; }

  // ---- what people say about it -----------------------------------------------------------
  const nm=(R,i,the=true)=>{ const p=R.p[i]; if(!p)return 'that'; const s_=nameOf(p[0],p[4]||0); return the?(/^(the|your) /.test(s_)?s_:'the '+s_):a_(s_); }, short=(R,i)=>{ const q=R.p[i]&&P[R.p[i][0]]; return q?q.name:'thing'; };
  // One line, or several to choose from, for every reason in the list. a, b: the pieces it is about.
  const SAY={
    barewall:['Bare stone. You have moved into the outside.','The walls are honest. I had hoped for better than honest.'],
    bed:(R,f)=>({1:['You sleep on that. I see. I had heard that some people do.','A heap. One does not wish to know what else is in it.'],2:['{A}. It says: tomorrow I shall look for somewhere.','A bed for someone who expects to be moved on.'],3:['{A} is a bed. I have no quarrel with it. It has none with me.','Adequate. I use the word as one uses a long spoon.'],4:['{A} is rather good. I shall forget that by the door.'],5:['{A}. Well. Somebody has been reading about beds.','A bed with a roof. In this ward, prudent.']}[P[R.p[f.of[0]][0]].bed]),
    feather:['Feathers. The geese, at least, have been comfortable.'],
    beddoor:['You have put {a} where the door opens on it. You will be the first thing burglars meet.','Asleep in the doorway, like a dog, only without the duties.'],
    dormitory:['Is it a hospital? No. Then why are there so many beds.'],
    bedfire:['{A}, and {b}, at arm’s length. One of them will win.'],
    bedmirror:['{B} looks at the bed all night. Something should.','You wake and the first thing you see is you. I am sorry.'],
    nobed:['There is no bed. I will not ask. I have asked, in other houses, and been told.'],
    fire:['There is a fire. I would come back for the fire.','{A} is doing the work of nine other things.'],
    manyfires:['How many fires does one person need. Are you expecting to be damp.'],
    cold:['It is colder in here than in the street. The street has people in it.','No fire. You are saving it as a surprise, perhaps.'],
    dark:['I cannot see the room. I gather that this is the intention.','You have lit it for a secret. Is there one.'],
    bright:['Well lit. One sees everything. It is a risk that you took.','You are not afraid of light. That is either breeding or innocence.'],
    seatfire:['{A} by {b}. There. A thought. I knew there would be one in here somewhere.','{A} faces the fire. Somebody has sat here and been all right.'],
    facewall:['{A} is looking at the wall. What did the wall do.','You have sent {a} to stand and think about what it did.'],
    table:['{A} has people in mind. Do you have people.','One could eat at {a}. One could be asked to.'],
    matched:['The chairs match. It is more than can be said for most families.'],
    alonetable:['{A}, and nothing to sit on. You stand, then. Like a horse.','Nobody sits at {a}. Is it in disgrace.'],
    rug:['{A}. The floor thanks you. I shall thank you for the parts I can see.'],
    squared:['{B} is square on {a}. I measured it with my eye. My eye is never wrong, and is tired.'],
    manyrugs:['There is a rug on the rug. What is it that you are hiding.'],
    dressed:['{B} at {a}. Thank you. One had begun to feel looked at.'],
    window:['{A}, quite naked. The whole street has seen your supper.','No curtain. You are either very honest or very new.'],
    blindcurtain:['{A}, and behind it, wall. I have looked. It upset me.'],
    nowindow:['There is no window. One would have to go out to find out if one was in.'],
    hunghigh:['You have hung {a} for a tall man. Has he been.'],
    hunglow:['{A} is hung for the dog. The dog has better taste than I supposed.'],
    hung:['{A}, at the height of a face. You would be surprised how rarely.'],
    dryplant:['{A} is dying. It is doing it with more style than the rest of the room.'],
    plants:['Living things. They have not left. I find that they usually leave.'],
    jungle:['I lost sight of the wall somewhere among the leaves. Did it get out.'],
    wash:['One can wash here. I shall not say that it shows.'],
    boasting:['You have done things. The wall says so. The wall says so a great deal.'],
    stored:['Everything has a drawer to be in. That is nine tenths of character.'],
    pair:['{A}, twice, either side of {c}. Balance. It is what we have instead of morals.'],
    clash:['{A} and {b} are not speaking.','{A} is having an argument with {b}, and I have been asked to take sides. I will not.'],
    wallclash:['{A} against that wall. It is like watching somebody be shouted at.'],
    restraint:['One colour, and the sense to stop. I am almost frightened.'],
    motley:['Every colour there is. It is as though a flag had been sick.'],
    onewood:['The timber agrees with itself. You would not believe how much I am asked to walk past.'],
    timberyard:['I count five kinds of wood. Is it a house or a customs shed.'],
    mismatch:['{A}, beside {b}. It is a joke. It is a joke, isn’t it. Say it is.'],
    medley:['Is it a sale. I ask because of the labels. There are no labels. I see.','I count eight houses in here. Which one do you live in.'],
    money:['It has cost a great deal. It would like me to know. I know.'],
    empty:['Where is the rest of it.','It is not a room yet. It is a volume.'],
    crowded:['One cannot walk through it. One can only negotiate.','I shall stand here. There is no other here.'],
    tight:['It is close. I have brushed against {a}. We shall say no more about it.'],
    air:['There is somewhere to walk. You would think that everybody would leave some.'],
    lamp:['A lamp. Singular. I suppose that you move it about.'],
    set:(R,f)=>['I know what this is. This is '+SETS[f.set][0]+'. '+({straw:'They do not usually do it on purpose.',cottage:'I grew up in it. I tell people otherwise.',oak:'Nobody can be sacked in a room like this.',river:'I feel slightly sick. I believe that is correct.',scholar:'Has anyone read any of it. No. Quite right.',salon:'I should like to be unkind in it, with friends.',citadel:'You have been above yourself, and I must say that the view is good.',vestry:'I have remembered several things that I did.',trade:'It is a workshop that somebody fell asleep in. There are worse beginnings.',unquiet:'I should like to stand nearer the door.'}[f.set])]
  };
  const PRIDE={throne:'A throne. For the drawing room. And do people come in backward, or is that only for guests.',boatbed:'You sleep in a boat. Indoors. Has something been said to you about the river.',coffin:'It is a coffin. I say so in case it has not come up.',t_fish:'And that is a fish. On the wall. Looking at a wall for once, the poor thing, instead of a hook.',horns:'Antlers. Did you know him.',nodoor:'That door does not go anywhere. I tried it while you were talking. Do not ask me what was on the other side.',stone:'You have brought a field into the house.',dollhouse:'There is a small person in that model, with a hat like mine. I should like it to stop.',eyes:'He has been looking at me since I came in. I have been looked at by better.',crystal:'It is real. I flicked it. I apologise.',marblebath:'The feet are lions’ feet. The rest of the lion, I take it, was extra.',press:'A press. So it was you.',straw:'I shall not sit.',cityrug:'I have found my own house on your carpet. I am standing on it. It is the best view of it I have had.',keg:'There is beer in the room. I mean that it has been invited.',gazettes:'You have papered it with old news. It is, I suppose, what news is for.',skull:'And who is this. No. Do not introduce us.',otherchair:'Was that chair there.',piano:'',caps:'Something is growing on that log. You are encouraging it.',spinet:'Do you play. Ah. You own.',sampler:'A motto. I have read it. I shall be thinking about the child.',crate:'That is a box.',hand:'It is pointing at me. Is it pointing at everyone.',cage:'The cage is empty. I am trying to find that restful.',wardrobe:'I looked in the wardrobe. I always do. You would be surprised.',bookcase:'Books. I took one down. It was glad.',fourposter:'I could die in that bed. I mean it as a compliment.',globe:'Vaneth is written on it in pencil. That is about the size of it.',telescope:'It is trained on the moon, you say. It was trained on Number Eleven.',weather:'Your bottle is raining. I thought that somebody should tell you.'};
  const fill=(R,s_,of)=>L.cap(s_.replace(/\{([abcABC])\}/g,(_,k)=>{ const v=nm(R,of['abc'.indexOf(k.toLowerCase())]); return k<'a'?L.cap(v):v; }));
  // Everything the decorator could say about a room, worst first, each tied to the thing it is about. at: which piece to go and stand by.
  function remarks(sp,R,sc,seed,n_=7){ const r=L.rng(seed), out=[], used=new Set(); for(const f of sc.facts){ let q=SAY[f.k]; if(typeof q==='function')q=q(R,f); if(!q)continue; const at=f.of.length?f.of[f.k==='clash'?1:0]:-1, w=Math.abs(f.t)+Math.abs(f.c)*.5+Math.abs(f.s)*.3+r()*3; out.push({k:f.k,at,w,bad:f.t+f.c<0,text:fill(R,L.pick(q,r),f.of)}); }
    R.p.forEach((p,i)=>{ if(PRIDE[p[0]]&&!used.has(p[0])){ used.add(p[0]); out.push({k:'own',at:i,w:6+P[p[0]].s*.4+r()*4,bad:true,text:PRIDE[p[0]]}); } }); if(finOf('w',R.w).id==='gazettes')out.push({k:'own',at:-1,w:8,bad:true,text:PRIDE.gazettes});
    out.sort((a,b)=>b.w-a.w); const pick=[], ks={}; for(const q of out){ if((ks[q.k]=(ks[q.k]||0)+1)>(q.k==='own'?3:1))continue; if(q.at>=0&&pick.filter(o=>o.at===q.at).length)continue; pick.push(q); if(pick.length>=n_)break; } if(!pick.some(q=>!q.bad)){ const g=out.find(q=>!q.bad&&!pick.includes(q)); if(g)pick[pick.length-1]=g; } return pick; }
  const SPOONS=['no spoons. She did not take her gloves off','one spoon','two spoons','three spoons','four spoons','five spoons, and she sat down'], spoonsOf=j=>j.total>=82?5:j.total>=66?4:j.total>=47?3:j.total>=27?2:j.total>=13?1:0;
  const TEASLE={name:'Ysolde Teasle',from:'of the Citadel',fee:()=>Math.round(30*(1+L.rank()*.5))};
  // What someone who has only come in for a minute says, and what they think of you for it.
  function guest(sp,R,sc,seed){ const r=L.rng(seed), good=sc.facts.filter(f=>f.t+f.c>3&&f.of.length), bad=sc.facts.filter(f=>f.t+f.c<-2); const like=(sc.comfort-30)*.1+(sc.taste-30)*.06-(sc.strange>45?3:0);
    const G={seatfire:'They sit down in {a} without being asked, and then look guilty about it.',bed:'“So that is where you sleep,” they say, about {a}, and go a little red.',fire:'They stand with their back to {a} and do not say anything for some time. It is a compliment.',table:'“You could have people round,” they say, of {a}. They look at the chairs as if counting.',dressed:'They twitch {b} aside, look at the street, and put it back exactly.',rug:'They wipe their feet on nothing, and step round {a}.',squared:'They notice {a} is straight. They have a brother who would never manage that.',pair:'“Two of them,” they say, about {a}. “You must be doing all right.”',wash:'They wash their hands at {a}, twice, to have done it.',plants:'They put a finger in the earth of {a}, and nod.',hung:'They stand in front of {a} for longer than it deserves.',window:'“That is my street,” they say at {a}, surprised by it.',bright:'“You can see everything in here,” they say. They seem to be thinking about their own house.',set:'“It is like something,” they say. They cannot think what.'};
    const B={cold:'They do not take their coat off. They hold their own hands.',dark:'They talk to the wrong part of the room for a moment, and apologise to a cupboard.',nobed:'“And you sleep…?” They do not finish it.',crowded:'They turn round once, carefully, like a cart in an alley.',empty:'“It is very clean,” they say.',clash:'They look from {a} to {b} and rub their eyes.',beddoor:'The door hits {a}. They say sorry to it.',alonetable:'They look for somewhere to sit. There is a table. They stand at it.',barewall:'They touch the wall, and look at their fingers.',nowindow:'They keep glancing at where a window would be.',facewall:'They turn {a} round without a word. After a while they turn it back.',dryplant:'They water {a} with what was left in their cup.'};
    const pool=(like>=0?good.filter(f=>G[f.k]).map(f=>[G[f.k],f]):bad.filter(f=>B[f.k]).map(f=>[B[f.k],f])); const q=pool.length?L.pick(pool,r):null; let text=q?fill(R,q[0],q[1].of):sc.strange>45?'They say that they like it. They say it to the door.':'They look round, and say it is nice, and mean that it is a room.'; if(sc.strange>58&&r()<.6)text='They stop in the middle of a sentence and ask who that was. You say who was what. They remember that they have to be up.'; return {text,like:Math.round(L.clamp(like,-5,7)*10)/10}; }
  // What the house does to your sleep.
  const DREAMS=[['fourposter','You dream that the bed is a carriage. It is going somewhere, and they are expecting you, and you have not brought it.'],['boatbed','You dream of the river, from underneath, looking up at the bottom of your own bed.'],['coffin','You sleep like the dead. One of them mentions it.'],['stone','You dream of a field, for hours. In the field there is a place where something is not standing.'],['eyes','You dream of a man you have never met. He knows where you keep the spoons.'],['upglass','You dream of this morning. It goes much as it goes.'],['nodoor','In the dream you go through it. In the morning your boots are wet.'],['spinet','Somebody is playing, two rooms away. You only have one room.'],['throne','In the dream your feet touch the floor. You wake up shorter.'],['cage','Singing. A small voice, very sure of itself. There is a feather on the blanket.'],['greathearth','You dream that you are bread, and that it is going well.'],['cityrug','You dream that you are walking on your own carpet and somebody a long way up is looking down at it.'],['longclock','You count along with it until one of you stops.'],['lily','Pale light, all night, and nobody in it.'],['sofa','You dream of company. They stay for supper. Nobody asks you for anything.'],['dollhouse','You dream of being very small in a very good room.'],['bookcase','You read all night in the dream. In the morning you remember one word, and it is “although”.'],['straw','You dream of mice. It may not be a dream.'],['otherchair','Somebody sat with you. The seat is still warm.']];
  function dream(R,sc,seed){ const r=L.rng(seed); if(r()>.3+sc.strange*.006)return null; const pool=DREAMS.filter(q=>R.p.some(p=>p[0]===q[0])); if(!pool.length)return null; const q=L.pick(pool,r); return {id:q[0],text:q[1],nerve:P[q[0]].s>=8?-6:5,odd:P[q[0]].s>=8}; }

  // ---- mornings ------------------------------------------------------------------------
  L.mornings.push(()=>{ const d=D(), r=L.rng(L.hash(S.seed,'decor',S.day));
    // the carter has been
    const due=d.orders.filter(o=>o[2]<=S.day); if(due.length){ d.orders=d.orders.filter(o=>o[2]>S.day); for(const o of due){ if(/^[wfc]:/.test(o[0]))d.store[o[0]]=(d.store[o[0]]||0)+1; else keep(o[0],o[1]); } d.came=S.day; L.note('The carter has been: '+L.listing([...new Set(due.map(o=>/^[wfc]:/.test(o[0])?finName(o[0][0],o[0].slice(2)):a_(nameOf(o[0],o[1]))))].slice(0,3))+(due.length>3?' and more':'')+(S.home?', in crates by your door.':', left at the Wayhouse until you have a door.')); }
    for(const key in d.rooms){ const R=d.rooms[key], home=key.split('/')[0]; if(!S.deeds[home]){ delete d.rooms[key]; continue; } if(!Array.isArray(R.p))R.p=[];
      // green things drink, and clocks run down. State: bit 0 snuffed or stopped, bits 1 to 7 how grown, bits 8 to 15 days dry or days since winding.
      for(const p of R.p){ const q=P[p[0]]; if(!q)continue; if(q.grows){ let g=p[6]>>1&127, dry=(p[6]>>8&255)+(key.endsWith('garden')&&r()<.5?0:1); if(dry<=3)g=Math.min(100,g+9); else if(dry>6)g=Math.max(0,g-14); p[6]=(g<<1)|(Math.min(20,dry)<<8); } if(q.clock===1&&!(p[6]&1)){ const run=(p[6]>>8&255)+1; p[6]=run>=6?1:run<<8; } }
      if(S.home===home&&!key.includes('/'))for(const p of R.p)if(P[p[0]]?.odd==='chair'&&r()<.6)wander(space(key),R,p,r); }
    // let with the furniture in it
    let let_=0; for(const k in S.deeds)if(S.deeds[k].mode==='let'&&room(k)){ const j=judge(k); let_+=L.property.rentOf(k)*(j.comfort+j.taste)/200*.35; } if(let_>=1){ L.earn(let_,'property'); L.note('Furnished rooms brought '+L.money(let_)+' over the rent.'); }
    fairMorning(); if(!S.home)return; const j=S.deeds[S.home]&&room(S.home)?judge(S.home):null; if(!j)return;
    if(S.flags.slept===S.day-1||S.flags.sleptHome===S.day){ const q=dream(room(S.home),j,L.hash(S.seed,'dream',S.day)); if(q){ L.nerve(q.nerve); if(q.odd)L.taint(.4); L.note(q.text); d.dreamt=S.day; } } });
  // The other chair, on its own time.
  function wander(sp,R,p,r){ const i=R.p.indexOf(p); for(let k=0;k<24;k++){ const at=[p[0],Math.round((r()*2-1)*(sp.w/2-.4)*100),Math.round((r()*2-1)*(sp.d/2-.4)*100),Math.floor(r()*24)*15,p[4],0,p[6]]; if(!fits(sp,R.p,at,i)){ R.p[i]=at; return true; } } return false; }

  // ---- the Open Doors: one house from each ward, every fortnight ------------------------
  const FAIR=14, OPEN=[10,11], RIVALS=[['Dame Hespera Coil','salon','Eastreach'],['Lord Ambrose Fenwright','citadel','Citadel Ward'],['Old Bosun Tarrow','river','The Outer Gates'],['Professor Quillon Mudge','scholar','East Wall'],['The Widow Ashgrove','unquiet','Old Vaneth'],['Brother Tancred','vestry','North Ward'],['Marta and Pell Hobday','cottage','Lower Vaneth'],['Guildmaster Orne','burgher','Cinder Market'],['Nib Sallow','trade','Westreach'],['Countess Lavinia Prowse','folly','South Road']];
  const phase=(day=S.day)=>{ const k=day%FAIR; return k===8||k===9?'soon':OPEN.includes(k)?'open':k===12?'judged':''; }, fairNo=(day=S.day)=>Math.floor(day/FAIR);
  function rivals(no=fairNo()){ const r=L.rng(L.hash(S.seed,'fair',no)), left=RIVALS.slice(), out=[]; while(out.length<4&&left.length){ const [name,style,ward]=left.splice(Math.floor(r()*left.length),1)[0]; const seed=L.hash(S.seed,'rival',no,name), cells=W.list.filter(d=>d.kind==='cell'&&d.ward===ward&&!d.venue&&!d.grand&&!S.deeds[d.key]), dd=cells.length?cells[L.hash(seed,'door')%cells.length]:null; const big=['salon','citadel','burgher','folly'].includes(style); const sp={key:'rival',w:big?9.4:7.4,d:big?7.8:6.2,h:big?3.3:2.9}; out.push({name,style,ward,seed,sp,door:dd?dd.key:null,skip:Math.max(.02,.42-L.rank()*.05-no*.03)}); } return out; }
  const rivalRoom=q=>q.R||(q.R=compose(q.sp,q.style,q.seed,{skip:q.skip})), rivalScore=q=>{ if(!q.sc){ const s_=score(q.sp,rivalRoom(q),{}); q.sc=s_; q.total=Math.round(s_.taste*.55+s_.comfort*.45+Math.min(12,s_.strange*.12)); } return q.total; };
  const prize=n_=>Math.round([220,90,40][n_]*(1+L.rank()*.5));
  function enterFair(){ const d=D(); if(!S.home||!room(S.home)||!['soon','open'].includes(phase()))return false; d.fair={no:fairNo(),key:S.home}; return true; }
  function fairMorning(){ const d=D(), k=S.day%FAIR; if(k===8&&S.home&&room(S.home))L.note('The Open Doors are in two days: the best house in Vaneth, one from each ward that will admit to having one. Put your own name down from the Home page of your ledger.'); if(k===OPEN[0])L.note('The Open Doors. '+L.listing(rivals().map(q=>q.name))+' have a ribbon on the door and will let anybody in. Ribbons are on the map.'); if(k!==12)return; const no=fairNo(), list=rivals(no).map(q=>({name:q.name,ward:q.ward,total:rivalScore(q)})); const mine=d.fair&&d.fair.no===no&&S.deeds[d.fair.key]&&room(d.fair.key)?judge(d.fair.key):null; if(mine)list.push({name:'you',ward:W.door(d.fair.key).ward,total:mine.total,you:true}); list.sort((a,b)=>b.total-a.total); d.last={no,list:list.map(q=>[q.name,q.ward,q.total])}; d.fair=null; const at=list.findIndex(q=>q.you);
    if(at<0){ L.note('The Open Doors went to '+list[0].name+' of '+list[0].ward+'.'); return; } if(at<3)L.earn(prize(at),'prize'); L.say_.raise(list[at].ward,[14,7,4,1,0][at]||0); if(at===0){ d.won++; L.note('Your house won the Open Doors. '+L.money(prize(0))+', a rosette, and three people going through your cupboards.'); } else L.note('The Open Doors went to '+list[0].name+'. Your house came '+['','second','third','fourth','last'][at]+(at<3?': '+L.money(prize(at)):'')+'.'); }

  // ---- other people's rooms, for money ----------------------------------------------------
  // Somebody wants a room done. The budget is theirs, the taste is yours, and the brief is
  // read back to you line by line with a tick or without one.
  const has=(R,f)=>R.p.filter(p=>P[p[0]]&&f(P[p[0]],p)).length, dyed=(R,k)=>R.p.filter(p=>look(p[0],p[4]||0).dye===k).length;
  const BRIEFS={
    lodger:{who:'has a room to let and nobody to let it to',ask:'Make it look as though somebody could be happy in it. Not actually. Look as though.',pay:46,lines:(r)=>[['bed','A bed',R=>has(R,q=>q.bed)>=1],['two','Two places to sit',R=>has(R,q=>q.seat)>=2],['warm','A fire or a stove',R=>has(R,q=>q.fire)>=1],['c','Comfort of 34 or more',(R,s_)=>s_.comfort>=34],['rug','Something underfoot',R=>has(R,q=>q.stands==='r')>=1]],mul:1},
    mother:{who:'has a mother coming to stay',ask:'It must look very well, and she must not want to stop. Both. I cannot stress “both”.',pay:64,lines:(r)=>[['t','Taste of 32 or more',(R,s_)=>s_.taste>=32],['cold','Comfort under 40',(R,s_)=>s_.comfort<40],['bed','A bed no better than a cot or a plank',R=>has(R,q=>q.bed)>=1&&!has(R,q=>q.bed>2)],['art','Two things on the walls to be improved by',R=>has(R,q=>q.stands==='w'&&!q.hole&&!q.drape)>=2],['chair','One chair, facing the wall',(R,s_)=>s_.facts.some(f=>f.k==='facewall')]],mul:1.5},
    haunt:{who:'has a tenant who will not leave',ask:'Nothing illegal. Only I should like him to lie awake.',pay:70,lines:(r)=>[['s','Strangeness of 42 or more',(R,s_)=>s_.strange>=42],['bed','A bed for him to lie awake in',R=>has(R,q=>q.bed)>=1],['mirror','A mirror that looks at the bed',(R,s_)=>s_.facts.some(f=>f.k==='bedmirror')],['dim','No more than two lights',R=>has(R,(q,p)=>q.lit&&!(p[6]&1))<=2]],mul:1.4,night:1},
    colour:{who:'has fallen in love with a colour',ask:'I saw it on somebody’s sleeve. I want to live in it.',pay:58,lines:(r)=>{ const k=Math.floor(r()*DYES.length); return [['dye','Five things in '+DYES[k],R=>dyed(R,k)>=5],['wall','Walls that do not fight it',R=>{ const f=finOf('w',R.w); return !f.dyed||!clash(f.dye,k); }],['only','Nothing that clashes',(R,s_)=>!s_.facts.some(f=>f.k==='clash')],['bed','A bed',R=>has(R,q=>q.bed)>=1],['t','Taste of 30 or more',(R,s_)=>s_.taste>=30]]; },mul:1.3},
    shrine:{who:'has been told that he is modest',ask:'Tasteful. My portrait, naturally. And somewhere for people to sit and look at it.',pay:80,lines:(r)=>[['face','A portrait, at the height of a face',(R,s_)=>s_.facts.some(f=>f.k==='hung'&&P[R.p[f.of[0]][0]].art==='face')],['pair','A matching pair of something either side of it, or of the fire',(R,s_)=>s_.facts.some(f=>f.k==='pair')],['seats','Three places to sit',R=>has(R,q=>q.seat)>=3],['t','Taste of 42 or more',(R,s_)=>s_.taste>=42]],mul:2},
    study:{who:'intends to finish a book',ask:'I only need the right room. Then it will come. It has always been the room.',pay:62,lines:(r)=>[['desk','A desk, with a chair at it',(R,s_)=>s_.facts.some(f=>f.k==='table'&&R.p[f.of[0]][0]==='desk')],['books','Two bookcases',R=>has(R,q=>q.id==='bookcase')>=2],['light','A lamp or candles on the desk',R=>R.p.some(p=>{ const q=P[p[0]]; if(q.stands!=='t'||!q.lit)return false; return R.p.some(o=>o[0]==='desk'&&Math.hypot(o[1]-p[1],o[2]-p[2])<75); })],['fire','A fire',R=>has(R,q=>q.fire)>=1],['wall','Panelling, or paper with some weight to it',R=>['oakpanel','damask','stripe','hide','leaves'].includes(finOf('w',R.w).id)]],mul:1.7}
  };
  const CLIENTS=['Mistress Avice Thornbury','Corwin Pask','Goodwife Henbane','Mr Ludo Ferrant','The younger Miss Sorrel','Emeric Vantongeren','Captain Isbell Roe','Old Mr Tansy','Philippa Grout','Father’s cousin Wilf'];
  function offersFor(day=S.day){ const r=L.rng(L.hash(S.seed,'briefs',Math.floor(day/2))), ks=Object.keys(BRIEFS), out=[]; for(let i=0;i<2;i++){ const k=ks.splice(Math.floor(r()*ks.length),1)[0], B=BRIEFS[k], big=r()<.35; const seed=L.hash(S.seed,'brief',day>>1,i); out.push({id:k+'.'+(day>>1)+'.'+i,k,name:CLIENTS[L.hash(seed)%CLIENTS.length],seed,w:big?7.4:6,d:big?6.2:5.4,h:2.9,budget:Math.round((big?620:440)*B.mul*(B.pay>70?1.1:1)),pay:Math.round(B.pay*(1+L.rank()*.5)*(big?1.25:1))}); } return out.filter(q=>!(D().donec||[]).includes(q.id)); }
  const linesOf=c=>BRIEFS[c.k].lines(L.rng(c.seed));
  function takeBrief(id){ const d=D(), c=offersFor().find(q=>q.id===id); if(!c||d.comm)return false; const sp={key:'client',w:c.w,d:c.d,h:c.h}; d.comm={...c,until:S.day+3,spent:0,R:{p:compose(sp,'bare0',c.seed).p.filter(p=>P[p[0]].hole),w:'lime:5',f:'boards',c:'beams'}}; return true; }
  const commSpent=c=>{ let v=0; for(const p of c.R.p)v+=P[p[0]].price; for(const k of ['w','f','c'])v+=finOf(k,c.R[k]).price; v-=c.base||0; return v; };
  function readBrief(c){ const sp={key:'client',w:c.w,d:c.d,h:c.h}, sc=score(sp,c.R,{}), lines=linesOf(c).map(([k,t_,f])=>{ let y=false; try{ y=!!f(c.R,sc); }catch{} return [t_,y]; }), spent=commSpent(c); return {sc,lines,spent,over:spent>c.budget,share:lines.filter(q=>q[1]).length/lines.length}; }
  // Paid by the line, with something over for spending less than they feared.
  function showBrief(){ const d=D(), c=d.comm; if(!c)return null; const q=readBrief(c); let k=q.share; if(q.over)k*=Math.max(.2,1-(q.spent-c.budget)/c.budget*1.5); const pay=Math.round(c.pay*k*(q.share===1?1.25:1)+(q.share===1&&!q.over?(c.budget-q.spent)*.06:0)); (d.donec||(d.donec=[])).push(c.id); if(d.donec.length>12)d.donec.shift(); d.comm=null; if(pay)L.earn(pay,'commission'); if(q.share===1&&!q.over)d.done++; return {...q,pay,c}; }

  // ---- a few dozen very short books ----------------------------------------------------------
  const BOOKS=[['On Doors','A door is a wall that has been talked round. Never trust one that opens before you have finished knocking.'],['The Drover’s Heaven','There is a road. It goes downhill. The beasts know the way, and no one is waiting at the end of it with a book.'],['Household Hints for the Recently Dead','Sit down slowly. Do not mention the light. If food has no taste, add salt; if salt has no taste, tell someone.'],['A Short History of the Outer Wall','They built it to keep something out. The records do not say what. The records were kept outside.'],['Eel','Eel. Eel, eel. Then a net, and after that no more eel.'],['The Sorrows of a Lamplighter, Vol. IX','I lit the last one on Tallow Row and went home. In the night it went out. I knew it would. I lit it anyway. See Vols. I to VIII.'],['Manners at Table','Do not point with the fork. Do not point with the fish. If the fish points, leave.'],['Saint Orrel, a Life','He gave away his coat, his boots and his house, and then other people’s, and that was when they began to call him a saint.'],['What the Well Said','“Deeper,” it said. It says that to everybody.'],['The Ledger of a Small Shop','One candle. One candle. Half a candle, on account. She has not been in since. I have kept her half.'],['A Child’s First Grave','G is for Grave. It is a bed with no morning. H is for Hat.'],['Twelve Ways to Boil a Turnip','1. Boil it. For the other eleven the author wishes to apologise.'],['The Locksmith’s Daughter','He taught her every lock in the city. When she left, he knew exactly how.'],['Tide Tables for a City with No Sea','High: never. Low: never. The publishers thank subscribers for their patience.'],['Of Beetles','Of all the creatures it is the only one that walks as though it had been told to wait.'],['The Man Who Paid','He paid. It was a different man who had owed. Neither of them ever found out, and only one was happy.'],['Notes Toward a Better Soup','Less.'],['The Second Moon','It is smaller because it is further off. It is further off because of something that the first one said.'],['An Honest Merchant','(The pages are blank. There is a price inside the cover, crossed out, and a higher one.)'],['Dreams, and What They Cost','To dream of teeth: money. To dream of money: teeth. To dream of the Assay: they know.'],['The Quiet Tenant','He never complained, never made a noise, and paid on the day. In the spring we opened the room.'],['Instructions for the Bell','Ring it when they are born, ring it when they wed, ring it when they die. If it rings between times, do not go up.'],['Rope','A rope is only a string that people have started to rely on.'],['Cooking for One','Take half of everything. It will still be too much.'],['The Last Horse in Lower Vaneth','She pulled the coal, and then the coal men, and then for a while only her own shadow. Everybody took their hats off.'],['On Being Followed','Walk faster. If the steps go faster, stop. If the steps do not stop, they were yours, and you have been followed by your own boots all your life.'],['Letters to a Landlord','Sir, the roof. Sir, further to the roof. Sir, there is no further roof.'],['A Garden in Winter','Everything that is going to live is pretending. It is a discipline.'],['The Fisher’s Apology','I did not mean the big one. I meant any of the others. He came up looking so tired.'],['Rules of Nine Stones','Place a stone. Regret it. The first player to say so has lost.'],['A Spell Against Damp','It does not work, but it is long, and the reading of it warms the hands.'],['The Clerk Who Counted the Dead','He was off by one. He looked for the mistake for years. It was very patient with him.'],['Chairs I Have Known','The one at my mother’s. The one outside the door while they decided. This one.'],['How to Leave a Party','Early.'],['The Weather, Collected','Rain. Rain with reasons. Rain. A dry hour, in which my brother was born. Rain.'],['The Black Psalm, Abridged','Although.']];
  // ---- what the needle says
  const MOTTOES=['BLESS THIS HOUSE AND WHO EVER IS IN THE WALL','HOME IS WHERE THEY SEND THE BILL','I AM SEVEN AND I HAVE RUN OUT OF BLUE','THE KETTLE KNOWS','TRUST IN BREAD','WE ARE ALL VERY TIRED','WIPE YOUR FEET WIPE YOUR FEET','MOTHER SAID A BIRD. IT IS A BIRD.','THERE WERE SIX OF US WHEN I STARTED THIS'];
  // ---- a chair, over the shoulder. What can be carried out of somebody else's house.
  const CARRY={stool:[0,5],chair:[0,7],side:[0,8],stick:[0,2],mirror:[0,3],rag:[0,4],trunk:[.8,11],rocker:[.8,12],wallclock:[1,6],stand:[1,9],armchair:[1.1,15],smallart:[1,3],mantelclock:[1.2,4],longclock:[1.4,17],carpet:[1.4,14],globe:[1.5,12],crystal:[2,13]};
  for(const id in CARRY)L.ITEMS['f_'+id]={id:'f_'+id,name:P[id].name+', carried',cat:'loot',base:Math.max(4,Math.round(P[id].price*.7)),wt:CARRY[id][1],text:'Heavy, and plainly somebody’s. Take it home and it is yours.',piece:id};
  const carried=()=>Object.keys(S.sat).filter(k=>L.ITEMS[k]?.piece);
  // Which of their things is worth the stairs: settled for the week, like the drawers.
  function takeable(k,e){ const d=W.door(k), w=L.wardOf(d.ward).wealth*(d.grand?1.8:1), pool=Object.keys(CARRY).filter(id=>CARRY[id][0]<=w), r=L.rng(L.hash(S.seed,'chair',k,e)); const got=[]; for(let i=0;i<2&&pool.length;i++)got.push(pool.splice(Math.floor(r()**.7*pool.length),1)[0]); return got; }
  // Set down inside your own door, it is furniture again.
  function setDown(){ const out=[]; for(const k of carried()){ const id=L.ITEMS[k].piece; let n_=L.count(k); while(n_-->0){ L.take(k); keep(id,0); out.push(id); } } return out; }

  L.marks.LIST.push(['sit','Somewhere to sit','Put ten things of your own in a room',()=>Object.keys(S.decor?.rooms||{}).some(k=>S.decor.rooms[k].p.filter(p=>!P[p[0]]?.fixed).length>=10&&(S.decor.n||0)>=4),30],['spoons','Four spoons','Have Ysolde Teasle think well of your house',()=>(S.decor?.best||0)>=4,400],['doorsopen','Best in Vaneth','Win the Open Doors',()=>(S.decor?.won||0)>=1,300],['rooms','A good deal of room','Knock through to three more rooms',()=>Object.values(S.decor?.ext||{}).some(e=>e.length>=3),200],['briefs','To order','Give five clients everything they asked for',()=>(S.decor?.done||0)>=5,350],['tune','Something for the box','Play eight notes that nobody asked for',()=>(S.decor?.tune||[]).length>=8,15]);
  return {P,IDS,SOLD,CATS,TRADES,WOODS,DYES,METALS,STONES,WALLS,FLOORS,CEILS,FIN,FIN_NAME,FIN_SOLD,EXT,SETS,SET_NEED,STYLES,BRIEFS,BOOKS,MOTTOES,TEASLE,SPOONS,NO,CARRY,BODY,WALLS4,
    finOf,finName,ways,look,nextLook,nameOf,a_,space,box,local,inside,corners,meet,flat,solid,lanes,walk,under,fits,snap,roof,score,word,clash,D,room,roomsOf,extsOf,open,fixtures,stow,drop,tag,untag,keep,takeOut,crates,price,finPrice,order,orderFin,back,sellPiece,stock,finStock,recipe,timber,canMake,make,extPrice,knock,judge,worthOf,pack,place,compose,remarks,spoonsOf,guest,dream,wander,phase,fairNo,rivals,rivalRoom,rivalScore,prize,enterFair,offersFor,linesOf,takeBrief,commSpent,readBrief,showBrief,carried,takeable,setDown};
})();
