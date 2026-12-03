'use strict';
const assert=require('node:assert/strict');require('../games.js');require('../core.js');require('../save.js');
function saveTests(C,make,assert){
 let checks=0;const check=(v,m)=>{assert(v,m);checks++};const base=()=>C.normalize({stars:12,party:[0,2],active:2}),str=v=>JSON.stringify(v);
 function fixture(){const m=new Map(),f={failGet:false,failSet:null};const storage={getItem:k=>{if(f.failGet)throw Error("read");return m.get(k)??null},setItem:(k,v)=>{if(f.failSet===k)throw Error("quota");m.set(k,v)}};return {m,f,storage,open:()=>make(C,()=>storage)}}
 const x=fixture(),a=x.open(),{KEY,BACKUP,OLD}=a.keys;
 check(a.load().stars===0,"new state");check(a.save(base()),"first save");check(x.m.has(KEY)&&!x.m.has(BACKUP),"first save no backup");check(a.save({...base(),stars:13}),"second save");check(JSON.parse(x.m.get(BACKUP)).stars===12,"backup previous");
 check(a.save({...base(),stars:13})&&JSON.parse(x.m.get(BACKUP)).stars===12,"identical save no backup rotation");
 const b=x.open();check(b.load().stars===13,"primary restore");check(a.save({...base(),stars:14}),"first tab changes");b.observe(KEY);check(b.inspect().status==="conflict"&&!b.save({...base(),stars:15}),"other tab cannot overwrite");check(JSON.parse(x.m.get(KEY)).stars===14,"other tab protected");
 x.m.set(KEY,"{broken");const d=x.open();check(d.load().stars===13&&d.inspect().status==="recovered","recover backup");check(d.save({...base(),stars:13}),"repair primary");check(JSON.parse(x.m.get(BACKUP)).stars===13,"preserve backup on recovery");
 x.m.set(KEY,str({version:2,stars:99}));const future=x.open();check(future.load().stars===13&&future.inspect().status==="unsupported","future version fallback");check(!future.save(base())&&JSON.parse(x.m.get(KEY)).version===2,"future primary protected");
 x.m.set(KEY,str(base()));x.m.set(BACKUP,str({version:2}));const fb=x.open();check(fb.load().stars===12&&!fb.save({...base(),stars:20}),"future backup protected");
 x.m.set(KEY,"bad");x.m.set(BACKUP,"bad too");const bad=x.open();check(bad.load().stars===0&&bad.inspect().blocked,"both corrupt");check(!bad.save(base())&&x.m.get(KEY)==="bad","corrupt data retained");
 x.m.set(KEY,str({version:1}));const skeletal=x.open();check(skeletal.load().stars===0&&skeletal.inspect().status==="damaged","incomplete schema rejected");
 const l=fixture();l.m.set(OLD,str({pet:3,friends:[1,2],stars:21,care:[{foam:16}]}));const legacy=l.open(),s=legacy.load();check(s.stars===21&&s.active===3&&s.care[0].foam===2,"legacy migration");check(legacy.save(s)&&l.m.has(OLD),"legacy retained");check(l.open().load().stars===21,"migration one way");
 const q=fixture(),quota=q.open();quota.load();quota.save(base());q.f.failSet=BACKUP;check(!quota.save({...base(),stars:17})&&quota.inspect().status==="failed","backup quota failure");check(JSON.parse(q.m.get(KEY)).stars===12,"quota old primary retained");q.f.failSet=KEY;check(!quota.save({...base(),stars:18}),"primary quota failure");check(JSON.parse(q.m.get(KEY)).stars===12&&JSON.parse(q.m.get(BACKUP)).stars===12,"quota backup valid");q.f.failSet=null;check(quota.save({...base(),stars:19})&&quota.inspect().status==="ready","retry success");
 const r=fixture();r.f.failGet=true;const blocked=r.open();check(blocked.load().stars===0&&blocked.inspect().status==="unavailable","read error");r.f.failGet=false;check(!blocked.save(base())&&!r.m.has(KEY),"no write after uncertain read");
 const none=make(C,()=>{throw Error("unavailable")});none.load();check(!none.save(base())&&none.inspect().blocked,"no storage");
 const exported=a.exportText(base());check(JSON.parse(exported).format==="plush-house-next-save","export format");check(str(a.inspectImport(exported))===str(base()),"export/import roundtrip");
 for(const raw of ["",null,"[]","{}",'{"format":"plush-house-next-save","version":2}',str({format:"plush-house-next-save",version:1,state:{version:1}}),"x".repeat(a.limit+1)])check(a.inspectImport(raw)===null,"reject invalid import");
 check(bad.replace(bad.inspectImport(exported))&&bad.inspect().status==="ready","explicit recovery");check(JSON.parse(x.m.get(KEY)).stars===12,"explicit import saved");
 const removed=fixture(),rem=removed.open();rem.load();rem.save(base());removed.m.delete(KEY);check(!rem.save(base())&&rem.inspect().status==="conflict","external deletion protected");
 const fitFixture=fixture(),fitSave=fitFixture.open();fitSave.load();let tuned=C.normalize({party:[0,2],styles:[{shirt:2}]});tuned=C.reduce(tuned,{type:'fitShirt',pet:0,value:2}).state;check(fitSave.save(tuned),"save custom fit");check(fitFixture.open().load().styles[0].shirtFit[2]===2,"restore custom fit");check(C.normalize({styles:[{shirtFit:[99,99,-99]}]}).styles[0].shirtFit.join(",")==="0,2,-2,0,0,0,0,0,0,0","bound imported fit");
 return checks
}
console.log(JSON.stringify({checks:saveTests(PlushCore,PlushSave.create,assert),status:'pass'}));
