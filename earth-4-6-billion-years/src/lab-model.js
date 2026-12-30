import {clamp,wrap} from './geo.js?v=60ab5997a8';
export function seaIndex(lon,lat){
  return clamp(Math.floor(90-lat),0,179)*360+Math.floor(wrap(lon)+180);
}
export function seaRead(db,lon,lat){
  const i=seaIndex(lon,lat);
  return ['SSTLGM','SSTLH','deltaSST'].map(key=>db[key][i]===-32768?null:db[key][i]/100);
}
export function polarity(ts,age){
  if(age<0||age>=ts.at(-1))return null;
  const i=ts.findIndex(x=>x>age)-1;
  return {i,normal:i%2===0,young:ts[i],old:ts[i+1]};
}
export const distance=(age,rate)=>age*rate*10;
export const modes=[
 ['climate','古气候','M2 9q3-3 6 0t6 0 6 0M2 14q3-3 6 0t6 0 6 0M2 19q3-3 6 0t6 0 6 0M10 5a3 3 0 1 1 6 0'],
 ['blocks','超级大陆','M2 8l10-5 10 5-10 5zM2 13l10 5 10-5M2 17l10 5 10-5'],
 ['life','生命演化','M12 22v-9M12 17Q1 17 2 7q10 0 10 10M12 13Q11 2 22 2q0 11-10 11'],
 ['magnet','地磁年表','M4 3v10a8 8 0 1 0 16 0V3h-5v10a3 3 0 0 1-6 0V3ZM4 8h5M15 8h5'],
 ['rocks','变质岩','M1 18l7-13 5 8 3-5 7 10ZM5 12l3 1 2-4M5 21h14'],
 ['film','电影视角','M3 4h18v16H3zM3 8h18M7 4v4m5-4v4m5-4v4M10 11l5 3-5 3z']
];
