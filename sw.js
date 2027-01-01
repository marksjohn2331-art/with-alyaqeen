// Keeps the page working offline. Bump VERSION whenever a file changes.
const VERSION = 'v75';
const KEEP = 'tafsir-1'; // tafsir surahs already opened stay readable offline, across versions
const FILES = [
  './', 'index.html', 'manifest.webmanifest', 'quran-hafs.json', 'lines-hafs.json', 'fonts/UthmanicHafs1Ver18.ttf',
  'fonts/Lateef-SemiBold.woff2', 'fonts/Lateef-SemiBold-latin.woff2', 'icons/star-180.png', 'icons/star-192.png', 'icons/star-512.png', 'icons/star-32.png',
  'fonts/Amiri-Regular.woff2', 'fonts/Amiri-Bold.woff2', 'fonts/AmiriQuran-Regular.woff2',
  'fonts/IBMPlexSansArabic-Regular.woff2', 'fonts/IBMPlexSansArabic-Medium.woff2', 'fonts/IBMPlexSansArabic-SemiBold.woff2',
  'patterns/royal-mosque.svg', 'patterns/royal-star.svg', 'patterns/royal-night.svg', 'patterns/glass-mosque.svg', 'patterns/arch-girih.svg', 'patterns/arch-rose.svg', 'patterns/sky-cloud.svg', 'patterns/noir-mosque.svg', 'patterns/solar-day.svg', 'patterns/solar-night.svg', 'patterns/solar-quran.svg', 'patterns/solar-medal.svg', 'patterns/olive-night.svg', 'patterns/olive-day.svg', 'patterns/olive-card-night.svg', 'patterns/olive-card-day.svg', 'patterns/olive-leaf.svg', 'patterns/olive-quran.svg', 'patterns/olive-medal.svg', 'patterns/olive-corner.svg', 'patterns/noir-corner.svg', 'patterns/noir-lantern.svg', 'fonts/ElMessiri-SemiBold.woff2', 'fonts/Tajawal-Medium.woff2', 'fonts/ReemKufi-SemiBold.woff2', 'fonts/Alexandria-SemiBold.woff2',
];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSION).then(c => c.addAll(FILES)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== VERSION && k !== KEEP).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
// The page: a good answer replaces the kept copy; an error page never does. On a weak connection the kept copy opens after 4 seconds.
function page(e){
  const kept = () => caches.match('index.html');
  let stored;
  const net = fetch(e.request).then(r => {
    if (!r.ok) return kept().then(k => k || r);
    if (!r.redirected && (r.headers.get('content-type') || '').includes('text/html')) { const copy = r.clone(); stored = caches.open(VERSION).then(c => c.put('index.html', copy)); }
    return r;
  });
  e.waitUntil(net.then(() => stored).catch(() => {}));
  const slow = new Promise(ok => setTimeout(() => kept().then(k => k && ok(k)), 4000));
  return Promise.race([net.catch(() => kept()), slow]).then(r => r || Response.error());
}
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
    ? page(e)
    : caches.match(e.request, {ignoreSearch: true}).then(hit => hit || fetch(e.request)));
});
