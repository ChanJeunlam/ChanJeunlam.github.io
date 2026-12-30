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
  function clip(row, label) {
    const card = node('article');
    const title = row.text || row.gloss || '文字待核对';
    card.append(node('strong', label ? label + ' · ' + title : title));
    if (row.gloss && row.gloss !== title) card.append(node('span', '普通话 · ' + row.gloss));
    card.append(node('small', [row.kind, row.id, row.ipa].filter(Boolean).join(' · ')));
    const audio = node('audio');
    audio.controls = true;
    audio.preload = 'none';
    audio.setAttribute('aria-label', title + '原声 ' + row.id);
    audio.src = base + row.id + '.wav';
    audio.addEventListener('play', () => {
      if (playing && playing !== audio) playing.pause();
      playing = audio;
    });
    audio.addEventListener('error', () => {
      const a = node('a', '音频未能载入，查看语保采录点');
      a.href = source;
      if (!card.querySelector('a')) card.append(a);
    });
    card.append(audio);
    return card;
  }
  class Library extends HTMLElement {
    async connectedCallback() {
      this.className = 'yubaoPanel';
      this.innerHTML = '<h1>语保原声</h1><p>广东湛江雷州 · 中国语言资源保护工程　<a href="' + source + '" target="_blank" rel="noopener">官方采录点 15F45 ↗</a></p><label>查找录音 <input type="search" placeholder="汉字、词语、读音或编号"></label> <label>类别 <select><option>全部</option><option>单字</option><option>词汇</option><option>例句</option></select></label><p role="status">正在读取目录…</p><div class="yubaoList"></div><div class="yubaoPager"></div>';
      const status = this.querySelector('[role=status]'), list = this.querySelector('.yubaoList');
      const pager = this.querySelector('.yubaoPager'), input = this.querySelector('input'), category = this.querySelector('select');
      let rows;
      try { rows = await load(); } catch { status.textContent = '目录加载失败，请刷新重试。'; return; }
      if (!this.isConnected) return;
      let page = 0;
      function draw() {
        const q = input.value.trim().toLowerCase();
        const hits = rows.filter(r => (category.value === '全部' || category.value === r.kind) &&
          [r.text,r.gloss,r.ipa,r.id].some(x => x.toLowerCase().includes(q)));
        const pages = Math.ceil(hits.length / 20);
        status.textContent = hits.length ? hits.length + ' 条录音 · 第 ' + (page+1) + ' / ' + pages + ' 页' : '没有匹配的录音';
        list.replaceChildren(...hits.slice(page*20,page*20+20).map(r => clip(r)));
        pager.replaceChildren();
        if (pages <= 1) return;
        for (const [name,delta] of [['上一页',-1],['下一页',1]]) {
          const b=node('button',name); b.disabled=page+delta<0||page+delta>=pages;
          b.onclick=()=>{page+=delta;draw();status.scrollIntoView({block:'center'});}; pager.append(b);
        }
      }
      input.oninput=category.onchange=()=>{page=0;draw();};draw();
    }
  }
  class Matches extends HTMLElement {
    async connectedCallback() {
      this.className='yubaoPanel';
      const line=this.getAttribute('line') || '';
      let rows;
      try {rows=await load();} catch {this.textContent='语保原声目录暂不可用';return;}
      if (!this.isConnected) return;
      const found=rows.filter(r=>r.text && line.includes(r.text)).sort((a,b)=>b.text.length-a.text.length);
      const seen=new Set(), clips=[];
      for (const r of found) {
        if (seen.has(r.text)) continue;
        seen.add(r.text);
        clips.push(clip(r,r.text===line?'整句原声':r.kind==='单字'?'句中单字':'句中词语'));
        if (clips.length===5) break;
      }
      this.replaceChildren(node('h4','语保原声对照'),...clips);
      if (!clips.length) this.append(node('small','这句话暂无匹配的语保字词录音。'));
    }
  }
  customElements.define('yubao-library',Library);
  customElements.define('yubao-matches',Matches);
})();
