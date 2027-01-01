/* 将棋カルテのサービスワーカー。役目は2つ。
   1) エンジン（WebAssembly のスレッド）に必要な COOP / COEP ヘッダーを付ける。
      GitHub Pages ではヘッダーを設定できないため、ここで補う。
   2) 一度開いたファイルをとっておき、電波がなくても開けるようにする（ふだんは通信を優先）。 */
const CACHE = "shogi-karte-v1";

self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", (e) => e.waitUntil(self.clients.claim()));

function isolate(res) {
  if (res.status === 0) return res;
  const headers = new Headers(res.headers);
  headers.set("Cross-Origin-Embedder-Policy", "require-corp");
  headers.set("Cross-Origin-Opener-Policy", "same-origin");
  headers.set("Cross-Origin-Resource-Policy", "same-origin");
  return new Response(res.body, { status: res.status, statusText: res.statusText, headers });
}

self.addEventListener("fetch", (e) => {
  const req = e.request;
  if (req.method !== "GET" || new URL(req.url).origin !== self.location.origin) return;
  e.respondWith((async () => {
    const cache = await caches.open(CACHE);
    try {
      const res = await fetch(req);
      if (res.ok) e.waitUntil(cache.put(req, res.clone()).catch(() => {}));
      return isolate(res);
    } catch (err) {
      const hit = await cache.match(req, { ignoreSearch: true });
      if (hit) return isolate(hit);
      throw err;
    }
  })());
});
