'use strict';
globalThis.PlushMotion=(function(){
  // Original photos are not a skeletal rig. These are whole-sprite poses.
  const profiles=[[3.4,-2,7],[2.7,4,12],[3.1,-3,14],[2.8,3,11],[4.4,1,5],[2.5,-4,14],[3.2,3,8],[3.5,-2,7],[2.4,4,13],[4.7,-1,4],[2.9,3,10],[2.8,-4,10],[4.1,2,6]];
  const active=new Map();
  const pose=(x=0,y=0,r=0,sx=1,sy=1)=>({transform:`translate(${x}px,${y}px) rotate(${r}deg) scale(${sx},${sy})`});
  function idle(sprite,i){const p=profiles[i]||profiles[0];sprite.style.setProperty('--idle-time',p[0]+'s');sprite.style.setProperty('--idle-delay',(-i*.19)+'s');sprite.style.setProperty('--breath-x',String(1.009+Math.abs(p[1])*.002));sprite.style.setProperty('--breath-y',String(.994-Math.abs(p[1])*.001))}
  function stop(i){const a=active.get(i);if(a){active.delete(i);a.cancel()}}
  function play(card,i,event){if(!card||typeof card.querySelector('.sprite')?.animate!=='function'||globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches)return;
    const sprite=card.querySelector('.sprite');if(!sprite)return;
    const [,rawTilt,jump]=profiles[i]||profiles[0],tilt=rawTilt*.65;let frames,duration=650;
    switch(event){
      case 'eat':case 'drink':frames=[pose(),pose(0,0,tilt/2,1.018,.965),pose(),pose(0,0,-tilt/2,1.015,.965),pose()];duration=760;break;
      case 'water':case 'soap':case 'rinse':case 'rinsed':case 'dry':frames=[pose(),pose(-2,0,-tilt),pose(2,0,tilt),pose(-1,0,-tilt),pose()];duration=560;break;
      case 'brush':case 'hug':frames=[pose(),pose(0,0,tilt,1.015,.99),pose(0,0,-tilt*.5),pose()];break;
      case 'cover':case 'uncover':frames=[pose(),pose(0,0,tilt*.35,1.012,.985),pose()];duration=460;break;
      case 'story':frames=[pose(),pose(0,0,tilt*.3),pose()];duration=1100;break;
      case 'piano':case 'drum':frames=[pose(),pose(-2,-3,-tilt),pose(2,-3,tilt),pose()];duration=700;break;
      case 'bed':frames=[pose(),pose(0,0,tilt*.5,1.02,.97),pose()];duration=900;break;
      case 'swing':case 'slide':case 'walk':case 'dance':frames=[pose(),pose(-4,-jump,-tilt),pose(4,-jump,tilt),pose(-3,-jump*.6,-tilt),pose()];duration=950;break;
      case 'dress':frames=[pose(),pose(0,-3,-tilt),pose(0,-3,tilt),pose()];break;
      case 'join':case 'miniWin':case 'wake':case 'ball':case 'duck':case 'flower':case 'butterfly':case 'blocks':case 'train':case 'car':case 'balloon':case 'matchWin':case 'harvest':case 'bubble':frames=[pose(),pose(0,-jump,tilt),pose(0,0,0,1.025,.97),pose()];break;
      default:return;
    }
    stop(i);let a;try{a=sprite.animate(frames,{duration,easing:'ease-in-out'})}catch{return}active.set(i,a);const clean=()=>{if(active.get(i)===a)active.delete(i)};a.onfinish=clean;a.oncancel=clean;
  }
  function clear(){for(const i of [...active.keys()])stop(i)}
  return {profiles,idle,play,stop,clear};
})();
