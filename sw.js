/* Pictadi 1.02 — fonctionnement hors ligne.
   Tout est dans index.html (pictogrammes, polices) : l'application est mise en cache à l'installation.
   Pour publier une mise à jour : remplacer index.html puis changer VERSION ci-dessous. */
const VERSION = "pictadi-1.02";
const FILES = ["./", "./index.html", "./manifest.webmanifest", "./icon-180.png", "./icon-192.png", "./icon-512.png", "./icon-512-maskable.png", "./favicon-32.png"];
self.addEventListener("install", e => {
  e.waitUntil(caches.open(VERSION).then(c => c.addAll(FILES)).then(() => self.skipWaiting()));
});
self.addEventListener("activate", e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== VERSION).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
/* Même origine : réponse immédiate depuis le cache, puis mise à jour discrète en arrière-plan (nouvelle version au lancement suivant).
   ARASAAC (autre origine) n'est jamais intercepté. */
self.addEventListener("fetch", e => {
  const u = new URL(e.request.url);
  if (e.request.method !== "GET" || u.origin !== self.location.origin) return;
  e.respondWith(caches.open(VERSION).then(async c => {
    const key = (u.pathname.endsWith("/") || e.request.mode === "navigate") ? "./index.html" : e.request;
    const hit = await c.match(key, {ignoreSearch: true});
    const net = fetch(e.request).then(r => { if (r && r.ok && r.type === "basic") c.put(key, r.clone()); return r; }).catch(() => hit);
    return hit || net;
  }));
});
