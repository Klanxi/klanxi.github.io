'use strict';
const assert=require('node:assert/strict');require('../core.js');require('../wardrobe.js');
const C=globalThis.PlushCore,W=globalThis.PlushWardrobe;
const assets={hats:[[240,189],[240,199],[238,240],[240,194],[240,173],[240,166],[240,151]].map(([w,h])=>({w,h}))};
let garments=0,hats=0,combinations=0,clearance=0;
assert(W.hatSource(2,assets).startsWith("data:image/svg+xml"));
for(let i=0;i<13;i++){
 const ratio=C.sizes[i][0]/C.sizes[i][1];
 for(let shirt=1;shirt<=9;shirt++){
  const r=W.fitting(i,{shirt,hat:0},C.sizes,assets).garment,d=W.dims[shirt-1],aspect=r.w*ratio/r.h/(d[0]/d[1]);
  assert(r.x>=-1e-9&&r.x+r.w<=100+1e-9&&r.y>=r.neck&&r.y+r.h<=r.hem+1e-9&&r.w>0&&r.h>0);
  assert(aspect>=1-r.warp-1e-9&&aspect<=1+r.warp+1e-9);garments++;
 }
 for(let hat=1;hat<=7;hat++){
  const r=W.fitting(i,{shirt:0,hat},C.sizes,assets).accessory,d=assets.hats[hat-1];
  assert(r.x>=-1e-9&&r.x+r.w<=100+1e-9&&r.y>=-17-1e-9&&r.w>0&&r.h>0);
  assert(Math.abs(r.w*ratio/r.h-d.w/d.h)<1e-8);
  if(hat!==7)assert(r.y+r.h<=r.eyeY-2+1e-9);
  if(i===2&&[2,3,4,6].includes(hat))assert(r.x>=61-1e-9,'unicorn horn clear');
  hats++;
 }
 for(let shirt=0;shirt<=9;shirt++)for(let hat=0;hat<=7;hat++){
  const f=W.fitting(i,{shirt,hat},C.sizes,assets);assert.equal(!!f.garment,shirt!==0);assert.equal(!!f.accessory,hat!==0);combinations++;
  const allow=Math.max(0,-(f.accessory?.y||0)/100);
  for(const [w,h] of [[310,170],[390,300],[768,450],[1180,500]]){
   const l=C.layout(w,h,[i,(i+1)%13,(i+2)%13],allow);
   assert(l.petHeight*(1+allow)<=h-72+1e-8);assert(l.stageWidth>=l.widths.reduce((a,b)=>a+b,0)+2*l.gap+2*l.pad-1e-8);clearance++;
  }
 }
}
assert.equal(C.normalize({stats:[[null,'',false,80]]}).stats[0][0],60);
let s=C.normalize({party:[0,1],active:0,care:[{asleep:true}]});const result=C.reduce(s,{type:'act',id:'wake',pet:0});assert.equal(result.event,'wake');assert(!result.state.care[0].asleep);assert.equal(C.reduce(s,{type:'select',pet:0}).event,'sleeping');
let adjustments=0;
for(let i=0;i<C.N;i++)for(let shirt=1;shirt<=9;shirt++){let previous=0;for(let v=-2;v<=2;v++){const shirtFit=Array(10).fill(0);shirtFit[shirt]=v;const r=W.fitting(i,{shirt,hat:0,shirtFit},C.sizes,assets).garment,d=W.dims[shirt-1],aspect=r.w*C.sizes[i][0]/C.sizes[i][1]/r.h/(d[0]/d[1]);assert(r.w>=previous-1e-9&&r.x>=0&&r.x+r.w<=100+1e-9&&r.y+r.h<=r.hem+1e-9);assert(aspect>=1-r.warp-1e-9&&aspect<=1+r.warp+1e-9);previous=r.w;adjustments++}}
let tune=C.normalize({party:[0,1],styles:[{shirt:2},{shirt:2}]});tune=C.reduce(tune,{type:'fitShirt',pet:0,value:2}).state;assert.equal(tune.styles[0].shirtFit[2],2);assert.equal(tune.styles[1].shirtFit[2],0);assert.equal(C.reduce(tune,{type:'fitShirt',pet:0,value:3}).changed,false);assert.deepEqual(C.normalize(JSON.parse(JSON.stringify(tune))),tune);
console.log(JSON.stringify({garments,hats,combinations,clearance,adjustments,status:'pass'}));
