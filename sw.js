// เก็บหน้าแอปไว้ในเครื่อง ให้เปิดได้เร็วและเปิดได้แม้สัญญาณไม่ดี (ข้อมูลยังต้องใช้อินเทอร์เน็ต)
const CACHE = 'wastebank-v3';
const FILES = ['./', 'index.html', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png', 'icon-maskable-512.png', 'apple-touch-icon.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return; // คำขอข้อมูลไป Google ไม่ผ่านแคช
  if (e.request.mode === 'navigate') {
    // หน้าแอป: ลองโหลดของใหม่ก่อน ถ้าไม่มีเน็ตค่อยใช้ของที่เก็บไว้
    e.respondWith(fetch(e.request).then(r => { const c = r.clone(); caches.open(CACHE).then(x => x.put('index.html', c)); return r; })
      .catch(() => caches.match('index.html')));
    return;
  }
  e.respondWith(caches.match(e.request).then(r => r || fetch(e.request)));
});
