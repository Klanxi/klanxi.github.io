'use strict';
const assert=require('node:assert/strict');require('../games.js');require('../core.js');require('../games-ui.js');require('../props.js');
function uiTests(C,G,U,P,assert){
 let checks=0,renders=0,assets=0,notes=0;const check=(v,m)=>{assert(v,m);checks++};
 class N{constructor(tag,cls="",txt=""){this.tag=tag;this.className=cls;this.children=[];this.dataset={};this.style={setProperty(k,v){this[k]=v}};this.attributes={};this.textContent=txt||"";this.classList={add:k=>{this.className+=" "+k},toggle:(k,v)=>{if(v)this.className+=" "+k}};this.disabled=false}append(...nodes){this.children.push(...nodes)}replaceChildren(...nodes){this.children=nodes}setAttribute(k,v){this.attributes[k]=v}}
 const all=(n,p)=>[...(p(n)?[n]:[]),...n.children.flatMap(x=>all(x,p))],has=(n,k)=>n.className.split(" ").includes(k);
 for(let lang=0;lang<3;lang++){
  let opened=[],played=[];const make=(onmove=()=>{})=>({node:(tag,cls,txt)=>new N(tag,cls,txt),button:(txt,fn,cls)=>{const n=new N("button",cls,txt);n.click=()=>{if(!n.disabled)fn()};return n},t:a=>a[lang],sprites:Array.from({length:13},(_,i)=>"pet"+i),names:i=>"name"+i,openGame:id=>opened.push(id),back:()=>{},again:()=>{},note:i=>played.push(i),move:onmove});
  let root=new N("root");U.menu(root,make());const menu=all(root,n=>has(n,"mini-menu-item"));check(menu.length===12,"menu twelve");menu.forEach(n=>n.click());check(opened.length===12&&new Set(opened).size===12,"all menu callbacks");
  for(let pet=0;pet<13;pet++)for(const id of G.ids){let s=G.initial(),calls=[];const ui=make((turn,choice)=>calls.push({turn,choice})),b=G.board(id,pet,s.round);
   root=new N("root");U.render(root,ui,id,pet,s,"",false);let tiles=all(root,n=>has(n,"mini-tile"));check(tiles.length===b.total,"tile count "+id);check(tiles.every(n=>n.attributes["aria-label"]),"labeled tiles "+id);const choice=id==="memory"||id==="bubble"?0:id==="pyramid"||id==="puzzle"?0:b.target;const button=tiles.find(n=>Number(n.dataset.choice)===choice);check(!!button&&!button.disabled,"expected available "+id);button.click();check(calls.length===1&&calls[0].turn===0&&calls[0].choice===choice,"actual callback "+id);
   const m=G.move(id,pet,s,0,choice);check(!!m,"valid move "+id);root=new N("root");U.render(root,ui,id,pet,m.state,"",m.won);if(m.won)check(all(root,n=>has(n,"mini-celebrate")).length===1,"win screen");else if(id==="memory"||id==="bubble"||id==="pyramid"||id==="puzzle")check(all(root,n=>has(n,"mini-tile")).some(n=>n.disabled),"progress disabled "+id);if(id==="puzzle"){const pieces=all(root,n=>has(n,"mini-piece"));const size=C.sizes[b.pet];check(pieces.every(n=>Math.abs(parseFloat(n.style.width)-80*size[0]/size[1]/3)<1e-6),"puzzle ratio")}
   if(id==="memory"){const wrong=b.cards.findIndex(v=>v!==b.cards[0]),first=G.move(id,pet,G.initial(),0,0).state,second=G.move(id,pet,first,1,wrong).state;const mismatch=new N("root");U.render(mismatch,ui,id,pet,second,"",false);const buttons=all(mismatch,n=>has(n,"mini-tile"));check(!buttons[0].disabled&&!buttons[wrong].disabled,"both mismatched cards can be next first choice")}
   renders+=2
  }
  root=new N("root");U.piano(root,make());const keys=all(root,n=>has(n,"mini-key"));check(keys.length===8,"eight keys");keys.forEach(n=>n.click());check(played.slice(-8).join(",")==="0,1,2,3,4,5,6,7","eight notes");notes+=8;
  root=new N("root");U.coloring(root,make());const palette=all(root,n=>has(n,"color-swatch")),parts=all(root,n=>has(n,"flower-part"));check(palette.length===6&&parts.length===7,"coloring controls");palette[2].click();parts.forEach(n=>n.click());check(parts.every(n=>n.style.backgroundColor===palette[2].dataset.color),"coloring applied");all(root,n=>n.tag==="button"&&n.textContent===U.labels.clear[lang])[0].click();check(parts.every(n=>n.style.backgroundColor===""),"clear coloring")
 }
 const base=C.normalize();for(const id of P.itemIds)for(const state of [base,{...base,room:"bath",bathLevel:3,tap:true,plant:3,dark:true,cups:Array(13).fill(true)}]){const uri=P.itemSvg(id,state);const svg=decodeURIComponent(uri.split(",")[1]);check(svg.startsWith("<svg ")&&svg.endsWith("</svg>")&&!/undefined|NaN|<script/i.test(svg),"tool art "+id);assets++}
 check(P.svg("constructor",base)===null&&P.itemSvg("toString",base)===null,"invalid artwork IDs");
 return {checks,renders,assets,notes}
}
console.log(JSON.stringify({...uiTests(globalThis.PlushCore,globalThis.PlushGames,globalThis.PlushGameUI,globalThis.PlushProps,assert),status:'pass',environment:'node mock nodes, not browser'}));
