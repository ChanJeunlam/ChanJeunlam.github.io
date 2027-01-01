// The PBDB snapshot links to occurrences, not to images of individual specimens.
const base='./data/photos/';
let cache;
async function catalog(){
  const read=async key=>(await fetch(base+key+'.json')).json();
  return cache??=Promise.all([read('credits'),read('genera')]).then(([photos,groups])=>{
    const index=new Map();
    for(const [key,names] of Object.entries(groups))for(const n of names)index.set(n,key);
    return {photos,index};
  }).catch(e=>{cache=null;throw e});
}
function el(tag,text){
  const node=document.createElement(tag);if(text)node.textContent=text;return node;
}
function external(url,text){
  const a=el('a',text);a.href=url;a.rel='noopener noreferrer';a.target='_blank';return a;
}
function credit(p){
  const small=el('small');small.append(external(p.url,p.author+' ↗'),' · ',p.terms?external(p.terms,p.license):p.license);
  return small;
}
function enlarge(key,p){
  const viewer=el('dialog'),close=el('button','关闭 ×'),image=el('img');
  viewer.className='photoViewer';image.src=base+key+'.jpg';image.alt=p.title;
  viewer.append(close,image,el('strong',p.label+' · '+p.kind),el('div',p.title),credit(p));
  close.onclick=()=>viewer.close();
  viewer.onclick=e=>{if(e.target===viewer)viewer.close()};
  viewer.onclose=()=>viewer.remove();document.body.append(viewer);viewer.showModal();
}
export function gallery(names,{compact=false,all=false}={}){
  const host=el('div');host.className='photoGallery'+(compact?' compact':'');
  catalog().then(({photos,index})=>{
    if(!host.isConnected)return;
    const choices=new Map();
    for(const name of all?Object.keys(photos):names){
      const genus=name.trim().split(/\s+/)[0];
      const key=Object.hasOwn(photos,genus)?genus:index.get(genus);
      if(key&&!choices.has(key))choices.set(key,genus);
    }
    const keys=[...choices.keys()];
    if(!keys.length){
      if(!compact&&names.length)host.append(el('small','暂无可核实的配图，可通过下方 PBDB 链接查阅记录。'));
      return;
    }
    let pos=0;
    const view=el('button'),image=el('img'),label=el('b'),desc=el('div'),note=el('small','类群参考图 · 非本次采集的原标本');
    const footer=el('div'),bar=el('div'),count=el('span');
    view.className='photoOpen';view.append(image,el('span','放大 ↗'));
    bar.className='photoNav';bar.append(label);
    const draw=()=>{
      const key=keys[pos],p=photos[key];
      image.src=base+key+'.jpg';image.alt=p.title;
      note.textContent=all?'类群参考图 · 来源见下方':key==='Scleractinia'?'同目参考图 · 非本次采集的原标本':'类群参考图 · 非本次采集的原标本';
      view.onclick=()=>enlarge(key,p);
      label.textContent=p.label+' · '+key;
      desc.textContent=p.kind+(all||key===choices.get(key)?'':'　/　'+choices.get(key)+' 所属类群');
      footer.replaceChildren(credit(p));count.textContent=(pos+1)+' / '+keys.length;
    };
    if(keys.length>1){
      for(const dir of [-1,1]){
        const btn=el('button',dir<0?'‹':'›');
        btn.setAttribute('aria-label',dir<0?'上一张参考图':'下一张参考图');
        btn.onclick=()=>{pos=(pos+dir+keys.length)%keys.length;draw()};
        bar.append(btn);if(dir<0)bar.append(count);
      }
    }
    if(compact)host.append(view,note,footer);
    else host.append(view,bar,desc,note,footer);
    draw();
  }).catch(()=>{host.textContent='参考图暂不可用'});
  return host;
}
