// Distances in Ma. The age of a fossil occurrence represents an interval.
export const chapters=['灭绝','火山','大陆','冰期','气候'];
export const chapterOf=e=>e.id==='petm'?'气候':e.category;
export function neighbors(route,row,events,life){
  const t=row.ma,items=[];
  if(route!=='climate'&&t<=66&&(t===0||t>=0.05)){
    const sample=Math.round(t*20)/20;
    items.push({route:'climate',ma:sample,label:'δ¹⁸O 采样',gap:Math.abs(t-sample)});
  }
  const byGap=(a,b)=>a.gap-b.gap||Math.abs(a.ma-t)-Math.abs(b.ma-t);
  const related=events.filter(e=>chapters.includes(chapterOf(e))&&chapterOf(e)!==route&&e.ma<=1800)
    .map(e=>({route:chapterOf(e),ma:e.ma,id:e.id,label:e.title,gap:Math.abs(t-e.ma)})).sort(byGap);
  items.push(...related.slice(0,2));
  const fossils=life.filter(f=>f.occ!==row.occ).map(f=>({
    route:'life',ma:f.ma,id:f.occ,label:f.name,
    gap:Math.max(0,t-f.older,f.younger-t),range:f.older+'–'+f.younger
  })).sort(byGap);
  return items.concat(fossils.slice(0,2));
}

export function lens(rows,index,width){
  const n=rows.length-1;
  const span=width?Math.min(n,Math.round(width*20)):n;
  const start=Math.max(0,Math.min(n-span,index-Math.floor(span/2)));
  const end=start+span;
  return {start,end,old:rows[start].ma,young:rows[end].ma};
}

// Select a record by its occurrence number, never by a coincident midpoint.
export function eventTarget(e,sites){
  if(e.id==='lgm'||e.id==='late-holocene')return {key:'ocean'};
  const route=chapterOf(e);
  if(chapters.includes(route)&&e.ma<=1800)return {key:'guide',route,id:e.id,age:e.ma};
  const occ=sites?.[e.id]?.find(s=>s.occ)?.occ;
  if(route==='生命'&&occ)return {key:'guide',route:'life',id:'occ:'+occ,age:e.ma};
  if(route==='地磁')return {key:'magnet'};
  if(route==='岩石')return {key:'rocks'};
  return null;
}

// Each observation window spans exactly two million years on the 50 kyr grid.
export const studies=[
  {age:56,label:'56 Ma · 极热事件',question:'负偏移集中在几次采样内？',reason:'升温会降低有孔虫方解石与水之间的氧同位素分馏。平滑曲线上的峰宽还受到采样间隔影响。'},
  {age:33.9,label:'33.9 Ma · 南极冰盖',question:'越过始新世末，曲线的背景值向哪个方向移动？',reason:'冰盖储存富含轻氧的水，海水相对富集重氧。深海降温也会让壳体的 δ¹⁸O 升高。'},
  {age:0.8,label:'0.8 Ma · 冰期旋回',question:'从左向右，峰谷间距和振幅怎样变化？',reason:'5 万年一步的序列会漏掉更快的波动。研究约 4 万年的旋回需要更密集的记录。'}
];
export function windowChange(rows,{start,end}){
  // Average the oldest and youngest five samples, avoiding a single peak.
  const mean=i=>rows.slice(i,i+5).reduce((s,r)=>s+r.value,0)/5;
  return {early:mean(start),late:mean(end-4)};
}

// Compare only actual samples. No temperature conversion or interpolation.
export function isotopeComparison(series,a,b){
  if(!series)return '';
  const pair=[a,b].map(age=>series[Math.round(age*20)]);
  if(pair[0]?.[0]!==a||pair[1]?.[0]!==b)return '';
  const [first,second]=pair.map(row=>row[1]);
  const delta=second-first;
  return 'CENOGRID S34 · 底栖 δ¹⁸O · 甲 '+first.toFixed(3)+'‰　乙 '+second.toFixed(3)+'‰　乙−甲 '+(delta>0?'+':'')+delta.toFixed(3)+'‰';
}
