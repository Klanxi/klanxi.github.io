'use strict';
// Offline development-quality synthesized speech; not voice-actor recordings.
// Requires Node, eSpeak (or eSpeak NG), and FFmpeg with libmp3lame.
const fs=require('node:fs'),os=require('node:os'),path=require('node:path'),{spawnSync}=require('node:child_process');
const root=path.resolve(__dirname,'..'),target=process.argv[2]||path.join(root,'voice-pack.js');
const app=fs.readFileSync(path.join(root,'app.js'),'utf8'),start=app.indexOf('const phrases='),end=app.indexOf('\nfor(const [id,data] of Object.entries(R.items))',start);
if(start<0||end<0)throw Error('Phrase table not found');
// Read only the project's own literal phrase table; never execute downloaded code.
const raw=app.slice(start,end).replace(/^const phrases=/,'').trim().replace(/;$/,'');
const vm=require('node:vm'),phrases=vm.runInNewContext('('+raw+')',{tr:(...args)=>args},{timeout:1000});
require('../rooms.js');for(const [id,line] of Object.entries(globalThis.PlushRooms.phrases))phrases[id]=[line];
const dir=fs.mkdtempSync(path.join(os.tmpdir(),'plush-voice-')),pack={},variants=[{pitch:43,speed:146},{pitch:58,speed:151},{pitch:75,speed:157}],langs=['ru','en','ro'];
let count=0,bytes=0;
function run(cmd,args){const r=spawnSync(cmd,args,{encoding:'utf8'});if(r.status!==0)throw Error(cmd+': '+(r.stderr||r.error||r.status));return r}
const espeak=spawnSync('espeak-ng',['--version']).status===0?'espeak-ng':'espeak';
try{for(let l=0;l<langs.length;l++){const lang=langs[l];pack[lang]={};for(const [event,lines] of Object.entries(phrases))for(let j=0;j<lines.length;j++){const text=lines[j][l].replace(/[💧🚿]/gu,'');if(!text)throw Error('Missing '+lang+' '+event);const clips=[];for(const v of variants){const wav=path.join(dir,'clip.wav'),mp3=path.join(dir,'clip.mp3');run(espeak,['-v',lang,'-p',String(v.pitch),'-s',String(v.speed),'-a','75','-w',wav,text]);run('ffmpeg',['-nostdin','-v','error','-y','-i',wav,'-ac','1','-ar','22050','-codec:a','libmp3lame','-b:a','32k',mp3]);const data=fs.readFileSync(mp3);if(data.length<500)throw Error('Empty audio');clips.push('data:audio/mpeg;base64,'+data.toString('base64'));bytes+=data.length;count++}pack[lang][event+':'+j]=clips}}
 const js='/* Generated synthetic speech: eSpeak and FFmpeg. See SOUND-CREDITS.md. */\nglobalThis.PLUSH_VOICE_PACK='+JSON.stringify(pack)+';\n';fs.writeFileSync(target,js);console.log(JSON.stringify({count,bytes,output:target,languages:langs,variants:variants.length}));
}finally{fs.rmSync(dir,{recursive:true,force:true})}
