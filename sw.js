// Keeps a copy of the page on the device so it opens without internet.
const CACHE = "dream-again-2", FILES = ["./", "manifest.webmanifest", "icon-192.png", "icon-512.png"];
self.addEventListener("install", e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES.map(f => new Request(f, {cache:"reload"})))).then(() => self.skipWaiting())));
self.addEventListener("activate", e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith("dream-again-") && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener("fetch", e => {
  if(e.request.method !== "GET" || !e.request.url.startsWith(self.registration.scope)) return;
  const key = e.request.mode === "navigate" ? "./" : e.request;
  e.respondWith(caches.open(CACHE).then(async c => {
    const hit = await c.match(key);
    const fresh = fetch(key === "./" ? new Request("./", {cache:"no-cache"}) : e.request).then(r => { if(r.ok) c.put(key, r.clone()); return r; });
    if(hit){ e.waitUntil(fresh.catch(() => {})); return hit; }
    return fresh;
  }));
});
