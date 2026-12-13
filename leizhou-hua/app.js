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
  const found = words.filter((w) =>
    page
      ? saved.includes(w.word)
      : (group === "全部" || w.group === group) &&
        [w.word, w.orig, w.meaning, w.py, w.py.replace(/\d/g, "")].some((s) =>
          norm(s).includes(norm(query)),
        ),
  );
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
    '<small id="soundStatus" role="status">音标合成试读 · 待母语者校音</small><div><button id="save">' +
    (saved.includes(w.word) ? "取消收藏" : "加入收藏") +
    '</button></div><hr><p>我的录音 · 仅存本机</p><div id="player"></div><label>导入音频 <input type="file" accept="audio/*"></label><p id="msg"></p><small>请仅导入获许可的录音，单条限 8 MB。清理应用数据会移除录音。</small><hr><a target="_blank" rel="noopener" href="https://en.wiktionary.org/w/index.php?oldid=' +
    w.rev +
    '">Wiktionary「' +
    w.orig +
    "」贡献者 ↗</a><br><small>读音资料改编 · CC BY-SA 4.0</small>";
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
  const options = ["我", "汝", "伊"];
  body.innerHTML =
    "<h2>饭桌上的一句话</h2><section><p>换一个说话对象，看看句子怎么变。</p><br>" +
    options.map((x, j) => btn(x, "sentence(" + j + ")", i === j)).join("") +
    '<div class="verse">' +
    link(options[i]) +
    link("食饭") +
    "。</div><p>普通话　" +
    ["我", "你", "他 / 她"][i] +
    "吃饭。</p>" +
    readPhrase(i) +
    "<hr><p>人称代词 ＋ 动宾短语</p><p>「食饭」整词记作 jia6 bui1。点上方词语查看单独读音。</p><br><small>教学拟句，待母语者审校。暂不推算连读变调。</small></section>";
}
function poems() {
  body.innerHTML =
    "<h2>诗里查字</h2><p>点红色字听词典首个读音。诗中实际诵读待核。</p>" +
    [
      [
        "静夜思",
        "李白",
        "床前明月光，疑是地上霜。举头望明月，低头思故乡。",
        "月",
      ],
      [
        "春晓",
        "孟浩然",
        "春眠不觉晓，处处闻啼鸟。夜来风雨声，花落知多少。",
        "风",
      ],
    ]
      .map(
        ([name, author, line, focus]) =>
          "<section><strong>" +
          name +
          "</strong>　唐 · " +
          author +
          '<div class="verse">' +
          [...line]
            .map((c) => link(c) + ("，。".includes(c) ? "<br>" : ""))
            .join("") +
          "</div><small>文白对读　·　试着比较「" +
          focus +
          "」的两个读音。</small></section>",
      )
      .join("");
}
render(0);
