const version = "leiyu-0.10.1-r1";
const assets = [
  "./",
  "./index.html",
  "./style.css?v=101",
  "./data.js?v=101",
  "./library.js?v=101",
  "./reader.css?v=101",
  "./coast.svg",
  "./reader.js?v=101",
  "./phonation.js?v=101",
  "./config.js?v=101",
  "./features.js?v=101",
  "./speech.js?v=101",
  "./lesson-index.js?v=101",
  "./lessons.js?v=101",
  "./app.js?v=101",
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
