// Limit the number of decoded strips, not just the number of network requests.
export function stripFor(key){
  const match=typeof key==='string'&&/^lab\/cao\/(\d+)\.webp$/.exec(key);
  if(typeof key!=='number'&&!match)return null;
  const i=match?Number(match[1])/20:key/5;
  return {url:'./data/playback/'+(match?'cao':'map')+'-'+Math.floor(i/8)+'.webp',row:i%8};
}

function readImage(url){
  return new Promise((resolve,reject)=>{
    const img=new Image();
    const timeout=setTimeout(()=>{
      img.onload=img.onerror=null;
      img.removeAttribute('src');
      reject(Error('地图读取超时'));
    },6500);
    img.onload=()=>{clearTimeout(timeout);resolve(img)};
    img.onerror=()=>{clearTimeout(timeout);reject(Error('地图下载失败'))};
    img.fetchPriority='high';
    img.src=url;
  });
}

function cache(limit){
  const entries=new Map();
  return url=>{
    let task=entries.get(url);
    if(task)entries.delete(url);
    else{
      task=readImage(url);
      task.catch(()=>{if(entries.get(url)===task)entries.delete(url)});
    }
    entries.set(url,task);
    if(entries.size>limit)entries.delete(entries.keys().next().value);
    return task;
  };
}

// Run a second route if the first fails or is taking too long. Failure of
// either request alone must not discard the other, possibly successful, one.
function fallback(primary,alternate,delayMs=900){
  return new Promise((resolve,reject)=>{
    let started=false,failures=0;
    const done=value=>{clearTimeout(delay);resolve(value)};
    const fail=error=>{if(++failures===2)reject(error);else start()};
    function start(){
      if(started)return;
      started=true;
      alternate().then(done,fail);
    }
    const delay=setTimeout(start,delayMs);
    primary().then(done,fail);
  });
}

export function terrain(){
  const strips=cache(3),images=cache(5);
  const full=key=>images(typeof key==='number'?'./data/maps/'+key+'.webp':'./data/'+key);
  function warm(key){
    const spec=stripFor(key);
    if(spec)strips(spec.url).catch(()=>{});
  }
  async function load(key,moving){
    const spec=stripFor(key);
    if(!spec)return full(key);
    const preview=async()=>{
      const sheet=await strips(spec.url);
      const canvas=document.createElement('canvas');
      canvas.width=1024;canvas.height=512;
      canvas.getContext('2d').drawImage(sheet,0,spec.row*512,1024,512,0,0,1024,512);
      return canvas;
    };
    const original=()=>full(key);
    return moving?fallback(preview,original,1800):fallback(original,preview);
  }
  return {warm,load,full};
}
