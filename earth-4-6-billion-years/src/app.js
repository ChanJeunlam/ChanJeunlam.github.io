import {eventTarget,studies} from './journey-model.js?v=c2c0633872';
import {installPair} from './pair.js?v=c2c0633872';
import {gallery} from './photos.js?v=c2c0633872';
import {atlas} from './atlas.js?v=c2c0633872';
let mapLayers,plotting=false;
import {intervalExplorer,detail} from './explorer.js?v=c2c0633872';
import {installLabs} from './labs.js?v=c2c0633872';
let explorer,openLab;
import {drawLatitude} from './latitude.js?v=c2c0633872';
import {createGlobe} from './globe.js?v=c2c0633872';
import {clamp,frameFor,reconstruct} from './geo.js?v=c2c0633872';
import {ageText,periodAt,eraAt,nextTime,closestEvent} from './time.js?v=c2c0633872';

import {clades,occurrences,visiblePoints,windowAt} from './fossils.js?v=c2c0633872';
let clade=null, samples, sites=[], fossilLoad, tour=null, tourIndex=0;
const $=id=>document.getElementById(id);
const iconPaths={
  shell:'M12 21a9 9 0 1 1 9-9q0 8-9 9l-1-5a5.5 5.5 0 1 0-4.5-5.5 3.5 3.5 0 1 0 7 0 2 2 0 1 0-4 0M12 3v2M5.5 5.5l2 2M3 12l3.5-.5M6 18l2-3M17 5l-1 2M21 12l-3.5-.4M19 17l-3-2',
  search:'M17.5 10.5a7 7 0 1 1-14 0 7 7 0 1 1 14 0M16 16l5 5',
  book:'M12 6Q7 2 2 5v14q5-3 10 1 5-4 10-1V5q-5-3-10 1v14',
  info:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M12 11v6m0-10v.5',
  share:'M20.5 5a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0M20.5 19a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0M8.5 12a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0M8 11l7.7-4.5M8 13l7.7 4.5',
  prev:'M15 5l-7 7 7 7',next:'M9 5l7 7-7 7',close:'M5 5l14 14M19 5L5 19',
  play:'M6 3l14 9-14 9z',pause:'M6 4h3v16H6zM15 4h3v16h-3z',
  plus:'M5 12h14M12 5v14',minus:'M5 12h14',
  grid:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M2 12h20M12 2c-6 6-6 14 0 20 6-6 6-14 0-20',
  center:'M20 12a8 8 0 1 1-16 0 8 8 0 1 1 16 0M12 1v6m0 10v6M1 12h6m10 0h6',
  drag:'M12 2v20M2 12h20M9 5l3-3 3 3M9 19l3 3 3-3M5 9l-3 3 3 3M19 9l3 3-3 3'
};
const icon=name=>'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+iconPaths[name]+'"/></svg>';
document.querySelectorAll('i[data-icon]').forEach(it=>it.innerHTML=icon(it.dataset.icon));

function stars(){
  const canvas=$('stars'), w=canvas.width=innerWidth*1.4,h=canvas.height=innerHeight*1.4;
  const ctx=canvas.getContext('2d');
  let seed=483;
  const random=()=>((seed=seed*16807%2147483647)/2147483647);
  for(let i=0;i<w*h/1180;i++){
    const x=random()*w,y=random()*h,r=random()**6*1.5+.3;
    ctx.fillStyle='rgba(188,217,244,'+(.08+random()**2*.56)+')';
    ctx.beginPath();ctx.arc(x,y,r,0,2*Math.PI);ctx.fill();
  }
}
stars();
const colors={'灭绝':'#fc957f','地质':'#85d9c4','生命':'#b5d985','冰期':'#92cafa','火山':'#f9bb79','气候':'#68cced','大陆':'#d2b188','岩石':'#ce9db0','地磁':'#beabff'};
let returnWindow=null;
const globe=createGlobe($('sphere'),$('pin'),remember);
const camera=globe.state;
let ma=200, max=540, previous=200, selected=null, db, events, story, timer, speed=1, toastTimer;
const dialog=$('panel'), body=$('panelBody');
const trimNumber=n=>String(+n.toFixed(3));
function toast(message){
  $('toast').textContent=message;
  $('toast').hidden=false;
  clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('toast').hidden=true,2400);
}
function remember(){
  if(!db||!explorer)return;
  const url=new URL(location.href);
  url.hash=new URLSearchParams({ma,span:max,lon:trimNumber(camera.lon),lat:trimNumber(camera.lat),
    zoom:trimNumber(camera.zoom),grid:+camera.grid,...explorer.params(),...mapLayers?.params(),...(clade?{fossil:clade}:{}),...(selected?{city:selected.id,back:previous,...(ma===0&&returnWindow?{backFrom:returnWindow[1],backTo:returnWindow[0]}:{})}:{})}).toString();
  if(url.href!==location.href)history.replaceState(null,'',url);
}
async function restore(){
  stop();tour=null;explorer.reset();
  const params=new URLSearchParams(location.hash.slice(1));
  const read=(name,def,lo,hi)=>params.has(name)&&Number.isFinite(Number(params.get(name)))?
    clamp(Number(params.get(name)),lo,hi):def;
  ma=read('ma',200,0,4600);
  max=ma>540||params.get('span')==='4600'?4600:540;
  const from=read('from',0,0,max),to=read('to',0,0,max);
  if(from-to>=.0009999&&ma>=to&&ma<=from)explorer.reset([to,from]);
  mapLayers.restore(params.get('overlay'));
  const id=params.get('city')||'';
  selected=db.cities.find(c=>c.id===id);
  if(!selected&&id.includes(':')){
    const s=await mapLayers.lookup(id);
    if(s)selected={...s,id};
  }
  clade=!selected&&Object.hasOwn(clades,params.get('fossil'))?params.get('fossil'):null;
  previous=read('back',200,0,4600)||200;
  const high=read('backFrom',0,0,max),low=read('backTo',0,0,max);
  returnWindow=selected&&ma===0&&high-low>=.0009999&&low<=previous&&previous<=high?[low,high]:null;
  camera.lon=read('lon',-14,-180,180);
  camera.lat=read('lat',4,-90,90);
  camera.zoom=read('zoom',1,.7,1.65);
  camera.grid=params.get('grid')==='1';
  $('grid').setAttribute('aria-pressed',camera.grid);
  axis();
  render(!params.has('lon'));
  if(params.has('pairA')&&params.has('pairB')){
    openPair(ma,0,camera,selected,db,params);return;
  }
  if(params.has('journey')){
    const width=read('width',0,0,10);
    openLab('guide',{route:params.get('journey'),id:params.get('record'),age:ma,
      study:studies.some((_,i)=>String(i)===params.get('study'))?params.get('study'):'',
      width:[2,10].includes(width)?width:0,baseline:1320-Math.round(read('base',52,0,66)*20)});
  }else if(params.get('lab')==='film')openLab('film');
  if(params.has('collection')){
    const r=await mapLayers.lookup('pbdb:'+params.get('collection'));
    if(r)catalogDetail([r]);
  }
  const tab=params.get('browse');
  if(['events','stages','samples','rocks'].includes(tab))explorer.show(tab);
}
function axis(){
  explorer.paint(max);
  for(const button of document.querySelectorAll('[data-range]')){
    const active=Number(button.dataset.range)===max;
    button.classList.toggle('chosen',active);
    button.setAttribute('aria-pressed',active);
  }
}
function locationText(p){
  const [lon,lat]=p;
  return Math.abs(lat).toFixed(1)+'°'+(lat>=0?'N':'S')+' · '+Math.abs(lon).toFixed(1)+'°'+(lon>=0?'E':'W');
}
function mapKey(age){
  if(age>540&&age<=1800)return 'lab/cao/'+Math.round(age/20)*20+'.webp';
  return frameFor(age);
}
function frameText(age=ma){
  if(age>540&&age<=1800)return '大陆块模型 · '+Math.round(age/20)*20+' Ma';
  const frame=frameFor(age);
  return frame===null?'早期地球 · 概念示意':'古地形重建 · '+frame+' Ma';
}
function render(focus=true,prepared){
  const [,period,en]=periodAt(ma), era=eraAt(ma)[1];
  $('era').textContent=(era===period?'':era+'  /  ')+en.toUpperCase();
  $('period').textContent=period;
  $('period').classList.toggle('long',period.length>=5);
  const [value,unit]=ageText(ma);
  $('age').innerHTML='<strong>'+value+'</strong>'+unit+'<small>选年代 ⌄</small>';
  story=tour?tour[tourIndex]:closestEvent(events,ma);
  if(tour)mapLayers.focusEvent(story);
  const exact=Math.abs(ma-story.ma)<.00001;
  $('category').classList.toggle('related',!exact);
  $('headline').textContent=story.title;
  $('category').textContent=(exact?'':'邻近事件 · ')+story.category+'  /  '+story.timeLabel;
  $('category').style.setProperty('--tone',colors[story.category]);
  $('summary').textContent=story.summary;
  explorer.update(ma,max);
  $('time').setAttribute('aria-valuetext',value+unit);

  $('older').disabled=tour?tourIndex===0:ma>=explorer.windowRange(max)[1];
  $('newer').disabled=tour?tourIndex===tour.length-1:ma<=explorer.windowRange(max)[0];
  $('tourBadge').hidden=!tour;
  if(tour)$('tourBadge').textContent='导览  '+(tourIndex+1)+' / '+tour.length+'　退出 ×';
  const frame=frameFor(ma);
  $('frameNote').textContent=frameText();
  $('frameNote').classList.toggle('art',frame===null);
  $('legend').textContent='距今时间  ·  '+(frame===null?(ma<=1800?'大陆块轮廓 · 非海岸线':'概念示意 · 无定位'):'地形间隔 500 万年');
  $('place').hidden=!selected;
  refreshAtlas();
  $('layer').hidden=!clade;
  $('fossils').setAttribute('aria-pressed',!!clade);
  sites=[];
  $('dots').replaceChildren();
  if(clade){
    if(!samples){
      $('layerInfo').textContent='正在加载采集记录…';
      ensureFossils();
    }else{
      sites=occurrences(samples.groups[clade],ma,frame,db);
      $('layerInfo').textContent=clades[clade].name+' · '+(frame===null?'超出重建范围':sites.length?sites.length+' 个采集点 · 点选亮点':'该时段无匹配样本')+'  ›';
    }
  }
  const point=reconstruct(selected,frame,db);
  if(selected){
    $('track').disabled=!selected.plate;
    $('placeName').textContent=selected.name+' · '+(frame===0?'现代位置':point?'岩块推算位置':'无法回溯');
    $('coords').textContent=point?locationText(point)+(frame?'  ·  '+frame+' Ma':''):
      (frame===null?'超出 5.4 亿年重建范围':'该年代没有有效的板块位置');
    $('pin').querySelector('span').textContent=selected.name;
    $('compare').textContent=ma===0?'返回 '+String(previous)+' Ma':'对比今天';
  }
  $('wait').textContent='正在载入地形…';
  globe.show(mapKey(ma),ma,point,focus,prepared).then(()=>{
    remember();
    if(!timer)globe.sharpen();
  }).catch(()=>{
    stop();
    $('wait').textContent='本帧未载入 · 点此重试';
  });
  remember();
}
function jump(t,paint=false){
  stop();tour=null;ma=t;if(ma>max){max=4600;paint=true}
  if(paint)axis();
  render();
}
function stop(){
  const playing=timer!==null&&timer!==undefined;
  clearTimeout(timer);timer=null;
  $('buffer').hidden=true;
  if(playing)globe.sharpen();
  $('play').innerHTML='<i>'+icon('play')+'</i>';
  $('play').setAttribute('aria-label','播放时间轴');
}
function advance(older){
  const [lo,hi]=explorer.windowRange(max);
  const chron=mapLayers.nextChron(ma,older);
  if(chron!==null)return clamp(chron,lo,hi);
  if(hi-lo===max)return nextTime(ma,max,older);
  return clamp(+(ma+(older?1:-1)*(hi-lo)/120).toFixed(8),lo,hi);
}
function play(){
  if(tour&&tourIndex===tour.length-1){
    tourIndex=0;ma=tour[0].ma;render();
  }else if(!tour&&ma<=explorer.windowRange(max)[0]){
    const [lo,hi]=explorer.windowRange(max);
    ma=lo===0&&mapLayers.nextChron(0,false)===0?Math.min(5,hi):hi;
    render();
  }
  $('play').innerHTML='<i>'+icon('pause')+'</i>';
  $('play').setAttribute('aria-label','暂停时间轴');
  function schedule(){
    const target=tour?tour[tourIndex+1].ma:advance(false);
    const key=mapKey(target);
    const frame=globe.prepare(key,target).catch(()=>null);
    const tick=timer=setTimeout(async()=>{
      const hint=setTimeout(()=>{if(timer===tick)$('buffer').hidden=false},600);
      const image=await frame;
      clearTimeout(hint);
      if(timer!==tick)return;
      $('buffer').hidden=true;
      if(!image){
        stop();
        toast('下一帧下载失败，已保留当前画面。点播放重试');
        return;
      }
      // Do not compete with the first frame for bandwidth on a cold start.
      if(!tour&&typeof key==='number'&&key>=40)globe.warm(key-40);
      if(!tour&&target>540&&target<=1820)globe.warm(mapKey(Math.max(540,target-160)));
      if(tour)tourIndex++;
      ma=target;
      render(true,image);
      if(tour?tourIndex===tour.length-1:ma<=explorer.windowRange(max)[0])stop();
      else schedule();
    },(tour?7500:480)/speed);
  }
  schedule();
}
function step(older){
  if(!tour)return jump(advance(older));
  stop();
  tourIndex=clamp(tourIndex+(older?-1:1),0,tour.length-1);
  ma=tour[tourIndex].ma;render();
}
function tourStart(rows){
  dialog.close();stop();
  explorer.hide();explorer.reset();tour=rows;tourIndex=0;ma=rows[0].ma;
  max=ma>540?4600:540;
  selected=null;clade=null;
  camera.lon=-14;camera.lat=4;camera.zoom=1;
  axis();render();play();
}
function panel(title,html){
  stop();
  dialog.querySelector('h2').textContent=title;
  body.dataset.seq='';
  body.innerHTML=html;
  body.scrollTop=0;
  if(!dialog.open)dialog.showModal();
}
const link=(url,label)=>'<a href="'+url+'" target="_blank" rel="noopener noreferrer">'+label+' ↗</a>';
function refreshAtlas(){
  mapLayers?.refresh(ma,!!selected||!!clade||plotting);
  if(tour)$('mapBar').hidden=true;
}
function visitEvent(e){
  stop();explorer.hide();selected=null;clade=null;
  mapLayers.focusEvent(e);jump(e.ma);
}
function trackSite(site,t){
  dialog.close();stop();explorer.hide();clade=null;mapLayers.reset();
  selected={...site,id:site.id?'pbdb:'+site.id:'site:'+site.name};previous=t||200;returnWindow=null;
  jump(t);
}
function locationButtons(e){
  for(const site of mapLayers.sites(e)){
    const at=reconstruct(site,frameFor(e.ma),db);
    const b=document.createElement('button');b.className='action';
    b.textContent=(at?'追踪至今天 · ':'只看现代位置 · ')+site.name+' ›';
    b.onclick=()=>trackSite(site,at?e.ma:0);body.append(b);
  }
}
function mapInfo(type,value){
  if(type==='list'){explorer.show('events');return}
  if(type==='field'){
    panel('地磁方向 · '+(value.normal?'正极性':'反极性'),'<p>'+value.old+' – '+value.young+' Ma · GTS 2020</p><p>该区间持续约 '+Math.round((value.old-value.young)*1000)+' 千年。黑白年表按持续时间显示各区间。主时间轴播放时每次推进一个极性区间。</p>');
    return;
  }
  if(type==='drift'){
    panel('南大西洋 · 两岸如何分开','<p>实心点是巴西纳塔尔和加蓬海岸的岩块位置，空心圆是今天的位置。虚线每 500 万年取样，向今天延伸。拖动时间轴或点播放观察两地分离。</p><p>距离是同一帧两点间的球面距离，不是洋盆宽度。模型为 PALEOMAP 2016 v3。</p>');
    return;
  }
  panel('地图上的证据','<p>红点是附近年代的代表地点，金点是定年范围包含当前时刻的化石采集地。位置随板块重建，仅供区域尺度观察。</p>');
  for(const {site,event,coords} of value){
    const h=document.createElement('h3'),desc=document.createElement('p');
    h.textContent=event.title+' · '+event.timeLabel;
    desc.textContent=site.name+' · '+frameFor(ma)+' Ma 推算 '+locationText(coords)+' · 今天 '+locationText([site.lon,site.lat])+'。'+event.summary;
    body.append(h,desc);
    const b=document.createElement('button');b.className='action';b.textContent='追踪这个地点 ›';
    b.onclick=()=>trackSite(site,event.ma);body.append(b);
    if(site.collection){
      const c=document.createElement('button');c.className='action';c.textContent='PBDB '+site.collection+' · 采集表';
      c.onclick=()=>catalogDetail([{...site,id:site.collection}]);body.append(c);
    }
    const source=document.createElement('a');source.href=event.source;source.target='_blank';
    source.rel='noopener noreferrer';source.textContent='原始资料 ↗';body.append(source);
  }
}
function evidence(){
  panel(story.title,'<div class="gold">'+story.timeLabel+' · '+story.category+'</div><p>'+story.summary+
    '</p><h3>地质证据</h3><p>'+story.note+'</p><p>'+link(story.source,'阅读原始资料')+
    '</p><h3>当前画面</h3><p>'+frameText()+'。'+(ma>540&&ma<=1800?'曹等（2024）的模型用不同颜色区分大陆块，边线标记地块范围。':ma>1800?'早期地球使用概念图，海岸和冰盖位置缺少全球重建数据。':
      '地形最多与所选时间相差 250 万年。事件年代与地图分开标示。')+'</p>'+
    (ma!==story.ma?'<button class="action" id="gotoStory">跳到这个事件</button>':''));
  const target=eventTarget(story,{[story.id]:mapLayers.sites(story)});
  if(target){
    const action=document.createElement('button');
    action.className='action';action.textContent='探索相关专题 ›';
    action.onclick=()=>{dialog.close();jump(story.ma);openLab(target.key,target)};
    body.append(action);
  }
  locationButtons(story);
  if($('gotoStory'))$('gotoStory').onclick=()=>{dialog.close();visitEvent(story)};
}
function showEvents(){
  panel('地球大事记','<button class="action" id="guideStart">沉浸导览 · 五次大灭绝 / 火山 / 大陆 / 冰期 / 气候</button><input type="search" id="eventQuery" aria-label="搜索事件" placeholder="搜索年代、地名、化石或地质事件"><div class="filters"></div><button class="action" id="tourStart"></button><div class="eventList"></div>');
  $('guideStart').onclick=()=>{dialog.close();openLab('guide')};
  let active="全部";
  $("eventQuery").oninput=()=>filter(active);
  function filter(name){
    active=name;
    const term=$("eventQuery").value.toLowerCase().trim();
    const list=body.querySelector('.eventList');list.replaceChildren();
    for(const btn of body.querySelectorAll('.filters button'))btn.classList.toggle('chosen',btn.textContent===name);
    const rows=events.filter(e=>(name==='全部'||e.category===name)&&
      [e.timeLabel,e.ma+' ma',e.summary,e.note,e.title,e.category].join(' ').toLowerCase().includes(term));
    $('tourStart').disabled=rows.length<2;
    $('tourStart').textContent='▷  播放'+name+'导览 · '+rows.length+' 站';
    if(rows.length<2)$('tourStart').textContent=rows.length?'选择下方事件以查看':'没有匹配的事件';
    $('tourStart').onclick=()=>tourStart(rows);
    rows.forEach(e=>{
      const button=document.createElement('button');
      button.dataset.id=e.id;
      button.innerHTML='<span class="tag" style="--tone:'+colors[e.category]+'">'+e.category+'</span><b>'+e.title+'</b><small>'+e.timeLabel+'</small>';
      button.onclick=()=>{dialog.close();visitEvent(e)};
      list.append(button);
    });
  }
  for(const name of ['全部','地质','生命','灭绝','冰期','火山','大陆','气候','地磁','岩石']){
    const btn=document.createElement('button');
    btn.textContent=name;btn.onclick=()=>filter(name);body.querySelector('.filters').append(btn);
  }
  filter('全部');
}
function explain(){
  panel('数据与方法','<div class="gold">'+frameText()+'</div>'+
    '<h3>时间轴怎么读？</h3><p>拖动金线查看年代，在下方色带拖选区间。点击色块进入该年代。青色柱表示每格内定年重叠的化石出现记录总数，按对数高度显示，缩放后重新定标。跨格记录不可相加。小圆点是专题事件，金色点聚合了多条事件。</p><p>点击本期统计可查看 '+link('https://paleobiodb.org/navigator/','PBDB 全球化石地图')+'。学名按首词开头筛选，内置 26 组中文名提示。专题数据见 '+link('https://doi.org/10.1594/PANGAEA.917717','底栖有孔虫氧同位素')+' 和 '+link('https://doi.org/10.1594/PANGAEA.920596','末次冰盛期海温')+'。</p><h3>这颗地球如何重建？</h3><p>近 5.4 亿年取自 Scotese 与 Wright（2018）的 '+link('https://doi.org/10.5281/zenodo.5460860','PALEOMAP PaleoDEMs')+
    '。我们把 109 份高程网格重新设色、晕渲并缩小，按最近的 500 万年时片显示。蓝色代表海水深浅，绿、褐、白色表达地势高低，未重建植被或冰盖。</p>'+
    '<h3>更早的历史</h3><p>地球约 46 亿年的历史由岩石、化石和同位素等证据串联。5.4 亿至 18 亿年前取自 Cao 等（2024）的大陆块重建，按板块编号循环设色，深蓝包括缺少约束的区域。更早的球体使用程序纹理。地点只在近 5.4 亿年内可用。事件卡片保留独立的年代、说明和文献。</p>'+
    '<h3>家乡当年在哪里？</h3><p>地点来自 Natural Earth。使用 Scotese（2016）PALEOMAP v3 静态多边形和板块有限旋转，计算现代地点所在岩块的近似位置。古经度尤其不确定，无法判断街道位置。当板块缺失或超过有效期时，停止定位。</p>'+
    '<p>'+link('https://creativecommons.org/licenses/by/4.0/','CC BY 4.0')+' · '+link('https://doi.org/10.5281/zenodo.13628813','大陆块模型')+' · '+link('https://stratigraphy.org/ICSchart/ChronostratChart2024-12.pdf','国际年代地层表')+'</p>');
}
function citySearch(){
  panel('寻找家乡','<input id="query" type="search" placeholder="输入地名，如广州、北京、London" autocomplete="off" aria-label="城市名"><p id="resultInfo"></p><div class="results"></div>');
  const q=$('query'),list=body.querySelector('.results');
  function results(){
    const clean=s=>s.toLowerCase().replace(/[\s'’.-]/g,'').replace(/市$/,'');
    const needle=clean(q.value);
    const items=needle?db.cities.filter(c=>clean(c.name).includes(needle)||clean(c.en).includes(needle)):
      ['广州','北京','上海','深圳','成都','香港','伦敦','悉尼'].map(n=>db.cities.find(c=>c.name===n)).filter(Boolean);
    $('resultInfo').textContent=needle?items.length?'找到 '+items.length+' 个地名，按名称匹配和人口排序。':'未找到。可尝试拼音或邻近城市。':
      '从 '+db.cities.length.toLocaleString('en-US')+' 个地名中选择。定位的是今天该地点所在岩块。';
    list.replaceChildren();
    const score=c=>[clean(c.name),clean(c.en)].includes(needle)?0:1;
    items.sort((a,b)=>score(a)-score(b)).slice(0,40).forEach(c=>{
      const btn=document.createElement('button'),name=document.createElement('span'),detail=document.createElement('small');
      name.textContent=c.name+'  '+c.en;
      detail.textContent=[c.region,locationText([c.lon,c.lat])].filter(Boolean).join(' · ');
      btn.append(name,detail);
      btn.onclick=()=>{
        dialog.close();explorer.hide();selected=c;clade=null;tour=null;
        if(ma>540){ma=200;max=540;axis();toast('已切到 2 亿年前，进入可定位时段')}
        previous=ma||200;returnWindow=null;
        render();
      };
      list.append(btn);
    });
  }
  q.oninput=results;
  q.onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing)list.firstElementChild?.click()};
  results();q.focus();
}

function ensureFossils(){
  if(fossilLoad)return;
  fossilLoad=getJSON('fossils').then(data=>{
    samples=data;
    if(clade)render(false);
  }).catch(()=>{
    fossilLoad=null;
    $('layerInfo').textContent='采集数据加载失败，点此重试';
    $('layerInfo').onclick=()=>{$('layerInfo').onclick=fossilPanel;render(false)};
  });
}
function fossilPanel(){
  const [young,old]=windowAt(ma);
  panel('化石地图','<div class="results" id="groupList"></div>'+
    '<p>选择类群，跳到代表年代。再拖动时间轴，点选地球上的亮点查看定年和原始记录。切换图层会结束家乡追踪。</p>'+
    (clade&&ma<=540?'<p class="gold">当前查询 '+trimNumber(old)+' – '+trimNumber(young)+' Ma，采用 '+frameFor(ma)+' Ma 地形。</p>':'')+
    '<p>窗口为前后各 250 万年，第四纪内收窄到各 1,000 年。归入窗口只表示定年区间有重叠。每个采集点选取一条记录，点数受采样和查询上限影响。</p>'+
    '<p>'+link('https://paleobiodb.org/','Paleobiology Database')+' · CC0 · '+link('https://paleobiodb.org/data1.2/occs/list_doc.html','化石出现记录字段')+'</p>');
  const album=document.createElement('button');album.className='action';album.textContent='浏览化石图册 · 48 张 ›';
  album.onclick=()=>{panel('化石参考图册','');body.append(gallery([],{all:true}))};
  $('groupList').after(album);
  Object.entries(clades).forEach(([name,def])=>{
    const btn=document.createElement('button');
    btn.dataset.group=name;
    btn.innerHTML='<b>'+def.name+'</b><small>'+def.description+'<br>'+ageText(def.age).join('')+' ›</small>';
    btn.onclick=()=>{
      dialog.close();explorer.hide();explorer.reset();clade=name;selected=null;max=540;axis();
      camera.lon=name==='Mammuthus'?45:-14;
      camera.lat=name==='Mammuthus'?55:4;
      camera.zoom=1;jump(def.age);
    };
    $('groupList').append(btn);
  });
  const all=document.createElement('button');all.className='action';all.id='allSamples';all.textContent='浏览当前时段的全球采集表';
  all.onclick=()=>{dialog.close();explorer.show()};body.append(all);
  if(clade){
    const off=document.createElement('button');off.textContent='关闭图层';off.className='action';
    off.onclick=()=>{dialog.close();$('layerOff').click()};body.append(off);
  }
}
function samplePanel(bin){
  if(bin.items[0].row.catalog){catalogDetail(bin.items.map(o=>o.row));return}
  panel(clades[clade].name+' · 采集记录','<p>底图和板块位置取 '+frameFor(ma)+' Ma。附近有 '+bin.items.length+' 个采集点，位置已粗化。以下时间为化石的定年区间。</p>');
  const photo=gallery(bin.items.map(v=>v.row.name),{compact:true});
  for(const {row} of bin.items){
    const title=document.createElement('h3'),meta=document.createElement('p'),source=document.createElement('a');
    title.textContent=row.name;
    meta.textContent=row.start+' – '+row.end+' Ma · '+row.by+' · '+row.id+' · '+row.ref+' ';
    source.href='https://paleobiodb.org/data1.2/occs/single.json?id='+encodeURIComponent(row.occ)+'&show=refattr';
    source.target='_blank';source.rel='noopener noreferrer';
    source.textContent='PBDB '+row.occ+' ↗';meta.append(source);
    body.append(title,meta);
    if(!photo.parentNode)body.append(photo);
  }
}
camera.paintLayer=()=>{
  mapLayers?.paint();
  const layer=$('dots');
  if(!sites.length){layer.replaceChildren();return}
  const diameter=$('sphere').clientWidth*camera.zoom;
  const bins=visiblePoints(sites,camera,diameter);
  const fragment=document.createDocumentFragment();
  for(const bin of bins){
    const btn=document.createElement('button');
    btn.className='fossilDot'+(bin.items.length>1?' cluster':'');
    btn.style.left=bin.x/diameter*100+'%';btn.style.top=bin.y/diameter*100+'%';
    btn.title=bin.items[0].row.name+' · '+bin.items.length+' 个采集点';
    btn.setAttribute('aria-label',btn.title);
    btn.onclick=()=>samplePanel(bin);fragment.append(btn);
  }
  layer.replaceChildren(fragment);
};
function catalogDetail(rows){
  panel('全球化石采集表','');detail(body,rows,(r,t)=>trackSite({...r,name:'PBDB '+r.id},t));
}
function chooseAge(){
  const [young,old]=explorer.windowRange(max);
  panel('探索地球历史',`
    <div class="timeContext">当前窗口 · ${old} – ${young} Ma<br>${frameText()}</div>
    <form id="seekAge">
      <label for="targetAge">距今百万年（Ma）</label>
      <div><input id="targetAge" inputmode="decimal" type="number" min="0" max="4600" step="any" required value="${ma}">
      <select id="ageUnit" aria-label="时间单位">
        <option value="1">百万年 Ma</option><option value="100">亿年</option>
        <option value="0.01">万年</option><option value="0.001">千年 ka</option>
      </select><button type="submit">前往</button></div>
      <output id="agePreview" for="targetAge ageUnit" aria-live="polite"></output>
    </form>
    <h3>选择一段历史</h3><div id="journeys"></div>
    <div class="discovery"><button id="findCity">追踪家乡岩块</button><button id="findLife">寻找化石</button></div>`);
  const input=$('targetAge'), units=$('ageUnit');
  let factor=1;
  const target=()=>Number((input.valueAsNumber*factor).toPrecision(15));
  function preview(){
    const age=target();
    $('agePreview').textContent=Number.isFinite(age)&&age>=0&&age<=4600
      ? periodAt(age)[1]+' · '+age+' Ma · '+frameText(age)
      : '请输入 0 至 '+input.max+' 之间的数值';
  }
  input.oninput=preview;
  units.onchange=()=>{
    const age=target();
    factor=Number(units.value);
    input.max=String(4600/factor);
    if(Number.isFinite(age))input.value=String(Number((age/factor).toPrecision(15)));
    preview();
  };
  preview();
  $('seekAge').onsubmit=e=>{
    e.preventDefault();
    const t=target();
    if(!Number.isFinite(t)||t<0||t>4600)return;
    dialog.close();jump(t,true);
  };
  for(const [title,t,from,to] of [
    ['地球形成',4600,4600,0],['成冰纪的大陆块',650,720,635],
    ['三叶虫的海洋',450,486.85,443.1],['侏罗纪的大陆',150,201.4,143.1],
    ['白垩纪末大灭绝',66,70,62],['末次冰盛期',.021,.03,0]
  ]){
    const b=document.createElement('button');
    b.innerHTML='<span>'+title+'</span><small>'+t+' Ma</small>';
    b.onclick=()=>{
      dialog.close();max=from>540?4600:540;
      explorer.reset(from===max&&to===0?null:[to,from]);jump(t,true);
    };
    $('journeys').append(b);
  }
  $('findCity').onclick=citySearch;
  $('findLife').onclick=fossilPanel;
}
const openPair=installPair({stop,remember,mapKey,frameText,visit:(t,view,fromStudy)=>{
  if(fromStudy){explorer.hide();explorer.reset();mapLayers.reset();selected=null;clade=null}
  Object.assign(camera,view);
  $('grid').setAttribute('aria-pressed',view.grid);
  stop();tour=null;ma=t;
  if(t>540)max=4600;
  axis();render(false);
}});
function bind(){
  $('dual').onclick=()=>openPair(ma,ma===0?previous:0,camera,selected,db);
  $('age').onclick=chooseAge;
  $('tourBadge').onclick=()=>jump(ma);
  $('time').oninput=e=>{
    const [lo,hi]=explorer.windowRange(max);
    jump(clamp(+(hi-Number(e.target.value)).toFixed(7),lo,hi));
  };
  $('time').onkeydown=e=>{
    if(['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Home','End'].includes(e.key)){
      e.preventDefault();e.stopPropagation();
      if(e.key==='Home'||e.key==='End')jump(explorer.windowRange(max)[e.key==='Home'?1:0]);
      else step(e.key==='ArrowLeft'||e.key==='ArrowDown');
    }
  };
  $('older').onclick=()=>step(true);
  $('newer').onclick=()=>step(false);
  $('wait').onclick=()=>{if($('sphere').classList.contains('failed'))render()};
  $('play').onclick=()=>timer?stop():play();
  $('tempo').onclick=()=>{
    speed=speed===1?2:speed===2 ? .5 : 1;
    $('tempo').textContent=speed+'×';
    if(timer){stop();play()}
  };
  for(const b of document.querySelectorAll('[data-range]'))b.onclick=()=>{
    stop();tour=null;explorer.reset();max=Number(b.dataset.range);ma=Math.min(ma,max);axis();render(false);
  };
  $('about').onclick=$('frameNote').onclick=explain;
  $('search').onclick=citySearch;
  $('fossils').onclick=$('layerInfo').onclick=fossilPanel;
  $('layerOff').onclick=()=>{clade=null;render(false)};
  $('events').onclick=showEvents;
  $('evidence').onclick=evidence;
  $('close').onclick=()=>dialog.close();
  dialog.onclick=e=>{if(e.target===dialog)dialog.close()};
  $('clear').onclick=()=>{selected=null;render(false)};
  $('track').onclick=()=>{
    stop();
    panel(selected.name+' · 古纬度','');
    drawLatitude(body,selected,db,ma,locationText,t=>{dialog.close();max=540;axis();jump(t)});
  };
  $('compare').onclick=()=>{if(ma){
      previous=ma;
      returnWindow=explorer.params().from!==undefined?explorer.windowRange(max):null;
      explorer.reset();jump(0,true);
    }else{
      explorer.reset(returnWindow);returnWindow=null;jump(previous,true);
    }};
  $('grid').onclick=()=>{
    camera.grid=!camera.grid;
    $('grid').setAttribute('aria-pressed',camera.grid);
    globe.redraw();remember();
  };
  $('plus').onclick=()=>globe.zoom(.15);
  $('minus').onclick=()=>globe.zoom(-.15);
  $('center').onclick=()=>{
    [camera.lon,camera.lat]=camera.point||[-14,4];
    camera.zoom=1;
    globe.redraw();remember();
  };
  if(location.protocol==='earth:')$('share').hidden=true;
  $('share').onclick=async()=>{
    stop();remember();
    try{await navigator.clipboard.writeText(location.href);toast('已复制当前时间和视角链接')}
    catch{panel('复制当前场景','<input id="url" readonly aria-label="场景链接">');$('url').value=location.href;$('url').select()}
  };
  document.addEventListener('keydown',e=>{
    if(e.target.matches('input,select,textarea')||document.querySelector('dialog[open]')||e.ctrlKey||e.metaKey||e.altKey)return;
    if(e.key==='Escape'&&tour)jump(ma);
    if(e.key==='/'){e.preventDefault();citySearch()}
    if(e.key==='ArrowLeft'||e.key==='ArrowRight')step(e.key==='ArrowLeft');
    if(e.code==='Space'&&e.target===document.body){e.preventDefault();$('play').click()}
  });
  window.onresize=()=>{stars();axis()};
  window.onhashchange=()=>{stop();restore()};
  const pauseAll=()=>{
    stop();
    if($('lab').open){
      for(const id of ['orbit','drift','jPlay']){
        const action=$(id);
        if(action?.textContent.startsWith('暂停'))action.click();
      }
    }
  };
  document.addEventListener('earth:sleep',pauseAll);
  document.onvisibilitychange=()=>{if(document.hidden)pauseAll()};
}
async function getJSON(name){
  const r=await fetch('./data/'+name+'.json');
  if(!r.ok)throw Error('数据加载失败 '+r.status);
  return r.json();
}
try{
  [events,db]=await Promise.all([getJSON('events'),getJSON('cities')]);
  explorer=intervalExplorer({db,events,openLab:(...args)=>openLab(...args),seek:jump,stop,enter:n=>{max=n},inspect:(e,rows)=>{if(!e)return catalogDetail(rows);visitEvent(e);evidence()},
    mark:pts=>{
      plotting=pts!==null;
      if(pts!==null){
        if(clade||selected){
          clade=null;selected=null;camera.point=null;$('layer').hidden=true;$('place').hidden=true;
          $('fossils').setAttribute('aria-pressed',false);remember();
        }
        sites=pts;
      }else if(!clade)sites=[];
      refreshAtlas();
      globe.redraw();
    }});
  openLab=installLabs({stop,db,events,mapKey,frameText,compare:(a,b,view)=>openPair(a,b,view,null,db,new URLSearchParams(),true),getAge:()=>ma,visit:(t,view)=>{
    explorer.hide();explorer.reset();mapLayers.reset();
    if(view){
      selected=null;clade=null;Object.assign(camera,view);
      stop();tour=null;ma=t;max=t>540?4600:540;axis();render(false);
    }else jump(t,true);
  }});
  mapLayers=atlas({camera,globe,events,db,go:jump,inspect:mapInfo,details:catalogDetail,
    pause:stop,clear:()=>{explorer.hide();explorer.reset();axis()},notify:toast});
  await restore();bind();
}catch(error){
  $('wait').textContent='数据未载入，请通过 HTTP 服务打开并刷新';
  console.error(error);
}
