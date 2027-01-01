/* One-based controls, zero-based page callbacks shared by both catalogues. */
function renderCatalogPager(host,index,total,change){
  host.replaceChildren();
  host.hidden=total<2;
  if(host.hidden)return;
  const button=(text,disabled,click)=>{
    const b=document.createElement('button');b.type='button';b.textContent=text;b.disabled=disabled;b.onclick=click;return b;
  };
  const form=document.createElement('form');
  form.className='pageJump';
  const input=document.createElement('input');
  input.type='number';input.required=true;input.min=1;input.max=total;input.step=1;
  input.inputMode='numeric';input.enterKeyHint='go';input.value=index+1;
  input.setAttribute('aria-label','跳转页码，共'+total+'页');
  input.onfocus=()=>input.select();
  const submit=document.createElement('button');submit.type='submit';submit.textContent='跳转';
  form.append(input,document.createTextNode(' / '+total),submit);
  form.onsubmit=e=>{e.preventDefault();if(form.reportValidity())change(input.valueAsNumber-1)};
  host.append(button('上一页',index===0,()=>change(index-1)),form,button('下一页',index===total-1,()=>change(index+1)));
}
