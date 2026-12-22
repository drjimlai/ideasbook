// Ideasbook offline helper: keeps the app itself available without a connection.
// Your ideas are not here; they live in this browser's storage on your phone.
const CACHE = 'ideasbook-v2';
const CORE = ['./', './index.html', './manifest.webmanifest', './icon-192.png', './icon-512.png', './icon-maskable-512.png', './icon-180.png', './icon-64.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(CORE)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const r = e.request; if (r.method !== 'GET') return;
  const u = new URL(r.url), fonts = /(^|\.)fonts\.(googleapis|gstatic)\.com$/.test(u.hostname);
  if (u.origin !== location.origin && !fonts) return;
  if (r.mode === 'navigate') {
    // newest page when online, the cached one when offline
    e.respondWith(fetch(r).then(n => { if (n.ok) { const copy = n.clone(); caches.open(CACHE).then(c => c.put('./index.html', copy)); } return n; })
      .catch(() => caches.match('./index.html').then(m => m || caches.match('./'))));
    return;
  }
  e.respondWith(caches.match(r).then(hit => {
    const net = fetch(r).then(n => { if (n.ok || n.type === 'opaque') { const copy = n.clone(); caches.open(CACHE).then(c => c.put(r, copy)); } return n; }).catch(() => hit);
    return hit || net;
  }));
});
