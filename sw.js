/* Fără dramă – funcționează și offline. Schimbă CACHE la fiecare versiune nouă. */
const CACHE = "fara-drama-v1.10";
const FILES = ["./", "index.html", "app.js", "render.js", "manifest.webmanifest",
  "assets/bg_template.png", "assets/apple-touch-icon.png", "assets/favicon.png", "assets/icon-192.png", "assets/icon-512.png",
  "assets/fonts/EBGaramond-Regular.woff2", "assets/fonts/EBGaramond-Bold.woff2", "assets/fonts/EBGaramond-Italic.woff2"];
self.addEventListener("install", e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES))); self.skipWaiting(); });
self.addEventListener("activate", e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))));
  self.clients.claim();
});
// rețea întâi (ca să vină mereu versiunea nouă), cache dacă nu e internet
self.addEventListener("fetch", e => {
  if (e.request.method !== "GET") return;
  if (new URL(e.request.url).pathname.endsWith("version.json")) return;   // mereu de pe internet
  // întreabă mereu serverul dacă fișierul s-a schimbat (no-cache); fără internet, folosește copia salvată
  e.respondWith(fetch(e.request, { cache: "no-cache" }).then(r => {
    if (r.ok) { const copy = r.clone(); caches.open(CACHE).then(c => c.put(e.request, copy)); }
    return r;
  }).catch(() => caches.match(e.request, { ignoreSearch: true })));
});
