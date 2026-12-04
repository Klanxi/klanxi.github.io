'use strict';
globalThis.PlushLiving=(function(){
 const art=globalThis.PlushLivingAssets;
 const slots={
 food:[["fridge","fridge",1,26,20,42],["cupboard","cupboard",24,19,24,23],["kitchenPrep","stove",78,28,20,37],["table","table",78,71,21,25]],
 bath:[["wash","shelf",2,20,21,26],["groom","towels",77,30,20,28],["bathTub","sink",1,48,22,29]],
 play:[["toys","toybox",1,27,22,35],["musical","piano",1,62,24,30],["creative","easel",78,29,21,39]],
 sleep:[["bedroom","wardrobe",1,25,22,45],["night","lamp",79,37,18,28]],
 garden:[["gardenPlay","swing",1,10,23,52],["gardenPlants","bed",77,28,22,42],["gardenWalk","picnic",76,72,23,24]]
 };
 const defaults={
 food:{fridge:["apple","banana","berry","carrot","cheese"],cupboard:["bread","porridge","cookie","milk","juice","tea"],kitchenPrep:["cutFruit","mixFruit","fruitBowl"],table:["jug","cup","spoon","dishes"]},
 bath:{bathTub:["shower","shampoo","towel","comb","duck","bubbles"],wash:["shower","shampoo","sponge","bubbles","water","towel"],groom:["towel","hairdryer","comb","shower","duck","shampoo"]},
 play:{toys:["ball","blocks","train","car","balloon","gameHub"],musical:["piano","drum","dance","gameHub"],creative:["draw","hug","matchGame","gameHub"]},
 sleep:{bedroom:["bed","cover","wake","light","story","bedStyle"],night:["light","story","bed","cover","wake","bedStyle"]},
 garden:{gardenPlay:["swing","ball","sand","slide"],gardenPlants:["plant","grow","harvest","flower"],gardenWalk:["walk","picnic","butterfly","hug"]}
 };
 const toolMap={bath:{shampoo:"shampoo",sponge:"sponge",duck:"duck",bubbles:"bubbles"},food:{cup:"cup",bread:"bread"},play:{blocks:"blocks",train:"train",piano:"piano",draw:"easel",drum:"xylophone"},sleep:{story:"book",light:"lamp"},garden:{swing:"swing",grow:"watering",harvest:"basket",picnic:"picnic",flower:"flowers"}};
 const extra={
 food:[["fruit","fruit",77,63,12,12,"apple"],["bread","bread",88,63,11,12,"bread"],["cup","cup",85,70,8,9,"milk"]],
 bath:[["shampoo","shampoo",2,43,8,13,"shampoo"],["sponge","sponge",12,47,9,10,"sponge"],["duck","duck",78,67,10,13,"duck"],["basket","basket",88,70,11,15,"towel"]],
 play:[["train","train",76,68,23,15,"train"],["blocks","blocks",84,83,14,14,"blocks"],["ballBasket","ballBasket",76,84,9,13,"ball"]],
 sleep:[["story","book",79,68,19,14,"story"],["pillow","pillow",2,75,18,14,"cover"]],
 garden:[["slide","slide",1,62,24,27,"slide"],["sand","sand",12,84,13,13,"sand"],["watering","watering",78,63,10,13,"grow"],["berries","berries",88,63,11,13,"harvest"],["flowers","flowers",2,85,10,12,"flower"]]
 };
 let fridge=false,showerPet=null,duckPet=null;let ride=null;
 const vector=body=>"data:image/svg+xml;charset=utf-8,"+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 160 130">'+body+'</svg>');
 const pictures={
 towel:vector('<defs><linearGradient id="a" x2=".9" y2="1"><stop stop-color="#fff0ee"/><stop offset=".55" stop-color="#f1aec7"/><stop offset="1" stop-color="#df88aa"/></linearGradient><pattern id="f" width="5" height="5" patternUnits="userSpaceOnUse"><circle cx="2" cy="2" r=".9" fill="#fff" opacity=".23"/></pattern></defs><rect x="22" y="18" width="116" height="96" rx="15" fill="url(#a)" stroke="#d58aaa" stroke-width="2"/><rect x="23" y="19" width="114" height="94" rx="14" fill="url(#f)"/><path d="M24 92H136M24 100H136" stroke="#fff0ed" stroke-width="4"/><path d="M80 49c-15-19-36 3 0 24 36-21 15-43 0-24Z" fill="#fff3ec" opacity=".9"/>'),
 comb:vector('<g fill="#a2d3c4" stroke="#78ad9f" stroke-width="2"><rect x="12" y="27" width="136" height="23" rx="10"/>'+Array.from({length:12},(_,i)=>'<rect x="'+(17+i*11)+'" y="45" width="6.5" height="'+(32+i%3*5)+'" rx="3"/>').join("")+'<path d="M15 35H145" stroke="#e7f9ef" stroke-width="4" stroke-linecap="round"/></g>'),
 bed:vector('<g stroke="#cb9d95" stroke-width="3"><path d="M21 102V28Q21 13 36 13Q52 13 52 28V103M138 102V75" fill="#f5b6c9"/><rect x="26" y="62" width="115" height="39" rx="12" fill="#fff1de"/><path d="M65 62H130Q141 62 141 74V101H65Z" fill="#c9b5ea"/><rect x="30" y="53" width="42" height="19" rx="9" fill="#fff8eb"/></g>'),
 cover:vector('<rect x="18" y="22" width="124" height="91" rx="18" fill="#c5b0e9" stroke="#ab91d5" stroke-width="3"/><path d="M22 35H138" stroke="#f9eef8" stroke-width="7"/><g fill="#fff6df">'+Array.from({length:12},(_,i)=>'<circle cx="'+(33+(i%4)*30)+'" cy="'+(52+Math.floor(i/4)*23)+'" r="3"/>').join("")+'</g>'),
 wake:vector('<g fill="#ffdb89" stroke="#ecc16a" stroke-width="3"><circle cx="80" cy="65" r="32"/>'+Array.from({length:8},(_,i)=>'<rect x="76" y="5" width="8" height="17" rx="4" transform="rotate('+(i*45)+' 80 65)"/>').join("")+'</g><g fill="#8f694a"><circle cx="69" cy="62" r="3"/><circle cx="91" cy="62" r="3"/><path d="M71 73Q80 82 89 73" fill="none" stroke="#8f694a" stroke-width="3" stroke-linecap="round"/></g>'),
 slide:vector('<g stroke-linecap="round" stroke-linejoin="round"><path d="M33 112V19M56 112V19M33 34H56M33 55H56M33 76H56M33 97H56" stroke="#c2a1c9" stroke-width="8"/><path d="M51 25H82Q94 25 98 39L111 74Q122 100 149 103V117Q108 117 91 90L74 50H51Z" fill="#f6aecb" stroke="#bd83ad" stroke-width="3"/><path d="M56 30H80Q89 30 94 43L107 77Q122 106 144 108" fill="none" stroke="#fff2e8" stroke-width="8"/><path d="M32 21Q32 8 44 8H55M57 21Q57 8 69 8H79" stroke="#e7c9ec" fill="none" stroke-width="7"/><ellipse cx="42" cy="116" rx="22" ry="5" fill="#80586b" opacity=".18"/></g>'),
 sand:vector('<ellipse cx="80" cy="97" rx="70" ry="24" fill="#d8a37c"/><ellipse cx="80" cy="88" rx="67" ry="25" fill="#f7dfac" stroke="#e6b783" stroke-width="8"/><path d="M54 86V54H66V42H76V54H88V42H99V86Z" fill="#eac28c" stroke="#c99768" stroke-width="3"/><path d="M69 86V72Q77 61 85 72V86" fill="#c99768"/><path d="M109 43L129 85" stroke="#a6b8d8" stroke-width="7" stroke-linecap="round"/><path d="M103 39Q111 27 119 39L114 50Z" fill="#ef9dbb"/>'),
 ball:vector('<circle cx="80" cy="65" r="47" fill="#f4adc9" stroke="#d09ab4" stroke-width="3"/><path d="M80 18Q112 63 80 112Q51 65 80 18" fill="#ffe3a3"/><path d="M39 42Q82 71 121 42Q127 52 127 64Q79 93 34 65Z" fill="#b4d9e7"/><ellipse cx="65" cy="37" rx="15" ry="8" fill="#fff" opacity=".65"/>'),
 flower:vector('<path d="M80 112V54M80 92L51 75M80 81L110 61" fill="none" stroke="#83ae70" stroke-width="9" stroke-linecap="round"/><g fill="#f5b0c9"><circle cx="80" cy="32" r="20"/><circle cx="58" cy="48" r="20"/><circle cx="102" cy="48" r="20"/><circle cx="66" cy="69" r="19"/><circle cx="94" cy="69" r="19"/></g><circle cx="80" cy="51" r="15" fill="#f7d78c"/>')
 };
 const asset=(room,id)=>art?.[room]?.[id]||pictures[id]||null;
 const backdrop=(room,portrait)=>asset(room,portrait?"portrait":"background");
 const tool=(room,id)=>asset(room,toolMap[room]?.[id])||pictures[id==="bedStyle"?"bed":id]||null;
 const actions=(room,group)=>defaults[room]?.[group]||[];
 function reset(){fridge=false;showerPet=duckPet=null;finishRide()}
 function shower(i){if(showerPet===i){showerPet=null;return false}showerPet=i;return true}
 function stopShower(){showerPet=null}
 function duck(i){duckPet=i}
 function syncPet(card,i,state){
  if(ride&&state.room!=="garden")finishRide();
  if(showerPet!==null&&(showerPet!==state.active||state.room!=="bath"))showerPet=null;const active=state.room==="bath"&&state.active===i,head=card.querySelector(".living-shower"),rain=card.querySelector(".living-rain"),ducky=card.querySelector(".living-duck"),running=active&&showerPet===i;
  head.hidden=!active;head.setAttribute("aria-pressed",String(running));head.setAttribute("aria-label",({ru:"Душ",en:"Shower",ro:"Duș"})[state.lang]);rain.hidden=!running;ducky.hidden=!(active&&duckPet===i);
  card.classList.toggle("living-bathing",active);
  if(state.room==="sleep")card.querySelector(".bed-headboard").style.setProperty("--headboard",'url("'+asset("sleep","headboard")+'")');
 }
 function makePet(card,target,i,button,perform){
  const head=button("",()=>perform("shower",i),"living-shower");head.setAttribute("aria-label","🚿");head.innerHTML='<svg viewBox="0 0 120 66" aria-hidden="true"><defs><linearGradient id="shower-metal-'+i+'"><stop stop-color="#ded7f0"/><stop offset=".55" stop-color="#a89cbd"/><stop offset="1" stop-color="#e7e0f2"/></linearGradient></defs><path d="M107 65V24Q107 7 90 7H63V22" fill="none" stroke="url(#shower-metal-'+i+')" stroke-width="11" stroke-linecap="round"/><ellipse cx="61" cy="30" rx="36" ry="13" fill="#d4c9e5" stroke="#a79ab9" stroke-width="2"/><ellipse cx="61" cy="35" rx="34" ry="10" fill="#b9b4ce"/>'+Array.from({length:7},(_,j)=>'<circle cx="'+(34+j*9)+'" cy="35" r="2.1" fill="#807b9e"/>').join("")+'</svg>';
  const rain=document.createElement("div");rain.className="living-rain";rain.setAttribute("aria-hidden","true");for(let j=0;j<18;j++){const d=document.createElement("i");d.style.setProperty("--x",((j*31)%88+6)+"%");d.style.setProperty("--delay",(-j*.073)+"s");d.style.setProperty("--duration",(.58+(j%4)*.09)+"s");rain.append(d)}
  const im=document.createElement("img");im.className="living-duck";im.src=asset("bath","duck");im.alt="";im.draggable=false;head.hidden=rain.hidden=im.hidden=true;target.append(rain,im);const z=document.createElement("span");z.className="living-sleep-z";z.textContent="Z z";z.hidden=true;z.setAttribute("aria-hidden","true");target.append(z);card.append(head);
 }
 function renderObjects({el,state,group,selected,activate,perform,wireDrag,translate,labels,button,image}){
  const room=state.room,defs=slots[room],key=room+":"+state.lang;el.dataset.plant=String(state.plant);el.dataset.party=String(state.party.length);
  if(el.dataset.livingKey!==key){el.dataset.livingKey=key;el.replaceChildren();
   for(const [g,id,x,y,w,h] of defs){
    const b=button("",()=>{if(room==="food"&&g==="fridge")fridge=!fridge;activate(g);if(room==="play"&&g==="musical")perform("piano");if(room==="play"&&g==="creative")perform("draw");if(room==="sleep"&&g==="night")perform("light");if(room==="garden"&&g==="gardenPlay")perform("swing");},"room-object living-object");
    b.dataset.group=g;b.dataset.asset=id;b.style.cssText="--x:"+x+"%;--y:"+y+"%;--w:"+w+"%;--h:"+h+"%";const n=globalThis.PlushRooms.groups[room].find(a=>a[0]===g);const label=translate(id==="sink"?["Раковина","Sink","Chiuvetă"]:id==="wardrobe"?["Шкаф","Wardrobe","Dulap"]:id==="lamp"?["Ночник","Night light","Veioză"]:n[2]);b.setAttribute("aria-label",label);b.append(image(asset(room,id),"furniture-picture",""));const l=document.createElement("strong");l.textContent=label;b.append(l);el.append(b)
   }
   for(const [id,src,x,y,w,h,action] of extra[room]){
    const b=button("",()=>perform(action),"living-item");b.dataset.id=action;b.dataset.asset=src;b.style.cssText="--x:"+x+"%;--y:"+y+"%;--w:"+w+"%;--h:"+h+"%";b.setAttribute("aria-label",translate(labels[action]));b.append(image(asset(room,src),"living-item-picture",""));if(globalThis.PlushRooms.canTarget(action,"pet")||globalThis.PlushRooms.objectTarget(action))wireDrag(b,action);el.append(b)
   }
  }
  for(const b of el.querySelectorAll("[data-group]")){const g=b.dataset.group;b.setAttribute("aria-pressed",String(g===group));b.dataset.selected=String(g===group);const id=b.dataset.asset,src=asset(room,id==="fridge"&&fridge?"fridgeOpen":id);if(b.firstChild.getAttribute("src")!==src)b.firstChild.src=src;if(g==="gardenPlants"){const phase=state.plant===3?["Ягоды","Berries","Fructe"]:state.plant?["Росток","Sprout","Lăstar"]:["Грядка","Garden bed","Strat"];b.querySelector("strong").textContent=translate(phase);b.setAttribute("aria-label",translate(phase))}if(g==="fridge"){b.setAttribute("aria-expanded",String(fridge));const label=fridge?["Открыт","Open","Deschis"]:["Холодильник","Fridge","Frigider"];b.querySelector("strong").textContent=translate(label)}}
  for(const b of el.querySelectorAll(".living-item")){b.hidden=(room==="food"&&["apple","bread","milk"].includes(b.dataset.id)&&group==="fridge"&&!fridge)||(room==="garden"&&((b.dataset.id==="harvest"&&state.plant!==3)||(b.dataset.id==="grow"&&![1,2].includes(state.plant))||(b.dataset.id==="flower"&&group!=="gardenWalk")||(b.dataset.id==="sand"&&group!=="gardenPlay")));}
 }
 function finishRide(){if(!ride)return;const old=ride;ride=null;clearTimeout(old.timer);old.motion?.cancel();old.swingMotion?.cancel();old.ghost.remove();old.sprite.classList.remove("living-riding")}
 function ridePet(card,event){
  const room=card.closest(".room");if(room?.dataset.room!=="garden")return;
  const target=room.querySelector(event==="swing"?'.living-object[data-asset="swing"]':'.living-item[data-asset="slide"]'),sprite=card.querySelector(".sprite");
  if(!target||!sprite||typeof sprite.animate!=="function"||target.getBoundingClientRect().width<44)return;
  finishRide();const scene=room.getBoundingClientRect(),a=sprite.getBoundingClientRect(),b=target.getBoundingClientRect();
  const h=Math.min(a.height,b.height*.58,b.width*.85*a.height/Math.max(1,a.width)),w=h*a.width/Math.max(1,a.height);
  const ghost=document.createElement("div");ghost.className="living-ride-ghost";ghost.setAttribute("aria-hidden","true");const clone=sprite.cloneNode(true);clone.classList.remove("living-riding");clone.querySelectorAll("canvas").forEach(n=>n.remove());ghost.append(clone);
  const x=b.left-scene.left+b.width*(event==="swing"?.5:.37)-w/2,y=b.top-scene.top+b.height*(event==="swing"?.82:.40)-h;
  Object.assign(ghost.style,{left:x+"px",top:y+"px",width:w+"px",height:h+"px"});room.append(ghost);sprite.classList.add("living-riding");
  const start='translate('+(a.left-scene.left-x+(a.width-w)/2)+'px,'+(a.top-scene.top-y+a.height-h)+'px) scale('+a.height/h+')';
  const mid=event==="swing"?[{transform:"rotate(-12deg) translateY(-6px)"},{transform:"rotate(12deg) translateY(-6px)"},{transform:"rotate(-10deg) translateY(-4px)"}]:[{transform:"translate(0,0)"},{transform:'translate('+b.width*.20+'px,'+b.height*.22+'px) rotate(8deg)'},{transform:'translate('+b.width*.44+'px,'+b.height*.49+'px) rotate(10deg)'}];
  const duration=event==="swing"?2300:1650;
  const motion=ghost.animate([{transform:start,offset:0},{transform:"none",offset:.18},...mid.map((f,j)=>({...f,offset:.3+j*.22})),{transform:start,offset:1}],{duration,easing:"ease-in-out"});
  let swingMotion=null;if(event==="swing")swingMotion=target.querySelector("img")?.animate([{transform:"rotate(0)"},{transform:"rotate(-7deg)"},{transform:"rotate(7deg)"},{transform:"rotate(-5deg)"},{transform:"rotate(0)"}],{duration,transformOrigin:"50% 5%",easing:"ease-in-out"});
  ride={ghost,sprite,motion,swingMotion,timer:setTimeout(finishRide,duration+30)};
 }
 function sleepScale(size){const r=size[0]/size[1],s=Math.sin(87*Math.PI/180),c=Math.cos(87*Math.PI/180);return Math.min(.68,.94*r/(s+r*c),.44/(r*s+c))}
 function foam(layer,level,i){
  const group=document.createElement("span");group.className="living-foam";group.setAttribute("aria-hidden","true");
  const start=(globalThis.PlushCore?.sizes?.[i]?.[1]||369)<350?61:65;
  const positions=[[32,4,12],[48,2,14],[62,7,10],[22,12,10],[40,15,12],[55,13,11],[73,16,9],[30,23,12],[47,25,12],[63,25,10],[20,28,7],[75,29,7],[37,7,7],[56,21,8],[32,32,9],[51,32,8],[66,34,7],[42,31,6]];
  for(const [j,[x,y,w]] of positions.slice(0,6*Math.min(3,Math.max(1,level))).entries()){
   const bubble=document.createElement("i");bubble.style.setProperty("--x",x+"%");bubble.style.setProperty("--y",Math.min(91,start+y*.72)+"%");bubble.style.setProperty("--w",w+"%");bubble.style.setProperty("--delay",(-j*.14)+"s");group.append(bubble)
  }layer.append(group);
 }
 function careTool(card,event){
  const target=card.querySelector(".pet-target");if(!target)return;
  target.querySelector(".living-care-tool")?.remove();
  const tool=document.createElement("img");tool.className="living-care-tool "+(event==="dry"?"is-towel":event==="brush"?"is-comb":"is-soap");tool.src=event==="dry"?pictures.towel:event==="brush"?pictures.comb:asset("bath","shampoo");tool.alt="";tool.setAttribute("aria-hidden","true");target.append(tool);
  setTimeout(()=>tool.remove(),900);
 }
 function animate(card,event){
  if(!card)return;if(["dry","brush","soap"].includes(event)&&card.closest(".room")?.dataset.room==="bath")careTool(card,event);if(matchMedia("(prefers-reduced-motion: reduce)").matches)return;
  if(ride)finishRide();
  if(["swing","slide"].includes(event)){ridePet(card,event);return}
  if(event==="ball"){const b=document.createElement("span");b.className="living-ball";b.setAttribute("aria-hidden","true");card.querySelector(".pet-target").append(b);setTimeout(()=>b.remove(),1050)}
  if(["cover","uncover"].includes(event)){const n=card.querySelector(".pet-target");n.classList.remove("living-"+event+"-fx");void n.offsetWidth;n.classList.add("living-"+event+"-fx");setTimeout(()=>n.classList.remove("living-"+event+"-fx"),700)}
 }
 return {asset,backdrop,tool,actions,renderObjects,makePet,syncPet,reset,shower,stopShower,isShower:i=>showerPet===i,duck,animate,foam,sleepScale,slots,defaults};
})();
