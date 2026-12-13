// Only user-selected local recordings leave IndexedDB. Never export bundled audio.
const localKeys = new Set();
function captureText(type, i) {
  closeStudio();
  const isPoem = type === "poem",
    key = isPoem ? "诗·" + anthology[i][0] : "句·" + drills[i][0];
  const text = isPoem ? anthology[i][2].join("<br>") : drills[i][0];
  $("article").innerHTML =
    "<small>录制原声 · 仅存本机</small><h2>" +
    text +
    '</h2><p>请按自己的口音自然朗读。保存后本机优先播放这段原声，删除后恢复试读。</p><div id="player"></div><label>导入音频 <input type="file" accept="audio/*"></label><p id="msg" role="status"></p>';
  studio({ word: key });
  modal.showModal();
  modal.scrollTop = 0;
}
function metadata(key) {
  if (key.startsWith("自录·")) return [key.slice(3), ""];

  if (key.startsWith("诗·")) {
    const row = anthology.find((r) => r[0] === key.slice(2));
    return row && [row[2].join(""), row[3].flat().join(" ")];
  }
  if (key.startsWith("句·")) {
    const row = drills.find((r) => r[0] === key.slice(2));
    return row && [row[0], row[2].join(" ")];
  }
  const row = words.find((w) => w.word === key);
  return row && [key, row.py];
}
function mountCorpus() {
  const section = document.createElement("section");
  section.innerHTML = `<details><summary>本机采录 · 导出训练候选包</summary>
 <p>只选同一位说话人的自然原声，请勿导入合成音。核对实际读法，可修改下方注音。仅下载到本机，不自动上传或训练。</p>
 <form id="custom"><input required maxlength="80" placeholder="自定义录音文本，例如一句家常话"><button type="submit">录这句话</button><small>同一句话只保留一段，请逐条导出备份。</small></form>
 <form id="corpus"><input required maxlength="32" placeholder="说话人代号，如 L01"><input required maxlength="40" placeholder="口音地区，如雷城">
 <div id="takes"></div><label><input type="checkbox" id="rights" required> 确认这些原声已获本人授权用于本地训练，授权凭证另行保管</label>
 <button class="action">下载 ZIP</button><p role="status"></p></form></details>`;
  body.append(section);
  const form = section.querySelector("#corpus"),
    takes = form.querySelector("#takes"),
    status = form.querySelector("p");
  section.querySelector("#custom").onsubmit = (e) => {
    e.preventDefault();
    const text = e.target.elements[0].value.trim();
    if (!text) return;
    closeStudio();
    $("article").innerHTML =
      '<small>自录语料 · 仅在本机保存</small><h2></h2><div id="player"></div><label>导入音频<input type="file" accept="audio/*"></label><p id="msg" role="status"></p>';
    $("article h2").textContent = text;
    studio({ word: "自录·" + text });
    modal.addEventListener(
      "close",
      () => {
        takes.replaceChildren();
        section.querySelector("details").open = false;
      },
      { once: true },
    );
    modal.showModal();
  };
  section.querySelector("details").ontoggle = async (e) => {
    if (!e.target.open || takes.children.length) return;
    try {
      const keys = await clipStore("getAllKeys");
      for (const key of keys) {
        const data = metadata(key);
        if (!data) continue;
        const label = document.createElement("label"),
          check = document.createElement("input"),
          py = document.createElement("input");
        check.type = "checkbox";
        check.value = key;
        py.value = data[1];
        py.setAttribute("aria-label", key + " 实际读音");
        const replay = document.createElement("button");
        replay.type = "button";
        replay.textContent = "试听";
        replay.onclick = async () => {
          const clip = await clipStore("get", key);
          if (!clip || !takes.isConnected) return;
          stopAudio();
          takes.querySelectorAll("audio").forEach((el) => el.remove());
          const audio = document.createElement("audio");
          audio.controls = true;
          audio.src = URL.createObjectURL(clip);
          label.after(audio);
          audio.play().catch(() => {
            status.textContent = "请使用播放器播放";
          });
        };
        py.placeholder = "核对实际读音，如 bha2 jia6 bui1";
        label.append(check, key, py);
        takes.append(label, replay);
      }
      if (!takes.children.length)
        takes.textContent = "尚无本机录音。可在词条、组句或诗词页录制。";
    } catch {
      status.textContent = "无法读取录音。";
    }
  };
  form.onsubmit = async (e) => {
    e.preventDefault();
    const selected = [...takes.querySelectorAll("input:checked")];
    if (!selected.length) {
      status.textContent = "请先勾选录音";
      return;
    }
    const [speaker, region] = [
      form.elements[0].value.trim(),
      form.elements[1].value.trim(),
    ];
    if (!speaker || !region) return;
    const clips = [],
      files = {};
    let bytes = 0;
    try {
      for (const el of selected) {
        const key = el.value,
          pronunciation = el.parentElement
            .querySelector("input:not([type=checkbox])")
            .value.trim()
            .toLowerCase();
        if (!/^[a-z]+[1-8]( [a-z]+[1-8])*$/.test(pronunciation))
          throw Error(
            "请为「" + key + "」选定实际读音，每个音节以数字结尾并用空格隔开。",
          );
        const blob = await clipStore("get", key);
        if (!blob) throw Error("录音已删除，请重新打开共建页");
        bytes += blob.size;
        if (bytes > 50e6) throw Error("一次最多 50 MB，请分批导出");
        const file =
          "audio/" + String(clips.length + 1).padStart(4, "0") + ".bin";
        files[file] = new Uint8Array(await blob.arrayBuffer());
        clips.push({
          file,
          type: blob.type,
          text: metadata(key)[0],
          pronunciation,
          reviewed: false,
        });
      }
      files["manifest.json"] = fflate.strToU8(
        JSON.stringify(
          { speaker, region, usage: "local-training-only", clips },
          null,
          2,
        ),
      );
      const a = document.createElement("a");
      a.href = URL.createObjectURL(
        new Blob([fflate.zipSync(files, { level: 0 })], {
          type: "application/zip",
        }),
      );
      a.download = "leiyu-corpus-" + Date.now() + ".zip";
      a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 60000);
      status.textContent = "已生成 " + clips.length + " 条待审核素材";
    } catch (err) {
      status.textContent = err.message;
    }
  };
}
