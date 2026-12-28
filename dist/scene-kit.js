import {createRenderer} from './scene-renderer.js';
import {attachViewportGestures} from './scene-gestures.js';
import * as T from './vendor/three.module.js';
import {RoundedBoxGeometry} from './vendor/RoundedBoxGeometry.js';

export {T};

export const mat=(color,roughness=.55,metalness=.08,emissive=0)=>
  new T.MeshStandardMaterial({color,roughness,metalness,emissive:color,emissiveIntensity:emissive});

export function put(parent,geometry,material,x=0,y=0,z=0){
  const obj=new T.Mesh(geometry,material);
  obj.position.set(x,y,z);
  parent.add(obj);
  return obj;
}
export function group(parent,x=0,y=0,z=0){
  const obj=new T.Group();
  obj.position.set(x,y,z);
  parent.add(obj);
  return obj;
}
export function box(parent,material,w,h,d,x,y,z,r=.06){
  return put(parent,new RoundedBoxGeometry(w,h,d,2,Math.min(r,w/3,h/3,d/3)),material,x,y,z);
}
export function ball(parent,material,x,y,z,wx,hy=wx,dz=wx){
  const obj=put(parent,new T.SphereGeometry(1,18,14),material,x,y,z);
  obj.scale.set(wx,hy,dz);
  return obj;
}
export function cyl(parent,material,r,h,x,y,z,segments=28){
  return put(parent,new T.CylinderGeometry(r,r,h,segments),material,x,y,z);
}
export function ring(parent,material,r,thick,x,y,z){
  return put(parent,new T.TorusGeometry(r,thick,10,44),material,x,y,z);
}
export function tube(parent,material,points,r=.05){
  const curve=Array.isArray(points)?new T.CatmullRomCurve3(points):points;
  return put(parent,new T.TubeGeometry(curve,70,r,10,false),material);
}
export function v(x,y,z){return new T.Vector3(x,y,z);}

export function kit(canvas,{background=0x1a2942,fog=0x31435f,near=16,far=46}={}){
  const renderer=createRenderer(T,{canvas,antialias:true,powerPreference:'high-performance',forceSoftware:new URLSearchParams(location.search).has('software')});
  if(!renderer.software){
    renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,1.65));
    renderer.toneMapping=T.ACESFilmicToneMapping;
    renderer.toneMappingExposure=1.2;
  }
  const scene=new T.Scene();
  scene.background=new T.Color(background);
  scene.fog=new T.Fog(fog,near,far+24);
  const camera=new T.PerspectiveCamera(42,1,.1,160);
  scene.add(new T.HemisphereLight(0xdcecff,0x2d3a54,1.85));
  const key=new T.DirectionalLight(0xfff0d6,2.25);
  key.position.set(7,11,8);
  scene.add(key);
  const rim=new T.DirectionalLight(0x8ec5ff,1.55);
  rim.position.set(-8,5,-9);
  scene.add(rim);
  const glow=new T.PointLight(0x9be8ff,9,16);
  glow.position.set(-3.4,2.4,2.6);
  scene.add(glow);
  let w=0,h=0;
  const resizeObserver=new ResizeObserver(()=>{
    w=canvas.clientWidth;h=canvas.clientHeight;
    if(!w||!h)return;
    camera.aspect=w/h;camera.updateProjectionMatrix();
    renderer.setSize(w,h,false);
  });
  resizeObserver.observe(canvas);
  const goalEye=v(5,4,7), goalTarget=v(0,1,0);
  const eye=goalEye.clone(), target=goalTarget.clone(), offset=new T.Vector3(), axis=v(0,1,0);
  let yaw=0, zoom=1;
  const detach=attachViewportGestures(canvas,{
    orbit(dx){yaw=T.MathUtils.clamp(yaw-dx*.004,-1.15,1.15);},
    zoom(factor){zoom=T.MathUtils.clamp(zoom*factor,.6,2.1);},
    reset(){yaw=0;zoom=1;},
  });
  function shot(eyePoint,targetPoint,{snap=false}={}){
    goalEye.set(eyePoint[0],eyePoint[1],eyePoint[2]);
    goalTarget.set(targetPoint[0],targetPoint[1],targetPoint[2]);
    if(snap){eye.copy(goalEye);target.copy(goalTarget);}
  }
  function render(dt=.016){
    const blend=1-Math.exp(-dt*4.2);
    eye.lerp(goalEye,blend);
    target.lerp(goalTarget,blend);
    offset.subVectors(eye,target).applyAxisAngle(axis,yaw);
    offset.x*=zoom;offset.z*=zoom;
    camera.position.copy(target).add(offset);
    camera.lookAt(target);
    if(w&&h)renderer.render(scene,camera);
  }
  return {
    T,scene,camera,shot,render,
    resize(){w=canvas.clientWidth;h=canvas.clientHeight;if(!w||!h)return;camera.aspect=w/h;camera.updateProjectionMatrix();renderer.setSize(w,h,false);},
    dispose(){detach();resizeObserver.disconnect();renderer.dispose?.();},
  };
}
