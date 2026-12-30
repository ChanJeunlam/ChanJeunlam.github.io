import {project,reconstruct} from './geo.js?v=60ab5997a8';

export const clades={
  Dinosauria:{name:'恐龙类',age:200,description:'中生代恐龙类记录，包括部分鸟类'},
  Trilobita:{name:'三叶虫',age:450,description:'古生代海洋中的节肢动物'},
  Mammuthus:{name:'猛犸象',age:.021,description:'以末次冰盛期为入口，使用现代地形作参照'}
};

// The temporal aperture is centred on the requested age (not the map age).
// In the Quaternary use a narrow window of ±1,000 yr instead of ±2.5 Myr.
export function windowAt(ma){
  const radius=ma<2.58 ? .001 : 2.5;
  return [Math.max(0,ma-radius),Math.min(540,ma+radius)];
}
export function occurrences(group,ma,frame,db){
  if(!group||frame===null)return [];
  const [young,old]=windowAt(ma);
  const list=[];
  for(const row of group){
    if(row.end>old||row.start<young)continue;
    const coords=reconstruct(row,frame,db);
    if(coords)list.push({row,coords});
  }
  return list;
}
// Project only visible points. Thin crowded symbols in screen space without removing records.
export function visiblePoints(points,camera,diameter){
  const bins=[],radius=diameter/2;
  for(const obj of points){
    const [a,b,z]=project(obj.coords,camera.lon,camera.lat);
    if(z<.08)continue;
    const x=(a+1)*radius,y=(1-b)*radius;
    // Check true separation, including neighbours just across a grid boundary.
    const near=bins.find(bin=>(bin.x-x)**2+(bin.y-y)**2<18**2);
    if(near)near.items.push(obj);
    else bins.push({x,y,items:[obj]});
  }
  return bins;
}
