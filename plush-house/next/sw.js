'use strict';
// Bump RELEASE whenever a shell dependency changes. No skipWaiting: old
// clients stay on their matching cached shell until they close.
const RELEASE="stage11-living-112";
const BASE=new URL("./",self.location.href);
const PREFIX="plush-house-next-shell-"+encodeURIComponent(BASE.pathname)+"-";
const CACHE=PREFIX+RELEASE;
const paths=["index.html","style.css","bedroom.svg","bedroom-night.svg","kitchen.svg","bathroom.svg","playroom.svg","garden.svg","manifest.webmanifest","icon.svg","games.js","core.js","original-assets.js","../wardrobe-assets.js","../fit-assets-v07.js","../animal-audio.js","wardrobe.js","motion.js","voice-pack.js","audio.js","rooms.js","props.js","games-ui.js","rig.js","save.js","offline.js","app.js","living-food.js","living-bath.js","living-play.js","living-sleep.js","living-garden.js","living.js"];
const urls=paths.map(p=>new URL(p,BASE).href), known=new Set(urls);
const index=new URL("index.html",BASE).href;
const entries=new Set(["touch-91.html","bath-92.html","rooms-100.html","living-110.html","living-111.html","living-112.html"].map(p=>new URL(p,BASE).pathname));
self.addEventListener("install",event=>event.waitUntil((async()=>{
 const cache=await caches.open(CACHE);
 try{await cache.addAll(urls.map(url=>new Request(url,{cache:"reload",credentials:"same-origin"})))}catch(error){await caches.delete(CACHE);throw error}
})()));
self.addEventListener("activate",event=>event.waitUntil((async()=>{
 for(const name of await caches.keys())if(name.startsWith(PREFIX)&&name!==CACHE)await caches.delete(name);
 await self.clients.claim();
})()));
self.addEventListener("fetch",event=>{
 const request=event.request;if(request.method!=="GET")return;
 const url=new URL(request.url);if(url.origin!==BASE.origin)return;
 const navigation=request.mode==="navigate"&&(url.pathname===BASE.pathname||url.pathname===new URL(index).pathname||entries.has(url.pathname));
 const assetKey=["?rev=91b","?rev=92","?rev=100","?rev=110","?rev=111","?rev=112"].includes(url.search)&&["app.js","style.css","core.js","save.js","living.js"].some(p=>new URL(p,BASE).pathname===url.pathname)?url.origin+url.pathname:url.href;
 if(!navigation&&!known.has(assetKey))return;
 event.respondWith((async()=>{const cache=await caches.open(CACHE),key=navigation?index:assetKey;const hit=await cache.match(key);return hit||fetch(request)})());
});
self.addEventListener("message",event=>{if(event.data?.type!=="PLUSH_CACHE_STATUS"||!event.ports?.[0])return;event.waitUntil((async()=>{try{const cache=await caches.open(CACHE),hits=await Promise.all(urls.map(url=>cache.match(url)));event.ports[0].postMessage({release:RELEASE,ready:hits.every(Boolean),count:hits.filter(Boolean).length,total:urls.length})}catch{event.ports[0].postMessage({ready:false})}})())});
