import {frameFor,reconstruct,project} from './geo.js?v=60ab5997a8';
import {getChunk,record} from './catalog.js?v=60ab5997a8';
import {polarity} from './lab-model.js?v=60ab5997a8';

const $=id=>document.getElementById(id);
const load=async path=>(await fetch('./data/'+path+'.json')).json();
export function collections(table,age,db){
  const frame=frameFor(age);
  if(!table||frame===null)return [];
  // A point represents a collection with an age interval containing the cursor.
  // Test float32 bounds at the same precision as the catalogue.
  const t=Math.fround(age),points=[];
  for(let p=0;p<table.byteLength;p+=32){
    if(table.getFloat32(p+4,true)>t||table.getFloat32(p+8,true)<t)continue;
    const row=record(table,p);
    const coords=reconstruct(row,frame,db);
    if(coords)points.push({coords,row});
  }
  return points;
}
export function group(points,camera,size){
  const cells=new Map(),step=size<350?21:25;
  for(const item of points){
    const [a,b,z]=project(item.coords,camera.lon,camera.lat);
    if(z<.12)continue;
    const x=(a+1)*size/2,y=(1-b)*size/2;
    const key=Math.floor(x/step)+','+Math.floor(y/step);
    if(!cells.has(key))cells.set(key,{x,y,rows:[]});
    cells.get(key).rows.push(item.row);
  }
  return [...cells.values()];
}
const svgNS='http://www.w3.org/2000/svg';
function svg(parent,tag,attrs){
  const el=document.createElementNS(svgNS,tag);
  for(const [k,v] of Object.entries(attrs))el.setAttribute(k,v);
  parent.append(el);return el;
}
function button(parent,kind,text,fn,x,y){
  const el=document.createElement('button');
  el.className=kind;el.textContent=text;el.onclick=fn;
  if(x!=null){el.style.left=x+'%';el.style.top=y+'%'}
  parent.append(el);return el;
}
export function atlas({camera,globe,events,db,go,inspect,details,pause,clear,notify}){
  let locations={},table,ts=[],age,mode='map',showFossils=true,points=[],pins=[],index=-1,hidden=false;
  const layer=$('atlas'),bar=$('mapBar'),readout=$('mapReadout');
  const projected=pt=>{
    const [x,y,z]=project(pt,camera.lon,camera.lat);
    return z>.04?[50+50*x,50-50*y]:null;
  };
  const focus=pt=>{[camera.lon,camera.lat]=pt;globe.redraw()};
  function refresh(t,off){
    hidden=off;age=t;
    bar.hidden=off||!$('tourBadge').hidden;
    readout.hidden=off;
    layer.hidden=off;
    if(off)return;
    const frame=frameFor(t),radius=t<2.58?.04:t<10?.5:2.5;
    pins=events.filter(e=>Math.abs(e.ma-t)<=radius)
      .sort((a,b)=>Math.abs(a.ma-t)-Math.abs(b.ma-t))
      .flatMap(event=>(locations[event.id]||[]).map(site=>({site,event,coords:reconstruct(site,frame,db)})))
      .filter(p=>p.coords);
    index=-1;
    const mag=polarity(ts,t);
    points=mode==='map'&&showFossils?collections(table,t,db):[];
    const count=new Set(pins.map(p=>p.event.id)).size;
    $('onMap').textContent=count?'事件 '+count:'找事件';
    $('onMap').title='轮流定位附近 ±'+radius+' Ma 的代表地点';
    $('autoSites').textContent='化石'+(showFossils&&mode==='map'?' '+(table?points.length:'…'):'');
    $('autoSites').setAttribute('aria-pressed',mode==='map'&&showFossils);
    $('drifting').setAttribute('aria-pressed',mode==='drift');
    $('field').setAttribute('aria-pressed',mode==='field');
    $('field').textContent=mag?(mag.normal?'地磁 ↑ 正':'地磁 ↓ 反'):'地磁';
    readout.replaceChildren();
    readout.hidden=mode==='map';
    if(mode==='field'){
      if(!mag){
        button(readout,'','超出极性表 · 查看 85 万年前',()=>go(.85));
      }else{
        const step=i=>go((ts[i]+ts[i+1])/2);
        button(readout,'','‹ 更早',()=>step(mag.i+1)).disabled=mag.i+2>=ts.length;
        const info=button(readout,'', (mag.normal?'正':'反')+'极性 · '+mag.old+'–'+mag.young+' Ma ⓘ',()=>inspect('field',mag));
        info.style.color=mag.normal?'#7af4ed':'#ffaf9b';
        button(readout,'','更近 ›',()=>step(mag.i-1)).disabled=!mag.i;
      }
    }
    if(mode==='drift'){
      if(frame===null||!locations.atlantic)button(readout,'','查看 1.4 亿年前的南大西洋',()=>go(140));
      else{
        const [a,b]=locations.atlantic.map(s=>reconstruct(s,frame,db));
        if(a&&b){
          const d=6371*Math.acos(Math.max(-1,Math.min(1,project(a,...b)[2])));
          button(readout,'','巴西 ↔ 加蓬 · '+Math.round(d).toLocaleString('en-US')+' km ⓘ',()=>inspect('drift'));
          button(readout,'',frame?'看今天':'看 1.4 亿年前',()=>go(frame?0:140));
        }else readout.textContent='这一帧缺少两地的板块解';
      }
    }
  }
  function activate(next){
    pause();clear();mode=next;
    if(next==='drift'){
      focus([-15,-5]);go(age>200||age<5?140:age);
    }else if(next==='field'){
      focus([camera.lon,0]);go(polarity(ts,age)?age:.85);
    }else go(age);
  }
  $('drifting').onclick=()=>activate(mode==='drift'?'map':'drift');
  $('field').onclick=()=>activate(mode==='field'?'map':'field');
  $('autoSites').onclick=()=>{
    showFossils=mode!=='map'||!showFossils;
    if(mode!=='map')activate('map');
    else {refresh(age,false);globe.redraw()}
    if(showFossils&&!points.length)notify(age>540?'超出板块回溯范围，可在采集表查看现代位置':'此时刻暂无可定位采集点');
    else if(showFossils&&!points.some(p=>project(p.coords,camera.lon,camera.lat)[2]>.12))focus(points[0].coords);
  };
  $('onMap').onclick=()=>{
    pause();
    if(mode!=='map'){mode='map';refresh(age,false);globe.redraw()}
    if(!pins.length){inspect('list');return}
    index=(index+1)%pins.length;
    const pin=pins[index];
    focus(pin.coords);notify(pin.event.title+' · '+pin.site.name+' · 点击红点');
  };
  function paint(){
    if(hidden||age===undefined)return;
    const root=document.createDocumentFragment(),size=$('sphere').clientWidth*camera.zoom;
    if(mode==='map'){
      for(const bin of group(points,camera,size)){
        const el=button(root,'sitePoint','',()=>details(bin.rows),bin.x/size*100,bin.y/size*100);
        el.title='化石采集地 · '+bin.rows.length+' 个采集号';
        el.setAttribute('aria-label',el.title);
        el.classList.toggle('many',bin.rows.length>1);
      }
      const placed=[];
      for(const pin of index<0?pins:[pins[index],...pins.filter((_,i)=>i!==index)]){
        const xy=projected(pin.coords);
        if(!xy)continue;
        const [x,y]=xy;
        const near=placed.find(p=>Math.hypot(x-p.x,y-p.y)*size/100<24);
        if(near){near.list.push(pin);continue}
        const list=[pin],el=button(root,'eventPoint','',()=>inspect('places',list),x,y);
        el.title=pin.event.title+' · '+pin.site.name;
        el.setAttribute('aria-label',el.title);
        if(!placed.length){
          const label=document.createElement('span');label.textContent=pin.site.name;
          label.className=(x>65?'west':x<35?'east':'')+(y<20?' below':'');
          el.append(label);
        }
        placed.push({x,y,list});
      }
    }else{
      const g=svg(root,'svg',{viewBox:'0 0 100 100',class:'vectors'});
      if(mode==='drift'&&age<=540){
        (locations.atlantic||[]).forEach((site,i)=>{
          const color=i?'#ffcd85':'#66fff4';
          let path='',visible=false;
          for(let t=frameFor(age);t>=0;t-=5){
            const pt=reconstruct(site,t,db),xy=pt&&projected(pt);
            if(xy)path+=(visible?'L':'M')+xy.join(' ');
            visible=!!xy;
          }
          svg(g,'path',{d:path,stroke:color,'stroke-width':.7,'stroke-dasharray':'1.3 0.8',fill:'none'});
          const now=projected([site.lon,site.lat]);
          if(now)svg(g,'circle',{cx:now[0],cy:now[1],r:1.5,fill:'none',stroke:color,'stroke-width':.45});
          const pt=reconstruct(site,frameFor(age),db),xy=pt&&projected(pt);
          if(!xy)return;
          svg(g,'circle',{cx:xy[0],cy:xy[1],r:1.5,fill:color,stroke:'#061528','stroke-width':.4});
          const tag=svg(g,'text',{x:xy[0],y:xy[1]+(i?6:-3),fill:color,'font-size':size<340?4.5:3.4,'text-anchor':'middle'});
          tag.textContent=i?'加蓬':'巴西';
        });
      }
    }
    layer.replaceChildren(root);
  }
  const sync=()=>{if(age!==undefined){refresh(age,hidden);globe.redraw()}};
  const sitesReady=load('sites').then(v=>{locations=v;sync()}).catch(()=>notify('事件地点加载失败'));
  load('lab/polarity').then(v=>{ts=v;sync()}).catch(()=>notify('地磁表加载失败'));
  const tableReady=getChunk('places').then(v=>{table=v;sync()}).catch(()=>notify('采集表加载失败'));
  function nextChron(t,older){
    if(mode!=='field'||hidden)return null;
    const m=polarity(ts,t);
    if(!m)return null;
    const i=m.i+(older?1:-1);
    if(i<0)return 0;
    if(i+1>=ts.length)return t;
    return (ts[i]+ts[i+1])/2;
  }
  async function lookup(id){
    if(id.startsWith('site:')){
      await sitesReady;
      return Object.values(locations).flat().find(s=>'site:'+s.name===id);
    }
    if(id.startsWith('pbdb:')){
      await tableReady;
      for(let p=0;table&&p<table.byteLength;p+=32){
        if('pbdb:'+table.getUint32(p,true)===id)return {...record(table,p),name:'PBDB '+id.slice(5)};
      }
    }
  }
  return {refresh,paint,nextChron,lookup,
    params:()=>mode==='map'?{}:{overlay:mode},
    restore:value=>{mode=['field','drift'].includes(value)?value:'map'},
    sites:e=>locations[e.id]||[],reset:()=>{mode='map'},
    focusEvent(e){
      const pt=reconstruct(locations[e.id]?.[0],frameFor(e.ma),db);
      if(pt)focus(pt);
      mode=e.category==='地磁'?'field':'map';
    }};
}
