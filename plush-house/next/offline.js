'use strict';
globalThis.PlushOffline=(function(){
 let state="pending",listeners=new Set(),started=false,revision=0;
 const notify=s=>{state=s;for(const f of listeners)try{f(s)}catch{}};
 async function check(){const token=++revision,sw=navigator.serviceWorker,worker=sw?.controller;if(!globalThis.isSecureContext||!sw){notify("unsupported");return}if(!worker){if(state!=="failed")notify("pending");return}try{const status=await new Promise((resolve,reject)=>{const ch=new MessageChannel(),timer=setTimeout(()=>{ch.port1.close();reject(Error("timeout"))},3000);ch.port1.onmessage=e=>{clearTimeout(timer);ch.port1.close();resolve(e.data)};try{worker.postMessage({type:"PLUSH_CACHE_STATUS"},[ch.port2])}catch(e){clearTimeout(timer);ch.port1.close();reject(e)}});if(token===revision&&sw.controller===worker)notify(status?.ready?"ready":"incomplete")}catch{if(token===revision)notify("incomplete")}}
 async function start(){if(started)return;started=true;if(!globalThis.isSecureContext||!("serviceWorker"in navigator)){notify("unsupported");return}
 try{const sw=navigator.serviceWorker;sw.addEventListener("controllerchange",check);globalThis.addEventListener("online",check);const registration=await sw.register("./sw.js",{scope:"./"});const watch=()=>{const worker=registration.installing;if(worker)worker.addEventListener("statechange",()=>{if(worker.state==="redundant"&&!sw.controller)notify("failed")})};registration.addEventListener("updatefound",watch);watch();await check();sw.ready.then(check).catch(()=>{})}catch{notify("failed")}}
 return {start,check,subscribe:f=>{listeners.add(f);f(state);return()=>listeners.delete(f)},get status(){return state}};
})();
