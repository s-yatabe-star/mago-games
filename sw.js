/* まごのゲーム：一度ひらけば、ネットがなくても遊べるようにする */
const V = 'mago-v10';                    /* ゲームを直したら数字を上げる */
const GAMES = ['miru-town/', 'yumeiro/', 'dinowrecker/', 'bakuretsu/', 'pk/']; /* ゲームを足したらここに追加 */
const CORE = ['./', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png', 'apple-touch-icon.png', 'quit.js', ...GAMES];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(V).then(c => c.addAll(CORE.map(u => new Request(u, {cache: 'reload'})))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(ks => Promise.all(ks.filter(k => k !== V).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const r = e.request;
  if (r.method !== 'GET') return;
  const u = new URL(r.url);
  const mine = u.origin === location.origin;
  const font = /^fonts\.(googleapis|gstatic)\.com$/.test(u.hostname);
  const lib = u.hostname === 'cdnjs.cloudflare.com'; /* three.js for the 3D games */
  if (!mine && !font && !lib) return;
  e.respondWith(caches.open(V).then(async c => {
    const hit = await c.match(r, {ignoreSearch: mine});
    const net = fetch(r).then(res => {
      if (res && (res.ok || res.type === 'opaque')) c.put(r, res.clone());
      return res;
    }).catch(() => null);
    if (hit) { e.waitUntil(net); return hit; }
    const res = await net;
    if (res) return res;
    if (r.mode === 'navigate') return (await c.match('./')) || Response.error();
    return Response.error();
  }));
});
