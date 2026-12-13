const [extra, anthology, drills] = library;
const known = new Set(words.map((w) => w.word));
for (const w of extra) if (!known.has(w.word)) words.push(w);
const phrases = drills.map((row) => row[2].join(" "));
function rubyLine(text, syllables) {
  return [...text]
    .map((c, j) =>
      syllables[j] ? "<ruby>" + c + "<rt>" + syllables[j] + "</rt></ruby>" : c,
    )
    .join("");
}
const voice = new Audio();
let currentButton = null;
function resetVoice() {
  if (currentButton) {
    const card = currentButton.closest(".poem");
    if (card) {
      currentButton.textContent = "▶ 朗读整首";
      card.querySelector("progress").value = 0;
      card
        .querySelectorAll(".active")
        .forEach((x) => x.classList.remove("active"));
    }
    currentButton.classList.remove("speaking");
    currentButton = null;
  }
}
function silence() {
  request++;
  if (localURL) {
    URL.revokeObjectURL(localURL);
    localURL = null;
  }
  if (!voice.paused) voice.pause();
  resetVoice();
}
voice.onended = resetVoice;
let request = 0,
  localURL = null;
async function speak(py, button, rate = 1) {
  silence();
  const status = modal.open
    ? $("#soundStatus")
    : button?.closest(".poem")?.querySelector("[role=status]") ||
      $("#phraseStatus");
  if ($("#finish") && !$("#finish").disabled) {
    if (status) status.textContent = "请先停止录音，再播放。";
    return;
  }
  document.querySelectorAll("audio").forEach((a) => a.pause());
  if (!sounds[py]) {
    if (status) status.textContent = "暂无试读";
    return;
  }
  const index = phrases.indexOf(py);
  const key = py.startsWith("poem")
    ? "诗·" + anthology[Number(py.slice(4))][0]
    : index >= 0
      ? "句·" + drills[index][0]
      : null;
  const ticket = request;
  const blob =
    key && localKeys.has(key)
      ? await clipStore("get", key).catch(() => null)
      : null;
  if (ticket !== request) return;
  if (blob) localURL = URL.createObjectURL(blob);
  voice.src = localURL || "data:audio/mpeg;base64," + sounds[py];
  voice.playbackRate = rate;
  currentButton = button;
  button?.classList.add("speaking");
  if (status)
    status.textContent = modal.open
      ? "神经合成试读 · 待母语者校音"
      : "神经合成试读 · 连读变调待校";
  if (blob && status) status.textContent = "本机录音 · 无逐行时间标记";
  voice.play()?.catch((e) => {
    if (e.name === "AbortError") return;
    resetVoice();
    if (status) status.textContent = "未能播放，请点播放按钮重试。";
  });
}
function readPhrase(i) {
  return (
    '<button class="action" onclick="speak(phrases[' +
    i +
    '],this)">▶ 读整句</button> <button class="on" onclick="speak(phrases[' +
    i +
    '],this,0.75)">慢读</button>' +
    btn("录整句", "captureText('sentence'," + i + ")") +
    '<p id="phraseStatus">神经合成试读 · 连读变调待校</p>'
  );
}
function poemCard(i) {
  const [name, author, lines, readings] = anthology[i];
  return `<section class="poem" data-index="${i}">
 <small>${author === "范仲淹" ? "宋" : "唐"} · ${author}</small><h2>${name}</h2>
 <button class="lines" aria-label="播放${name}全诗" onclick="togglePoem(this)">${lines.map((l, j) => "<span>" + rubyLine(l, readings[j]) + "</span>").join("")}</button>
 <div class="transport"><button class="action start" onclick="togglePoem(this)">▶ 朗读整首</button>
 <button class="on" onclick="togglePoem(this,true)">从头读</button>
 <button class="tempo" aria-pressed="false" onclick="tempo(this)">慢读</button></div>
 <progress value="0" max="1" aria-label="朗读进度"></progress>
 <small role="status">雷州话实验合成 · 读音待校</small><div><button onclick="toggleRuby(this)">隐藏注音</button><button onclick="captureText('poem',${i})">录整首</button></div></section>`;
}
function toggleRuby(button) {
  const hidden = button.closest(".poem").classList.toggle("noRuby");
  button.textContent = hidden ? "显示注音" : "隐藏注音";
}
function tempo(b) {
  const slow = b.getAttribute("aria-pressed") !== "true";
  b.setAttribute("aria-pressed", String(slow));
  b.textContent = slow ? "恢复原速" : "慢读";
  const card = b.closest(".poem");
  if (card.contains(currentButton)) voice.playbackRate = slow ? 0.8 : 1;
  else togglePoem(b);
}
function togglePoem(b, restart = false) {
  const card = b.closest(".poem"),
    play = card.querySelector(".start");
  const status = card.querySelector("[role=status]");
  if (!restart && currentButton === play) {
    if (voice.paused) {
      voice.play().catch(() => {
        resetVoice();
        status.textContent = "无法继续，请从头读。";
      });
      play.textContent = "Ⅱ 暂停";
    } else {
      voice.pause();
      play.textContent = "▶ 继续";
    }
    return;
  }
  speak(
    "poem" + card.dataset.index,
    play,
    card.querySelector(".tempo").getAttribute("aria-pressed") === "true"
      ? 0.8
      : 1,
  );
  play.textContent = "Ⅱ 暂停";
}
voice.ontimeupdate = () => {
  const card = currentButton?.closest(".poem");
  if (!card || !Number.isFinite(voice.duration)) return;
  const line = localURL
    ? -1
    : lineTimes[card.dataset.index].filter((t) => t <= voice.currentTime)
        .length - 1;
  card
    .querySelectorAll(".lines span")
    .forEach((s, j) => s.classList.toggle("active", line === j));
  card.querySelector("progress").value = voice.currentTime / voice.duration;
};
function fullText(input) {
  const q = input.replace(
    /怎么说|怎么读|雷州话|请|朗读|读一下|整首|播放|背诵|[，。？！《》\s]/g,
    "",
  );
  if (!q) return "";
  const index = anthology.findIndex(
    ([name, , lines]) =>
      q === name ||
      q === lines.join("").replace(/[，。]/g, "") ||
      lines.some((l) => l.slice(0, -1) === q),
  );
  if (index >= 0) return poemCard(index);
  const i = drills.findIndex(
    ([text, zh]) =>
      q === text ||
      (zh.split(" / ").length === 1 && q === zh) ||
      q ===
        text.replace(/^汝/, "你").replace(/^伊/, "他").replace("食", "吃") ||
      q === text.replace(/^伊/, "她").replace("食", "吃"),
  );
  return i < 0
    ? ""
    : "<section><h2>" +
        rubyLine(drills[i][0], drills[i][2]) +
        "</h2>" +
        readPhrase(i) +
        btn("练习组句", "render(1);sentence(" + i + ")", true) +
        "</section>";
}
