'use strict';
globalThis.PlushWardrobe=(function(){
  // Calibrated from the 13 source photographs, normalized to their original bounds.
  // [torso center, collar Y, shoulder width, waist width, lowest safe hem]
  const body=[[50,58,65,84,94],[50,59,62,85,92],[50,62,63,82,94],[50,60,65,83,94],[50,64,79,84,95],[50,57,67,86,93],[50,60,68,85,91],[50,59,64,83,93],[50,57,65,85,92],[50,54,72,82,94],[53,55,39,60,95],[50,53,66,85,93],[51,62,58,77,94]];
  // [head center, head width, headgear bottom, clip center, clip bottom, top of eyes]
  const head=[[50,64,23,77,20,28],[50,62,24,78,22,30],[76,30,25,78,21,34],[50,64,26,77,22,31],[50,68,18,78,14,20],[50,70,20,79,16,23],[52,59,28,78,23,29],[50,70,24,76,18,31],[50,64,24,77,19,28],[50,57,16,81,18,24],[54,53,18,71,16,20],[50,64,19,75,15,21],[50,34,22,64,16,34]];
  // [width share, hem fraction, allowed aspect deformation]
  const cuts=[[1,.97,.17],[.88,.71,.16],[.91,.93,.16],[.87,1,.15],[.95,.91,.17],[.89,.77,.16],[.9,.79,.16],[.82,.96,.15],[1,.91,.17]];
  const dims=[[275,226],[275,193],[275,187],[251,275],[275,243],[275,205],[275,196],[272,275],[275,209]];
  const crown="data:image/svg+xml;charset=utf-8,"+encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 199"><defs><linearGradient id="g" x2=".65" y2="1"><stop stop-color="#fff2ad"/><stop offset=".48" stop-color="#e9bb55"/><stop offset="1" stop-color="#b77a2e"/></linearGradient><radialGradient id="j"><stop stop-color="#fff"/><stop offset=".3" stop-color="#f9b8c7"/><stop offset="1" stop-color="#a95376"/></radialGradient></defs><path d="M21 65L64 102 120 35 176 102 219 65 197 161Q120 189 43 161Z" fill="url(#g)" stroke="#a7732c" stroke-width="5" stroke-linejoin="round"/><path d="M43 145Q120 166 197 145L197 166Q120 189 43 166Z" fill="#f2d17a" stroke="#a7732c" stroke-width="3"/><path d="M35 76L65 113 120 48 175 113 205 76" fill="none" stroke="#fff2c5" stroke-width="5" stroke-linejoin="round"/><g fill="#f8e1a0" stroke="#a7732c" stroke-width="3"><circle cx="21" cy="65" r="9"/><circle cx="120" cy="35" r="10"/><circle cx="219" cy="65" r="9"/></g><ellipse cx="120" cy="129" rx="17" ry="21" fill="url(#j)" stroke="#fff0d0" stroke-width="3"/><circle cx="77" cy="140" r="7" fill="#f4f0ca"/><circle cx="163" cy="140" r="7" fill="#f4f0ca"/></svg>`);
  const colors=['#c3b1f4','#efb0c9','#89d1d9','#f9cb78','#a2d5ac','#e9a4dc','#8e9dd8','#f6a986'];
  // Front paws/flippers must remain in front of the garment, not be hidden by it.
  const masks={4:[[31,74,13,9],[70,75,13,9]],9:[[42,66,12,9],[59,66,12,9]],11:[[14,63,11,10],[86,63,11,10]]};
  const valid=(i,n)=>Number.isInteger(i)&&i>=0&&i<n;
  function fitting(i,style,sizes,assets){
    if(!valid(i,body.length)||!sizes?.[i])return {garment:null,accessory:null};
    const [cx,y,shoulder,waist,hem]=body[i],ratio=sizes[i][0]/sizes[i][1];
    let garment=null,accessory=null;
    if(valid(style?.shirt,10)&&style.shirt>0){
      const [share,length,warp]=cuts[style.shirt-1],d=dims[style.shirt-1];
      const raw=style.shirtFit?.[style.shirt],tune=Number.isInteger(raw)?Math.max(-2,Math.min(2,raw)):0,collar=y-tune*1.5;
      const native=d[0]/d[1]/ratio,maxW=Math.min(2*Math.min(cx,100-cx),waist*share*(1+tune*.06)),maxH=(hem-collar)*length;
      // Use the available torso width while bounding physical aspect distortion.
      const w=Math.min(maxW,maxH*native*(1+warp)),h=Math.min(maxH,w/(native*(1-warp)));
      garment={x:cx-w/2,y:collar,w,h,neck:collar,hem,shoulder,warp,holes:masks[i]||[]};
    }
    if(valid(style?.hat,8)&&style.hat>0){
      const a=assets?.hats?.[style.hat-1];if(a&&a.w>0&&a.h>0){
        const [hx,hw,base,clipX,clipY,eyeY]=head[i];let x=hx,w=hw,b=Math.min(base,eyeY-2);
        if(style.hat===1||style.hat===5){x=clipX;w=hw*(style.hat===1?.40:.43);b=Math.min(clipY+2,eyeY-2)}
        else if(style.hat===7){x=cx;w=shoulder*.34;b=y+5}
        else{if(style.hat===2)w*=.88;if(style.hat===4)w*=.83;if(style.hat===6)w*=1.04;}
        w=Math.min(w,2*Math.min(x,100-x));if(i===2&&[2,3,4,6].includes(style.hat))w=Math.min(w,2*(x-61));let h=w*ratio*a.h/a.w;
        if(b-h< -17){h=b+17;w=h/ratio*a.w/a.h}
        accessory={x:x-w/2,y:b-h,w,h,bottom:b,eyeY};
      }
    }
    return {garment,accessory};
  }
  let serial=0;
  const ns='http://www.w3.org/2000/svg';
  function svgNode(tag,attrs){const n=document.createElementNS(ns,tag);for(const [k,v] of Object.entries(attrs))n.setAttribute(k,String(v));return n}
  function hatSource(index,assets){return index===2?crown:assets?.hats?.[index-1]?.src}
  function render(sprite,i,style,sizes,clothes,assets){
    const f=fitting(i,style,sizes,assets);
    function add(src,r,holes=[]){if(!src||!r)return;
      const svg=svgNode('svg',{viewBox:'0 0 100 100',preserveAspectRatio:'none',class:'outfit','aria-hidden':'true'});
      Object.assign(svg.style,{left:'0',top:'0',width:'100%',height:'100%',overflow:'visible'});
      const im=svgNode('image',{href:src,x:r.x,y:r.y,width:r.w,height:r.h,preserveAspectRatio:'none'});
      if(holes.length){const id='wardrobe-paw-'+(++serial),defs=svgNode('defs',{}),mask=svgNode('mask',{id,maskUnits:'userSpaceOnUse',x:0,y:0,width:100,height:100});mask.append(svgNode('rect',{width:100,height:100,fill:'white'}));for(const [cx,cy,rx,ry] of holes)mask.append(svgNode('ellipse',{cx,cy,rx,ry,fill:'black'}));defs.append(mask);svg.append(defs);im.setAttribute('mask','url(#'+id+')')}
      svg.append(im);sprite.append(svg);
    }
    add(clothes?.[style?.shirt-1],f.garment,f.garment?.holes);
    add(hatSource(style?.hat,assets),f.accessory);
    return f;
  }
  function blanket(index){const b=document.createElement('div');b.className='blanket';b.style.backgroundColor=colors[index]||colors[0];return b}
  return {body,head,cuts,dims,colors,fitting,render,blanket,hatSource};
})();
