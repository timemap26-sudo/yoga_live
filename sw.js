// vendor/ 的模型很大又有版本號：先讀快取。其他檔案：先抓網路，離線才讀快取。
const CACHE = 'yoga-live-v1';
const SHELL = ['./', 'index.html', 'css/style.css', 'js/app.js', 'js/poses.js', 'js/figure.js', 'js/engine.js', 'js/sound.js', 'manifest.webmanifest', 'icons/icon-192.png', 'icons/icon-180.png'];
self.addEventListener('install', (e) => e.waitUntil(caches.open(CACHE).then((c) => c.addAll(SHELL)).then(() => self.skipWaiting())));
self.addEventListener('activate', (e) => e.waitUntil((async () => {
  for (const k of await caches.keys()) if (k.startsWith('yoga-live-') && k !== CACHE) await caches.delete(k);
  await self.clients.claim();
})()));
self.addEventListener('fetch', (e) => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== location.origin) return;
  e.respondWith((async () => {
    const cache = await caches.open(CACHE);
    const key = url.origin + url.pathname;
    const saved = () => cache.match(key);
    if (url.pathname.includes('/vendor/')) {
      const hit = await saved();
      if (hit) return hit;
    }
    try {
      // 頁面檔案每次都跟伺服器確認，避免新舊版本混用
      const res = await fetch(e.request, url.pathname.includes('/vendor/') ? {} : { cache: 'no-cache' });
      if (res.status === 200) e.waitUntil(cache.put(key, res.clone()).catch(() => {}));
      return res;
    } catch (err) {
      const hit = await saved();
      if (hit) return hit;
      throw err;
    }
  })());
});
