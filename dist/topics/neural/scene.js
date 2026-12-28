import {createScene as build} from './neural-scene.js';
export function createScene({canvas,pins,reducedMotion}){
  const scene=build({canvas,pinsRoot:pins});
  return {
    dispose:scene.dispose,
    stage(index,{snap},state){scene.setSample(Number(state.values.sample));scene.setDesiredStage(index,{immediate:snap});},
    seek(){scene.cancelTransition();},
    change(id,value){if(id==='sample')scene.setSample(Number(value));},
    action(id,{values}){
      if(id==='train')scene.trainStep(values.lr);
      if(id==='resetWeights')scene.resetWeights();
    },
    update(dt,{step,progress,values,playing}){
      const info=scene.update(dt,{stageIndex:step,progress,lr:values.lr,motion:playing&&!reducedMotion});
      const m=info.metrics;
      return {view:info.viewLabel,transitioning:info.transitioning,metrics:[m.predictionText,'خطا: '+m.loss.toFixed(3)+' · دور آموزش: '+m.epoch,m.mathW,m.mathZ,m.mathA,m.mathL]};
    },
  };
}
