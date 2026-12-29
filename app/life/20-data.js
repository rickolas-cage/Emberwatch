// ---- what there is to buy, catch, dig up, cut out and be talked into ------------
// base: the price it drifts round. vol: a night's swing, as a share of it.
// wt: how much of what you can carry it takes. hot: a stranger with one of these
// has to explain it. eat/nerve/blood: what using one does.
L.GOODS={
  // the grocers and bakers
  rye:      {name:'sack of rye',       cat:'food',   base:7,   vol:.14, wt:3},
  bread:    {name:'loaf of bread',     cat:'food',   base:3,   vol:.08, wt:.5, eat:26},
  onions:   {name:'string of onions',  cat:'food',   base:4,   vol:.16, wt:1,  eat:14},
  saltfish: {name:'salt fish',         cat:'food',   base:8,   vol:.13, wt:1,  eat:32},
  cheese:   {name:'wheel of cheese',   cat:'food',   base:15,  vol:.10, wt:2,  eat:60},
  cider:    {name:'flask of cider',    cat:'food',   base:6,   vol:.10, wt:1,  eat:6, nerve:14},
  honey:    {name:'crock of honey',    cat:'food',   base:26,  vol:.15, wt:1,  eat:24, nerve:8},
  // the chandlers
  tallow:   {name:'tallow candles',    cat:'light',  base:6,   vol:.12, wt:1},
  beeswax:  {name:'beeswax tapers',    cat:'light',  base:21,  vol:.16, wt:1},
  lampoil:  {name:'can of lamp oil',   cat:'light',  base:13,  vol:.18, wt:2},
  // the drapers
  wool:     {name:'bolt of wool',      cat:'cloth',  base:18,  vol:.12, wt:3},
  dyecloth: {name:'dyed cloth',        cat:'cloth',  base:44,  vol:.15, wt:2},
  silk:     {name:'length of silk',    cat:'cloth',  base:118, vol:.19, wt:1},
  // the ironmongers
  nails:    {name:'keg of nails',      cat:'iron',   base:11,  vol:.11, wt:3},
  hinges:   {name:'pair of hinges',    cat:'iron',   base:23,  vol:.12, wt:2},
  plate:    {name:'breastplate',       cat:'iron',   base:92,  vol:.16, wt:5},
  // the saddlers
  hide:     {name:'cured hide',        cat:'leather',base:16,  vol:.14, wt:3},
  harness:  {name:'harness',           cat:'leather',base:58,  vol:.13, wt:4},
  // the booksellers
  psalter:  {name:'copied psalter',    cat:'book',   base:34,  vol:.11, wt:1},
  atlas:    {name:'atlas of the walls',cat:'book',   base:105, vol:.15, wt:2},
  // the apothecaries
  violet:   {name:'violet draught',    cat:'physic', base:28,  vol:.17, wt:.5, use:'violet'},
  amber:    {name:'amber salts',       cat:'physic', base:36,  vol:.17, wt:.5, use:'amber', nerve:38},
  mercury:  {name:'phial of mercury',  cat:'physic', base:74,  vol:.24, wt:1},
  // what is not sold over any counter
  moonmilk: {name:'jar of moonmilk',   cat:'contraband',base:170,vol:.32,wt:1,hot:true,nerve:70},
  belldust: {name:'twist of bell dust',cat:'contraband',base:88, vol:.36,wt:.3,hot:true},
  banned:   {name:'burned book',       cat:'contraband',base:240,vol:.27,wt:1,hot:true,use:'banned'},
  // your own growing
  greenleaf:{name:'green emberleaf',   cat:'leaf',   base:9,   vol:.12, wt:.3},
  emberleaf:{name:'cured emberleaf',   cat:'leaf',   base:27,  vol:.15, wt:.2, nerve:22},
  rosin:    {name:'puck of rosin',     cat:'leaf',   base:96,  vol:.19, wt:.1, nerve:55}
};
L.CATS={food:'Provisions',light:'Candles and oil',cloth:'Cloth',iron:'Iron',leather:'Leather',book:'Books',physic:'Physic',contraband:'Under the counter',leaf:'Emberleaf',fish:'Fish',relic:'Relics',organ:'Organs',loot:'Household goods',tool:'Tools',jar:'Jars'};
// Which counter deals in what. Every shop in the city belongs to one of these.
L.SHOP_GOODS={
  baker:['bread','rye','honey'], grocer:['onions','saltfish','cheese','cider','rye','bread'], chandler:['tallow','beeswax','lampoil'],
  draper:['wool','dyecloth','silk'], ironmonger:['nails','hinges','plate'], saddler:['hide','harness'],
  bookseller:['psalter','atlas'], apothecary:['violet','amber','mercury']
};
L.TOOLS={
  picks:   {name:'lock pick',      wt:.1, price:4,  sold:['ironmonger'], text:'Bends in a cheap lock, snaps in a good one.'},
  spade:   {name:'spade',          wt:4,  price:22, sold:['ironmonger'], single:true, text:'For gardens, if anyone asks.'},
  rod:     {name:'fishing rod',    wt:2,  price:16, sold:['grocer','ironmonger'], single:true, text:'Ash and gut. It has caught things before you.'},
  bait:    {name:'tin of bait',    wt:.2, price:2,  sold:['grocer'], text:'Still moving.'},
  goodrod: {name:'whalebone rod',  wt:2,  price:190,sold:['saddler'], single:true, text:'Bends double and does not mind.'},
  belljar: {name:'bell jar',       wt:2,  price:0,  sold:[], text:'It rings on its own when somebody says a name near it.'},
  seed:    {name:'emberleaf seed', wt:.1, price:7,  sold:['apothecary','grocer'], text:'Wants a pot, a roof and three days.'},
  lantern: {name:'dark lantern',   wt:1,  price:46, sold:['chandler'], single:true, text:'Shutters down to a thread. You are harder to see with it.'},
  crowbar: {name:'crowbar',        wt:3,  price:38, sold:['ironmonger'], single:true, text:'Opens any door once, and tells the street.'},
  bandage: {name:'clean linen',    wt:.2, price:8,  sold:['apothecary','draper'], blood:30, text:'Stops most of it.'},
  satchel: {name:'drover’s pack',  wt:0,  price:85, sold:['saddler'], single:true, text:'Eight more stone on your back.'}
};
// Household goods: what a drawer has in it. tier is the wealth it needs.
L.LOOT={
  spoons:  {name:'set of spoons',       base:9,   wt:1,  tier:0},
  candlestick:{name:'brass candlestick',base:15,  wt:2,  tier:0},
  shawl:   {name:'good shawl',          base:12,  wt:1,  tier:0},
  boots:   {name:'Sunday boots',        base:16,  wt:2,  tier:0},
  toy:     {name:'painted wooden horse',base:7,   wt:1,  tier:0, taint:1},
  jarcoins:{name:'jar of small coins',  base:22,  wt:1,  tier:0, coin:true},
  teaset:  {name:'chipped tea set',     base:24,  wt:3,  tier:1},
  clock:   {name:'mantel clock',        base:48,  wt:3,  tier:1},
  fiddle:  {name:'fiddle in its case',  base:56,  wt:3,  tier:1},
  ring:    {name:'wedding ring',        base:64,  wt:.1, tier:1, taint:2},
  portrait:{name:'small portrait',      base:72,  wt:2,  tier:1, taint:1},
  decanter:{name:'cut-glass decanter',  base:80,  wt:2,  tier:2},
  musicbox:{name:'music box',           base:112, wt:1,  tier:2},
  furcollar:{name:'fur collar',         base:130, wt:1,  tier:2},
  goldwatch:{name:'gold watch',         base:185, wt:.3, tier:2},
  necklace:{name:'garnet necklace',     base:260, wt:.2, tier:3},
  deedbox: {name:'locked deed box',     base:320, wt:4,  tier:3},
  reliquary:{name:'family reliquary',   base:430, wt:3,  tier:3, taint:3}
};
// waters: where it bites. watch: when, if it is fussy. fight: how hard it pulls.
L.FISH={
  mudgudgeon:{name:'mud gudgeon',     base:3,  wt:.5, water:['pond','brook','well'],odds:30,fight:.5},
  brookling: {name:'brookling',       base:5,  wt:.5, water:['brook','falls'],odds:26,fight:.7},
  foxperch:  {name:'fox perch',       base:8,  wt:1,  water:['pond','brook'],odds:20,fight:.9},
  lampeel:   {name:'lamp eel',        base:14, wt:1,  water:['pond','well','mere'],odds:13,fight:1.2,watch:['still','ember']},
  oathcarp:  {name:'oath carp',       base:17, wt:2,  water:['mere'],odds:22,fight:1.1},
  glasspike: {name:'glass pike',      base:29, wt:3,  water:['pond','brook'],odds:7,fight:1.7},
  fallsalmon:{name:'falls salmon',    base:26, wt:3,  water:['falls'],odds:20,fight:1.6},
  bellfish:  {name:'bellfish',        base:41, wt:2,  water:['well','mere'],odds:6,fight:1.3,watch:['still']},
  drownedcrown:{name:'crowned bream', base:52, wt:3,  water:['mere','pond'],odds:4,fight:1.8},
  whiteblind:{name:'white blindfish', base:52, wt:1,  water:['well'],odds:4,fight:1.4},
  moonsturgeon:{name:'moon sturgeon', base:120,wt:6,  water:['falls','mere'],odds:2.4,fight:2.5,watch:['still','ember']},
  wellmother:{name:'the Well Mother', base:640,wt:8,  water:['well'],odds:.35,fight:3.3,watch:['still'],one:true},
  // and what is not a fish
  boot:      {name:'drowned boot',    base:1,  wt:1,  water:['pond','brook','well','mere'],odds:10,fight:.3,junk:true},
  purse:     {name:'wet purse',       base:19, wt:.5, water:['well','mere'],odds:3,fight:.3,junk:true},
  hand:      {name:'somebody’s hand', base:22, wt:1,  water:['mere','falls'],odds:2,fight:.3,junk:true,organ:'hand'}
};
L.WATERS={pond:'Foxglove Pond',brook:'the brook',falls:'the Veilscar pools',mere:'the Rain Oath mere',well:'the market well'};
L.RELICS={
  toothchain:{name:'chain of teeth',      base:34,  wt:.5, odds:26},
  oathnail:  {name:'oath nail',           base:42,  wt:.3, odds:24},
  blackcandle:{name:'candle that will not light',base:58,wt:.5,odds:18},
  saintfinger:{name:'saint’s finger',     base:88,  wt:.3, odds:14},
  coffinplate:{name:'silver coffin plate',base:104, wt:2,  odds:11},
  veil:      {name:'burial veil',         base:135, wt:.5, odds:8},
  bonepipe:  {name:'bone pipe',           base:160, wt:.5, odds:7},
  bladehilt: {name:'oathblade hilt',      base:210, wt:3,  odds:5},
  hourglass: {name:'hourglass, running up',base:330,wt:2,  odds:3},
  blackpsalm:{name:'the black psalm',     base:460, wt:1,  odds:1.8},
  firstbell: {name:'clapper of the first bell',base:900,wt:7,odds:.6}
};
L.ORGANS={
  teeth:  {name:'jaw of teeth',   base:13, wt:.5,odds:30},
  hand:   {name:'hand',           base:24, wt:1, odds:22},
  liver:  {name:'liver',          base:31, wt:1, odds:18},
  lungs:  {name:'pair of lungs',  base:44, wt:2, odds:14},
  eyes:   {name:'pair of eyes',   base:62, wt:.3,odds:10},
  tongue: {name:'tongue',         base:70, wt:.3,odds:8},
  heart:  {name:'heart',          base:96, wt:1, odds:6},
  spine:  {name:'spine',          base:140,wt:4, odds:3},
  second: {name:'second heart',   base:380,wt:1, odds:.5}
};
// Everything that can sit in a satchel, under one roof.
L.ITEMS={};
for(const [cat,table] of [[null,L.GOODS],['tool',L.TOOLS],['loot',L.LOOT],['fish',L.FISH],['relic',L.RELICS],['organ',L.ORGANS]])
  for(const id in table){ const row=table[id]; L.ITEMS[(cat==='organ'?'o_':'')+id]={...row,id:(cat==='organ'?'o_':'')+id,cat:cat||row.cat,base:row.base??row.price}; }
L.item=id=>L.ITEMS[id];

// The guilds sell shares in themselves. Each is moved by what the city does, and
// a good part of what the city does is you.
// tie: categories whose price moves it. act: the player's doings that move it.
L.SCRIP={
  LAMP:{name:'Lamplighters’ Hall',     base:42, vol:.10,div:.012,tie:{light:.5},act:{toll:-.05,snuff:-.02}},
  ASSY:{name:'The Cold Assay',         base:120,vol:.09,div:.010,tie:{organ:.4,physic:.3},act:{death:.05,graft:.03,organ:.01}},
  KEG: {name:'Cinder and Keg Company', base:26, vol:.12,div:.016,tie:{food:.4},act:{drink:.01}},
  FERR:{name:'Ferrier’s Yard',         base:58, vol:.12,div:.012,tie:{leather:.5,iron:.3},act:{smuggle:.03}},
  FORG:{name:'Westreach Forges',       base:74, vol:.13,div:.012,tie:{iron:.7},act:{}},
  BELL:{name:'Cathedral of Hours',     base:210,vol:.05,div:.008,tie:{light:.2},act:{grave:-.02,tithe:.01}},
  SCRP:{name:'Eastwall Scriptorium',   base:95, vol:.11,div:.009,tie:{book:.6,relic:.3},act:{relic:.02}},
  NWCH:{name:'Northwatch Guild',       base:64, vol:.11,div:.011,tie:{},act:{theft:.022,arrest:-.03,toll:.03}},
  SEXT:{name:'Sextons’ Union',         base:18, vol:.22,div:.0,  tie:{relic:.6},act:{grave:.04}},
  FOXG:{name:'Foxglove Fishers',       base:12, vol:.24,div:.006,tie:{fish:.9},act:{fish:.006}},
  RAIN:{name:'Rain Oath Assurance',    base:33, vol:.30,div:.0,  tie:{},act:{toll:-.06,theft:-.02,death:-.03}},
  HALL:{name:'Great Hall bonds',       base:500,vol:.02,div:.011,tie:{},act:{}}
};
// wealth: what a door there costs and what is behind it. pay: what its people
// will give for a thing. cheap/dear: the goods it makes and the goods it lacks.
L.WARDS={
  'Citadel Ward':     {wealth:2.1,cheap:[],dear:['food','cloth','fish','physic'],watch:1.5},
  'Cinder Market':    {wealth:1.5,cheap:['food','light'],dear:['relic','iron'],watch:1.25},
  'North Ward':       {wealth:1.2,cheap:['food'],dear:['light','cloth'],watch:1},
  'Old Vaneth':       {wealth:1.05,cheap:['light'],dear:['leather','food'],watch:1},
  'East Wall':        {wealth:1.15,cheap:['book'],dear:['food','light'],watch:1},
  'Eastreach':        {wealth:1.25,cheap:['physic','cloth'],dear:['iron','leather'],watch:1.05},
  'The New North':    {wealth:.95,cheap:['food'],dear:['iron','physic'],watch:.85},
  'South Road':       {wealth:.9, cheap:['leather'],dear:['book','light'],watch:.85},
  'West Wall':        {wealth:.85,cheap:['iron'],dear:['food','cloth'],watch:.8},
  'The Gates':        {wealth:.9, cheap:['leather'],dear:['cloth','physic'],watch:1.1},
  'Underwall':        {wealth:.72,cheap:['cloth'],dear:['light','physic'],watch:.65},
  'Westreach':        {wealth:.8, cheap:['iron','light'],dear:['food','physic'],watch:.75},
  'Lower Vaneth':     {wealth:.6, cheap:['iron','physic'],dear:['food','book'],watch:.5},
  'The Long Southing':{wealth:.8, cheap:['leather','food'],dear:['book','cloth'],watch:.7},
  'The Outer Gates':  {wealth:.7, cheap:['leather'],dear:['light'],watch:.9}
};
L.wardOf=name=>L.WARDS[name]||{wealth:.7,cheap:[],dear:[],watch:.4};

// ---- graftings ------------------------------------------------------------------
// One to a slot. strange: how far you are from what your mother would know.
L.GRAFTS={
  lanterneyes:{slot:'eyes', name:'Lantern Eyes', price:520, organs:{o_eyes:2},strange:18,
    good:'You see people through walls, lit like windows.', bad:'Anyone who meets your eyes in the open remembers you, and some run.'},
  gravesight:{slot:'eyes', name:'Sexton’s Eyes', price:340, organs:{o_eyes:1,saintfinger:1},strange:12,
    good:'Every grave shows you what it holds before you dig.', bad:'The living look half gone already. Talk soothes your nerve no longer.'},
  bellear:{slot:'ears', name:'Bell Ear', price:430, organs:{o_spine:1},strange:10,
    good:'You hear tomorrow’s bell faintly: one true price each morning, and which way the Toller walks.', bad:'Every bell costs you nerve.'},
  mothlegs:{slot:'legs', name:'Moth Legs', price:760, organs:{o_lungs:1,o_spine:1},strange:20,
    good:'You jump like something thrown. Roofs are a road.', bad:'You weigh nothing. You carry a third less.'},
  houndlegs:{slot:'legs', name:'Courser Shanks', price:610, organs:{o_heart:1,o_hand:1},strange:14,
    good:'Your breath outlasts any watchman’s, and you run a fifth faster.', bad:'You are always hungry.'},
  widowhands:{slot:'hands',name:'Widow’s Hands', price:480, organs:{o_hand:2},strange:12,
    good:'Locks give after half the work, and drawers open without a sound.', bad:'Coins stick to them. You lose a tenth on anything you sell.'},
  thirdhand:{slot:'hands', name:'A Third Hand', price:690, organs:{o_hand:3,o_spine:1},strange:22,
    good:'It takes things from pockets while the other two gesture.', bad:'It takes things from shops too, whether you asked or not.'},
  tongue:{slot:'mouth', name:'Hawker’s Tongue', price:560, organs:{o_tongue:2},strange:10,
    good:'You buy a tenth cheaper and sell a tenth dearer.', bad:'It lies on its own. Friendship comes at half pace.'},
  gullet:{slot:'mouth', name:'Purse Gullet', price:390, organs:{o_liver:2},strange:16,
    good:'Swallow it: hot goods in your gullet are never found on you, and you carry ten more.', bad:'It eats. Food does half as much.'},
  coldskin:{slot:'skin', name:'Cold Skin', price:640, organs:{o_liver:1,veil:1},strange:16,
    good:'Stand still in the dark and nobody can swear you were there.', bad:'Fires do not warm you and sleep mends only half your blood.'},
  boneplate:{slot:'skin', name:'Plate Ribs', price:720, organs:{o_spine:2},strange:14,
    good:'Forty more blood, and falls do nothing.', bad:'You sound like a drawer of knives. Every step is louder.'},
  secondheart:{slot:'chest',name:'Second Heart', price:1900,organs:{o_second:1},strange:24,
    good:'The first time each day you would die, you do not.', bad:'It has opinions. Your nerve drains at night.'},
  bellows:{slot:'chest',name:'Drowned Lungs', price:350, organs:{o_lungs:2},strange:10,
    good:'You do not tire in water, and the fish come to look.', bad:'Dry air scratches. Smoke gives you half.'},
  borrowed:{slot:'shadow',name:'Borrowed Shadow', price:1250,organs:{bonepipe:1,o_heart:1},strange:26,
    good:'The Toller counts you as already taken until you run.', bad:'Lamps gutter near you. In the cathedral it stands up and leaves.'},
  debtknot:{slot:'shadow',name:'Debt Knot', price:210, organs:{oathnail:3},strange:8,
    good:'What you owe grows at half the rate.', bad:'The Assay always knows where you are, and so do its friends.'}
};
L.SLOTS={eyes:'Eyes',ears:'Ears',mouth:'Mouth',hands:'Hands',legs:'Legs',skin:'Skin',chest:'Chest',shadow:'Shadow'};

// ---- runes and what they say ------------------------------------------------------
// Twelve signs, cut where somebody hoped they would be missed.
L.RUNES={
  ash:   {name:'Ash',   sign:'ᚨ',clue:'On the old floor of the Fallen Hall, where the ash is sifted.'},
  water: {name:'Water', sign:'ᛚ',clue:'Behind Foxglove water, on the bank the track does not reach.'},
  stone: {name:'Stone', sign:'ᛋ',clue:'Among the ten standing stones. One of them was cut twice.'},
  hour:  {name:'Hour',  sign:'ᛃ',clue:'At the cathedral, on the side the votive light does not fall.'},
  oath:  {name:'Oath',  sign:'ᛟ',clue:'At the Rain Oath, near the knight who does not get up.'},
  blade: {name:'Blade', sign:'ᛏ',clue:'In the Oathfield, below the angel.'},
  lamp:  {name:'Lamp',  sign:'ᚲ',clue:'In the Lantern Grove, under the oldest lantern.'},
  sky:   {name:'Sky',   sign:'ᛇ',clue:'On the Skywatch knoll, where the armillary points.'},
  door:  {name:'Door',  sign:'ᛞ',clue:'By the mausoleum door that is barred from the inside.'},
  hunger:{name:'Hunger',sign:'ᚺ',clue:'At the market well, but only through the Still Hours.',watch:'still'},
  name:  {name:'Name',  sign:'ᚾ',clue:'On the south road marker, among the names that were removed.'},
  road:  {name:'Road',  sign:'ᚱ',clue:'At the works anvil in the west, on the face nobody strikes.'}
};
// Spoken in any order. nerve: what saying it costs.
L.SPELLS={
  hush:    {name:'Hush',          runes:['stone','water'], nerve:16,secs:25,text:'For a while nothing you do makes a sound.'},
  unlatch: {name:'Unlatch',       runes:['door','blade'],  nerve:20,text:'The nearest lock remembers being open.'},
  lull:    {name:'Lull',          runes:['hour','water'],  nerve:22,text:'Everyone near sleeps, and nobody dreams of you.'},
  veil:    {name:'Veil',          runes:['ash','lamp'],    nerve:26,secs:20,text:'Eyes slide off you like rain.'},
  exhume:  {name:'Exhume',        runes:['ash','name'],    nerve:24,text:'The earth hands up what it was given.'},
  shoal:   {name:'Shoal',         runes:['water','hunger'],nerve:14,secs:70,text:'Whatever is down there comes up to look.'},
  homeward:{name:'Homeward',      runes:['road','door'],   nerve:30,text:'The street folds and you are on your own step.'},
  slag:    {name:'Slag Coin',     runes:['ash','hunger'],  nerve:34,text:'A purse of cinders that are only cinders until the next bell.'},
  tollback:{name:'Answer the Bell',runes:['hour','oath'],  nerve:40,text:'You ring back. It stops to listen, a long way off.'},
  sunder:  {name:'Sunder',        runes:['blade','stone'], nerve:24,text:'Throws down whoever is in front of you.'},
  portent: {name:'Portent',       runes:['sky','hour'],    nerve:28,text:'Three of tomorrow’s prices, read off the underside of the moon.'},
  turnbell:{name:'Turn the Bell', runes:['hour','sky','oath'],nerve:60,text:'The watch ends now, because you said so.'},
  unname:  {name:'Unname',        runes:['name','hunger','ash'],nerve:50,text:'A ward forgets what it had against you.'}
};
