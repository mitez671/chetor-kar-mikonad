import {kit,mat,put,box,ball,cyl,tube,ring,group,v,T} from '../../scene-kit.js';

const SHOTS=[
  {eye:[-2.1,3.0,6.4],target:[-1.7,1.25,-.1]},
  {eye:[2.1,2.5,4.1],target:[0,1.5,.2]},
  {eye:[2.0,2.5,4.6],target:[0,1.52,1.15]},
  {eye:[-2.1,2.6,4.4],target:[0,1.5,0]},
];

const digits=new Intl.NumberFormat('fa-IR',{maximumFractionDigits:1});

export function createScene({canvas,reducedMotion}){
  const view=kit(canvas,{background:0x17263d,fog:0x33475f});
  const {scene}=view;

  const desk=box(scene,mat(0x2d3f57,.9,.05),16,.16,6,0,-.08,0,.05);
  desk.receiveShadow=false;

  const plastic=mat(0xf2f5f7,.42,.04), soft=mat(0xd9e2ea,.5), dark=mat(0x1d2836,.55,.1);
  const metal=mat(0xa9b7c6,.3,.5), cableMat=mat(0x20384f,.62,.04), brass=mat(0xd3a15c,.34,.55);

  // wall plate and adapter
  box(scene,mat(0xc6d0d9,.5,.1),1.0,1.1,.08,-3.6,1.36,-.36,.08);
  const adapter=group(scene,-3.6,1.22,-.08);
  box(adapter,plastic,.84,.60,.50,0,0,0,.09);
  box(adapter,mat(0xe8edf1,.4),.62,.18,.48,0,.16,0,.06);
  box(adapter,dark,.34,.16,.02,0,-.10,.26,.02);
  box(adapter,metal,.50,.05,.02,0,.12,.26,.02);
  const led=ball(adapter,mat(0x62f5c8,.3,.1,.9),.28,.14,.26,.042);

  // cable from adapter to phone
  const cableCurve=new T.CatmullRomCurve3([
    v(-3.20,1.02,.16),v(-2.45,.9,.62),v(-1.55,.68,.98),v(-.72,.62,.55),v(-.22,.86,.20),v(0,.60,.02),
  ]);
  tube(scene,cableMat,cableCurve,.048);
  const plug=box(scene,plastic,.16,.28,.16,0,.44,.0,.05);

  // phone
  const phone=group(scene,0,1.48,0);
  box(phone,mat(0x2a3442,.4,.35),1.42,2.72,.17,0,0,0,.16);
  const screenFrame=box(phone,mat(0x101823,.35,.2),1.30,2.58,.02,0,0,.086,.13);
  const screen=put(phone,new T.PlaneGeometry(1.24,2.5),mat(0x10233a,.3,.05,.35),0,0,.10);

  // charging bar on screen
  const barBg=box(phone,mat(0x22364d,.5),.86,.20,.01,0,-.52,.105,.05);
  const barFill=box(phone,mat(0x5ff0c4,.35,.02,.9),.86,.20,.01,0,-.52,.115,.05);
  barFill.scale.x=.001;
  for(const [w,h,x,y] of [[.34,.012,.0,-.90],[.52,.012,0,-.16],[.22,.012,-.10,.74]])
    box(phone,mat(0x3c5872,.6),w,h,.008,x,y,.105,.004);
  const bolt=group(phone,0,.62,.108);
  const boltMat=mat(0xffe28a,.3,.02,1);
  put(bolt,new T.BoxGeometry(.075,.30,.012),boltMat,.02,.12,0).rotation.z=.32;
  put(bolt,new T.BoxGeometry(.075,.26,.012),boltMat,-.02,-.10,0).rotation.z=.32;

  // enlarged cell view shown while the camera looks inside the battery
  const battery=group(scene,0,1.52,1.15);
  battery.scale.setScalar(1.5);
  battery.visible=false;
  const packShell=box(battery,mat(0x8fa4b5,.4,.35),1.70,1.60,1.02,0,0,0,.07);
  const cathode=box(battery,mat(0x5a86c9,.45,.1,.3),.14,1.22,.92,-.45,0,0,.03);
  const separator=box(battery,mat(0xe6eef5,.75,0,.15),.05,1.34,.98,0,0,0,.012);
  const anode=box(battery,mat(0x38414b,.6,.2),.14,1.22,.92,.45,0,0,.03);
  const cathodeTab=box(battery,brass,.10,.20,.14,-.45,.86,-.24,.02);
  const anodeTab=box(battery,metal,.10,.20,.14,.45,.86,-.24,.02);
  const vent=box(battery,dark,.22,.05,.22,0,-.82,.34,.02);

  // lithium ions and electrons
  const ionMat=mat(0xffd08a,.3,.1,.95);
  const ions=Array.from({length:18},()=>ball(battery,ionMat,0,0,0,.085));
  const electronMat=mat(0x7ff0ff,.3,.1,.95);
  const electrons=Array.from({length:9},()=>ball(scene,electronMat,0,0,0,.032));
  const wireCurve=new T.CatmullRomCurve3([
    v(0,.60,.02),v(-.24,1.14,.16),v(-1.30,1.42,.30),v(-2.55,1.30,.20),v(-2.98,1.16,.12),
    v(-3.30,.96,-.10),v(-3.44,.72,-.20),v(-3.42,.30,-.16),
  ]);
  tube(scene,mat(0x2a4b66,.55,.05),wireCurve,.03);

  const fieldRings=Array.from({length:3},(_,i)=>ring(scene,mat(0x8fd8ff,.4,.1,.6),.6+i*.3,.012,0,0,0));
  fieldRings.forEach(r=>{r.rotation.x=Math.PI/2;r.visible=false;});

  let shotIndex=-1;
  function applyShot(index,snap){
    const s=SHOTS[index]||SHOTS[0];
    view.shot(s.eye,s.target,{snap});
  }

  let time=0;
  function update(dt,{step,values}){
    time+=dt;
    const current=Number(values.current??1.5);
    const charge=Number(values.charge??25);
    const fast=values.mode==='fast';
    const flow=reducedMotion?0:time*(current*.22);
    const stage=step;

    // phone cutaway: shell fades when we look inside
    const inside=stage===2;
    phone.visible=!inside;
    plug.position.z=inside?.55:0;
    battery.visible=inside;
    packShell.visible=true;
    packShell.material.transparent=true;
    packShell.material.opacity=inside?.16:1;
    packShell.material.depthWrite=false;

    barFill.scale.x=Math.max(.001,charge/100*.86);
    barFill.position.x=-.43+barFill.scale.x/2;
    barFill.material.color.set(charge>=99?0x8bf7a8:0x5ff0c4);
    barFill.material.emissive.copy(barFill.material.color);
    boltMat.emissiveIntensity=charge>=99?.25:.9+.4*Math.sin(time*3);
    bolt.visible=charge<99;

    ions.forEach((ion,i)=>{
      const lane=(i%7)/6-.5;
      const phase=(flow*.55+i/ions.length)%1;
      ion.position.set(-.62+phase*1.24,((i*37)%100)/100*.9-.45,lane*.6);
      ion.visible=inside;
      ion.rotation.y+=dt*2.4;
    });

    electrons.forEach((point,i)=>{
      if(inside||stage===3){point.visible=false;return;}
      point.visible=true;
      const t=(flow*.42+i/electrons.length)%1;
      point.position.copy(wireCurve.getPointAt(t));
    });

    led.material.emissiveIntensity=.7+.3*Math.sin(time*2.4);
    adapter.position.y=1.22+(reducedMotion?0:Math.sin(time*1.6)*.004);

    fieldRings.forEach((r,i)=>{
      r.visible=false;
    });

    applyShot(stage,false);
    view.render(dt);

    const voltage=(3.4+charge/100*.85).toFixed(2);
    return {
      view:['پریز و شارژر','کنترل شارژ','سلول باتری','پایان شارژ'][stage],
      metrics:[
        'ولتاژ سلول: '+voltage+' ولت',
        'جریان شارژ: '+digits.format(current)+' آمپر',
        'شارژ: '+digits.format(charge)+'٪',
        fast?'حالت شارژ سریع: توان بیشتر، گرمای بیشتر':'حالت شارژ عادی',
      ],
    };
  }

  applyShot(0,true);
  return {
    stage(index,{snap}){shotIndex=index;applyShot(index,snap);},
    update,
    resize:view.resize,
    dispose:view.dispose,
  };
}
