const read = (k, d) => {
  try {
    return JSON.parse(localStorage.getItem(k)) ?? d;
  } catch {
    return d;
  }
};
function write(k, v) {
  localStorage.setItem(k, JSON.stringify(v));
}
let scores = read("scores", {}),
  drafts = read("drafts", []),
  session = null;
function study() {
  const today = Math.floor(Date.now() / 86400000);
  // 有歧义的单字和通用组词的推断结果不能用作强制判分答案。
  const eligible = words.filter(
    (w) =>
      w.py &&
      ((w.kind === "单字" && w.sounds.length === 1 && !w.reference) ||
        ["字表原例", "字典变读"].includes(w.origin)),
  );
  const due = eligible.filter((w) => (scores[w.word]?.due || 0) <= today);
  const errors = eligible.filter((w) => scores[w.word]?.level === 0);
  const pick = errors.find((w) => due.includes(w)) || due[0];
  body.innerHTML =
    '<div class="row"><h2>每日练习</h2></div><section><small>今日一词</small><div class="verse">' +
    link(eligible[today % eligible.length].word) +
    "</div><p>已练 " +
    eligible.filter((w) => scores[w.word]).length +
    " / " +
    eligible.length +
    "　今日待练 " +
    due.length +
    "　待纠正 " +
    errors.length +
    '</p><progress max="' +
    eligible.length +
    '" value="' +
    (eligible.length - due.length) +
    '"></progress></section><section id="quiz"></section>';
  if (!pick) {
    $("#quiz").textContent = "今天的练习已完成。";
    return;
  }
  const pool = eligible.filter(
    (x) => !x.py.split(" / ").some((p) => pick.py.split(" / ").includes(p)),
  );
  const opts = [
    pick,
    ...Array.from(
      { length: 3 },
      () => pool.splice(Math.floor(Math.random() * pool.length), 1)[0],
    ),
  ];
  const slot = Math.floor(Math.random() * 4);
  [opts[0], opts[slot]] = [opts[slot], opts[0]];
  $("#quiz").innerHTML =
    "<small>看拼音选字词</small><h2>" +
    pick.py +
    '</h2><div class="choices"></div><div id="feedback" aria-live="polite"></div>';
  for (const w of opts) {
    const b = document.createElement("button");
    b.textContent = w.word;
    b.onclick = () => {
      const ok = w === pick;
      const level = ok ? Math.min(5, 1 + (scores[pick.word]?.level || 0)) : 0;
      scores[pick.word] = { level, due: today + [0, 1, 3, 7, 14, 30][level] };
      document
        .querySelectorAll(".choices button")
        .forEach((el) => (el.disabled = true));
      $("#feedback").innerHTML =
        "<p>" +
        (ok ? "答对了" : "再记一下") +
        "　" +
        pick.word +
        " · " +
        pick.meaning +
        "</p>" +
        btn("查看读音", "detail(" + words.indexOf(pick) + ")") +
        btn("继续", "study()", true);
      try {
        write("scores", scores);
      } catch {
        $("#feedback").append("本机空间不足，进度仅在本次有效");
      }
    };
    $(".choices").append(b);
  }
}
function assistant() {
  body.innerHTML =
    '<h2>雷语助手</h2><section><small>本地检索 · 仅依据已收录词条</small><form id="ask"><input type="search" maxlength="100" required placeholder="例如，水的文读是什么？"><button class="action">提问</button></form><div id="examples"></div><div id="answer" aria-live="polite"></div></section>';
  for (const q of ["水的文读是什么", "你吃饭怎么说", "zui4", "爸怎么读"]) {
    const b = document.createElement("button");
    b.textContent = q;
    b.onclick = () => {
      $("#ask input").value = q;
      answer(q);
    };
    $("#examples").append(b);
  }
  $("#ask").onsubmit = (e) => {
    e.preventDefault();
    answer($("#ask input").value);
  };
}
function answer(input) {
  const full = fullText(input);
  if (full) {
    $("#answer").innerHTML = full;
    return;
  }
  const q = norm(input).replace(
    /雷州话|怎么说|怎么读|是什么|请问|拼音|的|文读|白读|读音|[?？。！]/g,
    "",
  );
  let hits = q
    ? words
        .filter((w) =>
          [
            w.word,
            w.orig,
            ...w.meaning.split(/ [·/] /),
            ...w.fallback,
            ...w.alias,
            ...w.mand,
            ...w.py.split(" / "),
            ...w.py.replace(/\d/g, "").split(" / "),
          ]
            .map(norm)
            .includes(q),
        )
        .slice(0, 36)
    : [];
  const intent = classify(input);
  if (!hits.length && intent) {
    const subject = input.replace(
      /日常|口语|书面|口头|平时|读诗时|文言|白读|文读|是什么|怎么念|怎么说|怎么读|什么意思|雷州话|读音|读法|的|[？?]/g,
      "",
    );
    const possible = words.filter(
      (w) => subject === w.word || subject === w.orig,
    );
    if (possible.length === 1) hits = possible;
  }
  const mode = input.includes("文读")
    ? "文读"
    : input.includes("白读")
      ? "白读"
      : intent;
  $("#answer").innerHTML =
    hits
      .map(
        (w) =>
          '<div class="verse">' +
          link(w.word) +
          "</div><p>" +
          w.meaning +
          "</p><em>" +
          (w.lit && /文读|白读/.test(mode)
            ? mode +
              "候选 · " +
              (mode === "文读"
                ? w.lit
                : w.sounds.find((s) => s !== w.lit) || "待核")
            : w.py || "雷州音待收录") +
          "</em>",
      )
      .join("") || "<p>还没有可靠的对应词。可以换个词，或到共建页补充。</p>";
}
async function api(path, data, prefer) {
  const headers = { apikey: cloudConfig.key };
  if (session) headers.Authorization = "Bearer " + session.access_token;
  if (data) headers["Content-Type"] = "application/json";
  if (prefer) headers.Prefer = prefer;
  const r = await fetch(cloudConfig.url + path, {
    headers,
    method: data ? "POST" : "GET",
    body: JSON.stringify(data),
  });
  const t = await r.text();
  if (!r.ok)
    throw Error(
      {
        401: "登录失败或已过期，请重新登录",
        409: "该投稿已提交",
        429: "请求频繁，请稍后再试",
      }[r.status] ||
        "请求失败，请核对账号、邮箱验证状态及网络（" + r.status + "）",
    );
  return t ? JSON.parse(t) : null;
}
function community() {
  body.innerHTML = `<h2>一起记录家乡话</h2><section><small>本地草稿 · 投稿仅发送文字和地区</small>
 <form id="draft"><select aria-label="投稿类型"><option>补词</option><option>纠音</option><option>例句</option><option>雷歌</option><option>谚语</option></select>
 <input required maxlength="60" placeholder="所在乡镇或方言点"><textarea required maxlength="2000" placeholder="词句、意思和来源。请勿填写个人信息"></textarea><button class="action">保存草稿</button></form><div id="drafts"></div></section>
 <section><h3>云端账户</h3>${session ? '<p id="email"></p><button id="backup">备份到云端</button><button id="restore">从云端恢复</button><button id="logout">退出</button><p>备份包含本机收藏和练习进度。退出后本机记录仍保留。</p>' : '<form id="login"><input type="email" required placeholder="邮箱"><input type="password" minlength="8" required placeholder="密码，至少 8 位"><button class="action">登录</button><button value="signup">注册</button></form>'}
 <p id="notice" role="status"></p></section><section><button id="feed" class="on">查看已审核投稿</button><div id="entries"></div></section>`;
  const notice = $("#notice");
  const run = async (fn) => {
    notice.textContent = "连接中…";
    try {
      notice.textContent = (await fn()) || "";
    } catch (e) {
      notice.textContent = e.message;
    }
  };
  $("#draft").onsubmit = (e) => {
    e.preventDefault();
    const [k, l, c] = e.target.elements;
    if (!l.value.trim() || !c.value.trim()) return;
    const next = [
      {
        id: crypto.randomUUID(),
        kind: k.value,
        locality: l.value.trim(),
        content: c.value.trim(),
      },
      ...drafts,
    ];
    try {
      write("drafts", next);
      drafts = next;
      community();
    } catch {
      notice.textContent = "本机存储空间不足";
    }
  };
  for (const d of drafts) {
    const p = document.createElement("p");
    p.textContent = [d.kind, d.locality, d.content].join(" · ");
    const send = document.createElement("button");
    send.textContent = session ? "提交审核" : "登录后投稿";
    send.disabled = !session;
    const remove = document.createElement("button");
    remove.textContent = "删除草稿";
    const drop = () => {
      const next = drafts.filter((x) => x.id !== d.id);
      write("drafts", next);
      drafts = next;
      community();
    };
    remove.onclick = () => {
      if (confirm("删除这份本地草稿？")) drop();
    };
    send.onclick = () => {
      if (confirm("确认你有权提供这段文字，并同意审核通过后公开内容和地区？"))
        run(async () => {
          await api("/rest/v1/ly_submissions", { ...d, consent: true });
          drop();
          $("#notice").textContent = "投稿已送审";
        });
    };
    $("#drafts").append(p, send, remove);
  }
  if (!session)
    $("#login").onsubmit = (e) => {
      e.preventDefault();
      const [email, password] = e.target.elements;
      const signup = e.submitter?.value === "signup";
      run(async () => {
        const result = await api(
          "/auth/v1/" + (signup ? "signup" : "token?grant_type=password"),
          { email: email.value, password: password.value },
        );
        if (!result.access_token) return "请查收验证邮件，确认后登录。";
        session = result;
        community();
      });
    };
  else {
    $("#email").textContent = session.user.email;
    mountInbox();
    $("#logout").onclick = () => {
      api("/auth/v1/logout", {}).catch(() => {});
      session = null;
      community();
    };
    $("#backup").onclick = () => {
      if (confirm("用本机收藏和练习覆盖该账号的云备份？"))
        run(async () => {
          await api(
            "/rest/v1/ly_progress?on_conflict=owner",
            { owner: session.user.id, payload: { saved, scores } },
            "resolution=merge-duplicates",
          );
          return "备份成功";
        });
    };
    $("#restore").onclick = () =>
      run(async () => {
        const data = (await api("/rest/v1/ly_progress?select=payload"))[0]
          ?.payload;
        if (!data) return "没有云备份";
        if (!Array.isArray(data.saved) || !data.scores)
          throw Error("备份格式有误");
        const next = {},
          stars = [];
        for (const { word } of words) {
          if (data.saved.includes(word)) stars.push(word);
          const v = data.scores[word];
          if (
            v &&
            Number.isInteger(v.level) &&
            v.level >= 0 &&
            v.level <= 5 &&
            Number.isSafeInteger(v.due)
          )
            next[word] = v;
        }
        if (!confirm("用云备份覆盖本机收藏和练习？")) return "已取消";
        write("scores", next);
        write("saved", stars);
        scores = next;
        saved = stars;
        return "已恢复";
      });
  }
  $("#feed").onclick = () =>
    run(async () => {
      const rows = await api(
        "/rest/v1/ly_public?order=created_at.desc&limit=50",
      );
      $("#entries").textContent = rows.length ? "" : "还没有已审核投稿。";
      for (const r of rows) {
        const p = document.createElement("p");
        p.textContent = [r.kind, r.locality, r.content].join(" · ");
        $("#entries").append(p);
      }
    });
}
// Character n-gram nearest-neighbour classifier. No prompts leave the device.
function classify(text) {
  const examples = [
    [
      "文读",
      ["书面怎么念", "读诗时怎么读", "文读是什么", "书面读音", "文言读法"],
    ],
    [
      "白读",
      ["日常怎么念", "口语怎么说", "白读是什么", "平时怎么读", "口头读音"],
    ],
    ["查词", ["雷州话怎么说", "怎么读", "读音是什么", "什么意思", "怎么念"]],
  ];
  function grams(s) {
    return new Set([
      ...s,
      ...Array.from(s.slice(1), (_, i) => s.slice(i, i + 2)),
    ]);
  }
  const q = grams(text);
  let best = 0.45,
    intent = "";
  for (const [label, phrases] of examples)
    for (const phrase of phrases) {
      const g = grams(phrase);
      const score =
        [...g].filter((x) => q.has(x)).length / Math.sqrt(g.size * q.size);
      if (score > best) {
        best = score;
        intent = label;
      }
    }
  return intent;
}
if (
  "serviceWorker" in navigator &&
  /^https?:$/.test(location.protocol) &&
  !window.Capacitor
) {
  navigator.serviceWorker
    .register("./sw.js", { updateViaCache: "none" })
    .catch(() => console.warn("离线缓存不可用"));
}
function mountInbox() {
  const panel = document.createElement("section");
  panel.innerHTML =
    '<button class="on">我的投稿</button><button hidden>待我审核</button><div role="status"></div>';
  $("#notice").parentElement.after(panel);
  panel.id = "inbox";
  const [mine, queue] = panel.querySelectorAll("button"),
    result = panel.querySelector("div");
  async function load(review) {
    mine.disabled = queue.disabled = true;
    result.textContent = "正在查询…";
    try {
      const data = await api("/rest/v1/rpc/ly_inbox", { queue: review });
      queue.hidden = !data.reviewer;
      result.textContent = data.items.length
        ? review
          ? "先显示最早的 100 条待审稿。"
          : "最近 100 条投稿。"
        : "暂无记录";
      for (const row of data.items) {
        const entry = document.createElement("div"),
          text = document.createElement("p"),
          meta = document.createElement("small");
        meta.textContent = [
          row.locality,
          row.kind,
          new Date(row.created_at).toLocaleDateString(),
          { pending: "待审核", approved: "已公开", rejected: "未通过" }[
            row.status
          ],
        ].join(" · ");
        text.textContent = row.content;
        entry.className = "submission";
        entry.append(meta, text);
        result.append(entry);
        if (review)
          for (const [label, decision] of [
            ["通过并公开", "approved"],
            ["不通过", "rejected"],
          ]) {
            const button = document.createElement("button");
            button.textContent = label;
            button.onclick = async () => {
              if (
                !confirm(
                  "请确认已复核方言内容、授权及隐私。确定" + label + "？",
                )
              )
                return;
              entry
                .querySelectorAll("button")
                .forEach((b) => (b.disabled = true));
              try {
                const ok = await api("/rest/v1/rpc/ly_decide", {
                  item: row.id,
                  decision,
                });
                entry.textContent = ok
                  ? "已处理 · " + label
                  : "稿件已处理或无审核权限，请刷新队列。";
              } catch (e) {
                entry.textContent = e.message + "，请重新查询。";
              }
            };
            entry.append(button);
          }
      }
    } catch (e) {
      result.textContent = e.message;
    } finally {
      mine.disabled = queue.disabled = false;
    }
  }
  mine.onclick = () => load(false);
  queue.onclick = () => load(true);
}
