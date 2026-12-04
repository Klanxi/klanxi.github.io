'use strict';
globalThis.PlushCore=(function createCore(){
  const N=13, rooms=["food","bath","play","sleep","garden"], sizes=[[233,369],[235,369],[216,383],[233,365],[237,360],[237,352],[251,353],[231,340],[244,350],[266,346],[425,375],[291,374],[306,392]];
  const valid=i=>Number.isInteger(i)&&i>=0&&i<N, clamp=(v,a,b,d=a)=>(typeof v==="number"||typeof v==="string"&&v.trim()!=="")&&Number.isFinite(Number(v))?Math.max(a,Math.min(b,Number(v))):d;
  const int=(v,a,b,d=a)=>Math.round(clamp(v,a,b,d));
  const care=(c={},legacy=false)=>{if(!c||typeof c!=="object"||Array.isArray(c))c={};const flag=v=>v===true||(legacy&&v===1);const foam=int(legacy?Math.ceil(Number(c.foam||0)/8):c.foam,0,3);return {foam,wet:flag(c.wet)||foam>0,clean:flag(c.clean)&&foam===0,washed:foam===0&&flag(c.wet)&&(typeof c.washed==="boolean"?c.washed:flag(c.clean)),asleep:flag(c.asleep)&&!flag(c.wet)&&foam===0,covered:flag(c.covered)&&flag(c.asleep)&&!flag(c.wet)&&foam===0,cleanliness:int(c.cleanliness,0,3,flag(c.clean)?3:Math.min(3,foam)),restReward:flag(c.restReward)}};
  const normalize=(s={},legacy=false)=>{
    if(!s||typeof s!=="object")s={};
    const active=valid(s.active)?s.active:valid(s.pet)?s.pet:0;
    const candidates=Array.isArray(s.party)?s.party:Array.isArray(s.friends)?s.friends:[];
    const party=[...new Set([...(legacy?[active,...candidates]:candidates),active].filter(valid))].slice(0,3);
    if(!party.includes(active))party[party.length-1]=active;
    return {version:1,active,party,room:rooms.includes(s.room)?s.room:"food",lang:["ru","en","ro"].includes(s.lang)?s.lang:"ru",sound:s.sound!==false,voice:s.voice!==false,effects:s.effects!==false,music:s.music===true,faceMotion:s.faceMotion===true,volumes:Object.fromEntries(Object.entries({sound:65,voice:80,effects:45,music:22}).map(([k,d])=>[k,int(s.volumes?.[k],0,100,d)])),dark:legacy?!!s.care?.[active]?.dark:!!s.dark,
      care:Array.from({length:N},(_,i)=>{const c=care(s.care?.[i]||{},legacy);if(s.room==="bath"&&party.includes(i)){c.asleep=false;c.covered=false}return c}),
      stats:Array.from({length:N},(_,i)=>Array.from({length:4},(_,j)=>int(s.stats?.[i]?.[j],0,100,60))),
      styles:Array.from({length:N},(_,i)=>({shirt:int(s.styles?.[i]?.shirt,0,9),hat:int(s.styles?.[i]?.hat,0,7),blanket:int(s.styles?.[i]?.blanket,0,7),shirtFit:Array.from({length:10},(_,j)=>j?int(s.styles?.[i]?.shirtFit?.[j],-2,2,0):0)})),
      decor:Object.fromEntries(rooms.map(r=>[r,int(s.decor?.[r],0,5)])),prep:Array.from({length:N},(_,i)=>int(s.prep?.[i],0,2)),cups:Array.from({length:N},(_,i)=>s.cups?.[i]===true),beds:Array.from({length:N},(_,i)=>int(s.beds?.[i],0,3)),bathLevel:int(s.bathLevel,0,3)>0?3:0,tap:s.room==="bath"&&s.tap===true,plant:int(s.plant,0,3)>=2?3:int(s.plant,0,1),meals:Array.from({length:N},(_,i)=>int(s.meals?.[i],0,2,0)),drinks:Array.from({length:N},(_,i)=>int(s.drinks?.[i],0,1,0)),joy:Array.from({length:N},(_,i)=>int(s.joy?.[i],0,2,0)),games:Array.from({length:N},(_,i)=>({round:int(s.games?.[i]?.round,0,100000),wins:int(s.games?.[i]?.wins,0,100000)})),activities:Array.from({length:N},(_,i)=>globalThis.PlushGames?.normalizeBook(s.activities?.[i],i)??{}),stars:int(s.stars,0,100000)};
  };
  const allowed={food:["eat","drink","prepare","serve","pour","tidy"],bath:["water","soap","rinse","dry","brush","duck","tap","fill","drain","bubble"],play:["ball","dance","hug","blocks","train","car","piano","drum","balloon","draw"],sleep:["bed","cover","wake","light","bedStyle","story"],garden:["flower","butterfly","ball","hug","swing","sand","slide","plant","grow","harvest","picnic","walk"]};
  // Item ids are validated by the reducer; action ids remain valid for older callers.
  const itemDefs={
    apple:["food","eat",10],banana:["food","eat",12],berry:["food","eat",8],carrot:["food","eat",10],bread:["food","eat",12],cheese:["food","eat",14],porridge:["food","eat",16],cookie:["food","eat",8],juice:["food","drink",10],milk:["food","drink",12],tea:["food","drink",8],
    cutFruit:["food","prepare"],mixFruit:["food","prepare"],fruitBowl:["food","serve"],jug:["food","pour"],cup:["food","drink",8],spoon:["food","eat",12],dishes:["food","tidy"],
    faucet:["bath","tap"],tubFill:["bath","fill"],tubDrain:["bath","drain"],shampoo:["bath","soap"],sponge:["bath","soap"],shower:["bath","rinse"],towel:["bath","dry"],hairdryer:["bath","dry"],comb:["bath","brush"],bubbles:["bath","bubble"]
  };
  function actionFor(room,id){if(!rooms.includes(room)||typeof id!=="string")return null;const def=Object.prototype.hasOwnProperty.call(itemDefs,id)?itemDefs[id]:null;return def?(def[0]===room?def[1]:null):allowed[room]?.includes(id)||id==="wake"?id:null}
  function gameTarget(round,pet){return (round+pet*2)%3}
  function reduce(current,action){
    const s=normalize(current),a=action||{},i=valid(a.pet)?a.pet:s.active, c=s.care[i], fail=event=>({state:current,event,changed:false,performed:false,pet:i}), ok=event=>({state:s,event,changed:true,performed:true,pet:i}), add=(j,n)=>s.stats[i][j]=Math.min(100,s.stats[i][j]+n);
    if(a.type==="room"){if(!rooms.includes(a.room))return fail("invalid");if(s.room==="bath"&&a.room!=="bath")s.tap=false;s.room=a.room;if(a.wake===true&&s.room!=="sleep"){for(const j of s.party){const c=s.care[j];if(c.asleep){c.asleep=false;c.covered=false;c.restReward=false;s.meals[j]=0;s.drinks[j]=0}}s.dark=false}if(s.room==="bath")for(const j of s.party){s.care[j].asleep=false;s.care[j].covered=false;s.care[j].restReward=false}return ok("room")}
    if(a.type==="lang"){if(!["ru","en","ro"].includes(a.lang))return fail("invalid");s.lang=a.lang;return ok("lang")}
    if(a.type==="toggle"){if(!["sound","voice","effects","music","faceMotion"].includes(a.key))return fail("invalid");s[a.key]=!s[a.key];return ok("toggle")}
    if(a.type==="volume"){if(!["sound","voice","effects","music"].includes(a.key)||!Number.isInteger(a.value)||a.value<0||a.value>100)return fail("invalid");s.volumes[a.key]=a.value;return ok("volume")}
    if(a.type==="join"){if(!valid(a.pet))return fail("invalid");if(s.party.includes(i)){s.active=i;return ok("select")}if(s.party.length===3)return fail("full");s.party.push(i);s.active=i;if(s.room==="bath"){s.care[i].asleep=false;s.care[i].covered=false;s.care[i].restReward=false}return ok("join")}
    if(a.type==="leave"){if(!valid(a.pet)||!s.party.includes(i)||s.party.length===1)return fail("keep");s.party=s.party.filter(p=>p!==i);if(s.active===i)s.active=s.party[0];return ok("leave")}
    if((a.pet!==undefined&&!valid(a.pet))||!s.party.includes(i))return fail("invalid");
    s.active=i;
    if(a.type==="select")return ok(c.asleep?"sleeping":"select");
    if(a.type==="mini"){const G=globalThis.PlushGames;if(s.room!=="play"||c.asleep||!G||!G.ids.includes(a.game))return fail("invalid");const result=G.move(a.game,i,s.activities[i][a.game],a.turn,a.choice);if(!result)return fail("invalid");s.activities[i][a.game]=result.state;if(result.won){s.stars=Math.min(100000,s.stars+1);add(2,6)}return {...ok(result.event),performed:result.good}}
    if(a.type==="match"){if(s.room!=="play"||c.asleep||!Number.isInteger(a.choice)||a.choice<0||a.choice>2||a.round!==s.games[i].round)return fail("invalid");const g=s.games[i];if(a.choice!==gameTarget(g.round,i))return {...ok("tryAgain"),performed:false};if(g.round>=100000)return fail("invalid");g.round++;g.wins=Math.min(100000,g.wins+1);s.stars=Math.min(100000,s.stars+1);add(2,6);return ok("matchWin")}
    if(a.type==="fitShirt"){const shirt=s.styles[i].shirt;if(!shirt||!Number.isInteger(a.value)||a.value< -2||a.value>2)return fail("invalid");s.styles[i].shirtFit[shirt]=a.value;return ok("fitShirt")}
    if(a.type==="outfit"){if(!["shirt","hat","blanket"].includes(a.key)||!Number.isInteger(a.value)||a.value<0||a.value>{shirt:9,hat:7,blanket:7}[a.key])return fail("invalid");s.styles[i][a.key]=a.value;return ok("dress")}
    const id=a.type==="act"&&typeof a.id==="string"?actionFor(s.room,a.id):null;if(!id)return fail("invalid");
    const deny=event=>({...ok(event),performed:false});const star=()=>s.stars=Math.min(100000,s.stars+1),joy=()=>{s.joy[i]++;if(s.joy[i]===3){s.joy[i]=0;star()}};
    if(c.asleep&&id!=="wake"&&!["light","tap","fill","drain","tidy","bedStyle","story","plant","grow","harvest","prepare","pour"].includes(id)&&!(s.room==="sleep"&&id==="cover"))return deny("sleeping");
    switch(id){
      case"eat":if(s.meals[i]>=2)return deny("sated");s.meals[i]++;add(0,itemDefs[a.id]?.[2]??12);star();return ok(id);
      case"drink":if(s.drinks[i]>=1)return deny("quenched");if(a.id==="cup"){if(!s.cups[i])return deny("needPour");s.cups[i]=false}s.drinks[i]=1;add(0,itemDefs[a.id]?.[2]??12);star();return ok(id);
      case"prepare":if(s.prep[i]>=2)return deny("readyServe");if(a.id==="mixFruit"&&s.prep[i]===0)return deny("needCut");if(a.id==="cutFruit"&&s.prep[i]===1)return deny("needMix");s.prep[i]++;return ok(s.prep[i]===2?"readyServe":"prepare");
      case"serve":if(s.prep[i]!==2)return deny("needPrepare");if(s.meals[i]>=2)return deny("sated");s.prep[i]=0;s.meals[i]++;add(0,18);star();return ok("eat");
      case"pour":if(s.cups[i])return deny("cupFull");s.cups[i]=true;return ok("pour");
      case"tidy":s.cups[i]=false;return ok("tidy");
      case"tap":s.tap=!s.tap;if(s.tap)s.bathLevel=3;return ok(s.tap?"tapOn":"tapOff");
      case"fill":if(s.bathLevel===3)return deny("tubFull");s.bathLevel=3;s.tap=false;return ok("fill");
      case"drain":s.bathLevel=0;s.tap=false;return ok("drain");
      case"water":if(!c.wet){c.washed=false;c.cleanliness=0}c.wet=true;return ok("water");
      case"soap":case"bubble":if(!c.wet&&!s.bathLevel&&!s.tap)return deny("needWater");if(!c.wet)c.cleanliness=0;c.wet=true;c.foam=Math.min(3,c.foam+1);c.cleanliness=Math.min(3,c.cleanliness+1);c.clean=false;c.washed=false;return ok(id);
      case"rinse":if(!c.wet)c.cleanliness=0;c.wet=true;c.cleanliness=Math.min(3,c.cleanliness+1);c.foam=0;c.clean=c.cleanliness===3;c.washed=c.cleanliness>0;return ok(c.clean?"rinsed":"rinse");
      case"dry":if(!c.wet)return deny("alreadyDry");if(c.foam)return deny("needRinse");c.foam=0;c.wet=false;c.clean=c.cleanliness===3;add(1,c.cleanliness?25:5);c.washed=false;star();return ok("dry");
      case"brush":if(c.wet||c.foam)return deny(c.foam?"needRinse":"needDry");add(1,8);return ok("brush");
      case"bed":if(c.asleep)return deny("sleeping");if(c.foam)return deny("needRinse");if(c.wet)return deny("needDry");c.asleep=true;c.covered=false;c.restReward=false;add(3,12);return ok("bed");
      case"cover":if(!c.asleep)return deny("needBed");c.covered=!c.covered;if(c.covered&&!c.restReward){star();c.restReward=true}return ok(c.covered?"cover":"uncover");
      case"wake":if(!c.asleep)return deny("awake");c.asleep=false;c.covered=false;c.restReward=false;if(!s.party.some(j=>s.care[j].asleep))s.dark=false;add(3,10);s.meals[i]=0;s.drinks[i]=0;return ok("wake");
      case"light":s.dark=!s.dark;return ok("light");
      case"story":return ok("story");
      case"bedStyle":if(c.asleep)return deny("sleeping");s.beds[i]=(s.beds[i]+1)%4;return ok("bedStyle");
      case"plant":if(s.plant!==0)return deny("alreadyPlant");s.plant=1;return ok("plant");
      case"grow":if(s.plant===0)return deny("needPlant");if(s.plant===3)return deny("readyHarvest");s.plant=3;return ok("readyHarvest");
      case"harvest":if(s.plant!==3)return deny(s.plant?"needGrow":"needPlant");s.plant=0;add(2,12);s.stars=Math.min(100000,s.stars+1);return ok("harvest");
      case"picnic":add(0,10);add(2,5);joy();return ok("eat");
      default:add(2,8);if(s.room==="play"||s.room==="garden")joy();return ok(id);
    }
  }
  function layout(width,height,party,topAllowance=0){
    const w=Math.max(1,width),h=Math.max(1,height), gap=12,pad=16,ratio=party.map(i=>sizes[i][0]/sizes[i][1]);
    const maxH=Math.max(40,Math.min(340,(h-72)/(1+Math.max(0,Math.min(.17,Number(topAllowance)||0))))),minH=Math.min(maxH,party.length>1?190:220);
    const fit=(w-pad*2-gap*(party.length-1))/ratio.reduce((a,b)=>a+b,0);
    const petHeight=Math.min(maxH,Math.max(minH,fit));
    const widths=ratio.map(r=>r*petHeight),stageWidth=Math.max(w,pad*2+gap*(party.length-1)+widths.reduce((a,b)=>a+b,0));
    return {petHeight,widths,stageWidth,gap,pad};
  }
  return {N,rooms,sizes,normalize,reduce,layout,allowed,itemDefs,actionFor,gameTarget};
})();
