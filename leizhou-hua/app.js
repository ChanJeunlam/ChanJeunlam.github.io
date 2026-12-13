const $ = (s) => document.querySelector(s),
  body = $("#body"),
  modal = $("dialog");
const pages = ["查词", "组句", "诗词", "学习", "共建", "助手", "收藏"];
let page = 0,
  group = "全部",
  query = "",
  saved = [],
  speaker = 0;
try {
  saved = JSON.parse(localStorage.getItem("saved") || "[]");
} catch {}
function btn(label, fn, active = false) {
  return (
    '<button class="' +
    (active ? "on" : "") +
    '" onclick="' +
    fn +
    '">' +
    label +
    "</button>"
  );
}
if (window.indexedDB)
  clipStore("getAllKeys")
    .then((keys) => keys.forEach((k) => localKeys.add(k)))
    .catch(() => {});
function render(n) {
  stopAudio();
  page = n;
  $("nav").innerHTML = pages
    .map((p, i) => btn(p, "render(" + i + ")", i === page))
    .join("");
  $("#hero").hidden = !!page;
  if (n === 1) return sentence(speaker);
  if (n === 2) return poems();
  if (n === 3) return study();
  if (n === 4) return community();
  if (n === 5) return assistant();
  body.innerHTML =
    (n === 0
      ? '<input type="search" aria-label="查词" placeholder="查汉字、普通话释义或雷州拼音，如 吃饭、zui2"><div id="filters"></div>'
      : "") + '<div id="list"></div>';
  if (!n) {
    const search = $("input");
    search.value = query;
    search.oninput = () => {
      silence();
      query = search.value;
      group = "全部";
      list();
    };
  }
  list();
}
const norm = (s) => s.toLowerCase().replace(/\s/g, "");
function list() {
  if (!page)
    $("#filters").innerHTML = ["全部", ...new Set(words.map((w) => w.group))]
      .map((g) => btn(g, "group='" + g + "';list()", g === group))
      .join("");
  const full = !page && fullText(query);
  if (full) {
    $("#list").innerHTML = full;
    return;
  }
  const found = words.filter((w) =>
    page
      ? saved.includes(w.word)
      : (group === "全部" || w.group === group) &&
        [w.word, w.orig, w.meaning, w.py, w.py.replace(/\d/g, "")].some((s) =>
          norm(s).includes(norm(query)),
        ),
  );
  if (query && !page)
    found.sort((a, b) => Number(b.word === query) - Number(a.word === query));
  $("#list").innerHTML =
    '<div class="row"><h2>' +
    (page ? "我的收藏" : query ? "搜索结果" : "基础字词") +
    "</h2><small>" +
    found.length +
    ' 条 · 点词听合成音</small></div><div class="grid">' +
    found
      .map(
        (w) =>
          '<button class="box" onclick="detail(' +
          words.indexOf(w) +
          ')"><span><b>' +
          w.word +
          "</b><small>" +
          (saved.includes(w.word) ? "★ " : "") +
          w.group +
          "</small></span><em>" +
          w.py +
          "</em><p>" +
          w.meaning +
          "</p></button>",
      )
      .join("") +
    "</div>" +
    (found.length
      ? ""
      : page
        ? "打开词条，点「加入收藏」即可保存在本机。"
        : "暂未收录。试试「水」或「我」。");
}
function detail(i) {
  closeStudio();
  const w = words[i];
  $("article").innerHTML =
    "<small>" +
    w.group +
    "　/　雷州拼音</small><h1>" +
    w.word +
    "</h1><p>" +
    w.meaning +
    "</p>" +
    w.py
      .split(" / ")
      .map(
        (p, j) =>
          '<div class="soundrow"><button class="say" onclick="speak(\'' +
          p +
          "',this)\">▶ <em>" +
          p +
          "</em>　" +
          (w.pair ? ["白读 · 口语", "文读 · 书面"][j] : "") +
          "</button><button onclick=\"speak('" +
          p +
          "',this,0.75)\">慢读</button></div>",
      )
      .join("") +
    '<small id="soundStatus" role="status">神经合成试读 · 待母语者校音</small><div><button id="save">' +
    (saved.includes(w.word) ? "取消收藏" : "加入收藏") +
    '</button></div><hr><p>我的录音 · 仅存本机</p><div id="player"></div><label>导入音频 <input type="file" accept="audio/*"></label><p id="msg"></p><small>请仅导入获许可的录音，单条限 8 MB。清理应用数据会移除录音。</small><hr>' +
    (w.rev
      ? '<a target="_blank" rel="noopener" href="https://en.wiktionary.org/w/index.php?oldid=' +
        w.rev +
        '">Wiktionary「' +
        w.orig +
        "」贡献者 ↗</a><br><small>读音资料改编 · CC BY-SA 4.0</small>"
      : "<small>参考 MCPDict 雷州字表 · Kiattan 转写。选读仅供参考，多字词按单字组合，须复核语境与变调。</small>");
  $("#save").onclick = () => {
    const next = saved.includes(w.word)
      ? saved.filter((x) => x !== w.word)
      : [...saved, w.word];
    try {
      localStorage.setItem("saved", JSON.stringify(next));
      saved = next;
      $("#save").textContent = saved.includes(w.word) ? "取消收藏" : "加入收藏";
      if (!page || page === 6) list();
    } catch {
      $("#msg").textContent = "本机存储不可用";
    }
  };
  studio(w);
  if (!modal.open) modal.showModal();
  modal.scrollTop = 0;
  speak(w.py.split(" / ")[0], $(".say"));
}
modal.onclose = () => {
  closeStudio();
  $("article").innerHTML = "";
};
function link(w) {
  const i = words.findIndex((x) => x.word === w);
  return i < 0 ? w : btn(w, "detail(" + i + ")");
}
function sentence(i) {
  silence();
  speaker = i;
  const base = i - (i % 3);
  const [text, zh, py] = drills[i];
  body.innerHTML =
    "<h2>日常组句</h2><section><p>换一个人称，再选下面的动作。</p>" +
    ["我", "汝", "伊"]
      .map((x, j) => btn(x, "sentence(" + (base + j) + ")", i % 3 === j))
      .join("") +
    '<div><button class="verse" onclick="speak(phrases[speaker],this)">' +
    rubyLine(text, py) +
    "。</button></div><p>普通话　" +
    zh +
    "。</p>" +
    readPhrase(i) +
    '<small>教学拟句，语法和连读待母语者审校。</small></section><h3>换个说法 · 20 组</h3><div class="verbs">' +
    drills
      .map(([t], k) =>
        k % 3
          ? ""
          : btn(t.slice(1), "sentence(" + (k + (i % 3)) + ")", k === base),
      )
      .join("") +
    "</div>";
}
function poems() {
  body.innerHTML =
    "<h2>整诗朗读 · " +
    anthology.length +
    ' 首</h2><p>点击诗文播放或暂停。上方小字为候选读音，数字为调号，文白读法待核。</p><input type="search" placeholder="搜诗名、诗人或诗句" aria-label="搜诗词"><div class="anthology"></div>';
  const search = $("main input");
  search.oninput = () => {
    silence();
    $(".anthology").innerHTML =
      anthology
        .map(([name, author, lines], i) =>
          (name + author + lines.join("")).includes(search.value.trim())
            ? poemCard(i)
            : "",
        )
        .join("") || "没有匹配的诗词";
  };
  search.oninput();
}
render(0);
