// Ages of lower boundaries in Ma, in ascending order. ICS chart 2024/12.
// The broad view uses eons/eras while the magnified view uses periods.
export const periods=[
  [2.58,'第四纪','Quaternary','#937541'],[23.04,'新近纪','Neogene','#9e7e3a'],
  [66,'古近纪','Paleogene','#a66b3a'],[143.1,'白垩纪','Cretaceous','#58784a'],
  [201.4,'侏罗纪','Jurassic','#307e8c'],[251.902,'三叠纪','Triassic','#75517c'],
  [298.9,'二叠纪','Permian','#99504e'],[358.86,'石炭纪','Carboniferous','#366b68'],
  [419.62,'泥盆纪','Devonian','#886b42'],[443.1,'志留纪','Silurian','#527c78'],
  [486.85,'奥陶纪','Ordovician','#28685c'],[538.8,'寒武纪','Cambrian','#687649'],
  [635,'埃迪卡拉纪','Ediacaran','#5f6b60'],[720,'成冰纪','Cryogenian','#457392'],
  [1000,'拉伸纪','Tonian','#634f75'],[1600,'中元古代','Mesoproterozoic','#72536a'],
  [2500,'古元古代','Paleoproterozoic','#714c58'],[4031,'太古宙','Archean','#7f4c4e'],
  [4567,'冥古宙','Hadean','#83472e'],[4600,'地球形成','Accretion','#553431']
];
export const eras=[
  [66,'新生代','#bb8750'],[251.902,'中生代','#367685'],[538.8,'古生代','#427564'],
  [2500,'元古宙','#66557a'],[4031,'太古宙','#824d5a'],[4567,'冥古宙','#8f593a'],[4600,'形成期','#573d33']
];
export const periodAt=ma=>periods.find(row=>row[0]>=ma);
export const eraAt=ma=>eras.find(row=>row[0]>=ma);
export function ageText(ma){
  if(ma===0)return ['','现代'];
  const value=ma>=100?ma/100:ma*100;
  return [String(+value.toFixed(5)),ma>=100?'亿年前':'万年前'];
}
export function bands(max){
  let start=0;
  const rows=max===540?periods:eras;
  return rows.map(row=>{
    const [end,name]=row;
    const width=Math.max(0,Math.min(end,max)-start);
    start=end;
    return {width:100*width/max,name,color:row.at(-1)};
  }).filter(x=>x.width>0).reverse();
}
export function closestEvent(events,ma){
  return events.reduce((a,b)=>Math.abs(a.ma-ma)<=Math.abs(b.ma-ma)?a:b);
}
export function nextTime(ma,max,older){
  if(max===540){
    if(older)return Math.min(540,(Math.floor(ma/5)+1)*5);
    return Math.max(0,(Math.ceil(ma/5)-1)*5);
  }
  if(older)return Math.min(4600,(Math.floor(ma/25)+1)*25);
  return Math.max(0,(Math.ceil(ma/25)-1)*25);
}
