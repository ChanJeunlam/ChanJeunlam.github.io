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
function render(n) {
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
    ' 条</small></div><div class="grid">' +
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
          "<p><em>" +
          p +
          "</em> " +
          (w.pair ? ["白读 · 口语", "文读 · 书面"][j] : "") +
          "</p>",
      )
      .join("") +
    '<button id="save">' +
    (saved.includes(w.word) ? "取消收藏" : "加入收藏") +
    '</button><small id="msg" role="status"></small>';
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
  if (!modal.open) modal.showModal();
  modal.scrollTop = 0;
}
modal.onclose = () => {
  $("article").innerHTML = "";
};
function link(w) {
  const i = words.findIndex((x) => x.word === w);
  return i < 0 ? w : btn(w, "detail(" + i + ")");
}
function sentence(i) {
  speaker = i;
  const base = i - (i % 3);
  const [text, zh, py] = drills[i];
  body.innerHTML =
    "<h2>日常组句</h2><section><p>换一个人称，再选下面的动作。</p>" +
    ["我", "汝", "伊"]
      .map((x, j) => btn(x, "sentence(" + (base + j) + ")", i % 3 === j))
      .join("") +
    '<div class="verse">' +
    rubyLine(text, py) +
    "。</div><p>普通话　" +
    zh +
    "。</p>" +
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
    "<h2>诗词注音 · " +
    anthology.length +
    ' 首</h2><p>上方小字为候选读音，数字为调号，文白读法待核。</p><input type="search" placeholder="搜诗名、诗人或诗句" aria-label="搜诗词"><div class="anthology"></div>';
  const search = $("main input");
  search.oninput = () => {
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

function credits() {
  const refs = words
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
  $("article").innerHTML =
    '<h2>资料来源</h2><p>部分读音改编自 Wiktionary 各词条贡献者的内容，拼写和字形经过整理，按 <a href="https://creativecommons.org/licenses/by-sa/4.0/" target="_blank" rel="noopener">CC BY-SA 4.0</a> 共享。点击各字词查看原始版本。</p><p>' +
    refs +
    '</p><p>另参考 <a href="https://github.com/osfans/MCPDict" target="_blank" rel="noopener">MCPDict</a> 雷州字表，Kiattan 转写。多字词及诗句注音待核对文白异读和变调。</p>';
  modal.showModal();
  modal.scrollTop = 0;
}
