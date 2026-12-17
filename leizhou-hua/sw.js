const version = "leiyu-0.10.2-culture18";
const assets = [
  "./",
  "./index.html",
  "./style.css?v=102",
  "./data.js?v=102",
  "./library.js?v=102",
  "./reader.css?v=102",
  "./coast.svg",
  "./reader.js?v=102",
  "./phonation.js?v=102",
  "./config.js?v=102",
  "./features.js?v=102",
  "./speech.js?v=102",
  "./lesson-index.js?v=102",
  "./lessons.js?v=102",
  "./app.js?v=102-culture3",
  "./culture.html",
  "./culture.css?v=10",
  "./culture-data.js?v=17",
  "./culture.js?v=13",
  "./culture-covers.js?v=8",
];
self.oninstall = (e) =>
  e.waitUntil(
    caches
      .open(version)
      .then((c) =>
        c.addAll(assets.map((url) => new Request(url, { cache: "reload" }))),
      )
      .then(() => self.skipWaiting()),
  );
self.onactivate = (e) =>
  e.waitUntil(
    (async () => {
      await caches
        .keys()
        .then((keys) =>
          Promise.all(
            keys
              .filter((k) => k.startsWith("leiyu-") && k !== version)
              .map((k) => caches.delete(k)),
          ),
        )
        .then(() => clients.claim());
      // Do not forcibly navigate tabs while a user is watching media. Reload on the next normal visit.
    })(),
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
