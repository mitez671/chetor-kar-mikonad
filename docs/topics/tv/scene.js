import {createLedTvScene} from './led-tv-scene.js';
export function createScene({canvas,pins,secondary,setValue,reducedMotion}){
  const scene=createLedTvScene({canvas,pinsRoot:pins,pipCanvas:secondary});
  ['r','g','b'].forEach((name,i)=>setValue(name,scene.initialRgb[i],{notify:false}));
  return {
    dispose:scene.dispose,
    stage(index,{snap}){scene.setDesiredStage(index,{immediate:snap});},
    seek(){scene.cancelTransition();},
    resize:scene.resize,
    update(dt,{step,progress,values,playing}){
      const {r,g,b,backlight}=values;
      const info=scene.update(dt,{stageIndex:step,progress,rgb:[r,g,b],backlight:backlight/100,motion:playing&&!reducedMotion});
      const hex='#'+[r,g,b].map(n=>Math.round(n*backlight*255/10000).toString(16).padStart(2,'0')).join('');
      return {view:info.viewLabel,transitioning:info.transitioning,metrics:['رنگ پیکسل: '+hex],swatch:hex};
    },
  };
}
