import {kit,mat,put,box,ball,cyl,tube,ring,group,v,T} from '../../scene-kit.js';

const SHOTS=[
  {eye:[3.9,1.9,3.0],target:[1.0,.25,-.30]},
  {eye:[3.2,2.8,2.7],target:[.62,.95,-.45]},
  {eye:[3.0,2.3,4.8],target:[-.30,1.10,.10]},
  {eye:[-.30,1.55,1.75],target:[-.30,.75,.05]},
];

const digits=new Intl.NumberFormat('fa-IR');

export function createScene({canvas,reducedMotion}){
  const view=kit(canvas,{background:0x1b2233,fog:0x3a4157});
  const {scene}=view;

  box(scene,mat(0x2c3a4c,.9,.05),9,.14,7,0,-.07,0,.04);

  const steel=mat(0xb9c4cf,.28,.62), panel=mat(0x333d4b,.45,.35), inner=mat(0x8f9aa7,.34,.72);
  const trim=mat(0x1c2431,.55,.2), glass=mat(0x1d3a4a,.2,.1,.25), foodMat=mat(0xf0b96a,.66);

  // body shell
  const body=group(scene,0,.98,0);
  box(body,steel,3.05,.12,2.30,0,.98,-.02,.05);
  box(body,steel,3.05,.10,2.30,0,-.90,-.02,.05);
  box(body,steel,3.05,1.98,.08,0,0,-1.12,.04);
  box(body,steel,.10,1.98,2.30,-1.50,0,-.02,.05);
  const rightSide=box(body,steel,.10,1.98,2.30,1.50,0,-.02,.05);

  // cavity lining
  box(body,inner,2.10,1.58,.05,-.27,.05,-1.02,.03);
  box(body,inner,.05,1.58,1.98,-1.32,.05,-.03,.03);
  box(body,inner,.05,1.58,1.98,.78,.05,-.03,.03);
  box(body,inner,2.16,.05,1.98,-.27,.86,-.03,.02);
  box(body,inner,2.16,.05,1.98,-.27,-.72,-.03,.02);

  // front frame around the door opening
  box(body,steel,2.86,.14,.16,-.10,-.86,1.06,.04);
  box(body,steel,2.86,.14,.16,-.10,.94,1.06,.04);
  box(body,steel,.20,1.86,.16,-1.42,.02,1.06,.03);

  // control panel
  const control=group(body,1.10,.10,1.13);
  box(control,panel,.70,1.55,.10,0,0,0,.05);
  box(control,mat(0x0d1a22,.3,.1),.52,.20,.02,0,.56,.07,.03);
  const displayInk=box(control,mat(0x63f0d4,.35,.05,.8),.28,.035,.01,0,.56,.09,.01);
  for(let row=0;row<4;row++)for(let col=0;col<2;col++)
    box(control,mat(0x54626f,.5,.2),.22,.13,.03,-.15+col*.30,-.15-row*.24,.07,.03);

  // door with window and mesh
  const door=group(body,0,0,1.22);
  box(door,steel,2.12,1.66,.09,-.30,.06,0,.03);
  const windowGlass=box(door,glass,1.50,1.16,.02,-.30,.06,.05,.03);
  for(let i=0;i<7;i++) box(door,mat(0x4a5563,.4,.4),1.40,.012,.008,-.30,-.46+i*.17,.07,.002);
  for(let i=0;i<7;i++) box(door,mat(0x4a5563,.4,.4),.012,1.08,.008,-1.02+i*.24,.06,.07,.002);
  box(door,trim,.06,1.26,.09,.74,.06,.02,.03);

  // turntable, plate and mug
  const turntable=group(body,-.27,-.67,.02);
  cyl(turntable,mat(0xdfe8f0,.22,.05),.72,.045,0,0,0,40);
  cyl(turntable,mat(0xf3f6f8,.3,.05),.52,.035,0,.06,0,36);
  const bowl=group(turntable,0,.10,.02);
  cyl(bowl,foodMat,.27,.20,0,.10,0,32);
  const soup=cyl(bowl,mat(0xe0894f,.72),.23,.02,0,.20,0,32);
  const steam=Array.from({length:3},()=>ball(turntable,mat(0xfff2dd,.9,0,.35),0,.35,0,.05));
  const mug=group(turntable,.44,.08,.16);
  cyl(mug,mat(0xd9e6ee,.4,.05),.14,.30,0,.15,0,24);
  ring(mug,mat(0xd9e6ee,.4,.05),.09,.022,.15,.16,0).rotation.y=Math.PI/2;
  cyl(mug,mat(0x7b4a2c,.45),.125,.02,0,.29,0,24);

  // magnetron, fins and high-voltage transformer in the side compartment
  const magnetron=group(body,1.10,-.34,-.42);
  const core=cyl(magnetron,steel,.20,.36,0,.10,0,24);
  for(let i=0;i<5;i++) ring(magnetron,mat(0xa8b6c4,.3,.6),.245,.018,0,-.05+i*.075,0);
  box(magnetron,mat(0x3c4654,.4,.5),.50,.30,.50,0,.30,0,.05);
  cyl(magnetron,mat(0x6b7a89,.35,.5),.07,.16,0,.52,0,18);
  const transformer=box(body,mat(0x2f3a48,.45,.4),.52,.36,.46,1.10,-.68,.35,.05);
  const fanBlades=group(body,1.10,-.66,-.86);
  for(let i=0;i<4;i++){
    const blade=box(fanBlades,mat(0x9aa8b5,.4,.3),.14,.26,.02,0,0,0,.02);
    blade.rotation.z=i*Math.PI/2;
  }

  // waveguide from magnetron to the cavity roof
  const waveguidePoints=[
    v(1.10,.16,-.42),v(1.10,.52,-.42),v(1.10,.84,-.50),v(.80,.90,-.58),v(.20,.90,-.58),
  ];
  tube(body,mat(0x93a3b1,.3,.65),waveguidePoints,.10);
  tube(body,mat(0x8fe8ff,.3,.05,.7),waveguidePoints,.042);

  // stirrer fan under the roof
  const stirrer=group(body,.18,.80,-.55);
  for(let i=0;i<4;i++){
    const blade=box(stirrer,mat(0xb5c2ce,.32,.55),.40,.02,.13,0,0,0,.02);
    blade.rotation.y=i*Math.PI/2;
    blade.rotation.z=.22;
  }
  cyl(stirrer,mat(0x6c7a88,.35,.5),.05,.10,0,.04,0,16);

  // microwave field rings inside the cavity
  const waveMat=mat(0x9ff0ff,.4,.05,.8);
  const waves=Array.from({length:5},()=>ring(body,waveMat.clone(),.3,.014,0,0,0));
  const rays=Array.from({length:6},(_,i)=>
    box(body,waveMat.clone(),.02,.02,1.5,-.95+i*.21,.26,-.10,.01));

  // water molecules inside the food
  const molecules=[];
  const oxygen=mat(0xff8f6a,.35,.05,.35), hydrogen=mat(0xe9f3ff,.35);
  for(let i=0;i<5;i++){
    const molecule=group(turntable,-.10+(i%3)*.13,.26+Math.floor(i/3)*.10,(i%2)*.10-.05);
    ball(molecule,oxygen,0,0,0,.042);
    ball(molecule,hydrogen,.055,.035,0,.022);
    ball(molecule,hydrogen,-.048,.045,.012,.022);
    molecules.push({molecule,phase:i*1.3});
  }

  let running=true, time=0;
  function applyShot(index,snap){
    const s=SHOTS[index]||SHOTS[0];
    view.shot(s.eye,s.target,{snap});
  }

  function update(dt,{step,values}){
    time+=dt;
    const power=Number(values.power??700);
    const program=values.program||'heat';
    const factor=(power/700)*(program==='defrost'?.55:1);
    const open=step>=2;

    door.children.forEach(child=>{
      if(!child.material||child.material===windowGlass.material)return;
      child.material.transparent=true;
      child.material.opacity=open?.12:1;
    });
    windowGlass.material.transparent=true;
    windowGlass.material.opacity=open?.07:.5;
    rightSide.material.transparent=true;
    rightSide.material.opacity=step<=1?.14:1;

    turntable.rotation.y+=reducedMotion?0:dt*(running?.9*factor:0);
    stirrer.rotation.y+=reducedMotion?0:dt*(running?4.4:0);
    fanBlades.rotation.y+=reducedMotion?0:dt*(running?9:0);

    waves.forEach((wave,i)=>{
      wave.visible=open&&running;
      const p=(time*.55*factor+i/waves.length)%1;
      wave.position.set(-.27,.16+p*1.05,-.10);
      wave.rotation.x=Math.PI/2;
      wave.scale.setScalar(.45+p*1.5);
      wave.material.opacity=.6*(1-p);
      wave.material.transparent=true;
    });
    rays.forEach((ray,i)=>{
      ray.visible=open&&running&&step<=2;
      ray.scale.z=.9+.25*Math.sin(time*7*factor+i*.7);
      ray.material.opacity=.25*(step===1 ?.9:.5);
      ray.material.transparent=true;
    });

    molecules.forEach(({molecule,phase})=>{
      molecule.visible=open;
      molecule.rotation.y=running?Math.sin(time*7*factor+phase)*.9:0;
      molecule.rotation.z=Math.sin(time*4+phase)*.2;
      molecule.scale.setScalar(step===3?1:.7);
    });
    steam.forEach((puff,i)=>{
      const p=(time*.30+i/3)%1;
      puff.position.set(-.27+Math.sin(time+i)*.08,.34+p*.9,.02);
      puff.scale.setScalar(.05+p*.07);
      puff.material.opacity=.22*(1-p);
      puff.material.transparent=true;
      puff.visible=step>=2&&running;
    });
    displayInk.scale.x=running?1:.35;
    displayInk.material.color.set(running?0x63f0d4:0x35505c);
    displayInk.material.emissive.copy(displayInk.material.color);
    soup.material.color.set(step>=2?0xe0894f:0xd27a43);

    applyShot(step,false);
    view.render(dt);

    return {
      view:['مگنترون و پنل','موجبر','حفرهٔ پخت','مولکول‌های آب'][step],
      metrics:[
        'توان: '+digits.format(power)+' وات',
        'برنامه: '+(program==='defrost'?'یخ‌زدایی':'گرم‌کردن'),
        running?'مگنترون روشن است':'مگنترون خاموش است',
        'زمان تقریبی: '+digits.format(Math.round(power/12))+' ثانیه',
      ],
    };
  }

  applyShot(0,true);
  return {
    stage(index,{snap}){applyShot(index,snap);},
    update,
    action(id){if(id==='start')running=!running;},
    resize:view.resize,
    dispose:view.dispose,
  };
}
