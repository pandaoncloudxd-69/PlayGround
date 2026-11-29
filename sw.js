const CACHE = "swipeclean-v1";
const ASSETS = [
  "./",
  "./index.html",
  "./styles.css",
  "./app.js",
  "./manifest.webmanifest",
  "./assets/icon.svg",
  "./assets/photo-sunset.svg",
  "./assets/photo-coast.svg",
  "./assets/photo-city.svg",
  "./assets/photo-flower.svg",
  "./assets/screenshot-ui.svg",
  "./assets/pdf-cover.svg",
  "./assets/doc-text.svg",
  "./assets/video-reel.svg",
  "./assets/audio-wave.svg",
  "./assets/file-archive.svg",
  "./assets/sheet-grid.svg",
  "./assets/fonts/Lato-Regular.ttf",
  "./assets/fonts/Lato-Semibold.ttf",
  "./assets/fonts/Lato-Bold.ttf",
  "./assets/fonts/Lato-Black.ttf"
];

self.addEventListener("install", (event) => {
  event.waitUntil(caches.open(CACHE).then((cache) => cache.addAll(ASSETS)).then(() => self.skipWaiting()));
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((key) => key !== CACHE).map((key) => caches.delete(key))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (event) => {
  if (event.request.method !== "GET") return;
  const url = new URL(event.request.url);
  if (url.origin !== location.origin) return;

  event.respondWith(
    fetch(event.request)
      .then((response) => {
        if (response.ok) {
          const copy = response.clone();
          caches.open(CACHE).then((cache) => cache.put(event.request, copy));
        }
        return response;
      })
      .catch(() => caches.match(event.request).then((cached) => cached || caches.match("./index.html")))
  );
});
