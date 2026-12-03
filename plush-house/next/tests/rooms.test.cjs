'use strict';
const assert=require('node:assert/strict');require('../core.js');require('../rooms.js');
function roomTests(C,R,assert){
 let checks=0,items=0,petSequences=0;const check=(v,m)=>{assert(v,m);checks++};
 const special=new Set(["matchGame","gameHub"]);
 for(const [room,groups] of Object.entries(R.groups)){check(groups.length<=4,room+" groups");const seen=new Set();for(const [gid,icon,label,ids] of groups){check(icon&&label.length===3&&ids.length<=6,gid);for(const id of ids){check(!seen.has(id),id+" unique");seen.add(id);if(special.has(id))continue;check(!!C.actionFor(room,id),id+" maps");items++;}}}
 for(let i=0;i<C.N;i++){
  const j=(i+1)%13;let s=C.normalize({party:[i,j],active:i,stats:Array.from({length:13},()=>[30,20,20,20])});
  const go=a=>{const r=C.reduce(s,a);s=r.state;return r},act=(id,pet=i)=>go({type:"act",id,pet}),room=r=>go({type:"room",room:r}),ev=(id,event,performed=true,pet=i)=>{const r=act(id,pet);check(r.event===event,id+" "+r.event+" expected "+event);check(r.performed===performed,id+" performed");return r};
  ev("fruitBowl","needPrepare",false);ev("mixFruit","needCut",false);ev("cutFruit","prepare");ev("cutFruit","needMix",false);ev("mixFruit","readyServe");ev("mixFruit","readyServe",false);check(s.prep[i]===2&&s.prep[j]===0,"prep independent");ev("fruitBowl","eat");check(s.prep[i]===0&&s.stats[i][0]===48&&s.stats[j][0]===30,"salad consumed");ev("fruitBowl","needPrepare",false);
  ev("cup","needPour",false);ev("jug","pour");ev("jug","cupFull",false);check(s.cups[i]&&!s.cups[j],"cups independent");ev("cup","drink");check(!s.cups[i]&&s.stats[i][0]===56,"cup consumed");ev("cup","needPour",false);ev("apple","eat");check(s.stats[i][0]===66,"apple bonus");check(!act("shampoo").changed,"wrong room alias");
  room("bath");ev("faucet","tapOn");ev("tubFill","fill");ev("tubFill","fill");ev("tubFill","fill");ev("tubFill","tubFull",false);check(s.bathLevel===3&&s.tap,"full tub");ev("shampoo","needWater",false);ev("water","water");ev("sponge","soap");ev("shampoo","soap");ev("towel","needRinse",false);ev("shower","rinse");ev("shower","rinsed");ev("hairdryer","dry");check(s.stats[i][1]===45&&!s.care[i].washed&&!s.care[j].wet,"washed reward once");ev("water","water");ev("towel","dry");check(s.stats[i][1]===50,"plain water smaller reward");ev("water","water");room("sleep");check(!s.tap,"tap off on exit");ev("bed","needDry",false);room("bath");ev("towel","dry");ev("tubDrain","drain");check(!s.tap&&s.bathLevel===0,"drained");
  room("sleep");ev("bedStyle","bedStyle");check(s.beds[i]===1&&s.beds[j]===0,"independent beds");ev("cover","cover");check(!s.care[i].asleep,"cover independent");ev("bed","bed");ev("story","story");ev("wake","wake");check(!s.care[i].covered&&!s.care[i].asleep,"wake");
  room("garden");ev("grow","needPlant",false);ev("plant","plant");ev("plant","alreadyPlant",false);ev("harvest","needGrow",false);ev("grow","grow");ev("grow","readyHarvest");ev("grow","readyHarvest",false);const stars=s.stars;ev("harvest","harvest");check(s.stars===stars+1&&s.plant===0,"harvest reward");ev("harvest","needPlant",false);check(s.stars===stars+1,"no duplicate harvest");
  room("play");for(let round=0;round<9;round++){const target=C.gameTarget(round,i),before=s.stars;let r=go({type:"match",pet:i,round,choice:(target+1)%3});check(r.event==="tryAgain"&&!r.performed&&s.stars===before,"wrong answer no reward");r=go({type:"match",pet:i,round,choice:target});check(r.event==="matchWin"&&s.stars===before+1,"correct answer");r=go({type:"match",pet:i,round,choice:target});check(!r.changed&&s.stars===before+1,"replay rejected");}
  check(s.games[j].round===0&&s.games[i].wins===9,"games independent");check(!go({type:"match",pet:99,round:0,choice:0}).changed,"invalid pet");check(!go({type:"act",pet:i,id:"constructor"}).changed,"prototype key rejected");
  check(JSON.stringify(C.normalize(JSON.parse(JSON.stringify(s))))===JSON.stringify(s),"roundtrip");petSequences++;
 }
 return {checks,items,petSequences};
}
console.log(JSON.stringify({...roomTests(globalThis.PlushCore,globalThis.PlushRooms,assert),status:'pass'}));
