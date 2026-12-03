'use strict';
// Builds an isolated deployable overlay. Never writes to the checked-out game.
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),{spawnSync}=require('node:child_process');
const source=path.resolve(__dirname,'..'),project=path.dirname(source);
const dest=path.resolve(process.argv[2]||path.join(project,'..','plush-house-rc'));
const exists=p=>fs.existsSync(p),inside=(parent,child)=>child===parent||child.startsWith(parent+path.sep);
if(inside(project,dest)||inside(dest,project)||exists(dest))throw Error('Choose a new output directory outside the game checkout');
const read=p=>fs.readFileSync(p,'utf8'),sha=p=>crypto.createHash('sha256').update(fs.readFileSync(p)).digest('hex');
const shell=read(path.join(source,'sw.js')),match=shell.match(/const paths=(\[[^\n]+\]);/);
if(!match)throw Error('Cannot read service worker resources');
const paths=JSON.parse(match[1]);if(paths.length!==new Set(paths).size||!paths.includes('voice-pack.js'))throw Error('Invalid resource manifest');
const generated=process.argv[3]&&path.resolve(process.argv[3]);
const root=path.join(dest,'plush-house'),next=path.join(root,'next');
function copy(rel){const src=path.resolve(source,rel),out=path.resolve(next,rel);if(!inside(project,src)||!inside(root,out)||!fs.statSync(src).isFile())throw Error('Invalid shell path '+rel);fs.mkdirSync(path.dirname(out),{recursive:true});fs.copyFileSync(src,out)}
function validateVoice(file){
 const js=read(file),i=js.indexOf('globalThis.PLUSH_VOICE_PACK=');if(i<0)throw Error('Missing voice payload');
 const pack=JSON.parse(js.slice(i+'globalThis.PLUSH_VOICE_PACK='.length).trim().replace(/;$/,''));
 const app=read(path.join(source,'app.js')),start=app.indexOf('const phrases='),end=app.indexOf('\nfor(const [id,data] of Object.entries(R.items))',start);
 if(start<0||end<0)throw Error('Missing phrases');
 const phrases=require('node:vm').runInNewContext('('+app.slice(start,end).replace(/^const phrases=/,'').trim().replace(/;$/,'')+')',{tr:(...a)=>a},{timeout:1000});
 require('../rooms.js');for(const [id,line] of Object.entries(globalThis.PlushRooms.phrases))phrases[id]=[line];
 const keys=Object.entries(phrases).flatMap(([id,lines])=>lines.map((_,j)=>id+':'+j));
 let clips=0;for(const lang of ['ru','en','ro']){
  if(!pack[lang]||Object.keys(pack[lang]).length!==keys.length)throw Error('Incomplete voice language '+lang);
  for(const k of keys){const a=pack[lang][k];if(!Array.isArray(a)||a.length!==3)throw Error('Missing voice '+lang+'/'+k);
   for(const s of a){if(typeof s!=='string'||!/^data:audio\/mpeg;base64,[A-Za-z0-9+/]+={0,2}$/.test(s))throw Error('Invalid MP3 '+k);const d=Buffer.from(s.split(',')[1],'base64');if(d.length<500||!((d[0]===73&&d[1]===68&&d[2]===51)||(d[0]===255&&(d[1]&224)===224)))throw Error('Invalid MP3 header '+k);clips++}
  }
 }
 return clips;
}
fs.mkdirSync(dest);try{
 for(const rel of paths)copy(rel);
 for(const rel of ['sw.js','SOUND-CREDITS.md'])copy(rel);
 // Preserve legacy production entry and assets: overlay includes only Next and shared runtime files.
 const voice=path.join(next,'voice-pack.js');
 if(generated)fs.copyFileSync(generated,voice);else{const r=spawnSync(process.execPath,[path.join(source,'tools/build-voice-pack.cjs'),voice],{stdio:'inherit'});if(r.status!==0)throw Error('Voice build failed')}
 const clips=validateVoice(voice);
 const files=paths.map(rel=>({path:path.relative(root,path.resolve(next,rel)).split(path.sep).join('/'),sha256:sha(path.resolve(next,rel))})).sort((a,b)=>a.path.localeCompare(b.path));
 // Include service worker implementation in fingerprint; its RELEASE marker is replaced afterwards.
 const fingerprint=crypto.createHash('sha256').update(JSON.stringify(files)).update(shell).digest('hex').slice(0,16);
 const release='stage9-rc-'+fingerprint;
 fs.writeFileSync(path.join(next,'sw.js'),shell.replace(/const RELEASE="[^"]+";/,'const RELEASE="'+release+'";'));
 files.push({path:'next/sw.js',sha256:sha(path.join(next,'sw.js'))});
 files.push({path:'next/SOUND-CREDITS.md',sha256:sha(path.join(next,'SOUND-CREDITS.md'))});
 fs.writeFileSync(path.join(dest,'RELEASE.json'),JSON.stringify({release,voiceClips:clips,sourceCommit:process.env.GITHUB_SHA||null,shellResources:paths.length,files},null,2)+'\n');
 console.log(JSON.stringify({release,clips,resources:paths.length,dest}));
}catch(e){fs.rmSync(dest,{recursive:true,force:true});throw e}
