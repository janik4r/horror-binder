const V = 9;
const APP = "sb-app-v" + V, IMG = "sb-img-v1", FONT = "sb-fonts-v1";
const FILES = ["./", "index.html", "data.js", "manifest.webmanifest", "icon_180.png", "icon_192.png", "icon_512.png" , "e_bw.webp", "e_dp.webp", "e_ex.webp", "e_meg.webp", "e_sm.webp", "e_sv.webp", "e_swsh.webp", "e_wotc.webp", "e_xy.webp", "i_30thc-tm94.jpg", "i_30thc-trr19.jpg", "i_clb-13.jpg", "i_mep-MEP073.jpg", "i_mep-MEP088.jpg", "i_smp-SM125.jpg", "i_smp-SM193.jpg", "i_smp-SM195.jpg", "i_smp-SM197.jpg", "i_smp-SM199.jpg", "i_swsh10tg-TG24.jpg", "l_30th.webp", "l_cel25cc.webp", "l_me06.webp", "l_sm35.webp", "l_sv05.webp", "l_svp.webp", "l_jt.webp"];
self.addEventListener("install", e => {
  e.waitUntil(caches.open(APP).then(c => c.addAll(FILES)).then(() => self.skipWaiting()));
});
self.addEventListener("activate", e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith("sb-app-") && k !== APP).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
function cacheFirst(req, name) {
  return caches.open(name).then(c => c.match(req, { ignoreSearch: name === APP }).then(hit => hit || fetch(req).then(r => {
    if (r && r.ok && r.type !== "opaque") c.put(req, r.clone()).catch(() => {});
    return r;
  })));
}
// Bilder und Schriften immer per CORS laden: so zählen sie mit ihrer echten Größe und nicht mit dem Aufschlag für undurchsichtige Antworten.
function corsFirst(req, name) {
  return caches.open(name).then(c => c.match(req.url).then(hit => hit || fetch(new Request(req.url, { mode: "cors", credentials: "omit" })).then(r => {
    if (r && r.ok) c.put(req.url, r.clone()).catch(() => {});
    return r;
  }).catch(() => fetch(req))));
}
self.addEventListener("fetch", e => {
  const req = e.request;
  if (req.method !== "GET") return;
  const u = new URL(req.url);
  if (u.hostname === "assets.tcgdex.net" || u.hostname === "images.pokemontcg.io") return e.respondWith(corsFirst(req, IMG).catch(() => Response.error()));
  if (u.hostname === "fonts.googleapis.com" || u.hostname === "fonts.gstatic.com") return e.respondWith(corsFirst(req, FONT).catch(() => Response.error()));
  if (u.origin === location.origin) {
    if (req.mode === "navigate") return e.respondWith(caches.open(APP).then(c => c.match("index.html")).then(hit => hit || fetch(req)));
    return e.respondWith(cacheFirst(req, APP).catch(() => Response.error()));
  }
});
