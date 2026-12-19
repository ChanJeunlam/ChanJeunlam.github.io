// This legacy flat-ground viewer cannot load the graded campus safely.
// Revalidate the entry point while keeping the selected landmark.
const url = new URL(location.href);
if (url.searchParams.has("terrain")) {
  url.pathname = url.pathname.replace(/[^/]*$/, "offline.html");
} else {
  url.searchParams.set("terrain", "slope1");
}
location.replace(url.href);
