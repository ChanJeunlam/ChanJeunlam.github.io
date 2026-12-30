import {gallery} from './photos.js?v=60ab5997a8';
import {histogram,matchTaxa,filterTaxa,getChunk,query,record,num,fmt,findPeriod,limits,coordRange} from './catalog.js?v=60ab5997a8';
import {periods,eras} from './time.js?v=60ab5997a8';
import {reconstruct,frameFor} from './geo.js?v=60ab5997a8';
const $=id=>document.getElementById(id);
let rockData=[],openLab,table,spans=[],reversals=[],current,results,events,db,view=null,open=false,pane='events',strict=false,
  cursor=0,last='',seek,enter,inspect,mark,stop,plot=false,wait,selectedRange,dragging;
const aliases=new Map();
let hits=null,term='',pending='',density=[],revision=0;
const samples=()=>pane==='samples'?filterTaxa(table,results,hits):results;
const fetchJSON=async url=>(await fetch(url)).json();
const rowBtn=(left,right,fn)=>{
  const b=document.createElement('button'),name=document.createElement('b'),info=document.createElement('small');
  name.textContent=left;info.textContent=right;b.append(name,info);b.onclick=fn;return b;
};
const identified=name=>/^Pseudofossil\b/i.test(name)?'假化石（非生物证据）':name;
const short=n=>n>=1e6?(n/1e6).toFixed(2)+'M':n>=1e4?(n/1e4).toFixed(1)+'万':num(n);
export function intervalExplorer(options){
  ({events,db,seek,enter,inspect,mark,stop,openLab}=options);
  getChunk('places').then(data=>{
    table=data;paintDensity(current.max);last='';update(current.ma,current.max);
  }).catch(()=>{$('rangeInfo').textContent='化石目录未载入，可刷新重试'});
  $('rangeInfo').onclick=()=>toggle(true);
  $('panelBack').onclick=()=>toggle(false);
  for(const el of document.querySelectorAll('[data-pane]'))el.onclick=()=>{pane=el.dataset.pane;cursor=0;drawList();if(plot)showPoints()};
  fetchJSON('./data/lab/life.json').then(rows=>{
    for(const {name,genus} of rows){
      aliases.set(name,genus.toLowerCase());
      $('taxonNames').append(new Option(name+' · '+genus,genus));
    }
    if($('taxon').value)lookup();
  });
  $('taxon').oninput=lookup;
  $('contained').onchange=e=>{strict=e.target.checked;last='';update(current.ma,current.max)};
  $('mapSamples').onclick=()=>{plot=!plot;showPoints()};
  $('zoomIn').onclick=()=>zoom(.33);
  $('zoomOut').onclick=()=>zoom(3);
  $('zoomReset').onclick=()=>setView(null,current.ma);
  $('intervalPick').onchange=e=>{
    if(!e.target.value)return;
    const [a,b]=e.target.value.split(',').map(Number);
    setView([a,b],(a+b)/2);toggle(true);e.target.value='';
  };
  fetchJSON('./data/lab/rocks.json').then(items=>{
    rockData=items.map((r,id)=>({r,id})).sort((a,b)=>b.r[4]-a.r[4]);if(open)drawList();
  });
  fetchJSON('./data/lab/polarity.json').then(values=>{reversals=values.slice(1,-1);if(open)drawList()});
  fetchJSON('./data/catalog/times.json').then(times=>{
    spans=times;if(open)drawList();
    const groups={period:'纪',epoch:'世',age:'期',era:'代',eon:'宙'};
    for(const type of Object.keys(groups)){
      const opt=document.createElement('optgroup');opt.label=groups[type];
      for(const [name,itp,hi,lo] of times){
        if(itp!==type)continue;
        const title=periods.find(d=>d[2]===name)?.[1]||({Cenozoic:'新生代',Mesozoic:'中生代',Paleozoic:'古生代',Phanerozoic:'显生宙',Proterozoic:'元古宙'})[name];
        opt.append(new Option(((type==='period'||type==='eon'||type==='era')&&title?title+' · ':'')+name+'  '+hi+'–'+lo+' Ma',lo+','+hi));
      }
      $('intervalPick').append(opt);
    }
  });
  const bands=$('bands'),outer=$('axis');
  const pos=e=>Math.max(0,Math.min(1,(e.clientX-outer.getBoundingClientRect().left)/outer.clientWidth));
  const ageAt=e=>{const [a,b]=windowRange(current.max);return b-pos(e)*(b-a)};
  const needle=$('needle');
  needle.onpointerdown=e=>{
    if(e.button!==0)return;
    needle.setPointerCapture(e.pointerId);stop();
  };
  needle.onpointermove=e=>{
    if(needle.hasPointerCapture(e.pointerId))seek(ageAt(e));
  };
  outer.onwheel=e=>{e.preventDefault();zoom(e.deltaY>0?1.5:.66,ageAt(e))};
  outer.onpointermove=e=>{
    const box=$('hoverAge'),age=ageAt(e);box.hidden=false;
    box.style.left=Math.min(93,Math.max(7,pos(e)*100))+'%';
    box.textContent=fmt(age)+' Ma · '+periods.find(x=>age<=x[0])?.[1];
    if(density.length&&!dragging){
      const n=density[Math.min(density.length-1,Math.floor(pos(e)*density.length))];
      box.textContent+=' · '+short(n)+' 条/格';
      box.style.left=Math.max(0,Math.min(outer.clientWidth-box.offsetWidth,pos(e)*outer.clientWidth-box.offsetWidth/2))+'px';
      box.style.transform='none';
    }else box.style.transform='';
    if(dragging){
      $('brush').hidden=false;
      $('brush').style.left=Math.min(dragging.x,pos(e))*100+'%';
      $('brush').style.width=Math.abs(dragging.x-pos(e))*100+'%';
      box.textContent=fmt(Math.max(age,dragging.t))+' – '+fmt(Math.min(age,dragging.t))+' Ma';
    }
  };
  outer.onpointerleave=()=>$('hoverAge').hidden=true;
  bands.onpointerdown=e=>{
    if(e.button!==0)return;
    stop();bands.setPointerCapture(e.pointerId);dragging={x:pos(e),t:ageAt(e),client:e.clientX};
  };
  bands.onpointercancel=()=>{dragging=null;$('brush').hidden=true};
  bands.onpointerup=e=>{
    if(!dragging)return;
    let age=ageAt(e),range;
    if(Math.abs(dragging.client-e.clientX)<5){
      range=findPeriod(age,windowRange(current.max)[1]-windowRange(current.max)[0]>700?eras:periods);
    }else range=[Math.min(dragging.t,age),Math.max(dragging.t,age)];
    dragging=null;$('brush').hidden=true;$('hoverAge').hidden=true;
    setView(range,(range[0]+range[1])/2);toggle(true);
  };

  $('panLeft').onclick=()=>pan(1);
  $('panRight').onclick=()=>pan(-1);
  $('rangePanel').onkeydown=e=>{e.stopPropagation();if(e.key==='Escape')toggle(false)};
  $('intervalPick').onkeydown=e=>e.stopPropagation();
  return {update,paint,windowRange,params:()=>view?{from:view[1],to:view[0]}:{},reset:(range=null)=>{view=range;last=''},hide:()=>toggle(false),show:(tab='samples')=>{pane=tab;toggle(true)}};
}
function pan(direction){
  const [a,b]=windowRange(current.max),w=b-a,center=(a+b)/2+direction*w*.75;
  const next=limits(center,w,current.max);setView(next,(next[0]+next[1])/2);
}
function zoom(factor,t=current.ma){
  const [a,b]=windowRange(current.max);
  const r=limits(t,(b-a)*factor,current.max);
  setView(r[1]-r[0]>=current.max?null:r,t);
}
function setView(range,t){
  stop();view=range;
  if(range&&range[1]-range[0]<.001)view=limits(t,.001,current.max);
  if(range&&range[1]>current.max)enter(4600);
  seek(+t.toFixed(7),true);
}
function windowRange(max){return view||[0,max]}
function toggle(state){
  open=state;
  $('rangePanel').hidden=!open;document.querySelector('main article').hidden=open;
  if(!open){plot=false;clearTimeout(wait);mark(null);$('mapped').textContent=''}
  else{stop();drawList();showPoints()}
}
async function lookup(){
  const n=++revision;
  const text=$('taxon').value.toLowerCase().trim();
  const input=aliases.get(text)||text;
  cursor=0;hits=null;term='';pending='';
  if(input){
    hits=new Map();
    if(!/^[a-z][a-z-]+$/.test(input))pending='请输入至少两个拉丁字母，按学名首词的开头匹配';
    else{
      pending='正在筛选学名…';drawList();
      try{
        const chunk=await getChunk('taxa-'+input[0]);
        if(n!==revision)return;
        hits=matchTaxa(chunk,input);term=input;pending='';
      }catch{
        if(n!==revision)return;
        pending='学名索引载入失败，请重新输入';
      }
    }
  }
  drawList();if(plot)showPoints();
}
function paintDensity(max){
  if(!table)return;
  const [a,b]=windowRange(max);
  const n=Math.max(20,Math.floor($('axis').clientWidth/5));
  density=histogram(table,a,b,n);
  const top=Math.log1p(Math.max(...density))||1;
  $('density').innerHTML=Array.from(density,x=>'<i style="height:'+100*Math.log1p(x)/top+'%"></i>').join('');
}
function paint(max){
  paintDensity(max);
  const [a,b]=windowRange(max),width=b-a;
  const axis=$('axis'),bands=$('bands');
  const ticks=Math.min(innerWidth<760?5:10,Math.max(2,Math.floor(axis.clientWidth/(width<1?93:61))));
  $('ticks').style.setProperty('--gap',(100/ticks/5)+'%');
  $('ticks').innerHTML=Array.from({length:ticks+1},(_,i)=>{
    const t=b-width*i/ticks;
    return '<span style="left:'+i*100/ticks+'%">'+(t===0?'现代':fmt(+t.toFixed(Math.max(0,Math.ceil(-Math.log10(width/ticks))+2))))+'</span>';
  }).join('');
  bands.replaceChildren();
  const groups=width>700?eras:periods;
  for(let i=groups.length-1;i>=0;i--){
    const [end,name]=groups[i],size=Math.min(end,b)-Math.max(i?groups[i-1][0]:0,a);
    if(size<=0)continue;
    const item=document.createElement('span');
    item.style.width=100*size/width+'%';item.style.background=groups[i].at(-1);
    item.title=name+' · 单击展开，拖动框选';
    item.textContent=size/width*axis.clientWidth>name.length*13?name:'';
    bands.append(item);
  }
  $('marks').replaceChildren();
  const groupsPx=new Map();
  for(const e of events){
    if(e.ma<a||e.ma>b)continue;
    const x=coordRange(e.ma,a,b),cell=Math.round(x*axis.clientWidth/12);
    if(!groupsPx.has(cell))groupsPx.set(cell,[]);
    groupsPx.get(cell).push(e);
  }
  for(const cluster of groupsPx.values()){
    const e=cluster[0],dot=document.createElement('button');
    dot.title=cluster.map(r=>r.title+' · '+r.ma+' Ma').join('\n');
    dot.setAttribute('aria-label',e.title);dot.style.left=100*coordRange(e.ma,a,b)+'%';
    if(cluster.length>1)dot.className='many';
    dot.onclick=()=>{if(cluster.length>1){
      const lo=cluster.at(-1).ma,hi=e.ma,pad=(hi-lo)*.15;
      setView([Math.max(0,lo-pad),Math.min(max,hi+pad)],(hi+lo)/2);toggle(true);
    }else seek(e.ma)};
    $('marks').append(dot);
  }
  $('time').max=width;$('time').step='any';
  $('panLeft').disabled=b>=max;$('panRight').disabled=a<=0;
  $('zoomOut').disabled=$('zoomReset').disabled=!view;
}
function update(ma,max){
  current={ma,max};
  if(view&&(ma<view[0]-1e-6||ma>view[1]+1e-6||view[1]>max)){
    view=null;paint(max);
  }
  const [a,b]=windowRange(max);
  $('time').value=b-ma;
  $('needle').style.left=coordRange(ma,a,b)*100+'%';
  const period=findPeriod(ma,periods);
  const [lo,hi]=view||period;
  selectedRange=[lo,hi];
  const key=[lo,hi,strict,!!table].join('-');
  $('nowAt').textContent=fmt(ma)+' Ma · '+periods.find(d=>ma<=d[0])[1];
  if(last!==key){
    last=key;cursor=0;
    results=table?query(table,lo,hi,strict):null;
    const rows=events.filter(e=>e.ma>=lo&&e.ma<=hi);
    $('rangeInfo').textContent=(view?'选区':'本期')+' · '+rows.length+' 事件 · '+(results?short(results.count)+' 条化石记录':'加载采集表')+'　›';
    $('rangeInfo').title=fmt(hi)+' – '+fmt(lo)+' Ma';
    if(open)drawList();
  }
  if(plot)showPoints();
}
function showPoints(){
  clearTimeout(wait);
  $('mapSamples').textContent=plot?'隐藏采集点':'在球面标点';
  if(!plot||!table||frameFor(current.ma)===null){
    $('mapped').textContent=plot?'古位置超出范围。点采集号查看现代区域。':'';
    mark(null);return;
  }
  wait=setTimeout(()=>{
    const f=frameFor(current.ma),pts=[],rr=samples().rows;
    // Only project sites consistent with BOTH the selected interval and current cursor.
    for(const p of rr){
      const r=record(table,p);
      if(current.ma<r.end-1e-5||current.ma>r.start+1e-5)continue;
      const coords=reconstruct(r,f,db);
      if(coords)pts.push({coords,row:{...r,term:pane==='samples'?term:'',name:'PBDB '+r.id,catalog:true}});
    }
    const shown=pts.length>1600?Array.from({length:1600},(_,i)=>pts[Math.floor(i*pts.length/1600)]):pts;
    mark(shown);
    $('mapped').textContent='游标可重建 '+num(pts.length)+' 个点，投影 '+num(shown.length)+' 个样本，背面隐藏。';
  },100);
}
function section(text){
  const h=document.createElement('h4');h.textContent=text;return h;
}
function drawList(){
  if(!open)return;
  const [lo,hi]=selectedRange;
  $('rangeTitle').textContent=fmt(hi)+' – '+fmt(lo)+' Ma';
  const rows=events.filter(e=>e.ma>=lo&&e.ma<=hi);
  const stages=spans.filter(([n,t,h,l])=>['epoch','age','period'].includes(t)&&l<hi&&h>lo);
  const list=$('periodList');list.replaceChildren();
  const matched=samples();
  $('periodMeta').textContent=pane==='samples'&&pending?pending:matched?num(matched.rows.length)+' 个采集号 · '+num(matched.count)+' 条出现记录':'正在读取全球采集目录…';
  const specimens=rockData.filter(({r})=>r[4]>lo&&r[5]<hi);
  const tabTitles={rocks:'岩石 '+specimens.length,events:'事件 '+rows.length,samples:'化石',stages:'分期 '+stages.length};
  for(const btn of document.querySelectorAll('[data-pane]')){
    btn.classList.toggle('on',pane===btn.dataset.pane);btn.textContent=tabTitles[btn.dataset.pane];
  }
  $('sampleControls').hidden=pane!=='samples';
  if(pane==='events'){
    rows.forEach(e=>list.append(rowBtn(e.title,e.ma+' Ma · '+e.category,()=>{seek(e.ma);inspect(e)})));
    if(!rows.length)list.textContent='此窗口暂无中文专题。可切换到分期或化石，也可缩小时间轴查看更多。';
    // A dated specimen is evidence, not a precisely timed biological event.
    const picks=new Map();
    for(const p of results?.rows||[]){
      const a=table.getFloat32(p+4,true),b=table.getFloat32(p+8,true);
      if(a<lo-.00001||b>hi+.00001)continue;
      const i=Math.min(7,Math.floor(8*(hi-(a+b)/2)/(hi-lo)));
      const best=picks.get(i);
      if(!best||b-a<best.start-best.end)picks.set(i,record(table,p));
    }
    if(picks.size){
      list.append(section('同期化石 · 按定年区间分组选例'));
      for(const r of [...picks.values()].sort((a,b)=>b.start-a.start)){
        const btn=rowBtn('采集号 '+r.id,fmt(r.start)+'–'+fmt(r.end)+' Ma',()=>inspect(null,[r]));
        list.append(btn);
        getChunk('o'+Math.floor(r.id/5000)).then(chunk=>{
          btn.firstChild.textContent=identified(chunk[r.id][0][1])+' 等 '+r.count+' 条';
        }).catch(()=>{});
      }
    }else if(results?.count){
      list.append(rowBtn('定年与此时段重叠的化石',num(results.count)+' 条 ›',()=>{pane='samples';drawList()}));
    }
    const flips=reversals.filter(t=>t>=lo&&t<=hi&&!rows.some(e=>e.ma===t)).reverse();
    if(flips.length){
      list.append(section('地磁极性边界 · GTS 2020'));
      for(const t of flips)list.append(rowBtn(reversals.indexOf(t)%2?'转为反极性':'转为正极性',t+' Ma',()=>seek(t)));
    }
  }else if(pane==='rocks'){
    list.append(specimens.length?'按模型有效期筛选。点击文献看现代位置和温压比。':'此窗口无匹配变质岩记录。');
    for(const {r,id} of specimens){
      list.append(rowBtn(r[6],r[4]+'–'+r[5]+' Ma · '+r[1]+' °C/GPa',()=>openLab('rocks',id)));
    }
  }else if(pane==='stages'){
    for(const [name,type,h,l] of stages){
      list.append(rowBtn(({epoch:'世',age:'期',period:'纪'})[type]+' · '+name,h+'–'+l+' Ma',()=>setView([l,h],(l+h)/2)));
    }
    if(!stages.length)list.textContent='此时段没有更细的国际地层分期。';
  }else if(results){
    const total=matched.rows.length,chunk=40;
    if(total)list.append('按定年区间筛选，数量不代表丰度。');
    if(!total&&!pending)list.append('此窗口无匹配的样本。');
    if(term&&hits.size){
      const related=filterTaxa(table,query(table,0,4600),hits);
      let min=Infinity,max=-Infinity;
      for(const p of related.rows){
        min=Math.min(min,table.getFloat32(p+4,true));max=Math.max(max,table.getFloat32(p+8,true));
      }
      if(min<max){
        const age=(min+max)/2;
        list.append(rowBtn(term+' · 查看全部 '+num(related.count)+' 条',fmt(max)+'–'+fmt(min)+' Ma',()=>{
          if(strict){strict=false;$('contained').checked=false;last=''}
          setView([min,max],age);
        }));
      }
    }
    for(const p of matched.rows.slice(cursor,cursor+chunk)){
      const r=record(table,p);
      r.term=term;if(hits)r.count=hits.get(r.id);
      list.append(rowBtn('采集号 '+r.id+' · '+r.count+' 条',fmt(r.start)+'–'+fmt(r.end)+' Ma',()=>inspect(null,[r])));
    }
    if(total>chunk){
      const bar=document.createElement('div');bar.className='paging';
      const prev=document.createElement('button'),next=document.createElement('button');
      prev.textContent='上一页';next.textContent='下一页';
      prev.disabled=!cursor;next.disabled=cursor+chunk>=total;
      prev.onclick=()=>{cursor-=chunk;drawList()};next.onclick=()=>{cursor+=chunk;drawList()};
      bar.append(prev,(cursor/chunk+1)+' / '+Math.ceil(total/chunk),next);list.prepend(bar);
    }
  }
  list.scrollTop=0;
}
export async function detail(container,records,locate){
  const token=container.dataset.seq=String(performance.now());
  let index=0;
  const load=async()=>{
    if(token!==container.dataset.seq)return;
    const r=records[index],id=r.id,key=Math.floor(id/5000);
    container.textContent='正在读采集表…';
    try{
      const [c,o]=await Promise.all([getChunk('c'+key),getChunk('o'+key)]);
      if(token!==container.dataset.seq||records[index]!==r)return;
      const [formation,early,late,author,yr,ref,env]=c[id];
      const samples=o[id]||[];
      container.replaceChildren();
      if(records.length>1){
        const pick=document.createElement('select');
        for(const rec of records)pick.append(new Option('采集号 '+rec.id,rec.id));
        pick.selectedIndex=index;pick.onchange=()=>{index=pick.selectedIndex;load()};container.append(pick);
      }
      const title=document.createElement('h3'),desc=document.createElement('p');
      title.textContent='PBDB '+id+' · '+fmt(r.start)+'–'+fmt(r.end)+' Ma';
      desc.textContent=[formation,early,late,env,author+' '+yr,'参考文献 '+ref].filter(Boolean).join(' · ');
      if(id===42187){
        title.textContent+=' · 苏格兰斯凯岛一带';
        desc.textContent='早侏罗世 · 浅海潮下带 · '+author+' '+yr+' · 文献 '+ref;
      }
      const slot=document.createElement('div');
      container.append(title,slot,desc);
      const t=current.ma>=r.end&&current.ma<=r.start?current.ma:(r.end+r.start)/2;
      const point=reconstruct(r,frameFor(t),db);
      const where=rowBtn('今天的采集地',r.lon+'°, '+r.lat+'° ›',()=>openLab('locality',r));
      where.className='action';
      if(point&&locate){
        const ancient=rowBtn('在古地球追踪',fmt(t)+' Ma ›',()=>locate(r,t));
        ancient.className='action';container.append(ancient);
      }
      container.append(where);
      const note=document.createElement('p');
      note.textContent=point?'按 '+frameFor(t)+' Ma 板块重建，采集坐标精度为半度。定年区间不代表精确生存时刻。':'该年代没有可用板块解，仅展示现代采集地。';
      container.append(note);
      if(r.start>1800||samples.some(v=>/^Pseudofossil\b/i.test(v[1]))){
        const caveat=document.createElement('p');caveat.className='gold';
        caveat.textContent='数据库保留历史鉴定和争议记录。假化石指外观像化石的非生物结构。请核对定年跨度与原论文。';
        container.append(caveat);
      }
      const q=document.createElement('input');q.type='search';q.placeholder='在 '+samples.length+' 条记录中查分类名';
      q.value=r.term||'';
      const list=document.createElement('div');
      function show(){
        list.replaceChildren();
        const matched=samples.filter(v=>v[1].toLowerCase().trim().startsWith(q.value.trim().toLowerCase()));
        slot.replaceChildren(gallery(matched.map(v=>v[1])));
        let start=0;
        function batch(){
          for(const [oid,name,refid] of matched.slice(start,start+40)){
            const a=document.createElement('a');
            a.href='https://paleobiodb.org/data1.2/occs/single.json?id=occ:'+oid+'&show=refattr';
            a.target='_blank';a.rel='noopener noreferrer';a.textContent=identified(name)+' · occ:'+oid+' · ref:'+refid+' ↗';
            list.append(a);
          }
          start+=40;
          if(start<matched.length){
            const more=document.createElement('button');more.textContent='查看更多';more.onclick=()=>{more.remove();batch()};list.append(more);
          }
          if(!matched.length)list.textContent='没有匹配记录';
        }
        batch();
      }
      q.oninput=show;list.className='occList';container.append(q,list);show();
    }catch{if(token===container.dataset.seq)container.textContent='明细读取失败，请重新打开此采集点。'}
  };
  await load();
}
