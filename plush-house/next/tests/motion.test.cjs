'use strict';
const assert=require('node:assert/strict');require('../motion.js');
const M=globalThis.PlushMotion;let plays=0,cancels=0;
const sprite={animate:(frames,opts)=>{assert(frames.length>=3&&opts.duration>0);plays++;return{cancel:()=>{cancels++}}}},card={querySelector:()=>sprite};
for(let i=0;i<13;i++)for(const event of ['bed','cover','uncover','story','piano','drum','water','dance','wake'])M.play(card,i,event);
M.clear();assert.equal(plays,117);assert.equal(cancels,117);
M.play({querySelector:()=>({animate(){throw Error('unsupported')}})},0,'bed');M.clear();
console.log(JSON.stringify({plays,cancels,status:'pass'}));
