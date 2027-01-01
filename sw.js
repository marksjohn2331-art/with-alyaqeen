// Keeps the page working offline. Bump VERSION whenever a file changes.
const VERSION = 'v67';
const KEEP = 'tafsir-1'; // tafsir surahs already opened stay readable offline, across versions
const FILES = [
  './', 'index.html', 'manifest.webmanifest', 'quran-hafs.json', 'lines-hafs.json', 'fonts/UthmanicHafs1Ver18.ttf',
  'fonts/Lateef-SemiBold.woff2', 'fonts/Lateef-SemiBold-latin.woff2', 'icons/star-180.png', 'icons/star-192.png', 'icons/star-512.png', 'icons/star-32.png',
  'fonts/Amiri-Regular.woff2', 'fonts/Amiri-Bold.woff2', 'fonts/AmiriQuran-Regular.woff2',
  'fonts/IBMPlexSansArabic-Regular.woff2', 'fonts/IBMPlexSansArabic-Medium.woff2', 'fonts/IBMPlexSansArabic-SemiBold.woff2',
  'patterns/botanical-c-bl.svg', 'patterns/botanical-c-br.svg', 'patterns/botanical-c-tl.svg', 'patterns/botanical-c-tr.svg', 'patterns/botanical-h-tl.svg', 'patterns/botanical-h-tr.svg', 'patterns/botanical-s-bl.svg', 'patterns/botanical-s-br.svg', 'patterns/botanical-s-tl.svg', 'patterns/botanical-s-tr.svg', 'patterns/botanical.svg', 'patterns/fatimid-c-bl.svg', 'patterns/fatimid-c-br.svg', 'patterns/fatimid-c-tl.svg', 'patterns/fatimid-c-tr.svg', 'patterns/fatimid-h-tl.svg', 'patterns/fatimid-h-tr.svg', 'patterns/fatimid-s-bl.svg', 'patterns/fatimid-s-br.svg', 'patterns/fatimid-s-tl.svg', 'patterns/fatimid-s-tr.svg', 'patterns/fatimid-star.svg', 'patterns/fatimid.svg', 'patterns/ottoman-c-bl.svg', 'patterns/ottoman-c-br.svg', 'patterns/ottoman-c-tl.svg', 'patterns/ottoman-c-tr.svg', 'patterns/ottoman-h-tl.svg', 'patterns/ottoman-h-tr.svg', 'patterns/ottoman-s-bl.svg', 'patterns/ottoman-s-br.svg', 'patterns/ottoman-s-tl.svg', 'patterns/ottoman-s-tr.svg', 'patterns/ottoman.svg', 'patterns/zellij-c-bl.svg', 'patterns/zellij-c-br.svg', 'patterns/zellij-c-tl.svg', 'patterns/zellij-c-tr.svg', 'patterns/zellij-h-tl.svg', 'patterns/zellij-h-tr.svg', 'patterns/zellij-s-bl.svg', 'patterns/zellij-s-br.svg', 'patterns/zellij-s-tl.svg', 'patterns/zellij-s-tr.svg', 'patterns/zellij-title.svg', 'patterns/zellij.svg',
  'patterns/royal-mosque.svg', 'patterns/royal-star.svg', 'patterns/royal-night.svg',
  'patterns/mihrab-cell-on.svg', 'patterns/mihrab-cell.svg', 'patterns/mihrab-plaque.svg', 'patterns/sc-arch-c.svg', 'patterns/sc-arch-g.svg', 'patterns/sc-blossom.svg', 'patterns/sc-hills-dawn.svg', 'patterns/sc-hills-dusk.svg', 'patterns/sc-lantern-c1.svg', 'patterns/sc-lantern-c2.svg', 'patterns/sc-lantern-g1.svg', 'patterns/sc-lantern-g2.svg', 'patterns/sc-moon.svg', 'patterns/sc-mosque-dawn.svg', 'patterns/sc-mosque-dusk.svg', 'patterns/sc-mosque-night.svg', 'patterns/sc-sprig-c.svg', 'patterns/sc-sprig.svg', 'patterns/sc-stars.svg', 'patterns/pano-fajr.svg', 'patterns/pano-duha.svg', 'patterns/pano-nahar.svg', 'patterns/pano-asil.svg', 'patterns/pano-shafaq.svg', 'patterns/pano-layl.svg', 'patterns/pano-yashm.svg', 'patterns/sc-hills-layl.svg', 'patterns/sc-hills-yashm.svg', 'patterns/sc-stars-open.svg', 'patterns/sc-mosque-duha.svg', 'patterns/sc-mosque-nahar.svg', 'patterns/sc-mosque-asil.svg', 'patterns/sc-hills-duha.svg', 'patterns/sc-hills-nahar.svg', 'patterns/sc-hills-asil.svg', 'patterns/sc-sun-duha.svg', 'patterns/sc-sun-nahar.svg', 'patterns/sc-sun-asil.svg', 'patterns/sky-clouds.svg', 'patterns/sky-streaks.svg', 'patterns/sky-hills.svg', 'patterns/mihrab-mask.svg', 'patterns/px-geo.svg', 'patterns/px-lattice.svg', 'patterns/px-grain.svg', 'patterns/px-sprig.svg', 'patterns/px-rosette.svg',
];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSION).then(c => c.addAll(FILES)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== VERSION && k !== KEEP).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
// Network first for the page (so updates show), cache first for everything else.
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  if (new URL(e.request.url).origin !== location.origin) return; // recitation audio and other sites: straight to the network
  if (e.request.url.includes('/tafsir/')) {
    e.respondWith(caches.open(KEEP).then(c => c.match(e.request).then(hit => hit || fetch(e.request).then(r => { if (r.ok) c.put(e.request, r.clone()); return r; }))));
    return;
  }
  const isPage = e.request.mode === 'navigate';
  e.respondWith(isPage
    ? fetch(e.request).then(r => { const copy = r.clone(); caches.open(VERSION).then(c => c.put('index.html', copy)); return r; })
        .catch(() => caches.match('index.html'))
    : caches.match(e.request, {ignoreSearch: true}).then(hit => hit || fetch(e.request)));
});
