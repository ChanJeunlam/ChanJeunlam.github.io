// 教学片段是按画面和时间整理的弱标注。只把原片用作听辨参考，不将语境、释义或拼音命中当作单字发音。
const lessonAliases = new Map(
  Object.entries({
    吃饭: "食饭",
    喝水: "食水",
    你好: "汝好",
    我爱你: "我爱汝",
    谢谢: "多谢",
  }),
);
const cueRows = lessonIndex.cues.map(
  ([code, source, start, end, text, gloss], i) => {
    const [bvid, topic] = lessonIndex.sources[source];
    const py = reading(text).filter(Boolean).join(" ");
    const value = norm(py);
    return {
      code,
      i,
      source,
      bvid,
      topic,
      start,
      end,
      text,
      gloss,
      value,
      plain: untoned(value),
    };
  },
);
const cueByCode = new Map(cueRows.map((c) => [c.code, c]));
const stamp = (cs) =>
  String(Math.floor(cs / 6000)).padStart(2, "0") +
  ":" +
  String(Math.floor(cs / 100) % 60).padStart(2, "0");
const playIcon =
  '<svg class="playMark" width="17" height="17" viewBox="0 0 24 24" fill="none" aria-hidden="true"><circle cx="12" cy="12" r="10" stroke="currentColor" stroke-width="1.7"/><path d="M10 7.5 17 12l-7 4.5Z" fill="currentColor"/></svg>';
const cueDialog = document.querySelector("#cueDialog");
let lessonText = "",
  lessonSource = -1,
  lessonPage = 0;
const lessonLimit = 18;
function cueQuery(input) {
  return norm(
    canonical(
      input
        .replace(
          /^(?:请问|请朗读|播放)|(?:的读音|怎么说|怎么读|的拼音)[？?]?$/g,
          "",
        )
        .trim(),
    ),
  ).replace(/[，。！？、]/g, "");
}
function matchLessons(input, source = -1) {
  const q = cueQuery(input),
    alternate = lessonAliases.get(q),
    groups = [[], [], [], [], []];
  for (const c of cueRows) {
    if (source !== -1 && c.source !== source) continue;
    if (!q || q === c.text) groups[0].push(c);
    else if (c.gloss === q || alternate === c.text) groups[1].push(c);
    else if (q === c.value || q === c.plain) groups[2].push(c);
    else if (
      c.text.includes(q) ||
      c.gloss.includes(q) ||
      (alternate && c.text.includes(alternate))
    )
      groups[3].push(c);
    else if (c.value.startsWith(q) || c.plain.startsWith(q)) groups[4].push(c);
  }
  // 含字例句以短句为先，避免长段语音掩盖要听的字。
  if (q) groups[3].sort((a, b) => a.text.length - b.text.length);
  return groups.flat();
}
function cueLinks(text, max = 2, allowPhrase = false) {
  let cues = matchLessons(text);
  if (!cues.length && allowPhrase && text.length > 2)
    cues = matchLessons(text.slice(1));
  if (!cues.length) return "";
  return (
    '<div class="cueLinks"><small>听原课</small>' +
    cues
      .slice(0, max)
      .map((c) => cueButton(c, c.text === text ? c.text : "「" + c.text + "」"))
      .join("") +
    "</div>"
  );
}
function cueButton(c, label, extra = "") {
  return (
    '<button class="cueBtn ' +
    extra +
    '" title="在 B 站原课中听「' +
    c.text +
    "」 · " +
    c.topic +
    " " +
    stamp(c.start) +
    '" onclick="hearLesson(' +
    c.i +
    ')">' +
    playIcon +
    label +
    "</button>"
  );
}
function cueCard(c) {
  return (
    '<button class="cueCard" onclick="hearLesson(' +
    c.i +
    ')"><span>' +
    playIcon +
    "<b>" +
    c.text +
    "</b></span><small>" +
    (c.gloss ? "意为「" + c.gloss + "」 · " : "") +
    c.topic +
    "　" +
    stamp(c.start) +
    "</small></button>"
  );
}
function restoreLessons() {
  lessonText = "";
  lessonPage = 0;
  lessonSource = -1;
  render(7);
}
function lessonHome() {
  body.innerHTML =
    stageHeading("听原声", "从一个词听到一整句话") +
    contrastPanel() +
    quickClips() +
    '<p class="sourceIntro">' +
    lessonIndex.sources.length +
    " 部雷州话教学视频 · " +
    cueRows.length +
    ' 个时间点。点击后联网加载 B 站原片，听完整语境。文字按画面整理，尚待听审。</p><input aria-label="搜原声" type="search" maxlength="100" placeholder="搜爸、食饭、汝好、雷州市或拼音"><div id="lessonTabs"></div><div id="cueResults"></div>';
  const s = $("#body input");
  s.value = lessonText;
  s.oninput = () => {
    lessonText = s.value;
    lessonPage = 0;
    drawLessons();
  };
  drawLessons();
}
function drawLessons() {
  $("#lessonTabs").innerHTML = ["全部", ...lessonIndex.sources.map((s) => s[1])]
    .map((t, i) =>
      btn(
        t,
        "lessonSource=" + (i - 1) + ";lessonPage=0;drawLessons()",
        lessonSource === i - 1,
      ),
    )
    .join("");
  const rows = matchLessons(lessonText, lessonSource);
  $("#cueResults").innerHTML =
    "<small>找到 " +
    rows.length +
    ' 个片段</small><div class="cueGrid">' +
    rows
      .slice(lessonPage, lessonPage + lessonLimit)
      .map(cueCard)
      .join("") +
    "</div>" +
    (rows.length
      ? pager(rows.length, lessonPage, lessonLimit, "nextLessonPage")
      : "<section>暂无对应的教学片段。可以试试更短的词，或选「全部」。</section>");
}
function nextLessonPage(offset) {
  lessonPage = offset;
  drawLessons();
  $("#lessonTabs").scrollIntoView({ block: "start" });
}
function cueRowMatches(q) {
  const rows = matchLessons(q);
  if (!rows.length || !cueQuery(q)) return "";
  return (
    '<div class="cueLinks searchCues"><small>听原课</small>' +
    rows
      .slice(0, 3)
      .map((c) => cueButton(c, c.text))
      .join("") +
    (rows.length > 3
      ? btn(
          "全部 " + rows.length + " 条",
          "lessonText=query;lessonPage=0;lessonSource=-1;render(7)",
        )
      : "") +
    "</div>"
  );
}
// 对应字头的按钮只指向含该字的原文。不会把“爸爸”与片中单字“爸”标成同音同调。
const clipByWord = new Map();
function lessonFor(w) {
  if (!clipByWord.has(w.word))
    clipByWord.set(
      w.word,
      matchLessons(w.word).find(
        (c) =>
          c.text.includes(w.word) ||
          c.gloss === w.word ||
          c.text === lessonAliases.get(w.word),
      ) || null,
    );
  return clipByWord.get(w.word);
}
function lessonShortcut(w) {
  const c = lessonFor(w);
  return c
    ? cueButton(
        c,
        c.text === w.word ? "原声" : c.text.includes(w.word) ? "句中" : "相关",
        "quickListen",
      )
    : "";
}
function hearLesson(i) {
  const c = cueRows[i];
  if (!c) return;
  stopVoice();
  const seconds = Math.max(0, Math.floor(c.start / 100 - 0.22));
  const original =
    "https://www.bilibili.com/video/" + c.bvid + "/?t=" + seconds;
  const playerUrl =
    "https://player.bilibili.com/player.html?bvid=" +
    c.bvid +
    "&p=1&t=" +
    seconds +
    "&autoplay=1&muted=0&danmaku=0";
  const stage = $("#cueStage");
  // 更换片段和关闭弹窗时都移除 iframe，防止两个原片同时出声。
  stage.replaceChildren();
  stage.innerHTML =
    "<small>教学原片　·　" +
    c.topic +
    "</small><h2>" +
    c.text +
    "</h2>" +
    (c.gloss ? "<p>普通话　" + c.gloss + "</p>" : "") +
    '<div id="clipFrame"></div><div class="clipControls"><button class="action" onclick="hearLesson(' +
    i +
    ')">重听</button><a href="' +
    original +
    '" target="_blank" rel="noopener noreferrer">在 B 站打开 ↗</a></div><p>听 ' +
    stamp(c.start) +
    " 附近的示范。原片会继续播放，关闭即停。若未自动播放，请点视频中的播放键。</p><small>文字按教学画面整理，口音和读法待核。原片包含普通话讲解，非逐字审音。</small>";
  if (!cueDialog.open) cueDialog.showModal();
  cueDialog.scrollTop = 0;
  if (navigator.onLine === false) {
    $("#clipFrame").textContent = "当前离线。联网后点「重听」加载教学原片。";
    return;
  }
  const frame = document.createElement("iframe");
  frame.title = c.topic + " · " + c.text;
  frame.allow = "autoplay; fullscreen";
  frame.referrerPolicy = "strict-origin-when-cross-origin";
  frame.allowFullscreen = true;
  frame.src = playerUrl;
  $("#clipFrame").append(frame);
}
cueDialog.addEventListener("close", () => $("#cueStage").replaceChildren());
window.addEventListener("pagehide", () => {
  if (cueDialog.open) cueDialog.close();
  $("#cueStage").replaceChildren();
});
function quickClips() {
  const picks = ["BZ01", "D0202", "D0356", "D1095"].map((k) =>
    cueByCode.get(k),
  );
  return (
    '<section class="listenStrip"><div class="row"><h2>听教学原声</h2><button onclick="restoreLessons()">全部 ' +
    cueRows.length +
    " 段　›</button></div><div>" +
    picks.map((c) => cueButton(c, c.text)).join("") +
    "</div><small>点按加载 B 站教学原片，听真人怎么说。</small></section>"
  );
}

// 词语和句子都来自同一部原课。索引只写时间码，播放仍由原站提供。
const listeningSets = [
  ["便宜", "购物", "D0948", "D0958", "D0976", "D0977"],
  ["扫地", "家务", "D0750", "D0779"],
  ["拖地", "家务", "D0752", "D0780"],
  ["超市", "出行", "D0928", "D0916", "D0957"],
  ["买单", "点餐", "D0942", "D0970"],
  ["下课", "学校", "D0697", "D0723"],
  ["煲汤", "厨房", "D0769", "D0792"],
  ["小明", "称呼", "D0783", "D0129", "D0252", "D0447"],
];
let pairChoice = 0;
function contrastPanel() {
  const [word, topic, ...ids] = listeningSets[pairChoice];
  return (
    '<section class="contrast"><div class="row"><h3>连读对照</h3><small>听同一个词在句子里的变化</small></div><div class="switches">' +
    listeningSets
      .map(([w], i) => btn(w, "changePair(" + i + ")", pairChoice === i))
      .join("") +
    '</div><div class="compare">' +
    ids
      .map((id, j) => {
        const c = cueByCode.get(id),
          i = c.text.indexOf(word);
        const label = c.text.replace(word, "<mark>" + word + "</mark>");
        return (
          "<div><small>" +
          (j === 0
            ? "单独说"
            : i === 0
              ? "放句首"
              : i + word.length === c.text.length
                ? "放句尾"
                : "放句中") +
          "</small>" +
          cueButton(c, label) +
          "</div>"
        );
      })
      .join("") +
    "</div><small>点按听 B 站原课。字稿待核，重音与语气也会改变音高。</small></section>"
  );
}
function changePair(i) {
  pairChoice = i;
  $(".contrast").outerHTML = contrastPanel();
}
const dailyWords = [
  ["食饭", "吃饭", "D0356"],
  ["汝好", "你好", "D0202"],
  ["雷州市", "雷州半岛上的城市", "D1095"],
  ["爸", "父亲", "BZ01"],
];
let dailyIndex = 0;
function daily() {
  const [name, gloss, id] = dailyWords[dailyIndex],
    w = indexByText.get(name);
  return (
    '<section class="daily"><div class="row"><small>乡音一词</small>' +
    btn("换一个 ↻", "nextDaily()") +
    '</div><div class="bigTerm">' +
    btn(name, "detail(" + w.id + ")") +
    "<em>" +
    w.py +
    '</em></div><div class="row"><p>' +
    gloss +
    "</p>" +
    cueButton(cueByCode.get(id), "听原声") +
    "</div></section>"
  );
}
function nextDaily() {
  dailyIndex = (dailyIndex + 1) % dailyWords.length;
  $(".daily").outerHTML = daily();
}
function featuredClips() {
  const c = cueByCode.get("D0958");
  return (
    '<div class="shelf">' +
    daily() +
    '<section class="dailyLine"><div class="row"><small>一句家常话</small>' +
    btn("去组句 ›", "render(1)") +
    '</div><div class="verse">' +
    rubyLine(c.text, reading(c.text)) +
    '</div><div class="row"><p>买菜很便宜</p>' +
    cueButton(c, "听原句") +
    '</div></section><button class="dailyPoem" onclick="openPoem(0)"><small>诗词选读　／　李白</small><h3>床前明月光，<br>疑是地上霜。</h3><span>读《静夜思》 ›</span></button></div>'
  );
}
