// Offline support: pages are network-first (so updates show up), everything else cache-first.
const CACHE = 'sde-prep-62fc08eb';
const FILES = [
 "./",
 "./assets/app.js",
 "./assets/icon-192.png",
 "./assets/icon-512.png",
 "./assets/katex/fonts/KaTeX_AMS-Regular.woff2",
 "./assets/katex/fonts/KaTeX_Caligraphic-Bold.woff2",
 "./assets/katex/fonts/KaTeX_Caligraphic-Regular.woff2",
 "./assets/katex/fonts/KaTeX_Fraktur-Bold.woff2",
 "./assets/katex/fonts/KaTeX_Fraktur-Regular.woff2",
 "./assets/katex/fonts/KaTeX_Main-Bold.woff2",
 "./assets/katex/fonts/KaTeX_Main-BoldItalic.woff2",
 "./assets/katex/fonts/KaTeX_Main-Italic.woff2",
 "./assets/katex/fonts/KaTeX_Main-Regular.woff2",
 "./assets/katex/fonts/KaTeX_Math-BoldItalic.woff2",
 "./assets/katex/fonts/KaTeX_Math-Italic.woff2",
 "./assets/katex/fonts/KaTeX_SansSerif-Bold.woff2",
 "./assets/katex/fonts/KaTeX_SansSerif-Italic.woff2",
 "./assets/katex/fonts/KaTeX_SansSerif-Regular.woff2",
 "./assets/katex/fonts/KaTeX_Script-Regular.woff2",
 "./assets/katex/fonts/KaTeX_Size1-Regular.woff2",
 "./assets/katex/fonts/KaTeX_Size2-Regular.woff2",
 "./assets/katex/fonts/KaTeX_Size3-Regular.woff2",
 "./assets/katex/fonts/KaTeX_Size4-Regular.woff2",
 "./assets/katex/fonts/KaTeX_Typewriter-Regular.woff2",
 "./assets/katex/katex.min.css",
 "./assets/style.css",
 "./img/cs/01.png",
 "./img/cs/02.png",
 "./img/cs/03.png",
 "./img/cs/04.png",
 "./img/cs/05.png",
 "./img/cs/06.png",
 "./img/cs/07.png",
 "./img/cs/08.png",
 "./img/cs/09.png",
 "./img/cs/10.png",
 "./img/cs/11.png",
 "./img/cs/12.png",
 "./img/cs/13.png",
 "./img/cs/14.png",
 "./img/cs/15.png",
 "./img/cs/16.png",
 "./img/cs/17.png",
 "./img/cs/18.png",
 "./img/oops/01.png",
 "./img/oops/02.png",
 "./img/oops/03.png",
 "./img/oops/04.png",
 "./img/oops/05.png",
 "./img/oops/06.png",
 "./img/system-design/01.png",
 "./img/system-design/02.png",
 "./img/system-design/03.png",
 "./img/system-design/04.png",
 "./img/system-design/05.png",
 "./img/system-design/06.png",
 "./img/system-design/07.png",
 "./img/system-design/08.png",
 "./img/system-design/09.png",
 "./img/system-design/10.png",
 "./img/system-design/11.png",
 "./img/system-design/12.png",
 "./img/system-design/13.png",
 "./img/system-design/14.png",
 "./img/system-design/15.png",
 "./img/system-design/16.png",
 "./img/system-design/17.png",
 "./img/system-design/18.png",
 "./img/system-design/19.png",
 "./img/system-design/20.png",
 "./img/system-design/21.png",
 "./manifest.webmanifest",
 "./system-design/",
 "./oops/",
 "./os/",
 "./cn/",
 "./dbms/",
 "./sql/"
];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILES)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k.startsWith('sde-prep-') && k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== location.origin) return;
  if (req.mode === 'navigate') {
    e.respondWith(
      fetch(req)
        .then((res) => {
          const copy = res.clone();
          caches.open(CACHE).then((c) => c.put(req, copy));
          return res;
        })
        .catch(() => caches.match(req, { ignoreSearch: true }).then((r) => r || caches.match('./')))
    );
    return;
  }
  e.respondWith(
    caches.match(req, { ignoreSearch: true }).then((hit) =>
      hit || fetch(req).then((res) => {
        if (res.ok) { const copy = res.clone(); caches.open(CACHE).then((c) => c.put(req, copy)); }
        return res;
      })
    )
  );
});
