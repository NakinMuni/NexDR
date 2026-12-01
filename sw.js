// NexDR service worker V9.0
// กลยุทธ์: "ดึงของใหม่ก่อนเสมอ ถ้าเน็ตหลุดค่อยใช้ของที่เก็บไว้" เพื่อไม่ให้ผู้ใช้ติดเวอร์ชันเก่า
// ไม่แตะคำขอไปยัง Apps Script (ราคา ข่าว ดัชนี) เด็ดขาด ข้อมูลเหล่านั้นต้องสดเสมอ
const CACHE = 'nexdr-v9-0';
const CORE = ['./', 'index.html', 'manifest.json', 'icons/icon-192.png'];
const CDN_OK = ['cdn.tailwindcss.com', 'fonts.googleapis.com', 'fonts.gstatic.com']; // ให้หน้าเว็บมีสไตล์แม้ออฟไลน์

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => Promise.all(CORE.map(u => c.add(u).catch(() => {})))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const r = e.request, u = new URL(r.url);
  if (r.method !== 'GET') return;
  const same = u.origin === location.origin;
  if (!same && CDN_OK.indexOf(u.hostname) < 0) return; // รวมถึง script.google.com
  e.respondWith(
    fetch(r, same ? { cache: 'no-cache' } : undefined).then(res => {
      if (res && (res.ok || res.type === 'opaque')) { const cp = res.clone(); caches.open(CACHE).then(c => c.put(r, cp)); }
      return res;
    }).catch(() => caches.match(r).then(m => m || (r.mode === 'navigate' ? caches.match('index.html') : Response.error())))
  );
});
