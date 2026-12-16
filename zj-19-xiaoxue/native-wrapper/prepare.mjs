import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const sourcePath = resolve(here, "../offline.html");
const targetDir = resolve(here, "www");
const targetPath = resolve(targetDir, "index.html");

// The native packages must use the same one-file fallback as the Web site.
const html = readFileSync(sourcePath, "utf8");

if (!html.includes("data:model/gltf-binary;base64,")) {
  throw new Error("The single-file page does not contain the campus GLB model.");
}

const embeddedImages = (html.match(/data:image\/webp;base64,/g) || []).length;
if (embeddedImages < 12) {
  throw new Error(`Expected at least 12 embedded WebP images; found ${embeddedImages}.`);
}

// Fail the build if the page has a relative runtime asset dependency.
const refs = [...html.matchAll(/(?:src|href)=["']([^"']+)["']/g)].map((match) => match[1]);
const relativeRefs = refs.filter(
  (value) =>
    !value.startsWith("data:") &&
    !value.startsWith("https://") &&
    !value.startsWith("http://") &&
    !value.startsWith("#"),
);
if (relativeRefs.length > 0) {
  throw new Error("Offline page still has external file dependencies: " + relativeRefs.join(", "));
}

mkdirSync(targetDir, { recursive: true });
writeFileSync(targetPath, html, "utf8");

console.log(
  `Prepared ${targetPath}: ${Buffer.byteLength(html)} bytes, GLB embedded, ${embeddedImages} WebP data URLs, no relative runtime assets.`,
);
