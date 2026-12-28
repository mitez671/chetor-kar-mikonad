import {topics,routeFor} from './catalog.js';

const q=id=>document.getElementById(id);
const experience=q('experience'), viewport=q('viewport'), play=q('play'), seek=q('timeline');
const small=matchMedia('(max-width: 760px)'), reduced=matchMedia('(prefers-reduced-motion: reduce)');
const numbers=new Intl.NumberFormat('fa-IR',{maximumFractionDigits:2});
const clamp=(value,min,max)=>Math.max(min,Math.min(max,value));
const id=document.body.dataset.topic;
const index=topics.findIndex(topic=>topic.id===id);
const picker=q('topicPicker');
for(const topic of topics)picker.add(new Option(topic.name,routeFor(topic.id),false,id===topic.id));
picker.onchange=()=>location.assign(picker.value);

let controller, lesson, step=0, elapsed=0, running=false, lastTime, frameId, sceneFailed=false;
let labOpen=false, expanded=false;
const values={};
const inputs=new Map();
let stepButtons=[];
const make=(tag,text,className)=>{
  const node=document.createElement(tag);
  if(text!=null)node.textContent=text;
  if(className)node.className=className;
  return node;
};
function write(id,text){const node=q(id);if(node.textContent!==text)node.textContent=text;}
function sibling(topic,label){
  const link=make('a',label+' · '+topic.name);
  link.href=routeFor(topic.id);
  return link;
}
function showFailure(){
  sceneFailed=true;
  q('sceneStatus').hidden=false;
  write('sceneStatus','نمای سه‌بعدی در این مرورگر آماده نشد. می‌توانی توضیح مراحل را بخوانی.');
}
const state=()=>({step,elapsed,progress:elapsed/lesson.stages[step].seconds,playing:running,values});
function setValue(key,value,{notify=true}={}){
  const entry=inputs.get(key);
  if(!entry||entry.control.type==='button')return;
  if(entry.control.type==='range')value=clamp(Number(value)||0,entry.control.min,entry.control.max);
  values[key]=value;
  entry.input.value=value;
  if(entry.output)entry.output.textContent=numbers.format(value)+(entry.control.unit?' '+entry.control.unit:'');
  if(notify)controller?.change?.(key,value,state());
}
function buildControl(control){
  const {id:key,label,type}=control;
  const row=make(type==='button'?'div':'label',null,'unified-field');
  let input,output;
  if(type==='button'){
    input=make('button',label);input.type='button';
    input.onclick=()=>{
      if(control.changes) for(const [name,value] of Object.entries(control.changes))setValue(name,value);
      controller?.action?.(key,state());
    };
  }else{
    row.append(make('span',label));
    if(type==='select'){
      input=make('select');
      for(const option of control.options)input.add(new Option(option.label,option.value));
    }else{
      input=make('input');
      input.type=type;
      if(type==='range'){
        Object.assign(input,{min:control.min,max:control.max,step:control.step});
        output=make('output');row.append(output);
      }else if(control.maxLength)input.maxLength=control.maxLength;
    }
    input.oninput=()=>setValue(key,type==='range'?input.valueAsNumber:input.value);
  }
  input.id='field-'+key;
  if(type!=='button') row.htmlFor=input.id;
  if(output)output.htmlFor=input.id;
  row.append(input);
  inputs.set(key,{control,row,input,output});
  q('fields').append(row);
  if(type!=='button')setValue(key,control.value,{notify:false});
}
function stageControls(){
  for(const {control,row} of inputs.values())row.hidden=!!control.stages&&!control.stages.includes(step);
}
function updateTransport(){
  write('play',running?'مکث':step===lesson.stages.length-1&&elapsed>=lesson.stages[step].seconds?'پخش دوباره':'پخش');
  play.setAttribute('aria-pressed',String(running));
  q('prev').disabled=step===0;
  q('next').disabled=step===lesson.stages.length-1;
  write('stepCount','مرحله '+numbers.format(step+1)+' از '+numbers.format(lesson.stages.length));
}
function setStep(next,{snap=false,follow=true}={}){
  step=clamp(next,0,lesson.stages.length-1);
  elapsed=0;
  const item=lesson.stages[step];
  document.body.dataset.step=step;
  write('viewLabel',item.tab||item.title);
  write('stageTitle',item.title);
  write('stageDescription',item.desc);
  q('stagePoints').replaceChildren(...(item.points||[]).map(text=>make('li',text)));
  q('stagePoints').hidden=!item.points?.length;
  q('stageNote').hidden=!(item.point||item.formula||lesson.note);
  write('stageNote',[item.point,item.formula,item.formulaNote,lesson.note].filter(Boolean).join(' · '));
  q('secondary').hidden=lesson.preview!=='secondary'||step!==lesson.stages.length-1;
  stepButtons.forEach((button,i)=>{
    if(i===step)button.setAttribute('aria-current','step');else button.removeAttribute('aria-current');
  });
  if(follow){
    const active=stepButtons[step], strip=q('steps');
    if(active){
      const a=active.getBoundingClientRect(), b=strip.getBoundingClientRect();
      if(a.left<b.left||a.right>b.right)strip.scrollBy({left:(a.left+a.right-b.left-b.right)/2,behavior:reduced.matches?'instant':'smooth'});
    }
  }
  stageControls();updateTransport();
  controller?.stage?.(step,{snap:snap||reduced.matches},state());
}
function updateMetrics(info){
  if(!info)return;
  if(info.view)write('viewLabel',info.view);
  if(!info.metrics)return;
  if(info.swatch)fieldSwatch(info.swatch);
  const strings=info.metrics.filter(line=>typeof line==='string'&&line.length);
  const field=q('metrics');
  field.hidden=!strings.length;
  if(field.dataset.text===strings.join('\n'))return;
  field.dataset.text=strings.join('\n');
  field.replaceChildren(...strings.map(line=>make('div',line)));
}
function fieldSwatch(color){
  const field=q('metrics');
  if(field.style.getPropertyValue('--swatch')!==color)field.style.setProperty('--swatch',color);
  field.classList.add('unified-swatch');
}
function setLab(open,restoreFocus=false){
  labOpen=open;
  experience.classList.toggle('lab-open',open);
  q('experiment').setAttribute('aria-expanded',String(open));
  if(open&&small.matches&&!expanded){
    const b=viewport.getBoundingClientRect();
    if(b.top<0||b.top>100)viewport.scrollIntoView({block:'start',behavior:reduced.matches?'instant':'smooth'});
  }
  if(open&&!small.matches&&!expanded)q('lab').scrollIntoView({block:'nearest',behavior:'smooth'});
  if(!open&&restoreFocus)q('experiment').focus({preventScroll:true});
}
function expand(on){
  expanded=on;
  experience.classList.toggle('expanded',on);
  document.body.style.overflow=on?'hidden':'';
  q('full').setAttribute('aria-pressed',String(on));
  write('full',on?'خروج از تمام‌صفحه':'تمام‌صفحه');
  requestAnimationFrame(()=>controller?.resize?.());
}
function build(){
  write('category',lesson.group);
  write('lead',lesson.detail);
  stepButtons=lesson.stages.map((item,i)=>{
    const b=make('button',numbers.format(i+1)+' · '+(item.tab||item.title));b.type='button';b.onclick=()=>setStep(i);q('steps').append(b);return b;
  });
  for(const control of lesson.controls)buildControl(control);
  q('experiment').hidden=lesson.controls.length===0;
  if(lesson.scope){q('scope').hidden=false;write('scopeTitle',lesson.scope);}
  if(lesson.legend?.length){
    q('legend').hidden=false;
    for(const item of lesson.legend){
      const li=make('li'),dot=make('i');dot.style.background=item.color;
      li.append(dot,item.label);
      if(item.detail)li.append(make('small',item.detail));
      q('legendItems').append(li);
    }
  }
  if(index>=0){
    const nav=q('related');
    const neighbor=offset=>topics[(index+offset+topics.length)%topics.length];
    nav.append(sibling(neighbor(-1),'موضوع قبلی'));
    if(lesson.source){
      const link=make('a','منبع توضیح');link.href=lesson.source;link.target='_blank';link.rel='noopener';nav.append(link);
    }
    nav.append(sibling(neighbor(1),'موضوع بعدی'));
  }
  play.onclick=()=>{
    if(!running&&step===lesson.stages.length-1&&elapsed>=lesson.stages[step].seconds)setStep(0);
    running=!running;updateTransport();
  };
  q('prev').onclick=()=>setStep(step-1);
  q('next').onclick=()=>setStep(step+1);
  q('restart').onclick=()=>{running=false;setStep(0,{snap:true});};
  seek.oninput=()=>{
    elapsed=Number(seek.value)*lesson.stages[step].seconds/1000;
    running=false;controller?.seek?.(state());updateTransport();
  };
  q('experiment').onclick=()=>setLab(!labOpen);
  q('closeLab').onclick=()=>setLab(false,true);
  q('full').onclick=()=>expand(!expanded);
  q('zoomIn').onclick=()=>viewport.dispatchEvent(new CustomEvent('scene-zoom',{detail:.87}));
  q('zoomOut').onclick=()=>viewport.dispatchEvent(new CustomEvent('scene-zoom',{detail:1.15}));
  document.addEventListener('keydown',event=>{
    if(event.key==='Escape'){
      if(labOpen)setLab(false,true);
      else if(expanded)expand(false);
    }
  });
  setStep(0,{snap:true,follow:false});
}

function frame(now){
  const dt=Math.min(.10,Math.max(0,(now-(lastTime??now))/1000));
  lastTime=now;
  let info;
  if(!sceneFailed&&controller){
    try{info=controller.update?.(dt,state());}
    catch{showFailure();}
    updateMetrics(info);
  }
  if(running&&!info?.transitioning){
    elapsed+=dt;
    if(elapsed>=lesson.stages[step].seconds){
      if(step<lesson.stages.length-1)setStep(step+1);
      else{elapsed=lesson.stages[step].seconds;running=false;updateTransport();}
    }
  }
  if(document.activeElement!==seek||running)seek.value=Math.round(elapsed/lesson.stages[step].seconds*1000);
  frameId=requestAnimationFrame(frame);
}

try{
  const response=await fetch(routeFor(id)+'lesson.json');
  if(!response.ok)throw new Error('Lesson metadata unavailable');
  lesson=await response.json();
  build();
  frameId=requestAnimationFrame(frame);
  try{
    const module=await import('./topics/'+id+'/scene.js');
    controller=await module.createScene({
      canvas:q('scene'), viewport,pins:q('pins'),secondary:q('secondaryCanvas'),scope:q('scopeCanvas'),
      values,setValue,goToStep:setStep,showFailure,reducedMotion:reduced.matches,
    });
    if(controller&&!sceneFailed)q('sceneStatus').hidden=true;
    if(!controller)showFailure();
    controller?.stage?.(step,{snap:true},state());
  }catch(error){
    showFailure();
    console.error(error);
  }
}catch(error){
  showFailure();console.error(error);
}
window.addEventListener('pagehide',event=>{
  if(event.persisted)return;
  cancelAnimationFrame(frameId);controller?.dispose?.();
});
