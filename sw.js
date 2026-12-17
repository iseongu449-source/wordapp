// 오프라인 캐시: 파일을 고치면 v 숫자를 올려야 폰에 반영됨
const C = 'wm-v4', F = ['./', 'index.html', 'words.js', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png'];
self.addEventListener('install', e => e.waitUntil(caches.open(C).then(c => c.addAll(F)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(
  caches.keys().then(k => Promise.all(k.filter(x => x !== C).map(x => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => e.respondWith(caches.match(e.request).then(r => r || fetch(e.request))));

// 푸시 알림: 누르면 앱이 열리고 '오늘의 마무리' 복습이 시작됨
self.addEventListener('push', e => e.waitUntil(self.registration.showNotification('📘 오늘의 마무리 복습', {
  body: '오늘 틀린 단어를 복습할 시간이에요!', icon: 'icon-192.png', badge: 'icon-192.png', tag: 'daily'
})));
self.addEventListener('notificationclick', e => {
  e.notification.close();
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(cs => {
    if (cs.length) { cs[0].focus(); return cs[0].postMessage('review'); }
    return self.clients.openWindow('./index.html?review=1');
  }));
});
