const phrases = ["bha2 jia6 bui1", "ni2 jia6 bui1", "i1 jia6 bui1"];
const voice = new Audio();
let currentButton = null;
function resetVoice() {
  if (currentButton) {
    currentButton.classList.remove("speaking");
    currentButton = null;
  }
}
function silence() {
  if (!voice.paused) voice.pause();
  resetVoice();
}
voice.onended = resetVoice;
function speak(py, button, rate = 1) {
  silence();
  const status = modal.open ? $("#soundStatus") : $("#phraseStatus");
  if ($("#finish") && !$("#finish").disabled) {
    if (status) status.textContent = "请先停止录音，再播放。";
    return;
  }
  document.querySelectorAll("audio").forEach((a) => a.pause());
  if (!sounds[py]) {
    if (status) status.textContent = "暂无试读";
    return;
  }
  voice.src = "data:audio/mpeg;base64," + sounds[py];
  voice.playbackRate = rate;
  currentButton = button;
  button?.classList.add("speaking");
  if (status)
    status.textContent = modal.open
      ? "音标合成试读 · 待母语者校音"
      : "逐词合成试读 · 未处理连读变调";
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
    '],this,0.75)">慢读</button><p id="phraseStatus">逐词合成试读 · 未处理连读变调</p>'
  );
}
