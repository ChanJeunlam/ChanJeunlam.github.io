// 显示《雷州音字典》转写表的原拼音。旧站的调号只保留在兼容检索列。
const legacy = new Map([...library[0], ...words].map((w) => [w.word, w]));
const indexByText = new Map(),
  characters = new Map(),
  traditional = new Map(),
  sentenceBank = [];
const canonical = (s) => [...s].map((c) => traditional.get(c) || c).join("");
const norm = (s) =>
  s
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f\s'·-]/g, "");
const clean = (s) => s.replace(/[^\p{Script=Han}]/gu, "");
const untoned = (s) => s.replace(/[0-9]/g, "");
function mandarinNumber(s) {
  let tone = 0;
  const root = s
    .toLowerCase()
    .replace(/ü/g, "v")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, (c) => {
      tone =
        [0, "̄", "́", "̌", "̀"].indexOf(c) > 0
          ? [0, "̄", "́", "̌", "̀"].indexOf(c)
          : tone;
      return "";
    });
  return root + (tone || 5);
}
const remarks = {
  爸: { be6: "说到自己的父亲或别人的父亲", ba5: "当面叫爸爸" },
  汝: { lu4: "称对方为「你」", ni4: "人名等用法" },
  好: { ho4: "好、很好", hau3: "喜爱，爱好" },
  食: { zia6: "吃，如食饭、食糜", ci2: "同「饲」" },
  行: {
    gia1: "走、行走",
    hing1: "行走、实行等的文读候选",
    hing6: "品行、行为",
    o1: "行列或行业",
    hang1: "行列或行业的文读候选",
  },
  少: { zio4: "数量少", siau5: "年纪小、年轻" },
  长: {
    do1: "长度、长处",
    ciang1: "长度的文读候选",
    dio4: "成长、年长",
    ziang4: "年长、长辈的文读候选",
    do2: "剩下、余下",
  },
  重: {
    dang6: "分量重",
    zong6: "轻重的文读候选",
    diang1: "再一次、重复",
    dong1: "重复或层次",
    cong1: "重复或层次",
  },
  下: {
    e6: "下方、后面",
    he6: "落下、放入",
    e2: "计算动作次数",
    hia6: "文读候选",
  },
  读: { tag1: "读书、照着文字念", deu5: "句读的读，指语句中的停顿" },
  花: { hue2: "花朵、花费", hua2: "花朵等的文读候选", hue6: "眼花，看不清" },
  父: { hu6: "父亲或男性长辈", pu4: "对老年男子的敬称" },
  家: { ga2: "见「家己」，意为自己" },
  乾: { kieng1: "乾坤的乾" },
  水: { zui4: "口语候选", sui4: "文读候选" },
};
const localTerms = {
  爸爸: ["ba5 ba5", "当面称呼父亲"],
  爸母: ["be6 mai4", "父母"],
  爸妈: ["be6 ma5", "爸爸和妈妈"],
  阿爸: ["a6 ba5", "对父亲的称呼"],
  老爸: ["", "父亲的口语称呼"],
  妈妈: ["ma5 ma5", "母亲"],
  阿妈: ["a6 ma5", "对母亲的称呼"],
  食饭: ["zia6 bui2", "吃饭"],
  食糜: ["zia6 mue1", "喝粥"],
  家己: ["ga2 gi2", "自己"],
  落雨: ["lo6 heu6", "下雨"],
  雷州市: ["lui1 ziu2 ci6", "广东省湛江市下辖的县级市"],
  雷州话: ["lui1 ziu2 ue2", "雷州半岛的闽语"],
  食鱼: ["zia6 hu1", "吃鱼"],
  汝好: ["lu4 ho4", "你好"],
  多谢: ["", "谢谢"],
  食水: ["zia6 zui4", "喝水"],
};
const everyday = {
  爸: "父亲",
  妈: "母亲",
  母: "母亲",
  汝: "你",
  伊: "他、她",
  我: "第一人称",
  食: "吃",
  饭: "米饭",
  厝: "房子、家",
  糜: "粥",
  囝: "孩子",
  衫: "衣服",
  无: "没有",
  买: "购买",
  雷: "雷声，亦见地名雷州",
  讲: "说、讲述",
  海: "大海",
  茶: "茶叶、茶水",
  水: "水",
  阿: "称呼前缀，如阿爸",
  祖: "祖辈",
  屋: "房屋",
  好: "很好、喜好",
};
words.length = 0;
function put(w) {
  if (indexByText.has(w.word)) return;
  const old = legacy.get(w.word);
  w.id = words.length;
  w.orig = w.orig || w.word;
  w.py = w.sounds.join(" / ");
  w.old = old?.py || "";
  w.rev = old?.rev;
  w.group = w.group || old?.group || w.kind;
  w.meaning = w.meaning || everyday[w.word] || (old?.rev ? old.meaning : "");
  w.search = w.sounds.map(norm);
  w.fallback = norm(w.old).split("/");
  w.plain = w.search.map(untoned);
  w.alias = w.fallback.map(untoned);
  w.mand = (w.han || []).flatMap((s) => [norm(s), mandarinNumber(s)]);
  words.push(w);
  indexByText.set(w.word, w);
}
for (const [
  word,
  variants,
  sounds,
  han,
  rank,
  lit,
  reference,
] of reader.letters) {
  const w = {
    word,
    orig: variants || word,
    variants,
    sounds,
    han,
    rank,
    lit,
    reference,
    kind: "单字",
  };
  put(w);
  characters.set(word, w);
}
for (const v of characters.values())
  for (const c of v.variants)
    if (!characters.has(c)) traditional.set(c, v.word);
// 多音字按相邻字学习。对左右两边分别计数后归一化，避免高频单边压过明确搭配。
// 训练与五折评估共用这一实现。特征没有教学音轨、声纹或网页访问者数据。
function trainReadings(examples) {
  const contexts = new Map();
  const keys = (cs, i) => [
    cs[i] + (i ? "-" + cs[i - 1] : "^"),
    cs[i] + (i + 1 < cs.length ? "+" + cs[i + 1] : "$"),
  ];
  for (const [text, py] of examples) {
    const cs = [...clean(text)],
      ps = py.split(" ");
    cs.forEach((c, i) => {
      const w = characters.get(c);
      if (!w || w.sounds.length < 2 || !w.sounds.includes(ps[i])) return;
      for (const k of keys(cs, i)) {
        if (!contexts.has(k)) contexts.set(k, { n: 0, counts: new Map() });
        const row = contexts.get(k);
        row.n++;
        row.counts.set(ps[i], (row.counts.get(ps[i]) || 0) + 1);
      }
    });
  }
  return function (cs, i, sounds) {
    const rows = keys(cs, i)
      .map((k) => contexts.get(k))
      .filter(Boolean);
    const scores = sounds.map((s) =>
      rows.reduce((a, t) => a + (t.counts.get(s) || 0) / t.n, 0),
    );
    return sounds[scores.indexOf(Math.max(...scores))];
  };
}
const inferReading = trainReadings(Object.entries(reader.examples));
function reading(text, poetic = false) {
  const canonicalText = canonical(text);
  const cs = [...canonicalText];
  if (!poetic && localTerms[canonicalText]?.[0])
    return localTerms[canonicalText][0].split(" ");
  return cs.map((c, i) => {
    const w = characters.get(c);
    if (!w) return /\p{Script=Han}/u.test(c) ? "?" : "";
    if (!w.sounds.length) return "?";
    if (poetic && w.lit) return w.lit;
    if (w.sounds.length > 1) return inferReading(cs, i, w.sounds);
    return w.sounds[0];
  });
}
function addTerm(word, py, meaning, origin) {
  const pron = py || reading(word).filter(Boolean).join(" ");
  const source = reader.examples[word] || reader.examples[word + "。"];
  const units = (source || pron).split(" ");
  if (!units.every((p) => Object.hasOwn(reader.ipa, p))) return;
  const orig = [...word]
    .map((c) => [...(characters.get(c)?.variants || "")][0] || c)
    .join("");
  put({
    word,
    orig,
    sounds: [units.join(" ")],
    kind: "词组",
    meaning,
    origin: source ? "字表原例" : origin,
  });
}
for (const [t, [p, m]] of Object.entries(localTerms))
  addTerm(t, p, m, "教学组词");
for (const [s, p] of Object.entries(reader.examples)) {
  const t = clean(s);
  if (t.length <= 4 && !/[。！？，]/u.test(s)) addTerm(s, p, "", "字表原例");
  else sentenceBank.push([s, p]);
}
for (const [t] of legacy) if ([...t].length > 1) addTerm(t, "", "", "教学组词");
for (const t of reader.terms) addTerm(t, "", "", "通用组词");
const drills = library[2].map(([s, zh]) => [s, zh, reading(s)]);
const anthology = reader.poetry;
const icon =
  '<svg class="volume" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 9h4l5-4v14l-5-4H3zM16 8a6 6 0 010 8M19 5a10 10 0 010 14"/></svg>';
function rubyLine(t, syllables) {
  return [...t]
    .map((c, j) =>
      syllables[j]
        ? "<ruby>" +
          c +
          "<rt>" +
          (syllables[j] === "?" ? "待核" : syllables[j]) +
          "</rt></ruby>"
        : c,
    )
    .join("");
}
function poemCard(i) {
  const [title, author, lines, kind, source] = anthology[i];
  const readings = lines.map((l) => reading(l, true));
  const gaps = [
    ...new Set(
      lines.flatMap((l, j) => [...l].filter((c, k) => readings[j][k] === "?")),
    ),
  ];
  return `<section class="poem" data-index="${i}"><small>${kind}　·　${author}　/　${source}</small><h2>${title}</h2>
 <div class="transport">${gaps.length ? "" : '<button class="action" onclick="readPoem(' + i + ',this)">' + icon + "整首试读</button>"}<button onclick="toggleRuby(this)">隐藏注音</button></div>
 <div class="lines">${lines.map((l, j) => "<span>" + rubyLine(l, readings[j]) + "</span>").join("")}</div>
 <small>${gaps.length ? "「" + gaps.join("、") + "」缺读音，整首试读待补全。" : "字典本调试读，文白异读和连读待核。"}</small></section>`;
}
function toggleRuby(button) {
  const hidden = button.closest(".poem").classList.toggle("noRuby");
  button.textContent = hidden ? "显示注音" : "隐藏注音";
}
function readPoem(i, b) {
  const lines = anthology[i][2];
  playLines(
    lines.map((l) => reading(l, true)),
    b,
    b.closest(".poem").querySelectorAll(".lines span"),
  );
}
function fullText(input) {
  const q = canonical(input).replace(
    /怎么说|怎么读|雷州话怎么|请朗读|朗读|读一下|整首|播放|背诵|[，。？！《》\s]/g,
    "",
  );
  if (!q || q.length < 2) return "";
  const k = anthology.findIndex(
    ([name, , lines]) =>
      q === name ||
      q === clean(lines.join("")) ||
      lines.some((l) => clean(l) === q),
  );
  if (k >= 0 && (!indexByText.has(q) || /朗读|播放|整首|背诵|《/.test(input)))
    return poemCard(k);
  const i = drills.findIndex(([t, z]) =>
    [
      t,
      z,
      t.replace(/^汝/, "你").replace(/^伊/, "他").replace("食", "吃"),
    ].includes(q),
  );
  return i < 0
    ? ""
    : "<section><h2>" +
        rubyLine(drills[i][0], drills[i][2]) +
        "</h2>" +
        btn(icon + "整句试读", "playLines([drills[" + i + "][2]],this)", true) +
        btn("练习组句", "render(1);sentence(" + i + ")") +
        "</section>";
}
