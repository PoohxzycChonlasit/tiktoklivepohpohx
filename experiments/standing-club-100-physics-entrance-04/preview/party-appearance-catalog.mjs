import { createArticulatedMaskParts } from '../../standing-club-real-motion-02/preview/motion-library.mjs';

const look=(id,label,category,colors,silhouette,pattern,accessory)=>Object.freeze({
  id,label,category,colors:Object.freeze(colors),silhouette,pattern,accessory,
});

/** Twelve reusable, original overlay looks. Existing face, hair and body art remain the base. */
export const PARTY_APPEARANCE_LOOKS=Object.freeze([
  look('laser-clubwear','Laser Tailored','Clubwear',['#46106f','#aa20c8','#28e4ff','#ffe16b'],'cropped','circuit','headband'),
  look('velvet-royal','Velvet Royal','Luxury',['#20132f','#663178','#f4c557','#fff0b3'],'longcoat','gold-piping','crown'),
  look('moon-witch','Moonlight Witch','Halloween',['#121a48','#4a45a7','#b5a9ff','#f6e7ff'],'robe','stars','witch-hat'),
  look('skeleton-socialite','Skeleton Socialite','Halloween',['#11131e','#342d3a','#f4e9d4','#ff4cb5'],'sharp-suit','bone','skull-pin'),
  look('cosmic-elf','Cosmic Elf','Fantasy',['#143a47','#177f86','#83f3de','#e6dbff'],'mantle','constellation','star-diadem'),
  look('karaoke-comet','Karaoke Comet','Funny',['#283c17','#789c24','#ffdf56','#ff77cd'],'bomber','checker','oversize-bow'),
  look('circuit-runner','Circuit Runner','Cyber',['#102e3d','#127e9b','#63f1f4','#e6ffff'],'tech-jacket','circuit','visor-band'),
  look('gothic-rose','Gothic Rose','Gothic',['#20121f','#4a213e','#d94b72','#efd4dd'],'high-collar','rose-lace','rose-comb'),
  look('disco-comet','Disco Comet','Clubwear',['#244267','#6588bb','#d5f5ff','#ffda55'],'flare-suit','sequins','disco-star'),
  look('luxe-noir','Luxe Noir','Luxury',['#281d1c','#514134','#e9c56e','#fff4d5'],'tuxedo','gold-piping','jewel-pin'),
  look('candy-pop','Candy Pop','Playful',['#67274a','#db599b','#82e8fa','#fff0a0'],'sporty','hearts','bunny-ear'),
  look('arcade-fantasy','Arcade Familiar','Playful',['#173b2d','#287e5d','#ee9e4b','#fbf5a5'],'split-coat','pixel','antenna'),
]);

const SOURCE_WIDTH=512,SOURCE_HEIGHT=896,RASTER_SCALE=.5;
const PART_BOUNDS=Object.freeze({
  core:{x:0,y:0,width:512,height:620},
  leftArm:{x:112,y:215,width:120,height:390},rightArm:{x:280,y:215,width:120,height:390},
  leftThigh:{x:145,y:525,width:132,height:245},rightThigh:{x:235,y:525,width:132,height:245},
  leftCalf:{x:122,y:690,width:145,height:200},rightCalf:{x:245,y:690,width:145,height:200},
});

const path=(ctx,commands)=>{ctx.beginPath();commands(ctx);};
function metalGradient(ctx,look,x1,y1,x2,y2){
  const gradient=ctx.createLinearGradient(x1,y1,x2,y2);
  gradient.addColorStop(0,look.colors[0]);gradient.addColorStop(.43,look.colors[1]);
  gradient.addColorStop(.72,look.colors[2]);gradient.addColorStop(1,look.colors[0]);return gradient;
}
function strokePiping(ctx,color,width=7){ctx.strokeStyle=color;ctx.lineWidth=width;ctx.lineJoin='round';ctx.lineCap='round';ctx.stroke();}
function drawTorso(ctx,look){
  ctx.fillStyle=metalGradient(ctx,look,172,300,344,572);
  path(ctx,c=>{
    c.moveTo(207,285);c.lineTo(237,300);c.lineTo(256,326);c.lineTo(276,300);c.lineTo(307,285);
    if(['longcoat','robe','mantle','split-coat'].includes(look.silhouette)){c.lineTo(342,346);c.lineTo(328,584);c.lineTo(285,605);c.lineTo(257,565);c.lineTo(226,605);c.lineTo(180,584);c.lineTo(169,346);}
    else if(look.silhouette==='cropped'){c.lineTo(334,342);c.lineTo(324,508);c.lineTo(286,524);c.lineTo(256,506);c.lineTo(226,524);c.lineTo(188,508);c.lineTo(178,342);}
    else if(look.silhouette==='sporty'||look.silhouette==='bomber'){c.lineTo(334,342);c.lineTo(324,518);c.lineTo(288,541);c.lineTo(256,525);c.lineTo(224,541);c.lineTo(188,518);c.lineTo(178,342);}
    else{c.lineTo(334,342);c.lineTo(322,552);c.lineTo(286,573);c.lineTo(256,552);c.lineTo(226,573);c.lineTo(190,552);c.lineTo(178,342);}
    c.closePath();
  });ctx.fill();ctx.save();strokePiping(ctx,'#130d22',12);ctx.restore();strokePiping(ctx,look.colors[3],5);

  // Two shaped front panels create lapels, seams and material contrast.
  ctx.fillStyle=look.colors[0];path(ctx,c=>{c.moveTo(207,291);c.lineTo(248,325);c.lineTo(230,415);c.lineTo(193,366);c.closePath();});ctx.fill();
  ctx.fillStyle=look.colors[1];path(ctx,c=>{c.moveTo(306,291);c.lineTo(266,325);c.lineTo(282,415);c.lineTo(319,366);c.closePath();});ctx.fill();
  ctx.save();ctx.lineWidth=5;ctx.strokeStyle=look.colors[3];ctx.beginPath();ctx.moveTo(207,292);ctx.lineTo(241,330);ctx.lineTo(218,389);ctx.moveTo(306,292);ctx.lineTo(272,330);ctx.lineTo(295,389);ctx.stroke();ctx.restore();
  ctx.fillStyle=look.colors[2];path(ctx,c=>{c.moveTo(242,329);c.lineTo(270,329);c.lineTo(264,359);c.lineTo(256,374);c.lineTo(247,359);c.closePath();});ctx.fill();
  ctx.fillStyle=look.colors[3];ctx.beginPath();ctx.roundRect(231,493,50,18,7);ctx.fill();
  ctx.fillStyle='#171120';ctx.beginPath();ctx.arc(256,502,4,0,Math.PI*2);ctx.fill();

  if(['longcoat','robe','mantle','split-coat','high-collar'].includes(look.silhouette)){
    ctx.fillStyle=look.colors[0];path(ctx,c=>{c.moveTo(187,398);c.lineTo(211,415);c.lineTo(223,589);c.lineTo(183,579);c.closePath();});ctx.fill();
    ctx.fillStyle=look.colors[0];path(ctx,c=>{c.moveTo(325,398);c.lineTo(301,415);c.lineTo(289,589);c.lineTo(329,579);c.closePath();});ctx.fill();
    ctx.save();ctx.strokeStyle=look.colors[3];ctx.lineWidth=5;ctx.beginPath();ctx.moveTo(188,568);ctx.lineTo(222,580);ctx.moveTo(324,568);ctx.lineTo(290,580);ctx.stroke();ctx.restore();
  }
  if(look.silhouette==='high-collar'||look.accessory==='witch-hat'){
    ctx.fillStyle=look.colors[3];path(ctx,c=>{c.moveTo(211,282);c.lineTo(237,296);c.lineTo(252,330);c.lineTo(225,319);c.closePath();});ctx.fill();
    path(ctx,c=>{c.moveTo(301,282);c.lineTo(276,296);c.lineTo(260,330);c.lineTo(286,319);c.closePath();});ctx.fill();
  }
}

function drawSleeve(ctx,look,side){
  const mirror=side==='right';ctx.save();
  if(mirror){ctx.translate(SOURCE_WIDTH,0);ctx.scale(-1,1);}
  ctx.fillStyle=metalGradient(ctx,look,145,330,212,504);
  path(ctx,c=>{c.moveTo(169,317);c.lineTo(198,326);c.lineTo(216,356);c.lineTo(207,430);c.lineTo(190,495);c.lineTo(160,486);c.lineTo(146,423);c.lineTo(149,357);c.closePath();});ctx.fill();
  ctx.save();strokePiping(ctx,'#160d23',10);ctx.restore();strokePiping(ctx,look.colors[3],4);
  ctx.fillStyle=look.colors[0];ctx.beginPath();ctx.roundRect(151,465,51,22,7);ctx.fill();
  ctx.fillStyle=look.colors[2];for(let i=0;i<3;i++){ctx.beginPath();ctx.arc(161+i*12,476,3.8,0,Math.PI*2);ctx.fill();}
  if(look.pattern==='circuit'){
    ctx.strokeStyle=look.colors[2];ctx.lineWidth=5;ctx.beginPath();ctx.moveTo(160,365);ctx.lineTo(184,382);ctx.lineTo(176,418);ctx.lineTo(198,433);ctx.stroke();
  }else if(look.pattern==='sequins'){
    ctx.fillStyle=look.colors[3];for(const [x,y] of [[164,362],[188,389],[166,421],[191,449]]){ctx.beginPath();ctx.arc(x,y,5,0,Math.PI*2);ctx.fill();}
  }
  ctx.restore();
}

function drawLeg(ctx,look,side,lower=false){
  const mirror=side==='right';ctx.save();if(mirror){ctx.translate(SOURCE_WIDTH,0);ctx.scale(-1,1);}
  if(!lower){
    ctx.fillStyle=metalGradient(ctx,look,168,545,262,748);
    path(ctx,c=>{c.moveTo(174,545);c.lineTo(224,548);c.lineTo(254,585);c.lineTo(245,695);c.lineTo(236,749);c.lineTo(163,749);c.lineTo(170,682);c.lineTo(160,597);c.closePath();});ctx.fill();
    ctx.save();strokePiping(ctx,'#130d21',9);ctx.restore();strokePiping(ctx,look.colors[3],4);
    if(look.silhouette==='flare-suit'){
      ctx.fillStyle=look.colors[1];path(ctx,c=>{c.moveTo(168,703);c.lineTo(245,701);c.lineTo(257,754);c.lineTo(151,754);c.closePath();});ctx.fill();
    }
    if(look.pattern==='bone'){
      ctx.strokeStyle=look.colors[2];ctx.lineWidth=8;ctx.beginPath();ctx.moveTo(184,594);ctx.lineTo(221,651);ctx.lineTo(188,692);ctx.moveTo(220,649);ctx.lineTo(241,684);ctx.stroke();
    }
    if(look.pattern==='pixel'){
      ctx.fillStyle=look.colors[3];for(const [x,y] of [[183,595],[203,617],[222,641],[185,676],[215,710]])ctx.fillRect(x,y,10,10);
    }
  }else{
    ctx.fillStyle=metalGradient(ctx,look,172,705,251,862);
    path(ctx,c=>{c.moveTo(166,706);c.lineTo(240,706);c.lineTo(250,830);c.lineTo(238,866);c.lineTo(163,866);c.lineTo(155,833);c.closePath();});ctx.fill();
    ctx.save();strokePiping(ctx,'#120d20',9);ctx.restore();strokePiping(ctx,look.colors[3],4);
    ctx.fillStyle=look.colors[0];ctx.beginPath();ctx.roundRect(159,828,90,29,10);ctx.fill();
    ctx.fillStyle=look.colors[2];ctx.beginPath();ctx.roundRect(174,850,61,7,3);ctx.fill();
  }
  ctx.restore();
}

function drawPattern(ctx,look){
  ctx.save();
  if(look.pattern==='circuit'){
    ctx.strokeStyle=look.colors[2];ctx.lineWidth=5;ctx.lineJoin='round';
    for(const offset of [0,1]){ctx.beginPath();ctx.moveTo(203+offset*91,396);ctx.lineTo(218+offset*73,420);ctx.lineTo(207+offset*89,451);ctx.lineTo(232+offset*53,470);ctx.stroke();}
    for(const [x,y] of [[218,420],[291,420],[207,451],[296,451]]){ctx.beginPath();ctx.arc(x,y,5,0,Math.PI*2);ctx.fillStyle=look.colors[3];ctx.fill();}
  }else if(look.pattern==='stars'||look.pattern==='constellation'){
    ctx.fillStyle=look.colors[3];
    const points=[[211,427,8],[294,423,10],[226,462,6],[278,477,8],[256,405,5]];
    for(const [x,y,r] of points){ctx.beginPath();for(let i=0;i<10;i++){const radius=i%2?r*.42:r;const angle=-Math.PI/2+i*Math.PI/5;const px=x+Math.cos(angle)*radius,py=y+Math.sin(angle)*radius;i?ctx.lineTo(px,py):ctx.moveTo(px,py);}ctx.closePath();ctx.fill();}
    ctx.strokeStyle=look.colors[2];ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(211,427);ctx.lineTo(256,405);ctx.lineTo(294,423);ctx.lineTo(278,477);ctx.stroke();
  }else if(look.pattern==='bone'){
    ctx.strokeStyle=look.colors[2];ctx.lineWidth=8;ctx.lineCap='round';
    for(const y of [404,429,454]){ctx.beginPath();ctx.moveTo(224,y);ctx.quadraticCurveTo(256,y+10,288,y);ctx.stroke();}
    ctx.fillStyle=look.colors[2];for(const x of [226,286]){ctx.beginPath();ctx.arc(x,473,8,0,Math.PI*2);ctx.fill();}
  }else if(look.pattern==='gold-piping'){
    ctx.strokeStyle=look.colors[3];ctx.lineWidth=6;ctx.beginPath();ctx.moveTo(200,420);ctx.lineTo(213,520);ctx.lineTo(256,535);ctx.lineTo(300,520);ctx.lineTo(313,420);ctx.stroke();
    ctx.fillStyle=look.colors[2];for(const [x,y] of [[216,423],[296,423],[256,458]]){ctx.beginPath();ctx.arc(x,y,7,0,Math.PI*2);ctx.fill();}
  }else if(look.pattern==='checker'||look.pattern==='pixel'){
    ctx.fillStyle=look.colors[3];for(let row=0;row<3;row++)for(let column=0;column<4;column++)if((row+column)%2===0)ctx.fillRect(214+column*22,421+row*21,11,11);
  }else if(look.pattern==='rose-lace'){
    ctx.strokeStyle=look.colors[2];ctx.lineWidth=4;ctx.beginPath();for(let i=0;i<5;i++){const y=408+i*18;ctx.moveTo(213,y);ctx.bezierCurveTo(232,y-11,242,y+11,256,y);ctx.bezierCurveTo(273,y-11,282,y+11,300,y);}ctx.stroke();
  }else if(look.pattern==='sequins'){
    ctx.fillStyle=look.colors[3];for(const [x,y] of [[216,410],[296,410],[235,437],[277,437],[216,466],[296,466],[256,485]]){ctx.beginPath();ctx.arc(x,y,5,0,Math.PI*2);ctx.fill();}
  }else if(look.pattern==='hearts'){
    ctx.fillStyle=look.colors[3];for(const [x,y] of [[226,432],[284,432],[256,474]]){ctx.beginPath();ctx.moveTo(x,y+13);ctx.bezierCurveTo(x-25,y-2,x-14,y-20,x,y-7);ctx.bezierCurveTo(x+14,y-20,x+25,y-2,x,y+13);ctx.fill();}
  }
  ctx.restore();
}

function drawAccessory(ctx,look){
  ctx.save();ctx.lineJoin='round';ctx.lineCap='round';
  const trim=look.colors[3],main=look.colors[1],accent=look.colors[2];
  if(look.accessory==='witch-hat'){
    ctx.fillStyle=main;path(ctx,c=>{c.moveTo(154,150);c.lineTo(195,112);c.lineTo(228,68);c.lineTo(255,18);c.lineTo(278,82);c.lineTo(318,150);c.closePath();});ctx.fill();strokePiping(ctx,trim,7);
    ctx.fillStyle=accent;ctx.beginPath();ctx.ellipse(237,151,111,18,-.04,0,Math.PI*2);ctx.fill();ctx.strokeStyle=trim;ctx.lineWidth=6;ctx.stroke();
    ctx.strokeStyle=trim;ctx.lineWidth=12;ctx.beginPath();ctx.moveTo(220,99);ctx.quadraticCurveTo(261,114,291,132);ctx.stroke();
  }else if(look.accessory==='bunny-ear'){
    ctx.fillStyle=main;ctx.beginPath();ctx.ellipse(213,92,23,76,-.24,0,Math.PI*2);ctx.ellipse(293,91,23,76,.24,0,Math.PI*2);ctx.fill();ctx.strokeStyle=trim;ctx.lineWidth=8;ctx.stroke();
    ctx.fillStyle=accent;ctx.beginPath();ctx.ellipse(213,92,9,54,-.24,0,Math.PI*2);ctx.ellipse(293,91,9,54,.24,0,Math.PI*2);ctx.fill();
  }else if(look.accessory==='crown'){
    ctx.fillStyle=main;path(ctx,c=>{c.moveTo(179,151);c.lineTo(188,90);c.lineTo(220,121);c.lineTo(247,61);c.lineTo(272,121);c.lineTo(308,83);c.lineTo(318,151);c.closePath();});ctx.fill();ctx.strokeStyle=trim;ctx.lineWidth=8;ctx.stroke();
    ctx.fillStyle=accent;ctx.fillRect(190,137,117,14);for(const x of [220,247,276]){ctx.beginPath();ctx.arc(x,118,7,0,Math.PI*2);ctx.fill();}
  }else if(look.accessory==='star-diadem'||look.accessory==='disco-star'){
    ctx.strokeStyle=trim;ctx.lineWidth=12;ctx.beginPath();ctx.arc(252,180,89,Math.PI*1.15,Math.PI*1.88);ctx.stroke();
    for(const [x,y,r] of [[205,128,18],[253,92,24],[300,129,18]]){ctx.fillStyle=accent;ctx.beginPath();for(let i=0;i<10;i++){const d=i%2?r*.42:r,a=-Math.PI/2+i*Math.PI/5,px=x+Math.cos(a)*d,py=y+Math.sin(a)*d;i?ctx.lineTo(px,py):ctx.moveTo(px,py);}ctx.closePath();ctx.fill();}
  }else if(look.accessory==='headband'||look.accessory==='visor-band'){
    ctx.fillStyle=main;ctx.beginPath();ctx.roundRect(177,174,162,34,15);ctx.fill();ctx.strokeStyle=trim;ctx.lineWidth=6;ctx.stroke();
    ctx.fillStyle=accent;if(look.accessory==='visor-band')ctx.fillRect(194,181,128,11);else{for(let x=202;x<320;x+=30){ctx.beginPath();ctx.arc(x,190,5,0,Math.PI*2);ctx.fill();}}
  }else if(look.accessory==='oversize-bow'){
    ctx.fillStyle=accent;path(ctx,c=>{c.moveTo(222,337);c.lineTo(172,306);c.lineTo(180,365);c.lineTo(225,354);c.closePath();});ctx.fill();
    path(ctx,c=>{c.moveTo(290,337);c.lineTo(340,306);c.lineTo(332,365);c.lineTo(286,354);c.closePath();});ctx.fill();
    ctx.fillStyle=trim;ctx.beginPath();ctx.ellipse(256,343,17,22,0,0,Math.PI*2);ctx.fill();
  }else if(look.accessory==='antenna'){
    ctx.strokeStyle=trim;ctx.lineWidth=12;ctx.beginPath();ctx.moveTo(240,155);ctx.lineTo(222,93);ctx.moveTo(276,155);ctx.lineTo(294,93);ctx.stroke();
    for(const [x,y] of [[222,87],[294,87]]){ctx.fillStyle=accent;ctx.beginPath();ctx.arc(x,y,15,0,Math.PI*2);ctx.fill();ctx.strokeStyle=trim;ctx.lineWidth=5;ctx.stroke();}
  }else if(look.accessory==='skull-pin'||look.accessory==='rose-comb'||look.accessory==='jewel-pin'){
    ctx.fillStyle=accent;ctx.beginPath();ctx.arc(303,336,22,0,Math.PI*2);ctx.fill();ctx.strokeStyle=trim;ctx.lineWidth=6;ctx.stroke();
    if(look.accessory==='skull-pin'){ctx.fillStyle='#1c1524';ctx.beginPath();ctx.arc(296,333,4,0,Math.PI*2);ctx.arc(310,333,4,0,Math.PI*2);ctx.fill();ctx.fillRect(299,344,9,4);}
    if(look.accessory==='rose-comb'){for(let i=0;i<5;i++){const a=i*Math.PI*2/5;ctx.fillStyle=i%2?main:accent;ctx.beginPath();ctx.arc(303+Math.cos(a)*8,336+Math.sin(a)*8,9,0,Math.PI*2);ctx.fill();}ctx.fillStyle=trim;ctx.beginPath();ctx.arc(303,336,5,0,Math.PI*2);ctx.fill();}
  }
  ctx.restore();
}

function drawLookArtwork(context,look){
  drawTorso(context,look);drawSleeve(context,look,'left');drawSleeve(context,look,'right');
  drawLeg(context,look,'left');drawLeg(context,look,'right');drawLeg(context,look,'left',true);drawLeg(context,look,'right',true);
  drawPattern(context,look);drawAccessory(context,look);
}

/** Stable stagger prevents adjacent roster IDs from wearing the same look. */
export function appearanceForActorId(actorId){
  if(!Number.isInteger(actorId)||actorId<0)throw new RangeError('actorId must be a non-negative integer');
  return PARTY_APPEARANCE_LOOKS[(actorId*5+3)%PARTY_APPEARANCE_LOOKS.length];
}

export function createPartyAppearanceParts(lookId,maskParts=createArticulatedMaskParts()){
  const definition=typeof lookId==='string'?PARTY_APPEARANCE_LOOKS.find(item=>item.id===lookId):lookId;
  if(!definition)throw new RangeError(`Unknown party appearance: ${lookId}`);
  const source=document.createElement('canvas');source.width=SOURCE_WIDTH;source.height=SOURCE_HEIGHT;
  drawLookArtwork(source.getContext('2d'),definition);
  const parts={};
  for(const [partId,bounds] of Object.entries(PART_BOUNDS)){
    const width=Math.ceil(bounds.width*RASTER_SCALE),height=Math.ceil(bounds.height*RASTER_SCALE);
    const image=document.createElement('canvas');image.width=width;image.height=height;
    const context=image.getContext('2d',{alpha:true});
    context.drawImage(source,bounds.x,bounds.y,bounds.width,bounds.height,0,0,width,height);
    context.globalCompositeOperation='destination-in';
    context.drawImage(maskParts[partId],bounds.x,bounds.y,bounds.width,bounds.height,0,0,width,height);
    parts[partId]=Object.freeze({image,x:bounds.x,y:bounds.y,width:bounds.width,height:bounds.height});
  }
  return Object.freeze(parts);
}
