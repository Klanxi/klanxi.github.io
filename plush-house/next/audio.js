'use strict';
globalThis.PlushAudio={create:function createAudio(env=globalThis){
 const pets=[
 ['cat',1,1.13,1,[[440,730,.19],[730,400,.27]]],
 [null,1,1.04,0,[[480,710,.12],[620,390,.15],[510,690,.13]]],
 [null,1,1.18,2,[[784,988,.18],[1047,1319,.27],[1568,1568,.33]]],
 ['cat',1.14,1.09,2,[[590,860,.18],[860,510,.25]]],
 [null,1,.87,0,[[105,145,.21],[145,86,.28]]],
 [null,1,.93,0,[[140,200,.16],[190,95,.29],[110,88,.22]]],
 ['pig',1,1.07,1,[[135,220,.12],[160,100,.15],[145,225,.12]]],
 ['dog',1.12,1.15,2,[[490,630,.12],[520,380,.14]]],
 ['dog',.88,.97,0,[[230,340,.15],[260,180,.19]]],
 [null,1,.94,1,[[120,190,.20],[180,115,.23],[135,95,.18]]],
 ['dog',1,1.02,1,[[310,490,.12],[350,200,.19]]],
 [null,1,1.16,2,[[550,850,.13],[740,510,.15],[650,900,.12]]],
 [null,1,.89,0,[[115,155,.27],[155,90,.35]]]
 ];
 const effects={eat:[[370,520,.10],[420,320,.13]],drink:[[490,300,.12],[400,230,.16]],water:[[690,420,.20],[540,330,.22]],soap:[[520,780,.10],[640,990,.12],[780,1040,.12]],rinse:[[800,500,.19],[660,400,.22]],rinsed:[[660,880,.16],[880,1100,.18]],dry:[[350,260,.15],[360,270,.15]],brush:[[530,390,.12],[540,410,.12]],duck:[[340,470,.12],[420,310,.13]],ball:[[580,320,.16],[440,250,.13]],dance:[[523,523,.12],[659,659,.12],[784,784,.18]],hug:[[440,523,.24]],bed:[[440,330,.23],[330,262,.28]],cover:[[330,440,.20]],uncover:[[440,330,.20]],wake:[[392,523,.14],[523,659,.2]],flower:[[523,659,.14],[659,784,.22]],butterfly:[[784,988,.10],[988,1175,.18]],dress:[[523,659,.15],[659,784,.18]],light:[[660,530,.12]]};
 Object.assign(effects,{prepare:[[400,520,.12],[520,400,.12]],readyServe:[[523,659,.14],[659,784,.2]],pour:[[700,420,.3]],tidy:[[520,660,.1]],tapOn:[[660,420,.25]],tapOff:[[390,290,.12]],fill:[[600,400,.35]],drain:[[420,230,.25]],bubble:[[650,950,.12],[790,1100,.12]],blocks:[[220,330,.12],[330,440,.12]],train:[[330,330,.2],[440,440,.2]],car:[[330,440,.16]],piano:[[523,523,.25],[659,659,.25],[784,784,.25]],drum:[[110,65,.13],[110,65,.13]],balloon:[[400,800,.3]],draw:[[440,550,.16]],bedStyle:[[330,440,.18]],story:[[330,440,.26]],swing:[[392,523,.2],[523,392,.2]],sand:[[250,350,.18]],slide:[[700,300,.3]],plant:[[330,440,.18]],grow:[[440,660,.18]],readyHarvest:[[523,784,.25]],harvest:[[523,659,.12],[659,784,.22]],walk:[[300,380,.12],[300,380,.12]],matchWin:[[523,659,.12],[659,784,.22]]});
 const songs={food:[60,64,67,64,62,65,69,65],bath:[65,69,72,69,67,71,74,71],play:[60,67,64,69,65,72,69,67],sleep:[60,64,67,64,57,60,64,60],garden:[62,66,69,66,64,67,71,67]};
 const defaults={sound:true,voice:true,effects:true,music:false,volumes:{sound:65,voice:80,effects:45,music:22}};
 const clamp=(v,d)=>typeof v==="number"&&Number.isFinite(v)?Math.max(0,Math.min(100,v)):d;
 let config=defaults,ctx=null,buses={},master=null,room="food",enabled=false,hidden=false,musicTimer=null,musicStep=0,duck=false,lastVoice="",lastAt=-Infinity;
 const channels={sound:{seq:0,media:null,nodes:new Set(),timer:null},voice:{seq:0,media:null,nodes:new Set(),timer:null},effects:{seq:0,media:null,nodes:new Set(),timer:null},music:{seq:0,media:null,nodes:new Set(),timer:null}};
 const now=()=>env.performance?.now?.()??Date.now(),timer=(fn,ms)=>env.setTimeout(fn,ms),clear=id=>{if(id!==null)env.clearTimeout(id)};
 const on=k=>enabled&&!hidden&&config[k]&&config.volumes[k]>0,level=k=>config[k]?config.volumes[k]/100:0;
 function gain(k){return level(k)*(k==="music"&&duck ? .28 : 1)}
 function updateGain(k){if(buses[k]&&ctx){const p=buses[k].gain;try{p.cancelScheduledValues(ctx.currentTime);p.setTargetAtTime(gain(k),ctx.currentTime,.06)}catch{p.value=gain(k)}}if(channels[k].media)channels[k].media.volume=level(k)*.85}
 function setDuck(v){duck=v;updateGain("music")}
 function stop(k){const ch=channels[k];ch.seq++;ch.pet=null;clear(ch.timer);ch.timer=null;if(ch.media){const a=ch.media;ch.media=null;a.onended=a.onerror=null;try{a.pause();a.removeAttribute("src");a.load()}catch{}}for(const n of ch.nodes){try{n.stop()}catch{}}ch.nodes.clear();if(k==="voice"){lastVoice="";lastAt=-Infinity;try{env.speechSynthesis?.cancel()}catch{}setDuck(false)}}
 function haltMusic(){clear(musicTimer);musicTimer=null;stop("music")}
 function stopAll(){lastVoice="";lastAt=-Infinity;haltMusic();for(const k of ["sound","voice","effects"])stop(k)}
 function apply(s){const old=config;config={};for(const k of Object.keys(channels))config[k]=typeof s?.[k]==="boolean"?s[k]:defaults[k];config.volumes=Object.fromEntries(Object.keys(channels).map(k=>[k,clamp(s?.volumes?.[k],defaults.volumes[k])]));
 for(const k of Object.keys(channels)){updateGain(k);if((!config[k]||!config.volumes[k])&&(old[k]&&old.volumes?.[k])){if(k==="music")haltMusic();else stop(k)}}
 if(old.volumes?.voice!==config.volumes.voice&&!channels.voice.media&&channels.voice.timer!==null)stop("voice");if(on("music"))startMusic()}
 function context(){if(!ctx){const AC=env.AudioContext||env.webkitAudioContext;if(!AC)return null;try{ctx=new AC();master=ctx.createGain();master.gain.value=.66;master.connect(ctx.destination);for(const k of Object.keys(channels)){const b=ctx.createGain();b.gain.value=gain(k);b.connect(master);buses[k]=b}}catch{ctx=null;return null}}return ctx}
 function unlock(){if(hidden)return Promise.resolve(false);enabled=true;const c=context();if(!c)return Promise.resolve(false);try{return Promise.resolve(c.state==="running"?null:c.resume()).then(()=>{if(on("music"))startMusic();return c.state==="running"},()=>false)}catch{return Promise.resolve(false)}}
 function tone(k,from,to,duration,offset=0,type="sine",amplitude=.15){if(!on(k)||!ctx||ctx.state!=="running"||!buses[k])return false;const ch=channels[k];try{const n=ctx.createOscillator(),g=ctx.createGain(),at=ctx.currentTime+.008+offset,end=at+duration;n.type=type;n.frequency.setValueAtTime(from,at);n.frequency.exponentialRampToValueAtTime(Math.max(30,to),end);g.gain.setValueAtTime(.0001,at);g.gain.exponentialRampToValueAtTime(amplitude,at+Math.min(.035,duration*.2));g.gain.exponentialRampToValueAtTime(.0001,end);n.connect(g);g.connect(buses[k]);ch.nodes.add(n);n.onended=()=>{ch.nodes.delete(n);try{n.disconnect();g.disconnect()}catch{}};n.start(at);n.stop(end+.015);return true}catch{return false}}
 function sequence(k,notes,type="sine"){let at=0;for(const [a,b,d] of notes){tone(k,a,b,d,at,type,k==="sound"?.18:.11);at+=d+.035}}
 function playSynth(k,notes,type,seq){return unlock().then(ok=>{if(ok&&on(k)&&channels[k].seq===seq){sequence(k,notes,type);return true}return false})}
 function media(k,src,rate,seq,fallback){const ch=channels[k];if(!src||!on(k)||seq!==ch.seq||!env.Audio)return false;let a;try{a=new env.Audio(src);a.preload="auto";a.volume=level(k)*.85;a.playbackRate=rate;ch.media=a;const finish=(failed)=>{if(ch.seq!==seq||ch.media!==a)return;clear(ch.timer);ch.timer=null;ch.media=null;a.onended=a.onerror=null;if(failed){try{a.pause();a.removeAttribute("src");a.load()}catch{}fallback?.()}else if(k==="voice")setDuck(false)};a.onended=()=>finish(false);a.onerror=()=>finish(true);ch.timer=timer(()=>finish(true),10000);Promise.resolve(a.play()).catch(()=>finish(true));return true}catch{clear(ch.timer);ch.timer=null;if(a&&ch.media===a){ch.media=null;a.onended=a.onerror=null;try{a.pause()}catch{}}return false}}
 function animal(i){if(!Number.isInteger(i)||i<0||i>=pets.length)return false;const p=pets[i];if(!p||hidden||!config.sound||!config.volumes.sound)return false;unlock();stop("sound");channels.sound.pet=i;const seq=channels.sound.seq,backup=()=>playSynth("sound",p[4],i===2||i===11?"sine":"triangle",seq);const src=p[0]&&env.PLUSH_ANIMAL_AUDIO?.[p[0]];if(!media("sound",src,p[1],seq,backup))backup();return true}
 function note(i){const notes=[261.63,293.66,329.63,349.23,392,440,493.88,523.25];if(!Number.isInteger(i)||i<0||i>=notes.length||hidden||!config.effects||!config.volumes.effects)return false;unlock();stop("effects");playSynth("effects",[[notes[i],notes[i],.38]],"sine",channels.effects.seq);return true}
 function effect(event){if(!Object.prototype.hasOwnProperty.call(effects,event)||hidden||!config.effects||!config.volumes.effects)return false;unlock();stop("effects");playSynth("effects",effects[event],"sine",channels.effects.seq);return true}
 function voice(text,i,lang,key){if(!Number.isInteger(i)||i<0||i>=pets.length||!["ru","en","ro"].includes(lang)||typeof text!=="string"||!text||hidden||!config.voice||!config.volumes.voice)return false;const sign=i+":"+lang+":"+text,t=now();if(sign===lastVoice&&t-lastAt<1100)return false;unlock();stop("voice");channels.voice.pet=i;const seq=channels.voice.seq,p=pets[i],pack=env.PLUSH_VOICE_PACK,src=pack?.[lang]?.[key]?.[p[3]];setDuck(true);
 function local(){if(!on("voice")||channels.voice.seq!==seq)return false;try{const synth=env.speechSynthesis,v=synth?.getVoices?.().find(x=>x.localService===true&&x.lang.toLowerCase().split(/[-_]/)[0]===lang);if(!v||!env.SpeechSynthesisUtterance){setDuck(false);return false}const u=new env.SpeechSynthesisUtterance(text.replace(/[💧🚿]/gu,""));u.voice=v;u.lang=v.lang;u.pitch=p[2];u.rate=.88;u.volume=level("voice")*.85;const finish=()=>{if(channels.voice.seq===seq){clear(channels.voice.timer);channels.voice.timer=null;setDuck(false)}};u.onend=finish;u.onerror=finish;channels.voice.timer=timer(()=>{if(channels.voice.seq===seq)stop("voice")},12000);synth.speak(u);return true}catch{if(channels.voice.seq===seq){clear(channels.voice.timer);channels.voice.timer=null;setDuck(false)}return false}}
 if(media("voice",src,p[2],seq,local)||local()){lastVoice=sign;lastAt=t;return true}return false}
 function startMusic(){if(musicTimer!==null||!on("music")||!ctx||ctx.state!=="running")return;const tick=()=>{musicTimer=null;if(!on("music")||ctx?.state!=="running")return;const song=songs[room]||songs.food,midi=song[musicStep++%song.length],f=440*2**((midi-69)/12);tone("music",f,f,room==="sleep"?.67:.34,0,"sine",.075);if(musicStep%4===1)tone("music",f/2,f/2,.55,0,"sine",.045);musicTimer=timer(tick,room==="sleep"?850:510)};tick()}
 function setRoom(r){if(!Object.prototype.hasOwnProperty.call(songs,r)||r===room)return;room=r;musicStep=0;lastVoice="";lastAt=-Infinity;stop("voice");stop("effects");stop("sound");haltMusic();if(on("music"))startMusic()}
 function visibility(value){hidden=!!value;if(hidden){enabled=false;stopAll();try{Promise.resolve(ctx?.suspend()).catch(()=>{})}catch{}}}
 function stopPet(i){for(const k of ["sound","voice"])if(channels[k].pet===i)stop(k)}
 function leave(){visibility(true)}
 return {apply,unlock,animal,effect,note,voice,setRoom,visibility,stopAll,stopPet,leave,profiles:pets,effects,songs,inspect:()=>({enabled,hidden,duck,room,musicTimer:musicTimer!==null,context:ctx?.state||"none",channels:Object.fromEntries(Object.entries(channels).map(([k,c])=>[k,{seq:c.seq,media:!!c.media,nodes:c.nodes.size}]))})}
}};
