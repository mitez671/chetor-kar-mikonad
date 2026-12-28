import {kit,mat,put,box,ball,cyl,tube,ring,group,v,T} from '../../scene-kit.js';

const SHOTS=[
  {eye:[3.3,9.3,3.9],target:[.30,8.3,0]},
  {eye:[4.7,4.9,4.3],target:[1.60,3.6,0]},
  {eye:[7.2,5.4,10.8],target:[.10,4.2,0]},
  {eye:[2.5,3.5,3.7],target:[0,3.2,0]},
];

const FLOOR_HEIGHT=1.6, FLOORS=5;
const BASE_Y=1.02;
const digits=new Intl.NumberFormat('fa-IR');
const up=v(0,1,0), dir=new T.Vector3();

export function createScene({canvas,reducedMotion}){
  const view=kit(canvas,{background:0x182232,fog:0x2f3d52,near:14,far:42});
  const {scene}=view;

  box(scene,mat(0x263445,.92,.04),10,.12,7,0,-.06,0,.03);

  const concrete=mat(0x8c99a8,.82,.04), wallMat=mat(0x5d6d81,.72,.06), rail=mat(0xc3ced8,.3,.6);
  const cabinMat=mat(0xdfe8f1,.35,.2), glass=mat(0x7fc4e8,.16,.1,.25), steel=mat(0xaebbc7,.26,.68);
  const ropeMat=mat(0x5c6b7b,.4,.7), floorMat=mat(0xb3c0cc,.5,.2);
  const upColor=0x8ef0c8, downColor=0xffb47a;

  // shaft: back wall, side columns and guide rails
  box(scene,wallMat,3.4,9.9,.20,0,4.95,-.92,.04);
  for(const x of [-1.15,1.15]){
    box(scene,concrete,.28,9.9,.30,x,4.95,-.92,.04);
    box(scene,rail,.10,9.6,.12,-.92,4.9,.10,.02);
    box(scene,rail,.10,9.6,.12,.92,4.9,.10,.02);
  }

  // floors
  const floorSlabs=[];
  for(let i=0;i<FLOORS;i++){
    const y=i*FLOOR_HEIGHT;
    box(scene,floorMat,2.1,.16,1.8,0,y,-.10,.04);
    box(scene,concrete,2.8,.06,.7,0,y+.10,1.15,.03);
    box(scene,steel,.62,.06,.06,0,y+.11,.66,.02);
    floorSlabs.push(box(scene,mat(0x93a4b5,.55),.36,.02,.02,-1.2,y+.13,.70,.004));
  }

  // machine room: sheave, motor and brake
  const machine=group(scene,.55,8.55,0);
  const sheaveSpin=group(machine);
  const sheave=cyl(sheaveSpin,steel,.58,.24,0,0,0,36);
  sheave.rotation.x=Math.PI/2;
  for(const z of [-.13,.13]) {
    const flange=cyl(sheaveSpin,mat(0x7c8b9a,.32,.6),.63,.03,0,0,z,36);
    flange.rotation.x=Math.PI/2;
  }
  for(let i=0;i<6;i++){
    const spoke=box(sheaveSpin,mat(0x93a2b0,.3,.6),1.05,.07,.16,0,0,0,.02);
    spoke.rotation.z=i*Math.PI/6;
  }
  const motor=group(machine,-1.05,-.05,0);
  cyl(motor,steel,.34,.85,0,0,0,28).rotation.z=Math.PI/2;
  for(let i=0;i<7;i++) ring(motor,mat(0x8d9caa,.3,.6),.37,.016,-.34+i*.11,0,0).rotation.y=Math.PI/2;
  box(motor,mat(0x39485a,.5,.3),.60,.42,.42,0,-.42,0,.05);
  const brakeShoes=[];
  for(const z of [-.24,.24]){
    const shoe=box(machine,mat(0xff9d6e,.4,.3,.4),.16,.42,.11,.30,0,z,.03);
    brakeShoes.push(shoe);
  }

  // cabin
  const cabin=group(scene,0,.95,0);
  const shell=group(cabin);
  box(shell,cabinMat,1.66,.10,1.62,0,.76,0,.05);
  box(shell,cabinMat,1.66,.12,1.62,0,-.76,0,.05);
  box(shell,cabinMat,.10,1.62,1.62,-.78,0,0,.05);
  box(shell,cabinMat,.10,1.62,1.62,.78,0,0,.05);
  box(shell,glass,1.46,.80,.05,0,.26,.82,.03);
  box(shell,floorMat,1.50,.06,1.48,0,-.70,0,.03);
  const ceilingLight=box(shell,mat(0xfff3cf,.4,.05,.9),.60,.03,.60,0,.72,0,.05);

  // cabin doors
  const doors=[];
  for(const sign of [-1,1]){
    const panelMesh=box(cabin,steel,.74,1.44,.07,sign*.37,-.02,.80,.03);
    box(cabin,mat(0x8fa0b0,.3,.6),.62,1.28,.02,sign*.37,-.02,.85,.02);
    doors.push({mesh:panelMesh,sign});
  }
  // frame and handrail
  box(cabin,mat(0x9fadba,.3,.6),1.62,.08,.09,0,.74,.80,.02);
  box(cabin,mat(0x9fadba,.3,.6),1.62,.08,.09,0,-.76,.80,.02);
  cyl(cabin,steel,.035,1.16,0,.10,.72,14).rotation.z=Math.PI/2;

  // counterweight on its own rails
  const weight=group(scene,1.70,0,0);
  const weightBody=box(weight,mat(0x59677a,.6,.3),.52,1.35,.36,0,0,0,.04);
  for(let i=0;i<5;i++) box(weight,mat(0x465463,.55,.2),.44,.08,.38,0,-.5+i*.22,0,.01);
  for(const z of [-.16,.16]) box(weight,rail,.10,1.5,.06,0,0,z+0,.01);
  box(scene,rail,.08,8.9,.10,1.70,4.6,-.30,.02);

  // ropes
  const ropeGeo=new T.CylinderGeometry(.021,.021,1,8);
  const ropes=[];
  for(const x of [-.42,0,.42]) ropes.push(put(scene,ropeGeo,ropeMat,x,4,0));
  const tailRopes=[];
  for(const z of [-.12,.12]) tailRopes.push(put(scene,ropeGeo,ropeMat,1.7,4,z));

  function stretch(mesh,from,to){
    dir.subVectors(to,from);
    const length=Math.max(.02,dir.length());
    mesh.position.copy(from).addScaledVector(dir,.5);
    mesh.scale.set(1,length,1);
    mesh.quaternion.setFromUnitVectors(up,dir.clone().normalize());
  }

  // speed trail on the cabin
  const trailMat=mat(0x8ef0c8,.4,.2,.6);
  const trail=Array.from({length:4},()=>box(cabin,trailMat.clone(),.05,.05,.05,0,0,0,.02));

  // floor call buttons by the shaft
  const callPanel=box(scene,mat(0x39485a,.5,.3),.22,.5,.06,1.95,1.25,.7,.03);
  const callDot=ball(scene,mat(0x8ef0c8,.4,.1,.8),1.95,1.30,.74,.035);

  let cabinY=BASE_Y, spin=0, targetY=BASE_Y, doorOpen=0, time=0;

  function floorY(index){return BASE_Y+(index-1)*FLOOR_HEIGHT;}

  function applyShot(index,snap){
    const s=SHOTS[index]||SHOTS[0];
    view.shot(s.eye,s.target,{snap});
  }

  function update(dt,{step,values}){
    time+=dt;
    const floor=Math.min(FLOORS,Math.max(1,parseInt(values.floor,10)||1));
    const load=Number(values.load??40);
    targetY=floorY(floor);
    const before=cabinY;
    const ease=reducedMotion?.35:Math.min(1,dt*3.2);
    cabinY+=(targetY-cabinY)*ease;
    const delta=cabinY-before;
    const moving=Math.abs(targetY-cabinY)>.02;
    spin-=delta/.58;
    cabin.position.y=cabinY;
    weight.position.y=7.8-(cabinY-BASE_Y);
    sheaveSpin.rotation.z=spin;

    const topY=cabin.position.y+.82;
    for(const rope of ropes){
      const x=rope.position.x;
      stretch(rope,v(x,topY,0),v(x,8.55,.05));
    }
    for(const rope of tailRopes){
      stretch(rope,v(1.70,8.55,.06),v(1.70,weight.position.y+.70,rope.position.z));
    }

    const wantOpen=values.doors==='open'?1:0;
    doorOpen+=(wantOpen-doorOpen)*Math.min(1,dt*3.2);
    doors.forEach(({mesh,sign})=>{
      mesh.position.x=sign*(.37+doorOpen*.70);
    });

    trail.forEach((mark,i)=>{
      mark.visible=moving&&!reducedMotion;
      const p=((time*1.6+i*.25)%1);
      mark.position.set(-.78,.6-p*1.5,.84);
      mark.material.opacity=.55*(1-p);
      mark.material.transparent=true;
      mark.material.color.set(delta>0?upColor:downColor);
      mark.material.emissive.copy(mark.material.color);
    });

    ceilingLight.material.emissiveIntensity=step===3?1:.55;
    brakeShoes.forEach((shoe,i)=>{
      shoe.position.x=.30+(moving&&step===3?.05:0);
      shoe.material.emissiveIntensity=step===3&&moving?.4:.05;
      shoe.position.y=.76+Math.sin(time*2+i)*.004;
    });
    const tension=.15+(load/100)*.85+(moving?.25:0);
    ropes.forEach(rope=>{rope.material.emissiveIntensity=tension*.10;});
    callDot.material.emissiveIntensity=.5+.5*Math.sin(time*3);

    applyShot(step,false);
    view.render(dt);

    const speed=reducedMotion?0:Math.abs(delta)/Math.max(dt,.001);
    return {
      view:['موتور و قرقره','وزنهٔ تعادل','مسیر بین طبقات','ترمز و ایمنی'][step],
      metrics:[
        'طبقه: '+digits.format(floor)+' از '+digits.format(FLOORS),
        'بار کابین: '+digits.format(load)+'٪',
        moving?'کابین در حرکت است':'کابین ایستاده است',
        'کشش کابل: '+Math.round(tension*100)+'٪',
      ],
    };
  }

  applyShot(0,true);
  return {
    stage(index,{snap}){applyShot(index,snap);},
    update,
    resize:view.resize,
    dispose:view.dispose,
  };
}
