const [extra, anthology, drills] = library;
const known = new Set(words.map((w) => w.word));
for (const w of extra) if (!known.has(w.word)) words.push(w);
function rubyLine(text, syllables) {
  return [...text]
    .map((c, j) =>
      syllables[j] ? "<ruby>" + c + "<rt>" + syllables[j] + "</rt></ruby>" : c,
    )
    .join("");
}
function poemCard(i) {
  const [name, author, lines, readings] = anthology[i];
  return `<section class="poem" data-index="${i}">
 <small>${author === "范仲淹" ? "宋" : "唐"} · ${author}</small><h2>${name}</h2>
 <div class="lines">${lines.map((l, j) => "<span>" + rubyLine(l, readings[j]) + "</span>").join("")}</div><button onclick="toggleRuby(this)">隐藏注音</button></section>`;
}
function toggleRuby(button) {
  const hidden = button.closest(".poem").classList.toggle("noRuby");
  button.textContent = hidden ? "显示注音" : "隐藏注音";
}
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
        btn("练习组句", "render(1);sentence(" + i + ")", true) +
        "</section>";
}
