'use strict';
globalThis.PlushRig={create:function createRig(env=globalThis){
 // Original photograph pixel coordinates: [cx,cy,rx,ry] for each eye,
 // and a conservative muzzle region. These are not independent body parts.
 const profiles=[
 [[73,134,31,33],[167,134,31,33],[118,192,31,22],3.8],
 [[74,139,30,31],[161,140,30,31],[120,189,34,22],3.1],
 [[71,163,31,31],[151,164,30,31],[111,212,30,18],4.4],
 [[76,141,32,32],[162,148,31,32],[120,198,29,20],3.3],
 [[74,94,28,26],[168,94,28,26],null,5.0],
 [[81,106,31,30],[167,111,29,30],[122,174,32,21],3.5],
 [[96,131,28,28],[178,132,28,28],[137,178,35,24],3.9],
 [[78,130,27,24],[157,130,26,24],[119,175,23,16],3.7],
 [[79,121,29,28],[164,123,28,28],[126,154,31,20],3.0],
 [[74,111,23,29],[194,111,24,29],[137,158,27,13],5.2],
 [[182,108,34,36],[277,105,33,35],[238,158,35,20],3.4],
 [[94,112,34,34],[197,110,33,34],[155,148,28,25],3.2],
 [[105,165,32,32],[210,163,31,32],[158,213,38,20],4.8]
 ];
 const entries=new Map();
 let talker=null;
 const reduced=()=>!!env.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
 const valid=i=>Number.isInteger(i)&&i>=0&&i<profiles.length;
 function bounds(region,w,h){const [cx,cy,rx,ry]=region;const x=Math.max(0,Math.floor(cx-rx*1.25)),y=Math.max(0,Math.floor(cy-ry*1.25)),right=Math.min(w,Math.ceil(cx+rx*1.25)),bottom=Math.min(h,Math.ceil(cy+ry*1.25));return {x,y,w:right-x,h:bottom-y}}
 // Render a local feathered patch from the real photo. No painted-on pupils
 // or replacement cartoon mouth. Closed-eye appearance is an approximation.
 function patch(img,region,mode,doc,pixels){
  const w=img.naturalWidth,h=img.naturalHeight,b=bounds(region,w,h),[cx,cy,rx,ry]=region;
  if(b.w<2||b.h<2)return null;
  const canvas=doc.createElement("canvas");canvas.width=b.w;canvas.height=b.h;
  const ctx=canvas.getContext("2d");if(!ctx)return null;
  const data=pixels||texture(img,doc);if(!data)return null;const out=ctx.createImageData(b.w,b.h);
  for(let y=0;y<b.h;y++)for(let x=0;x<b.w;x++){
   const gx=b.x+x,gy=b.y+y,u=(gx-cx)/rx,v=(gy-cy)/ry,d=Math.hypot(u,v);if(d>=1.23)continue;
   const alpha=Math.max(0,Math.min(1,(1.23-d)/.26)),weight=Math.max(0,1-d*d/1.51);
   let sx=gx,sy=gy;
   if(mode==="blink"){
    // Sample textured fur from just above the eye, preserving source colors.
    sy=cy-ry*1.36+(gy-cy)*.15;
    sx=cx+(gx-cx)*.88;
   }else{
    // Small localized vertical stretch; the surrounding face stays intact.
    sy=cy+(gy-cy)/(1+.16*weight);
   }
   sx=Math.max(0,Math.min(w-1,Math.round(sx)));sy=Math.max(0,Math.min(h-1,Math.round(sy)));
   const j=(sy*w+sx)*4,k=(y*b.w+x)*4;out.data[k]=data[j];out.data[k+1]=data[j+1];out.data[k+2]=data[j+2];out.data[k+3]=Math.round(data[j+3]*alpha);
  }
  ctx.putImageData(out,0,0);canvas.className="rig-patch rig-"+mode;canvas.setAttribute("aria-hidden","true");
  Object.assign(canvas.style,{left:b.x/w*100+"%",top:b.y/h*100+"%",width:b.w/w*100+"%",height:b.h/h*100+"%"});
  return canvas;
 }
 function texture(img,doc){const source=doc.createElement("canvas");source.width=img.naturalWidth;source.height=img.naturalHeight;const src=source.getContext("2d",{willReadFrequently:true});if(!src)return null;src.drawImage(img,0,0);return src.getImageData(0,0,source.width,source.height).data}
 function detach(i){const e=entries.get(i);if(!e)return;entries.delete(i);e.img.removeEventListener("load",e.load);e.layer.remove()}
 function attach(card,i){
  if(!valid(i)||!card)return false;const sprite=card.querySelector(".sprite"),img=sprite?.querySelector(".original");if(!sprite||!img)return false;
  if(entries.get(i)?.card===card)return true;detach(i);
  const layer=card.ownerDocument.createElement("div");layer.className="face-rig";layer.setAttribute("aria-hidden","true");
  layer.style.setProperty("--blink-time",profiles[i][3]+"s");layer.style.setProperty("--blink-delay",(-i*.37)+"s");
  sprite.insertBefore(layer,sprite.querySelector(".pet-layers"));
  const e={card,img,layer,awake:true,load:null,ready:false};entries.set(i,e);
  e.load=()=>{if(entries.get(i)!==e||e.ready||!img.naturalWidth||!img.naturalHeight)return;
   try{const p=profiles[i],expected=env.PlushCore?.sizes?.[i];if(!expected||img.naturalWidth!==expected[0]||img.naturalHeight!==expected[1])return;
    const pixels=texture(img,card.ownerDocument);if(!pixels)return;const patches=[patch(img,p[0],"blink",card.ownerDocument,pixels),patch(img,p[1],"blink",card.ownerDocument,pixels),p[2]&&patch(img,p[2],"mouth",card.ownerDocument,pixels)].filter(Boolean);
    layer.replaceChildren(...patches);e.ready=patches.length>=2;
   }catch{layer.replaceChildren()}
  };
  img.addEventListener("load",e.load);if(img.complete)e.load();return true
 }
 function sleeping(i,asleep){const e=entries.get(i);if(!e)return;e.awake=!asleep;e.layer.classList.toggle("rig-asleep",!!asleep);if(asleep)e.layer.classList.remove("rig-speaking");else if(talker===i&&!reduced())e.layer.classList.add("rig-speaking")}
 function voice(i,playing){if(playing){if(!valid(i))return;if(talker!==null)entries.get(talker)?.layer.classList.remove("rig-speaking");talker=i;const e=entries.get(i);if(e?.awake&&!reduced())e.layer.classList.add("rig-speaking")}else if(talker===i){entries.get(i)?.layer.classList.remove("rig-speaking");talker=null}}
 function clear(){if(talker!==null)voice(talker,false)}
 function inspect(){return {attached:entries.size,talker,ready:[...entries].filter(([,e])=>e.ready).map(([i])=>i)}}
 return {profiles,bounds,patch,attach,detach,sleeping,voice,clear,inspect};
}};
