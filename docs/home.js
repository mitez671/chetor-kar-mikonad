import {topics,routeFor} from './catalog.js';

function draw(canvas,kind,hue='#a4dbe8',hero=false){
  canvas.width=hero?900:540;canvas.height=hero?640:255;
  const ctx=canvas.getContext('2d');
  const w=canvas.width,h=canvas.height;
  const bg=ctx.createRadialGradient(w*.5,h*.5,3,w*.48,h*.5,w*.55);
  bg.addColorStop(0,hero?'#234658':'#213956');bg.addColorStop(1,hero?'#0d1a2b':'#112137');
  ctx.fillStyle=bg;ctx.fillRect(0,0,w,h);
  ctx.fillStyle='#9bb7d229';
  for(let x=13;x<w;x+=18)for(let y=10;y<h;y+=18)ctx.fillRect(x,y,1,1);
  ctx.translate(w/2,h/2);
  if(hero) ctx.scale(1.66,1.66);
  const ink='#1d304b', slate='#465c79', paper='#d9e6f3', pale='#f2fbff';
  function shape(points,fill,stroke){
    ctx.beginPath();points.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.closePath();
    ctx.fillStyle=fill;ctx.fill();if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=2;ctx.stroke();}
  }
  function line(points,color,width=3){
    ctx.beginPath();points.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));
    ctx.lineJoin='round';ctx.lineCap='round';ctx.strokeStyle=color;ctx.lineWidth=width;ctx.stroke();
  }
  function round(x,y,w,h,r,fill,stroke){
    ctx.beginPath();ctx.roundRect(x,y,w,h,r);ctx.fillStyle=fill;ctx.fill();
    if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=2;ctx.stroke();}
  }
  function dot(x,y,r,c){ctx.beginPath();ctx.arc(x,y,r,0,7);ctx.fillStyle=c;ctx.fill();}
  function ellipse(x,y,rx,ry,c){ctx.beginPath();ctx.ellipse(x,y,rx,ry,0,0,7);ctx.fillStyle=c;ctx.fill();}
  function prism(x,y,w,h,d,front,top,side){
    shape([[x,y],[x+d,y-d*.54],[x+w+d,y-d*.54],[x+w,y]],top);
    shape([[x+w,y],[x+w+d,y-d*.54],[x+w+d,y+h-d*.54],[x+w,y+h]],side);
    round(x,y,w,h,4,front);
  }
  ellipse(4,80,154,15,'#0713207f');
  if(kind==='fiber'){
    ctx.save();ctx.rotate(-.32);
    const lengths=[[-133,64,'#304c70',48],[-94,62,'#667a8f',44],[-63,59,'#b99057',34],[-2,58,'#5b9db4',24],[53,53,'#87dce8',13]];
    for(const [x,len,color,r] of lengths){
      round(x,-r*.66,len,r*1.32,2,color);
      ellipse(x+len,0,r*.34,r*.67,color);
      ellipse(x+len+1,0,r*.26,r*.59,'#d1eafe85');
    }
    line([[89,-7],[120,-7],[151,-32],[199,-32]], '#5aaac4',2);
    line([[89,0],[119,0],[158,0],[207,0]], hue,3);
    line([[89,8],[120,8],[151,35],[199,35]], '#5aaac4',2);
    for(const [x,y] of [[157,0],[187,-32],[176,35]]){dot(x,y,7,'#a5eeff30');dot(x,y,3,pale);}
    ctx.restore();
  }else if(kind==='tv'){
    prism(-102,-58,203,116,22,'#142338','#6981a3','#263f60');
    const sky=ctx.createLinearGradient(0,-50,0,50);sky.addColorStop(0,'#4a5ba0');sky.addColorStop(1,'#f4a48c');
    round(-93,-49,185,98,3,sky);dot(32,-17,20,'#f4ce89');
    shape([[-92,26],[-64,-6],[-40,16],[-9,-10],[30,16],[56,-2],[91,24],[91,48],[-92,48]],'#504e83');
    shape([[-91,30],[-55,24],[-25,38],[22,25],[90,19],[90,48],[-91,48]],'#2d526d');
    line([[-51,74],[-25,62],[26,62],[53,74]],paper,7);
  }else if(kind==='card'){
    ctx.save();ctx.rotate(-.12);
    prism(-68,-58,136,117,23,'#263949','#738798','#19283b');
    round(-48,-42,96,34,5,'#86dec9','#345d65');
    line([[-26,-23],[20,-23]],'#32646c',4);
    for(let r=0;r<3;r++)for(let i=0;i<3;i++) round(-38+i*28,3+r*17,21,10,3,r===2?['#dc777d','#efc784',hue][i]:'#758ba0');
    round(-25,57,68,31,6,'#de899e');
    round(12,63,13,8,2,'#ffe0a0');ctx.restore();
  }else if(kind==='neural'){
    const cols=[[-120,[-37,38]],[-40,[-63,0,62]],[40,[-38,38]],[120,[0]]];
    cols.slice(1).forEach(([x,ys],i)=>ys.forEach(y=>cols[i][1].forEach(py=>line([[cols[i][0],py],[x,y]],'#806fb283',2))));
    cols.forEach(([x,ys])=>ys.forEach(y=>{dot(x,y,16,'#9b86dc38');dot(x,y,10,hue);dot(x-3,y-3,3,pale);}));
  }else if(kind==='airplane'){
    ctx.save();ctx.rotate(-.15);
    for(const y of [-34,0,41])line([[-203,y],[-145,y],[-91,y+8]],'#68a8d65f',2);
    shape([[-25,12],[10,-6],[-49,-96],[-78,-89],[-49,-2]],'#aecff1');
    shape([[-19,7],[18,20],[-40,90],[-72,79],[-52,16]],'#81b6df');
    shape([[-109,0],[-88,-38],[-64,-35],[-54,1]],'#94b9e4');
    round(-124,-10,236,24,12,paper);shape([[102,-10],[145,2],[105,14]],paper);
    line([[-72,0],[104,0]],'#437eae',3);
    for(let i=0;i<14;i++)dot(-61+i*11,-3,2,'#243c5b');
    round(-23,24,48,16,8,slate);ctx.restore();
  }else if(kind==='printer'){
    prism(-96,-23,175,83,40,'#a8bfd2','#e4edfa','#657d99');
    round(-73,-8,117,34,6,ink);round(53,-5,10,7,3,hue);
    shape([[-62,18],[45,18],[83,77],[-42,77]],pale);
    for(let n=0;n<4;n++)line([[-38+n*5,32+n*9],[32+n*6,32+n*9]],'#8194ac',2);
    line([[-45,-39],[72,-39]],slate,4);
  }else if(kind==='speaker'){
    prism(-76,-77,113,150,25,'#263a56','#65759a','#1f2c44');
    dot(-20,-41,18,'#8594c0');dot(-20,-41,10,ink);dot(-20,18,44,'#8a78bc');dot(-20,18,34,'#3d345c');dot(-20,18,15,hue);
    for(const r of [31,52,72]){ctx.beginPath();ctx.ellipse(50,10,r,.57*r,0,-1.2,1.2);ctx.strokeStyle=hue+'84';ctx.lineWidth=2;ctx.stroke();}
  }else if(kind==='fridge'){
    prism(-76,-72,99,147,32,'#86aed0','#b1d9ed','#477798');
    round(-70,-66,87,135,5,paper);line([[-69,-15],[16,-15]],'#4e8cb1',2);
    line([[5,-54],[5,-32]],slate,3);line([[5,-4],[5,24]],slate,3);
    const coil=[];for(let i=0;i<8;i++){const x=i%2?112:55,y=-56+i*14;coil.push([x,y],[i%2?55:112,y]);}
    line(coil,'#f1b177',3);round(58,53,49,14,7,ink);
  }else if(kind==='ear'){
    const trace=[];for(let i=0;i<=100;i++){const a=i/100*Math.PI*4.8,r=33-i*.31;trace.push([19+Math.cos(a)*r,7+Math.sin(a)*r]);}
    ellipse(-91,5,27,54,'#c878a0');ellipse(-88,1,17,38,'#f0adca');ellipse(-83,1,11,24,'#985d81');
    line([[-75,9],[-46,9],[-31,-8],[-15,7]],'#f4b0c8',7);
    line(trace,'#ffd5a9',5);line([[48,12],[68,20],[91,18],[123,5]],hue,4);
    for(const [x,y] of [[103,0],[119,-13],[136,-10],[135,9],[118,17]])dot(x,y,11,'#ce8db4');
  }else if(kind==='battery'){
    ctx.save();ctx.rotate(-.07);
    prism(-64,-78,116,152,16,'#243446','#6f869c','#1a2738');
    round(-52,-64,92,124,7,'#15212e');
    round(-45,-55,78,18,4,'#2c4763');
    round(-24,-16,52,58,6,'#0f1c27');
    round(-18,-10,40,46,4,hue);
    round(-6,-22,16,7,2,'#d9e6f3');
    line([[-16,26],[-2,6],[-8,6],[6,-12]],'#0f1c27',4);
    ctx.restore();
    line([[54,52],[98,52],[114,34]],'#5aaac4',6);
    round(106,16,22,30,4,'#c9d6e2');
    for(const [x,y] of [[92,30],[102,42]])dot(x,y,4,'#8ef0c8');
    dot(-64,72,5,'#8ef0c8');
  }else if(kind==='microwave'){
    prism(-96,26,180,94,30,'#9fb2c4','#dbe6f1','#647b93');
    round(-88,14,112,86,5,'#243546');
    round(-82,21,100,72,4,'#14253a');
    for(let i=0;i<5;i++)line([[-76,26+i*13],[-20,26+i*13]],'#3d566c',1.6);
    round(-82,80,100,10,3,'#c9d6e2');
    round(30,14,56,86,4,'#2b3d51');
    round(35,22,46,18,3,'#0e1c28');
    line([[40,31],[56,31]],hue,3);
    for(let r=0;r<3;r++)for(let i=0;i<2;i++)round(37+i*24,50+r*16,18,11,3,'#51647a');
    for(const r of [22,34,46]){
      ctx.beginPath();ctx.arc(-36,58,r,1.25,2.35);
      ctx.strokeStyle=hue+'77';ctx.lineWidth=2.2;ctx.stroke();
    }
    line([[-96,120],[-60,120],[-60,108]],slate,5);
    round(-72,10,26,12,4,'#33465c');
  }else if(kind==='elevator'){
    ctx.save();ctx.translate(-18,0);
    round(-64,-104,58,204,4,'#22364b');
    for(let i=0;i<5;i++)line([[-62,-88+i*46],[-8,-88+i*46]],'#4a6480',2);
    line([[-62,-104],[-62,100]],'#7f93a8',2.4);
    line([[-6,-104],[-6,100]],'#7f93a8',2.4);
    prism(-58,-36,44,60,8,'#dfe8f1','#ffffff','#a9bccd');
    line([[-51,-30],[-51,18]],'#8fbcd6',2);
    line([[-49,-26],[-21,-26]],'#9fb4c9',2);
    line([[-36,-74],[-36,-98],[52,-98],[52,-64]],'#9fb4c9',2.6);
    dot(52,-74,14,'#c3ced8');dot(52,-74,5,ink);
    line([[40,-72],[36,-40]],'#5f7488',2);
    line([[66,-72],[70,-44]],'#5f7488',2);
    round(32,6,32,62,4,'#59677a');
    for(let i=0;i<3;i++)line([[35,16+i*15],[61,16+i*15]],'#3d4b5c',2);
    round(-50,70,26,18,3,'#8ef0c8');
    ctx.restore();
  }else{
    prism(-82,-26,155,66,33,'#31516d','#668eaa','#22394f');
    line([[-57,8],[-12,8],[-12,-9],[48,-9]],hue,4);
    for(const [x,y] of [[-57,8],[-12,8],[-12,-9],[48,-9]])dot(x,y,5,hue);
  }
}
const grid=document.querySelector('#topicGrid'), filters=document.querySelector('#filters');
const search=document.querySelector('#search'), empty=document.querySelector('#empty');
const normalize=s=>s.toLowerCase().replace(/[يى]/g,'ی').replace(/ك/g,'ک').replace(/[\u200c\s]+/g,' ').trim();
let group='همه';
const cards=topics.map(topic=>{
  const item=document.createElement('li'), link=document.createElement('a'), art=document.createElement('canvas');
  link.className='atlas-tile';link.href=routeFor(topic.id);link.style.setProperty('--hue',topic.hue);
  art.className='atlas-picture';art.setAttribute('aria-hidden','true');draw(art,topic.art,topic.hue);
  link.append(art);
  const body=document.createElement('div');
  body.className='atlas-tile-body';
  const category=document.createElement('small'), title=document.createElement('h3'), desc=document.createElement('p'), action=document.createElement('span');
  category.textContent=topic.group;title.textContent=topic.name;desc.textContent=topic.detail;action.textContent='دیدن روایت';action.className='atlas-card-open';
  body.append(category,title,desc,action);link.append(body);item.append(link);grid.append(item);
  return {item,topic};
});
const categories=['همه',...new Set(topics.map(topic=>topic.group))];
const controls=categories.map(name=>{
  const button=document.createElement('button');button.type='button';button.textContent=name;
  button.onclick=()=>{group=name;update();};filters.append(button);return {button,name};
});
function update(){
  const query=normalize(search.value);
  controls.forEach(({button,name})=>button.setAttribute('aria-pressed',String(group===name)));
  let shown=0;
  cards.forEach(({item,topic})=>{
    const matches=(group==='همه'||group===topic.group)&&normalize(topic.name+' '+topic.title+' '+topic.detail).includes(query);
    item.hidden=!matches;if(matches)shown++;
  });
  empty.hidden=shown>0;
}
search.addEventListener('input',update);update();
draw(document.querySelector('#heroArt'),'fiber','#90ecf2',true);
const old=location.hash.slice(1);
if(['card','fridge','ear'].includes(old))location.replace(routeFor(old));
