import {createAirplaneScene} from './airplane-scene.js';
import {computeTakeoffPhysics,WING_LAYERS} from './data.js';

export function createScene({canvas,viewport,setValue,showFailure,reducedMotion}){
  const mount=document.createElement('div');
  mount.className='atlas-air-canvas';
  viewport.prepend(mount);
  canvas.hidden=true;
  const scene=createAirplaneScene(mount,{
    externalLoop:true,
    onSelectLayer:id=>setValue('selectedLayer',String(id)),
    onContextLost:showFailure,
    onError:showFailure,
  });
  let physics, prior='';
  return {
    action(id){if(id==='resetCamera')scene?.resetCamera();},
    update(dt,{step,progress,values,playing}){
      const {throttle,flaps,pitch,headwind,explosion,selectedLayer}=values;
      const signature=[throttle,flaps,pitch,headwind].join(':');
      if(signature!==prior){prior=signature;physics=computeTakeoffPhysics(values);}
      scene?.applyState({stage:step,timeline:(step+progress)/4,throttle,flaps,pitch,headwind,explosion:explosion/100,selectedLayer:Number(selectedLayer),physics,playing:playing&&!reducedMotion});
      scene?.renderFrame();
      return {metrics:step===2?[WING_LAYERS[Number(selectedLayer)]?.description]:[physics.statusText,'سرعت هوایی: '+physics.airspeedKt+' گره','برا: '+physics.liftKN+' کیلونیوتن','مسافت باند در مدل: '+physics.runwayMeters+' متر']};
    },
    dispose(){scene?.dispose();mount.remove();},
  };
}
