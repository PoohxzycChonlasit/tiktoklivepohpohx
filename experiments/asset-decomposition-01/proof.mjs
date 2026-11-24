const canvas=document.querySelector('canvas'),ctx=canvas.getContext('2d'),status=document.querySelector('#status');
const m=await fetch('./asset-manifest.json').then(r=>r.json());
const paths={floor:'../full-environment-asset-rebuild-01/assets/floor-base.png',shelves:'assets/bar-shelves.png',top:'assets/bar-counter-top.png',front:'assets/bar-fascia.png',stool:'assets/bar-stool.png',sofa:'assets/sofa-back-seat.png',sofaFront:'assets/sofa-front.png',walk:'../full-2d-isometric-club-01/assets/character-sheet.png',sit:'../../public/assets/iso-painted/avatar-sit.png'};
const images={};for(const [id,path] of Object.entries(paths)){const im=new Image();im.src=path;await im.decode();images[id]=im;}
const project=(x,y)=>({x:m.world.origin[0]+(x-y)*m.world.tileWidth/2,y:m.world.origin[1]+(x+y)*m.world.tileHeight/2});
const drawImage=(img,rect)=>ctx.drawImage(img,...rect);
const rectBar=m.bar.screenRect,rectSofa=m.sofa.screenRect;
const frames=Object.freeze({behind:{a:[6.5,8.5],b:[11.5,8.5],depth:'behind'},front:{a:[12.875,12.375],b:[7.875,12.375],depth:'front'},seated:{a:[27.75,32],b:[27.75,32],depth:'seat'}});
let mode='replay',started=performance.now();
for(const button of document.querySelectorAll('[data-view]'))button.onclick=()=>{mode=button.dataset.view;started=performance.now();};
function drawActor(point,sit){
 if(sit){ctx.drawImage(images.sit,point.x-50,point.y-160,100,160);return;}
 const cell=362,pose=Math.floor(performance.now()/220)%2+1;ctx.drawImage(images.walk,pose*cell,0,cell,724,point.x-48,point.y-192,96,192);
}
function step(now){
 const elapsed=(now-started)/1000, cycle=elapsed%15, key=mode==='replay'?(cycle<5?'behind':cycle<10?'front':'seated'):mode;
 const f=frames[key],t=key==='seated'?0:(mode==='replay'?(cycle%5)/5:(elapsed%5)/5),world=[f.a[0]+(f.b[0]-f.a[0])*t,f.a[1]+(f.b[1]-f.a[1])*t];
 const actor=project(...world);
 ctx.clearRect(0,0,1080,1920);ctx.save();ctx.scale(1080/941,1920/1672);ctx.drawImage(images.floor,0,0,941,1672);
 drawImage(images.shelves,rectBar);
 if(key==='behind')drawActor(actor,false);
 drawImage(images.top,rectBar);drawImage(images.front,rectBar);
 if(key==='front')drawActor(actor,false);
 // The two stools are one sprite at two positions, independently of the counter.
 ctx.drawImage(images.stool,400,600,56,75);ctx.drawImage(images.stool,550,665,56,75);
 drawImage(images.sofa,rectSofa);if(key==='seated')drawActor(actor,true);drawImage(images.sofaFront,rectSofa);
 ctx.restore();status.textContent=`Fixture: ${key} · ${key==='seated'?'seat anchor':`world ${world.map(n=>n.toFixed(2)).join(', ')}`} · no director mutation`;
 requestAnimationFrame(step);
}
requestAnimationFrame(step);
