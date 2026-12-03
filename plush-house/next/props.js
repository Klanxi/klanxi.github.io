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
 bathTub:(s)=>'<path d="M18 44h94l-8 25q-3 11-17 11H43Q29 80 26 69Z" fill="#fff9ee" stroke="#866a68" stroke-width="2"/>'+ellipse(65,44,47,13,"#cae5ed")+ellipse(65,44,39,8,["#f7fcff","#c0e7f1","#95d9ed","#70c8e5"][s.bathLevel||0])+line("M25 43V22Q25 13 34 13h15v9","#91abb5",6)+(s.tap?line("M49 25v15M54 26v12","#63bce2",3):"")+line("M34 80v5M95 80v5","#a98b82",5),
 wash:()=>panel(30,22,29,58,"#e9acc7")+panel(36,10,17,17,"#b68bc0")+line("M42 10V6h18","#866a68",3)+ellipse(44,49,10,13,"#fff0d9")+panel(72,50,37,23,"#f1cb73")+ellipse(80,56,3,2,"#dfaf54")+ellipse(96,62,4,3,"#dfaf54"),
 groom:()=>panel(20,42,53,32,"#e9bdcf")+panel(23,36,53,32,"#f6dce5")+line("M29 57h39","#e0a7bf",2)+panel(84,17,12,55,"#9ac5b1")+Array.from({length:7},(_,i)=>line("M96 "+(20+i*6)+"h12","#866a68",2)).join(""),
 toys:(s,o)=>panel(21,36,85,45,"#e9bc81")+panel(18,o?18:32,91,13,"#f5d69b")+(o?ellipse(43,35,12,11,"#b6a0e2")+panel(61,20,20,19,"#a5cfad"):"")+ellipse(63,55,8,6,"#fff4dc"),
 musical:()=>panel(15,22,98,59,"#c38d9c")+panel(21,30,86,44,"#fff9ef")+Array.from({length:6},(_,i)=>panel(23+i*14,33,12,37,"#fff9ef")).join("")+Array.from({length:5},(_,i)=>i===2?"":panel(31+i*14,32,7,21,"#796475")).join(""),
 creative:()=>ellipse(58,49,41,31,"#e5c6a2")+ellipse(76,62,10,8,"#fff1d5")+ellipse(30,39,9,8,"#e88da8")+ellipse(48,26,9,8,"#8bc7bb")+ellipse(73,28,9,8,"#f4ca69")+ellipse(92,43,9,8,"#a9b4e6")+line("M104 13L76 52","#946d57",6),
 bedroom:(s)=>panel(18,13,17,68,"#d4a37b")+panel(33,36,77,36,"#e6bfd4")+panel(33,25,25,21,"#fff6e9")+panel(57,33,53,37,["#f3d8a0","#e4bed3","#bbdcd4","#c6bde6"][s.beds?.[s.active]||0])+line("M26 81v6M104 73v12","#866a68",5),
 night:(s)=>ellipse(64,79,25,7,"#d8b6a0")+line("M64 79V29","#9f869a",6)+'<path d="M40 14H88L104 50H24Z" fill="'+(s.dark?"#bfb1d4":"#f8d58c")+'" stroke="#866a68" stroke-width="2"/>'+(!s.dark?line("M14 16L9 10M114 16l5-6","#f3c570",3):""),
 gardenPlay:()=>line("M27 80L40 12H88L101 80M40 12H88","#a17d63",6)+line("M52 14V57M76 14V57","#9b8b7f",3)+panel(44,55,40,10,"#e5af81"),
 gardenPlants:(s)=>'<path d="M29 54H99L90 81H38Z" fill="#d69a79" stroke="#866a68" stroke-width="2"/>'+ellipse(64,53,35,8,"#98775c")+(s.plant===1?ellipse(64,48,7,5,"#d2ac77"):s.plant>=2?line("M64 54V19M64 37l-17-12M64 32l19-14","#689b70",5)+ellipse(46,23,12,6,"#93c99c")+ellipse(82,18,13,7,"#9bd2a1")+(s.plant===3?ellipse(45,36,7,9,"#df7282")+ellipse(81,34,7,9,"#df7282"):""):""),
 gardenWalk:()=>'<path d="M15 70Q57 26 113 70V81H15Z" fill="#b9d99b"/>'+line("M25 76Q60 42 103 76","#f1d9a7",12)+ellipse(32,33,14,12,"#edb5cf")+ellipse(56,33,14,12,"#b9a9e4")+line("M44 27v17","#866a68",3),
 };
 const tools={
 apple:()=>'<path d="M64 27C35 8 13 35 27 62c12 27 27 21 37 16 13 6 30 9 43-19C119 33 91 11 64 27Z" fill="#e98283" stroke="#ad6269" stroke-width="2"/>'+line("M64 28q1-15 9-19","#80674f",5)+ellipse(79,17,13,6,"#88bd88")+ellipse(42,39,8,12,"#ffd8ca"),
 banana:()=>'<path d="M21 16Q22 61 79 64L101 51 107 62Q91 85 63 83 14 73 12 24Z" fill="#f5d67d" stroke="#b79a56" stroke-width="2"/>'+line("M24 25Q36 68 78 71","#fff0b2",4),
 berry:()=>'<path d="M35 29Q63 12 94 29Q111 49 81 78Q64 90 47 74Q17 47 35 29Z" fill="#e9788a" stroke="#b95768" stroke-width="2"/>'+line("M45 23l19 12 18-12M64 35V15","#719d6b",6)+Array.from({length:7},(_,i)=>ellipse(41+(i%3)*22,44+Math.floor(i/3)*13,2,3,"#ffe2ad")).join(""),
 carrot:()=>'<path d="M28 24Q55 9 74 32L98 80Q58 71 28 45Z" fill="#eea065" stroke="#bf7d55" stroke-width="2"/>'+line("M43 26L28 8M44 25L54 9M40 47l17-4M58 62l13-5","#719b69",4),
 cheese:()=>'<path d="M18 44L72 15 113 43v34H18Z" fill="#f2cf77" stroke="#ba9a62" stroke-width="2"/><path d="M18 44h95" stroke="#fff0b7" stroke-width="3"/>'+ellipse(45,59,8,6,"#c9a65e")+ellipse(88,64,11,7,"#c9a65e")+ellipse(75,33,7,4,"#c9a65e"),
 bread:()=>'<path d="M28 34Q12 5 64 5t36 29V76H28Z" fill="#ce9769" stroke="#9c7357" stroke-width="2"/><path d="M35 34Q24 14 64 14t29 20v33H35Z" fill="#f9e1ba"/>'+ellipse(48,42,3,5,"#e5c49b")+ellipse(76,53,4,3,"#e5c49b"),
 porridge:()=>ellipse(64,39,43,15,"#fff0bd")+'<path d="M21 39Q25 80 64 80T107 39" fill="#b5dbe0" stroke="#866a68" stroke-width="2"/>'+ellipse(64,39,34,9,"#e5cda3")+line("M94 7L74 38","#b28d72",6),
 cookie:()=>ellipse(64,45,39,35,"#d9a66f")+Array.from({length:8},(_,i)=>ellipse(38+(i%3)*24,27+Math.floor(i/3)*17,5,4,"#89604d")).join(""),
 milk:()=>panel(35,21,57,57,"#edf4ef")+'<path d="M35 21L48 7H80L92 21Z" fill="#b0d6e4" stroke="#866a68" stroke-width="1.6"/>'+panel(42,38,43,25,"#bbdceb"),
 juice:()=>panel(32,19,63,60,"#eec783")+line("M72 22V7h16","#8daac1",4)+ellipse(63,50,20,17,"#e9a267")+line("M63 32v10","#8ab68a",3),
 tea:()=>panel(25,32,64,39,"#ddbad4")+line("M88 39q28-6 20 13-5 11-20 7","#a88a9d",5)+ellipse(57,32,31,7,"#a98263")+line("M48 21q-8-6 0-14M65 22q-8-6 0-14","#d7bab7",3),
 cup:s=>panel(37,21,55,57,"#d5edf1")+ (s.cups?.[s.active]?panel(42,45,45,27,"#8fd0e5"):"")+ellipse(64,21,25,6,"#f6fcfc"),
 jug:()=>'<path d="M39 20H90L83 76H40Z" fill="#b9dfe5" stroke="#866a68" stroke-width="2"/>'+line("M86 28q24-10 22 14-1 15-22 13","#8cabb4",5)+line("M36 20L21 13H49","#8cabb4",4),
 fruitBowl:()=>pictures.kitchenPrep({},false),
 cutFruit:()=>tools.apple(),
 mixFruit:()=>pictures.kitchenPrep({},true),
 spoon:()=>ellipse(63,21,16,19,"#a3bdc9")+line("M63 39v42","#a3bdc9",9),
 dishes:()=>ellipse(64,67,47,10,"#d8b6cc")+ellipse(64,58,43,10,"#f1e4cf")+ellipse(64,47,38,12,"#d5e9e7")+ellipse(64,47,25,7,"#faf9e9"),
 faucet:s=>line("M38 78V32Q38 18 55 18H86V31","#a3b8c2",12)+line("M50 16V7h17","#7895a7",5)+(s.tap?line("M85 38v34M93 41v23","#6cc6e7",4):""),
 tubFill:s=>pictures.bathTub(s),tubDrain:s=>pictures.bathTub({...s,bathLevel:0,tap:false}),
 water:()=>'<path d="M64 8Q17 59 43 77q20 16 40 0Q109 58 64 8" fill="#8bd2e9" stroke="#679fb9" stroke-width="2"/>'+ellipse(49,54,5,12,"#d9f6fb"),
 shampoo:()=>panel(42,19,43,62,"#edb3ca")+panel(51,8,25,14,"#af93c8")+ellipse(63,49,14,17,"#fff2db"),
 sponge:()=>panel(21,25,86,48,"#f4d58b")+Array.from({length:10},(_,i)=>ellipse(34+(i%5)*15,37+Math.floor(i/5)*20,3,2,"#d6ac59")).join(""),
 shower:()=>line("M25 76q-10-37 12-50 10-8 27 6","#a3b8c2",9)+panel(57,19,42,20,"#bbcbd4")+line("M63 43l-3 13M77 43v19M91 43l3 13","#7bcde5",4),
 towel:()=>panel(24,22,76,52,"#edb9ce")+panel(32,30,76,48,"#f7dbe6")+line("M39 63h58M39 69h58","#d9a3bd",3),
 hairdryer:()=>panel(22,15,78,34,"#e7b2c8")+panel(51,43,23,35,"#b89bc6")+line("M101 21v22M108 25h12M108 37h12","#9c8ba7",3),
 comb:()=>panel(19,20,87,15,"#9dcbb9")+Array.from({length:10},(_,i)=>line("M25 "+(35+(i%2)*2)+"h0V63","#6d9f91",4).replace('M25 ','M'+(25+i*8)+' ')).join(""),
 bubbles:()=>ellipse(39,44,23,23,"#c6e9f4")+ellipse(76,23,16,16,"#e0f4f8")+ellipse(94,62,21,21,"#b6dcea")+ellipse(31,36,6,6,"#fff")+ellipse(70,17,5,5,"#fff"),
 duck:()=>ellipse(64,57,37,23,"#f4ce72")+ellipse(83,30,23,21,"#ffdd85")+ellipse(105,34,15,7,"#e9a46e")+ellipse(88,23,3,4,"#59495a"),
 ball:()=>ellipse(64,45,37,37,"#eab1c7")+'<path d="M29 31Q65 8 98 32M28 56Q65 79 99 54M64 8Q42 44 64 82" stroke="#fff2e1" stroke-width="7" fill="none"/>',
 blocks:()=>panel(22,50,39,31,"#e8a8be")+panel(65,50,39,31,"#a5cfd9")+panel(44,17,39,32,"#efd08a"),
 train:()=>panel(14,40,40,29,"#e9a7ae")+panel(59,26,49,43,"#9ccbbb")+panel(66,13,19,17,"#8f9dbb")+ellipse(34,73,11,9,"#857a8d")+ellipse(77,73,11,9,"#857a8d")+ellipse(102,73,10,9,"#857a8d"),
 piano:()=>pictures.musical(),bed: s=>pictures.bedroom(s),bedStyle:s=>pictures.bedroom(s),light:s=>pictures.night(s),plant:s=>pictures.gardenPlants(s),grow:s=>pictures.gardenPlants(s),harvest:s=>pictures.gardenPlants({...s,plant:3})
 };
 function itemSvg(id,state={}){const f=Object.prototype.hasOwnProperty.call(tools,id)?tools[id]:null;return typeof f==="function"?wrap(f(state)):null}
 function wrap(body){return "data:image/svg+xml;charset=utf-8,"+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 128 90"><ellipse cx="64" cy="83" rx="51" ry="5" fill="#806b6a" opacity=".12"/>'+body+'</svg>')}
 function svg(id,state={},selected=false){const f=Object.prototype.hasOwnProperty.call(pictures,id)?pictures[id]:null;if(typeof f!=="function")return null;const markup='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 128 90"><ellipse cx="64" cy="83" rx="51" ry="5" fill="#806b6a" opacity=".12"/>'+f(state,selected)+'</svg>';return "data:image/svg+xml;charset=utf-8,"+encodeURIComponent(markup)}
 return {svg,itemSvg,ids:Object.keys(pictures),itemIds:Object.keys(tools)};
})();
