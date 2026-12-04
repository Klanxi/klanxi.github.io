'use strict';
globalThis.PlushSave={create:function createSave(core,getStorage){
 const KEY="plush-house-next-preview-v1",BACKUP=KEY+"-backup",OLD="plush-house-v2",LIMIT=250000;
 let storage=null,status="ready",blocked=false,source="new",observed=null,stamp=0;
 const writer=Date.now().toString(36)+"-"+Math.random().toString(36).slice(2);
 const obj=v=>!!v&&typeof v==="object"&&!Array.isArray(v);
 function parse(raw){if(typeof raw!=="string"||!raw.length||raw.length>LIMIT)return null;try{const v=JSON.parse(raw);return obj(v)?v:null}catch{return null}}
 function check(raw){const v=parse(raw);return v?.version===1&&Array.isArray(v.party)&&Array.isArray(v.care)&&Array.isArray(v.styles)?v:null}
 const canonical=raw=>{const v=check(raw);return v?JSON.stringify(core.normalize(v)):null};
 const revision=raw=>{const t=check(raw)?.updatedAt;return Number.isSafeInteger(t)&&t>=0?t:0};
 function access(){try{return getStorage()}catch{return null}}
 function load(){storage=access();status="ready";blocked=false;source="new";observed=null;stamp=0;
  if(!storage){status="unavailable";blocked=true;return core.normalize()}
  try{const raw=storage.getItem(KEY),backup=storage.getItem(BACKUP),p=check(raw),b=check(backup);observed=raw;stamp=revision(raw);
   if([raw,backup].some(v=>{const parsed=parse(v);return parsed&&parsed.version!==undefined&&parsed.version!==1})){blocked=true;status="unsupported";source=p?"primary":b?"backup":"new";return core.normalize(p||b||{})}
   if(p){source="primary";return core.normalize(p)}
   if(b){source="backup";status="recovered";return core.normalize(b)}
   if(raw!==null||backup!==null){blocked=true;status="damaged";return core.normalize()}
   const old=parse(storage.getItem(OLD));if(old){source="legacy";return core.normalize(old,true)}
   return core.normalize()
  }catch{status="unavailable";blocked=true;return core.normalize()}
 }
 function write(value,force=false){if(blocked&&!force)return false;if(!storage)storage=access();if(!storage){status="unavailable";return false}
  let next;try{next=JSON.stringify(core.normalize(value));if(next.length>LIMIT-200)throw Error("large")}catch{status="failed";return false}
  try{const existing=storage.getItem(KEY),current=canonical(existing),prior=canonical(observed);
   // Equivalent formatting, metadata and schema migration never cause a conflict.
   if(!force&&existing!==observed&&current!==prior&&current!==next){status="pending";return false}
   if(current===next){observed=existing;stamp=Math.max(stamp,revision(existing));blocked=false;status="ready";return true}
   const updatedAt=Math.max(Date.now(),stamp+1,revision(existing)+1);
   const raw=JSON.stringify({...JSON.parse(next),updatedAt,writer});
   if(check(existing))storage.setItem(BACKUP,existing);
   storage.setItem(KEY,raw);observed=raw;stamp=updatedAt;blocked=false;status="ready";return true
  }catch{status="failed";return false}
 }
 function save(value){return write(value)}
 function exportText(value){return JSON.stringify({format:"plush-house-next-save",version:1,state:core.normalize(value)},null,2)}
 function inspectImport(raw){const data=parse(raw);if(!data||data.format!=="plush-house-next-save"||data.version!==1||!obj(data.state)||data.state.version!==1||!Array.isArray(data.state.party)||!Array.isArray(data.state.care)||!Array.isArray(data.state.styles))return null;return core.normalize(data.state)}
 function replace(value){if(!obj(value)||value.version!==1)return false;return write(value,true)}
 function observe(event){if(!event||typeof event!=="object"||event.key!==KEY||!storage||event.storageArea&&event.storageArea!==storage)return;
  try{const raw=storage.getItem(KEY);if(raw!==event.newValue||raw===observed)return;const v=check(raw),next=canonical(raw);
   if(!v||v.writer===writer||revision(raw)<=stamp||next===canonical(observed)){if(next===canonical(observed)){observed=raw;stamp=Math.max(stamp,revision(raw))}return}
   blocked=true;status="conflict";
  }catch{blocked=true;status="unavailable"}
 }
 function continueHere(value){if(!["conflict","pending"].includes(status))return false;return write(value,true)}
 return {load,save,observe,exportText,inspectImport,replace,continueHere,inspect:()=>({status,blocked,source}),keys:{KEY,BACKUP,OLD},limit:LIMIT}
}};
