// Offline support: pages are network-first (so updates show up), everything else cache-first.
const CACHE = 'sde-prep-686e2085';
const FILES = [
 "./",
 "./README.md",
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
 "./img/os-cn-dbms-sql/01.png",
 "./img/os-cn-dbms-sql/02.png",
 "./img/os-cn-dbms-sql/03.png",
 "./img/os-cn-dbms-sql/04.png",
 "./img/os-cn-dbms-sql/05.png",
 "./img/os-cn-dbms-sql/06.png",
 "./img/os-cn-dbms-sql/07.png",
 "./img/os-cn-dbms-sql/08.png",
 "./img/os-cn-dbms-sql/09.png",
 "./img/os-cn-dbms-sql/10.png",
 "./img/os-cn-dbms-sql/11.png",
 "./img/os-cn-dbms-sql/12.png",
 "./img/os-cn-dbms-sql/13.png",
 "./img/os-cn-dbms-sql/14.png",
 "./img/os-cn-dbms-sql/15.png",
 "./img/os-cn-dbms-sql/16.png",
 "./img/os-cn-dbms-sql/17.png",
 "./img/os-cn-dbms-sql/18.png",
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
 "./os-cn-dbms-sql/"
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
