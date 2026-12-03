'use strict';
globalThis.PlushOffline=(function(){
 let state="pending",listeners=new Set(),started=false;
 const notify=s=>{state=s;for(const f of listeners)try{f(s)}catch{}};
 async function check(){const sw=navigator.serviceWorker,worker=sw?.controller;if(!worker){notify("pending");return}try{const status=await new Promise((resolve,reject)=>{const ch=new MessageChannel(),timer=setTimeout(()=>{ch.port1.close();reject(Error("timeout"))},3000);ch.port1.onmessage=e=>{clearTimeout(timer);ch.port1.close();resolve(e.data)};try{worker.postMessage({type:"PLUSH_CACHE_STATUS"},[ch.port2])}catch(e){clearTimeout(timer);ch.port1.close();reject(e)}});if(sw.controller===worker)notify(status?.ready?"ready":"incomplete")}catch{notify("incomplete")}}
 async function start(){if(started)return;started=true;if(!globalThis.isSecureContext||!("serviceWorker"in navigator)){notify("unsupported");return}
 try{const sw=navigator.serviceWorker;sw.addEventListener("controllerchange",check);globalThis.addEventListener("online",check);await sw.register("./sw.js",{scope:"./"});await check();sw.ready.then(check).catch(()=>{})}catch{notify("failed")}}
 return {start,check,subscribe:f=>{listeners.add(f);f(state);return()=>listeners.delete(f)},get status(){return state}};
})();
