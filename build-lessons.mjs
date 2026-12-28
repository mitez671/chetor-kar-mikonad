import {readdir,readFile,writeFile,access} from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

const root=path.dirname(fileURLToPath(import.meta.url));
const dist=path.join(root,'dist');
const directories=await readdir(path.join(dist,'topics'),{withFileTypes:true});
const template=await readFile(path.join(root,'lesson.html'),'utf8');
const cards=[];
const escape=value=>String(value).replace(/[&<>"']/g,letter=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[letter]));
function validate(meta,id){
  function check(ok, message){ if(!ok)throw new Error(id+': '+message); }
  check(/^[a-z][a-z0-9-]*$/.test(id)&&meta.id===id,'شناسه باید با نام پوشه یکی باشد');
  check(['name','title','group','detail'].every(key=>typeof meta[key]==='string'&&meta[key].trim()),'مشخصات درس ناقص است');
  check(Array.isArray(meta.stages)&&meta.stages.length>0&&meta.stages.every(s=>s.title&&s.desc&&s.seconds>0),'مراحل معتبر نیستند');
  check(Array.isArray(meta.controls),'کنترل‌ها تعریف نشده‌اند');
  const ids=new Set();
  for(const c of meta.controls){
    check(c.id&&!ids.has(c.id)&&c.label&&['range','select','text','button'].includes(c.type),'تعریف کنترل معتبر نیست');
    ids.add(c.id);
    if(c.type==='range')check([c.min,c.max,c.step,c.value].every(Number.isFinite)&&c.min<c.max&&c.step>0&&c.value>=c.min&&c.value<=c.max,'محدودهٔ اسلایدر معتبر نیست');
    if(c.type==='select')check(Array.isArray(c.options)&&c.options.some(option=>option.value===c.value),'گزینهٔ اولیه معتبر نیست');
    if(c.stages)check(c.stages.every(i=>Number.isInteger(i)&&i>=0&&i<meta.stages.length),'شمارهٔ مرحلهٔ کنترل معتبر نیست');
  }
}
for(const dir of directories.filter(d=>d.isDirectory())){
  const folder=path.join(dist,'topics',dir.name);
  const meta=JSON.parse(await readFile(path.join(folder,'lesson.json'),'utf8'));
  validate(meta,dir.name);
  await access(path.join(folder,'scene.js'));
  const {id,name,title,group,detail,art,hue,order}=meta;
  cards.push({id,name,title,group,detail,art,hue,order});
  const replacements={ID:id,TITLE:title,DESCRIPTION:detail};
  const html=template.replace(/{{(ID|TITLE|DESCRIPTION)}}/g,(_,key)=>escape(replacements[key]));
  await writeFile(path.join(folder,'index.html'),html);
}
cards.sort((a,b)=>(a.order??999)-(b.order??999)||a.id.localeCompare(b.id));
await writeFile(path.join(dist,'catalog.js'),`export const topics = ${JSON.stringify(cards,null,2)};\nexport const routeFor = id => new URL('topics/'+id+'/', import.meta.url).pathname;\n`);
console.log('Built '+cards.length+' lesson routes');
