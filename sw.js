// Keeps a copy of the page on the phone so it opens without internet.
const CACHE = "dream-again-1", FILES = ["./", "manifest.webmanifest", "icon-192.png", "icon-512.png"];
self.addEventListener("install", e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting())));
self.addEventListener("activate", e => e.waitUntil(self.clients.claim()));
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
