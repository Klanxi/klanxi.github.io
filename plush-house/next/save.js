'use strict';
globalThis.PlushSave={create:function createSave(core,getStorage){
 const KEY="plush-house-next-preview-v1",BACKUP=KEY+"-backup",OLD="plush-house-v2",LIMIT=250000;
 let storage=null,status="ready",blocked=false,last=null,source="new",observed=null;
 const obj=v=>!!v&&typeof v==="object"&&!Array.isArray(v);
 function parse(raw){if(typeof raw!=="string"||!raw.length||raw.length>LIMIT)return null;try{const v=JSON.parse(raw);return obj(v)?v:null}catch{return null}}
 function check(raw){const v=parse(raw);return v?.version===1?v:null}
 function access(){try{return getStorage()}catch{return null}}
 function load(){storage=access();status="ready";blocked=false;last=null;source="new";observed=null;
  if(!storage){status="unavailable";return core.normalize()}
  try{const raw=storage.getItem(KEY),backup=storage.getItem(BACKUP),p=check(raw),b=check(backup);observed=raw;
   if(p){source="primary";last=JSON.stringify(core.normalize(p));return core.normalize(p)}
   if(raw!==null&&parse(raw)?.version!==undefined&&parse(raw).version!==1){blocked=true;status="unsupported";source=b?"backup":"new";return core.normalize(b||{})}
   if(b){source="backup";status="recovered";last=JSON.stringify(core.normalize(b));return core.normalize(b)}
   if(raw!==null||backup!==null){blocked=true;status="damaged";return core.normalize()}
   const old=parse(storage.getItem(OLD));if(old){source="legacy";return core.normalize(old,true)}
   return core.normalize()
  }catch{status="unavailable";return core.normalize()}
 }
 function save(value){if(blocked)return false;if(!storage)storage=access();if(!storage){status="unavailable";return false}
  let next;try{next=JSON.stringify(core.normalize(value));if(next.length>LIMIT)throw Error("large")}catch{status="failed";return false}
  try{const existing=storage.getItem(KEY);if(existing!==observed){blocked=true;status="conflict";return false}
   if(existing===next){last=next;return true}
   // Do not overwrite the last valid backup with damaged primary data.
   if(check(existing)&&existing!==next)storage.setItem(BACKUP,existing);
   storage.setItem(KEY,next);observed=next;last=next;if(status!=="recovered")status="ready";return true
  }catch{status="failed";return false}
 }
 function exportText(value){return JSON.stringify({format:"plush-house-next-save",version:1,state:core.normalize(value)},null,2)}
 function inspectImport(raw){const data=parse(raw);if(!data||data.format!=="plush-house-next-save"||data.version!==1||!obj(data.state)||data.state.version!==1||!Array.isArray(data.state.party)||!Array.isArray(data.state.care)||!Array.isArray(data.state.styles))return null;return core.normalize(data.state)}
 function replace(value){if(!obj(value)||value.version!==1)return false;storage=access();if(!storage){status="unavailable";return false}
  try{const current=storage.getItem(KEY),next=JSON.stringify(core.normalize(value));if(check(current)&&current!==next)storage.setItem(BACKUP,current);storage.setItem(KEY,next);observed=next;last=next;blocked=false;source="primary";status="ready";return true}catch{status="failed";return false}
 }
 return {load,save,exportText,inspectImport,replace,inspect:()=>({status,blocked,source}),keys:{KEY,BACKUP,OLD},limit:LIMIT}
}};
