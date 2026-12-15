const version = "leiyu-0.8.0-r1";
const assets = [
  "./",
  "./index.html",
  "./style.css?v=08",
  "./data.js?v=08",
  "./library.js?v=08",
  "./reader.css?v=08",
  "./coast.svg",
  "./reader.js?v=08",
  "./phonation.js?v=08",
  "./config.js?v=08",
  "./features.js?v=08",
  "./speech.js?v=08",
  "./app.js?v=08",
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
