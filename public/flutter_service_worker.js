// The site used to be a Flutter app. This removes the offline worker that old
// Flutter builds registered, so returning visitors are not stuck on cached files.
const CACHES = ['flutter-app-manifest', 'flutter-temp-cache', 'flutter-app-cache'];
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (event) => {
  event.waitUntil(
    Promise.all(CACHES.map((name) => caches.delete(name))).then(() => self.registration.unregister()),
  );
});
