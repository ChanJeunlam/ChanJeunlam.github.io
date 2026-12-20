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
const raisedCosine = x => 0.5 - 0.5 * Math.cos(Math.PI * clamp(x));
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
const cadence = {"6:m":[240,0.95,0.49,0.33],"m":[240.0,0.26,-0.0,-0.13],"bug5:m":[230,0.01,-0.01,-0.82],"5:m":[235.0,0.76,0.93,0.17],"zo5:m":[240.0,0.41,0.9,0.48],"4:e":[360,0.39,-3.35,-5.4],"e":[320.0,-0.58,-1.16,-0.15],"3:b":[280,2.68,0.92,1.81],"b":[300,0.58,0.69,0.6],"6:e":[360,0.01,-0.13,-0.14],"2:b":[330,-0.13,-0.14,0.27],"vo1:b":[255.0,-0.92,-1.33,0.12],"1:b":[280,-0.38,-0.13,0.14],"5:e":[290,0.58,1.13,0.18],"3:e":[290,-2.49,-4.48,-4.94],"huang1:b":[240,null,-0.51,0.71],"vo1:m":[240,-0.23,-0.02,-0.07],"1:m":[255.0,-0.16,-0.13,-0.26],"ho4:b":[320,null,2.91,0.03],"4:b":[300,2.27,2.91,0.95],"lai1:e":[235.0,-2.17,-0.95,null],"1:e":[310.0,-0.97,-0.98,-0.08],"4:m":[240,0.98,0.34,-0.16],"5:b":[290,1.93,1.44,1.6],"dieg5:m":[200.0,1.06,1.2,1.44],"ho4:e":[350,-0.23,-3.52,null],"6:b":[305.0,0.27,0.35,0.36],"kui2:m":[300.0,0.07,1.4,-3.37],"2:m":[250.0,-0.24,-1.0,-1.2],"sim2:e":[250,-4.64,null,null],"2:e":[320.0,-3.16,-1.89,-0.27],"lai1:m":[260,0.09,0.41,0.77],"yie4:b":[320.0,-0.86,1.61,3.56],"lu4:b":[270,2.98,2.56,1.38],"lu4:e":[305.0,-0.35,-3.33,null],"sai4:m":[200,null,0.53,0.27],"ho4:m":[235.0,1.18,0.11,-0.11],"3:m":[240.0,-0.06,-0.73,-0.27],"si6:m":[250,1.11,1.34,1.86],"yie4:m":[220.0,0.98,2.58,2.34],"go3:e":[230,-2.73,-1.85,null],"diam4:m":[240,1.36,-0.23,-0.75],"ai3:m":[290,null,-0.65,-3.27],"dig5:m":[195.0,2.13,0.86,0.13],"lu4:m":[290.0,0.4,-0.03,-1.03],"i2:b":[330,-1.0,-2.01,-0.29],"u6:m":[240.0,1.28,1.11,1.46],"siau4:m":[300,null,null,null],"neng1:m":[280,-0.24,-0.13,null],"bang2:m":[260,-3.18,-3.88,-1.83],"nguang6:m":[215.0,-0.58,-0.3,2.37],"dig5:e":[230,0.32,null,null],"si1:m":[200.0,0.47,-0.92,-3.16],"zia6:m":[270.0,0.46,-0.11,-0.7],"go3:m":[240.0,0.08,-0.65,-0.21],"ti2:m":[235.0,-0.2,-2.24,-1.35],"huang1:m":[215.0,-0.37,-0.04,-0.48],"mung1:m":[240,-0.07,-0.12,-0.07],"vi6:m":[280,0.71,0.0,-0.04],"zim4:m":[250,0.72,0.64,1.98],"ku3:m":[190,-0.14,0.89,0.3],"ziu6:m":[215.0,null,0.51,null],"zo5:e":[310,0.09,null,null],"siau4:b":[280,null,3.11,1.49],"u6:b":[210,null,2.37,null],"do2:m":[210.0,0.36,-0.31,-2.49],"zia6:b":[295.0,null,0.55,-0.02],"voi4:b":[270.0,1.61,1.71,0.39],"voi4:m":[170,-0.38,-2.66,null],"zi1:e":[260,-0.86,null,null],"dieng6:b":[285.0,null,0.54,0.31],"soi4:b":[330,null,3.3,0.32],"dua2:b":[190,null,-0.76,0.13],"iu1:m":[210,1.24,-0.42,-0.86],"io6:e":[500,-0.11,null,null],"hung4:e":[370.0,0.78,-4.09,null],"nam1:m":[310,-0.09,0.28,-0.84]};
// Weak alignment. Borrow phrase-position timing and blend measured pitch only for connected speech.
const timingResidual={"L#":-9.1117,"L#1":0.044,"L#2":9.4603,"L#3":-7.9154,"L#4":1.2058,"L#5":-1.1436,"L#6":-10.7628,"L1":0.6007,"L11":-13.6918,"L12":19.4517,"L13":5.4299,"L14":-17.0705,"L15":9.2292,"L16":-2.7477,"L2":8.6124,"L21":13.1589,"L22":-1.0767,"L23":-37.8575,"L24":4.9798,"L25":2.9298,"L26":26.4782,"L3":-0.4804,"L31":4.5985,"L32":-6.0376,"L33":53.0304,"L34":-9.064,"L35":-15.3053,"L36":-27.7023,"L4":-3.2051,"L41":-10.4467,"L42":-21.563,"L43":-2.0734,"L44":-8.7883,"L45":22.3618,"L46":17.3046,"L5":-1.103,"L51":-8.7871,"L52":15.2469,"L53":-5.578,"L54":21.9927,"L55":-4.1398,"L56":-19.8377,"L6":2.3819,"L61":8.348,"L62":-2.4555,"L63":14.0582,"L64":-0.8725,"L65":-19.4193,"L66":2.723,"L?":2.2149,"L?1":14.8562,"L?2":1.8044,"L?3":-23.7056,"L?4":13.5729,"L?5":-5.639,"L?6":1.3261,"N2b":69.9855,"N2e":93.68,"N3b":-2.8815,"N3e":-7.1051,"N3m":25.9768,"N4b":-6.8397,"N4e":-10.8071,"N4m":10.4922,"N5b":-17.9716,"N5e":-16.8401,"N5m":8.3882,"N6b":-51.4044,"N6e":-77.6651,"N6m":-17.0984,"R#":-18.7374,"R1":6.1799,"R1#":0.6138,"R11":-2.9179,"R12":-0.4403,"R13":-24.0755,"R14":6.5372,"R15":23.5885,"R16":4.8764,"R1?":-0.1023,"R2":6.6552,"R2#":-0.5411,"R21":-7.7844,"R22":21.7624,"R23":7.6163,"R24":-6.2365,"R25":7.9319,"R26":-15.6649,"R2?":7.7467,"R3":-2.6905,"R3#":-8.1167,"R31":-30.5835,"R32":7.7158,"R33":19.0453,"R34":13.4288,"R35":4.863,"R36":-13.998,"R3?":3.034,"R4":4.7047,"R4#":2.1348,"R41":16.6458,"R42":-8.8877,"R43":-3.7038,"R44":-5.1392,"R45":1.4198,"R46":-1.3892,"R4?":4.8753,"R5":-9.9638,"R5#":-7.77,"R51":15.8169,"R52":-5.6341,"R53":-15.3044,"R54":3.6158,"R55":-27.2908,"R56":31.1632,"R5?":-5.723,"R6":7.2153,"R6#":-5.0582,"R61":15.0029,"R62":-7.861,"R63":13.7316,"R64":-7.5014,"R65":-20.4761,"R66":2.2278,"R6?":-3.2842,"R?":6.5464,"T1b":0.044,"T1e":0.6138,"T1m":7.4221,"T2b":9.4603,"T2e":-0.5411,"T2m":5.9112,"T3b":-7.9154,"T3e":-8.1167,"T3m":11.4207,"T4b":1.2058,"T4e":2.1348,"T4m":2.6152,"T5b":-1.1436,"T5e":-7.77,"T5m":-2.2127,"T6b":-10.7628,"T6e":-5.0582,"T6m":2.6024};
function phraseContext(seq,j){
  if(!seq[j-1]&&!seq[j+1])return null;
  const pos=!seq[j-1]?"b":!seq[j+1]?"e":"m", code=seq[j];
  const exact=cadence[code+":"+pos], tone=cadence[code.slice(-1)+":"+pos];
  const a=seq[j-1]?.slice(-1)||"#",b=seq[j+1]?.slice(-1)||"#",t=code.slice(-1);
  let n=1;
  for(const step of [-1,1])for(let k=j+step;seq[k]&&n<6;k+=step)n++;
  const delta=["L"+a,"R"+b,"L"+a+t,"R"+t+b,"N"+n+pos,"T"+t+pos].reduce((v,key)=>v+(timingResidual[key]||0),0);
  return [cadence[pos][0]+Math.max(-55,Math.min(55,delta)),...[1,2,3].map(k=>exact?.[k]??tone?.[k]??null)];
}
const smoothLinks = true;
function makePhrase(seq, pace = 1) {
  // Render at 2x output rate; low-pass before decimation.
  const rate = 32000;
  const scaled = a => 1-Math.sqrt(1-a);
  if (!seq.length || seq.includes("?")) throw Error("这段有缺音字，暂不可试读");
  const units = seq.map((s) => (s ? phone(s) : null));
  // 各音节共用声门相位及共振峰滤波器，每句一次渲染。在停顿处恢复能量。
  const wave = new Float32Array(
    Math.ceil((rate * (seq.length * 0.85 + 1)) / pace),
  );
  let priorHz=0;
  let offset = 0,
    phase = 0,
    last = 0,
    rand = 81,
    level = 1, targetLevel = 1, smoothHz = 0;
  const noise = () => {
    rand = (Math.imul(rand, 1664525) + 1013904223) >>> 0;
    return rand / 2147483648 - 1;
  };
  const state = [0, 0, 0, 0],
    delayed = [0, 0, 0, 0],
    poles = [], targets = [],
    radii = [75, 100, 145, 240].map((b) => Math.exp((-Math.PI * b) / rate));
  for (let j = 0; j < units.length; j++) {
    const u = units[j];
    if (!u) {
      offset += Math.round((rate * 0.17) / pace);
      state.fill(0); delayed.fill(0); priorHz=0; last=0; phase=0; smoothHz=0;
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
    const context=phraseContext(seq,j);
    const contour=context && context[2]!=null?context.slice(1).map(x=>x??context[2]):null;
    const baseLength =
      (stop ? 0.155 : 0.215) +
      (end ? 0.09 : 0) +
      (v.length - 1) * 0.017 +
      (nasal ? 0.047 : 0);
    const length=context&&!stop ? baseLength + Math.max(-.045,Math.min(.045,(context[0]/1000-lead-baseLength)*.55)) : baseLength;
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
    const boundary = offset;
    const linked = !!bridgeIn;
    let previousNoise = 0, shapedNoise = 0;
    const lastHz = (bridgeIn && priorHz) || trajectory?.[trajectory.length - 1] || pitch[0];
    for (let i = 0; i < count; i++) {
      const time = (i * pace) / rate,
        x = (time - lead) / length,
        t = clamp(x),
        tail = length + lead - time;
      const transition = raisedCosine((x + 0.05) * 4.3);
      const closing = nasal ? raisedCosine((t - 0.65) * 4) : 0;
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
      if (i % 32 === 0) {
        for (let k = 0; k < 4; k++) {
          let f = 3500;
          if (k < 3) {
            const fmid = left[k] + (right[k] - left[k]) * (vpos - vi);
            f = o ? from[k] + (fmid - from[k]) * transition : fmid;
            if (bridgeIn && !o)
              f +=
                (vowels[prev.body.at(-1)][k] - f) * (1 - raisedCosine(t * 7)) * 0.45;
            if (bridgeOut)
              f +=
                ((vowels[following.onset] || vowels[following.body[0]])[k] -
                  f) *
                raisedCosine(1 - tail / 0.045) *
                0.55;
            if (nasal) f += (vowels[c][k] - f) * closing;
            if (stop) f += (closure[k] - f) * block * block * (3 - 2 * block);
          }
          // 低共振峰会使共振器的增益变大，避免 i、u 等窄元音过响。
          if (k === 0) targetLevel = Math.min(1.15, Math.max(0.16, (f / 700) ** 1.5));
          targets[k] = 2 * radii[k] * Math.cos((2 * Math.PI * f) / rate); if(poles[k]===undefined) poles[k]=targets[k];
        }
      }
      const baseHz=toneAt(pitch,clamp((t-.08)*1.3));
      const measured=contour ? toneAt(contour,t) : null;
      const h=measured==null?baseHz:baseHz*.68+.32*155*Math.pow(2,measured/12);
      const desiredHz =
        (h + (lastHz - h) * 0.35 * (1 - clamp(t * 6))) *
        (1 -
          (0.055 * j) / seq.length +
          0.003 * Math.sin(time * 32) +
          (nasal && pitch[0] === pitch[pitch.length - 1]
            ? 0.022 * closing
            : 0) +
          noise() * 0.003);
      smoothHz = smoothHz || desiredHz;
      smoothHz += (desiredHz-smoothHz)*scaled(0.018);
      const hz = smoothHz;
      level += (targetLevel-level)*scaled(0.025);
      priorHz=hz;phase = (phase + hz / rate) % 1;
      // Rosenberg 型声门脉冲，取一阶差分作为口唇辐射激励。
      const pulse =
        phase < 0.42
          ? 0.5 - 0.5 * Math.cos((Math.PI * phase) / 0.42)
          : phase < 0.65
            ? 0.5 + 0.5 * Math.cos((Math.PI * (phase - 0.42)) / 0.23)
            : 0;
      const excitation = ((pulse - last) * 310) / hz;
      last = pulse;
      const onsetVoice = smoothLinks && bridgeIn ? (!o ? 0.86 : 0.63) : bridgeIn && !o ? 0.7 : nasalStart ? 0.58 : 0;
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
        poles[k] += (targets[k]-poles[k])*scaled(0.022);
        const r = radii[k],
          y = source + poles[k] * state[k] - r * r * delayed[k];
        delayed[k] = state[k];
        state[k] = y;
        sample +=
          y * 0.25 *
          [0.106, 0.127, 0.093, 0.062][k] *
          (k > 0 ? 1 - 0.65 * closing : 1);
      }
      let frication = 0;
      if (x < 0) {
        const a = time / lead;
        if (hiss)
          frication = 0.075 * (o === "z" ? 0.45 : 1) * Math.sin(Math.PI * a);
        if (plosive) frication += 0.085 * Math.exp(-time * 170) * raisedCosine(time / 0.0015);
        if (o === "h" || air) frication += 0.027 * raisedCosine(a/0.12) * raisedCosine((1-a)/0.25);
      }
      // 送气与擦音分开塑形。舌尖的高频噪声比双唇爆破更强，避免不同声母只差时长。
      const turbulence =
        o === "p"
          ? (breath + previousNoise) * 0.6
          : o === "k"
            ? breath
            : hiss || o === "t"
              ? (breath - previousNoise * 0.45) * 0.55
              : breath;
      previousNoise = breath;
      // Band-limit the direct consonant excitation, not the voiced signal.
      shapedNoise += (turbulence - shapedNoise) * scaled(hiss ? 0.62 : 0.48);
      // Mild energy dip across linked syllables, without inserting silence.
      const fade =
        (bridgeIn ? 1 - (smoothLinks ? 0.22 : 0.36) * (1 - raisedCosine(time / 0.012)) : raisedCosine(time / 0.012)) *
        (bridgeOut
          ? 1 - (smoothLinks ? 0.22 : 0.36) * (1 - raisedCosine(tail / 0.012))
          : raisedCosine(tail / (stop ? 0.009 : end ? 0.048 : 0.024)));
      wave[offset++] =
        Math.tanh((sample * level + frication * shapedNoise) * 1.55) * fade;
    }
    // Remove residual value/slope discontinuity only at voiced linked boundaries.
    if(linked && boundary>=2 && offset>boundary+2){
      const delta=wave[boundary-1]-wave[boundary];
      const slope=(wave[boundary-1]-wave[boundary-2])-(wave[boundary+1]-wave[boundary]);
      const n=Math.min(offset-boundary,Math.round(rate*0.004));
      for(let k=0;k<n;k++){
        const t=k/n;
        wave[boundary+k]+= (delta*(1+2*t)+Math.max(-0.001,Math.min(0.001,slope))*k)*(1-t)*(1-t);
      }
    }
    if (stop) {
      state.fill(0); delayed.fill(0);
      offset += Math.round((rate * 0.035) / pace);
      if (release) {
        const size = Math.round((rate * 0.038) / pace);
        for (let k = 0; k < size; k++)
          wave[offset++] =
            0.035 * noise() * Math.exp((-k * 3) / size) * raisedCosine(k / 64) * raisedCosine((size-k)/128);
      }
    }
  }
  // 63-tap Blackman-windowed sinc, 6.8 kHz cutoff at 32 kHz.
  const half=31, fc=6800/rate, taps=[];
  let norm=0;
  for(let k=-half;k<=half;k++){
    const h=(k===0?2*fc:Math.sin(2*Math.PI*fc*k)/(Math.PI*k))*(0.42+0.5*Math.cos(Math.PI*k/half)+0.08*Math.cos(2*Math.PI*k/half));
    taps.push(h);norm+=h;
  }
  const out=new Float32Array(Math.round(offset/2));
  for(let i=0;i<out.length;i++){
    let sum=0;
    for(let k=-half;k<=half;k++){const j=2*i+k;if(j>=0&&j<offset)sum+=wave[j]*taps[k+half];}
    out[i]=sum/norm;
  }
  return out;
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
          (lines[i].filter(Boolean).length>1?"连读试读 · 非真人录音":"本调试读 · 实验拼读") +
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
