'use strict';
globalThis.PlushLiving=(function(){
 const art=globalThis.PlushLivingAssets;
 const slots={
 food:[["fridge","fridge",2,12,24,39],["cupboard","cupboard",28,11,24,27],["kitchenPrep","stove",53,13,21,36],["table","table",75,22,24,26]],
 bath:[["wash","shelf",2,15,24,30],["groom","towels",74,14,24,26],["bathTub","sink",3,49,20,23]],
 play:[["toys","toybox",2,16,27,32],["musical","piano",32,12,33,34],["creative","easel",72,13,27,36]],
 sleep:[["bedroom","wardrobe",2,13,22,39],["night","lamp",76,13,20,33]],
 garden:[["gardenPlay","swing",3,12,28,37],["gardenPlants","bed",35,12,32,37],["gardenWalk","picnic",69,23,30,26]]
 };
 const defaults={
 food:{fridge:["apple","banana","berry","carrot","cheese"],cupboard:["bread","porridge","cookie","milk","juice","tea"],kitchenPrep:["cutFruit","mixFruit","fruitBowl"],table:["jug","cup","spoon","dishes"]},
 bath:{bathTub:["shower","shampoo","towel","comb","duck","bubbles"],wash:["shower","shampoo","sponge","bubbles","water","towel"],groom:["towel","hairdryer","comb","shower","duck","shampoo"]},
 play:{toys:["ball","blocks","train","car","balloon","gameHub"],musical:["piano","drum","dance","gameHub"],creative:["draw","hug","matchGame","gameHub"]},
 sleep:{bedroom:["bed","cover","wake","light","story","bedStyle"],night:["light","story","bed","cover","wake","bedStyle"]},
 garden:{gardenPlay:["swing","ball","sand","slide"],gardenPlants:["plant","grow","harvest","flower"],gardenWalk:["walk","picnic","butterfly","hug"]}
 };
 const toolMap={bath:{shampoo:"shampoo",sponge:"sponge",duck:"duck",bubbles:"bubbles",towel:"towels"},food:{cup:"cup",bread:"bread"},play:{blocks:"blocks",train:"train",piano:"piano",draw:"easel",drum:"xylophone"},sleep:{story:"book",light:"lamp"},garden:{swing:"swing",grow:"watering",harvest:"basket",picnic:"picnic",flower:"flowers"}};
 const extra={
 food:[["fruit","fruit",30,39,17,14,"apple"],["bread","bread",45,39,15,14,"bread"],["cup","cup",81,44,12,13,"milk"]],
 bath:[["shampoo","shampoo",4,45,12,17,"shampoo"],["sponge","sponge",16,46,11,12,"sponge"],["duck","duck",76,46,14,15,"duck"],["basket","basket",86,54,13,15,"towel"]],
 play:[["train","train",2,47,25,17,"train"],["blocks","blocks",77,47,17,16,"blocks"],["ballBasket","ballBasket",2,66,17,17,"ball"]],
 sleep:[["story","book",76,48,19,15,"story"],["pillow","pillow",3,55,15,13,"cover"]],
 garden:[["watering","watering",3,51,17,18,"grow"],["berries","berries",72,49,24,19,"harvest"],["flowers","flowers",5,72,14,17,"flower"]]
 };
 let fridge=false,showerPet=null,duckPet=null;
 const asset=(room,id)=>art?.[room]?.[id]||null;
 const backdrop=(room,portrait)=>asset(room,portrait?"portrait":"background");
 const tool=(room,id)=>asset(room,toolMap[room]?.[id]);
 const actions=(room,group)=>defaults[room]?.[group]||[];
 function reset(){fridge=false;showerPet=duckPet=null}
 function shower(i){if(showerPet===i){showerPet=null;return false}showerPet=i;return true}
 function stopShower(){showerPet=null}
 function duck(i){duckPet=i}
 function syncPet(card,i,state){
  if(showerPet!==null&&showerPet!==state.active)showerPet=null;const active=state.room==="bath"&&state.active===i,head=card.querySelector(".living-shower"),rain=card.querySelector(".living-rain"),ducky=card.querySelector(".living-duck"),running=active&&showerPet===i;
  head.hidden=!active;head.setAttribute("aria-pressed",String(running));head.setAttribute("aria-label",({ru:"Душ",en:"Shower",ro:"Duș"})[state.lang]);rain.hidden=!running;ducky.hidden=!(active&&duckPet===i);
  card.classList.toggle("living-bathing",active);
  if(state.room==="sleep")card.querySelector(".bed-headboard").style.setProperty("--headboard",'url("'+asset("sleep","headboard")+'")');
 }
 function makePet(card,target,i,button,perform){
  const head=button("",()=>perform("shower",i),"living-shower");head.setAttribute("aria-label","🚿");head.innerHTML='<svg viewBox="0 0 120 66" aria-hidden="true"><defs><linearGradient id="shower-metal-'+i+'"><stop stop-color="#ded7f0"/><stop offset=".55" stop-color="#a89cbd"/><stop offset="1" stop-color="#e7e0f2"/></linearGradient></defs><path d="M107 65V24Q107 7 90 7H63V22" fill="none" stroke="url(#shower-metal-'+i+')" stroke-width="11" stroke-linecap="round"/><ellipse cx="61" cy="30" rx="36" ry="13" fill="#d4c9e5" stroke="#a79ab9" stroke-width="2"/><ellipse cx="61" cy="35" rx="34" ry="10" fill="#b9b4ce"/>'+Array.from({length:7},(_,j)=>'<circle cx="'+(34+j*9)+'" cy="35" r="2.1" fill="#807b9e"/>').join("")+'</svg>';
  const rain=document.createElement("div");rain.className="living-rain";rain.setAttribute("aria-hidden","true");for(let j=0;j<18;j++){const d=document.createElement("i");d.style.setProperty("--x",((j*31)%88+6)+"%");d.style.setProperty("--delay",(-j*.073)+"s");d.style.setProperty("--duration",(.58+(j%4)*.09)+"s");rain.append(d)}
  const im=document.createElement("img");im.className="living-duck";im.src=asset("bath","duck");im.alt="";im.draggable=false;head.hidden=rain.hidden=im.hidden=true;target.append(rain,im);card.append(head);
 }
 function renderObjects({el,state,group,selected,activate,perform,wireDrag,translate,labels,button,image}){
  const room=state.room,defs=slots[room],key=room+":"+state.lang;el.dataset.plant=String(state.plant);el.dataset.party=String(state.party.length);
  if(el.dataset.livingKey!==key){el.dataset.livingKey=key;el.replaceChildren();
   for(const [g,id,x,y,w,h] of defs){
    const b=button("",()=>{if(room==="food"&&g==="fridge")fridge=!fridge;activate(g);if(room==="play"&&g==="musical")perform("piano");if(room==="play"&&g==="creative")perform("draw");if(room==="sleep"&&g==="night")perform("light");if(room==="garden"&&g==="gardenPlants"&&!selected){/* group selection exposes planting tools */}},"room-object living-object");
    b.dataset.group=g;b.dataset.asset=id;b.style.cssText="--x:"+x+"%;--y:"+y+"%;--w:"+w+"%;--h:"+h+"%";const n=globalThis.PlushRooms.groups[room].find(a=>a[0]===g);const label=translate(n[2]);b.setAttribute("aria-label",label);b.append(image(asset(room,id),"furniture-picture",""));const l=document.createElement("strong");l.textContent=label;b.append(l);el.append(b)
   }
   for(const [id,src,x,y,w,h,action] of extra[room]){
    const b=button("",()=>perform(action),"living-item");b.dataset.id=action;b.dataset.asset=src;b.style.cssText="--x:"+x+"%;--y:"+y+"%;--w:"+w+"%;--h:"+h+"%";b.setAttribute("aria-label",translate(labels[action]));b.append(image(asset(room,src),"living-item-picture",""));if(globalThis.PlushRooms.canTarget(action,"pet")||globalThis.PlushRooms.objectTarget(action))wireDrag(b,action);el.append(b)
   }
  }
  for(const b of el.querySelectorAll("[data-group]")){const g=b.dataset.group;b.setAttribute("aria-pressed",String(g===group));b.dataset.selected=String(g===group);const id=b.dataset.asset,src=asset(room,id==="fridge"&&fridge?"fridgeOpen":id);if(b.firstChild.src!==src)b.firstChild.src=src}
  for(const b of el.querySelectorAll(".living-item")){b.hidden=room==="garden"&&((b.dataset.id==="harvest"&&state.plant!==3)||(b.dataset.id==="grow"&&state.plant!==1));}
 }
 function animate(card,event){
  if(!card||matchMedia("(prefers-reduced-motion: reduce)").matches)return;
  if(event==="ball"){const b=document.createElement("span");b.className="living-ball";b.setAttribute("aria-hidden","true");card.querySelector(".pet-target").append(b);setTimeout(()=>b.remove(),1050)}
  if(["brush","dry","bed","cover","wake"].includes(event)){const n=card.querySelector(".pet-target");n.classList.remove("living-"+event+"-fx");void n.offsetWidth;n.classList.add("living-"+event+"-fx");setTimeout(()=>n.classList.remove("living-"+event+"-fx"),700)}
 }
 return {asset,backdrop,tool,actions,renderObjects,makePet,syncPet,reset,shower,stopShower,isShower:i=>showerPet===i,duck,animate,slots,defaults};
})();
