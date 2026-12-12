/* 희철's 노래방 — 오프라인 셸 캐시 (v10) */
const CACHE = 'home-coin-karaoke-v39';
const FONT_CACHE = 'home-coin-karaoke-fonts-v1';
const SHELL = [
  './',
  './index.html',
  './styles.css?v=32',
  './app.js?v=34',
  './manifest.webmanifest',
  './icon-192.png',
  './icon-512.png',
  './icon-maskable-512.png',
  './apple-touch-icon.png',
  './favicon-32.png'
];

self.addEventListener('install', (e) => {
  e.waitUntil(
    caches.open(CACHE).then((c) => c.addAll(SHELL)).then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys
          .filter((k) => k !== CACHE && k !== FONT_CACHE)
          .filter((k) => k.indexOf('home-coin-karaoke') === 0)
          .map((k) => caches.delete(k))
      )
    ).then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);

  /* Pretendard 웹폰트(jsDelivr)는 한 번 받으면 오프라인에서도 쓰도록 따로 담아 둡니다. */
  if (url.hostname === 'cdn.jsdelivr.net') {
    e.respondWith(
      caches.open(FONT_CACHE).then((c) =>
        c.match(req).then((hit) => {
          if (hit) return hit;
          return fetch(req).then((res) => {
            if (res && res.status === 200) c.put(req, res.clone()).catch(() => {});
            return res;
          }).catch(() => hit);
        })
      )
    );
    return;
  }

  if (url.origin !== self.location.origin) return;   // 유튜브·lrclib은 건드리지 않음
  if (url.pathname.endsWith('/sw.js')) return;

  if (req.mode === 'navigate') {
    e.respondWith(
      /* GitHub Pages 는 HTML 을 10분 캐시하라고 보냅니다. 새 버전이 바로 뜨도록
         브라우저 HTTP 캐시를 건너뛰고 네트워크에서 받습니다. */
      fetch(req, { cache: 'no-store' }).then((res) => {
        const copy = res.clone();
        caches.open(CACHE).then((c) => c.put('./index.html', copy)).catch(() => {});
        return res;
      }).catch(() => caches.match('./index.html').then((r) => r || caches.match('./')))
    );
    return;
  }

  /* 코드·스타일은 네트워크 우선(업데이트가 바로 반영), 실패하면 캐시로 폴백 */
  if (/\.(?:js|css|html|webmanifest)$/.test(url.pathname)) {
    e.respondWith(
      fetch(req, { cache: 'no-store' }).then((res) => {
        const copy = res.clone();
        caches.open(CACHE).then((c) => c.put(req, copy)).catch(() => {});
        return res;
      }).catch(() => caches.match(req))
    );
    return;
  }

  e.respondWith(
    caches.match(req).then((hit) => {
      if (hit) return hit;
      return fetch(req).then((res) => {
        if (res && res.status === 200 && res.type === 'basic') {
          const copy = res.clone();
          caches.open(CACHE).then((c) => c.put(req, copy)).catch(() => {});
        }
        return res;
      }).catch(() => hit);
    })
  );
});