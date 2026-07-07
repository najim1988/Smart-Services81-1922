/* v64 - Basra 1922 Web Push Service Worker
   يعمل بدون تحميل Firebase SDK داخل Service Worker لتجنب خطأ script evaluation failed.
   يستقبل Web Push/FCM payload ويعرض الإشعار مباشرة.
*/
self.addEventListener('install', function(event) {
  self.skipWaiting();
});

self.addEventListener('activate', function(event) {
  event.waitUntil(self.clients.claim());
});

function pick(obj, path, fallback) {
  try {
    return path.split('.').reduce(function(o, k) { return o && o[k]; }, obj) || fallback;
  } catch (_) { return fallback; }
}

self.addEventListener('push', function(event) {
  var payload = {};
  try {
    payload = event.data ? event.data.json() : {};
  } catch (e) {
    try { payload = { notification: { body: event.data ? event.data.text() : '' } }; } catch (_) { payload = {}; }
  }

  var title = pick(payload, 'notification.title', null) || pick(payload, 'data.title', null) || 'الخدمات الذكية 1922';
  var body = pick(payload, 'notification.body', null) || pick(payload, 'data.body', null) || pick(payload, 'data.message', null) || 'لديك إشعار جديد';
  var url = pick(payload, 'data.url', './') || './';
  var notificationId = pick(payload, 'data.notification_id', '') || '';

  var options = {
    body: body,
    dir: 'rtl',
    lang: 'ar',
    icon: './assets/app_icon.png',
    badge: './assets/app_icon.png',
    tag: notificationId || ('basra-1922-' + Date.now()),
    renotify: true,
    data: { url: url, notificationId: notificationId, payload: payload }
  };

  event.waitUntil(self.registration.showNotification(title, options));
});

self.addEventListener('notificationclick', function(event) {
  event.notification.close();
  var targetUrl = (event.notification && event.notification.data && event.notification.data.url) || './';
  event.waitUntil(clients.matchAll({ type: 'window', includeUncontrolled: true }).then(function(clientList) {
    for (var i = 0; i < clientList.length; i++) {
      var client = clientList[i];
      if ('focus' in client) return client.focus();
    }
    if (clients.openWindow) return clients.openWindow(targetUrl);
  }));
});
