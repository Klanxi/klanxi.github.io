'use strict';
const assert=require('node:assert/strict');require('../core.js');require('../rig.js');
const F=PlushRig.create(),C=PlushCore;let regions=0;
for(let i=0;i<C.N;i++){const [w,h]=C.sizes[i],p=F.profiles[i];assert.equal(p.length,4);assert(p[3]>=3&&p[3]<=6);for(const r of p.slice(0,3)){if(!r)continue;const b=F.bounds(r,w,h);assert(b.x>=0&&b.y>=0&&b.w>0&&b.h>0&&b.x+b.w<=w&&b.y+b.h<=h);assert(r[0]-r[2]>=0&&r[1]-r[3]>=0&&r[0]+r[2]<=w&&r[1]+r[3]<=h);regions++}}
const old=C.normalize({});assert.equal(old.faceMotion,false);assert.equal(C.normalize({faceMotion:'true'}).faceMotion,false);const toggled=C.reduce(old,{type:'toggle',key:'faceMotion'});assert(toggled.changed);assert.equal(toggled.state.faceMotion,true);assert.equal(C.normalize(JSON.parse(JSON.stringify(toggled.state))).faceMotion,true);
F.voice(0,true);assert.equal(F.inspect().talker,0);F.voice(2,true);F.voice(0,false);assert.equal(F.inspect().talker,2);F.clear();assert.equal(F.inspect().talker,null);assert.equal(F.inspect().attached,0);
console.log(JSON.stringify({profiles:F.profiles.length,regions,status:'pass'}));
