const $ = (s) => document.querySelector(s),
  body = $("#body"),
  modal = $("dialog");
// 保留历史路由编号与本机数据。共建、助手暂不开放入口。
const pages = ["字典", "组句", "诗词", "学习", null, null, "收藏", "听原声", "雷州文化"];
let page = 0,
  query = "",
  saved = read("saved", []),
  speaker = 0,
  order = "lei",
  kind = "全部",
  initial = "",
  offset = 0,
  verseType = "全部",
  poemQuery = "",
  poemOffset = 0;
const pageSize = 36,
  poemSize = 12;
const bottle = (s) =>
  String(s)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
const btn = (label, fn, active = false) =>
  '<button type="button" class="' +
  (active ? "on" : "") +
  '" onclick="' +
  fn +
  '">' +
  label +
  "</button>";
const searchIcon =
  '<svg viewBox="0 0 24 24" width="21" height="21" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="10" cy="10" r="7"/><path d="m15 15 6 6"/></svg>';
const count = (n) => n.toLocaleString("en-US");
const poemCounts = Object.fromEntries(
  ["唐诗", "宋词", "宋诗"].map((k) => [
    k,
    anthology.filter((a) => a[3] === k).length,
  ]),
);
const originStat = words.filter((w) => w.kind === "单字" && w.py).length;
function hero() {
  return `<section id="hero"><div class="landscape"></div><small>雷州半岛　·　乡音手册</small><h1>雷州话字典</h1>
 <p>${count(characters.size)} 个单字（${count(voicedCount)} 个有读音）　${count(words.length - characters.size)} 个词组　${count(anthology.length)} 首诗词</p>
 <div class="searchbar">${searchIcon}<input id="search" type="search" aria-label="查词" placeholder="查字词、雷州拼音或普通话拼音" autocomplete="off" maxlength="120"><button class="action" onclick="runSearch()">查字</button></div>
 <div class="quick"><button onclick="toneSheet()">同音异调表</button> 试一试 ${["爸", "食饭", "汝好", "雷州市", "静夜思"].map((s) => btn(s, "searchFor('" + s + "')")).join("")}</div></section>`;
}
let cultureRequestSerial = 0;
const cultureScripts = new Map();
function loadCultureScript(src) {
  if(cultureScripts.has(src)) return cultureScripts.get(src);
  const task=new Promise((resolve,reject)=>{
    const script=document.createElement("script");script.src=src;script.async=true;
    script.onload=resolve;script.onerror=()=>{script.remove();reject(new Error("无法加载 "+src));};
    document.head.append(script);
  }).catch(error=>{cultureScripts.delete(src);throw error;});
  cultureScripts.set(src,task);return task;
}
async function ensureCultureUI(){await loadCultureScript("culture.js?v=2026122007");}
let cultureFullTask=null;
function cultureCache(mode,key,value){
 return new Promise(resolve=>{
  if(!window.indexedDB)return resolve(null);
  const req=indexedDB.open("lei-culture-cache",1);
  req.onupgradeneeded=()=>req.result.createObjectStore("files");
  req.onerror=()=>resolve(null);
  req.onsuccess=()=>{const db=req.result;try{const tx=db.transaction("files",mode==="get"?"readonly":"readwrite");const store=tx.objectStore("files");const op=mode==="get"?store.get(key):store.put(value,key);tx.oncomplete=()=>{db.close();resolve(op.result??null)};tx.onerror=tx.onabort=()=>{db.close();resolve(null)};}catch{db.close();resolve(null)}};
 });
}
async function cultureAsset(url,parse){
 const cached=await Promise.race([cultureCache("get",url),new Promise(r=>setTimeout(()=>r(null),300))]);
 if(cached)return cached;
 const res=await fetch(url);if(!res.ok)throw Error("HTTP "+res.status);
 const data=parse(await res.text());cultureCache("put",url,data);return data;
}
async function fullCulture(){
 const fallback={main:"culture-data.js?v=2026122018",extras:[0,250,500,750].map(n=>"culture-extra-"+n+".js?v=131"),covers:"culture-covers.js?v=2026122018"};
 let m=fallback;try{const r=await fetch("culture-manifest.json",{cache:"no-cache",signal:AbortSignal.timeout(2500)});if(r.ok)m=await r.json()}catch{}
 const main=await cultureAsset(m.main,s=>JSON.parse(s.replace(/^window\.CULTURE_DATA\s*=\s*/,"").trim().replace(/;$/,"")));
 const jobs=await Promise.allSettled([...m.extras.map(url=>cultureAsset(url,s=>JSON.parse(s.slice(s.indexOf("=[")+1).trim().replace(/;$/,"")))),cultureAsset(m.covers,s=>JSON.parse(s.replace(/^window\.CULTURE_COVERS\s*=\s*/,"").trim().replace(/;$/,"")))]);
 const known=new Set(main.items.map(x=>x.url.replace(/\/$/,"")));
 for(const j of jobs.slice(0,-1))if(j.status==="fulfilled")for(const x of j.value){const k=x.url.replace(/\/$/,"");if(!known.has(k)){known.add(k);main.items.push(x)}}
 const cover=jobs[jobs.length-1];if(cover.status==="fulfilled")window.CULTURE_COVERS=cover.value;
 return {data:main,complete:jobs.every(j=>j.status==="fulfilled")};
}
async function openFreshCulture(){
 const serial=++cultureRequestSerial,active=()=>serial===cultureRequestSerial&&page===8;
 window.closeCulture?.();body.textContent="正在读取文化目录…";
 const ui=ensureCultureUI();let rendered=false;
 function paint(data,complete){if(!active())return;const state=rendered?window.captureCultureState?.():null;window.closeCulture?.();window.CULTURE_DATA=data;window.showCulture(body);if(state)window.restoreCultureState?.(state);rendered=true;const status=body.querySelector(".culture-heading p");if(status&&!complete)status.textContent="已显示 "+data.items.length+" 条 · 完整目录后台加载中（筛选结果暂不完整）";}
 if(!cultureFullTask)cultureFullTask=fullCulture().then(r=>{if(!r.complete)cultureFullTask=null;return r},e=>{cultureFullTask=null;throw e});
 const full=cultureFullTask;
 try{
  await ui;if(!active())return;
  const first=loadCultureScript("culture-first.js?v=2026122018").then(()=>window.CULTURE_FIRST);
  const winner=await Promise.race([first.then(data=>({data,complete:false})),full]);paint(winner.data,winner.complete);
  if(!winner.complete){const result=await full;paint(result.data,result.complete);if(!result.complete&&active()){const status=body.querySelector(".culture-heading p");if(status)status.textContent="部分扩展目录未加载 · 重新进入可重试";}}
 }catch(e){try{const result=await full;await ui;paint(result.data,result.complete)}catch{if(active()){if(!rendered)body.textContent="文化目录加载失败，请重新进入重试。";else{const status=body.querySelector(".culture-heading p");if(status)status.textContent="完整目录暂不可用，当前显示首屏资源。";}}}}
}
function render(n) {
  leavePractice();
  stopVoice();
  if (page === 8 && n !== 8 && typeof window.closeCulture === "function") window.closeCulture();
  page = n;
  // Same homepage; hash is only a bookmark, never a new page.
  if (n === 7 && !manageAudio && location.hash!=="#listen") history.replaceState(null,"","#listen");
  else if (n !== 7 && n!==8 && n!==9 && location.hash==="#listen") history.replaceState(null,"",location.pathname+location.search);
  if (n === 8 && location.hash !== "#culture") history.replaceState(null, "", "#culture");
  else if (n === 9 && !historyHashes.includes(location.hash)) history.replaceState(null, "", "#history");
  else if (n !== 8 && n !== 9 && ["#culture",...historyHashes].includes(location.hash)) history.replaceState(null, "", location.pathname + location.search);
  const navIcons = {"0":"<path d=\"M12 6v15M3 4h5a4 4 0 0 1 4 4 4 4 0 0 1 4-4h5v15h-5a4 4 0 0 0-4 2 4 4 0 0 0-4-2H3z\"/>","1":"<path d=\"M4 4h16v12H9l-5 4zM8 8h8M8 12h5\"/>","2":"<path d=\"M5 3h14v18H5zM8 7h8M8 11h8M8 15h5\"/>","7":"<path d=\"M3 14v-3a9 9 0 0 1 18 0v3M3 13h4v7H5a2 2 0 0 1-2-2zM21 13h-4v7h2a2 2 0 0 0 2-2z\"/>","8":"<path d=\"M3 9l9-6 9 6M5 10v9M10 10v9M14 10v9M19 10v9M3 21h18\"/>","9":"<circle cx=\"12\" cy=\"12\" r=\"9\"/><path d=\"M12 7v5l4 2\"/>"};
  $("nav").innerHTML = [0, 10, 7, 11, 1, 2, 8, 9].map(i => `<button type="button" class="mainNavItem ${n === i ? "on" : ""}" aria-current="${n === i ? "page" : "false"}" onclick="navigateMain(${i})"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${navIcons[i] || navIcons[7]}</svg><span>${i === 9 ? "雷州历史" : i === 10 ? "语保原声" : i === 11 ? "试读" : pages[i]}</span></button>`).join("");
  if (n === 9) { body.replaceChildren(document.getElementById(historyHashes.includes(location.hash) && location.hash!=="#history" ? location.hash.slice(9)+"Template" : "historyTemplate").content.cloneNode(true)); window.scrollTo(0,0); return; }
  if (n === 11) { body.replaceChildren(document.createElement("leizhou-tts")); return; }
  if (n === 10) { body.replaceChildren(document.createElement("yubao-library")); return; }
  if (n === 8) return openFreshCulture();
  if (n === 7) return lessonHome();
  if (n === 1) return sentence(speaker);
  if (n === 2) return poems();
  if (n === 3) return study();
  if (n === 4) return community();
  if (n === 5) return assistant();
  body.innerHTML =
    (!n ? hero() + learningPath() + '<div id="cuePanel"></div><div id="filters"></div>' : "") +
    '<div id="list"></div>';
  if (!n) {
    const s = $("#search");
    s.value = query;
    s.oninput = () => {
      query = s.value;
      initial = "";
      kind = "全部";
      offset = 0;
      list();
    };
    s.onkeydown = (e) => {
      if (e.key === "Enter" && !e.isComposing) runSearch();
    };
  }
  list();
}
function runSearch() {
  const value = $("#search").value.trim();
  searchFor(value);
  const exact = indexByText.get(canonical(value === "吃饭" ? "食饭" : value));
  if (exact) detail(exact.id);
}
function searchFor(t) {
  if (page) render(0);
  $("#search").value = t;
  $("#search").oninput();
}
function choose(setting, v) {
  if (setting === "kind") kind = v;
  if (setting === "order") order = v;
  if (setting === "initial") {
    initial = initial === v ? "" : v;
    query = "";
    $("#search").value = "";
  } else initial = "";
  offset = 0;
  list();
}
const sorted = {};
for (const w of words) {
  w.mpy =
    w.han?.[0] ||
    [...w.word].map((c) => characters.get(c)?.han?.[0] || "").join(" ");
  const head = w.sounds[0] || "";
  w.leiKey = head
    ? norm(head).replace(/([a-z]+)(\d)/g, "$1 $2")
    : "~" + norm(w.mpy);
  w.manKey = w.mpy ? norm(w.mpy) : "~";
  w.first = {
    lei: w.leiKey[0].toUpperCase(),
    mandarin: w.manKey[0].toUpperCase(),
  };
}
for (const key of ["lei", "mandarin"]) {
  const value = (w) => (key === "lei" ? w.leiKey : w.manKey);
  sorted[key] = words
    .slice()
    .sort((a, b) =>
      value(a) < value(b)
        ? -1
        : value(a) > value(b)
          ? 1
          : (a.rank || 99999) - (b.rank || 99999) || a.id - b.id,
    );
}
function match(w, q, accent) {
  if (q === "吃饭") {
    if (w.word === "食饭") return 0;
    if (w.word === q) return 1;
  }
  if (accent && w.mand.includes(accent)) return 0;
  if (w.word === q || w.orig === q || w.variants?.includes(q)) return 0;
  if (w.word.startsWith(q) || w.orig.startsWith(q)) return 1;
  if (w.meaning === q) return 2;
  if (w.word.includes(q) || w.orig.includes(q)) return 3;
  const a = w.search.includes(q) || w.plain.includes(q),
    m = w.mand.includes(q) || w.manKey === q;
  if (a || m) return (order === "lei" ? a : m) ? 1 : 3;
  if (w.fallback.includes(q) || w.alias.includes(q)) return 4;
  if (
    w.search.some((p) => p.startsWith(q)) ||
    w.plain.some((p) => p.startsWith(q)) ||
    w.manKey.startsWith(q)
  )
    return 5;
  if (w.meaning.includes(q)) return 6;
  return 100;
}
function findWords(text) {
  const q = norm(
    canonical(
      text
        .trim()
        .replace(
          /^(?:雷州话怎么说|请问)|(?:的读音|怎么读|怎么说|的拼音)[？?]?$/g,
          "",
        ),
    ),
  );
  const pool = sorted[order];
  const accent = /[\u0300-\u0304\u030c]/.test(text.normalize("NFD"))
    ? mandarinNumber(text.trim())
    : "";
  if (!q)
    return pool.filter(
      (w) =>
        (kind === "全部" || w.kind === kind) &&
        (!initial || w.first[order] === initial),
    );
  const groups = Array.from({ length: 7 }, () => []);
  for (const w of pool) {
    if (kind !== "全部" && w.kind !== kind) continue;
    const score = match(w, q, accent);
    if (score < 7) groups[score].push(w);
  }
  // 同音同调优先显示带有释义或用法的字头。
  for (const group of groups.slice(0, 4))
    if (/^[a-z]+[0-9]?$/.test(q))
      group.sort((a, b) => Number(!!b.meaning) - Number(!!a.meaning));
  return groups.flat();
}
function filterBar() {
  const available = new Set(
    sorted[order]
      .filter((w) => kind === "全部" || kind === w.kind)
      .map((w) => w.first[order]),
  );
  $("#filters").innerHTML =
    `<div class="row filters"><div class="tabs">${["全部", "单字", "词组"].map((k) => btn(k, "choose('kind','" + k + "')", k === kind)).join("")}</div>
 <select aria-label="拼音排序" onchange="choose('order',this.value)"><option value="lei" ${order === "lei" ? "selected" : ""}>雷州拼音 A–Z</option><option value="mandarin" ${order === "mandarin" ? "selected" : ""}>普通话拼音 A–Z</option></select></div>
 <div class="alphabet">${[..."ABCDEFGHIJKLMNOPQRSTUVWXYZ~"].map((a) => (available.has(a) ? btn(a === "~" ? "#" : a, "choose('initial','" + a + "')", a === initial) : "<button disabled>" + (a === "~" ? "#" : a) + "</button>")).join("")}</div>`;
}
function voiceButton(w, j = 0) {
  if (!w.sounds.length) return "";
  return (
    '<button class="listen" title="实验拼读 · ' +
    w.sounds[j] +
    '" aria-label="合成试读' +
    w.word +
    " " +
    w.sounds[j] +
    '" onclick="pronounce(' +
    w.id +
    "," +
    j +
    ',this)">' +
    icon +
    "合成" +
    "</button>"
  );
}
function card(w) {
  const q = page
    ? ""
    : norm(query.trim().replace(/(的读音|怎么读|怎么说|的拼音)[？?]?$/g, ""));
  const j = Math.max(
    0,
    w.search.includes(q)
      ? w.search.indexOf(q)
      : w.plain.includes(q)
        ? w.plain.indexOf(q)
        : -1,
  );
  const glyph = w.variants ? " <small>" + w.variants + "</small>" : "";
  const extra =
    w.sounds.length > 1
      ? ' <small class="multi">' + w.sounds.length + " 音</small>"
      : "";
  const desc =
    w.kind === "单字"
      ? "普通话 " + (w.han?.slice(0, 2).join(" / ") || "待核")
      : w.meaning || w.origin;
  const clip = lessonShortcut(w);
  return `<div class="wordCard${clip ? " withClip" : ""}"><button class="box" onclick="detail(${w.id})"><span><b>${w.word}</b>${glyph}${extra}${saved.includes(w.word) ? " ★" : ""}</span><em>${j > 0 ? [w.sounds[j], ...w.sounds.filter((_, k) => j !== k)].join(" / ") : w.py || "雷州音待收录"}</em><small>${desc}${w.reference ? " · 参照「" + w.reference + "」" : ""}</small></button>${clip}</div>`;
}
function list() {
  stopVoice();
  if (!page) {
    filterBar();
    $("#cuePanel").innerHTML =
      !query && !initial && !offset && kind === "全部"
        ? featuredClips()
        : query
          ? cueRowMatches(query)
          : "";
  }
  const full = !page && query && fullText(query);
  if (full) {
    $("#list").innerHTML = full;
    return;
  }
  const results = page
    ? saved.map((t) => indexByText.get(t)).filter(Boolean)
    : findWords(query);
  const start = page ? 0 : offset;
  const title = page
    ? "我的收藏"
    : query.trim()
      ? "搜索结果"
      : initial === "~"
        ? "读音待补"
        : initial
          ? initial + " · 拼音索引"
          : "字词索引";
  const more = !page
    ? '<button class="help" onclick="usage()">听原声说明</button>'
    : "";
  const related =
    !page && query.trim().length > 1
      ? anthology
          .map((p, i) => [p, i])
          .filter(([[t, a, l]]) =>
            (t + a + l.join("")).includes(canonical(query.trim())),
          )
          .slice(0, 4)
      : [];
  $("#list").innerHTML =
    `<div class="row count"><h2>${title} <small>${count(results.length)} 条</small></h2>${more}</div>
 ${related.length ? '<div class="related">诗词 ' + related.map(([[t, a], i]) => btn(t + " · " + a, "openPoem(" + i + ")")).join("") + "</div>" : ""}
 <div class="grid">${results
   .slice(start, page ? undefined : start + pageSize)
   .map(card)
   .join("")}</div>` +
    (results.length
      ? page
        ? ""
        : pager(results.length, offset, pageSize, "jumpWords")
      : page
        ? "在字词详情中点「加入收藏」，即可保存在本机。"
        : matchLessons(query).length
          ? ""
          : "<section>没有匹配的字词。试试去掉调号，或切换拼音排序。</section>");
}
function jumpBox(current,pages,action){
 if(pages<2)return "";
 return '<form class="pageJump" onsubmit="event.preventDefault();const targetIndex=Number(this.elements.p.value)-1;'+action+'"><input name="p" type="number" required min="1" max="'+pages+'" step="1" inputmode="numeric" enterkeyhint="go" aria-label="跳转页码，共'+pages+'页" value="'+current+'" onfocus="this.select()"><span> / '+pages+'</span><button type="submit">跳转</button></form>';
}
function jumpNode(current,pages,callback){
 const tmp=document.createElement("div");
 tmp.innerHTML=jumpBox(current,pages,"");
 const node=tmp.firstElementChild;
 node.onsubmit=e=>{e.preventDefault();callback(Number(node.elements.p.value)-1)};
 return node;
}
function pager(total, start, size, fn) {
  if (total <= size) return "";
  return (
    '<div class="pager"><button ' +
    (!start ? "disabled" : "") +
    ' onclick="' +
    fn +
    "(" +
    (start - size) +
    ')">上一页</button>' + jumpBox(1+start/size,Math.ceil(total/size),fn+"(targetIndex*"+size+")") + "<button " +
    (start + size >= total ? "disabled" : "") +
    ' onclick="' +
    fn +
    "(" +
    (start + size) +
    ')">下一页</button></div>'
  );
}
function jumpWords(n) {
  offset = n;
  list();
  $("#filters").scrollIntoView({ block: "start" });
}
function link(t) {
  const w = indexByText.get(t);
  return w
    ? '<button class="relatedWord" aria-label="' +
        t +
        '" onclick="detail(' +
        w.id +
        ')">' +
        t +
        "<small>" +
        (w.py || "待核") +
        "</small></button>"
    : t;
}
function show(html) {
  stopVoice();
  $("article").innerHTML = html;
  if (!modal.open) modal.showModal();
  modal.scrollTop = 0;
}
modal.onclose = () => {
  stopVoice();
  $("article").replaceChildren();
};
function detail(i) {
  const w = words[i],
    single = w.kind === "单字";
  let related = single
    ? words
        .filter((v) => v.kind === "词组" && v.word.includes(w.word))
        .sort(
          (a, b) =>
            b.word.startsWith(w.word) - a.word.startsWith(w.word) ||
            a.id - b.id,
        )
    : [...new Set([...w.word])].map((c) => characters.get(c)).filter(Boolean);
  const examples = sentenceBank
    .map(([s], j) => (s.includes(w.word) ? j : -1))
    .filter((n) => n >= 0)
    .slice(0, 3);
  const matches = drills
    .map(([s], j) => (s.includes(w.word) ? j : -1))
    .filter((n) => n >= 0)
    .slice(0, 2);
  const own=reviewedMatch(w.word);
  const cues = (own ? btn("本机试听 · 待校音",own):"")+(contextExamples(w.word)||cueLinks(w.word,3));
  const highlighted = !page ? w.search.indexOf(cueQuery(query)) : -1;
  const rows = w.sounds
    .map(
      (s, j) =>
        `<div class="pron${highlighted === j ? " selectedPron" : ""}"><div><em>${s}</em><small>${s
          .split(" ")
          .map((p) => reader.ipa[p])
          .join(
            " ",
          )}</small><p>${remarks[w.word]?.[s] || (w.lit === s ? "文读候选" : "")}</p></div>${voiceButton(w, j)}<button class="slow" onclick="pronounce(${i},${j},this,.72)">合成慢读</button></div>`,
    )
    .join("");
  show(`<small>${w.kind} · ${single ? (w.rank ? "规范字表 " + w.rank : "方言及扩展字") : w.origin}</small>
 ${single?btn("同音异调表","toneSheet(words["+i+"].word)"):""}<h1>${w.word} <small>${w.variants || ""}</small></h1><p>普通话拼音　${single ? w.han.join(" / ") || "待核" : w.mpy}</p>
 ${w.meaning ? "<p>" + w.meaning + "</p>" : ""}
 ${cues ? cues + "<small>原课按完整词句回放，片中读法未逐音核定。</small>" : "<small>尚无对应的教学原声。</small>"}
 ${single&&w.sounds.length>1?'<div class="soundIndex">'+w.sounds.map((py,n)=>btn(py,"pronounce("+i+","+n+",this)")).join("")+'<small> 选音试读</small></div>':""}
 <h3>雷州拼音 <small>${attestedForms.has(w.word) ? "词内变读" : "字典本调"} · 合成音 · 待校音</small></h3>
 ${w.reference ? "<p>参照「" + w.reference + "」字音，待核对。</p>" : ""}
 ${rows || "<p>字表暂无可核对的雷州音。</p>"}
 ${!single && !["字表原例", "字典变读"].includes(w.origin) ? "<small>单字注音 · 词义与连读待校</small>" : ""}
 ${
   related.length
     ? "<h3>" +
       (single ? "常见组词" : "拆字查读音") +
       '</h3><div class="related">' +
       related
         .slice(0, 12)
         .map((x) => link(x.word))
         .join("") +
       "</div>"
     : ""
 }
 ${examples.length + matches.length ? "<h3>例句</h3>" + examples.map((j) => sentenceExample(j)).join("") + matches.map((j) => '<p class="mini">' + rubyLine(drills[j][0], drills[j][2]) + " " + btn("合成试读", "playLines([drills[" + j + "][2]],this)") + "</p>").join("") : ""}
 <button id="save">${saved.includes(w.word) ? "取消收藏" : "加入收藏"}</button><small id="msg" role="status"></small>`);
  $("#save").onclick = () => {
    const next = saved.includes(w.word)
      ? saved.filter((x) => x !== w.word)
      : [...saved, w.word];
    try {
      write("saved", next);
      saved = next;
      $("#save").textContent = saved.includes(w.word) ? "取消收藏" : "加入收藏";
      if (page === 0 || page === 6) list();
    } catch {
      $("#msg").textContent = "本机存储不可用";
    }
  };
}
function realExample(text){
 const clip=cueRows.find(c=>clean(c.text)===clean(text));
 return clip?cueButton(clip,localPack?"听本机原声":"听原课"):"";
}
function sentenceExample(j) {
  const [s, py] = sentenceBank[j];
  let n = 0;
  const ps = py.split(" ");
  return (
    '<div class="mini">' +
    rubyLine(
      s,
      [...s].map((c) => (clean(c) ? ps[n++] : "")),
    ) +
    realExample(s) +
    btn(
      icon + "合成试读",
      "playLines([sentenceBank[" + j + "][1].split(' ')],this)",
    ) +
    "</div>"
  );
}

function sentence(i=0) {
 leavePractice();stopVoice();speaker=i;
 body.innerHTML=stageHeading("组句","从生活场景出发，听原声，学整句。")+
 '<section class="scene108 unifiedScene"><input type="search" placeholder="搜索雷州话、普通话或拼音" aria-label="搜索场景" oninput="sceneQuery=norm(this.value);sceneRows108(sceneN,0)"><div id="scenes108"></div></section>';
 sceneQuery="";sceneRows108(sceneN,0);
}
const composeSubjects108=["我","汝","伊"];
const composeActions108=[["食",["饭","鱼","粥","肉","菜","叶搭饼","沙虫粥","簸箕炊","蛤蒌饭","鸭汤饭","番薯粥","鸡蛋","月饼","水果","白切鸡","白切鸭","牛骨仔","猪肠粉","薯粉","酸菜","白饼","肠粉","炒粉","油条","生蚝","虾","蟹","牛肉","猪肉","鸡肉","鸭肉","猪杂粉","粽","糟","油炸虾饼","炭烤生蚝"]],["买",["饭","鱼","菜","水果","月饼","鸡蛋","衣服","药","书","牛奶","叶搭饼","猪肉","白切鸡","沙虫粥","豆浆","雨伞","牙膏","牙刷","洗衫粉","洗衣机","电饭煲","电风扇","沙虫","生蚝","虾","蟹","米","盐","糖","油","酱油","醋","鱼露","番薯","菠萝","单车","鞋","袜","粽","白饼","猪杂粉","肠粉","油条","糟"]],["饮",["水","茶","牛奶","豆浆","汽水","奶茶"]],["煮",["饭","粥","鱼","菜","鸡蛋","汤","沙虫粥","番薯粥","鸭汤饭","牛肉","猪杂粉","肠粉","鸡汤","鸭汤","面条","番薯"]],["看",["书","电视","电影","手机","医生","老师","朋友","月亮"]],["洗",["碗","衫","手","菜","脸","衣服","头发","水果","米","鱼","虾","蟹","锅","杯"]],["去",["市场","学校","医院","超市","公园","海边","饭堂","教室","宿舍","商店","小卖部","雷州","湛江","码头","车站","火车站","机场","银行","邮局","田里"]],["做",["工","作业","饭"]],["卖",["鱼","菜","水果","鸡蛋","猪肉","生蚝","虾","蟹","菠萝","荔枝","龙眼","沙虫","牛肉","鸭肉","番薯","西瓜","香蕉","芒果"]],["写",["字","作业","信"]],["听",["歌","雷歌","音乐"]],["学",["雷州话","英语","数学","语文"]],["种",["菜","番薯","菠萝","水稻","白菜","南瓜","蒜苗","马铃薯","花生","玉米","西瓜","香蕉"]],["捉",["鱼","虾","蟹","螃蟹"]],["找",["医生","老师","朋友","工作","老板","司机","警察","服务员","同学","家人","钥匙","钱包","同事"]],["带",["雨伞","手机","书","水","鸡蛋","水果","衣服","钥匙","钱包","药"]],["借",["书","钱","雨伞","手机","单车"]],["修",["车","手机","电视","单车","洗衣机","电风扇"]],["炒",["菜","饭","粉","牛肉","鸡肉","白菜","空心菜"]],["煲",["汤","粥","鸡汤","鸭汤"]],["打",["电话","篮球","羽毛球","排球","乒乓球"]],["玩",["手机","游戏"]],["扫",["地"]],["拖",["地"]],["倒",["垃圾"]],["搞",["卫生"]],["骑",["单车"]],["坐",["车","船"]],["开",["车","门","电视"]],["关",["门","窗","电视","灯"]],["送",["饭","水","礼物"]],["收",["快递","衣服"]],["拿",["书","手机","雨伞"]],["放",["书","手机","衣服"]],["穿",["衣服","鞋"]],["换",["衣服","鞋"]],["问",["老师","医生","司机"]],["请",["朋友","老师","医生"]],["等",["车","朋友","老师"]],["帮",["爸爸","妈妈","朋友"]],["教",["雷州话","数学","英语"]],["读",["书","报纸"]],["唱",["歌","雷歌"]],["拍",["照片","视频"]],["切",["菜","肉","水果"]],["剥",["鸡蛋","花生"]],["晒",["衣服","鱼","番薯","鱼干"]],["喂",["鸡","鸭","狗"]],["养",["鸡","鸭","鱼","虾","蟹","牛","猪"]],["摘",["荔枝","龙眼","水果","菜","菠萝","芒果"]],["挖",["番薯","马铃薯"]],["搬",["桌子","椅子"]],["擦",["桌子","窗"]],["付",["钱"]],["退",["货"]],["取",["快递"]],["喝",["水","茶","豆浆"]],["拣",["菜","鱼","虾"]],["剁",["肉","鸡"]],["蒸",["鱼","鸡蛋","番薯"]],["烤",["鱼","生蚝","番薯"]],["炸",["鱼","虾","虾饼"]],["捞",["鱼","虾"]],["磨",["米","豆"]],["挑",["水","菜"]],["浇",["花","菜"]],["拔",["草","菜"]],["割",["草","水稻"]],["收割",["水稻"]],["喂养",["鸡","鸭"]],["清理",["鱼","虾","垃圾"]],["打开",["门","窗","手机","电灯"]],["关闭",["门","窗","手机"]],["检查",["车","手机","身体"]],["准备",["饭","菜","行李"]],["整理",["房间","书包","行李"]],["打扫",["房间","教室"]],["照顾",["老人","小孩","病人"]],["接",["电话","小孩","客人"]],["迎接",["客人","朋友"]],["拜访",["亲戚","朋友","老师"]],["感谢",["老师","朋友"]],["联系",["医生","老师","朋友"]],["预约",["医生"]],["学习",["雷州话","数学","英语"]],["复习",["数学","英语","语文"]],["练习",["写字","唱歌"]],["背",["课文","单词"]],["记",["笔记","电话号码"]],["画",["画","地图"]],["打印",["文件","照片"]],["寄",["信","快递"]],["还",["书","钱"]],["存",["钱"]],["取出",["钱","钥匙"]],["装",["水","米"]],["盛",["饭","粥","汤"]],["尝",["菜","汤","粥"]],["点",["菜","饭","肠粉","炒粉","猪杂粉","沙虫粥","豆浆","油条"]],["订",["车票","房间"]],["换洗",["衣服"]],["缝",["衣服"]],["晾",["衣服"]],["折",["衣服","被子"]],["铺",["床"]],["盖",["被子"]],["抱",["小孩"]],["牵",["狗"]],["赶",["车","船"]],["推",["车","门"]],["拉",["门","椅子"]],["抬",["桌子","椅子"]],["捡",["贝壳","垃圾"]],["扔",["垃圾"]],["关掉",["电视","电灯"]],["充",["电"]],["买卖",["鱼","菜"]]];
const composeExtras108=[["时间",["","今日","明日","昨日","早上","晚上"]],["地点",["","在家","在学校","在市场"]],["否定",["","无"]],["句式",["","吗"]]];
const composeMeasures108={"鱼":"条","饭":"碗","粥":"碗","叶搭饼":"个","鸡蛋":"个","月饼":"个","书":"本","水":"杯","茶":"杯","牛奶":"杯","豆浆":"杯","沙虫粥":"碗","番薯粥":"碗","雨伞":"把","粽":"个","白饼":"个","肠粉":"份","炒粉":"份","猪杂粉":"份","糟":"碗","油条":"条"};
let composeSubject108=0,composeAction108=0,composeObject108=0,composeAdvanced108=false,composeExtra108=[0,0,0,0],composeNumber108=0;
function composeLine108(){
 const [v,os]=composeActions108[composeAction108],o=os[composeObject108],e=composeAdvanced108?composeExtra108.map((x,i)=>composeExtras108[i][1][x]):["","","",""],m=composeMeasures108[o],q=composeAdvanced108&&m&&composeNumber108?["","一","两","三"][composeNumber108]+m:"";
 return composeSubjects108[composeSubject108]+e[0]+e[1]+e[2]+v+q+o+e[3];
}
const relatedTerms108={鱼:["鱼肉"],粥:["一碗粥","番薯粥","沙虫粥"],菜:["买菜","炒菜","白菜"],肉:["鸡肉","牛肉","鱼肉"],饭:["食饭","煮饭"],茶:["饮茶","喝茶"],水:["饮水","喝水"],衫:["洗衫","衣服"],书:["看书","读书"],车:["开车","坐车"],蛋:["鸡蛋"],汤:["煲汤","鸡汤"],鸭:["白切鸭","鸭肉"],鸡:["白切鸡","鸡肉"],虾:["油炸虾饼"],药:["买药","食药"]};
function composeVoices108(line,verb,object){
 const key=clean(line),phrase=clean(verb+object);
 const hits=[],seen=new Set();
 for(const c of playbackRows){
  const t=clean(c.text);
  if(!t||seen.has(t))continue;
  const gloss=c.layer==="mandarin";
  const rank=t===key?0:t.includes(key)?1:t===phrase?2:t.includes(phrase)?3:t===object?4:t.includes(object)&&object.length>1?5:t===verb?6:relatedTerms108[object]?.includes(t)?7:verb.length>=2&&t.includes(verb)?8:t.length>=3&&t.startsWith(verb)&&t.length<=9&&!gloss?9:99;
  if(rank===99)continue;
  seen.add(t);
  hits.push({c,rank,gloss});
 }
 hits.sort((a,b)=>a.rank-b.rank||a.c.text.length-b.c.text.length);
 if(!hits.length)return '<p>暂无匹配原声</p>';
 return '<div class="composeRecordings">'+hits.slice(0,5).map(({c,rank,gloss})=>{
  const kind=rank>=7?"相关词句":gloss?"相关释义":rank===0?"整句原声":rank===1||rank===3||rank===5?"相关原句":"词语原声";
  return '<div class="sceneRelatedAudio"><span>'+kind+' · '+bottle(c.text)+'</span>'+cueButton(c,"听原声")+'</div>';
 }).join("")+'</div>';
}
function composePanel108(){
 const [verb,objects]=composeActions108[composeAction108],line=composeLine108(),py=reading(line),valid=py.length>0&&py.every(x=>x&&x!=="?");
 const group=(label,values,selected,slot)=>'<p>'+label+'</p><div>'+values.map((v,i)=>btn(v||"不指定","composeChange108("+slot+","+i+")",i===selected)).join("")+'</div>';
 return '<details class="sceneSentenceUnified" open><summary>自由组句 · 按需组合</summary>'+btn("简单组句","composeMode108(false)",!composeAdvanced108)+btn("高级组句","composeMode108(true)",composeAdvanced108)+group("人称",composeSubjects108,composeSubject108,0)+(composeAdvanced108?composeExtras108.slice(0,3).map(([label,vs],i)=>group(label,vs,composeExtra108[i],3+i)).join(""):"")+group("动作",composeActions108.map(x=>x[0]),composeAction108,1)+group("对象",objects,composeObject108,2)+(composeAdvanced108?(composeMeasures108[objects[composeObject108]]?group("数量",["","一","两","三"].map((x,i)=>i?x+composeMeasures108[objects[composeObject108]]:""),composeNumber108,7):"")+group("句式",["陈述","疑问（吗）"],composeExtra108[3],6):"")+'<h3>'+bottle(line)+'</h3><details><summary>查询句中字词</summary><div>'+sceneDictionary108({text:line})+'</div></details><div>'+(valid?btn("机读","composeSpeak108(this)"):"<small>部分字音缺失</small>")+composeVoices108(line,verb,objects[composeObject108])+'<yubao-matches line="'+bottle(line)+'"></yubao-matches>'+'</div><small>组句练习 · 合成朗读 · 待校音</small></details>';
}
function composeMode108(v){composeAdvanced108=v;$("#compose108").innerHTML=composePanel108();}
function composeChange108(slot,i){if(slot===0)composeSubject108=i;if(slot===1){composeAction108=i;composeObject108=0;composeNumber108=0;}if(slot===2){composeObject108=i;composeNumber108=0;}if(slot>=3&&slot<=6)composeExtra108[slot-3]=i;if(slot===7)composeNumber108=i;$("#compose108").innerHTML=composePanel108();}
function composeSpeak108(button){const py=reading(composeLine108());if(py.length&&py.every(x=>x&&x!=="?"))playLines([py],button);}
function sceneAudio108(c){const py=reading(c.text);return '<span class="sceneAudioControls">'+cueButton(c,"原声")+btn("机读","sceneSpeak108("+c.i+",this)")+"</span>"+(py.length&&py.every(x=>x&&x!=="?")?"":"<small>部分字音待补</small>");}
function sceneSpeak108(i,button){const py=reading(cueRows[i].text);if(py.length&&py.every(x=>x&&x!=="?"))playLines([py],button);else alert("部分字音未收录，暂无法完整朗读。");}
let poemSelection = [],
  authorFilter = "";
function openPoem(i) {
  const selected = page === 2 && poemSelection.includes(i);
  if (!selected) {
    poemQuery = authorFilter = "";
    verseType = "全部";
    poemSelection = anthology.map((_, j) => j);
  }
  const at = poemSelection.indexOf(i);
  poemOffset = Math.floor(at / poemSize) * poemSize;

  stopVoice();
  page = 2;
  document
    .querySelectorAll("nav button")
    .forEach((b) => b.classList.toggle("on", b.textContent === pages[2]));
  body.innerHTML =
    btn("‹ 诗词目录", "poems()") +
    poemCard(i) + verseWorkshop(i) +
    '<div class="pager">' +
    (at ? btn("‹ 上一首", "openPoem(" + poemSelection[at - 1] + ")") : "") +
    jumpBox(at+1,poemSelection.length,"openPoem(poemSelection[targetIndex])") +
    (at + 1 < poemSelection.length
      ? btn("下一首 ›", "openPoem(" + poemSelection[at + 1] + ")")
      : "") +
    "</div>";
  window.scrollTo(0, 0);
}
function stageHeading(title, subtitle) {
  return (
    '<div class="chapter chapter' +
    page +
    '"><h2>' +
    title +
    "</h2><p>" +
    subtitle +
    "</p></div>"
  );
}
function poet(name) {
  poemOffset = 0;
  verseType = "全部";
  authorFilter = poemQuery = name;
  poems();
}
function poems() {
  stopVoice();
  body.innerHTML =
    stageHeading("诗词选读", "唐诗三百首与补选　／　宋词八百首") +
    '<input aria-label="搜诗词" type="search" placeholder="搜诗名、词牌、作者或诗句"><div class="poetryTools"><div id="ptabs"></div><div class="poets">作者 ' +
    ["李白", "杜甫", "王维", "苏轼", "李清照", "辛弃疾"]
      .map((a) => btn(a, "poet(\'" + a + "\')", a === authorFilter))
      .join("") +
    '</div></div><div id="poemTotal"></div><div class="anthology"></div><div id="ppage"></div>';
  const s = $("main input");
  s.value = poemQuery;
  s.oninput = () => {
    authorFilter = "";
    document
      .querySelectorAll(".poets button")
      .forEach((b) => b.classList.remove("on"));
    poemQuery = s.value;
    poemOffset = 0;
    findPoems();
  };
  findPoems();
}
function findPoems() {
  $("#ptabs").innerHTML = ["全部", ...Object.keys(poemCounts)]
    .map((k) =>
      btn(
        k + " " + (poemCounts[k] || anthology.length),
        "verseType='" + k + "';poemOffset=0;findPoems()",
        k === verseType,
      ),
    )
    .join("");
  const q = clean(canonical(poemQuery));
  const results = anthology
    .map((p, i) => [p, i])
    .filter(
      ([[t, a, l, kind, source]]) =>
        (verseType === "全部" || kind === verseType) &&
        (authorFilter
          ? a === authorFilter
          : clean(t + a + l.join("") + source).includes(q)),
    );
  poemSelection = results.map((x) => x[1]);
  $("#poemTotal").innerHTML =
    "<small>" +
    results.length +
    " 首</small>" +
    (poemQuery ? btn("清除搜索", "poet('')") : "");
  $(".anthology").innerHTML =
    results
      .slice(poemOffset, poemOffset + poemSize)
      .map(
        ([[t, a, l, k], i]) =>
          '<button class="poemItem" onclick="openPoem(' +
          i +
          ')"><small>' +
          k +
          " · " +
          a +
          "</small><h3>" +
          t +
          "</h3><p>" +
          l.slice(0, 2).join("<br>") + '</p><span class="poemCount">'+l.length+' 句 · '+(l.some(line=>reading(line,true).includes("?"))?"部分缺音":"可整首试读")+'</span></button>',
      )
      .join("") || "没有匹配的诗词";
  $("#ppage").innerHTML = pager(
    results.length,
    poemOffset,
    poemSize,
    "jumpPoems",
  );
}
function jumpPoems(n) {
  poemOffset = n;
  findPoems();
  $("#ptabs").scrollIntoView({ block: "start" });
}
function usage() {
  show(`<h2>听真人，查字音</h2><p>「原声」播放教学视频对应片段；「句中」播放整句；「相关」展示近义表达。教学文字取自视频画面，待校音。点击后联网播放原片。</p><p>试试「爸」「爸爸」「ba5」或「be6」。默认按雷州拼音排序，可切换到普通话拼音。带数字可指定声调，不带数字可跨调找字。# 列出缺音项。</p>
 <h3>区分拼音体系</h3><p>页面显示雷州字表原拼音，数字是调号。原来输入 zui2、jia6 bui1 仍能检索到水和食饭。切换普通话排序可按 bà、ba4 查找。</p>
 <h3>试读范围</h3><p>「合成」「慢读」使用设备合成音。多音字、文读及连读变调待校音。未收录字音的字支持普通话检索。</p>
 <p>收录 8,105 个规范字和方言扩展字，共 ${count(originStat)} 个字头有候选音。通用组词 · 方言用法待校。</p>`);
}
function credits() {
  const refs = [...legacy.values()]
    .filter((w) => w.rev)
    .map(
      (w) =>
        '<a target="_blank" rel="noopener" href="https://en.wiktionary.org/w/index.php?oldid=' +
        w.rev +
        '">' +
        w.orig +
        "</a>",
    )
    .join(" · ");
  show(
    '<h2>资料来源</h2><p>雷州原拼音与国际音标参考《雷州音字典》及 <a href="https://github.com/osfans/MCPDict" target="_blank" rel="noopener">MCPDict</a> 的 Kiattan 转写。字形、索引和例句按页面需要整理。</p><p>通用规范汉字表、pinyin-data、HSK 词形及 chinese-poetry 所收唐诗宋词。诗词合并部分异本，另有补选。字典旧拼写检索参考 Wiktionary 贡献者，按 <a href="https://creativecommons.org/licenses/by-sa/4.0/">CC BY-SA 4.0</a> 共享。</p><p>' +
      refs +
      "</p><details><summary>开源许可与项目链接</summary><pre>" +
      bottle(reader.credits) +
      "</pre></details>",
  );
}

function learningPath(){
  const picks=[["查字","爸","detail(indexByText.get('爸').id)"],["听连读","便宜","pairChoice=0;render(7)"],["换人称","我 · 汝 · 伊","render(1)"],["读诗","静夜思","openPoem(anthology.findIndex(p=>p[0]==='静夜思'))"]];
  return '<section class="pathway" aria-label="学习入口">'+picks.map(([title,ex,action],i)=>
    '<button onclick="'+action+'"><small>0'+(i+1)+'　'+title+'</small><strong>'+ex+'　›</strong></button>').join("")+'</section>';
}
function contextExamples(text){
  const same=cueRows.filter(c=>c.text===text);
  const longer=cueRows.filter(c=>c.text!==text&&c.text.includes(text)).sort((a,b)=>Number(b.source===same[0]?.source)-Number(a.source===same[0]?.source)||a.text.length-b.text.length);
  const rows=[...same.slice(0,1),...longer.slice(0,3)];
  if(!rows.length)return "";
  return '<section class="ear"><b>原课听辨</b>'+rows.map(c=>{
    const pos=c.text===text?"原词句":c.text.startsWith(text)?"句首":c.text.endsWith(text)?"句尾":"句中";
    return '<div><small>'+pos+'</small>'+cueButton(c,c.text.replace(text,"<mark>"+text+"</mark>"))+'<small>'+stamp(c.start)+'</small></div>';
  }).join("")+'</section>';
}
function charButtons(text){
  return [...new Set([...text])].map(c=>characters.get(c)).filter(Boolean)
    .map(w=>btn(w.word,"detail("+w.id+")")).join("");
}
function practiceTools(i){
  const [text,,sounds]=drills[i];
  return '<section class="ear"><b>拆开听，再连起来</b><div>'+charButtons(text)+'</div>'+
    (sounds.every(x=>x&&x!=="?")?btn("逐字试读","playLines(drills["+i+"][2].map(x=>[x]),this)"):"")+
    btn("慢速连读","playLines([drills["+i+"][2]],this,null,.78)")+
    '</section>';
}
let currentTake=null;
function stopTake(){
  const t=currentTake;
  if(!t)return;
  currentTake=null;
  clearTimeout(t.timer);
  if(t.rec?.state==="recording")t.rec.stop();
  t.stream?.getTracks().forEach(track=>track.stop());
  t.button.textContent="开始录音";
}
async function recordDrill(button,i){
  if(currentTake){stopTake();return;}
  stopVoice();
  const box=button.nextElementSibling;
  const t=currentTake={button};
  try{
    button.textContent="取消";
    const stream=await navigator.mediaDevices.getUserMedia({audio:true});
    if(t!==currentTake||!button.isConnected){stream.getTracks().forEach(track=>track.stop());return;}
    t.stream=stream;
    const rec=t.rec=new MediaRecorder(stream), parts=[];
    rec.ondataavailable=e=>{if(e.data.size)parts.push(e.data)};
    rec.onstop=()=>{
      if(!box.isConnected||!parts.length)return;
      const a=document.createElement("audio"),save=document.createElement("a");
      a.controls=true;
      a.src=save.href=URL.createObjectURL(new Blob(parts,{type:rec.mimeType}));
      save.download=drills[i][0]+(/mp4/.test(rec.mimeType)?".m4a":/ogg/.test(rec.mimeType)?".ogg":".webm");
      save.textContent="下载本次录音";
      URL.revokeObjectURL(box.querySelector("audio")?.src||"");
      box.replaceChildren(a,save);
    };
    rec.onerror=()=>{if(currentTake===t)stopTake()};
    rec.start();button.textContent="停止录音";t.timer=setTimeout(stopTake,30000);
  }catch{
    if(currentTake===t){stopTake();box.textContent="录音不可用，请检查麦克风权限及浏览器支持。";}
  }
}
function leavePractice(){
  stopTake();
  for(const a of body.querySelectorAll(".take audio")){a.pause();URL.revokeObjectURL(a.src);}
}
window.addEventListener("pagehide",leavePractice);
document.addEventListener("visibilitychange",()=>{if(document.hidden)stopTake()});
function verseWorkshop(i){
  const [title,,lines]=anthology[i];
  const original=listeningVideos.findIndex(([kind,name])=>kind==="诗文"&&name===title);
  return '<section class="ear"><b>逐句研读</b>　'+(original>=0?btn("听同题原片","watchOriginal("+original+")"):"")+
    '<p>展开诗句，点字查音，听慢读。文读与连读待校音。</p>'+
    lines.map((line,j)=>'<details><summary>'+line+'</summary><div>'+charButtons(line)+'</div>'+
      (reading(line,true).includes("?")?"缺音待补":btn("慢读本句","playLines([reading(anthology["+i+"][2]["+j+"],true)],this,null,.72)"))+
      (lines[j+1]?'<details><summary>下一句是什么？</summary><p>'+lines[j+1]+'</p></details>':"")+'</details>').join("")+'</section>';
}
// Index each attested reading separately. Tone numbers are dictionary codes.
const toneMap = new Map();
let voicedCount = 0;
for (const w of characters.values()) {
  if (w.sounds.length) voicedCount++;
  w.sounds.forEach((s,j)=>{
    const key=s.slice(0,-1);
    if (!toneMap.has(key)) toneMap.set(key,Array.from({length:6},()=>[]));
    toneMap.get(key)[Number(s.slice(-1))-1].push([w,j]);
  });
}
function toneSheet(q="爸"){
  show(`<h2>同音异调表</h2><p>输入单字或雷州拼音，多音字可切换音节，点字查看释义。</p>
    <input id="toneQuery" type="search" aria-label="查同音异调" placeholder="爸、ba、ba5" maxlength="22" oninput="toneRows(this.value)">
    <div id="toneRows"></div><small>按词典调号分组，空格为未收录字音。合成试听 · 连读变调待校。</small>`);
  $("#toneQuery").value=q;
  toneRows(q);
}
function toneRows(q,choice){
  q=q.trim().toLowerCase();
  const keys=characters.has(q)?[...new Set(characters.get(q).sounds.map(s=>s.slice(0,-1)))]:[q.replace(/[1-6]$/,"")].filter(k=>toneMap.has(k));
  const key=choice||keys[0];
  const tabs=keys.map(k=>btn(k,"toneRows(document.getElementById('toneQuery').value,'"+k+"')",k===key)).join("");
  $("#toneRows").innerHTML=key?tabs+toneMap.get(key).map((list,i)=>{
    const code=key+(i+1);
    return '<div class="toneLine"><div><b>'+bottle(code)+'</b><br>'+(list.length?btn("试听","pronounce("+list[0][0].id+","+list[0][1]+",this)"):"")+'</div><div>'+
    (list.map(([w])=>btn(w.word,"detail("+w.id+")",q===w.word)).join("")||"<small>暂无收字</small>")+"</div></div>";
  }).join(""):"<p>暂无对应字音。试试这些音节</p>"+[...toneMap.keys()].filter(k=>k.startsWith(q)).sort().slice(0,30).map(k=>btn(k,"toneSheet('"+k+"')")).join("");
}

// Use complete teaching utterances instead of inventing combinations.
const starts=["我到","我在","我是","我会","我有","我无","无使","汝是","汝做","大家","一个","一份","今天","等下","老板","我的","这是","我们","小明","中秋"];
function slotPractice(n=0,j=0){
  const prefix=starts[n];
  const options=uniquePracticeRows(cueRows.filter(c=>c.text.startsWith(prefix)&&c.text.length>=4));
  const c=options[j]||options[0];
  const change=(k,m)=>"document.getElementById('slotPractice').innerHTML=slotPractice("+k+","+m+")";
  return "<h3>换半句，听整句</h3><small>先选开头，再换后半句。保留教学原字幕，部分含普通话。</small><div>"+
    starts.map((s,k)=>btn(s+"…",change(k,0),k===n)).join("")+
    '</div>'+(c?'<p class="slotLine">'+prefix+"<strong>"+bottle(c.text.slice(2))+"</strong></p>"+
    options.map((r,k)=>btn(bottle(r.text.slice(2)),change(n,k),k===j)).join("")+
    '<p>'+cueButton(c,"听这一句")+' '+btn("下一句",change(n,(j+1)%options.length))+'</p>'+
    [...c.text].map(ch=>characters.has(ch)?btn(ch,"detail("+characters.get(ch).id+")"):"").join(""):"<p>暂无对应原声，请选择其他开头。</p>");
}

const patterns=[
  ["提问","听句末怎样发问",/未|乜|几|何|怎|底|哪|吗|？/],
  ["否定","找一找否定词放在动词前还是后",/无|莫|勿|不|唔|未/],
  ["时间","比较时间词与主语的先后",/今|日|明|昨|早|晚|时|点|夜|年/],
  ["出行","听目的地跟在哪个动词后面",/来|去|到|车|路|行|返/],
  ["饮食","把食物和动作搭配起来记",/茶|食|饮|饭|水|菜|粥|肉|鱼/],
  ["买卖","留意数词和量词怎样搭配",/买|卖|钱|贵|便宜|斤|块|蚊/],
  ["人称","区分说话人、听话人和第三人",/我|汝|伊|你|他/],
  ["全部","选整句听原声，再找到想替换的部分",/./]
];
function phraseLab(n=0,offset=0){
  const [name,hint,rule]=patterns[n];
  const rows=practice108.filter(c=>rule.test(c.text));
  const go=(i)=>"phraseLab("+i+");document.getElementById('phraseLab').scrollIntoView({block:'center'})";
  return '<h3>从原话学组句</h3>'+patterns.map(([t],i)=>btn(t,"document.getElementById('phraseLab').innerHTML="+go(i),i===n)).join("")+
    '<p>'+hint+' · '+rows.length+' 条教学片段</p><div class="cueGrid">'+rows.slice(offset,offset+6).map(cueCard).join("")+'</div>'+
    jumpBox(offset/6+1,Math.ceil(rows.length/6),"document.getElementById('phraseLab').innerHTML=phraseLab("+n+",targetIndex*6)")+
    [-6,6].map(d=>offset+d>=0&&offset+d<rows.length?btn(d<0?"上一组":"下一组","document.getElementById('phraseLab').innerHTML=phraseLab("+n+","+(offset+d)+")"):"").join("");
}

function stageList(n=0,offset=0){
 if (!window.stageClips) return "";
 const [bv,clips]=stageClips[n];
 const go=(i,j)=>"document.getElementById('stage108').innerHTML=stageList("+i+","+j+")";
 const fmt=t=>Math.floor(t/60000)+":"+String(Math.floor(t/1000)%60).padStart(2,"0");
 return "<h3>戏台选听</h3><small>雷剧合集第一分集 · 自动分段，含唱腔与伴奏。点时间在 B 站从附近开始播放，原片会继续播放。</small><p>"+
 stageClips.map((g,k)=>btn("合集"+(k+1)+" · "+g[1].length+"段",go(k,0),n===k)).join("")+"</p>"+
 clips.slice(offset,offset+8).map(([a,z])=>'<a rel="noopener" target="_blank" href="https://www.bilibili.com/video/'+bv+'/?p=1&t='+Math.floor(a/1000)+'">'+fmt(a)+" — "+fmt(z)+"</a>").join("")+
 '<div>'+(offset?btn("上一组",go(n,offset-8)):"")+jumpBox(offset/8+1,Math.ceil(clips.length/8),"document.getElementById('stage108').innerHTML=stageList("+n+",targetIndex*8)")+btn("换一组",go(n,(offset+8)%clips.length<8?0:offset+8))+"</div>";
}
const scenes108=[["问候",/好|见|谢|早安/],["家庭",/爸|妈|姐|兄|妹|弟|家|屋|妻|老公/],["饮食",/食|饭|餐|饼|粉|粥|饮|水|菜/],["买卖",/买|卖|钱|贵|块|斤|老板|便宜/],["出行",/来|去|车|站|路|行|到/],["天气",/热|冷|雨|风|天气/],["时间",/日|明|今|早|晚|时|年|夜/],["求助",/帮|请|借|报警|打电话/],["工作",/工|班|做|事|老板/],["渔农",/鱼|海|田|种|虾|农/],["节庆",/节|中秋|新年|月饼|红包/],["日常交流",/./],["全部",/./]];
// Preserve source cue IDs; short conversational subtitles are useful too.
function uniquePracticeRows(rows){
 const seen=new Set();
 return rows.filter(c=>{
   const key=String(c.text||"").replace(/[\s，。！？、,.!?]/g,"");
   if(key.length<2||seen.has(key))return false;
   seen.add(key);return true;
 });
}
const shortPractice108=new Set(["真便宜","几点啦","好啊","保重","来啊","放手","无得","汝先","给汝","让开","注意","玩啊","我饱了","我请客","等一等","慢一点","不要紧","没问题","无担心","无客气","帮帮我","怎么样","汝呢","无使惊","太好了","我也是","我同意","让我来","我保证","我拒绝","别客气","我迷路了"]);
const reconstructed108=[{"cue_id":"R001","parts":["H0889","H0890"],"scene":"家庭","subtitle":"这只狗无咬人","source":"BV1HL4y1H7Ug","start_cs":179614,"end_cs":179873,"status":"reconstructed_subtitle_pending_audio_review"},{"cue_id":"R002","parts":["H1105","H1106"],"scene":"工作","subtitle":"伊工作效率好高","source":"BV1HL4y1H7Ug","start_cs":224721,"end_cs":225005,"status":"reconstructed_subtitle_pending_audio_review"},{"cue_id":"R003","parts":["H1126","H1127"],"scene":"工作","subtitle":"我要做的工作太多了","source":"BV1HL4y1H7Ug","start_cs":229377,"end_cs":229641,"status":"reconstructed_subtitle_pending_audio_review"},{"cue_id":"R004","parts":["H1154","H1155"],"scene":"日常交流","subtitle":"汝是离开还是留下","source":"BV1HL4y1H7Ug","start_cs":236233,"end_cs":236467,"status":"reconstructed_subtitle_pending_audio_review"},{"cue_id":"R005","parts":["H1163","H1164"],"scene":"日常交流","subtitle":"汝要举行聚会吗","source":"BV1HL4y1H7Ug","start_cs":238578,"end_cs":238811,"status":"reconstructed_subtitle_pending_audio_review"},{"cue_id":"R006","parts":["H1205","H1206","H1207"],"scene":"工作","subtitle":"我今天上班迟到了","source":"BV1HL4y1H7Ug","start_cs":247285,"end_cs":247630,"status":"reconstructed_subtitle_pending_audio_review"},{"cue_id":"R007","parts":["H1246","H1247"],"scene":"工作","subtitle":"我想有一份兼职工作","source":"BV1HL4y1H7Ug","start_cs":255862,"end_cs":256177,"status":"reconstructed_subtitle_pending_audio_review"},{"cue_id":"R008","parts":["H1266","H1267"],"scene":"出行","subtitle":"我的行李还在上面","source":"BV1HL4y1H7Ug","start_cs":260377,"end_cs":260636,"status":"reconstructed_subtitle_pending_audio_review"},{"cue_id":"R009","parts":["H1276","H1277"],"scene":"日常交流","subtitle":"跟汝说话好愉快","source":"BV1HL4y1H7Ug","start_cs":262391,"end_cs":262647,"status":"reconstructed_subtitle_pending_audio_review"},{"cue_id":"R010","parts":["H1292","H1293"],"scene":"日常交流","subtitle":"我们意见无统一","source":"BV1HL4y1H7Ug","start_cs":265713,"end_cs":265902,"status":"reconstructed_subtitle_pending_audio_review"},{"cue_id":"R011","parts":["H1302","H1303"],"scene":"日常交流","subtitle":"汝看上去很无在乎","source":"BV1HL4y1H7Ug","start_cs":267872,"end_cs":268129,"status":"reconstructed_subtitle_pending_audio_review"},{"cue_id":"R012","parts":["H1315","H1316","H1317"],"scene":"工作","subtitle":"伊觉得我讲课很有趣","source":"BV1HL4y1H7Ug","start_cs":270945,"end_cs":271310,"status":"reconstructed_subtitle_pending_audio_review"},{"cue_id":"R013","parts":["H1339","H1340"],"scene":"饮食","subtitle":"我想食一个冰淇淋","source":"BV1HL4y1H7Ug","start_cs":275856,"end_cs":276110,"status":"reconstructed_subtitle_pending_audio_review"},{"cue_id":"R014","parts":["H1346","H1347"],"scene":"日常交流","subtitle":"我在这件事上花了不少时间","source":"BV1HL4y1H7Ug","start_cs":277453,"end_cs":277790,"status":"reconstructed_subtitle_pending_audio_review"},{"cue_id":"R015","parts":["H1349","H1350"],"scene":"求助","subtitle":"我在这附近掉了钥匙","source":"BV1HL4y1H7Ug","start_cs":278233,"end_cs":278560,"status":"reconstructed_subtitle_pending_audio_review"},{"cue_id":"R016","parts":["H1409","H1410","H1411"],"scene":"日常交流","subtitle":"我把汝当成我的朋友","source":"BV1HL4y1H7Ug","start_cs":290677,"end_cs":291027,"status":"reconstructed_subtitle_pending_audio_review"},{"cue_id":"R017","parts":["H1413","H1414","H1415"],"scene":"出行","subtitle":"我每日踩单车上落班","source":"BV1HL4y1H7Ug","start_cs":291510,"end_cs":291905,"status":"reconstructed_subtitle_pending_audio_review"},{"cue_id":"R018","parts":["H1428","H1429"],"scene":"饮食","subtitle":"瓶子里有糖吗","source":"BV1HL4y1H7Ug","start_cs":294696,"end_cs":294946,"status":"reconstructed_subtitle_pending_audio_review"},{"cue_id":"R019","parts":["D0739","D0740","D0741"],"scene":"工作","subtitle":"文科班科目除了语文数学英语还有历史政治地理体育","source":"BV1dM4y1w7MZ","start_cs":146773,"end_cs":147438,"status":"reconstructed_subtitle_pending_audio_review"},{"cue_id":"R020","parts":["D1071","D1072"],"scene":"节庆","subtitle":"十五的月亮十六圆","source":"BV1dM4y1w7MZ","start_cs":209236,"end_cs":209459,"status":"reconstructed_subtitle_pending_audio_review"},{"cue_id":"R021","parts":["D1585","D1586"],"scene":"家庭","subtitle":"不是一见钟情也不是说停就停","source":"BV1dM4y1w7MZ","start_cs":295264,"end_cs":295606,"status":"reconstructed_subtitle_pending_audio_review"},{"cue_id":"R022","parts":["H0816","H0817"],"scene":"日常交流","subtitle":"我有一个咪想给汝看","source":"BV1HL4y1H7Ug","start_cs":165644,"end_cs":165954,"status":"reconstructed_subtitle_pending_audio_review"},{"cue_id":"R023","parts":["H0953","H0954"],"scene":"日常交流","subtitle":"伊的样子好搞笑","source":"BV1HL4y1H7Ug","start_cs":190677,"end_cs":190921,"status":"reconstructed_subtitle_pending_audio_review"},{"cue_id":"R024","parts":["H1005","H1006"],"scene":"日常交流","subtitle":"汝们让伊安静一下","source":"BV1HL4y1H7Ug","start_cs":202433,"end_cs":202673,"status":"reconstructed_subtitle_pending_audio_review"},{"cue_id":"R025","parts":["H1108","H1109"],"scene":"工作","subtitle":"只要无是做工伊做咪都得","source":"BV1HL4y1H7Ug","start_cs":225526,"end_cs":225774,"status":"reconstructed_subtitle_pending_audio_review"},{"cue_id":"R026","parts":["H1393","H1394"],"scene":"饮食","subtitle":"先食点肯德基","source":"BV1HL4y1H7Ug","start_cs":287314,"end_cs":287576,"status":"reconstructed_subtitle_pending_audio_review"},{"cue_id":"R027","parts":["H1420","H1421","H1422"],"scene":"日常交流","subtitle":"今天我无可能去看伊","source":"BV1HL4y1H7Ug","start_cs":293058,"end_cs":293421,"status":"reconstructed_subtitle_pending_audio_review"},{"cue_id":"R028","parts":["D1027","D1028"],"scene":"工作","subtitle":"有脚有手做咪无去找个工作","source":"BV1dM4y1w7MZ","start_cs":200903,"end_cs":201186,"status":"reconstructed_subtitle_pending_audio_review"},{"cue_id":"R029","parts":["D1062","D1063"],"scene":"节庆","subtitle":"祝大家中秋节快乐","source":"BV1dM4y1w7MZ","start_cs":207266,"end_cs":207556,"status":"reconstructed_subtitle_pending_audio_review"},{"cue_id":"R030","parts":["D1088","D1089"],"scene":"节庆","subtitle":"好消息中秋放假三天","source":"BV1dM4y1w7MZ","start_cs":213105,"end_cs":213375,"status":"reconstructed_subtitle_pending_audio_review"},{"cue_id":"R031","parts":["H0616","H0617"],"scene":"日常交流","subtitle":"那谣言无有根据","source":"BV1HL4y1H7Ug","start_cs":128982,"end_cs":129259,"status":"reconstructed_subtitle_pending_audio_review"},{"cue_id":"R032","parts":["H0756","H0757"],"scene":"日常交流","subtitle":"咪咪时候建造的","source":"BV1HL4y1H7Ug","start_cs":154842,"end_cs":155065,"status":"reconstructed_subtitle_pending_audio_review"},{"cue_id":"R033","parts":["H0813","H0814"],"scene":"日常交流","subtitle":"我终于找到汝了","source":"BV1HL4y1H7Ug","start_cs":164968,"end_cs":165236,"status":"reconstructed_subtitle_pending_audio_review"},{"cue_id":"R034","parts":["H0861","H0862"],"scene":"日常交流","subtitle":"学校关灯了","source":"BV1HL4y1H7Ug","start_cs":174680,"end_cs":174905,"status":"reconstructed_subtitle_pending_audio_review"},{"cue_id":"R035","parts":["H0864","H0865"],"scene":"买卖","subtitle":"伊们按时收费","source":"BV1HL4y1H7Ug","start_cs":175233,"end_cs":175492,"status":"reconstructed_subtitle_pending_audio_review"},{"cue_id":"R036","parts":["H1073","H1074"],"scene":"日常交流","subtitle":"有事无使瞒我","source":"BV1HL4y1H7Ug","start_cs":218316,"end_cs":218531,"status":"reconstructed_subtitle_pending_audio_review"}];
const curatedScene108={"CH02":"问候","CH03":"问候","CH04":"问候","D0202":"问候","D0204":"问候","D0208":"问候","D0210":"问候","D0212":"问候","D0215":"问候","D0227":"问候","D0235":"问候","D0347":"问候","ci02":"家庭","H0112":"家庭","Sz01":"饮食","Sz13":"饮食","D0051":"饮食","D0058":"饮食","D0062":"饮食","D0085":"饮食","D0434":"饮食","D0447":"饮食","D0792":"饮食","H0177":"饮食","H0217":"饮食","D0120":"买卖","D0124":"买卖","D0126":"买卖","D0131":"买卖","D0133":"买卖","D0182":"买卖","D0791":"买卖","D0957":"买卖","D0958":"买卖","D0970":"买卖","D0971":"买卖","D0976":"买卖","D0977":"买卖","H0232":"买卖","ci04":"出行","ci05":"出行","ci06":"出行","ci08":"出行","ci09":"出行","ci10":"出行","ci11":"出行","D0223":"出行","D0902":"出行","D0904":"出行","D0906":"出行","D0907":"出行","D0916":"出行","D0917":"出行","ci07":"时间","D0860":"时间","H0201":"时间","ci01":"求助","D1032":"求助","D1721":"求助","D1745":"求助","H0252":"求助","D0544":"工作","D0546":"工作","D0556":"工作","D0560":"工作","D0563":"工作","D0565":"工作","D0600":"工作","D0602":"工作","D0613":"工作","D0723":"工作","D0746":"工作","D0777":"工作","H1038":"工作","D0719":"节庆","D1074":"节庆","gg01":"日常交流","gg02":"日常交流","gg03":"日常交流","gg04":"日常交流","D0056":"日常交流","D0057":"日常交流","D0060":"日常交流","D0061":"日常交流","D0081":"日常交流","D0083":"日常交流","D0129":"日常交流","D0237":"日常交流","D0239":"日常交流","D0241":"日常交流","D0243":"日常交流","D0252":"日常交流","D0264":"日常交流","D0649":"日常交流","D0653":"日常交流","D0661":"日常交流","D0675":"日常交流","D0779":"日常交流","D0780":"日常交流","D0787":"日常交流","D0854":"日常交流","D0862":"日常交流","D0863":"日常交流","D1014":"日常交流","D1019":"日常交流","D1022":"日常交流","D1036":"日常交流","D1037":"日常交流","D1039":"日常交流","D1040":"日常交流","D1794":"日常交流","D1796":"日常交流","D1812":"日常交流","D1820":"日常交流","H0191":"日常交流","H0302":"日常交流","H0416":"日常交流","D1541":"家庭","D1591":"家庭","D1593":"家庭","D1596":"家庭","D1605":"家庭","H0124":"家庭","H0300":"家庭","H0961":"家庭","H1055":"家庭","H0144":"问候","H0157":"问候","H0159":"问候","H0213":"问候","H0223":"问候","H0392":"问候","H0250":"问候","D2000":"饮食","D2001":"饮食","H0134":"饮食","H0142":"饮食","H0483":"饮食","D1910":"买卖","D1915":"买卖","H0042":"出行","H0044":"出行","H0207":"出行","H0256":"出行","H0276":"出行","H0284":"出行","H0347":"出行","H0434":"出行","H1024":"出行","H0197":"天气","D1988":"时间","H0102":"时间","H0171":"时间","H0185":"时间","H0278":"时间","H0349":"时间","H0362":"时间","H0711":"时间","D1718":"求助","D1724":"求助","D1725":"求助","D1730":"求助","D1732":"求助","D1733":"求助","D1735":"求助","D1743":"求助","D1744":"求助","D1748":"求助","H0110":"求助","H0130":"求助","H0136":"求助","H0155":"求助","H0193":"求助","H0209":"求助","H0234":"求助","H0254":"求助","H0304":"求助","H0472":"求助","H1426":"求助","H1435":"求助","H0173":"工作","H0390":"工作","H0436":"工作","D2051":"节庆","D2074":"节庆","D2081":"节庆","D1557":"日常交流","D1579":"日常交流","D1799":"日常交流","D1806":"日常交流","D1816":"日常交流","D1822":"日常交流","D1827":"日常交流","D1975":"日常交流","D1979":"日常交流","D2006":"日常交流","D2008":"日常交流","H0001":"日常交流","H0003":"日常交流","H0032":"日常交流","H0036":"日常交流","H0048":"日常交流","H0088":"日常交流","H0090":"日常交流","H0092":"日常交流","H0094":"日常交流","H0114":"日常交流","H0116":"日常交流","H0120":"日常交流","H0122":"日常交流","H0128":"日常交流","H0149":"日常交流","H0151":"日常交流","H0153":"日常交流","H0165":"日常交流","H0167":"日常交流","H0169":"日常交流","H0175":"日常交流","H0181":"日常交流","H0187":"日常交流","H0195":"日常交流","H0199":"日常交流","H0203":"日常交流","H0205":"日常交流","H0211":"日常交流","H0215":"日常交流","H0219":"日常交流","H0221":"日常交流","H0230":"日常交流","H0243":"日常交流","H0245":"日常交流","H0258":"日常交流","H0260":"日常交流","H0267":"日常交流","H0274":"日常交流","H0280":"日常交流","H0282":"日常交流","H0289":"日常交流","H0298":"日常交流","H0306":"日常交流","H0311":"日常交流","H0330":"日常交流","H0375":"日常交流","H0463":"日常交流","H0477":"日常交流","H0479":"日常交流","H0481":"日常交流","H0542":"日常交流","H0560":"日常交流","H0688":"日常交流","H0921":"日常交流","H0956":"日常交流","H1003":"日常交流","H1011":"日常交流","H1013":"日常交流","H1060":"日常交流","H1132":"日常交流","H1213":"日常交流","H1309":"日常交流","H1319":"日常交流","H1352":"日常交流","H1353":"日常交流","CH01":"问候","CH05":"问候","H0054":"问候","H0060":"问候","H0070":"问候","H0140":"问候","H0183":"问候","D1561":"问候","D1555":"家庭","H0040":"饮食","H0046":"饮食","D0135":"饮食","D0143":"买卖","D0942":"买卖","D0875":"出行","D0877":"出行","D0881":"出行","D0885":"出行","D0887":"出行","D0891":"出行","H0050":"出行","H0068":"出行","H0360":"出行","H0076":"求助","H0108":"求助","H0161":"求助","H0381":"求助","H0096":"求助","D1079":"天气","H0034":"工作","H0324":"工作","D0040":"日常交流","D0042":"日常交流","D0044":"日常交流","D0114":"日常交流","D0122":"日常交流","D0554":"日常交流","D1559":"日常交流","D1795":"日常交流","D1815":"日常交流","H0005":"日常交流","H0007":"日常交流","H0009":"日常交流","H0011":"日常交流","H0013":"日常交流","H0015":"日常交流","H0017":"日常交流","H0019":"日常交流","H0026":"日常交流","H0028":"日常交流","H0030":"日常交流","H0052":"日常交流","H0058":"日常交流","H0062":"日常交流","H0064":"日常交流","H0066":"日常交流","H0074":"日常交流","H0082":"日常交流","H0084":"日常交流","H0086":"日常交流","H0098":"日常交流","H0100":"日常交流","H0106":"日常交流","H0118":"日常交流","H0126":"日常交流","H0163":"日常交流","H0179":"日常交流","H1437":"日常交流","R001":"家庭","R002":"工作","R003":"工作","R004":"日常交流","R005":"日常交流","R006":"工作","R007":"工作","R008":"出行","R009":"日常交流","R010":"日常交流","R011":"日常交流","R012":"工作","R013":"饮食","R014":"日常交流","R015":"求助","R016":"日常交流","R017":"出行","R018":"饮食","D1016":"日常交流","H0225":"日常交流","H1407":"日常交流","D1567":"家庭","D2064":"节庆","D2069":"节庆","R019":"工作","R020":"节庆","R021":"家庭","R022":"日常交流","D1637":"饮食","D1627":"饮食","D1629":"饮食","D1641":"饮食","D1639":"饮食","D1645":"饮食","D1643":"饮食","BZ07":"家庭","BZ08":"家庭","BZ09":"家庭","BZ10":"家庭","BZ14":"家庭","BZ30":"家庭","BZ31":"家庭","BZ32":"家庭","D0763":"家庭","D1334":"家庭","D0769":"家庭","D0771":"家庭","D0773":"家庭","D1715":"求助","D1713":"求助","D1705":"求助","D1689":"求助","D0579":"工作","D0581":"工作","D0583":"工作","D0362":"日常交流","D0623":"日常交流","D1623":"饮食","D1625":"饮食","D1633":"饮食","D1635":"饮食","D1647":"饮食","D1649":"饮食","D1651":"饮食","D0418":"饮食","D0420":"饮食","D0424":"饮食","D0426":"饮食","D1133":"饮食","D1135":"饮食","D1141":"饮食","D1143":"饮食","D1145":"饮食","D1147":"饮食","D0286":"家庭","D0290":"家庭","D0292":"家庭","D0294":"家庭","D0748":"家庭","D0750":"家庭","D0752":"家庭","D0754":"家庭","D0775":"家庭","D1324":"家庭","D1326":"家庭","D1332":"家庭","D1336":"家庭","D1683":"求助","D1685":"求助","D1687":"求助","D1693":"求助","D1699":"求助","D1701":"求助","D1703":"求助","D1707":"求助","D1709":"求助","D1711":"求助","D0926":"买卖","D0928":"买卖","D0930":"买卖","D0932":"买卖","D1843":"买卖","D1845":"买卖","D1881":"买卖","D1885":"买卖","D1889":"买卖","D1895":"买卖","D0585":"工作","D0587":"工作","D0589":"工作","D0352":"日常交流","D0354":"日常交流","D0356":"日常交流","D0366":"日常交流","D0370":"日常交流","D0625":"日常交流","R023":"日常交流","R024":"日常交流","R025":"工作","R026":"饮食","R027":"日常交流","Sz02":"饮食","Sz03":"饮食","Sz04":"饮食","Sz05":"饮食","Sz06":"饮食","Sz07":"饮食","Sz08":"饮食","Sz09":"饮食","Sz10":"饮食","Sz11":"饮食","Sz12":"饮食","D1621":"饮食","D1631":"饮食","D0116":"买卖","D0149":"买卖","D0151":"买卖","D0153":"买卖","D0155":"买卖","D0171":"买卖","D0172":"买卖","D0173":"买卖","D0175":"买卖","D0176":"买卖","D0177":"买卖","D0178":"买卖","D0631":"日常交流","H1307":"日常交流","D1537":"日常交流","D1551":"日常交流","D1065":"节庆","D1066":"节庆","D2048":"节庆","D1085":"工作","D0836":"时间","D0840":"时间","D0849":"时间","D0858":"时间","BZ05":"家庭","BZ06":"家庭","BZ11":"家庭","H1402":"日常交流","R028":"工作","R029":"节庆","R030":"节庆","R031":"日常交流","R032":"日常交流","R033":"日常交流","R034":"日常交流","R035":"买卖","R036":"日常交流"};
const sceneVocabulary108=new Set(["D1637","D1627","D1629","D1641","D1639","D1645","D1643","BZ07","BZ08","BZ09","BZ10","BZ14","BZ30","BZ31","BZ32","D0763","D1334","D0769","D0771","D0773","D1715","D1713","D1705","D1689","D0579","D0581","D0583","D0362","D0623","D1623","D1625","D1633","D1635","D1647","D1649","D1651","D0418","D0420","D0424","D0426","D1133","D1135","D1141","D1143","D1145","D1147","D0286","D0290","D0292","D0294","D0748","D0750","D0752","D0754","D0775","D1324","D1326","D1332","D1336","D1683","D1685","D1687","D1693","D1699","D1701","D1703","D1707","D1709","D1711","D0926","D0928","D0930","D0932","D1843","D1845","D1881","D1885","D1889","D1895","D0585","D0587","D0589","D0352","D0354","D0356","D0366","D0370","D0625","Sz02","Sz03","Sz04","Sz05","Sz06","Sz07","Sz08","Sz09","Sz10","Sz11","Sz12","D1621","D1631","D0116","D0149","D0151","D0153","D0155","D0171","D0172","D0173","D0175","D0176","D0177","D0178","D0631","H1307","D1537","D1551","D1065","D1066","D2048","D1085","D0836","D0840","D0849","D0858","BZ05","BZ06","BZ11","H1402"]);
for(const r of reconstructed108){const first=cueByCode.get(r.parts[0]);const c={...first,code:r.cue_id,i:cueRows.length,text:r.subtitle,gloss:"连续字幕整理，尚待听审",start:r.start_cs,end:r.end_cs,value:norm(reading(r.subtitle).filter(Boolean).join(" "))};c.plain=untoned(c.value);c.playIndex=playbackRows.length;playbackRows.push(c);cueRows.push(c);cueByCode.set(c.code,c);}
const practice108=uniquePracticeRows(cueRows.filter(c=>curatedScene108[c.code]));
function sceneDictionary108(c){
 const line=c.text, matches=words.filter(w=>w.word.length>1&&line.includes(w.word)).sort((a,b)=>b.word.length-a.word.length);
 const entries=[],seen=new Set();
 for(let i=0;i<line.length;){
  const w=matches.find(w=>line.startsWith(w.word,i))||characters.get(line[i]);
  if(w){if(!seen.has(w.word)){entries.push(w);seen.add(w.word);}i+=w.word.length||1;}else i++;
 }
 return entries.map(w=>btn(bottle(w.word),"detail("+w.id+")")).join("");
}
let sceneQuery="",sceneN=0,chosen108=read("practice108",[]);
const pairCache108=new Map();
function related108(c){
 if(pairCache108.has(c.code))return pairCache108.get(c.code);
 const s=clean(c.text),chars=[...new Set(s.replace(/[我汝伊个的有是啊啦咧了也都]/g,""))];
 const links=practice108.filter(v=>v.code!==c.code&&v.text!==c.text&&
 (v.bvid!==c.bvid||v.end<=c.start||v.start>=c.end)).map(v=>{
 const t=clean(v.text),same=curatedScene108[c.code]===curatedScene108[v.code];
 const overlap=chars.filter(x=>t.includes(x)).length;
 let score=overlap*4+(same?3:0);
 for(let i=1;i<s.length;i++)if(t.includes(s.slice(i-1,i+1)))score+=6;
 return {v,score,near:Math.abs(c.i-v.i)};
 }).filter(x=>x.score>0).sort((x,y)=>y.score-x.score||x.near-y.near).slice(0,3).map(x=>x.v);
 pairCache108.set(c.code,links);return links;
}
function sceneRows108(n=sceneN,k=0){
 sceneN=n;
 const list=practice108.filter(c=>(n===-1?chosen108.includes(c.code):n===scenes108.length-1||curatedScene108[c.code]===scenes108[n][0])&&norm(c.text+(c.gloss||"")+c.value+c.plain).includes(sceneQuery));
 const size=12,offset=Math.max(0,Math.min(k,Math.max(0,Math.ceil(list.length/size)-1)));
 const go=(i,j=0)=>"sceneRows108("+i+","+j+")";
 const tabs=scenes108.map(([t],i)=>btn(t+" · "+practice108.filter(c=>i===scenes108.length-1||curatedScene108[c.code]===t).length,go(i),i===n)).join("");
 $("#scenes108").innerHTML='<div class="sceneTabsUnified">'+tabs+'</div><div id="compose108">'+composePanel108()+'</div><div class="sceneListHead"><h3>'+(n===-1?"收藏复习":scenes108[n][0])+' <small>'+list.length+' 句</small></h3>'+btn("收藏复习",go(-1),n===-1)+'</div>'+
 (list.length?list.slice(offset*size,(offset+1)*size).map(c=>'<article class="sceneSentenceUnified soundCard"><small>'+bottle(curatedScene108[c.code])+' · '+(sceneVocabulary108.has(c.code)?'词汇':'表达')+'</small>'+'<div class="sceneSentenceTop"><strong>'+bottle(c.text)+'</strong>'+sceneAudio108(c)+'</div>'+(c.gloss?'<p>'+bottle(c.gloss)+'</p>':'')+'<details><summary>对照听 · 相关表达与字词</summary><div>'+sceneDictionary108(c)+'</div><small>字典匹配 · 义项与连读待校</small><div>'+related108(c).map(v=>'<div class="sceneRelatedAudio"><span>'+bottle(v.text)+'</span> '+sceneAudio108(v)+'</div>').join("")+'</div><small>'+bottle(c.topic)+' · '+stamp(c.start)+' · 教学字幕待听审</small></details>'+btn(chosen108.includes(c.code)?"取消收藏":"收藏","toggle108("+c.i+","+offset+")")+'</article>').join("")+'<div class="scenePagerUnified">'+(offset?btn("上一页",go(n,offset-1)):"")+jumpBox(offset+1,Math.ceil(list.length/size),"sceneRows108("+n+",targetIndex)")+(offset+1<Math.ceil(list.length/size)?btn("下一页",go(n,offset+1)):"")+'</div>':'<p>暂无匹配的语句。</p>');
}
function toggle108(i,k){
 const id=cueRows[i].code;
 chosen108=chosen108.includes(id)?chosen108.filter(x=>x!==id):[...chosen108,id];
 localStorage.setItem("practice108",JSON.stringify(chosen108));sceneRows108(sceneN,k);
}
const historyHashes=["#history","#history-geology","#history-human"];
const mainHashes={0:"#dictionary",1:"#sentence",2:"#poetry",7:"#listen",8:"#culture",9:"#history",10:"#yubao",11:"#tts"};
function navigateMain(n){
  if(location.hash!==mainHashes[n]) location.hash=mainHashes[n];
  else render(n);
}
function route109(){
  render(historyHashes.includes(location.hash)?9:Number(Object.keys(mainHashes).find(k=>mainHashes[k]===location.hash)||0));
}
window.addEventListener("hashchange",route109);
route109();
