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
async function openFreshCulture() {
  const serial = ++cultureRequestSerial;
  if (typeof window.closeCulture === "function") window.closeCulture();
  const cached=window.CULTURE_DATA;
  if(cached?.items?.length) window.showCulture(body);
  else body.textContent="正在读取目录…";
  let online = false;
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 4000);
  try {
    const url = new URL("culture-data.js", location.href);
    url.searchParams.set("fresh", String(Date.now()));
    const response = await fetch(url, {cache:"no-store", signal:controller.signal});
    if (!response.ok) throw new Error("HTTP " + response.status);
    const raw = (await response.text()).trim();
    const match = /^window\.CULTURE_DATA\s*=\s*([\s\S]+);$/.exec(raw);
    if (!match) throw new Error("Invalid catalog format");
    const data = JSON.parse(match[1]);
    if (!Array.isArray(data.items) || !data.items.length || !data.items.every(r=>r.id && Array.isArray(r.categories))) throw new Error("Invalid catalog");
    if (serial !== cultureRequestSerial || page !== 8) return;
    window.CULTURE_DATA = data;
    online = true;
  } catch (error) {
    console.warn("Fresh culture catalog unavailable", error);
  } finally {clearTimeout(timeout);}
  if (serial !== cultureRequestSerial || page !== 8) return;
  if (typeof window.showCulture !== "function") {body.textContent = "文化目录暂未加载，请刷新。"; return;}
  if(!cached?.items?.length)window.showCulture(body);
  else if(online && JSON.stringify(cached.items)!==JSON.stringify(window.CULTURE_DATA.items)){
    const update=document.createElement("button");
    update.textContent="有新内容 · 更新列表";
    update.onclick=()=>{window.closeCulture();window.showCulture(body);};
    body.querySelector(".culture-heading").append(update);
    return;
  }
  const status = body.querySelector(".culture-heading p");
  if (status) status.textContent = "乡音、雷歌、雷剧与生活故事 · "+(window.CULTURE_DATA?.items?.length||0)+" 条 · "+(online?"已联网重新获取":"网络请求失败，显示上次可用目录");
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
  $("nav").innerHTML = [0, 7, 1, 2, 8, 9].map(i => `<button type="button" class="mainNavItem ${n === i ? "on" : ""}" aria-current="${n === i ? "page" : "false"}" onclick="render(${i})"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${navIcons[i]}</svg><span>${i === 9 ? "雷州历史" : pages[i]}</span></button>`).join("");
  if (n === 9) { body.replaceChildren(document.getElementById(historyHashes.includes(location.hash) && location.hash!=="#history" ? location.hash.slice(9)+"Template" : "historyTemplate").content.cloneNode(true)); window.scrollTo(0,0); return; }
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
function pager(total, start, size, fn) {
  if (total <= size) return "";
  return (
    '<div class="pager"><button ' +
    (!start ? "disabled" : "") +
    ' onclick="' +
    fn +
    "(" +
    (start - size) +
    ')">上一页</button><span>' +
    (1 + start / size) +
    " / " +
    Math.ceil(total / size) +
    "</span><button " +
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
  const cues = (own ? btn("听本机候选 · 未复核",own):"")+(contextExamples(w.word)||cueLinks(w.word,3));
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
 <h3>雷州拼音 <small>${attestedForms.has(w.word) ? "词内变读" : "字典本调"} · 合成音待核</small></h3>
 ${w.reference ? "<p>参照「" + w.reference + "」字音，待核对。</p>" : ""}
 ${rows || "<p>字表暂无可核对的雷州音。</p>"}
 ${!single && !["字表原例", "字典变读"].includes(w.origin) ? "<small>按单字注音，词义与连读待核。</small>" : ""}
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

function sentence(i) {
  leavePractice();
  stopVoice();
  speaker = i;
  const base = i - (i % 3),
    [text, zh, py] = drills[i];
  body.innerHTML =
    stageHeading("日常组句", "选一个人称和动作，看看雷州话怎么说。") +
    '<section class="scene108"><h3>听一句，接半句</h3><input type="search" placeholder="搜原话或拼音" aria-label="搜索场景" oninput="sceneQuery=norm(this.value);sceneRows108()"><div id="scenes108"></div></section>'+
    '<div class="builder"><section class="practice"><h3>谁在说</h3>' +
    ["我", "汝", "伊"]
      .map((x, j) => btn(x, "sentence(" + (base + j) + ")", i % 3 === j))
      .join("") +
    '<div class="verse">' +
    rubyLine(text, py) +
    "。</div><p>普通话　" +
    zh +
    "。</p>" +
    '<div class="parallelRows"><b>换个人称听一听</b>'+drills.slice(base,base+3).map(([line],k)=>'<div><span>'+line+'</span>'+realExample(line)+btn("试读","playLines([drills["+(base+k)+"][2]],this)")+'</div>').join("")+'</div>'+
    contextExamples(text) + practiceTools(i) +
    '<div class="row">' +
    realExample(text) + btn(icon + "整句合成试读", "playLines([drills[" + i + "][2]],this)") +
    '<small>教学拟句 · 连读实验</small></div></section><section class="actions"><h3>换个说法 <small>20 组</small></h3><div class="verbs">' +
    drills
      .map(([t], j) =>
        j % 3
          ? ""
          : btn(t.slice(1), "sentence(" + (j + (i % 3)) + ")", j === base),
      )
      .join("") +
    "</div></section></div>" +
    '<section id="slotPractice">'+slotPractice()+'</section><section id="phraseLab">'+phraseLab()+'</section>'+contrastPanel() +
    "<h3>字典例句 · " +
    sentenceBank.length +
    ' 条</h3><input type="search" aria-label="查例句" placeholder="搜例句中的字词或拼音"><section id="samples"></section>';

  sceneQuery="";sceneRows108(0);
  const search = $('[aria-label="查例句"]');
  search.oninput = () => {
    $("#samples").innerHTML =
      sentenceBank
        .map(([s, p], j) =>
          [norm(s + p), untoned(norm(p))].some((a) =>
            a.includes(norm(canonical(search.value))),
          )
            ? sentenceExample(j)
            : "",
        )
        .join("") || "没有匹配的例句";
  };
  search.oninput();
}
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
  show(`<h2>听真人，查字音</h2><p>「原声」从教学视频的对应时间开始播放。「句中」播放含这个字的整句。「相关」提供意思相近的讲法。教学提示按画面整理，可能含借音字，尚待母语者复核。点播放时才联网加载 B 站，原片会继续播放。</p><p>试试「爸」「爸爸」「ba5」或「be6」。默认按雷州拼音排序，可切换到普通话拼音。带数字可指定声调，不带数字可跨调找字。# 列出缺音项。</p>
 <h3>区分拼音体系</h3><p>页面显示雷州字表原拼音，数字是调号。原来输入 zui2、jia6 bui1 仍能检索到水和食饭。切换普通话排序可按 bà、ba4 查找。</p>
 <h3>试读范围</h3><p>标有「合成」「慢读」的按钮才会使用设备内的模拟音。音色机械，不能当作标准示范。组词、句子和诗歌可能读错多音字及连读变调。缺少依据的字保留普通话检索，不用其他语言代读。</p>
 <p>收录 8,105 个规范字和方言扩展字，共 ${count(originStat)} 个字头有候选音。通用组词供查字，不保证是雷州话惯用说法。</p>`);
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
    '<details><summary>录一遍，对照听</summary><p>仅保存在当前页面，离开前可下载。请只录制本人或已获同意的声音。</p><button onclick="recordDrill(this,'+i+')">开始录音</button><div class="take"></div></details></section>';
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
    '<p>展开诗句，点字查读音。先听慢读，再尝试背诵。文读和连读均待核。</p>'+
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
    <div id="toneRows"></div><small>按词典调号分组，空格表示暂未收录。试听为实验合成，实际连读可能变调。</small>`);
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
  const options=cueRows.filter(c=>c.text.startsWith(prefix)&&c.text.length>=4);
  const c=options[j];
  const change=(k,m)=>"document.getElementById('slotPractice').innerHTML=slotPractice("+k+","+m+")";
  return "<h3>换半句，听整句</h3><small>先选开头，再换后半句。保留教学原字幕，部分含普通话。</small><div>"+
    starts.map((s,k)=>btn(s+"…",change(k,0),k===n)).join("")+
    '</div><p class="slotLine">'+prefix+"<strong>"+bottle(c.text.slice(2))+"</strong></p>"+
    options.map((r,k)=>btn(bottle(r.text.slice(2)),change(n,k),k===j)).join("")+
    '<p>'+cueButton(c,"听这一句")+' '+btn("下一句",change(n,(j+1)%options.length))+'</p>'+
    [...c.text].map(ch=>characters.has(ch)?btn(ch,"detail("+characters.get(ch).id+")"):"").join("");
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
  const rows=cueRows.filter(c=>[...c.text].length>=4 && rule.test(c.text));
  const go=(i)=>"phraseLab("+i+");document.getElementById('phraseLab').scrollIntoView({block:'center'})";
  return '<h3>从原话学组句</h3>'+patterns.map(([t],i)=>btn(t,"document.getElementById('phraseLab').innerHTML="+go(i),i===n)).join("")+
    '<p>'+hint+' · '+rows.length+' 条教学片段</p><div class="cueGrid">'+rows.slice(offset,offset+6).map(cueCard).join("")+'</div>'+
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
 '<div>'+(offset?btn("上一组",go(n,offset-8)):"")+btn("换一组",go(n,(offset+8)%clips.length<8?0:offset+8))+"</div>";
}
const scenes108=[["问候",/好|见|谢|早安/],["家庭",/爸|妈|姐|兄|妹|弟|家|屋|妻|老公/],["饮食",/食|饭|餐|饼|粉|粥|饮|水|菜/],["买卖",/买|卖|钱|贵|块|斤|老板|便宜/],["出行",/来|去|车|站|路|行|到/],["天气",/热|冷|雨|风|天气/],["时间",/日|明|今|早|晚|时|年|夜/],["求助",/帮|请|借|报警|打电话/],["工作",/工|班|做|事|老板/],["渔农",/鱼|海|田|种|虾|农/],["节庆",/节|中秋|新年|月饼|红包/],["全部",/./]];
const practice108=cueRows.filter(c=>[...c.text].length>=4);
let sceneQuery="",sceneN=0,chosen108=read("practice108",[]);
function sceneRows108(n=sceneN,k=0){
 sceneN=n;
 const list=practice108.filter(c=>(n===-1?chosen108.includes(c.code):scenes108[n][1].test(c.text))&&(c.text+c.gloss+c.value+c.plain).includes(sceneQuery));
 const c=list[k],go=(i,j=0)=>"sceneRows108("+i+","+j+")";
 $("#scenes108").innerHTML=scenes108.map(([t],i)=>btn(t,go(i),i===n)).join("")+btn("收藏复习",go(-1),n===-1)+
 (c?'<p>听原话，再试着补全后半句　'+(k+1)+' / '+list.length+'</p>'+cueButton(c,"听原话")+'<details><summary>'+bottle([...c.text].slice(0,2).join(""))+'＿＿</summary><h3>'+bottle(c.text)+'</h3>'+bottle(c.gloss||"教学原字幕，可能包含普通话")+'</details>'+
 btn(chosen108.includes(c.code)?"取消收藏":"收藏","toggle108("+c.i+","+k+")")+btn("上一句",go(n,(k+list.length-1)%list.length))+btn("下一句",go(n,(k+1)%list.length)):"<p>暂无匹配的原话，试试其他关键词或场景。</p>");
}
function toggle108(i,k){
 const id=cueRows[i].code;
 chosen108=chosen108.includes(id)?chosen108.filter(x=>x!==id):[...chosen108,id];
 localStorage.setItem("practice108",JSON.stringify(chosen108));
 sceneRows108(sceneN,sceneN===-1?0:k);
}

const historyHashes=["#history","#history-geology","#history-human"];
function route109(){
  render(historyHashes.includes(location.hash)?9:location.hash==="#culture"?8:location.hash==="#listen"?7:0);
}
window.addEventListener("hashchange",route109);
route109();
