// Keeps the page working offline. Bump VERSION whenever a file changes.
const VERSION = 'v35';
const FILES = [
  './', 'index.html', 'manifest.webmanifest', 'quran-hafs.json', 'lines-hafs.json', 'fonts/UthmanicHafs1Ver18.ttf',
  'icons/icon-180.png', 'icons/icon-192.png', 'icons/icon-512.png', 'icons/favicon-32.png',
  'fonts/Amiri-Regular.woff2', 'fonts/Amiri-Bold.woff2', 'fonts/AmiriQuran-Regular.woff2',
  'fonts/IBMPlexSansArabic-Regular.woff2', 'fonts/IBMPlexSansArabic-Medium.woff2', 'fonts/IBMPlexSansArabic-SemiBold.woff2',
];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSION).then(c => c.addAll(FILES)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== VERSION).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
// Network first for the page (so updates show), cache first for everything else.
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  if (new URL(e.request.url).origin !== location.origin) return; // recitation audio and other sites: straight to the network
  const isPage = e.request.mode === 'navigate';
  e.respondWith(isPage
    ? fetch(e.request).then(r => { const copy = r.clone(); caches.open(VERSION).then(c => c.put('index.html', copy)); return r; })
        .catch(() => caches.match('index.html'))
    : caches.match(e.request, {ignoreSearch: true}).then(hit => hit || fetch(e.request)));
});
