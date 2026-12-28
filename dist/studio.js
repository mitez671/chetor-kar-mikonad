import {attachViewportGestures} from './scene-gestures.js';
import {createRenderer} from './scene-renderer.js';
import * as T from 'three';
import {RoundedBoxGeometry} from './vendor/RoundedBoxGeometry.js';

const v = (x,y,z) => new T.Vector3(x,y,z);
const palette = [
  {back:0x384759, fog:0x647586, floor:0x394554},
  {back:0x6a789d, fog:0xa6a7bd, floor:0x8391ae},
  {back:0x473f62, fog:0x796b94, floor:0x695680}
];
let software=false, denseBoxes=false;
const sphere = new T.SphereGeometry(1,28,20);
const lowSphere = new T.SphereGeometry(1,12,8);
function material(color, roughness=.54, metalness=.07, emission=0) {
  return new T.MeshStandardMaterial({color,roughness,metalness,emissive:color,emissiveIntensity:emission});
}
function mesh(parent,geometry,mat,x=0,y=0,z=0) {
  const obj=new T.Mesh(geometry,mat);
  obj.position.set(x,y,z);
  obj.castShadow=true;
  obj.receiveShadow=true;
  parent.add(obj);
  return obj;
}
function box(parent, mat, w,h,d, x,y,z, r=.1) {
  const large=software&&denseBoxes&&Math.max(w,h,d)>1.4;
  const geometry=large
    ? new T.BoxGeometry(w,h,d,Math.ceil(w/.34),Math.ceil(h/.34),Math.ceil(d/.34))
    : new RoundedBoxGeometry(w,h,d,software?1:3,Math.min(r,w/3,h/3,d/3));
  return mesh(parent,geometry,mat,x,y,z);
}
function ball(parent, mat, x,y,z, wx,hy=wx,dz=wx) {
  const obj=mesh(parent,software?lowSphere:sphere,mat,x,y,z);
  obj.scale.set(wx,hy,dz);
  return obj;
}
function cylinder(parent,mat,r,h,x,y,z,rBottom=r) {
  return mesh(parent,new T.CylinderGeometry(r,rBottom,h,software?14:38),mat,x,y,z);
}
function tube(parent,mat,points,r=.05) {
  const route=Array.isArray(points) ? new T.CatmullRomCurve3(points) : points;
  return mesh(parent,new T.TubeGeometry(route,software?32:Math.max(28,points.length*5||80),r,software?5:10,false),mat);
}
function ring(parent,mat,r,thick,x,y,z) {
  return mesh(parent,new T.TorusGeometry(r,thick,software?6:12,software?24:56),mat,x,y,z);
}
function group(parent,x=0,y=0,z=0) {
  const obj=new T.Group();
  obj.position.set(x,y,z);
  parent.add(obj);
  return obj;
}
function linePath(points) {
  const route=new T.CurvePath();
  points.slice(1).forEach((point,i)=>route.add(new T.LineCurve3(points[i],point)));
  return route;
}
const glowing=(color,intensity=.8)=>material(color,.4,.05,intensity);
const white=material(0xf8f2f1,.35);
const blue=material(0x224f82,.34,.21);
const ink=material(0x132440,.42,.18);
const aqua=glowing(0x60ffe3,.62);
const warm=glowing(0xff945d,.52);
const cold=glowing(0x5dd8ff,.45);

const poses = [
  {camera:v(2.85,2.76,3.95),target:v(0,.92,.19),caption:'پایانهٔ فروش سیمی'},
  {camera:v(.90,2.64,.66),target:v(-.02,1.03,-.20),caption:'روی برد: کارت‌خوان تراشه، پردازنده و کنترلر شبکه'},
  {camera:v(3.55,2.54,-1.62),target:v(1.34,.73,-3.24),caption:'اترنت، سوئیچ فروشگاه و روتر'},
  {camera:v(4.79,3.25,-5.65),target:v(.62,1.39,-8.60),caption:'مرکز دادهٔ پردازشگر پذیرنده'},
  {camera:v(5.43,4.16,-11.20),target:v(.00,1.38,-15.08),caption:'شبکهٔ پرداخت و سرور بانک صادرکننده'},
  {camera:v(1.76,2.22,2.89),target:v(0,1.02,.04),caption:'پاسخ بانک روی نمایشگر کارت‌خوان'}
];
const captionForCard = (step,scenario) => step===5
  ? scenario==='declined'?'نتیجه روی کارت‌خوان: خرید رد شد':'نتیجه روی کارت‌خوان: خرید تأیید شد'
  : poses[step].caption;

function cardLabel(parent,text,x,y,z,width,height,color=0x20324b) {
  const panel=new T.Group();
  parent.add(panel);
  panel.position.set(x,y,z);
  if(software){
    panel.userData.label={text,width,height};
  }else{
    const ink=document.createElement('canvas');
    ink.width=1024;ink.height=200;
    const brush=ink.getContext('2d');
    brush.fillStyle='#'+color.toString(16).padStart(6,'0');
    brush.fillRect(0,0,ink.width,ink.height);
    brush.fillStyle='#e7f2ff';
    brush.textAlign='center';brush.textBaseline='middle';
    brush.font='bold 80px Tahoma,Arial';
    brush.fillText(text,512,100,980);
    const texture=new T.CanvasTexture(ink);
    texture.colorSpace=T.SRGBColorSpace;
    const badge=mesh(panel,new T.PlaneGeometry(width,height),new T.MeshBasicMaterial({map:texture}));
    badge.castShadow=false;badge.receiveShadow=false;
  }
  return panel;
}
function bank(parent) {
  const plastic=material(0x282e37,.65,.02), grip=material(0x161b22,.75,.03);
  const metal=material(0x647180,.34,.43), darkRack=material(0x202c3b,.39,.24);
  const silver=material(0xd0d5da,.44,.28), board=material(0x1d6652,.48);
  const brass=material(0xb8873d,.36,.33), keyGrey=material(0x68707a,.54);
  const wood=material(0x89715c,.56,.05), cableJacket=material(0x195d9a,.66,.05);
  const fiberJacket=material(0x6f536e,.55,.09);
  box(parent,wood,3.05,.20,3.8,0,.62,.03,.05);
  const device=group(parent,0,.74,.03);
  box(device,grip,1.32,.19,2.47,0,.10,-.01,.16);
  box(device,plastic,1.37,.10,2.42,0,.180,-.01,.10);
  const cover=group(device);
  box(cover,plastic,1.39,.16,2.46,0,.34,-.03,.15);
  box(cover,grip,1.30,.16,.68,0,.43,-.86,.13);
  box(cover,metal,1.12,.025,.060,0,.519,-.96,.025);
  box(cover,white,.70,.024,.32,.01,.534,-1.06,.025);
  for(let i=0;i<4;i++) box(cover,keyGrey,.42-i*.045,.003,.012,-.11,.548,-1.13+i*.045,.003);
  box(cover,grip,1.05,.045,.66,0,.425,-.315,.075);
  const screenMat=glowing(0x74c3c0,.31);
  box(cover,screenMat,.92,.022,.49,0,.45,-.315,.052);
  const screenInk=material(0x183540,.39);
  box(cover,screenInk,.31,.004,.014,.15,.464,-.44,.004);
  box(cover,screenInk,.51,.004,.025,0,.464,-.31,.004);
  box(cover,screenInk,.20,.004,.013,.21,.464,-.19,.004);
  const check=group(cover,.03,.475,-.30);
  const checkBars=[box(check,screenInk,.14,.006,.029,-.105,0,.04,.004),box(check,screenInk,.22,.006,.029,.019,0,.002,.004)];
  for(let row=0;row<4;row++) for(let col=0;col<3;col++){
    const color=row===3?[0xf37670,0xe6b653,0x68bf99][col]:0x545e68;
    const x=(col-1)*.245,z=.129+row*.210;
    box(cover,material(color,.57),.185,.063,.151,x,.447,z,.042);
    if(row<3) box(cover,silver,.045+(row%2)*.018,.005,.009,x,.482,z,.003);
  }
  for(const x of [-.56,.56]) box(device,plastic,.065,.09,1.93,x,.31,0,.027);
  box(device,metal,.91,.098,.045,0,.176,1.217,.028);
  box(device,grip,.81,.055,.05,0,.185,1.246,.017);
  const card=group(device,.02,.173,1.63);
  card.rotation.y=.025;
  box(card,material(0xa32a3c,.40,.1),.805,.022,.51,0,0,0,.047);
  box(card,material(0xe4c181,.36,.38),.138,.009,.113,.195,.015,-.078,.025);
  for(let i=0;i<3;i++) box(card,brass,.105,.006,.006,.195,.021,-.11+i*.026,.002);
  box(card,white,.36,.005,.02,-.11,.014,.11,.004);
  box(card,white,.21,.005,.012,-.185,.014,.165,.003);
  const boardView=group(device,0,.255,0);
  box(boardView,board,1.20,.041,1.98,0,0,-.045,.055);
  const chip=box(boardView,grip.clone(),.42,.074,.43,.01,.077,-.23,.019);
  box(boardView,metal,.32,.011,.31,.01,.121,-.23,.015);
  box(boardView,grip,.31,.046,.30,-.24,.052,.44,.017);
  box(boardView,grip,.30,.046,.23,.26,.055,-.75,.017);
  for(let i=0;i<10;i++){
    const z=-.416+i*.041;
    for(const x of [-.223,.243]) box(boardView,brass,.065,.017,.012,x,.039,z,.003);
  }
  for(let i=0;i<5;i++){
    const shift=i*.043;
    tube(boardView,brass,[v(-.40+shift,.031,.78),v(-.40+shift,.034,.24),v(-.27+shift,.034,.09),v(-.27+shift,.034,-.25)],.008);
    tube(boardView,brass,[v(.26+shift,.032,-.26),v(.27+shift,.033,-.44),v(.37+shift,.035,-.54),v(.38+shift,.033,-.83)],.008);
  }
  for(const [x,z,r] of [[-.42,-.49,.062],[.47,.36,.054],[.49,.53,.04],[-.44,-.69,.06],[.35,.68,.039]]){
    cylinder(boardView,metal,r,.10,x,.079,z);
    cylinder(boardView,silver,r*.79,.008,x,.134,z);
  }
  const port=group(device,.37,.25,-1.22);
  box(port,metal,.34,.22,.17,0,.003,0,.033);
  box(port,grip,.24,.125,.043,0,.003,-.095,.015);
  box(port,cableJacket,.20,.112,.23,0,0,-.168,.025);
  ball(port,aqua,.135,.071,-.105,.023);
  box(parent,wood,2.63,.18,2.06,1.57,.57,-3.75,.052);
  const router=group(parent,1.78,.68,-4.02);
  box(router,darkRack,1.69,.26,1.03,0,.14,0,.064);
  box(router,metal,1.50,.055,.80,0,.29,-.023,.033);
  const networkSwitch=group(parent,.99,.68,-3.12);
  box(networkSwitch,metal,1.42,.16,.51,0,.095,0,.044);
  box(networkSwitch,darkRack,1.30,.07,.45,0,.159,-.05,.036);
  for(let i=0;i<8;i++){
    const x=(i-3.5)*.146;
    box(networkSwitch,grip,.099,.085,.033,x,.108,.263,.015);
    box(networkSwitch,glowing(i<3?0x59dca8:0x274445,.54),.036,.016,.018,x,.164,.277,.005);
  }
  for(const x of [-.34,-.16,.02,.20,.38]) box(router,grip,.096,.06,.021,x,.11,.52,.014);
  const patch=new T.CatmullRomCurve3([
    v(1.34,.789,-2.84),v(1.44,.76,-2.71),v(1.93,.74,-2.75),v(2.27,.73,-3.16),v(2.14,.79,-3.49)]);
  tube(parent,cableJacket,patch,.036);
  const lanPath=new T.CurvePath();
  for(const x of [-.71,.71]) {
    const antenna=cylinder(router,grip,.039,.65,x,.57,-.39);
    antenna.rotation.z=x*.19;
  }
  const ethernet=new T.CatmullRomCurve3([
    v(.37,.99,-1.32),v(.41,.89,-1.70),v(.91,.67,-2.05),v(1.16,.41,-2.25),
    v(.98,.55,-2.47),v(.65,.756,-2.68),v(.63,.786,-2.84)]);
  tube(parent,cableJacket,ethernet,.044);
  lanPath.add(ethernet);
  lanPath.add(new T.LineCurve3(ethernet.getPoint(1),patch.getPoint(0)));
  lanPath.add(patch);
  const uplink=new T.CatmullRomCurve3([
    v(2.1,.78,-4.10),v(2.34,.43,-4.28),v(2.61,.12,-4.96),v(2.64,.13,-6.23),
    v(2.22,.13,-7.77),v(1.42,.34,-8.21),v(.80,1.08,-8.09)]);
  const coreFiber=new T.CatmullRomCurve3([
    v(.80,1.08,-8.09),v(1.86,.32,-8.49),v(2.43,.13,-9.6),v(2.50,.13,-11.18),
    v(1.90,.12,-12.53),v(.79,.76,-13.02),v(.28,1.16,-13.06)]);
  const issuerFiber=new T.CatmullRomCurve3([
    v(.28,1.16,-13.06),v(1.32,.26,-13.67),v(2.40,.12,-14.55),v(2.35,.12,-15.85),
    v(1.13,.14,-17.35),v(-.32,1.05,-17.31)]);
  const links=[ethernet,uplink,coreFiber,issuerFiber];
  links.slice(1).forEach((route,i)=>tube(parent,i===0?cableJacket:fiberJacket,route,.043));
  links.slice(1).forEach((route,i)=>{
    const glow=glowing(i===0?0x5bcff4:i===1?0xa9a5ff:0x71ffc9,.22);
    tube(parent,glow,route,.016);
  });
  const racks=[];
  function rack(x,z,name,edge) {
    const g=group(parent,x,0,z);
    const indicator=glowing(edge,.55);
    const frame=material(0x4b586b,.36,.23);
    box(g,darkRack,1.17,.20,1.02,0,.19,-.02,.05);
    box(g,darkRack,1.15,.12,1.00,0,2.46,-.02,.045);
    for(const dx of [-.54,.54]) box(g,frame,.10,2.23,.98,dx,1.31,-.02,.035);
    box(g,darkRack,1.02,2.16,.07,0,1.30,-.47,.035);
    for(let i=0;i<6;i++) {
      const row=.49+i*.325;
      box(g,i%2?darkRack:metal,.92,.245,.83,0,row,-.015,.031);
      box(g,grip,.53,.110,.018,-.115,row,.408,.018);
      for(let j=0;j<4;j++) box(g,metal,.065,.010,.008,-.287+j*.103,row,.422,.003);
      box(g,indicator,.054,.023,.022,.295,row+.02,.423,.005);
      box(g,silver,.050,.022,.021,.373,row-.018,.423,.005);
    }
    const label=cardLabel(g,name,0,2.71,.43,1.68,.275);
    racks.push({g,indicator,label});
  }
  rack(.80,-8.50,'پردازشگر پذیرنده',0x69e3ff);
  rack(.28,-13.49,'شبکهٔ پرداخت',0xb7adff);
  rack(-.32,-17.74,'بانک صادرکننده',0x6bffd3);
  const returnMaterial=glowing(0x77fce3,.9);
  const packets=Array.from({length:8},()=>ball(parent,returnMaterial,0,0,0,.048));
  const trace=new T.CatmullRomCurve3([v(-.32,1.05,.79),v(-.34,1.059,.44),v(-.24,1.055,.06),v(0,1.126,-.17),v(.22,1.08,-.41),v(.36,1.02,-.80),v(.37,1.00,-1.30)]);
  const reverse=new T.CurvePath();
  const returnPoints=links.flatMap((link,index)=>link.getPoints(26).slice(index===0?0:1));
  returnPoints.reverse().slice(1).forEach((point,index)=>reverse.add(new T.LineCurve3(returnPoints[index],point)));
  return (time,step,scenario,ease,age=0)=>{
    const rejected=scenario==='declined';
    cover.position.x=step===1 ? -1.10*ease : 0;
    cover.position.y=step===1 ? .81*ease : 0;
    cover.position.z=step===1 ? -.63*ease : 0;
    cover.rotation.x=step===1 ? -.27*ease : 0;
    cover.rotation.z=step===1 ? -.52*ease : 0;
    boardView.visible=step===1;
    card.visible=step!==1;
    card.position.z=step===0 ? 1.68-.24*ease + Math.sin(age*1.3)*.035 : 1.41;
    chip.material.emissive.set(0x67efce);
    chip.material.emissiveIntensity=step===1?.13+Math.sin(time*5)*.06:0;
    screenMat.color.set(step===5&&rejected?0xee7460:0x74c3c0);
    screenMat.emissive.copy(screenMat.color);
    check.visible=step===5&&age>2.6;
    checkBars[0].rotation.y=rejected?Math.PI/4:-.65;
    checkBars[1].rotation.y=rejected?-Math.PI/4:.85;
    checkBars[0].position.x=rejected?0:-.087;
    checkBars[1].position.x=rejected?0:.029;
    checkBars[0].position.z=rejected?0:.045;
    checkBars[1].position.z=rejected?0:-.002;
    const routes=[null,trace,lanPath,uplink,age<1.6?coreFiber:issuerFiber,reverse];
    const chosen=routes[step];
    returnMaterial.color.set(rejected&&step===5?0xff8167:0x77fce3);
    returnMaterial.emissive.copy(returnMaterial.color);
    packets.forEach((point,i)=>{
      point.visible=!!chosen&&(step!==5||age<3.1);
      if(point.visible) {
        const spacing=step===5?.09:.133;
        point.position.copy(chosen.getPointAt((time*(step===5?.53:.58)+i*spacing)%1));
        point.scale.setScalar(step===1?.029:step===2?.073:.084);
      }
    });
    racks.forEach(({g,indicator},i)=>{
      g.visible=step===3?i===0:step===4?true:step===5&&age<3;
      indicator.emissiveIntensity=(step===3&&i===0)||(step===4&&i>0) ? .78+Math.sin(time*6+i)*.30 : .12;
    });
  };
}

function fridge(parent) {
  const shell=material(0xd6e8ed,.3,.2);
  const lining=material(0x9ec5de,.44,.03);
  const inner=material(0xe4f6fb,.35);
  const dark=material(0x234d69,.34,.47);
  const platform=box(parent,material(0x41587b,.36,.15),7.8,.22,4.0,0,.13,.10,.24);
  platform.receiveShadow=true;
  const body=group(parent,-.50,.24,0);
  box(body,shell,3.04,4.8,.25,0,2.4,-1.03,.16);
  box(body,shell,.21,4.8,2.0,-1.45,2.4,-.01,.12);
  box(body,shell,.21,4.8,2.0,1.45,2.4,-.01,.12);
  for(const height of [.13,1.54,2.53,3.48,4.66]){
    box(body,height===.13||height===4.66?shell:lining,2.92,.17,2,0,height,0,.079);
  }
  box(body,inner,2.56,.63,.11,0,4.15,-.88,.08);
  const coldCoil=[v(-1.04,3.88,-.78),v(-1.04,4.43,-.78),v(.99,4.43,-.78),v(.99,4.18,-.78),v(-.91,4.18,-.78),v(-.91,3.96,-.78),v(.96,3.96,-.78)];
  const coldRoute=linePath(coldCoil);
  tube(body,cold,coldRoute,.054);
  const bottle=material(0x337bbe,.38);
  for(const [x,y,z,mat] of [[-.82,1.65,.26,bottle],[.11,1.65,.43,material(0xe2a243)],[.61,2.63,.24,material(0xff937d)],[-.31,2.63,.10,bottle]]){
    cylinder(body,mat,.14,.53,x,y+.265,z,.19);
    cylinder(body,white,.105,.07,x,y+.572,z);
  }
  for(const x of [-.80,-.48,-.17]) ball(body,material(0xe77b7b,.38),x,2.74,.44,.151,.117,.15);
  for(const x of [-.87,.71]) box(body,lining,.56,.47,.74,x,.48,.31,.095);
  const door=group(body,-1.47,.10,.99);
  box(door,shell,2.96,4.59,.18,1.47,2.30,.025,.17);
  box(door,inner,2.74,4.31,.10,1.47,2.30,-.10,.14);
  for(const y of [.68,1.47,2.28]) {
    box(door,lining,2.32,.11,.34,1.48,y,-.19,.05);
    box(door,lining,2.32,.23,.09,1.48,y+.11,-.37,.04);
  }
  box(door,dark,.10,.96,.095,2.69,2.70,.17,.035);
  const outside=group(parent,1.43,.24,0);
  const comp=group(outside,.48,.42,.23);
  ball(comp,dark,0,.30,0,.64,.54,.52);
  box(comp,ink,1.38,.13,1.18,0,-.116,0,.09);
  for(const x of [-.61,.61]) cylinder(comp,white,.09,.08,x,-.03,.43);
  const fins=material(0x345368,.32,.6);
  for(let i=0;i<8;i++) box(outside,fins,.071,2.78,.82,-.22+i*.145,2.55,-.25,.04);
  const hotCoil=[v(.48,.90,.23),v(1.05,1.21,.23),v(1.05,3.94,.18)];
  for(let i=0;i<8;i++){
    const y=3.94-i*.38;
    hotCoil.push(v(i%2?-0.43:1.04,y,.18),v(i%2?1.04:-.43,y,.18));
  }
  const cleanCoil=hotCoil.filter((p,i)=>!i||p.distanceTo(hotCoil[i-1])>.015);
  const hotRoute=linePath(cleanCoil);
  tube(outside,warm,hotRoute,.087);
  const toCompressor=linePath([v(.46,4.2,-.77),v(.71,4.54,-1.0),v(1.23,4.54,-1.12),v(1.46,2.95,-1.12),v(1.46,1.09,-1.04),v(1.91,1.08,-.63),v(1.91,.91,.17)]);
  tube(parent,cold,toCompressor,.072);
  const expansion=linePath([v(1.0,1.30,.2),v(1.42,1.11,-.80),v(.51,1.11,-1.15),v(-1.75,1.11,-1.15),v(-1.75,4.15,-1.15),v(-1.51,4.67,-.78)]);
  tube(parent,glowing(0xa6a6ff,.28),expansion,.068);
  const dots=Array.from({length:7},()=>ball(parent,glowing(0xeefbff,1.0),0,0,0,.073));
  const heat=Array.from({length:8},()=>ball(outside,new T.MeshBasicMaterial({color:0xffae6d,transparent:true,opacity:.63,depthWrite:false}),0,0,0,.086));
  const lamp=ball(body,aqua,0,4.25,.08,.096);
  return (time,step,scenario,ease)=>{
    const on=scenario==='on';
    door.rotation.y=-1.52-0.18*ease+Math.sin(time*.7)*.055;
    const routes=[coldRoute,toCompressor,hotRoute,expansion];
    dots.forEach((point,i)=>{
      point.visible=on;
      if(on) {
        point.position.copy(routes[step].getPointAt((time*.28+i/dots.length)%1));
        if(step===0) point.position.add(body.position);
        if(step===2) point.position.add(outside.position);
      }
    });
    heat.forEach((point,i)=>{
      point.visible=on&&(step===0||step===2);
      const progress=(time*.66+i*.143)%1;
      point.position.set(step===2?.41+progress*1.72:-2.28+progress*.93,1.9+(i%4)*.43+progress*.25,.27+Math.sin(i)*.27);
      point.material.opacity=Math.sin(progress*Math.PI)*.74;
    });
    lamp.visible=on;
    comp.scale.y=on&&step===1?1+Math.sin(time*16)*.023:1;
  };
}

function ear(parent) {
  const pink=material(0xe7889d,.49,.01), inner=material(0xa95576,.62), skin=material(0xf1a9ad,.42);
  const bone=material(0xffefda,.44), gold=material(0xf7b775,.34,.12);
  const nerveMat=glowing(0xffcf85,.45), waveMat=glowing(0xffd0db,.58);
  box(parent,material(0x604477,.37,.11),11.1,.19,3.65,0,.12,-.14,.20);
  const organ=group(parent,3.25,2.31,.37);
  const earCenter=[
    v(-.10,-1.28,0),v(.33,-1.16,.02),v(.52,-.72,.1),v(.87,-.08,.14),
    v(.91,.70,.09),v(.63,1.17,.03),v(.01,1.31,-.02),v(-.52,1.02,-.05),
    v(-.71,.56,.06),v(-.50,.18,.12),v(-.39,.38,.16),v(-.32,.78,.20),v(.05,.91,.23),
    v(.48,.66,.23),v(.48,.15,.25),v(.30,-.27,.20),v(.13,-.51,.19)
  ];
  const rim=tube(organ,pink,earCenter,.21);
  const lobe=ball(organ,skin,.07,-.98,0,.48,.54,.28);
  ball(organ,inner,.19,.15,-.13,.64,.94,.18);
  tube(organ,skin,[v(-.25,-.61,.28),v(.02,-.26,.37),v(.14,.20,.40),v(.31,.47,.36),v(.63,.48,.23)],.104);
  ball(organ,inner,-.38,-.11,.16,.28,.24,.25);
  ball(organ,skin,-.53,.08,.27,.15,.27,.16);
  const canalPath=[v(2.97,2.24,.45),v(2.50,2.29,.43),v(2.08,2.13,.32),v(1.51,2.15,.28)];
  tube(parent,material(0xc97a96,.46),canalPath,.225);
  const membrane=group(parent,1.50,2.15,.28);
  membrane.rotation.y=Math.PI/2-.16;
  ring(membrane,skin,.245,.068,0,0,0);
  const diaphragm=ball(membrane,material(0xf6c0b9,.41),0,0,-.01,.210,.210,.054);
  const ossicles=group(parent,1.35,2.19,.26);
  const bonePath=[v(.02,.13,0),v(-.14,.45,.12),v(-.33,.39,.04),v(-.46,.17,.04),v(-.59,.32,.12),v(-.77,.25,.13),v(-.94,-.01,.00)];
  tube(ossicles,bone,bonePath,.081);
  [1,3,5].forEach(i=>{const p=bonePath[i];ball(ossicles,bone,p.x,p.y,p.z,.12);});
  const stapes=ring(ossicles,bone,.095,.044,-.96,-.003,.015);
  stapes.rotation.y=.35;
  const cochlea=group(parent,-.46,2.03,.31);
  const spiral=[];
  for(let i=0;i<=105;i++){
    const a=i/105*4.65*Math.PI,r=.76-i/105*.68;
    spiral.push(v(Math.cos(a)*r,Math.sin(a)*r,.08+i*.0048));
  }
  const spiralCurve=new T.CatmullRomCurve3(spiral);
  tube(cochlea,inner,spiralCurve,.20);
  tube(cochlea,gold,new T.CatmullRomCurve3(spiral.map(p=>p.clone().add(v(0,.01,.147)))),.092);
  ball(cochlea,warm,spiral.at(-1).x,spiral.at(-1).y,spiral.at(-1).z+.075,.12);
  const nerve=new T.CatmullRomCurve3([v(-.84,1.81,.20),v(-1.52,1.73,.11),v(-2.01,2.02,.08),v(-2.67,2.30,.05)]);
  for(const z of [-.14,0,.14]){
    tube(parent,nerveMat,new T.CatmullRomCurve3(nerve.points.map((point,i)=>point.clone().add(v(0,Math.sin(i)*z,z)))),.052);
  }
  const brain=group(parent,-3.39,2.36,.00);
  const brainFill=material(0xe19aaf,.48);
  for(let i=0;i<13;i++){
    const angle=i/13*2*Math.PI;
    ball(brain,brainFill,.83*Math.cos(angle),.63*Math.sin(angle),Math.sin(i*1.7)*.115,.39,.38,.46);
  }
  ball(brain,brainFill,0,0,-.06,.96,.68,.48);
  const folds=material(0xb9648c,.6);
  for(const offset of [-.65,-.32,.01,.34,.63]){
    tube(brain,folds,[v(offset-.18,.49,.33),v(offset,.29,.49),v(offset-.16,.07,.53),v(offset+.09,-.13,.55),v(offset+.02,-.36,.44)],.025);
  }
  const waveRings=Array.from({length:5},()=>ring(parent,waveMat,.29,.031,0,0,0));
  const nerveDots=Array.from({length:5},()=>ball(parent,glowing(0xfff0b5,1.0),0,0,0,.084));
  const activity=ball(cochlea,glowing(0xfff5ac,.85),0,0,0,.12);
  return (time,step,frequency)=>{
    const signal=Math.sin(time*(4+frequency/105));
    diaphragm.scale.z=.054+(step===1?signal*.021:0);
    ossicles.rotation.z=step===1?signal*.10:0;
    organ.rotation.y=Math.sin(time*.91)*.045;
    rim.material.emissiveIntensity=step===0?.12:.025;
    lobe.material.emissiveIntensity=step===0?.09:.022;
    waveRings.forEach((wave,i)=>{
      wave.visible=step===0;
      const progress=(time*.53+i/(2.3+frequency/520))%1;
      wave.position.set(5.65-progress*2.7,2.22,.47);
      wave.rotation.y=Math.PI/2-.20;
      wave.scale.setScalar(1.75-progress*.82);
    });
    activity.visible=step===2;
    activity.position.copy(spiralCurve.getPointAt(.12+(1-(frequency-150)/1850)*.62+Math.sin(time*4)*.035));
    activity.position.z+=.24;
    nerveDots.forEach((point,i)=>{
      point.visible=step===3;
      point.position.copy(nerve.getPointAt((time*.69+i/nerveDots.length)%1));
    });
    brainFill.emissiveIntensity=step===3?.16+Math.sin(time*4)*.10:0;
  };
}

export function createStage(canvas, {initialTopic=0, forceSoftware=false, externalLoop=false}={}) {
  const renderer=createRenderer(T,{canvas,antialias:true,powerPreference:'high-performance',forceSoftware});
  software=!!renderer.software;
  if(!software){
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1,1.7));
    renderer.shadowMap.enabled=true;
    renderer.shadowMap.type=T.PCFSoftShadowMap;
    renderer.toneMapping=T.ACESFilmicToneMapping;
    renderer.toneMappingExposure=1.28;
  }
  const scene=new T.Scene();
  scene.fog=new T.Fog(0x9caecd,15,37);
  const camera=new T.PerspectiveCamera(42,1,.1,65);
  const hemi=new T.HemisphereLight(0xe4efff,0x775870,2.1);
  scene.add(hemi);
  const key=new T.DirectionalLight(0xffe6ce,3.8);
  key.position.set(1.7,9,6.3);
  key.castShadow=true;
  key.shadow.mapSize.set(1024,1024);
  Object.assign(key.shadow.camera,{left:-8,right:8,top:7,bottom:-7,near:1,far:23});
  key.shadow.normalBias=.035;
  key.shadow.bias=-.0002;
  scene.add(key);
  const fill=new T.DirectionalLight(0xa6c8ff,2);
  fill.position.set(-5,5,-4);
  scene.add(fill);
  const floor=mesh(scene,new T.PlaneGeometry(200,200),material(0x7995c8,.98,0));
  floor.rotation.x=-Math.PI/2;
  floor.castShadow=false;
  floor.userData.skipSoftware=true;
  const sets=[bank,fridge,ear].map((build,index)=>{
    if(index!==initialTopic) return null;
    const model=group(scene);
    denseBoxes=index===0;
    return {model,tick:build(model)};
  });
  const canvasWrap=canvas.parentElement;
  const caption=document.createElement('div');
  caption.className='scene-caption';
  canvasWrap.append(caption);
  const base=[0,.40,.22];
  const details=[[],[[.04,1,0,2.25,0],[-.13,.74,.63,1.13,.13],[.30,.77,1.16,2.42,0],[.05,.95,-.20,2.12,0]],[[.06,1,0,2.12,0],[-.10,.67,1.03,2.20,.18],[.16,.58,-.44,2.07,.28],[-.15,.78,-2.15,2.23,.14]]];
  const orbitOffset=new T.Vector3(), axis=v(0,1,0), look=new T.Vector3();
  const currentEye=new T.Vector3(), currentLook=new T.Vector3();
  let startEye=poses[0].camera.clone().add(v(.85,.5,1.1)), startLook=poses[0].target.clone();
  let goal=poses[0], bankTravel=2.5, returnFlight;
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  let state={topic:initialTopic,step:0,scenario:'approved'};
  let w=0,h=0, angle=base[0],distance=16,time=.1, shot=0,shotStarted=performance.now(),yaw=0, paused=false,prev;
  let previousTopic=-1;
  let zoomScale=1;
  const resizeObserver=new ResizeObserver(()=>{
    w=canvas.clientWidth;h=canvas.clientHeight;
    if(!w||!h) return;
    camera.aspect=w/h;
    camera.updateProjectionMatrix();
    renderer.setSize(w,h,false);
  });
  resizeObserver.observe(canvas);
  const detach=attachViewportGestures(canvas,{
    orbit(dx){yaw=T.MathUtils.clamp(yaw-dx*.0043,-.93,.93);},
    zoom(factor){zoomScale=T.MathUtils.clamp(zoomScale*factor,.76,1.7);},
    reset(){yaw=0;zoomScale=1;},
  });
  function update(next) {
    const changedTopic=next.topic!==previousTopic;
    if(changedTopic){
      previousTopic=next.topic;
      const style=palette[next.topic];
      scene.background=new T.Color(style.back);
      scene.fog.color.set(style.fog);
      floor.material.color.set(style.floor);
      sets.forEach((entry,i)=>{if(entry) entry.model.visible=i===next.topic;});
      caption.hidden=next.topic!==0;
      yaw=0;zoomScale=1;
      angle=base[next.topic]-.14;
    }
    if(next.topic===0 && (changedTopic||next.step!==state.step)) {
      goal=poses[next.step];
      startEye=changedTopic?goal.camera.clone().add(v(.65,.35,.9)):currentEye.clone();
      startLook=changedTopic?goal.target.clone():currentLook.clone();
      bankTravel=next.step===1?2.45:next.step===2?2.65:2.1;
      returnFlight=null;
      if(next.step===5&&state.topic===0&&state.step===4){
        bankTravel=3.45;
        returnFlight={
          eye:new T.CatmullRomCurve3([startEye,v(4.5,3.8,-9.6),v(4.0,2.50,-3.66),v(3.1,2.65,.20),goal.camera]),
          target:new T.CatmullRomCurve3([startLook,v(.90,1.07,-11.9),v(1.34,.73,-4.40),v(.22,1.02,-1.23),goal.target])
        };
      }
    }
    if(next.topic===0) caption.textContent=captionForCard(next.step,next.scenario);
    if(changedTopic||next.step!==state.step) shotStarted=performance.now();
    state=next;
  }
  function frame(now) {
    const dt=Math.min(.35,Math.max(0,(now-(prev??now))/1000));
    prev=now;
    const animate=!(state.playing===false||paused)&&!reduced.matches;
    if(animate) time+=dt;
    shot=state.elapsed ?? Math.max(0,(now-shotStarted)/1000);
    const {topic,step,scenario}=state;
    const swing=animate ? .037*Math.sin(time*.85) : 0;
    const ease=reduced.matches?1:1-Math.exp(-shot*2.7);
    if(topic===0){
      const progress=reduced.matches?1:T.MathUtils.clamp(shot/bankTravel,0,1);
      const blend=progress*progress*(3-2*progress);
      if(returnFlight) {
        returnFlight.eye.getPoint(blend,currentEye);
        returnFlight.target.getPoint(blend,currentLook);
      }else{
        currentEye.lerpVectors(startEye,goal.camera,blend);
        currentLook.lerpVectors(startLook,goal.target,blend);
        if(step===2) currentEye.x+=Math.sin(Math.PI*blend)*.85;
      }
      orbitOffset.copy(currentEye).sub(currentLook);
      orbitOffset.multiplyScalar(Math.max(1,1.38/camera.aspect)*zoomScale);
      orbitOffset.applyAxisAngle(axis,yaw+swing);
      camera.position.copy(currentLook).add(orbitOffset);
      look.copy(currentLook);
      if(step===5&&returnFlight){
        const text=progress<.91?'پاسخ در مسیر بازگشت به فروشگاه':captionForCard(step,scenario);
        if(caption.textContent!==text) caption.textContent=text;
      }
      sets[topic].tick(time,step,scenario,ease,shot);
    }else{
      const [pan,zoom,focusX,focusY,focusZ]=details[topic][step];
      angle=T.MathUtils.lerp(angle,base[topic]+pan*ease+swing+yaw,1-Math.exp(-dt*7));
      const need=(topic===1?10.6:12.45)*Math.max(1,(topic===1?1.12:1.55)/Math.max(.7,camera.aspect));
      distance=T.MathUtils.lerp(distance,need*(zoom+.055*(1-ease))*zoomScale,1-Math.exp(-dt*5.2));
      const damp=1-Math.exp(-dt*6.4);
      currentLook.lerp(look.set(focusX,focusY,focusZ),damp);
      look.copy(currentLook);
      camera.position.set(look.x+Math.sin(angle)*distance,look.y+distance*.28,look.z+Math.cos(angle)*distance);
      sets[topic].tick(time,step,scenario,ease);
    }
    camera.userData.focus=look;
    camera.lookAt(look);
    if(w&&h) renderer.render(scene,camera);
  }
  if(initialTopic!==0) currentLook.set(0,2.1,0);
  update(state);
  if(!externalLoop)renderer.setAnimationLoop(frame);
  return {update,setTimeline(elapsed,playing){state={...state,elapsed,playing};},render:frame,dispose(){detach();resizeObserver.disconnect();renderer.dispose?.();}};
}
