// The lesson keeps using the same camera and model when a browser lacks WebGL2.
export function createRenderer(THREE,{canvas=document.createElement('canvas'),forceSoftware=false,...options}={}){
  const context=forceSoftware?null:canvas.getContext('webgl2',options);
  return context?new THREE.WebGLRenderer({canvas,context,...options}):canvasRenderer(THREE,canvas);
}

function canvasRenderer(T,canvas) {
  const ctx=canvas.getContext('2d',{alpha:false});
  if(!ctx) throw new Error('No graphics context');
  const resolution=Math.min(devicePixelRatio||1,1.25);
  let width=0,height=0,callback,last=0,lastDraw=0;
  const world=new T.Vector3(), a=new T.Vector3(), b=new T.Vector3(), c=new T.Vector3();
  const view=new T.Matrix4(), matrix=new T.Matrix4(), normalMatrix=new T.Matrix3();
  const normal=new T.Vector3(), light=new T.Vector3(.35,.68,.65).normalize();
  const paint=new T.Color(), base=new T.Color(0x26415f), neutral=new T.Color(0x9ab6cf);
  const instance=new T.Matrix4(), model=new T.Matrix4();
  const swatch=new T.Color();
  const samples=new WeakMap();
  const sample=document.createElement('canvas');
  sample.width=1;sample.height=1;
  const sampler=sample.getContext('2d',{willReadFrequently:true});
  function sampledColor(image,fallback) {
    if(!image||!sampler)return fallback;
    if(samples.has(image))return samples.get(image);
    try{
      sampler.clearRect(0,0,1,1);sampler.drawImage(image,0,0,1,1);
      const [r,g,b,a]=sampler.getImageData(0,0,1,1).data;
      if(a<24)return fallback;
      const color=new T.Color().setRGB(r/255,g/255,b/255,T.SRGBColorSpace);
      samples.set(image,color);
      return color;
    }catch{return fallback;}
  }
  function rgb(color,brightness) {
    return paint.copy(color).multiplyScalar(brightness).getStyle();
  }
  function drawTexture(texture,ax,ay,bx,by,cx,cy) {
    const [image,u0,v0,u1,v1,u2,v2,dimming]=texture;
    const du1=u1-u0,dv1=v1-v0,du2=u2-u0,dv2=v2-v0;
    const det=du1*dv2-du2*dv1;
    if(Math.abs(det)<.0001)return;
    const x1=bx-ax,x2=cx-ax,y1=by-ay,y2=cy-ay;
    const a=(x1*dv2-x2*dv1)/det,b=(y1*dv2-y2*dv1)/det;
    const c=(x2*du1-x1*du2)/det,d=(y2*du1-y1*du2)/det;
    ctx.save();
    ctx.clip();
    ctx.transform(a,b,c,d,ax-a*u0-c*v0,ay-b*u0-d*v0);
    ctx.drawImage(image,0,0);
    if(dimming){
      ctx.fillStyle='rgba(0,0,0,'+dimming+')';
      ctx.fillRect(0,0,image.width,image.height);
    }
    ctx.restore();
  }
  function frame(now) {
    requestAnimationFrame(frame);
    if(now-last<29) return;
    last=now;
    callback(now);
  }
  return {
    domElement:canvas,software:true,shadowMap:{},capabilities:{getMaxAnisotropy:()=>1},
    setClearColor(color,alpha=1){if(alpha)base.set(color);},setPixelRatio(){},compile(){},dispose(){},
    setSize(w,h){
      width=w;height=h;
      canvas.width=Math.round(w*resolution);canvas.height=Math.round(h*resolution);
    },
    setAnimationLoop(fn){callback=fn;requestAnimationFrame(frame);},
    render(scene,camera) {
      const now=performance.now();
      if(!width||!height||now-lastDraw<43)return;
      lastDraw=now;
      const background=scene.background?.isColor?scene.background:base;
      ctx.setTransform(resolution,0,0,resolution,0,0);
      const gradient=ctx.createRadialGradient(width*.56,height*.33,8,width*.48,height*.53,width*.79);
      gradient.addColorStop(0,rgb(background,1.50));
      gradient.addColorStop(.63,rgb(background,1.06));
      gradient.addColorStop(1,rgb(background,.56));
      ctx.fillStyle=gradient;
      ctx.fillRect(0,0,width,height);
      scene.updateMatrixWorld();
      camera.updateMatrixWorld();
      view.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse);
      const faces=[], labels=[];
      scene.traverseVisible(obj=>{
        if(obj.userData.label) {
          const point=obj.getWorldPosition(new T.Vector3()).project(camera);
          if(point.z>0&&point.z<.999&&Math.abs(point.x)<1.02&&Math.abs(point.y)<.96)
            labels.push({text:obj.userData.label.text,x:(1+point.x)*width/2,y:(1-point.y)*height/2,z:point.z});
        }
        if(!obj.isMesh||obj.userData.skipSoftware) return;
        const {geometry}=obj;
        const material=Array.isArray(obj.material)?obj.material[0]:obj.material;
        if(!geometry?.attributes.position||!geometry.attributes.normal||!material||faces.length>23500) return;
        if(material.transparent&&material.opacity<.045) return;
        const pos=geometry.attributes.position;
        const norm=geometry.attributes.normal;
        const indices=geometry.index?.array;
        const uv=pos.count===4?geometry.attributes.uv?.array:null;
        const image=material.uniforms?.uMap?.value?.image||material.map?.image;
        const textureImage=uv&&image?.width&&image?.height&&typeof image.getContext==='function'?image:null;
        const backlight=material.uniforms?.uBacklight?.value;
        const dimming=typeof backlight==='number'?1-backlight*backlight:0;
        const p=pos.array;
        const n=norm.array;
        const count=obj.isInstancedMesh?obj.count:1;
        const stride=obj.isInstancedMesh?Math.max(1,Math.ceil(count/18)):1;
        for(let item=0;item<count;item+=stride){
          model.copy(obj.matrixWorld);
          if(obj.isInstancedMesh){obj.getMatrixAt(item,instance);model.multiply(instance);}
          matrix.multiplyMatrices(view,model);
          normalMatrix.getNormalMatrix(model);
          let source=sampledColor(material.map?.image,material.color||neutral);
          if(obj.isInstancedMesh&&obj.instanceColor){obj.getColorAt(item,swatch);source=swatch;}
          const m=matrix.elements;
          const screen=new Float32Array(p.length);
          for(let i=0;i<p.length;i+=3){
            const x=p[i],y=p[i+1],z=p[i+2];
            const clip=m[3]*x+m[7]*y+m[11]*z+m[15];
            const inv=1/Math.max(.001,clip);
            screen[i]=(1+(m[0]*x+m[4]*y+m[8]*z+m[12])*inv)*width/2;
            screen[i+1]=(1-(m[1]*x+m[5]*y+m[9]*z+m[13])*inv)*height/2;
            screen[i+2]=clip>.1?(m[2]*x+m[6]*y+m[10]*z+m[14])*inv:999;
          }
          const opacity=material.transparent?material.opacity:1;
          const emission=material.emissiveIntensity||0;
          const colors=new Map();
          const power=material.metalness||0;
          const faceCount=indices?.length??pos.count;
          for(let i=0;i<faceCount;i+=3){
            const j=(indices?indices[i]:i)*3,k=(indices?indices[i+1]:i+1)*3,l=(indices?indices[i+2]:i+2)*3;
            if(screen[j+2]>1||screen[k+2]>1||screen[l+2]>1) continue;
            const ax=screen[j],ay=screen[j+1],bx=screen[k],by=screen[k+1],cx=screen[l],cy=screen[l+1];
            if((bx-ax)*(cy-ay)-(by-ay)*(cx-ax)>-.015) continue;
            if(Math.max(ax,bx,cx)<0||Math.min(ax,bx,cx)>width||Math.max(ay,by,cy)<0||Math.min(ay,by,cy)>height) continue;
            normal.set(n[j]+n[k]+n[l],n[j+1]+n[k+1]+n[l+1],n[j+2]+n[k+2]+n[l+2]).applyMatrix3(normalMatrix).normalize();
            const lit=Math.max(0,normal.dot(light));
            const level=Math.round((material.isMeshBasicMaterial?1:.50+.62*lit+.25*Math.max(0,normal.y)+.27*Math.pow(lit,8)*(1+power)+Math.min(.6,emission*.52))*23);
            if(!colors.has(level)) colors.set(level,rgb(source,level/23));
            const texture=textureImage?[textureImage,...[j,k,l].flatMap(offset=>{
              const ui=offset/3*2;
              return [uv[ui]*textureImage.width,(1-uv[ui+1])*textureImage.height];
            }),dimming]:null;
            faces.push([screen[j+2]+screen[k+2]+screen[l+2],ax,ay,bx,by,cx,cy,colors.get(level),opacity,texture]);
          }
        }
      });
      const center=camera.userData.focus;
      if(center){
        world.set(center.x,.15,center.z).project(camera);
        a.set(center.x-2.6,.15,center.z).project(camera);
        b.set(center.x+2.6,.15,center.z).project(camera);
        c.set(center.x,.15,center.z+1).project(camera);
        const shadowX=(world.x+1)*width/2,shadowY=(1-world.y)*height/2;
        ctx.save();
        ctx.translate(shadowX,shadowY+9);
        ctx.scale(Math.max(28,Math.abs(b.x-a.x)*width*.295),Math.max(12,Math.abs(c.y-world.y)*height*1.6));
        const shadow=ctx.createRadialGradient(0,0,0,0,0,1);
        shadow.addColorStop(0,'#1c20314f');shadow.addColorStop(1,'#28233c00');
        ctx.fillStyle=shadow;ctx.fillRect(-1,-1,2,2);
        ctx.restore();
      }
      faces.sort((left,right)=>right[0]-left[0]);
      ctx.lineWidth=.48;
      ctx.lineJoin='round';
      for(const [,ax,ay,bx,by,cx,cy,color,opacity,texture] of faces){
        ctx.globalAlpha=opacity;
        ctx.beginPath();
        ctx.moveTo(ax,ay);ctx.lineTo(bx,by);ctx.lineTo(cx,cy);ctx.closePath();
        ctx.fillStyle=color;ctx.fill();
        if(texture)drawTexture(texture,ax,ay,bx,by,cx,cy);
        else if(opacity===1){ctx.strokeStyle=color;ctx.stroke();}
      }
      ctx.globalAlpha=1;
      labels.sort((left,right)=>right.z-left.z);
      ctx.font='bold 14px Tahoma,Arial';
      ctx.textAlign='center';ctx.textBaseline='middle';
      for(const {text,x,y} of labels){
        const pillWidth=ctx.measureText(text).width+16;
        ctx.fillStyle='#192737';
        ctx.beginPath();ctx.roundRect(x-pillWidth/2,y-13,pillWidth,25,5);ctx.fill();
        ctx.fillStyle='#ecf6ff';ctx.fillText(text,x,y);
      }
    }
  };
}
