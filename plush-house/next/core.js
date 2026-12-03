'use strict';
globalThis.PlushCore=(function createCore(){
  const N=13, rooms=["food","bath","play","sleep","garden"], sizes=[[233,369],[235,369],[216,383],[233,365],[237,360],[237,352],[251,353],[231,340],[244,350],[266,346],[425,375],[291,374],[306,392]];
  const valid=i=>Number.isInteger(i)&&i>=0&&i<N, clamp=(v,a,b,d=a)=>(typeof v==="number"||typeof v==="string"&&v.trim()!=="")&&Number.isFinite(Number(v))?Math.max(a,Math.min(b,Number(v))):d;
  const int=(v,a,b,d=a)=>Math.round(clamp(v,a,b,d));
  const care=(c={},legacy=false)=>{const foam=int(legacy?Math.ceil(Number(c.foam||0)/8):c.foam,0,3);return {foam,wet:!!c.wet||foam>0,clean:!!c.clean&&foam===0,asleep:!!c.asleep,covered:!!c.covered}};
  const normalize=(s={},legacy=false)=>{
    if(!s||typeof s!=="object")s={};
    const active=valid(s.active)?s.active:valid(s.pet)?s.pet:0;
    const candidates=Array.isArray(s.party)?s.party:Array.isArray(s.friends)?s.friends:[];
    const party=[...new Set([...(legacy?[active,...candidates]:candidates),active].filter(valid))].slice(0,3);
    if(!party.includes(active))party[party.length-1]=active;
    return {version:1,active,party,room:rooms.includes(s.room)?s.room:"food",lang:["ru","en","ro"].includes(s.lang)?s.lang:"ru",sound:s.sound!==false,voice:s.voice!==false,effects:s.effects!==false,music:s.music===true,volumes:Object.fromEntries(Object.entries({sound:65,voice:80,effects:45,music:22}).map(([k,d])=>[k,int(s.volumes?.[k],0,100,d)])),dark:legacy?!!s.care?.[active]?.dark:!!s.dark,
      care:Array.from({length:N},(_,i)=>care(s.care?.[i]||{},legacy)),
      stats:Array.from({length:N},(_,i)=>Array.from({length:4},(_,j)=>int(s.stats?.[i]?.[j],0,100,60))),
      styles:Array.from({length:N},(_,i)=>({shirt:int(s.styles?.[i]?.shirt,0,9),hat:int(s.styles?.[i]?.hat,0,7),blanket:int(s.styles?.[i]?.blanket,0,7)})),
      decor:Object.fromEntries(rooms.map(r=>[r,int(s.decor?.[r],0,5)])),stars:int(s.stars,0,100000)};
  };
  const allowed={food:["eat","drink"],bath:["water","soap","rinse","dry","brush","duck"],play:["ball","dance","hug"],sleep:["bed","cover","wake","light"],garden:["flower","butterfly","ball","hug"]};
  function reduce(current,action){
    const s=normalize(current),a=action||{},i=valid(a.pet)?a.pet:s.active, c=s.care[i], fail=event=>({state:current,event,changed:false,pet:i}), ok=event=>({state:s,event,changed:true,pet:i}), add=(j,n)=>s.stats[i][j]=Math.min(100,s.stats[i][j]+n);
    if(a.type==="room"){if(!rooms.includes(a.room))return fail("invalid");s.room=a.room;return ok("room")}
    if(a.type==="lang"){if(!["ru","en","ro"].includes(a.lang))return fail("invalid");s.lang=a.lang;return ok("lang")}
    if(a.type==="toggle"){if(!["sound","voice","effects","music"].includes(a.key))return fail("invalid");s[a.key]=!s[a.key];return ok("toggle")}
    if(a.type==="volume"){if(!["sound","voice","effects","music"].includes(a.key)||!Number.isInteger(a.value)||a.value<0||a.value>100)return fail("invalid");s.volumes[a.key]=a.value;return ok("volume")}
    if(a.type==="join"){if(!valid(a.pet))return fail("invalid");if(s.party.includes(i)){s.active=i;return ok("select")}if(s.party.length===3)return fail("full");s.party.push(i);s.active=i;return ok("join")}
    if(a.type==="leave"){if(!valid(a.pet)||!s.party.includes(i)||s.party.length===1)return fail("keep");s.party=s.party.filter(p=>p!==i);if(s.active===i)s.active=s.party[0];return ok("leave")}
    if((a.pet!==undefined&&!valid(a.pet))||!s.party.includes(i))return fail("invalid");
    s.active=i;
    if(a.type==="select")return ok(c.asleep?"sleeping":"select");
    if(a.type==="outfit"){if(!["shirt","hat","blanket"].includes(a.key)||!Number.isInteger(a.value)||a.value<0||a.value>{shirt:9,hat:7,blanket:7}[a.key])return fail("invalid");s.styles[i][a.key]=a.value;return ok("dress")}
    if(a.type!=="act"||(!allowed[s.room].includes(a.id)&&a.id!=="wake"))return fail("invalid");
    const deny=event=>ok(event);
    if(c.asleep&&a.id!=="wake"&&!(s.room==="sleep"&&["cover","light"].includes(a.id)))return deny("sleeping");
    switch(a.id){
      case"eat":case"drink":add(0,12);return ok(a.id);
      case"water":c.wet=true;return ok("water");
      case"soap":if(!c.wet)return deny("needWater");c.foam=Math.min(3,c.foam+1);c.clean=false;return ok("soap");
      case"rinse":if(!c.foam)return deny(c.wet?"needDry":"needSoap");c.foam--;c.wet=true;if(!c.foam){c.clean=true;return ok("rinsed")}return ok("rinse");
      case"dry":if(c.foam)return deny("needRinse");if(!c.wet)return deny("alreadyDry");c.wet=false;add(1,c.clean?25:5);return ok("dry");
      case"brush":if(c.wet||c.foam)return deny(c.foam?"needRinse":"needDry");add(1,8);return ok("brush");
      case"bed":if(c.asleep)return deny("sleeping");c.asleep=true;add(3,12);return ok("bed");
      case"cover":c.covered=!c.covered;return ok(c.covered?"cover":"uncover");
      case"wake":if(!c.asleep)return deny("awake");c.asleep=false;c.covered=false;add(3,10);return ok("wake");
      case"light":s.dark=!s.dark;return ok("light");
      default:add(2,8);return ok(a.id);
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
  return {N,rooms,sizes,normalize,reduce,layout,allowed};
})();
