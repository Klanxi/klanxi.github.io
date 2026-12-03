'use strict';
globalThis.PlushGames=(function games(){
 const ids=["color","shape","count","size","memory","bubble","pyramid","puzzle","hide","sort"];
 const own=(o,k)=>Object.prototype.hasOwnProperty.call(o,k);
 const n=(v,lo,hi,d=lo)=>Number.isInteger(v)?Math.max(lo,Math.min(hi,v)):d;
 const perm=(a,seed)=>{a=a.slice();let x=(seed+1)>>>0;for(let i=a.length-1;i>0;i--){x=(Math.imul(x,1664525)+1013904223)>>>0;const j=x%(i+1);[a[i],a[j]]=[a[j],a[i]]}return a};
 function initial(round=0,turn=0,wins=0){return {round,turn,wins,mask:0,first:-1,second:-1,step:0}}
 function board(id,p,round){const seed=round*97+p*43+17,target=(round+p*2)%3;
  if(id==="memory"){const picks=perm(Array.from({length:13},(_,i)=>i),seed).slice(0,3);return {cards:perm([...picks,...picks],seed+29),total:6}}
  if(id==="bubble")return {total:6};
  if(id==="pyramid"||id==="puzzle")return {order:perm([0,1,2],seed),total:3,pet:(p+round)%13};
  if(id==="hide")return {order:perm([0,1,2],seed),target,total:3,pet:(p+round*3)%13};
  if(id==="size")return {order:perm([0,1,2],seed),target:round%2?2:0,total:3};
  if(id==="sort")return {order:perm([0,1,2],seed),target:round%2?1:0,total:3};
  return {order:perm([0,1,2],seed),target,total:3}
 }
 function normalize(id,p,v){let s=initial(n(v?.round,0,100000),n(v?.turn,0,1000000),n(v?.wins,0,100000));if(id==="memory"){const b=board(id,p,s.round);s.mask=n(v?.mask,0,63);for(let j=0;j<6;j++){const mate=b.cards.findIndex((k,i)=>k===b.cards[j]&&i!==j);if(Boolean(s.mask&(1<<j))!==Boolean(s.mask&(1<<mate)))s.mask=0}if(s.mask===63)s.mask=0;s.first=n(v?.first,-1,5,-1);s.second=n(v?.second,-1,5,-1);if(s.first<0||(s.mask&(1<<s.first)))s.first=-1;if(s.second===s.first||s.first<0||s.second<0||(s.mask&(1<<s.second))||b.cards[s.first]===b.cards[s.second])s.second=-1}
  if(id==="bubble")s.mask=n(v?.mask,0,62);if(id==="hide")s.mask=n(v?.mask,0,7)&~(1<<board(id,p,s.round).target);if(id==="pyramid"||id==="puzzle")s.step=n(v?.step,0,2);return s
 }
 function normalizeBook(raw,p){return Object.fromEntries(ids.map(id=>[id,normalize(id,p,raw?.[id])]))}
 function move(id,p,raw,turn,choice){if(!ids.includes(id)||!Number.isInteger(p)||p<0||p>=13)return null;const s=normalize(id,p,raw),b=board(id,p,s.round);if(!Number.isInteger(turn)||turn!==s.turn||s.turn>=1000000||s.round>=100000||!Number.isInteger(choice)||choice<0||choice>=b.total)return null;
  let done=false,good=true;
  if(id==="memory"){
   if(s.second!==-1){s.first=-1;s.second=-1}
   if(s.mask&(1<<choice)||s.first===choice)return null;
   if(s.first<0)s.first=choice;
   else if(b.cards[s.first]===b.cards[choice]){s.mask|=(1<<s.first)|(1<<choice);s.first=-1;done=s.mask===63}
   else{s.second=choice;good=false}
  }else if(id==="bubble"){if(s.mask&(1<<choice))return null;s.mask|=1<<choice;done=s.mask===63}
  else if(id==="hide"){if(s.mask&(1<<choice))return null;good=choice===b.target;done=good;if(!good)s.mask|=1<<choice}
  else if(id==="pyramid"||id==="puzzle"){good=choice===s.step;if(good){s.step++;done=s.step===3}}
  else{good=choice===b.target;done=good}
  s.turn++;return {state:done?initial(s.round+1,s.turn,s.wins+1):s,event:done?"miniWin":good?"miniStep":"tryAgain",won:done,good}
 }
 return {ids,initial,board,normalize,normalizeBook,move,perm};
})();
