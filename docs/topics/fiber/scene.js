import {createScene as build} from './fiber-scene.js';
export function createScene({canvas,pins,reducedMotion}){
  const scene=build({canvas,pinsRoot:pins});
  let pulse=0;
  return {
    dispose:scene.dispose,
    stage(index,{snap}){scene.setDesiredStage(index,{immediate:snap});},
    seek(){scene.cancelTransition();},
    action(id){if(id==='pulse'){scene.triggerPulse();pulse=5.4;}},
    update(dt,{step,progress,playing,values}){
      const active=(playing&&!reducedMotion)||pulse>0;
      pulse=Math.max(0,pulse-dt*values.speed);
      const info=scene.update(dt,{stageIndex:step,progress,mode:values.mode,speed:values.speed,motion:active});
      return {view:info.viewLabel,transitioning:info.transitioning,metrics:[info.statusText]};
    },
  };
}
