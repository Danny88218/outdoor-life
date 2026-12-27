const BOX = "outdoor-v1";
const LEAF = "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/";
const FILES = ["./", "weather.js", "fishmap.js", "deer.js?v=2",
  LEAF + "leaflet.min.js", LEAF + "leaflet.min.css"];

self.addEventListener("install", e => {
  e.waitUntil(caches.open(BOX).then(c => c.addAll(FILES)));
});

self.addEventListener("fetch", e => {
  if (e.request.method !== "GET") return;
  e.respondWith(load(e.request));
});

async function load(request) {
  const box = await caches.open(BOX);
  const saved = await box.match(request);
  const fresh = fetch(request).then(reply => {
    if (reply.ok || reply.type === "opaque")
      box.put(request, reply.clone());
    return reply;
  });
  if (!saved) return fresh;
  const slow = new Promise(done => setTimeout(done, 4000, saved));
  return Promise.race([fresh.catch(() => saved), slow]);
}
