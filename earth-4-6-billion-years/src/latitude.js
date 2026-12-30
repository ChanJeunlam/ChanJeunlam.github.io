import {reconstruct,frameFor} from './geo.js?v=c2c0633872';

export function historyOf(city,db){
  return Array.from({length:109},(_,i)=>{
    const age=540-5*i;
    return {age,point:reconstruct(city,age,db)};
  });
}

export function drawLatitude(container,city,db,ma,format,jump){
  const series=historyOf(city,db);
  const valid=series.filter(d=>d.point);
  const nearest=valid.reduce((a,b)=>Math.abs(a.point[1])<=Math.abs(b.point[1])?a:b);
  const x=t=>48+396*(1-t/540), y=lat=>116-lat;
  let path='',continuous=false;
  for(const row of series){
    if(row.point)path+=(continuous?'L':'M')+x(row.age)+','+y(row.point[1])+' ';
    continuous=!!row.point;
  }
  const rules=[90,60,30,0,-30,-60,-90].map(lat=>{
    const label=lat===0?'赤道':Math.abs(lat)+'°'+(lat<0?'S':'N');
    return '<text x="39" y="'+(y(lat)+4)+'" text-anchor="end">'+label+
      '</text><path d="M48 '+y(lat)+' H444" stroke="'+(lat?'#293e54':'#7b94a4')+'"/>';
  }).join('');
  const ticks=[540,400,300,200,100,0].map(age=>
    '<text x="'+x(age)+'" y="228" text-anchor="middle">'+age+'</text>').join('');
  container.innerHTML='<p class="gold" id="readout" aria-live="polite"></p>'+
    '<svg id="chart" viewBox="0 0 465 243" role="img" aria-label="古纬度变化，横轴从五亿四千万年前到现在，纵轴为纬度">'+
    rules+ticks+'<path fill="none" d="'+path+'" stroke="#81d8c5" stroke-linecap="round" stroke-width="2.5"/>'+
    '<path id="guide" stroke="#f1c37f" stroke-dasharray="4 4" d="M0 20 V207"/>'+
    '<circle r="5" id="cursor" fill="#ffd99d"/></svg>'+
    '<input type="range" id="chartTime" aria-label="选择回溯年代" min="0" max="108" step="1">'+
    '<button class="action" id="seeFrame">在地球上查看</button>'+
    '<p id="nearest"></p><p>横轴为距今百万年（Ma），每个点间隔 500 万年。折线仅连接相邻重建点，空白表示缺少有效旋转。地名指今天的地点，曲线描述其所在岩块的模型纬度。</p>';
  const find=s=>container.querySelector(s), slider=find('#chartTime');
  function show(i){
    const {age,point}=series[i];
    slider.value=i;
    find('#guide').setAttribute('transform','translate('+x(age)+' 0)');
    const cursor=find('#cursor');
    cursor.style.display=point?'':'none';
    if(point){
      cursor.setAttribute('cx',x(age));
      cursor.setAttribute('cy',y(point[1]));
    }
    const text=(age?age+' Ma':'现代')+'  ·  '+(point?format(point):'缺少有效重建');
    find('#readout').textContent=text;
    slider.setAttribute('aria-valuetext',text);
    find('#seeFrame').disabled=!point;
  }
  slider.oninput=()=>show(+slider.value);
  const chart=find('#chart');
  function pick(e){
    const pt=new DOMPoint(e.clientX,e.clientY).matrixTransform(chart.getScreenCTM().inverse());
    show(Math.max(0,Math.min(108,Math.round((pt.x-48)*108/396))));
  }
  chart.onpointerdown=e=>{chart.setPointerCapture(e.pointerId);pick(e)};
  chart.onpointermove=e=>{if(chart.hasPointerCapture(e.pointerId))pick(e)};
  find('#seeFrame').onclick=()=>jump(series[+slider.value].age);
  find('#nearest').textContent=valid.length===1?'只有现代位置可用，无法推算古纬度。':
    '共 '+valid.length+' 个有效时片。最接近赤道的样本在'+(nearest.age?' '+nearest.age+' Ma':'现代')+
    '，距赤道 '+(Math.abs(nearest.point[1])<.05?'不到 0.1':Math.abs(nearest.point[1]).toFixed(1))+'°。这只是采样点中的最小值。';
  show((540-(frameFor(ma)??540))/5);
}
