let model;
const N=512, H=128, rate=16000;
const windowFn=Float64Array.from({length:N},(_,i)=>.5-.5*Math.cos(2*Math.PI*i/N));
async function load(){
  const fetchOK=async path=>{const r=await fetch(path);if(!r.ok)throw Error('模型下载失败');return r};
  const meta=await (await fetchOK('model.json')).json();
  const raw=new Float32Array(await (await fetchOK(meta.file)).arrayBuffer());
  const w={};for(const [key,[start,size]] of Object.entries(meta.tensors))w[key]=raw.subarray(start,start+size);
  return {w,v:meta.vocab};
}
function linear(x,w,b){
  return Array.from(b,(bias,i)=>{let sum=bias;for(let j=0;j<x.length;j++)sum+=w[i*x.length+j]*x[j];return sum});
}
const silu=x=>x/(1+Math.exp(-x));
function parse(ipa){
  const m=ipa.match(/^(.+?)([˩˨˧˦˥]+)$/u);
  if(!m)throw Error('缺少网站 IPA');
  const phones=m[1].match(/tsʰ|ts|[ptk]ʰ|./gu);
  const digits=Array.from(m[2],c=>'˩˨˧˦˥'.indexOf(c)+1);
  return {phones,tone:[digits[0],(digits[Math.floor((digits.length-1)/2)]+digits[Math.ceil((digits.length-1)/2)])/2,digits.at(-1)].map(x=>x/5)};
}
function predict(group,{w,v}){
  const seq=group.map(parse);
  return seq.map(({phones,tone},i)=>{
    if(phones.some(p=>!v[p]))throw Error('训练未覆盖音段 '+phones.filter(p=>!v[p]).join(' '));
    const onset=phones.length>1 && 'b p t k ts tsʰ tʰ pʰ kʰ h s l n m ŋ ʔ z'.split(' ').includes(phones[0]);
    const rhyme=phones.slice(onset?1:0);
    const keys=[onset?phones[0]:'Ø',...[...rhyme,'_','_','_','_','_'].slice(0,5),rhyme.join('/'),seq[i-1]?.phones.at(-1)||'^',seq[i+1]?.phones[0]||'$'];
    const x=keys.flatMap(k=>Array.from(w['emb.weight'].subarray((v[k]||0)*16,((v[k]||0)+1)*16)));
    x.push(...tone,seq[i-1]?.tone[2]||0,seq[i+1]?.tone[0]||0,i/Math.max(1,seq.length-1),Math.min(1,Math.log2(seq.length)/4),+(i===0),+(i===seq.length-1));
    let h=linear(x,w['enc.0.weight'],w['enc.0.bias']);
    const mean=h.reduce((a,b)=>a+b)/h.length,sd=Math.sqrt(h.reduce((a,b)=>a+(b-mean)**2,0)/h.length+1e-5);
    h=h.map((y,j)=>silu((y-mean)/sd*w['enc.1.weight'][j]+w['enc.1.bias'][j]));
    h=linear(h,w['enc.4.weight'],w['enc.4.bias']).map(silu);
    return linear(h,w['out.weight'],w['out.bias']).map((y,j)=>y*w.sd[j]+w.mu[j]);
  });
}
// Radix-2 FFT for the 512-sample minimum-phase source/filter vocoder.
function fft(r,i,inverse=false){
  for(let a=1,b=0;a<N;a++){let k=N>>1;for(;b&k;k>>=1)b^=k;b^=k;if(a<b){[r[a],r[b]]=[r[b],r[a]];[i[a],i[b]]=[i[b],i[a]]}}
  for(let len=2;len<=N;len*=2){
    const theta=(inverse?2:-2)*Math.PI/len, cs=Math.cos(theta),sn=Math.sin(theta);
    for(let a=0;a<N;a+=len){let wr=1,wi=0;for(let j=a;j<a+len/2;j++){
      const k=j+len/2,tr=r[k]*wr-i[k]*wi,ti=r[k]*wi+i[k]*wr;
      r[k]=r[j]-tr;i[k]=i[j]-ti;r[j]+=tr;i[j]+=ti;
      [wr,wi]=[wr*cs-wi*sn,wr*sn+wi*cs];
    }}
  }
  if(inverse)for(let k=0;k<N;k++){r[k]/=N;i[k]/=N}
}
const clip=(v,a,b)=>Math.min(b,Math.max(a,v));
function render(params){
  const frames=[];
  for(const y of params){
    const n=clip(Math.round(Math.exp(clip(y.at(-1),-3,1))*rate/H),8,160);
    for(let i=0;i<n;i++){
      const pos=clip((i+.5)*20/n-.5,0,19),j=Math.floor(pos),k=Math.ceil(pos);
      frames.push(Array.from({length:50},(_,b)=>y[j*50+b]+(pos-j)*(y[k*50+b]-y[j*50+b])));
    }
  }
  const len=(frames.length-1)*H,src=new Float64Array(len),out=new Float64Array(len),norm=new Float64Array(len);
  let phase=0,seed=45;
  function random(){seed=(Math.imul(1664525,seed)+1013904223)>>>0;return (seed+.5)/4294967296}
  for(let n=0;n<len;n++){
    const j=Math.floor(n/H),a=n/H-j,f=frames[j],g=frames[j+1];
    const pitch=clip(Math.exp(f[48]+a*(g[48]-f[48])),70,320),voice=clip((f[49]+a*(g[49]-f[49])-.2)/.6,0,1);
    phase+=pitch/rate;const pulse=phase>=1?Math.sqrt(rate/pitch):0;phase%=1;
    src[n]=pulse*Math.sqrt(voice)+Math.sqrt(-2*Math.log(random()))*Math.cos(2*Math.PI*random())*Math.sqrt(1-voice);
  }
  const hz=Array.from({length:48},(_,i)=>650*Math.expm1(i*Math.log1p(8000/650)/47));
  frames.forEach((f,j)=>{
    const r=new Float64Array(N),im=new Float64Array(N),env=new Float64Array(N),ci=new Float64Array(N),amp=[];
    for(let k=0;k<N;k++){let n=j*H+k-256;if(n<0)n=-n;if(n>=len)n=2*len-n-2;r[k]=src[n]*windowFn[k]}
    fft(r,im);
    let band=0;
    for(let k=0;k<=256;k++){
      const freq=k*rate/N;while(band<46&&hz[band+1]<freq)band++;
      const db=f[band]+(f[band+1]-f[band])*(freq-hz[band])/(hz[band+1]-hz[band]);
      env[k]=Math.log(Math.max(.002,Math.exp(clip(db,-5,6))-.015));if(k)env[N-k]=env[k];
      amp[k]=r[k]**2+im[k]**2;
    }
    fft(env,ci,true);ci.fill(0);for(let k=1;k<256;k++)env[k]*=2;env.fill(0,257);fft(env,ci);
    for(let k=0;k<=256;k++){
      let power=0;for(let d=-6;d<=6;d++)power+=amp[clip(k+d,0,256)];
      const gain=Math.exp(env[k])/Math.max(.05,Math.sqrt(power/13)),c=Math.cos(ci[k]),s=Math.sin(ci[k]);
      [r[k],im[k]]=[gain*(r[k]*c-im[k]*s),gain*(im[k]*c+r[k]*s)];
      if(k&&k<256){r[N-k]=r[k];im[N-k]=-im[k]}
    }
    fft(r,im,true);for(let k=0;k<N;k++){const n=j*H+k-256;if(n>=0&&n<len){out[n]+=r[k]*windowFn[k];norm[n]+=windowFn[k]**2}}
  });
  let mean=0,peak=.01;for(let n=0;n<len;n++){out[n]/=norm[n];mean+=out[n]/len}
  for(let n=0;n<len;n++){out[n]=(out[n]-mean)*Math.min(1,n/79,(len-1-n)/79);peak=Math.max(peak,Math.abs(out[n]))}
  return Int16Array.from(out,v=>v*23500/peak);
}
onmessage=async({data})=>{try{
  model ||= await load();
  postMessage({stage:"ready"});
  const segments=data.map(group=>render(predict(group,model)));
  const result=new Int16Array(segments.reduce((n,s)=>n+s.length,0)+2000*(segments.length-1));
  let offset=0;for(const s of segments){result.set(s,offset);offset+=s.length+2000}
  postMessage({pcm:result},[result.buffer]);
}catch(e){postMessage({error:e.message})}};
