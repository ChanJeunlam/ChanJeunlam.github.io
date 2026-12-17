const version = "leiyu-0.10.2-culture15";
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
  "./culture.css?v=9",
  "./culture-data.js?v=14",
  "./culture.js?v=10",
  "./culture-covers.js?v=6",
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
      const retiring = (await caches.keys()).some(
        (k) => k.startsWith("leiyu-") && k !== version,
      );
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
      if (retiring) {
        const tabs = await clients.matchAll({ type: "window" });
        await Promise.allSettled(
          tabs
            .filter((t) => t.url.startsWith(self.registration.scope))
            .map((t) => t.navigate(t.url)),
        );
      }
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
