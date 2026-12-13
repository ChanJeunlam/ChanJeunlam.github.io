const version = "leiyu-0.6.0-r1";
const assets = [
  "./",
  "./index.html",
  "./style.css",
  "./data.js",
  "./library.js",
  "./fflate.js",
  "./corpus.js",
  "./config.js",
  "./features.js",
  "./studio.js",
  "./sounds.js",
  "./speech.js",
  "./app.js",
];
self.oninstall = (e) =>
  e.waitUntil(caches.open(version).then((c) => c.addAll(assets)));
self.onactivate = (e) =>
  e.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter((k) => k.startsWith("leiyu-") && k !== version)
            .map((k) => caches.delete(k)),
        ),
      )
      .then(() => clients.claim()),
  );
self.onfetch = (e) => {
  if (
    e.request.method === "GET" &&
    assets.some(
      (s) => new URL(s, self.registration.scope).href === e.request.url,
    )
  )
    e.respondWith(
      caches
        .open(version)
        .then((c) => c.match(e.request))
        .then((r) => r || fetch(e.request)),
    );
};
