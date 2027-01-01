import {chapters,chapterOf,neighbors,lens,studies,windowChange} from './journey-model.js?v=c2c0633872';
import {gallery} from './photos.js?v=c2c0633872';
import {modes,seaRead,polarity} from './lab-model.js?v=c2c0633872';
import {createGlobe} from './globe.js?v=c2c0633872';
import {wrap,clamp,reconstruct,frameFor} from './geo.js?v=c2c0633872';
import {periodAt} from './time.js?v=c2c0633872';
const $=id=>document.getElementById(id);
const dialog=$('lab'),controls=$('controls'),graphic=$('graphic'),caption=$('caption');
const link=(url,label)=>'<a target="_blank" rel="noopener noreferrer" href="'+url+'">'+label+' ↗</a>';
const doi=(id,name)=>link('https://doi.org/'+id,name);
const cao=doi('10.5281/zenodo.13628813','Cao 等 · 2024');
const note=text=>'<p class="labNote">'+text+'</p>';
const title=(sub,line)=>'<small>'+sub+'</small><h2>'+line+'</h2>';
const range=(id,label,min,max,step,val)=>'<label>'+label+'<input type="range" id="'+id+'" min="'+min+'" max="'+max+'" step="'+step+'" value="'+val+'"></label>';
const btn=(id,text)=>'<button id="'+id+'">'+text+'</button>';
const bar=(...items)=>'<div class="choice">'+items.join('')+'</div>';
const data={};
let context,disposeJourney,globe,camera,stop,getAge,visit,seq=0,timer,disposeFilm;
const topics={climate,blocks,life,magnet,rocks,film};
async function read(key){
  if(!data[key]){
    const r=await fetch((key==='sites'?'./data/':'./data/lab/')+key+'.json');
    if(!r.ok)throw Error(key);
    data[key]=await r.json();
  }
  return data[key];
}
function clear(){
  disposeJourney?.();disposeJourney=null;
  disposeFilm?.();disposeFilm=null;
  clearInterval(timer);timer=null;seq++;
}
export function installLabs(options){
  context=options;
  ({stop,getAge,visit}=options);
  for(const host of [$('labBar'),$('labTabs')]){
    for(const [key,name,path] of modes){
      const b=document.createElement('button');b.dataset.lab=key;
      b.innerHTML='<i><svg viewBox="0 0 24 24"><path d="'+path+'"/></svg></i>'+name;
      b.onclick=()=>activate(key);
      host.append(b);
    }
  }
  $('labClose').onclick=()=>dialog.close();
  dialog.onclose=clear;
  dialog.onclick=e=>{if(e.target===dialog)dialog.close()};
  return activate;
}
async function activate(key,rockIndex){
  stop();clear();
  const id=seq;
  if(!dialog.open)dialog.showModal();
  dialog.scrollTop=0;
  for(const b of $('labTabs').children)b.setAttribute('aria-pressed',(key==='ocean'?'climate':key)===b.dataset.lab);
  controls.textContent='正在读取专题数据…';graphic.replaceChildren();caption.textContent='';
  $('orb').hidden=true;
  if(!globe){globe=createGlobe($('orb'),$('probe'),()=>{});camera=globe.state}
  Object.assign(camera,{zoom:1,lon:-25,lat:14,grid:false,flat:false,film:false,pick:null,point:null});
  if(key==='locality'){
    const r=rockIndex;
    camera.lon=r.lon;camera.lat=r.lat;camera.grid=true;
    sphere(0,[r.lon,r.lat]);
    caption.textContent='现代区域 · 坐标已按半度取整';
    controls.innerHTML=title('PBDB · '+r.id,'岩层今天在哪里？')+
      '<div id="reading">经度 '+r.lon+'°　纬度 '+r.lat+'°</div>'+
      note('采集点的现代位置可用于了解证据来自哪里。此图使用现代地形，没有把它回推到当年的海陆或经纬度。')+
      btn('returnSample','返回采集记录');
    $('returnSample').onclick=()=>dialog.close();
    return;
  }
  const datasets={climate:['isotopes','sites','life'],ocean:['ocean'],guide:['sites','life','isotopes'],blocks:['blocks'],magnet:['polarity'],life:['life','sites','isotopes'],rocks:['rocks'],film:[]};
  try{
    await Promise.all(datasets[key].map(read));
    if(id!==seq||!dialog.open)return;
    if(key==='guide'){
      const route=rockIndex?.route;
      if(!['climate','life',...chapters].includes(route))return journey('灭绝');
      return journey(route,rockIndex.age,{id:rockIndex.id,width:rockIndex.width,baseline:rockIndex.baseline,study:rockIndex.study});
    }
    if(key==='life')return journey(key,rockIndex?.age);
    if(key==='climate')return journey(key,rockIndex?.age??(getAge()>66?34:getAge()));
    if(key==='ocean')return climate();
    if(key==='rocks'&&!Number.isInteger(rockIndex))return metamorphic();
    if(key==='rocks'&&Number.isInteger(rockIndex)){
      metamorphic();$('rockPick').value=rockIndex;$('rockPick').onchange();
    }else topics[key]();
  }catch(e){
    if(id===seq)controls.textContent='载入专题失败，请重新选择此专题。';
    console.error(e);
  }
}
function sphere(key,point=null){
  $('orb').hidden=false;
  const id=seq;
  globe.show(key,0,point,false).catch(()=>{if(id===seq)caption.textContent='图件读取失败，请重试'});
}
function jump(t){
  dialog.close();visit(t);
}
function scrub(el,fn){
  const move=e=>{
    const rect=el.getBoundingClientRect();
    fn(clamp((e.clientX-rect.left)/rect.width,0,1));
  };
  el.onpointerdown=e=>{el.setPointerCapture(e.pointerId);move(e)};
  el.onpointermove=e=>{if(el.hasPointerCapture(e.pointerId))move(e)};
}
function climate(){
  let point=[-30,20],mode=2;
  const fields=['SSTLGM','SSTLH','deltaSST'],names=['冰盛期','晚全新世','温差'];
  controls.innerHTML=title('古气候　/　海表温度','冰盛期的海有多冷？')+
    bar(...names.map((n,i)=>btn('sst'+i,n)))+'<div id="seaPoint"></div><div id="seaValues"></div>'+
    note('拖动地球，点海面读取 1° 网格。比较距今 2.3–1.9 万年和近 4 千年的海温。差值取原数据的冰盛期减晚全新世，深灰色为缺测。')+
    btn('curve','查看 6,600 万年氧同位素曲线 ›')+note('代用指标与模型同化 · '+doi('10.1594/PANGAEA.920596','Tierney 等 · 2020'));
  camera.flat=true;
  function draw(){
    sphere('lab/'+fields[mode]+'.png',point);
    $('seaPoint').textContent='经度 '+point[0].toFixed(1)+'°　纬度 '+point[1].toFixed(1)+'°';
    $('seaValues').innerHTML=seaRead(data.ocean,...point).map((v,i)=>
      '<div>'+names[i]+'<b>'+(v===null?'—':v.toFixed(1)+'°C')+'</b></div>').join('');
    names.forEach((_,i)=>$('sst'+i).classList.toggle('active',i===mode));
    caption.innerHTML=mode===2?'−10°C <i class="ramp diff"></i> +2°C':'−2°C <i class="ramp"></i> 35°C';
  }
  camera.pick=(x,y)=>{point=[x,y];draw()};
  names.forEach((_,i)=>$('sst'+i).onclick=()=>{mode=i;draw()});
  $('curve').onclick=()=>activate('climate');draw();
}
function journey(route,age,state={},trail=[]){
  const climateMode=route==='climate',fossils=route==='life';
  const rows=climateMode?data.isotopes.map(([ma,value])=>({ma,value})).reverse():
    (fossils?data.life:context.events.filter(e=>chapterOf(e)===route&&e.ma<=1800)).slice().sort((a,b)=>b.ma-a.ma);
  const last=rows.length-1,locations=Object.values(data.sites).flat();
  const nearest=t=>rows.reduce((j,r,i)=>Math.abs(r.ma-t)<Math.abs(rows[j].ma-t)?i:j,0);
  const x=t=>climateMode?700*(bounds.old-t)/(bounds.old-bounds.young):700*(1-t/rows[0].ma),y=v=>124-20*v;
  const routes=['climate','life',...chapters];
  let width=state.width??0,bounds=state.bounds??lens(rows,0,0);
  const plot=climateMode?
    [0,2,4].map(v=>'<path stroke="#385465" d="M0 '+y(v)+'h700"/><text fill="#bad2df" y="'+(y(v)-4)+'">'+v+'</text>').join('')+
    '<polyline stroke="#68e5cf" stroke-width="2" fill="none" points="'+rows.map(r=>x(r.ma)+','+y(r.value)).join(' ')+'"/><path id="jBase" stroke="#c2f4ff" stroke-dasharray="5 5" stroke-width="2" d="M0 0v156"/>':
    rows.map(r=>'<circle cx="'+x(r.ma)+'" cy="30" r="6" fill="#74d5c7"/>').join('');
  $('stage').classList.add('journey');$('orb').hidden=false;
  graphic.innerHTML='<div id="jRead"></div><svg class="trace" viewBox="0 0 700 '+(climateMode?156:60)+'">'+plot+
    '<path id="jRange" stroke="#ffd17e" stroke-width="7" stroke-linecap="round"/><path id="jLine" stroke="#ffcf80" stroke-width="3" d="M0 0v156"/><circle id="jDot" r="8" fill="#ffc979" stroke="#102333" stroke-width="2"/></svg>'+
    '<div class="scale"><span id="jOld">'+rows[0].ma+' Ma</span><span>'+(climateMode?'底栖 δ¹⁸O · ‰ PDB':'点击时间轴选站')+'</span><span id="jYoung">现代</span></div>';
  controls.innerHTML=(trail.length?btn('jBack','‹ 返回上次观察'):'')+bar(...routes.map((k,i)=>btn('route'+i,['曲线','生命','五次灭绝','火山','大陆','冰期','气候事件'][i])))+
    (climateMode?'<select id="jStudy" aria-label="气候读图练习"><option value="">选择读图练习…</option>'+studies.map((s,i)=>'<option value="'+i+'">'+s.label+'</option>').join('')+'</select>'+bar(btn('warm','52 Ma'),btn('ice','34 Ma'),btn('today','现代'),btn('anchor','设为比较基准'),btn('jPair','双球对照')):'<select id="jPick" aria-label="选择导览站"></select>')+
    '<div class="journeyNav">'+range('jSlider',climateMode?'每步 5 万年 · 放大后逐点播放':'逐站浏览 · 自动播放每站 9 秒',0,last,1,0)+
    bar(btn('jPrev','上一步'),btn('jPlay','播放'),btn('jNext','下一步'),btn('jShare','复制此站'))+'</div>'+
    '<div id="jLesson"></div><div id="jStory"></div><section id="jLinks"></section>'+bar(btn('toAge','进入主时间轴'),btn('jMore',climateMode?'冰盛期海温':fossils?'双化石对比':'生命时间轴'))+
    '<button id="jRetry" hidden>重试地图</button>';
  if(climateMode){
    graphic.insertAdjacentHTML('beforeend','<div class="jZoom">'+btn('fullCurve','全程')+btn('tenMa','10 Ma')+btn('twoMa','2 Ma')+'</div><div id="jStats"></div>');
    for(const [id,w] of [['fullCurve',0],['tenMa',10],['twoMa',2]]){
      $(id).onclick=()=>{width=w;setLens(index);seek(index)};
    }
  }
  let study=state.study??'';
  if(climateMode){
    $('jStudy').value=study;
    $('jStudy').onchange=()=>{
      study=$('jStudy').value;
      const target=study===''?index:nearest(studies[study].age);
      width=study===''?0:2;
      setLens(target);seek(target);
    };
  }
  function setLens(center,restore=false){
    if(!restore)bounds=lens(rows,center,width);
    const {start,end,old,young}=bounds;
    const lesson=$('jLesson');
    lesson.replaceChildren();
    if(study!==''&&(!studies[study]||width!==2||studies[study].age>old||studies[study].age<young)){
      study='';$('jStudy').value='';
    }
    if(study!==''){
      const s=studies[study],{early,late}=windowChange(rows,bounds);
      const delta=late-early;
      lesson.innerHTML='<b>'+s.question+'</b><details><summary>查看两端各 5 点的均值</summary>'+
        '<p>'+old+'–'+rows[start+4].ma+' Ma　'+early.toFixed(3)+'‰<br>'+
        rows[end-4].ma+'–'+young+' Ma　'+late.toFixed(3)+'‰<br>较新端减较老端　'+(delta>0?'+':'')+delta.toFixed(3)+'‰</p>'+s.reason+'</details>';
    }
    const values=rows.slice(start,end+1).map(r=>r.value);
    $('jStats').textContent=values.length+' 点 · δ¹⁸O 范围 '+Math.min(...values).toFixed(3)+' 至 '+Math.max(...values).toFixed(3)+' ‰';
    $('jSlider').min=start;$('jSlider').max=end;
    $('jOld').textContent=old+' Ma';$('jYoung').textContent=young?young+' Ma':'现代';
    graphic.querySelector('polyline').setAttribute('points',rows.slice(start,end+1).map(r=>x(r.ma)+','+y(r.value)).join(' '));
    for(const [id,w] of [['fullCurve',0],['tenMa',10],['twoMa',2]])$(id).setAttribute('aria-pressed',width===w);
  }
  const pick=climateMode?null:$('jPick');
  if(pick)rows.forEach((r,i)=>pick.append(new Option((i+1)+' / '+rows.length+' · '+r.ma+' Ma　'+(r.name||r.title),i)));
  let playing=false,version=0,timeout,index=0,baseline=state.baseline??280;
  function pause(){
    clearTimeout(timeout);playing=false;$('jPlay').textContent='播放';
  }
  $('orb').addEventListener('pointerdown',pause);
  disposeJourney=()=>{$('orb').removeEventListener('pointerdown',pause);pause();version++;$('stage').classList.remove('journey')};
  function move(next,t,options,history){
    clear();dialog.scrollTop=0;
    for(const b of $('labTabs').children)b.setAttribute('aria-pressed',next===b.dataset.lab);
    journey(next,t,options,history);
  }
  function switchTo(next,age,id){
    const r=rows[index],{lon,lat,zoom}=camera;
    const prev={route,index,study,baseline,view:{lon,lat,zoom},width,bounds};
    const target=age??(next==='life'?r.ma:next==='climate'&&r.ma<=66?r.ma:undefined);
    move(next,target,{id,baseline},[...trail.slice(-15),prev]);
  }
  if(trail.length)$('jBack').onclick=()=>{
    const prev=trail.at(-1);
    Object.assign(camera,prev.view);
    move(prev.route,undefined,prev,trail.slice(0,-1));
  };
  function connections(r){
    const host=$('jLinks');
    host.innerHTML='<small>年代对照 · 距 '+r.ma+' Ma</small>';
    if(r.id==='lgm'||r.id==='late-holocene'){
      const ocean=document.createElement('button');
      ocean.textContent='比较冰盛期与晚全新世海温 ›';ocean.onclick=()=>activate('ocean');host.append(ocean);
    }
    for(const item of neighbors(route,r,context.events,data.life)){
      const b=document.createElement('button');
      const diff=item.gap?((item.range?'距区间 ':'相差 ')+Number(item.gap.toPrecision(5))+' Ma'):(item.range?'定年覆盖此刻':'同一标示年代');
      b.textContent=item.label+' · '+(item.range||item.ma)+' Ma　'+diff+' ›';
      b.dataset.ref=item.id||'curve';
      b.onclick=()=>switchTo(item.route,item.ma,item.id);
      host.append(b);
    }
  }
  routes.forEach((k,i)=>{
    $('route'+i).classList.toggle('active',route===k);
    $('route'+i).onclick=()=>switchTo(k);
  });
  $('jMore').onclick=()=>{
    if(climateMode)return activate('ocean');
    if(!fossils)return switchTo('life');
    clear();graphic.replaceChildren();$('orb').hidden=true;life();
  };
  async function draw(i){
    clearTimeout(timeout);
    const id=++version;
    index=clamp(i,0,last);
    const r=rows[index],t=r.ma,key=context.mapKey(t);
    const site=fossils?locations.find(s=>'occ:'+s.occ===r.occ):data.sites[r.id]?.[0];
    const point=reconstruct(site,frameFor(t),context.db);
    if(climateMode&&(index<bounds.start||index>bounds.end))setLens(index);
    $('jSlider').value=index;$('jSlider').setAttribute('aria-valuetext',t+' Ma');
    if(pick)pick.value=index;
    $('jPrev').disabled=index===bounds.start;$('jNext').disabled=index===bounds.end;
    if(fossils)$('jRange').setAttribute('d','M'+x(r.older)+' 48H'+x(r.younger));
    $('jLine').setAttribute('transform','translate('+x(t)+' 0)');
    $('jDot').setAttribute('cx',x(t));$('jDot').setAttribute('cy',climateMode?y(r.value):30);
    $('jRead').textContent=t+' Ma　'+(climateMode?r.value.toFixed(3)+' ‰':r.name||r.title);
    const story=$('jStory');
    if(climateMode){
      $('jBase').setAttribute('transform','translate('+x(rows[baseline].ma)+' 0)');
      $('jPair').disabled=baseline===index;
      const delta=r.value-rows[baseline].value;
      story.innerHTML=title('CENOGRID S34 · LOESS 平滑 · 1,321 点','与 '+rows[baseline].ma+' Ma 相比，δ¹⁸O '+(delta>0?'+':'')+delta.toFixed(3)+' ‰')+
        note('底栖有孔虫壳体 δ¹⁸O 同时受深海温度和海水同位素组成影响。深海降温或陆冰增加都能使该值升高。球面显示古地形。曲线每 5 万年取一点，短期峰值会受平滑和采样间隔影响。')+
        note(doi('10.1594/PANGAEA.917717','Westerhold 等 · 2020'));
    }else{
      story.innerHTML=title(fossils?r.habitat+' · '+r.older+'–'+r.younger+' Ma':r.timeLabel,r.name||r.title)+
        note(fossils?r.taxon+' · '+r.trait:r.summary)+(fossils?note('游标取采集层位定年中点。金色横线表示这条化石记录的定年范围。'):'')+note(fossils?r.by:r.note||'')+link(r.source,fossils?r.occ:'查看研究来源');
      if(fossils){const image=gallery([r.genus],{compact:true});if(image)story.append(image)}
    }
    $('jShare').textContent='复制此站';connections(r);
    $('jRetry').hidden=true;$('toAge').disabled=true;
    caption.textContent='读取中 · '+context.frameText(t);
    try{
      await globe.show(key,t,point,!(state.view&&id===1));
      if(id!==version)return;
      $('toAge').disabled=false;
      caption.textContent=context.frameText(t)+(point?' · '+site.name:' · 全球视角');
      if(index===bounds.end)pause();
      if(playing)timeout=setTimeout(()=>draw(Math.min(bounds.end,index+(climateMode&&!width?10:1))),climateMode?380:9000);
    }catch{
      if(id!==version)return;
      pause();$('toAge').disabled=false;caption.textContent='地图读取失败';$('jRetry').hidden=false;
    }
  }
  function seek(i){pause();draw(i)}
  $('jShare').onclick=async()=>{
    pause();
    const b=$('jShare'),r=rows[index],url=new URL(location.href);
    url.hash=new URLSearchParams({ma:r.ma,journey:route,record:r.occ||r.id||'',width,study,base:data.isotopes[data.isotopes.length-1-baseline][0]});
    try{await navigator.clipboard.writeText(url.href);b.textContent='已复制'}
    catch{prompt('复制此站链接',url.href)}
  };
  $('jRetry').onclick=()=>seek(index);
  $('jSlider').oninput=e=>seek(+e.target.value);
  if(pick)pick.onchange=()=>seek(+pick.value);
  $('jPrev').onclick=()=>seek(index-1);$('jNext').onclick=()=>seek(index+1);
  $('jPlay').onclick=()=>{
    if(playing)return pause();
    playing=true;$('jPlay').textContent='暂停';draw(index===bounds.end?bounds.start:index);
  };
  $('toAge').onclick=()=>{pause();dialog.close();visit(rows[index].ma,{lon:camera.lon,lat:camera.lat,zoom:camera.zoom})};
  if(climateMode){
    $('jPair').onclick=()=>{pause();context.compare(rows[baseline].ma,rows[index].ma,camera)};
    $('anchor').onclick=()=>{baseline=index;seek(index)};
    $('warm').onclick=()=>seek(280);$('ice').onclick=()=>seek(640);$('today').onclick=()=>seek(last);
  }
  scrub(graphic.querySelector('svg'),u=>seek(climateMode?Math.round(bounds.start+u*(bounds.end-bounds.start)):nearest((1-u)*rows[0].ma)));
  const exact=state.id?rows.findIndex(r=>(r.occ||r.id)===state.id):-1;
  const initial=state.index??(exact>=0?exact:age===undefined?0:nearest(age));
  if(climateMode)setLens(initial,!!state.bounds);
  draw(initial);
}
function blocks(){
  let t=getAge()>540&&getAge()<=1800?Math.round(getAge()/20)*20:280;
  controls.innerHTML=title('大陆块重建　/　91 帧','超级大陆如何聚散？')+
    bar(btn('nuna','努纳'),btn('rodinia','罗迪尼亚'),btn('pangaea','盘古'),btn('now','现代'))+
    '<div id="reading"></div>'+range('blockAge','18 亿年前 → 现代',0,1800,20,1800-t)+
    '<p id="blockText"></p>'+bar(btn('drift','播放漂移'),btn('toAge','定位到主时间轴'))+
    note('颜色按板块编号循环。各色轮廓表示大陆块，不能用来判定海岸。深蓝还包括资料不足的区域。越早的拼合方案分歧越大。')+note(cao);
  function draw(age){
    t=age;sphere('lab/cao/'+t+'.webp');
    $('blockAge').value=1800-t;
    $('reading').textContent=t+' Ma · '+periodAt(t)[1];
    caption.textContent='拖动查看各面 · '+data.blocks[t/20][1]+' 个模型多边形';
    $('blockText').textContent=t>=1400?'从努纳时期开始，尝试追踪劳伦和波罗的地块的位置。古地磁对纬度的约束通常强于经度。':
      t>=720?'罗迪尼亚在约 11 亿至 9 亿年前逐步聚合，后来多处分裂。比较相邻帧，注意裂谷两侧的地块。':
      t>340?'冈瓦纳逐步聚合。留意南半球的大块陆地，以及它与北方地块之间的间隔。':
      t>=200?'盘古大陆拼合。看今天非洲与南美洲两侧的地块如何靠在一起。':
      '盘古大陆分裂后，大西洋逐渐拓宽。追踪印度地块从南半球向亚洲移动的过程。';
  }
  const pause=()=>{clearInterval(timer);timer=null;$('drift').textContent='播放漂移'};
  for(const [key,age,lon] of [['nuna',1800,-100],['rodinia',1000,130],['pangaea',280,0],['now',0,10]]){
    $(key).onclick=()=>{pause();camera.lon=lon;draw(age)};
  }
  $('drift').onclick=()=>{
    if(timer)return pause();
    if(!t)draw(1800);
    $('drift').textContent='暂停';
    timer=setInterval(()=>{if(!$('orb').classList.contains('loading'))draw(t-20);if(!t)pause()},600);
  };
  $('blockAge').oninput=e=>{pause();draw(1800-e.target.value)};
  $('toAge').onclick=()=>jump(t);draw(t);
}
function life(){
  const rows=data.life;
  controls.innerHTML=title('生命演化　/　26 份化石记录','在两份化石之间')+
    '<label>样本 A<select id="lifeA"></select></label><label>样本 B<select id="lifeB"></select></label>'+
    '<div id="reading"></div>'+bar(btn('land','从水到陆地'),btn('fly','恐龙与鸟'),btn('whale','重返海洋'))+
    note('比较栖息环境与身体结构。样本来自不同地点和地层，时间间隔按定年中点估算。两个标本之间没有预设直接祖先关系。')+
    note('PBDB · 点击左侧或上方的年代回到主时间轴，可查同一时期的其他化石。');
  for(const id of ['lifeA','lifeB']){
    rows.forEach((r,i)=>$(id).append(new Option(r.name+' · '+r.genus,i)));
    $(id).onchange=draw;
  }
  function pair(a,b){$('lifeA').value=a;$('lifeB').value=b;draw()}
  function draw(){
    const a=rows[$('lifeA').value],b=rows[$('lifeB').value];
    graphic.innerHTML=[a,b].map((r,i)=>'<section class="specimen"><small>'+(i?'B':'A')+'　/　'+r.habitat+'</small>'+
      '<h3>'+r.name+'　<em>'+r.taxon+'</em></h3><p>'+r.trait+'</p>'+
      btn('life'+i,r.older+'–'+r.younger+' Ma ›')+' '+link(r.source,r.occ)+'</section>').join('');
    graphic.querySelectorAll('.specimen').forEach((section,i)=>{
      section.querySelector('h3').after(gallery([[a,b][i].genus],{compact:true}));
    });
    $('life0').onclick=()=>jump(a.ma);$('life1').onclick=()=>jump(b.ma);
    $('reading').textContent='相隔约 '+(+Math.abs(a.ma-b.ma).toFixed(4))+' Ma';
    caption.textContent='化石出现区间 · 不代表物种起源';
  }
  $('land').onclick=()=>pair(7,11);$('fly').onclick=()=>pair(13,18);$('whale').onclick=()=>pair(21,22);
  let i=rows.reduce((m,r,i)=>Math.abs(r.ma-getAge())<Math.abs(rows[m].ma-getAge())?i:m,0);
  pair(i,i<rows.length-4?i+4:i-4);
}
function magnet(){
  const ts=data.polarity;
  let t=getAge()<82.875?getAge():.85,extent=t<=5?5:ts.at(-1);
  controls.innerHTML=title('GTS 2020　/　188 个极性区间','地磁极性年表')+
    bar(btn('recent','近 500 万年'),btn('entire','全部区间'))+'<div id="reading"></div>'+
    range('magAge','距今年代 · Ma',0,extent,.001,t)+bar(btn('young','较新区间'),btn('old','较老区间'),btn('toAge','主时间轴'))+
    '<div id="distance"></div>'+
    note('黑色为正极性，白色为反极性。区间宽度按持续时间绘制，点击年表查看倒转界线。')+
    note(link('https://github.com/PmagPy/PmagPy/blob/7baa449ea12b57f116e4003e32d7ffbcaa0b3e86/pmagpy/pmag.py#L11382-L11408','PmagPy · GTS 2020'));
  function chart(){
    $('magAge').dir='rtl';$('magAge').max=extent-.001;
    let stripes='';
    for(let i=0;ts[i]<extent;i++){
      const end=Math.min(ts[i+1],extent),left=1000*(1-end/extent),w=(end-ts[i])*1000/extent;
      stripes+='<rect x="'+left+'" y="0" width="'+w+'" height="220" fill="'+(i%2?'#f7ecdb':'#0c1827')+'"/>';
    }
    graphic.innerHTML='<div class="scale"><span>'+extent+' Ma</span><span>现代</span></div>'+
      '<svg class="stripes" viewBox="0 0 1000 220">'+stripes+'<path id="magLine" stroke="#2ccdb6" stroke-width="6"/></svg>'+
      '<div class="scale"><span>← 较老</span><span>较新 →</span></div>';
    scrub(graphic.querySelector('svg'),x=>draw((1-x)*extent));
    draw(t);
  }
  function draw(age){
    t=clamp(+age.toFixed(3),0,extent-.001);
    const r=polarity(ts,t),d=1000*(1-t/extent);
    $('magAge').value=t;
    $('magLine').setAttribute('d','M'+d+' 0v220');
    $('reading').textContent=t+' Ma · '+(r.normal?'↑ 正极性':'↓ 反极性');
    $('distance').textContent='区间持续 '+Math.round((r.old-r.young)*1000)+' 千年';
    caption.textContent='当前极性区间 '+r.old+' – '+r.young+' Ma';
    $('young').disabled=r.i===0;$('old').disabled=r.old>=extent;
  }
  $('young').onclick=()=>draw(polarity(ts,t).young-.001);
  $('old').onclick=()=>draw(polarity(ts,t).old);
  $('magAge').oninput=e=>draw(+e.target.value);
  $('toAge').onclick=()=>jump(t);
  $('recent').onclick=()=>{extent=5;chart()};$('entire').onclick=()=>{extent=ts.at(-1);chart()};chart();
}
function rocks(){
  const steps=[
    ['玄武质岩浆','硅酸盐熔体上升或停留在地下。选择冷却环境，比较晶体大小。',[1,2]],
    ['玄武岩','喷出后快速冷却，晶体来不及长大，通常呈细粒结构。',[3,0]],
    ['辉长岩','地下缓慢冷却，矿物晶体有更长的生长时间，通常呈粗粒结构。',[3,0]],
    ['岩屑与砂粒','风化破碎后，碎屑被水流搬运、分选，在低处沉积。这里跟随砂级的岩屑。',[4]],
    ['岩屑砂岩','上覆地层增加，孔隙缩小。地下水析出的矿物胶结砂粒，沉积物逐渐固结。',[5,3]],
    ['变砂岩','在高温或高压下，矿物在固态中重结晶。进一步加热可导致部分熔融，熔体成分会随之改变。',[3,0]]
  ];
  const actions=['重新从岩浆开始','喷出急冷','地下缓冷','抬升与风化','压实与胶结','深埋变质'];
  controls.innerHTML=title('岩石循环　/　路径实验','让一块岩石改变形态')+'<div id="process"></div>'+
    '<div class="choice" id="paths"></div>'+note('选择下一步地质过程，比较结晶、颗粒搬运与重结晶的差异。')+
    btn('metas','查阅 603 条变质岩记录 ›')+note(link('https://www.nps.gov/subjects/geology/igneous.htm','美国国家公园管理局 · 火成岩'));
  const path=[];
  function draw(i){
    if(!i)path.length=0;
    const [name,explain,next]=steps[i];path.push(name);
    graphic.innerHTML='<h3 class="rockName">'+name+'</h3><p class="labNote">'+explain+'</p>';
    caption.textContent=path.slice(-4).join(' → ');
    $('process').textContent='下一步地质过程';
    $('paths').replaceChildren();
    for(const j of next){
      const b=document.createElement('button');b.textContent=actions[j];b.dataset.rock=j;
      b.onclick=()=>draw(j);$('paths').append(b);
    }
  }
  $('metas').onclick=metamorphic;draw(0);
}
function metamorphic(){
  const rows=data.rocks;
  graphic.replaceChildren();
  controls.innerHTML=title('变质岩档案　/　现代位置','岩石记录的温度与压力')+
    '<label>原文献或编号<input id="rockSearch" type="search" placeholder="例如 Spear"></label><select id="rockPick" aria-label="变质岩记录"></select>'+
    '<div id="reading"></div><p id="meta"></p>'+note('表观热梯度是温度与压力的比值。模型有效期和岩石定年的置信区间含义不同。球面标示今天的位置。')+
    btn('rockBack','岩石循环 · 过程实验')+note(cao);
  function draw(){
    const row=rows[$('rockPick').value];
    $('reading').textContent=row?row[1]+' °C/GPa':'无匹配记录';
    $('meta').textContent='';caption.textContent='';
    if(!row){$('orb').hidden=true;return}
    const [id,,x,y,a,b,ref]=row;
    camera.lon=x;camera.lat=y;sphere(0,[x,y]);
    caption.textContent='经度 '+x+'°　纬度 '+y+'°';
    $('meta').textContent=ref+' · 模型有效期 '+a+' 至 '+b+' Ma · '+id;
  }
  $('rockSearch').oninput=()=>{
    const q=$('rockSearch').value.toLowerCase().trim(),pick=$('rockPick');
    pick.replaceChildren();
    rows.forEach(([id,g,x,y,a,b,ref],i)=>{
      if((id+' '+ref).toLowerCase().includes(q))pick.append(new Option((i+1)+' · '+ref+' · '+g,i));
    });
    draw();
  };
  $('rockPick').onchange=draw;$('rockBack').onclick=()=>{$('orb').hidden=true;rocks()};$('rockSearch').oninput();
}
function film(){
  let t=Math.min(540,Math.round(getAge()/5)*5);
  const fast=$('orb').querySelector('canvas').dataset.renderer==='webgl';
  camera.film=true;camera.cloud=.65;camera.sun=-62;camera.drift=0;
  const chapters=[
    [540,'寒武纪的浅海','海洋中出现了形态各异的动物，硬壳留下丰富的化石。'],
    [445,'冰川与海退','冈瓦纳靠近南极，冰川扩张时浅海栖息地收缩。'],
    [380,'走向陆地','沿海平原上的森林扩张，有肢脊椎动物逐渐出现。'],
    [300,'大陆相连','盘古大陆逐渐拼合，广阔的内陆远离海洋。'],
    [250,'灭绝之后','二叠纪末生物危机过后，生态系统逐步恢复。'],
    [200,'盘古大陆裂开','北美与非洲之间的裂谷逐渐演变成新的海盆。'],
    [140,'南大西洋打开','观察南美洲与非洲之间逐渐加宽的海域。'],
    [65,'撞击之后','距今约 6600 万年的撞击后，非鸟恐龙已经消失。'],
    [35,'南极冰盖','约 3400 万年前，南极洲开始发育大规模冰盖。'],
    [0,'今天的地球','大陆仍在移动。回到地图，可以继续追踪化石和岩块。']
  ];
  controls.innerHTML=title('电影视角　/　5.4 亿年','深时放映厅')+
    '<label>跳至章节<select id="chapter"></select></label><div id="reading"></div>'+
    bar(btn('orbit','环绕'),btn('toAge','定位到主时间轴'))+
    range('sun','太阳方位',-160,160,1,-62)+(fast?range('cloud','云层浓度',0,1,.01,.65):'')+
    btn('satellite','对照 NASA 现代云量观测 ›')+
    note('每帧相隔 500 万年。章节解说概括一段时期，光照和云层为视觉模拟。'+(fast?'':'当前设备使用简化光照，无动态云层。'))+
    note(doi('10.5281/zenodo.5460860','Scotese 与 Wright · 2018'));
  for(const [a,n] of chapters)$('chapter').append(new Option(a+' Ma · '+n,a));
  const deck=document.createElement('div');
  deck.id='filmDeck';
  deck.innerHTML='<div class="subtitles"><strong id="sceneTitle"></strong><span id="sceneText"></span></div>'+
    '<div class="transportFilm">'+btn('screenPlay','▶ 播放')+'<input id="filmAge" type="range" aria-label="放映年代" min="0" max="540" step="5">'+btn('filmRate','1×')+btn('expandFilm','大屏')+'</div>';
  $('stage').append(deck);$('stage').classList.add('theatre');
  let generation=0,playing=false,speed=1,clock,orbit=false;
  function suspend(){
    playing=false;generation++;clearTimeout(clock);
    $('screenPlay').textContent=t?'▶ 播放':'↻ 重播';
  }
  function labels(){
    const [a,name,desc]=chapters.find(([age],i)=>t<=age&&t>(chapters[i+1]?.[0]??-1));
    $('chapter').value=a;$('filmAge').value=540-t;
    $('reading').textContent=periodAt(t)[1]+' · '+t+' Ma';
    $('sceneTitle').textContent=(t?t+' Ma':'现代')+'　'+name;
    $('sceneText').textContent=desc;
    caption.textContent='';
  }
  function seek(age){
    suspend();t=age;labels();sphere(t);$('screenPlay').textContent=t?'▶ 播放':'↻ 重播';
  }
  async function advance(id,next){
    try{
      const [image]=await Promise.all([globe.prepare(next,next),new Promise(resolve=>{clock=setTimeout(resolve,850/speed)})]);
      if(id!==generation)return;
      await globe.show(next,next,null,false,image);
      if(id!==generation)return;
      t=next;labels();
      if(!t){suspend();globe.sharpen();return}
      if(t>=40)globe.warm(t-40);
      advance(id,t-5);
    }catch{
      if(id!==generation)return;
      suspend();$('sceneText').textContent='下一帧下载失败，点播放重试。';
    }
  }
  $('screenPlay').onclick=()=>{
    if(playing){suspend();globe.sharpen();return}
    playing=true;$('screenPlay').textContent='Ⅱ 暂停';
    advance(++generation,t?t-5:540);
  };
  $('filmRate').onclick=()=>{speed=speed===1?2:speed===2 ? .5 : 1;$('filmRate').textContent=speed+'×'};
  $('expandFilm').onclick=()=>{
    const on=dialog.classList.toggle('wideFilm');
    $('expandFilm').textContent=on?'还原':'大屏';dialog.scrollTop=0;
  };
  $('chapter').onchange=e=>seek(+e.target.value);
  $('filmAge').oninput=e=>seek(540-e.target.value);
  const visibility=()=>{if(document.hidden){suspend();if(orbit)$('orbit').click()}};
  document.addEventListener('visibilitychange',visibility);
  document.addEventListener('earth:sleep',suspend);
  disposeFilm=()=>{
    suspend();document.removeEventListener('visibilitychange',visibility);
    document.removeEventListener('earth:sleep',suspend);
    deck.remove();dialog.classList.remove('wideFilm');$('stage').classList.remove('theatre');
  };
  $('satellite').onclick=()=>{
    clear();camera.film=false;camera.flat=true;camera.zoom=1;
    camera.lon=110;camera.lat=20;
    controls.innerHTML=title('NASA · Terra / MODIS','2024 年 3 月 20 日')+
      note('白天云量是网格中被判为有云的比例。红色表示比例高，紫色表示比例低，黑色为无数据。卫星在不同时间扫过各地。')+
      '<img alt="云量色标，从 0% 到 100%" src="./data/lab/terra-legend.png" style="background:white;width:100%">'+
      bar(btn('modernMap','现代地形'),btn('cloudMap','卫星云量'),btn('sim','返回模拟'))+
      note('两张图共用视角。卫星观测只覆盖现代，电影模式的云层来自程序模拟。')+
      link('https://worldview.earthdata.nasa.gov/?t=2024-03-20&l=MODIS_Terra_Cloud_Fraction_Day','NASA Worldview');
    $('sim').onclick=()=>activate('film');
    $('modernMap').onclick=()=>{camera.flat=false;sphere(0);caption.textContent='现代地形 · 转动后再切换图层'};
    $('cloudMap').onclick=()=>{camera.flat=true;sphere('lab/terra-20240320.png');caption.textContent='白天云量（%） · NASA GIBS'};
    $('cloudMap').click();
  };
  $('sun').oninput=e=>{camera.sun=+e.target.value;globe.redraw()};
  if(fast)$('cloud').oninput=e=>{camera.cloud=+e.target.value;globe.redraw()};
  $('toAge').onclick=()=>jump(t);
  $('orbit').onclick=()=>{
    orbit=!orbit;
    if(!orbit){clearInterval(timer);timer=null;$('orbit').textContent='环绕';return}
    $('orbit').textContent='暂停环绕';
    let prior=performance.now();
    timer=setInterval(()=>{
      const now=performance.now(),dt=Math.min(.2,(now-prior)/1000);prior=now;
      camera.lon=wrap(camera.lon+dt*2.2);camera.drift+=dt*.08;globe.redraw();
    },fast?40:100);
  };
  seek(t);
  if(!matchMedia('(prefers-reduced-motion: reduce)').matches)$('orbit').click();
}
