// Garde une copie de l'application sur l'appareil, pour qu'elle s'ouvre sans Wi-Fi.
// Les données de l'inventaire ne passent pas par ici : elles restent dans le navigateur.
const CACHE = "mon-atelier-v2";
const FICHIERS = ["./", "manifest.webmanifest", "icone-180.png", "icone-192.png", "icone-512.png"];

self.addEventListener("install", e => {
  e.waitUntil(caches.open(CACHE)
    .then(c => c.addAll(FICHIERS.map(f => new Request(f, {cache: "reload"}))))
    .then(() => self.skipWaiting()));
});

self.addEventListener("activate", e => {
  e.waitUntil(caches.keys()
    .then(ks => Promise.all(ks.filter(k => k.startsWith("mon-atelier-") && k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

// On répond tout de suite avec la copie, puis on la met à jour pour la prochaine ouverture.
self.addEventListener("fetch", e => {
  const url = new URL(e.request.url);
  if (e.request.method !== "GET" || url.origin !== location.origin) return;
  const cle = e.request.mode === "navigate" ? "./" : e.request;
  const reseau = fetch(e.request).then(async r => {
    if (r.ok) await (await caches.open(CACHE)).put(cle, r.clone());
    return r;
  });
  e.waitUntil(reseau.catch(() => {}));
  e.respondWith(caches.open(CACHE).then(c => c.match(cle)).then(r => r || reseau));
});
