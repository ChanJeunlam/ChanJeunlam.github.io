// Public PBDB snapshots are gzip files with a neutral extension. Some hosts
// transparently decompress them, so inspect the magic bytes before decoding.
const cache=new Map();
export function getChunk(key){
  if(!cache.has(key)){
    const request=(async()=>{
      const response=await fetch('./data/catalog/'+key+'.bin');
      if(!response.ok)throw new Error('采集资料读取失败');
      let bytes=await response.arrayBuffer();
      if(new Uint8Array(bytes)[0]===31){
        if(!globalThis.DecompressionStream&&globalThis.inflateCatalog){
          bytes=globalThis.inflateCatalog(new Uint8Array(bytes)).slice().buffer;
        }else{
          const stream=new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'));
          bytes=await new Response(stream).arrayBuffer();
        }
      }
      return key==='places'?new DataView(bytes):JSON.parse(new TextDecoder().decode(bytes));
    })().catch(err=>{cache.delete(key);throw err});
    if(cache.size>8)cache.delete(cache.keys().next().value);
    cache.set(key,request);
  }
  return cache.get(key);
}
export function record(table,p){
  const u=n=>table.getUint32(p+n,true), f=n=>table.getFloat32(p+n,true);
  return {id:u(0),end:f(4),start:f(8),count:u(12),lon:table.getInt16(p+16,true)/2,
    lat:table.getInt16(p+18,true)/2,plate:u(20),oldest:f(24),youngest:f(28)};
}
export function query(table,lo,hi,strict=false){
  const rows=[];
  let count=0;
  for(let p=0;p<table.byteLength;p+=32){
    const min=table.getFloat32(p+4,true),max=table.getFloat32(p+8,true);
    // Positive-duration overlap excludes records merely touching a stage boundary.
    const eps=Math.max(1,hi)*6e-8;
    if(strict ? (min<lo-eps||max>hi+eps) :
      min===max ? (min<lo-eps||max>hi+eps) : (min>=hi-eps||max<=lo+eps))continue;
    rows.push(p);
    count+=table.getUint32(p+12,true);
  }
  return {count,rows};
}
export const num=n=>n.toLocaleString('zh-CN');
export const fmt=n=>String(+n.toFixed(n>=1000?3:n>=10?4:6));
export function findPeriod(t,periods){
  const i=periods.findIndex(d=>t<=d[0]);
  return [i?periods[i-1][0]:0,periods[i][0]];
}
export function limits(center,width,max){
  width=Math.min(max,Math.max(.001,width));
  const start=Math.max(0,Math.min(max-width,center-width/2));
  return [start,start+width];
}
export function coordRange(t,lo,hi){return Math.max(0,Math.min(1,(hi-t)/(hi-lo)))}

// The PBDB accepted name often starts with a genus, but it can also identify a
// higher rank. Match the spelling, never infer descendants from the name.
export function matchTaxa(chunk,prefix){
  const counts=new Map();
  for(const [name,pairs] of Object.entries(chunk)){
    if(!name.startsWith(prefix))continue;
    for(let i=0;i<pairs.length;i+=2){
      const id=pairs[i];
      counts.set(id,(counts.get(id)||0)+pairs[i+1]);
    }
  }
  return counts;
}
export function filterTaxa(table,results,counts){
  if(!counts||!results)return results;
  let count=0;
  const rows=results.rows.filter(p=>{
    const n=counts.get(table.getUint32(p,true));
    if(n)count+=n;
    return !!n;
  });
  return {rows,count};
}

// Place the full occurrence weight in each intersected bin, via prefix sums.
// One collection can overlap several bins. The bars are not additive.
export function histogram(table,lo,hi,n){
  const changes=new Int32Array(n+1),scale=n/(hi-lo);
  for(let p=0;p<table.byteLength;p+=32){
    const a=table.getFloat32(p+4,true),b=table.getFloat32(p+8,true);
    if(b<lo||a>hi)continue;
    const eps=Math.max(1,hi)*6e-8;
    const left=Math.max(0,Math.floor((hi-b+eps)*scale));
    const right=Math.min(n,Math.ceil((hi-a-eps)*scale));
    const weight=table.getUint32(p+12,true);
    if(a===b){
      const i=Math.min(n-1,left);changes[i]+=weight;changes[i+1]-=weight;
    }else if(right>left){
      changes[left]+=weight;changes[right]-=weight;
    }
  }
  for(let i=1;i<n;i++)changes[i]+=changes[i-1];
  return changes.slice(0,n);
}
