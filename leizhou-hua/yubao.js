/* 中国语言资源保护工程 · 广东湛江雷州 15F45 */
(() => {
  const source = 'https://zhongguoyuyan.cn/point/15F45';
  const base = 'https://chanjeunlam.github.io/leizhou-hua/yubao-audio/';
  let catalog, playing;
  function load() {
    if (!catalog) catalog = fetch('yubao.json?v=15F45-1').then(r => {
      if (!r.ok) throw Error('目录加载失败');
      return r.json();
    }).catch(e => { catalog = undefined; throw e; });
    return catalog;
  }
  function node(tag, text) {
    const el = document.createElement(tag);
    if (text) el.textContent = text;
    return el;
  }
  let entries;
  function dictionary(){
    if(!entries) entries=new Map(words.map(w=>[w.word,w]));
    return entries;
  }
  function clip(row, label) {
    const card = node('article');
    const marked=/[=#]/.test(row.text);
    const title=(marked ? row.gloss : row.text) || row.gloss || row.text || '文字待核对';
    card.append(node('strong',label ? label+' · '+title : title));
    // Use the same dictionary codes and IPA table as the dictionary detail view.
    const word=row.text || (row.kind==='单字' ? row.gloss : '');
    const exact=word && !marked ? dictionary().get(word)?.sounds : null;
    const inferred=!exact?.length && !marked && word ? reading(word) : [];
    const sounds=exact?.length ? exact : inferred.length && inferred.every(code=>reader.ipa[code]) ? [inferred.join(' ')] : [];
    for(const sound of sounds){
      const ipa=sound.split(' ').map(code=>reader.ipa[code]);
      if(!ipa.every(Boolean))continue;
      const line=node('div');line.className='ybPron';
      line.append(node('small',exact?.length?'字典读音':'字典推读'),node('em',sound),node('span',ipa.join(' ')));
      card.append(line);
    }
    if(marked && !row.text.includes('#')) card.append(node('span','记音用字 · '+row.text.replaceAll('=','')));
    if(row.gloss && row.gloss!==title)card.append(node('span','普通话 · '+row.gloss));
    if(row.ipa || marked){
      const details=node('details');
      details.append(node('summary','采录标注'));
      if(row.text)details.append(node('p','方言转写 · '+row.text));
      if(row.ipa)details.append(node('p','语保记音 · '+row.ipa.replace(/(\d+)(?=[^\d\s，。？！,.!?])/gu,'$1 ')));
      card.append(details);
    }
    const button=node('button','▶ 听原声');
    button.type='button';
    button.onclick=()=>{
      if(playing){playing.pause();playing.remove();}
      const audio=node('audio');playing=audio;
      audio.controls=true;audio.src=base+row.id+'.wav';
      audio.setAttribute('aria-label',title+'原声');
      card.append(audio);audio.play().catch(()=>{});
    };
    card.append(button);
    return card;
  }
  class Library extends HTMLElement {
    async connectedCallback() {
      this.className = 'yubaoPanel';
      this.innerHTML = stageHeading('语保原声','广东湛江雷州 · 中国语言资源保护工程')+
        '<section class="ybShelf"><div class="ybSearch"><input aria-label="搜索录音" type="search" placeholder="搜索汉字、词语或拼音"><a href="'+source+'" target="_blank" rel="noopener">官方采录点 ↗</a></div><div class="ybTabs" role="group" aria-label="录音分类"></div><p role="status">正在读取目录…</p><div class="yubaoList"></div><div class="yubaoPager catalogPager"></div></section>';
      const status = this.querySelector('[role=status]'), list = this.querySelector('.yubaoList');
      const pager = this.querySelector('.yubaoPager'), input = this.querySelector('input');
      let category='全部';
      let rows;
      try { rows = await load(); } catch { status.textContent = '目录加载失败，请刷新重试。'; return; }
      if (!this.isConnected) return;
      let page = 0;
      function draw() {
        const q = input.value.trim().toLowerCase();
        const hits = rows.filter(r => (category === '全部' || category === r.kind) &&
          [r.text,r.gloss,r.ipa,r.id,...(dictionary().get(r.text)?.sounds || [])].some(x => x.toLowerCase().includes(q)));
        const pages = Math.ceil(hits.length / 20);
        status.textContent = hits.length ? hits.length + ' 条录音 · 第 ' + (page+1) + ' / ' + pages + ' 页' : '没有匹配的录音';
        if(playing && list.contains(playing)) playing.pause();
        list.replaceChildren(...hits.slice(page*20,page*20+20).map(r => clip(r)));
        renderCatalogPager(pager,page,pages,target=>{
          page=target;draw();status.scrollIntoView({block:'center'});
        });
      }
      for(const name of ['全部','单字','词汇','例句']){
        const button=node('button',name+' · '+rows.filter(r=>name==='全部'||r.kind===name).length);
        button.setAttribute('aria-pressed',String(category===name));
        button.onclick=()=>{category=name;page=0;for(const b of this.querySelectorAll('.ybTabs button'))b.setAttribute('aria-pressed',String(b===button));draw();};
        this.querySelector('.ybTabs').append(button);
      }
      input.oninput=()=>{page=0;draw();};draw();
    }
  }
  class Matches extends HTMLElement {
    async connectedCallback() {
      this.className='yubaoPanel';
      const line=this.getAttribute('line') || '';
      let rows;
      try {rows=await load();} catch {this.textContent='语保原声目录暂不可用';return;}
      if (!this.isConnected) return;
      const clean=s=>s.replace(/[，。！？、,.!?\s]/gu,'');
      const phrase=clean(line);
      const rank={'例句':0,'词汇':1,'单字':2};
      const found=rows.filter(r=>r.text && !/[=#]/.test(r.text) && clean(r.text) && phrase.includes(clean(r.text))).sort((a,b)=>clean(b.text).length-clean(a.text).length || rank[a.kind]-rank[b.kind]);
      const seen=new Set(), clips=[];
      for (const r of found) {
        if (seen.has(r.text)) continue;
        seen.add(r.text);
        clips.push(clip(r,clean(r.text)===phrase && r.kind==='例句'?'整句原声':r.kind==='单字'?'句中单字':'句中词语'));
        if (clips.length===5) break;
      }
      this.replaceChildren(node('h4','语保原声对照'),...clips);
      if (!clips.length) this.append(node('small','这句话暂无匹配的语保字词录音。'));
    }
  }
  customElements.define('yubao-library',Library);
  customElements.define('yubao-matches',Matches);
})();
