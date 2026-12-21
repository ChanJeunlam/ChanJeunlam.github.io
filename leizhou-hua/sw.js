const version = "leiyu-0.10.13-geology-20261221-copyedit1";
const assets = [
  "./",
  "./index.html",
  "./style.css?v=109",
  "./data.js?v=109",
  "./library.js?v=109",
  "./reader.css?v=109",
  "./coast.svg",
  "./voices.js?v=109",
  "./stage.js?v=109",
  "./peninsula.webp",
  "./geology/peninsula.webp",
  "./geology/eruption-stages.jpg",
  "./geology/volcanic-plan-section.jpg",
  "./geology/stratigraphic-column.jpg",
  "./geology/suixi-columnar-joints.jpg",
  "./geology/naozhou-coast-01.jpg",
  "./geology/naozhou-coast-02.jpg",
  "./geology/drill-age-horizons.jpg",
  "./geology/age-spectrum.jpg",
  "./geology/volcanic-field.jpg",
  "./geology/maar-lake.jfif",
  "./geology/ash-stratigraphy.png",
  "./geology/basalt-tas-cipw.png",
  "./geology/basalt-weathering-clay.png",
  "./reader.js?v=109",
  "./phonation.js?v=109",
  "./config.js?v=109",
  "./features.js?v=109",
  "./speech.js?v=109",
  "./lesson-index.js?v=109",
  "./dialogue.js?v=109",
  "./segments.js?v=109",
  "./lessons.js?v=109",
  "./app.js?v=2026122005",
  "./culture.html",
  "./culture.css?v=109",
  "./culture-data.js?v=2026122005",
  "./culture.js?v=2026122004",
  "./culture-covers.js?v=109",
];
self.oninstall = (e) =>
  e.waitUntil(
    caches
      .open(version)
      .then((c) =>
        c.addAll(["./","./index.html","./style.css?v=120"].map((url) => new Request(url, { cache: "reload" }))),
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
  if (local && relative === "culture-data.js" && url.searchParams.has("fresh")) { e.respondWith((async()=>{const c=await caches.open(version);const response=await fetch(e.request,{cache:"no-store"});if(response.ok)await c.put("./culture-data.js?v=2026122005",response.clone());return response;})());return;}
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
        .then(async (r) => {if(r)return r;const response=await fetch(e.request);if(response.ok){const c=await caches.open(version);await c.put(e.request,response.clone());}return response;}),
    );
};
