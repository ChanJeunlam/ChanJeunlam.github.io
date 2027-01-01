import {isotopeComparison} from './journey-model.js?v=c2c0633872';
import {createGlobe} from './globe.js?v=c2c0633872';
import {frameFor,reconstruct,clamp} from './geo.js?v=c2c0633872';
import {periodAt} from './time.js?v=c2c0633872';

export function installPair({stop,remember,mapKey,frameText,visit}){
  const dialog=document.getElementById('pair');
  const find=s=>dialog.querySelector(s);
  const cards=[...dialog.querySelectorAll('section')];
  let globes,ages,place,db,view,fromStudy;
  const versions=[0,0];
  const comparison=document.createElement('div');
  comparison.id='pairIsotopes';
  find('#pairReading').after(comparison);
  let series,request;
  function compare(){
    comparison.textContent=isotopeComparison(series,...ages);
    comparison.hidden=!comparison.textContent;
    if(series||request||ages.some(age=>age>66))return;
    request=fetch('./data/lab/isotopes.json').then(r=>{
      if(!r.ok)throw Error(r.status);
      return r.json();
    }).then(rows=>{series=rows;compare()}).catch(()=>{request=null});
  }
  function sync(index){
    const {lon,lat,zoom,grid}=globes[index].state;
    view={lon,lat,zoom,grid};
    find('#pairUrl').hidden=true;
    find('#pairShare').textContent='复制链接';
    const other=globes[1-index];
    Object.assign(other.state,view);
    other.redraw();
  }
  function setup(){
    globes=cards.map((card,i)=>{
      const root=card.querySelector('.pairSphere');
      const globe=createGlobe(root,root.querySelector('i'),()=>sync(i));
      root.querySelector('canvas').addEventListener('pointermove',e=>{
        if(e.currentTarget.hasPointerCapture(e.pointerId))sync(i);
      });
      card.querySelector('input').onchange=e=>{
        const t=e.target.valueAsNumber;
        if(e.target.checkValidity())load(i,t);
        else e.target.value=ages[i];
      };
      card.querySelector('.retryPair').onclick=()=>load(i,ages[i]);
      card.querySelector('.usePair').onclick=()=>{
        dialog.close();
        const lab=document.getElementById('lab');
        if(lab.open)lab.close();
        visit(ages[i],view,fromStudy);
      };
      return globe;
    });
  }
  async function load(i,t){
    const card=cards[i],serial=++versions[i],sphere=card.querySelector('.pairSphere');
    ages[i]=t;compare();
    card.querySelector('input').value=t;
    card.querySelector('b').textContent=(i?'乙 · ':'甲 · ')+periodAt(t)[1];
    const point=reconstruct(place,frameFor(t),db);
    const label=card.querySelector('output');
    const retry=card.querySelector('.retryPair');
    retry.hidden=true;
    label.textContent='载入中…';
    sphere.style.visibility='hidden';
    const frames=ages.map(frameFor);
    const points=frames.map(f=>reconstruct(place,f,db));
    let reading='拖动任一地球，同步旋转两幅地图';
    if(frames[0]!==null&&frames[0]===frames[1])reading='两侧共用 '+frames[0]+' Ma 地形帧';
    else if(points.every(Boolean)){
      const delta=points[1][1]-points[0][1];
      reading=place.name+' · 乙相对甲的纬度差 '+(delta>0?'+':'')+delta.toFixed(1)+'°';
    }else if(ages.some(a=>a>1800))reading='早期地球采用概念示意，颜色表现形成阶段';
    else if(ages.some(a=>a>540))reading='大陆块按板块编号设色，轮廓表示地块边界';
    find('#pairReading').textContent=reading;
    find('#pairGap').textContent='相隔 '+Number(Math.abs(ages[0]-ages[1]).toPrecision(12))+' Ma';
    find('#pairUrl').hidden=true;
    find('#pairShare').textContent='复制链接';
    try{
      await globes[i].show(mapKey(t),t,point,false);
      if(serial!==versions[i])return;
      sphere.style.visibility='visible';
      label.textContent=frameText(t)+(place?' · '+place.name+' '+(point?
        Math.abs(point[1]).toFixed(1)+'°'+(point[1]>=0?'N':'S'):'无板块解'):'');
    }catch{
      if(serial!==versions[i])return;
      label.textContent='图件加载失败';retry.hidden=false;
    }
  }
  function setBoth(a,b){
    ages=[a,b];load(0,a);load(1,b);
  }
  find('#pairSwap').onclick=()=>setBoth(ages[1],ages[0]);
  find('#pairClose').onclick=()=>dialog.close();
  find('#pairGrid').onclick=e=>{
    globes[0].state.grid=!view.grid;globes[0].redraw();sync(0);
    e.currentTarget.setAttribute('aria-pressed',view.grid);
  };
  for(const b of dialog.querySelectorAll('[data-delta]'))b.onclick=()=>globes[0].zoom(Number(b.dataset.delta));
  for(const b of dialog.querySelectorAll('[data-ages]'))b.onclick=()=>setBoth(...b.dataset.ages.split(',').map(Number));
  find('#pairShare').onclick=async()=>{
    remember();
    const url=new URL(location.href),p=new URLSearchParams(url.hash.slice(1));
    for(const [k,v] of Object.entries({pairA:ages[0],pairB:ages[1],pairLon:view.lon,pairLat:view.lat,pairZoom:view.zoom,pairGrid:+view.grid}))p.set(k,v);
    if(fromStudy){for(const k of ['city','back','fossil','from','to','overlay'])p.delete(k)}
    url.hash=p.toString();
    const field=find('#pairUrl');
    field.value=url.href;field.hidden=false;field.select();
    try{await navigator.clipboard.writeText(url.href);find('#pairShare').textContent='已复制'}catch{field.focus();field.select()}
  };
  return function open(a,b,camera,selected,data,params=new URLSearchParams(),study=false){
    fromStudy=study;
    stop();place=selected;db=data;
    if(!globes)setup();
    const read=(name,fallback,min,max)=>{
      const v=params.get(name);
      return v&&Number.isFinite(+v)?clamp(+v,min,max):fallback;
    };
    view={lon:read('pairLon',camera.lon,-180,180),lat:read('pairLat',camera.lat,-90,90),
      zoom:read('pairZoom',camera.zoom,.7,1.65),grid:params.has('pairGrid')?params.get('pairGrid')==='1':camera.grid};
    for(const g of globes)Object.assign(g.state,view);
    find('#pairGrid').setAttribute('aria-pressed',view.grid);
    find('#pairShare').hidden=document.getElementById('share').hidden;
    find('#pairShare').textContent='复制链接';
    dialog.showModal();
    setBoth(read('pairA',a,0,4600),read('pairB',b,0,4600));
  };
}
