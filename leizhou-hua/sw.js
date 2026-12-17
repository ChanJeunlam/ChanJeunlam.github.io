const version = "leiyu-0.10.2-culture22";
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
  "./app.js?v=102-culture4",
  "./culture.html",
  "./culture.css?v=10",
  "./culture-data.js?v=21",
  "./culture.js?v=15",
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
  const url = new URL(e.request.url);
  const scope = new URL(self.registration.scope);
  const local = url.origin === scope.origin && url.pathname.startsWith(scope.pathname);
  const relative = url.pathname.slice(scope.pathname.length);
  // Fresh catalog requests bypass the service-worker cache entirely.
  if (local && relative === "culture-data.js" && url.searchParams.has("fresh")) return;
  // Mutable culture catalog and entry page must refresh online; retain the last good response offline.
  if (e.request.method === "GET" && local && (["culture-data.js", "culture-covers.js", "culture.js"].includes(relative) || (e.request.mode === "navigate" && ["", "index.html", "culture.html"].includes(relative)))) {
    e.respondWith((async () => {
      const cache = await caches.open(version);
      try {
        const response = await fetch(e.request, { cache: "no-cache" });
        if (response.ok) { await cache.put(e.request, response.clone()); return response; }
        const saved = await cache.match(e.request);
        return saved || response;
      } catch (err) {
        const saved = await cache.match(e.request) || (e.request.mode === "navigate" ? await cache.match("./index.html") : null);
        if (saved) return saved;
        throw err;
      }
    })());
    return;
  }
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
