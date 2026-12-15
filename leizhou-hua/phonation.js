// 字典本调试听。这个本机信号发生器不读取教学录音、训练检查点或系统普通话语音。
// 直接使用原表 IPA 的送气、鼻韵、塞尾和声调，以便逐个检查。没有上下文变调保证。
const tones = { "˩": 110, "˨": 131, "˧": 155, "˦": 184, "˥": 218 };
const vowels = {
  a: [790, 1250, 2600],
  ɛ: [585, 1850, 2600],
  e: [455, 2030, 2680],
  i: [282, 2260, 3020],
  u: [310, 850, 2190],
  ɔ: [570, 900, 2450],
  o: [430, 840, 2350],
  m: [245, 1050, 2350],
  ŋ: [260, 1480, 2150],
  n: [270, 1710, 2620],
  l: [365, 1320, 2710],
  b: [230, 910, 2100],
  z: [355, 1900, 2630],
};
const rate = 16000;
const clamp = (x) => Math.min(1, Math.max(0, x));
function phone(code) {
  const ipa = reader.ipa[code];
  if (!ipa) throw Error("没有这条读音");
  const pitch = [...ipa].map((c) => tones[c]).filter(Boolean);
  let body = ipa.replace(/[˩˨˧˦˥ʰ]/gu, "");
  const onset = body.match(/^(ts|[ptkbmlnszhŋ])(?=.)/u)?.[0] || "";
  body = body.slice(onset.length);
  const coda = body.length > 1 ? body.match(/[pmŋk]$/u)?.[0] || "" : "";
  if (coda) body = body.slice(0, -1);
  if (!body || [...body].some((c) => !vowels[c]) || !pitch.length)
    throw Error("音节待核对 " + code);
  // 分别保留声母、韵尾送气。原表「睫」tsʰipʰ 和「戢」tsʰip 只有这里不同。
  const air = !!onset && ipa.startsWith(onset + "ʰ");
  const release = !!coda && ipa.replace(/[˩˨˧˦˥]/gu, "").endsWith(coda + "ʰ");
  return { onset, body: [...body], coda, pitch, air, release };
}
function toneAt(curve, t) {
  const n = curve.length - 1,
    i = Math.min(Math.floor(t * n), n);
  return curve[i] + ((curve[i + 1] || curve[i]) - curve[i]) * (t * n - i);
}
function makePhrase(seq, pace = 1) {
  if (!seq.length || seq.includes("?")) throw Error("这段有缺音字，暂不可试读");
  const units = seq.map((s) => (s ? phone(s) : null));
  // 各音节共用声门相位及共振峰滤波器，每句一次渲染。在停顿处恢复能量。
  const wave = new Float32Array(
    Math.ceil((rate * (seq.length * 0.85 + 1)) / pace),
  );
  let offset = 0,
    phase = 0,
    last = 0,
    rand = 81,
    level = 1;
  const noise = () => {
    rand = (Math.imul(rand, 1664525) + 1013904223) >>> 0;
    return rand / 2147483648 - 1;
  };
  const state = [0, 0, 0, 0],
    delayed = [0, 0, 0, 0],
    poles = [],
    radii = [75, 100, 145, 240].map((b) => Math.exp((-Math.PI * b) / rate));
  for (let j = 0; j < units.length; j++) {
    const u = units[j];
    if (!u) {
      offset += Math.round((rate * 0.17) / pace);
      continue;
    }
    const { onset: o, body: v, coda: c, pitch, air, release } = u;
    const stop = c === "k" || c === "p",
      nasal = c === "m" || c === "ŋ",
      end = !units[j + 1];
    const hiss = o === "s" || o === "ts" || o === "z",
      plosive = ["p", "t", "k", "ts"].includes(o);
    const lead = !o
      ? 0
      : plosive
        ? air
          ? 0.092
          : 0.045
        : hiss
          ? 0.085
          : 0.062;
    const length =
      (stop ? 0.155 : 0.215) +
      (end ? 0.09 : 0) +
      (v.length - 1) * 0.017 +
      (nasal ? 0.047 : 0);
    const count = Math.round(((lead + length) * rate) / pace);
    const nasalStart = vowels[o],
      from =
        nasalStart ||
        (o === "k"
          ? [340, 1660, 2280]
          : o === "p"
            ? [330, 860, 2100]
            : [390, 1750, 2880]);
    // 双唇闭合向低 F2 过渡，舌背闭合时 F2/F3 靠近。只在最后约 45 ms 内改变。
    // 闭塞后不加元音。音位的变调仍须另行听审。
    const velarF2 = vowels[v[v.length - 1]][1] > 1600 ? 2220 : 1650;
    const closure =
      c === "p" ? [255, 760, 2040] : [305, velarF2, velarF2 + 310];
    const prev = units[j - 1],
      following = units[j + 1];
    const sonorant = (x) =>
      x && (!x.onset || ["l", "m", "n", "ŋ"].includes(x.onset));
    const bridgeIn = sonorant(u) && prev && !prev.coda;
    const bridgeOut = !c && sonorant(following);
    const trajectory = prev?.pitch;
    let previousNoise = 0;
    const lastHz = trajectory?.[trajectory.length - 1] || pitch[0];
    for (let i = 0; i < count; i++) {
      const time = (i * pace) / rate,
        x = (time - lead) / length,
        t = clamp(x),
        tail = length + lead - time;
      const transition = clamp((x + 0.05) * 4.3);
      const closing = nasal ? clamp((t - 0.65) * 4) : 0;
      const block = stop ? clamp(1 - tail / Math.min(0.049, length * 0.26)) : 0;
      // ia、ua 等先短暂经过介音再进入韵腹，ai、au 等保留前段韵腹。
      const progress = clamp((t - 0.055) / (nasal ? 0.65 : stop ? 0.7 : 0.87));
      const glide =
        v.length > 1 &&
        (v[0] === "i" || v[0] === "u") &&
        v[1] !== "i" &&
        v[1] !== "u";
      const vpos =
          v.length === 3
            ? progress < 0.36
              ? progress / 0.36
              : 1 + clamp((progress - 0.5) * 2)
            : v.length === 1
              ? 0
              : glide
                ? clamp(progress * 1.8)
                : clamp((progress - 0.24) / 0.76),
        vi = Math.floor(vpos);
      const left = vowels[v[vi]],
        right = vowels[v[vi + 1]] || left;
      if (i % 16 === 0) {
        for (let k = 0; k < 4; k++) {
          let f = 3500;
          if (k < 3) {
            const fmid = left[k] + (right[k] - left[k]) * (vpos - vi);
            f = o ? from[k] + (fmid - from[k]) * transition : fmid;
            if (bridgeIn && !o)
              f +=
                (vowels[prev.body.at(-1)][k] - f) * (1 - clamp(t * 7)) * 0.45;
            if (bridgeOut)
              f +=
                ((vowels[following.onset] || vowels[following.body[0]])[k] -
                  f) *
                clamp(1 - tail / 0.037) *
                0.55;
            if (nasal) f += (vowels[c][k] - f) * closing;
            if (stop) f += (closure[k] - f) * block * block * (3 - 2 * block);
          }
          // 低共振峰会使共振器的增益变大，避免 i、u 等窄元音过响。
          if (k === 0) level = Math.min(1.15, Math.max(0.16, (f / 700) ** 1.5));
          poles[k] = 2 * radii[k] * Math.cos((2 * Math.PI * f) / rate);
        }
      }
      const h = toneAt(pitch, clamp((t - 0.08) * 1.3));
      const hz =
        (h + (lastHz - h) * 0.35 * (1 - clamp(t * 6))) *
        (1 -
          (0.055 * j) / seq.length +
          0.003 * Math.sin(time * 32) +
          (nasal && pitch[0] === pitch[pitch.length - 1]
            ? 0.022 * closing
            : 0) +
          noise() * 0.003);
      phase = (phase + hz / rate) % 1;
      // Rosenberg 型声门脉冲，取一阶差分作为口唇辐射激励。
      const pulse =
        phase < 0.42
          ? 0.5 - 0.5 * Math.cos((Math.PI * phase) / 0.42)
          : phase < 0.65
            ? Math.cos((Math.PI * (phase - 0.42)) / 0.46)
            : 0;
      const excitation = ((pulse - last) * 155) / hz;
      last = pulse;
      const onsetVoice = bridgeIn && !o ? 0.7 : nasalStart ? 0.58 : 0;
      const voiced =
        onsetVoice + (1 - onsetVoice) * clamp((time - lead + 0.006) / 0.021);
      const mix =
        (1 - 0.52 * closing) * (1 - 0.19 * t) * voiced * (1 - 0.36 * block);
      const breath = noise();
      let source =
        excitation * mix +
        breath *
          (0.00085 * voiced + (air || o === "h" ? 0.014 * (1 - voiced) : 0));
      let sample = 0;
      for (let k = 0; k < 4; k++) {
        const r = radii[k],
          y = source + poles[k] * state[k] - r * r * delayed[k];
        delayed[k] = state[k];
        state[k] = y;
        sample +=
          y *
          [0.106, 0.127, 0.093, 0.062][k] *
          (k > 0 ? 1 - 0.65 * closing : 1);
      }
      let frication = 0;
      if (x < 0) {
        const a = time / lead;
        if (hiss)
          frication = 0.115 * (o === "z" ? 0.45 : 1) * Math.sin(Math.PI * a);
        if (plosive) frication += 0.18 * Math.exp(-time * 170);
        if (o === "h" || air) frication += 0.027;
      }
      // 送气与擦音分开塑形。舌尖的高频噪声比双唇爆破更强，避免不同声母只差时长。
      const turbulence =
        o === "p"
          ? (breath + previousNoise) * 0.6
          : o === "k"
            ? breath
            : hiss || o === "t"
              ? (breath - previousNoise) * 0.85
              : breath;
      previousNoise = breath;
      const fade =
        (bridgeIn ? 0.64 + 0.36 * clamp(time / 0.012) : clamp(time / 0.006)) *
        (bridgeOut
          ? 0.64 + 0.36 * clamp(tail / 0.012)
          : clamp(tail / (stop ? 0.009 : end ? 0.048 : 0.016)));
      wave[offset++] =
        Math.tanh((sample * level + frication * turbulence) * 2.55) * fade;
    }
    if (stop) {
      offset += Math.round((rate * 0.035) / pace);
      if (release) {
        const size = Math.round((rate * 0.038) / pace);
        for (let k = 0; k < size; k++)
          wave[offset++] =
            0.07 * noise() * Math.exp((-k * 3) / size) * clamp(k / 12);
      }
    }
  }
  return wave.subarray(0, offset);
}
let player,
  output,
  currentButton,
  playId = 0,
  timer;
function stopVoice() {
  ++playId;
  clearTimeout(timer);
  if (output) {
    output.onended = null;
    output.stop();
    output = null;
  }
  if (currentButton) {
    currentButton.classList.remove("speaking");
    currentButton.setAttribute("aria-pressed", "false");
    currentButton = null;
  }
  document
    .querySelectorAll(".lines .active")
    .forEach((l) => l.classList.remove("active"));
  document.querySelectorAll(".nowPlaying").forEach((l) => (l.hidden = true));
}
async function playLines(lines, b, marks, pace = 1) {
  const was = currentButton === b;
  stopVoice();
  if (was) return;
  const id = playId;
  const status = document.querySelector(
    modal.open ? "dialog .nowPlaying" : "#player",
  );
  if (status) status.hidden = false;
  currentButton = b;
  b.classList.add("speaking");
  b.setAttribute("aria-pressed", "true");
  try {
    player ||= new (window.AudioContext || window.webkitAudioContext)();
    await player.resume();
    const next = (i) => {
      if (id !== playId) return;
      if (i === lines.length) {
        stopVoice();
        return;
      }
      if (status)
        status.querySelector("span").textContent =
          "本调试读 · 实验拼读" +
          (lines.length > 1 ? "　" + (i + 1) + " / " + lines.length : "");
      marks?.forEach((l, k) => l.classList.toggle("active", i === k));
      const y = makePhrase(lines[i], pace);
      const buf = player.createBuffer(1, y.length, rate);
      buf.copyToChannel(y, 0);
      output = player.createBufferSource();
      output.buffer = buf;
      output.connect(player.destination);
      output.onended = () => {
        if (id !== playId) return;
        output = null;
        timer = setTimeout(() => next(i + 1), i + 1 === lines.length ? 0 : 135);
      };
      output.start();
    };
    next(0);
  } catch (e) {
    stopVoice();
    if (status) {
      status.hidden = false;
      status.querySelector("span").textContent =
        "无法播放，请检查设备声音或字音资料。";
    }
  }
}
function pronounce(i, j, button, pace = 1) {
  const code = words[i].sounds[j];
  if (code) playLines([code.split(" ")], button, null, pace);
}
