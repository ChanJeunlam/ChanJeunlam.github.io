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
let database;
function openClips() {
  if (!database)
    database = new Promise((resolve, reject) => {
      const req = indexedDB.open("leiyu-recordings", 1);
      req.onupgradeneeded = () => req.result.createObjectStore("audio");
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
    });
  return database;
}
async function clipStore(op, key, value) {
  const db = await openClips();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(
      "audio",
      op === "get" || op === "getAllKeys" ? "readonly" : "readwrite",
    );
    const s = tx.objectStore("audio");
    const r =
      op === "put"
        ? s.put(value, key)
        : op === "getAllKeys"
          ? s.getAllKeys()
          : s[op](key);
    tx.oncomplete = () => resolve(r.result);
    tx.onabort = () => reject(tx.error);
  });
}
let closeStudio = () => {};
function stopAudio() {
  silence();
  document.querySelectorAll("audio").forEach((a) => {
    a.pause();
    if (a.src.startsWith("blob:")) URL.revokeObjectURL(a.src);
  });
}
function studio(w) {
  const area = $("#player"),
    msg = $("#msg"),
    legacy = "clip:" + w.word;
  area.innerHTML =
    '<div id="stored"></div><div class="tools"><button id="mic">开始录音</button><button id="finish" disabled>停止</button></div><div id="preview"></div>';
  const mic = $("#mic"),
    finish = $("#finish"),
    stored = $("#stored"),
    preview = $("#preview");
  let stream,
    recorder,
    timer,
    closed = false,
    candidate,
    previous;
  function release() {
    clearTimeout(timer);
    stream?.getTracks().forEach((t) => t.stop());
    stream = null;
  }
  function stop() {
    if (recorder?.state === "recording") recorder.stop();
    release();
  }
  closeStudio = () => {
    closed = true;
    stop();
    stopAudio();
  };
  function show(el, blob) {
    const old = el.querySelector("audio");
    if (old) {
      old.pause();
      URL.revokeObjectURL(old.src);
    }
    el.replaceChildren();
    if (!blob) return;
    const a = document.createElement("audio");
    a.controls = true;
    a.src = URL.createObjectURL(blob);
    a.onplay = () => (
      silence(),
      document.querySelectorAll("audio").forEach((x) => {
        if (x !== a) x.pause();
      })
    );
    const speed = document.createElement("button");
    speed.textContent = "慢放";
    speed.onclick = () => {
      a.playbackRate = a.playbackRate === 1 ? 0.75 : 1;
      speed.textContent = a.playbackRate === 1 ? "慢放" : "原速";
    };
    el.append(a, speed);
  }
  function existing(blob) {
    previous = blob;
    show(stored, blob);
    if (!blob) return;
    const download = document.createElement("a");
    const ext =
      {
        webm: "webm",
        mp4: "m4a",
        mpeg: "mp3",
        ogg: "ogg",
        wav: "wav",
        "x-wav": "wav",
      }[blob.type.split(/[;/]/)[1]] || "audio";
    download.download = "雷语-" + w.word + "." + ext;
    download.href = stored.querySelector("audio").src;
    download.textContent = "导出";
    const remove = document.createElement("button");
    remove.textContent = "移除";
    remove.onclick = async () => {
      if (confirm("确定删除本机录音？"))
        try {
          await clipStore("delete", w.word);
          localKeys.delete(w.word);
          localStorage.removeItem(legacy);
          existing(null);
          msg.textContent = "已删除";
        } catch {
          msg.textContent = "删除失败";
        }
    };
    stored.append(download, remove);
  }
  const fail = () => {
    msg.textContent = "本机录音存储不可用或空间不足。";
  };
  async function init() {
    try {
      if (!window.indexedDB) return fail();
      let blob = await clipStore("get", w.word);
      const old = localStorage.getItem(legacy);
      if (!blob && old?.startsWith("data:audio/")) {
        blob = await (await fetch(old)).blob();
        await clipStore("put", w.word, blob);
        localStorage.removeItem(legacy);
      }
      if (!closed) existing(blob);
    } catch {
      fail();
    }
  }
  const ready = init();
  function stage(blob) {
    if (closed) return;
    if (!blob.size || blob.size > 8000000 || !blob.type.startsWith("audio/")) {
      msg.textContent = "请选择有效音频，最大 8 MB";
      return;
    }
    candidate = blob;
    show(preview, blob);
    const save = document.createElement("button");
    save.textContent = "保存到本机";
    const cancel = document.createElement("button");
    cancel.textContent = "放弃";
    cancel.onclick = () => {
      show(preview, null);
      msg.textContent = "已放弃新录音";
    };
    save.onclick = async () => {
      await ready;
      if (closed) return;
      if (previous && !confirm("替换已保存的录音？")) return;
      save.disabled = true;
      const pending = candidate;
      try {
        await clipStore("put", w.word, pending);
        localKeys.add(w.word);
        if (closed) return;
        existing(pending);
        if (candidate === pending) show(preview, null);
        msg.textContent = "已保存，可在学习页听音选词";
      } catch {
        save.disabled = false;
        fail();
      }
    };
    preview.append(save, cancel);
    msg.textContent = "请试听后保存，关闭词条会放弃未保存录音。";
  }
  $("article input").onchange = (e) => {
    const f = e.target.files[0];
    if (f) stage(f);
    e.target.value = "";
  };
  mic.onclick = async () => {
    silence();
    mic.disabled = true;
    if (!navigator.mediaDevices?.getUserMedia || !window.MediaRecorder) {
      msg.textContent = "请使用 HTTPS 或本机应用，亦可导入音频。";
      return;
    }
    try {
      stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      if (closed) {
        release();
        return;
      }
      document.querySelectorAll("audio").forEach((a) => a.pause());
      const chunks = [];
      recorder = new MediaRecorder(stream);
      recorder.ondataavailable = (e) => chunks.push(e.data);
      recorder.onstop = () => {
        release();
        finish.disabled = true;
        mic.disabled = false;
        stage(new Blob(chunks, { type: chunks[0]?.type || recorder.mimeType }));
      };
      recorder.start();
      finish.disabled = false;
      timer = setTimeout(stop, 30000);
      msg.textContent = "录音中，30 秒后自动停止。";
    } catch {
      release();
      mic.disabled = false;
      msg.textContent = "无法启用麦克风，请检查权限或导入音频。";
    }
  };
  finish.onclick = stop;
}
let lastHeard;
async function listening() {
  stopAudio();
  const pane = $("#quiz");
  pane.innerHTML =
    '<button onclick="study()">返回拼音练习</button><h3>听音选词</h3><div id="listen"></div>';
  const target = $("#listen");
  try {
    const keys = await clipStore("getAllKeys");
    const local = words.filter((w) => keys.includes(w.word));
    const pool = local.length ? local : words;
    const choices =
      pool.length > 1 ? pool.filter((x) => x !== lastHeard) : pool;
    const pick = choices[Math.floor(Math.random() * choices.length)];
    lastHeard = pick;
    const blob = local.length ? await clipStore("get", pick.word) : null;
    if (!target.isConnected) return;
    const player = document.createElement("audio");
    player.controls = true;
    player.src = blob
      ? URL.createObjectURL(blob)
      : "data:audio/mpeg;base64," + sounds[pick.py.split(" / ")[0]];
    target.innerHTML = local.length
      ? "<small>本机录音 · 已收集 " + pool.length + " 个词</small><br>"
      : "<small>神经合成试读 · 待校音</small><br>";
    target.append(player);
    const grid = document.createElement("div");
    grid.className = "choices";
    target.append(grid);
    const others = words.filter(
      (w) => !w.py.split(" / ").includes(pick.py.split(" / ")[0]),
    );
    const options = [pick];
    while (options.length < 4)
      options.splice(
        Math.floor(Math.random() * (options.length + 1)),
        0,
        others.splice(Math.floor(Math.random() * others.length), 1)[0],
      );
    for (const w of options) {
      const b = document.createElement("button");
      b.textContent = w.word;
      grid.append(b);
      b.onclick = () => {
        grid.querySelectorAll("button").forEach((x) => (x.disabled = true));
        const feedback = document.createElement("p");
        feedback.textContent =
          (w === pick ? "答对了" : "再听一次") +
          " · " +
          pick.word +
          "　" +
          pick.py;
        const next = document.createElement("button");
        next.textContent = "下一题";
        next.onclick = listening;
        target.append(feedback, next);
      };
    }
  } catch {
    target.textContent = "无法读取本机录音。";
  }
}
