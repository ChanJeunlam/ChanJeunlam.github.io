function voiceWav(pcm){
  const bytes=new ArrayBuffer(44+pcm.byteLength),d=new DataView(bytes);
  const tag=(pos,s)=>[...s].forEach((c,i)=>d.setUint8(pos+i,c.charCodeAt(0)));
  tag(0,'RIFF');d.setUint32(4,36+pcm.byteLength,true);tag(8,'WAVE');tag(12,'fmt ');
  d.setUint32(16,16,true);d.setUint16(20,1,true);d.setUint16(22,1,true);d.setUint32(24,16000,true);
  d.setUint32(28,32000,true);d.setUint16(32,2,true);d.setUint16(34,16,true);tag(36,'data');d.setUint32(40,pcm.byteLength,true);
  new Int16Array(bytes,44).set(pcm);return new Blob([bytes],{type:'audio/wav'});
}
customElements.define('leizhou-tts',class extends HTMLElement{
  connectedCallback(){
    this.innerHTML=stageHeading('雷州话试读','输入字词或短句，查看字典读音，比较 V3 合成与字典规则拼读。')+
      '<section class="ttsForm"><label>输入文字<textarea maxlength="100" rows="2" placeholder="输入字词或短句"></textarea></label><div class="ttsSounds"></div><button type="button">▶ V3 合成</button> <button type="button" class="ruleVoice">▶ 字典规则拼读</button><p role="status"></p><div class="ttsOutput"></div></section>';
    const input=this.querySelector('textarea'),box=this.querySelector('.ttsSounds'),button=this.querySelector('button'),status=this.querySelector('[role=status]'),out=this.querySelector('.ttsOutput');
    const rule=this.querySelector('.ruleVoice');
    let groups=[];
    const clear=()=>{stopVoice();clearTimeout(this.timer);out.querySelector("audio")?.pause();this.worker?.terminate();this.worker=null;if(this.url)URL.revokeObjectURL(this.url);this.url=null;out.replaceChildren();status.textContent='';button.disabled=false};
    const refresh=()=>{
      clear();box.replaceChildren();groups=[];
      try{
        for(const phrase of input.value.trim().split(/[\s，。！？；、,.!?;]+/u).filter(Boolean)){
          const codes=reading(phrase),letters=Array.from(phrase);
          if(codes.length!==letters.length)throw Error('请输入有字典读音的汉字');
          const group=[];groups.push(group);
          letters.forEach((c,i)=>{
            const code=codes[i];if(!reader.ipa[code])throw Error('字典缺少「'+c+'」的读音');
            const label=document.createElement('label'),select=document.createElement('select');
            label.append(c);select.setAttribute('aria-label',c+'读音');
            for(const v of new Set([code,...(characters.get(c)?.sounds||[])])){
              if(reader.ipa[v])select.add(new Option(v+' · '+reader.ipa[v],v));
            }
            select.onchange=clear;label.append(select);box.append(label);group.push(select);
          });
        }
        rule.disabled=button.disabled=!groups.length;
      }catch(e){status.textContent=e.message;rule.disabled=button.disabled=true}
    };
    input.oninput=refresh;refresh();
    rule.onclick=()=>{
      if(rule.getAttribute('aria-pressed')==='true'){stopVoice();return}
      clear();
      playLines(groups.map(group=>group.map(select=>select.value)),rule);
    };
    button.onclick=()=>{
      stopVoice();
      const previous=out.querySelector('audio');
      const play=audio=>audio.play().catch(()=>{
        if(audio.isConnected)status.textContent='未能自动播放，请点击下方播放器的 ▶';
      });
      if(previous && !previous.error){previous.currentTime=0;play(previous);return}
      clear();button.disabled=true;status.textContent='正在加载语音模型…';
      const fail=msg=>{clearTimeout(this.timer);button.disabled=false;status.textContent=msg;this.worker?.terminate();this.worker=null};
      try{this.worker=new Worker('tts/worker.js?v=5')}
      catch{return fail('无法启动试读，请用系统浏览器打开后重试')}
      this.timer=setTimeout(()=>fail('生成超时，请检查网络后重试'),45000);
      this.worker.onerror=()=>fail('推理程序加载失败，请重试');
      this.worker.onmessage=({data})=>{
        if(data.stage==='ready'){status.textContent='正在生成语音…';return}
        clearTimeout(this.timer);
        if(data.error)return fail(data.error==='Failed to fetch'?'语音模型下载失败，请检查网络后重试':data.error);
        this.url=URL.createObjectURL(voiceWav(data.pcm));
        const audio=document.createElement('audio');
        audio.controls=true;audio.src=this.url;audio.setAttribute('controlslist','nodownload');
        out.replaceChildren(audio);
        this.worker.terminate();this.worker=null;
        audio.onerror=()=>{status.textContent='播放失败，请重新点击播放试读';};
        audio.onplaying=()=>{status.textContent='正在播放';};
        audio.onended=()=>{status.textContent='播放完毕，可再次播放';};
        status.textContent='已生成 · '+(data.pcm.length/16000).toFixed(2)+' 秒';button.disabled=false;play(audio);
      };
      this.worker.postMessage(groups.map(g=>g.map(s=>reader.ipa[s.value])));
    };
  }
  disconnectedCallback(){stopVoice();clearTimeout(this.timer);this.querySelector("audio")?.pause();this.worker?.terminate();if(this.url)URL.revokeObjectURL(this.url)}
});
