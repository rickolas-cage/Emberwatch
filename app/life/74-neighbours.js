// Shared tables and the things people carry. Keep the record with the life,
// including attempts that failed. A new day starts at the Working Watch.
L.FRESH.neighbours={invite:null,ate:0,credit:0,pockets:{},gifts:[],kept:{},sold:{},meals:{}};
L.neighbours=(()=>{
  const tables={
    keg:{dish:'Onion broth in a bread heel',food:'bread',line:'“Varn saves the heel for whoever comes last. My father used to walk very slowly down that street.”',answer:'Save the heel for the next arrival',end:'You push the heel to the end of the bench. A wet sleeve reaches out of the steam.'},
    south:{dish:'Carters’ pie',food:'onions',line:'“Prue has had a whole pie under that cloth since noon. The last coach broke a wheel out by the gate.”',answer:'Wrap two slices for the driver',end:'Prue writes the coach number on the paper. The gravy gets there first.'},
    finch:{dish:'Pear and rye cakes',food:'rye',line:'“Oriel taught me to draw a bird in the flour. The little one who washes up wants to learn.”',answer:'Give up your seat for a lesson',end:'A row of white birds walks up the counter. The last one has boots.'},
    way:{dish:'Salt fish and potato soup',food:'saltfish',line:'“Dorrit puts a pebble in the pot for every door that wants a bowl. Count the stones. We’re one short.”',answer:'Fill the last bowl from yours',end:'Dorrit fishes out the last stone. She slips it into your hand, warm from the soup.'},
    drove:{dish:'Fire-roasted onions in cider',food:'cider',line:'“Hanne pours the last cup for the night herder. He has never once made it in before the bell.”',answer:'Take the last cup out to the rail',end:'A gloved hand takes the cup. A minute later it comes back with a little horse carved into the handle.'}
  };
  const stories={
    bread:'I kept some of my mother’s starter. Walk past my window on baking day and you’ll know just how her house smelled.',
    rain:'There’s a spot under the west wall where the rain hits seven different roofs. Close your eyes and you’ve got an orchestra.',
    money:'I like the old coins. See the little boat? If the sail is on the left, a man at Southgate will give you two for it.',
    graves:'I take charcoal and paper to the old stones. You’d be surprised how many people wanted a picture of their dog on there.',
    music:'My sister whistles through the gap in her teeth. We used to get into concerts for half price if she promised she wouldn’t.',
    cats:'There’s a cat who rides the flour cart. Black when she gets on at the mill. White by the time she gets off.',
    law:'I once saw a watchman fine himself for leaving a gate open. Made his partner sign as witness.',
    beetles:'You can tell a good racer by the way it hates a straight line. Give it a bend to think about and it flies.',
    water:'Drop a leaf in the brook above the mill. I know every shortcut down that bank. The leaf still wins.',
    gossip:'Six people told me I was getting married last spring. Three different weddings. I went to every one.',
    kin:'We mark the children’s heights on the door. My brother took the whole thing with him when he moved.',
    work:'I like that first hour when the tools are all where you left them. I get up early so I have it to myself.',
    books:'I buy the ones with writing in the margins. Two stories for the price of one.',
    bells:'There’s a little bell on the ridge that rings after the others stop. You hear it best from the north gate.',
    roads:'I keep a map of all the places where you can sit down on the road to the mill. I’m adding a page for shade.',
    moon:'My father said the moon followed our cart to keep us safe. I still give it a wave when I get home.'
  };
  const tokens=[
    ['a brass thimble','“My mother tapped it on the table when she wanted quiet. Never had to do it twice.”'],
    ['a little glass rook','“My brother still owes me the rest of the set.”'],
    ['a silver ferry token','“It was the last boat across before they built the bridge. I was born halfway over.”'],
    ['a copper locket','“That dog lived to nineteen. Not a day of it did he come when called.”'],
    ['a watch with one hand','“My old man took the minute hand off the day he retired.”'],
    ['a pearl shirt stud','“I wore that to my wedding. The shirt went to pay for supper.”']
  ];
  const state=()=>S.neighbours;
  const adult=n=>!!n&&!S.hollow[n]&&!L.soc.who(n).young;
  const table=n=>Object.keys(tables)[L.hash(n,'table')%5];
  const token=n=>tokens[L.hash(n,'keepsake')%tokens.length];
  const price=n=>18+L.hash(n,'offer')%20;
  const eligible=n=>adult(n)&&state().pockets[n]!==S.day;
  const missing=n=>!!(state().kept[n]||state().sold[n]);
  const available=n=>adult(n)&&!missing(n)&&L.standing(n)>-15;
  function invite(n){
    const s=state();
    if(!available(n)||s.invite||s.ate===S.day)return false;
    if(!S.met[n]?.day){
      (S.met[n]??={}).day=S.day;
      L.like(n,2,'met');
    }
    s.invite={name:n,id:table(n),due:S.day+1};
    L.note(n+' saved you a place for supper. Check Work in the ledger.');
    return true;
  }
  function supper(id,share){
    const s=state(),q=s.invite,t=tables[id];
    if(!q||q.id!==id||q.due<S.day||s.ate===S.day||!available(q.name)||!L.take(t.food))return false;
    s.invite=null; s.ate=S.day;
    const n=q.name;
    s.meals[n]=(s.meals[n]||0)+1;
    S.belly=Math.min(100,S.belly+(share?24:48)*(L.graft('gullet')?.5:1));
    L.nerve(share?14:8);
    L.like(n,share?12:6,share?'shareplate':'supper');
    if(share){ L.likeKin(n,3); s.credit=S.day+1; }
    const j=L.soc.knows(n,'love0')?(L.soc.knows(n,'love1')?(s.meals[n]-1)%2:1):0;
    L.soc.know(n,'love'+j);
    const topic=L.soc.who(n).loves[j];
    const end=share?t.end:'You stay until the last chair goes up on the counter.';
    L.note('Supper with '+n+'. '+(share?'A bowl is paid for tomorrow at any common table.':'You ate your fill.'));
    return end+' '+L.soc.first(n)+' leans closer. “'+stories[topic]+'”';
  }
  function bowl(){
    const s=state();
    if(s.credit!==S.day||s.ate===S.day||s.invite)return false;
    s.credit=0; s.ate=S.day; S.belly=Math.min(100,S.belly+(L.graft('gullet')?18:36)); L.nerve(6); return true;
  }
  // The purse and the keepsake compete for the same opportunity.
  function reach(n,kind,chance,wealth,random=Math.random){
    const s=state();
    if(!eligible(n)||!['coin','token','leave'].includes(kind)||kind==='token'&&missing(n))return null;
    if(kind==='leave'&&!L.pay(5,'gift'))return null;
    s.pockets[n]=S.day;
    if(kind==='leave'){ s.gifts.push(n); L.nerve(4); return 'left'; }
    if(random()>=chance){
      L.like(n,-28,'pocket'); L.likeKin(n,-6); S.bounty+=8;
      if(s.invite?.name===n){ s.invite=null; L.note(n+' withdrew the supper invitation.'); }
      return 'caught';
    }
    L.market.act('theft',.3);
    if(kind==='token'){
      s.kept[n]=S.day;
      L.note('You have '+n+'’s keepsake. Return it in person or sell it to Mother Sump.');
      return 'taken';
    }
    const coin=Math.round((2+random()*11)*wealth);
    L.earn(coin,'theft');
    let extra='';
    if(random()<.24){
      const id=L.pick(['ring','bandage','violet','emberleaf','goldwatch','cider'].slice(0,wealth>1.1?6:4),random);
      if(L.give(id))extra=' and '+L.item(id).name;
    }
    return L.money(coin)+extra+', still warm.';
  }
  function settle(n,sell){
    const s=state();
    if(!s.kept[n])return false;
    delete s.kept[n];
    if(sell){
      s.sold[n]=S.day;
      L.earn(price(n),'theft');
      if(s.invite?.name===n)s.invite=null;
      L.note('Mother Sump bought '+n+'’s keepsake. Their place at supper stays empty.');
    }else{
      L.like(n,-4,'returned');
      L.note('You gave '+n+' their keepsake back.');
    }
    return true;
  }
  function repay(n){
    if(!state().sold[n]||!L.pay(price(n)+8,'restitution'))return false;
    delete state().sold[n]; L.like(n,-9,'repaid'); return true;
  }
  L.mornings.push(()=>{
    const s=state(),q=s.invite;
    s.pockets={};
    for(const n of s.gifts) L.soc.remember(n,'foundcoin');
    if(s.gifts.length)L.note('Word goes round of cinders sewn into coat linings. Nobody knows who put them there.');
    s.gifts=[];
    if(q&&q.due<S.day){
      s.invite=null; L.like(q.name,-5,'coldplate'); L.note(q.name+' waited for supper. The kitchen has closed.');
    }
    if(s.credit===S.day)L.note('Someone paid for your bowl at any common table today.');
  });
  return {tables,stories,state,table,token,price,eligible,missing,available,invite,supper,bowl,reach,settle,repay};
})();
