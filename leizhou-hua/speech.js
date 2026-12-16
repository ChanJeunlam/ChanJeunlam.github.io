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
  和尚: ["hue5 sio2", "字典注明「和」在此词的常见变读"],
  尼姑: ["ni5 gu2", "字典注明「尼」在此词的特定变读"],
  雷霆: ["lui1 ting1", "雷声，按字典本调注音"],
  雷鸣: ["lui1 ming1", "雷声轰鸣"],
  雷电: ["lui1 dieng6", "雷与闪电"],
  雷雨: ["lui1 heu6", "伴有雷声的雨"],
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
// 字典明确记录的词内变读优先。其它同音或同调组合不能套用这两条。
const attestedForms = new Map([
  ["和尚", "hue5 sio2"],
  ["尼姑", "ni5 gu2"],
]);
// 常见词义决定的字音候选。每条只约束对应字，保留其余字的原有判别。
// 文读模式只在有对应词义的读音时切换，避免把“少年”的少误作数量少。
const bySense = [
  [
    "长大 成长 生长 长辈 长子 长兄 队长 校长 班长 厂长 市长 家长",
    "长",
    "dio4",
    "ziang4",
  ],
  [
    "长江 长度 长短 长久 长年 长安 长风 长路 长街 长天 长河",
    "长",
    "do1",
    "ciang1",
  ],
  [
    "重复 重新 重来 重逢 重见 重游 重做 重叠 重温 重阳 重重",
    "重",
    "diang1",
    "cong1",
  ],
  ["重量 轻重 沉重 笨重", "重", "dang6", "zong6"],
  ["年少 少年 少女 少时 少壮 少小 少爷 青少", "少", "siau5"],
  ["多少 很少 缺少 少量 减少", "少", "zio4"],
  ["爱好 喜好 好学 好奇 好客", "好", "hau3"],
  ["银行 行业 行列 行家 行当 各行 排行", "行", "o1", "hang1"],
  [
    "行走 流行 旅行 行动 进行 可行 出行 行人 行舟 行云 运行",
    "行",
    "gia1",
    "hing1",
  ],
  ["品行 德行 操行", "行", "hing6"],
  ["睡觉 午觉 懒觉", "觉", "giau3"],
  ["发觉 觉得 自觉 感觉 觉醒", "觉", "kiog5"],
  ["不会 会说 会读 会写 会做 会去", "会", "oi6"],
  ["花谢 凋谢", "谢", "sia6", "se6"],
  ["谢谢 多谢 感谢", "谢", "sia2"],
];
const senses = new Map();
for (const [terms, focus, normal, literary] of bySense) {
  for (const phrase of terms.split(" ")) {
    const w = characters.get(focus);
    if (
      !w?.sounds.includes(normal) ||
      (literary && !w.sounds.includes(literary))
    )
      throw Error("读音不在字表 " + phrase);
    senses.set(phrase, { focus, normal, literary });
  }
}
const phraseBook = new Map();
for (const [s, p] of Object.entries(reader.examples)) {
  const cs = [...s],
    ps = p.split(" ");
  if (
    cs.length > 1 &&
    cs.length === ps.length &&
    cs.every((c, j) => characters.get(c)?.sounds.includes(ps[j]))
  )
    phraseBook.set(s, ps);
}
for (const [t, [p]] of Object.entries(localTerms))
  if (p && !phraseBook.has(t)) phraseBook.set(t, p.split(" "));
for (const [s, p] of attestedForms) phraseBook.set(s, p.split(" "));
const maxSpan = Math.max(
  2,
  ...[...phraseBook.keys()].map((s) => [...s].length),
);
function reading(text, poetic = false) {
  const cs = [...canonical(text)];
  const out = cs.map((c, i) => {
    const w = characters.get(c);
    if (!w) return /\p{Script=Han}/u.test(c) ? "?" : "";
    if (!w.sounds.length) return "?";
    if (poetic && w.lit) return w.lit;
    if (cs.length > 1 && w.sounds.length > 1)
      return inferReading(cs, i, w.sounds);
    return w.sounds[0];
  });
  // 贪心最长词匹配，标点是硬边界。诗词不强行使用口语例词。
  for (let i = 0; i < cs.length; i++) {
    for (let n = Math.min(maxSpan, cs.length - i); n >= 2; n--) {
      const span = cs.slice(i, i + n),
        s = span.join("");
      if ((!poetic && phraseBook.has(s)) || attestedForms.has(s)) {
        const codes = phraseBook.get(s);
        codes.forEach((p, k) => (out[i + k] = p));
        i += n - 1;
        break;
      }
      const rule = senses.get(s);
      if (rule) {
        span.forEach((c, k) => {
          if (c === rule.focus)
            out[i + k] = (poetic && rule.literary) || rule.normal;
        });
        i += n - 1;
        break;
      }
    }
  }
  return out;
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
    origin: attestedForms.has(word) ? "字典变读" : source ? "字表原例" : origin,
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
function playPoemLine(i, j, b) {
  const l = anthology[i][2][j];
  playLines([reading(l, true)], b, [b.closest("span")]);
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
 <div class="transport">${gaps.length ? "" : '<button class="action" onclick="readPoem(' + i + ',this)">' + icon + "整首合成试读</button>"}<button onclick="toggleRuby(this)">隐藏注音</button></div>
 <div class="lines">${lines.map((l, j) => "<span>" + rubyLine(l, readings[j]) + (readings[j].includes("?") ? "" : '<button class="linePlay" aria-label="合成试读第' + (j + 1) + '句" title="单句合成试读" onclick="playPoemLine(' + i + "," + j + ',this)">' + playIcon + "</button>") + "</span>").join("")}</div>
 <small>${gaps.length ? "「" + gaps.join("、") + "」缺读音，整首试读待补全。" : "本篇暂无真人朗诵。合成音仅作实验，文读与变调待核。"}</small></section>`;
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
        cueLinks(drills[i][0], 2, true) +
        btn(icon + "整句合成试读", "playLines([drills[" + i + "][2]],this)") +
        btn("练习组句", "render(1);sentence(" + i + ")") +
        "</section>";
}
