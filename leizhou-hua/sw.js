const version = "leiyu-0.10.0-r1";
const assets = [
  "./",
  "./index.html",
  "./style.css?v=10",
  "./data.js?v=10",
  "./library.js?v=10",
  "./reader.css?v=10",
  "./coast.svg",
  "./reader.js?v=10",
  "./phonation.js?v=10",
  "./config.js?v=10",
  "./features.js?v=10",
  "./speech.js?v=10",
  "./lesson-index.js?v=10",
  "./lessons.js?v=10",
  "./app.js?v=10",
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
