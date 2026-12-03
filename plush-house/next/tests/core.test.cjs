'use strict';
const assert=require('node:assert/strict');
require('../core.js');
const C=globalThis.PlushCore;
let layouts=0, pets=0;
for(let i=0;i<C.N;i++)for(let j=0;j<C.N;j++)for(let k=0;k<C.N;k++)if(new Set([i,j,k]).size===3){
 for(const [w,h] of [[320,320],[390,340],[768,500],[820,500],[1024,480],[1180,500],[1280,500],[1920,530]]){
  const a=C.layout(w,h,[i,j,k]);
  assert(a.stageWidth>=w);assert(a.petHeight>0);assert(a.widths.every((v,n)=>Math.abs(v/a.petHeight-C.sizes[[i,j,k][n]][0]/C.sizes[[i,j,k][n]][1])<1e-9));
  assert(a.widths.reduce((s,v)=>s+v,0)+2*a.gap+2*a.pad<=a.stageWidth+1e-8);layouts++;
 }
}
for(let i=0;i<C.N;i++){
 let s=C.normalize({pet:i,friends:[(i+1)%13,(i+2)%13],lang:'ro'},true),other=(i+1)%13;
 const go=a=>{const r=C.reduce(s,a);s=r.state;return r.event};
 const act=id=>go({type:'act',id,pet:i});
 assert.equal(s.active,i);assert.equal(s.lang,'ro');assert.equal(s.party.length,3);
 go({type:'select',pet:other});assert.equal(s.party[0],i);
 assert.equal(act('eat'),'eat');assert.equal(s.stats[i][0],72);assert.equal(s.stats[other][0],60);
 go({type:'room',room:'bath'});assert.equal(act('soap'),'needWater');act('water');act('soap');act('soap');assert.equal(act('dry'),'needRinse');act('rinse');assert.equal(act('rinse'),'rinsed');assert.equal(act('dry'),'dry');assert(!s.care[i].wet);assert(!s.care[other].clean);assert.equal(act('brush'),'brush');
 go({type:'room',room:'sleep'});act('cover');assert(!s.care[i].asleep);act('bed');assert(s.care[i].asleep);act('wake');assert(!s.care[i].asleep);assert(!s.care[i].covered);
 for(const [key,max] of [['shirt',9],['hat',7],['blanket',7]])for(let value=0;value<=max;value++){assert.equal(go({type:'outfit',pet:i,key,value}),'dress');assert.equal(s.styles[i][key],value);assert.equal(s.styles[other][key],0)}
 const saved=JSON.parse(JSON.stringify(s));assert.deepEqual(C.normalize(saved),s);
 assert.equal(go({type:'act',pet:99,id:'bed'}),'invalid');assert.equal(go({type:'leave',pet:99}),'keep');pets++;
}
console.log(JSON.stringify({layouts,pets,status:'pass'}));


for(let i=0;i<C.N;i++){let s=C.normalize({party:[i],active:i,room:"sleep",styles:[...Array.from({length:C.N},()=>({shirt:2,hat:3}))],care:Array.from({length:C.N},()=>({asleep:true,covered:true}))});const before=JSON.stringify(s.styles);s=C.reduce(s,{type:"room",room:"bath"}).state;assert(!s.care[i].asleep&&!s.care[i].covered);assert.equal(JSON.stringify(s.styles),before);assert(s.care[(i+1)%C.N].asleep);s=C.normalize({...s,care:Array.from({length:C.N},()=>({asleep:true,covered:true}))});assert(!s.care[i].asleep);s=C.reduce(s,{type:"join",pet:(i+1)%C.N}).state;assert(!s.care[(i+1)%C.N].asleep);assert.equal(C.reduce(s,{type:"act",id:"water",pet:i}).event,"water")}
console.log("bath wake and wardrobe preservation: 13 pets pass");