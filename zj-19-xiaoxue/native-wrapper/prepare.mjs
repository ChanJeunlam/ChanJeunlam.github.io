import {
  copyFileSync,
  existsSync,
  mkdirSync,
  readFileSync,
  writeFileSync,
} from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const site = resolve(here, "..");
const target = resolve(here, "www");
const imageNames = [
  "gate", "hero", "flag", "court", "west", "garden",
  "overview", "lane", "sweet", "fish", "tree", "badminton",
];

// The original multi-file site is attempted first. The single-file page is
// packaged beside it and is the automatic fallback if any original asset fails.
const originalHtml = readFileSync(resolve(site, "index.html"), "utf8");
const offlineHtml = readFileSync(resolve(site, "offline.html"), "utf8");

if (!originalHtml.includes('"zj19:model-ready"')) {
  throw new Error("Original page does not signal successful model loading.");
}
if (!originalHtml.includes('"zj19:model-failed"')) {
  throw new Error("Original page does not signal failed model loading.");
}
if (!originalHtml.includes("./offline.html")) {
  throw new Error("Original page has no automatic single-file fallback target.");
}
if (offlineHtml.split("data:application/gzip;base64,").length !== 3) {
  throw new Error("Single-file fallback does not contain the GLB model.");
}
const embeddedImages = (offlineHtml.match(/<img src="data:image\/webp;base64,/g) || []).length;
if (embeddedImages < 12) {
  throw new Error(`Expected at least 12 embedded WebP images; found ${embeddedImages}.`);
}

mkdirSync(target, { recursive: true });
mkdirSync(resolve(target, "assets"), { recursive: true });
writeFileSync(resolve(target, "index.html"), originalHtml, "utf8");
writeFileSync(resolve(target, "offline.html"), offlineHtml, "utf8");

for (const name of ["campus.bin", "leaves.bin", "diagnose.html"]) {
  copyFileSync(resolve(site, name), resolve(target, name));
}
for (const name of imageNames) {
  copyFileSync(resolve(site, name + ".webp"), resolve(target, name + ".webp"));
}

const localRefs = [...originalHtml.matchAll(/(?:src|href)=["']([^"']+)["']/g)]
  .map((match) => match[1])
  .filter((value) => value.startsWith("./"));

for (const reference of localRefs) {
  const localPath = resolve(target, reference.slice(2).split("?")[0]);
  if (reference.startsWith("./assets/")) {
    const assetPath = resolve(site, reference.slice(2).split("?")[0]);
    if (!existsSync(assetPath)) throw new Error("Missing original JS/CSS asset: " + reference);
    copyFileSync(assetPath, localPath);
  } else if (!existsSync(localPath)) {
    throw new Error("Original page references an asset that was not packaged: " + reference);
  }
}

if (!existsSync(resolve(target, "assets"))) {
  throw new Error("Original page asset directory was not packaged.");
}

console.log(
  `Prepared original-first hybrid app: original HTML + local GLB + 12 WebP + ${embeddedImages} embedded fallback image data URLs.`,
);
console.log("The app starts from index.html; a failed original load redirects to offline.html.");
