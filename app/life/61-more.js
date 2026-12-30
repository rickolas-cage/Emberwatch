// ---- the second drawer: weapons, masks, things from the kettle, beetles ----------------
// dmg: what one ordinary swing takes. reach: metres. secs: from one swing to the
// next. stag: how much of their balance it takes. guard: the share of a blow it
// stops when you hold it up. tire: the wind it costs you. wide: how far to each
// side it catches (radians). chain: three swings, l r o t u for from the right,
// from the left, overhead, straight and upward. full: what a swing held back to
// the end is worth. sort: how a body takes it.
L.ARMS={
  fists:     {name:'bare hands',        dmg:7,  reach:1.9,secs:.40,noise:.25,stag:.7, guard:.35,tire:7, wide:.42,chain:'lru',charge:'u',full:2.4,sort:'blunt'},
  cudgel:    {name:'cudgel',            dmg:13, reach:2.2,secs:.60,noise:.4, stag:1.1,guard:.65,tire:11,wide:.6, chain:'lro',charge:'o',full:2.3,sort:'blunt',wt:2, price:18, sold:['saddler','ironmonger'],text:'Ash, with a nail through it that is probably decorative.'},
  cleaver:   {name:'butcher’s cleaver', dmg:15, reach:2.0,secs:.47,noise:.4, stag:.7, guard:.5, tire:10,wide:.55,chain:'rlo',charge:'o',full:2.4,sort:'cut',bleed:3.2,wt:2, price:52, sold:['ironmonger'],cuts:true,text:'Quick, and what it opens stays open. Opens a body neatly enough for the Assay.'},
  boathook:  {name:'boat hook',         dmg:17, reach:3.2,secs:.74,noise:.45,stag:.9, guard:.6, tire:12,wide:.3, chain:'ttr',charge:'t',full:2.0,sort:'pierce',hooks:true,wt:3, price:74, sold:['saddler'],text:'Keeps things at the distance you would like them at. Held back first, it fetches them.'},
  halberd:   {name:'Northwatch halberd',dmg:27, reach:3.2,secs:.98,noise:.6, stag:1.7,guard:.85,tire:18,wide:1.1,chain:'lrt',charge:'l',full:2.1,sort:'cut',wt:5, price:240,sold:[],hot:true,text:'Goes through everybody standing in front of you. They count these. They will notice.'},
  bellhammer:{name:'bell-founder’s hammer',dmg:42,reach:2.5,secs:1.16,noise:1,stag:3.2,guard:.75,tire:24,wide:.6,chain:'lro',charge:'o',full:1.9,sort:'blunt',rings:true,wt:6,price:900,sold:[],text:'It hums before it lands. The Toller does not like the sound. Held back first, it puts the whole room on the floor.'},
  handbow:   {name:'hand crossbow',     dmg:34, reach:1.7,secs:1.7,noise:.35,stag:1.8,guard:.3, tire:3, wide:.3, chain:'t',  charge:'t',full:1,  sort:'pierce',shoots:'bolt',wt:3,price:165,sold:['ironmonger'],text:'One bolt at a time, and a while to think between them. Most bolts can be pulled out again.'},
  plumb:     {name:'crooked plumb',     dmg:10, reach:7,  secs:.96,noise:.3, stag:.9, guard:.3, tire:16,wide:.3, chain:'ttt',charge:'t',full:1.4,sort:'blunt',falls:true,wt:2,price:560,sold:['bookseller'],text:'A mason’s plumb line that has stopped agreeing about down. It leans toward whatever wishes you harm. Held back first, it settles the matter of which way they fall.'}
};
for(const id in L.ARMS)if(id!=='fists'){ L.TOOLS[id]={...L.ARMS[id],single:true}; L.ITEMS[id]={...L.TOOLS[id],id,cat:'tool',base:L.ARMS[id].price}; }
// What can be thrown, and what the crossbow eats.
Object.assign(L.TOOLS,{
  throwknife: {name:'throwing knife',wt:.3,price:7,sold:['ironmonger','saddler'],text:'K throws one at whatever is too far off to kick. Walk over it to have it back.'},
  bolt:       {name:'crossbow bolt', wt:.1,price:3,sold:['ironmonger'],text:'Short, square and not much to look at, from this end.'},
  emptybottle:{name:'empty bottle',  wt:.4,price:1,sold:[],text:'K throws it. It has stopped being any use for anything else.'}
});
for(const id of ['throwknife','bolt','emptybottle'])L.ITEMS[id]={...L.TOOLS[id],id,cat:'tool',base:L.TOOLS[id].price};
// Worn one at a time. heat: how much of a crime sticks to you.
L.MASKS={
  ragmask: {name:'rag mask',        price:14, sold:['draper'],     heat:.6, text:'Half of what you do goes down as somebody else. Nobody trusts it by day.'},
  mothmask:{name:'moth mask',       price:120,sold:['draper'],     heat:.8,quiet:.68,text:'Grey felt. Your steps go somewhere else.'},
  saint:   {name:'saint’s face',    price:210,sold:['bookseller'], heat:1, like:1.6,text:'Gilt and serene. People tell it things.'},
  pigmask: {name:'pig’s face',      price:160,sold:[],heat:.75,fear:true,text:'Cutthroats remember an appointment. So does everyone.'},
  visor:   {name:'constable’s visor',price:200,sold:[],heat:1,watch:true,hot:true,text:'The Northwatch nod to you, until you give them a reason.'},
  bellmask:{name:'little bell mask',price:700,sold:[],heat:.7,toll:true,text:'The Toller takes you for something it has already done.'}
};
for(const id in L.MASKS)L.ITEMS[id]={wt:.3,...L.MASKS[id],id,cat:'mask',base:L.MASKS[id].price};
// What a kettle will do. of: what goes in. known: written on the inside of every lid.
L.BREWS={
  redmend:  {name:'red mend',         base:46, of:{cider:1,o_liver:1},          known:true,text:'Sixty blood, at once, and the taste of a gate.'},
  courage:  {name:'false courage',    base:58, of:{cider:1,amber:1},            known:true,text:'All your nerve back. For a while none of it can be taken.',secs:75},
  sootsoap: {name:'soot soap',        base:34, of:{tallow:1,lampoil:1},         known:true,text:'Washes off taint, and a good part of what the ward was saying.'},
  marshfire:{name:'bottle of marsh fire',base:52,of:{lampoil:1,mercury:1},      text:'Throw it. Everything near where it lands regrets it.'},
  catfoot:  {name:'cat-foot',         base:64, of:{lampeel:1,emberleaf:1},      text:'You make no sound at all.',secs:70},
  owlwater: {name:'owl water',        base:72, of:{glasspike:1,honey:1},        text:'The dark turns out to have been full of things.',secs:180},
  vitriol:  {name:'phial of vitriol', base:95, of:{mercury:1,oathnail:1},       text:'Eats one lock, quietly, whatever the lock thought of itself.'},
  hawker:   {name:'hawker’s gargle',  base:80, of:{honey:1,o_tongue:1},         text:'Until the next bell you sell a tenth dearer.'},
  deadmans: {name:'dead man’s cup',   base:150,of:{violet:1,o_heart:1},         text:'The Toller counts you as done for the night.',secs:170}
};
for(const id in L.BREWS)L.ITEMS[id]={wt:.4,...L.BREWS[id],id,cat:'brew'};
Object.assign(L.CATS,{mask:'Masks',brew:'From the kettle'});
// Rings, plates and pages that only turn up underneath.
Object.assign(L.RELICS,{});
const DEEP={
  wetpage:   {name:'wet page',            base:26, wt:.1,cat:'relic',text:'A receipt for the kettle, if you can read it.'},
  bellshard: {name:'shard of bell metal', base:74, wt:1, cat:'relic',text:'Warm, and slightly flat.'},
  drownedcoin:{name:'drowned crown',      base:52, wt:.1,cat:'relic',text:'Money, once. The Scriptorium still calls it that.'},
  underlily: {name:'lily that grew without light',base:140,wt:.2,cat:'relic',text:'It turns to face you.'},
  kingtooth: {name:'king’s tooth',        base:390,wt:.1,cat:'relic',text:'There was a king. He is mostly down there.'}
};
for(const id in DEEP)L.ITEMS[id]={...DEEP[id],id};
L.DEEP=DEEP;
// What house things can be added to a home.
Object.assign(L.property.UPGRADES,{
  kettle: {name:'Kettle and hook',    price:130, text:'Two things go in. Something else comes out.'},
  cabinet:{name:'Glass cabinet',      price:240, text:'Shows what you have found. The Scriptorium pays to have it looked at.'},
  hutch:  {name:'Beetle hutch',       price:95,  text:'Room for three racers and their opinions.'}
});
