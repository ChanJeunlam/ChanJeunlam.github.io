import { readFileSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const htmlPath = resolve(here, "index.html");
const html = readFileSync(htmlPath, "utf8");

const scriptTag = html.match(/<script\b[^>]*src=["']([^"']+\.js(?:\?[^"']*)?)["'][^>]*><\/script>/i);
const styleTag = html.match(/<link\b[^>]*rel=["']stylesheet["'][^>]*href=["']([^"']+\.css(?:\?[^"']*)?)["'][^>]*>/i);
if (!scriptTag || !styleTag) throw new Error("Could not locate the published JavaScript or CSS bundle.");

const resolveAsset = (url) => resolve(here, decodeURIComponent(new URL(url, "https://zj19.invalid/").pathname).replace(/^\/+/, ""));
let js = readFileSync(resolveAsset(scriptTag[1]), "utf8");
const css = readFileSync(resolveAsset(styleTag[1]), "utf8");

const models = ["campus","leaves"].map(name=>{
  const uri="data:application/gzip;base64,"+readFileSync(resolve(here,name+".bin")).toString("base64");
  const matches=js.match(/["']\.\/(?:campus|leaves)\.bin\?v=[a-f0-9]+["']/g)?.filter(m=>m.includes(name+".bin"));
  if(matches?.length!==1)throw Error("Missing model "+name)
  js=js.replace(matches[0],JSON.stringify(uri))
  return uri;
});

// The recovery script belongs only to the network entry. Never redirect the
// standalone file to itself on a GPU failure.
let output = html.replace(/<script id="online-recovery">[\s\S]*?<\/script>/, "");
output = output.replace(scriptTag[0], () => '<script type="module">\n' + js + '\n</script>');
output = output.replace(styleTag[0], () => '<style>\n' + css + '\n</style>');

const imageNames = [...new Set([...output.matchAll(/(?:src|href)=["']\.\/([a-z0-9_-]+\.webp)["']/gi)].map((m) => m[1]))];
if (imageNames.length !== 12) throw new Error("Expected 12 campus WebP images; found " + imageNames.length);
for (const name of imageNames) {
  const data = readFileSync(resolve(here, name)).toString("base64");
  const uri = "data:image/webp;base64," + data;
  output = output.replaceAll("./" + name, uri);
  if (!output.includes(uri)) throw new Error("WebP image embedding failed: " + name);
}

output = output.replace("正在载入校园模型…", "正在载入本地校园模型（无需联网）…");
output = output.replace(/\s*·\s*<a href=["']\.\/diagnose\.html["']>网络诊断<\/a>/, " · 单文件离线版 " + scriptTag[1].split("/").pop().replace(/^index-|\.js$/g, ""));
output = output.replace(/\s*·\s*<a href=["']\.\/offline\.html["']>国内网络备用版（单文件）<\/a>/, "");
output = output.replace('<a href="https://www.openstreetmap.org/copyright">© OpenStreetMap 贡献者</a>', "© OpenStreetMap 贡献者");

const relativeRefs = [...new Set([...output.matchAll(/\.\/[A-Za-z0-9_./-]+/g)].map((m) => m[0]))];
if (relativeRefs.length) throw new Error("Offline HTML still contains relative runtime references: " + relativeRefs.join(", "));
if (!models.every(uri=>output.includes(uri))) throw new Error("GLB was not embedded.");

const outPath = resolve(here, "offline.html");
writeFileSync(outPath, output, "utf8");
console.log("Built " + outPath + " (" + Buffer.byteLength(output) + " bytes); embedded GLB, JS, CSS and " + imageNames.length + " WebP images.");
