'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');const read=n=>fs.readFileSync(path.join(__dirname,'..',n),'utf8');
async function workerTests(source,html,manifest,assert,URL){
 let checks=0;const check=(v,m)=>{assert(v,m);checks++},base="https://example.test/plush-house/next/",url=p=>new URL(p,base).href;
 function fixture(fail=false){
  const events={},stores=new Map(),deleted=[],fetches=[];let claimed=0;
  const self={location:{href:url("sw.js")},addEventListener:(n,f)=>events[n]=f,clients:{claim:async()=>{claimed++}}};
  const caches={open:async n=>{if(!stores.has(n))stores.set(n,new Map());const m=stores.get(n);return{addAll:async rs=>{for(const r of rs){if(fail&&r.url.endsWith("rig.js"))throw Error("missing");m.set(r.url,{kind:"cached",url:r.url})}},match:async k=>m.get(k)}},keys:async()=>[...stores.keys()],delete:async n=>{deleted.push(n);return stores.delete(n)}};
  const meta=new Function("self","caches","Request","fetch","URL",source+"\nreturn {CACHE,PREFIX,urls,index};")(self,caches,class{constructor(url){this.url=url}},async r=>{fetches.push(r.url);return {kind:"network",url:r.url}},URL);
  return {meta,stores,deleted,fetches,claimed:()=>claimed,life:async n=>{let p;events[n]({waitUntil:x=>p=x});await p},request:async(path,method="GET",mode="cors")=>{let p;events.fetch({request:{url:url(path),method,mode},respondWith:x=>p=x});return p?await p:null},status:async()=>{let p,m;events.message({data:{type:"PLUSH_CACHE_STATUS"},ports:[{postMessage:v=>m=v}],waitUntil:x=>p=x});await p;return m}}
 }
 const x=fixture(),m=x.meta;check(m.urls.length===33&&new Set(m.urls).size===33,"shell count");
 for(const [,p] of html.matchAll(/(?:src|href)="([^"]+)"/g))check(m.urls.includes(url(p.split("?")[0])),"dependency "+p);
 const man=JSON.parse(manifest);check(man.scope==="./"&&man.start_url==="./","scope");check(man.icons.every(i=>m.urls.includes(url(i.src))),"icon");
 await x.life("install");check(x.stores.get(m.CACHE).size===33,"installed");x.stores.set(m.PREFIX+"old",new Map());x.stores.set("unrelated",new Map());const otherScope=m.PREFIX.replace(encodeURIComponent("/plush-house/next/"),encodeURIComponent("/preview/next/"))+"other";x.stores.set(otherScope,new Map());await x.life("activate");check(otherScope!==m.PREFIX+"other"&&x.stores.has(otherScope),"other game scope protected");check(x.deleted.includes(m.PREFIX+"old")&&x.stores.has("unrelated"),"cache isolation");check(x.claimed()===1,"claim");
 for(const p of ["./","index.html?v=7"])check((await x.request(p,"GET","navigate")).url===m.index,"navigation");
 for(const p of m.urls)check((await x.request(p))?.kind==="cached","cached "+p);
 check((await x.request("touch-91.html","GET","navigate")).url===m.index,"fresh entry navigation");check((await x.request("bath-92.html","GET","navigate")).url===m.index,"bath entry navigation");check((await x.request("rooms-100.html","GET","navigate")).url===m.index,"stage10 entry navigation");check((await x.request("living-110.html","GET","navigate")).url===m.index,"stage11 entry navigation");for(const p of ["app.js","core.js","style.css"])check((await x.request(p+"?rev=110"))?.url===url(p),"stage11 revision "+p);for(const p of ["app.js","core.js","style.css","save.js"])check((await x.request(p+"?rev=100"))?.url===url(p),"stage10 revision "+p);for(const p of ["app.js","style.css","core.js"])check((await x.request(p+"?rev=92"))?.url===url(p),"bath revision "+p);for(const p of ["app.js","style.css"])check((await x.request(p+"?rev=91b"))?.url===url(p),"revisioned asset "+p);check(x.fetches.length===0,"no network");
 for(const p of ["../","/index.html","https://third.test/a.js","unknown.js"])check(await x.request(p,"GET","navigate")===null,"ignored "+p);check(await x.request("core.js","POST")===null,"ignore POST");
 const ready=await x.status();check(ready.ready&&ready.count===33&&ready.total===33,"ready");
 x.stores.get(m.CACHE).delete(url("rig.js"));const missing=await x.status();check(!missing.ready&&missing.count===32,"missing");check((await x.request("rig.js")).kind==="network","fallback");
 const bad=fixture(true);let rejected=false;try{await bad.life("install")}catch{rejected=true}check(rejected&&!bad.stores.has(bad.meta.CACHE),"failed install cleanup");check(bad.claimed()===0,"no activation");return checks
}
workerTests(read('sw.js'),read('index.html'),read('manifest.webmanifest'),assert,URL).then(checks=>console.log(JSON.stringify({checks,status:'pass',environment:'simulated service worker events/cache'}))).catch(e=>{console.error(e);process.exitCode=1});
