export function attachViewportGestures(canvas,{orbit,zoom,reset}){
  const abort=new AbortController(), options={signal:abort.signal};
  const viewport=canvas.closest('.unified-viewport');
  const pointers=new Map();
  let pinch=0;
  canvas.tabIndex=0;
  function separation(){
    const [a,b]=pointers.values();
    return a&&b?Math.hypot(a.x-b.x,a.y-b.y):0;
  }
  canvas.addEventListener('pointerdown',event=>{
    if(event.pointerType==='mouse'&&event.button!==0)return;
    pointers.set(event.pointerId,{x:event.clientX,y:event.clientY});
    if(pointers.size===2)pinch=separation();
    canvas.setPointerCapture?.(event.pointerId);
  },options);
  canvas.addEventListener('pointermove',event=>{
    const prior=pointers.get(event.pointerId);
    if(!prior)return;
    const dx=event.clientX-prior.x,dy=event.clientY-prior.y;
    pointers.set(event.pointerId,{x:event.clientX,y:event.clientY});
    if(pointers.size===2){
      const distance=separation();
      if(pinch>10&&distance>10)zoom?.(pinch/distance);
      pinch=distance;
    }else if(pointers.size===1){
      if(event.pointerType==='mouse'||Math.abs(dx)>Math.abs(dy))orbit?.(dx,event.pointerType==='mouse'?dy:0);
    }
  },options);
  for(const name of ['pointerup','pointercancel','lostpointercapture'])canvas.addEventListener(name,event=>{
    pointers.delete(event.pointerId);pinch=0;
  },options);
  canvas.addEventListener('wheel',event=>{
    if(!event.ctrlKey&&!viewport?.closest('.expanded'))return;
    event.preventDefault();zoom?.(Math.exp(Math.max(-150,Math.min(150,event.deltaY))*.004));
  },{...options,passive:false});
  canvas.addEventListener('keydown',event=>{
    if(!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','+','-','Home'].includes(event.key))return;
    event.preventDefault();
    if(event.key==='Home')reset?.();
    else if(event.key==='+')zoom?.(.87);
    else if(event.key==='-')zoom?.(1.15);
    else orbit?.({ArrowLeft:-20,ArrowRight:20}[event.key]||0,{ArrowUp:-20,ArrowDown:20}[event.key]||0);
  },options);
  canvas.addEventListener('dblclick',()=>reset?.(),options);
  viewport?.addEventListener('scene-zoom',event=>zoom?.(event.detail),options);
  return ()=>abort.abort();
}
