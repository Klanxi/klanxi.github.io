'use strict';
const assert=require('node:assert/strict');require('../games.js');require('../core.js');require('../rooms.js');require('../props.js');
function gameTests(C,G,R,P,assert){
 let checks=0,completed=0,states=0,props=0;const check=(v,m)=>{assert(v,m);checks++};
 const modes=G.ids;
 for(let i=0;i<13;i++){
  const friend=(i+1)%13;let s=C.normalize({room:"play",party:[i,friend],active:i});
  const action=(game,choice,turn=s.activities[i][game].turn,pet=i)=>{const r=C.reduce(s,{type:"mini",game,choice,turn,pet});s=r.state;return r};
  for(const id of modes)for(let round=0;round<12;round++){
   const prior=s.stars,book=()=>s.activities[i][id],board=G.board(id,i,book().round);
   check(book().round===round,id+" round");check(!action(id,-1).changed,"invalid choice");check(!action(id,board.total).changed,"out of range");check(!action(id,0,book().turn+1).changed,"future turn");
   const go=choice=>{const turn=book().turn,r=action(id,choice,turn);check(r.changed,id+" accepted");check(book().turn===turn+1,"turn increments");check(!action(id,choice,turn).changed,"stale replay");check(JSON.stringify(C.normalize(JSON.parse(JSON.stringify(s))))===JSON.stringify(s),"roundtrip after move");states++;return r};
   if(id==="memory"){
    check(board.cards.length===6&&new Set(board.cards).size===3,"deck three pairs");const f=0,bad=board.cards.findIndex(v=>v!==board.cards[0]);go(f);check(!action(id,f).changed,"cannot reopen selected");const wrong=go(bad);check(wrong.event==="tryAgain"&&book().second===bad,"mismatch shown");check(s.stars===prior,"no reward for mismatch");
    for(const val of new Set(board.cards)){const indices=board.cards.map((v,k)=>v===val?k:-1).filter(k=>k>=0);go(indices[0]);go(indices[1])}
   }else if(id==="bubble"){for(let j=0;j<6;j++){go(j);if(j<5)check(!action(id,j).changed,"bubble cannot repop")}}
   else if(id==="pyramid"||id==="puzzle"){check(go(2).event==="tryAgain","wrong order");for(let j=0;j<3;j++)go(j)}
   else if(id==="hide"){const wrong=(board.target+1)%3;check(go(wrong).event==="tryAgain"&&book().mask&(1<<wrong),"empty chest shown");check(!action(id,wrong).changed,"empty chest cannot repeat");go(board.target)}
   else{check(go((board.target+1)%3).event==="tryAgain"&&s.stars===prior,"no incorrect reward");go(board.target)}
   check(s.stars===prior+1&&book().wins===round+1&&book().round===round+1,id+" exactly one reward");check(s.activities[friend][id].wins===0,"independent pets");completed++
  }
  s=C.reduce(s,{type:"room",room:"bath"}).state;check(!action("color",0).changed,"wrong room");s=C.reduce(s,{type:"room",room:"sleep"}).state;s=C.reduce(s,{type:"act",id:"bed",pet:i}).state;s=C.reduce(s,{type:"room",room:"play"}).state;check(!action("color",0).changed,"sleeping");check(!action("constructor",0,0).changed,"invalid game key");
 }
 let s=C.normalize({care:[{wet:"false",clean:"true",asleep:"false"},{wet:true,asleep:true},{foam:2,asleep:true}],cups:["false",true],room:"bath",tap:"false"});check(!s.care[0].wet&&!s.care[0].asleep&&!s.care[0].clean,"malformed booleans");check(!s.care[1].asleep&&!s.care[2].asleep,"wet sleep normalized");check(!s.cups[0]&&s.cups[1]&&!s.tap,"strict cups/tap");
 check(C.actionFor("constructor","apple")===null&&C.actionFor("food",null)===null,"invalid room aliases");
 for(const [room,groups] of Object.entries(R.groups))for(const [id] of groups)for(const selected of [false,true]){const uri=P.svg(id,s,selected);check(typeof uri==="string"&&uri.startsWith("data:image/svg+xml"),"prop "+id);const svg=decodeURIComponent(uri.split(",")[1]);check(svg.startsWith('<svg ')&&svg.endsWith("</svg>")&&!/undefined|NaN|<script/i.test(svg),"valid prop markup");props++}
 check(P.svg("fridge",s,false)!==P.svg("fridge",s,true),"fridge opens");check(P.svg("bathTub",{...s,bathLevel:0,tap:false})!==P.svg("bathTub",{...s,bathLevel:3,tap:true}),"bath fills");check(P.svg("gardenPlants",{...s,plant:0})!==P.svg("gardenPlants",{...s,plant:3}),"plant grows");
 return {checks,completed,states,props};
}
console.log(JSON.stringify({...gameTests(globalThis.PlushCore,globalThis.PlushGames,globalThis.PlushRooms,globalThis.PlushProps,assert),status:'pass'}));
