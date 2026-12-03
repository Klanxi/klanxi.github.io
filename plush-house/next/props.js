'use strict';
globalThis.PlushProps=(function(){
 // Original vector art: consistent rounded wood, fabric and ceramic shapes.
 // Every group has open/closed or selected states; no remote image dependency.
 const panel=(x,y,w,h,fill="#f6d0a0")=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="9" fill="'+fill+'" stroke="#866a68" stroke-width="1.6"/>';
 const ellipse=(x,y,rx,ry,fill)=>'<ellipse cx="'+x+'" cy="'+y+'" rx="'+rx+'" ry="'+ry+'" fill="'+fill+'"/>';
 const line=(d,c="#866a68",w=3)=>'<path d="'+d+'" fill="none" stroke="'+c+'" stroke-width="'+w+'" stroke-linecap="round" stroke-linejoin="round"/>';
 const shelf=(open,food=false)=>panel(20,8,88,74,"#d4a37b")+panel(27,15,74,59,"#fff0d5")+(open?line("M27 43H101","#cfa57a",3)+panel(35,20,14,19,"#ef9d95")+panel(57,20,18,19,"#a9d1aa")+panel(37,49,22,17,"#f2cb78")+panel(68,50,19,16,"#9ecbe0")+panel(11,15,18,59,food?"#b8e1e2":"#ebc29a")+panel(99,15,18,59,food?"#b8e1e2":"#ebc29a"):panel(27,15,35,59,food?"#b8e1e2":"#ebc29a")+panel(66,15,35,59,food?"#c9ebea":"#f5d4ac")+line("M55 38v12M73 38v12","#fff9e8",4));
 const pictures={
 fridge:(s,o)=>shelf(o,true),
 cupboard:(s,o)=>shelf(o),
 kitchenPrep:(s,o)=>panel(18,56,92,15,"#d4a37b")+ellipse(63,43,40,15,"#fff6e0")+'<path d="M25 43Q32 74 63 74T101 43" fill="#eeb6c8" stroke="#866a68" stroke-width="1.5"/>'+ellipse(47,37,11,9,"#e77984")+ellipse(68,34,13,9,"#8fc596")+ellipse(83,39,9,8,"#edc66f")+(o?line("M90 14L68 43","#ab8b71",6):""),
 table:()=>panel(16,52,96,16,"#e5b58d")+line("M25 66v17M103 66v17","#a47d66",6)+ellipse(61,44,30,12,"#fff5dd")+ellipse(61,44,20,7,"#e2c9ef")+panel(89,27,16,22,"#b4dce8")+line("M104 32q13 0 9 10h-9"),
 bathTub:(s)=>'<path d="M18 44h94l-8 25q-3 11-17 11H43Q29 80 26 69Z" fill="#fff9ee" stroke="#866a68" stroke-width="2"/>'+ellipse(65,44,47,13,"#cae5ed")+ellipse(65,44,39,8,s.bathLevel?"#70c8e5":"#f7fcff")+line("M25 43V22Q25 13 34 13h15v9","#91abb5",6)+(s.tap?line("M49 25v15M54 26v12","#63bce2",3):"")+line("M34 80v5M95 80v5","#a98b82",5),
 wash:()=>panel(30,22,29,58,"#e9acc7")+panel(36,10,17,17,"#b68bc0")+line("M42 10V6h18","#866a68",3)+ellipse(44,49,10,13,"#fff0d9")+panel(72,50,37,23,"#f1cb73")+ellipse(80,56,3,2,"#dfaf54")+ellipse(96,62,4,3,"#dfaf54"),
 groom:()=>panel(20,42,53,32,"#e9bdcf")+panel(23,36,53,32,"#f6dce5")+line("M29 57h39","#e0a7bf",2)+panel(84,17,12,55,"#9ac5b1")+Array.from({length:7},(_,i)=>line("M96 "+(20+i*6)+"h12","#866a68",2)).join(""),
 toys:(s,o)=>panel(21,36,85,45,"#e9bc81")+panel(18,o?18:32,91,13,"#f5d69b")+(o?ellipse(43,35,12,11,"#b6a0e2")+panel(61,20,20,19,"#a5cfad"):"")+ellipse(63,55,8,6,"#fff4dc"),
 musical:()=>panel(15,22,98,59,"#c38d9c")+panel(21,30,86,44,"#fff9ef")+Array.from({length:6},(_,i)=>panel(23+i*14,33,12,37,"#fff9ef")).join("")+Array.from({length:5},(_,i)=>i===2?"":panel(31+i*14,32,7,21,"#796475")).join(""),
 creative:()=>ellipse(58,49,41,31,"#e5c6a2")+ellipse(76,62,10,8,"#fff1d5")+ellipse(30,39,9,8,"#e88da8")+ellipse(48,26,9,8,"#8bc7bb")+ellipse(73,28,9,8,"#f4ca69")+ellipse(92,43,9,8,"#a9b4e6")+line("M104 13L76 52","#946d57",6),
 bedroom:(s)=>panel(18,13,17,68,"#d4a37b")+panel(33,36,77,36,"#e6bfd4")+panel(33,25,25,21,"#fff6e9")+panel(57,33,53,37,["#e4bed3","#bbdcd4","#c6bde6","#f3d8a0"][s.beds?.[s.active]||0])+line("M26 81v6M104 73v12","#866a68",5),
 night:(s)=>ellipse(64,79,25,7,"#d8b6a0")+line("M64 79V29","#9f869a",6)+'<path d="M40 14H88L104 50H24Z" fill="'+(s.dark?"#bfb1d4":"#f8d58c")+'" stroke="#866a68" stroke-width="2"/>'+(!s.dark?line("M14 16L9 10M114 16l5-6","#f3c570",3):""),
 gardenPlay:()=>line("M27 80L40 12H88L101 80M40 12H88","#a17d63",6)+line("M52 14V57M76 14V57","#9b8b7f",3)+panel(44,55,40,10,"#e5af81"),
 gardenPlants:(s)=>'<path d="M29 54H99L90 81H38Z" fill="#d69a79" stroke="#866a68" stroke-width="2"/>'+ellipse(64,53,35,8,"#98775c")+(s.plant===1?ellipse(64,48,7,5,"#d2ac77"):s.plant>=2?line("M64 54V19M64 37l-17-12M64 32l19-14","#689b70",5)+ellipse(46,23,12,6,"#93c99c")+ellipse(82,18,13,7,"#9bd2a1")+(s.plant===3?ellipse(45,36,7,9,"#df7282")+ellipse(81,34,7,9,"#df7282"):""):""),
 gardenWalk:()=>'<path d="M15 70Q57 26 113 70V81H15Z" fill="#b9d99b"/>'+line("M25 76Q60 42 103 76","#f1d9a7",12)+ellipse(32,33,14,12,"#edb5cf")+ellipse(56,33,14,12,"#b9a9e4")+line("M44 27v17","#866a68",3),
 };
 function svg(id,state={},selected=false){const f=pictures[id];if(typeof f!=="function")return null;const markup='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 128 90"><ellipse cx="64" cy="83" rx="51" ry="5" fill="#806b6a" opacity=".12"/>'+f(state,selected)+'</svg>';return "data:image/svg+xml;charset=utf-8,"+encodeURIComponent(markup)}
 return {svg,ids:Object.keys(pictures)};
})();
