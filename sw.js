// Service worker بسيط: يحفظ ملفات الواجهة لفتح أسرع. طلبات الخادم (الفحص والسجل) لا تُحفظ أبداً.
const C='vin-app-test-v1';
const SHELL=['./','index.html','manifest.json','icon-192.png','icon-512.png'];
self.addEventListener('install',e=>{ e.waitUntil(caches.open(C).then(c=>c.addAll(SHELL)).then(()=>self.skipWaiting())); });
self.addEventListener('activate',e=>{ e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==C).map(k=>caches.delete(k)))).then(()=>self.clients.claim())); });
self.addEventListener('fetch',e=>{
  const u=new URL(e.request.url);
  if(e.request.method!=='GET'||u.origin!==location.origin) return;   // الخادم والخطوط: من الشبكة مباشرة
  // الشبكة أولاً (حتى تظهر التحديثات فوراً)، والنسخة المحفوظة عند انقطاع الإنترنت
  e.respondWith(fetch(e.request).then(r=>{ const cp=r.clone(); caches.open(C).then(c=>c.put(e.request,cp)); return r; }).catch(()=>caches.match(e.request)));
});
