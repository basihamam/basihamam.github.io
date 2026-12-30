/* Güvenli Alan — Lightweight Offline/PWA Service Worker (iOS Safari & Android Chrome) */
const CACHE_NAME = "guvenlialan-pwa-v9";
const CORE_ASSETS = [
  "./",
  "./index.html",
  "./analiz.html",
  "./theme.css",
  "./theme.js",
  "./art.js",
  "./library.js",
  "./rooms-library.js",
  "./app.js",
  "./analiz.js",
  "./sync-engine.js",
  "./static-backend.js",
  "./turkey-map.js",
  "./AdwaitaSans-Regular.ttf",
  "./heart.svg",
  "./mark.svg",
  "./guide.svg",
  "./valley.svg",
  "./images/post-rights.webp",
  "./images/post-breathe.webp",
  "./images/post-night.webp",
  "./images/banner-lavanta-light.webp",
  "./images/banner-lavanta-dark.webp",
  "./manifest.webmanifest",
  "./icon-192.png",
  "./icon-512.png"
];

self.addEventListener("install", (event) => {
  self.skipWaiting();
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(CORE_ASSETS).catch(() => {}))
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
    ).then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET" || !req.url.startsWith(self.location.origin) || req.url.includes("/api/")) return;
  event.respondWith(
    fetch(req)
      .then((res) => {
        if (res && res.status === 200 && res.type === "basic") {
          const copy = res.clone();
          caches.open(CACHE_NAME).then((c) => c.put(req, copy)).catch(() => {});
        }
        return res;
      })
      .catch(() => caches.match(req))
  );
});
