import {createStage} from './studio.js';
export function studioLesson(initialTopic){
  return ({canvas,goToStep})=>{
    const scene=createStage(canvas,{initialTopic,forceSoftware:new URLSearchParams(location.search).has('software'),externalLoop:true});
    return {
      stage(step,_options,{elapsed,playing,values}){
        scene.update({topic:initialTopic,step,scenario:values.value,elapsed,playing});
      },
      change(_key,value,{step,elapsed,playing}){
        if(initialTopic===0&&step<4){goToStep(4);return;}
        scene.update({topic:initialTopic,step,scenario:value,elapsed,playing});
      },
      update(_dt,{elapsed,playing}){
        scene.setTimeline(elapsed,playing);
        scene.render(performance.now());
      },
      dispose:scene.dispose,
    };
  };
}
