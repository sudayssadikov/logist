/**
 * LogiFlow Enterprise Progressive Web App Service Worker
 * Caches static assets, provides network-first offline strategy and offline fallback.
 */

const CACHE_NAME = "logiflow-v1.0.5";
const STATIC_ASSETS = [
  "./",
  "./index.html",
  "./html/login.html",
  "./html/register.html",
  "./html/factory.html",
  "./html/carrier.html",
  "./html/admin.html",
  "./html/freight-details.html",
  "./html/company-profile.html",
  "./html/driver-profile.html",
  "./html/settings.html",
  "./html/help.html",
  "./html/disputes.html",
  "./html/file-manager.html",
  "./html/status.html",
  "./html/offline.html",
  "./manifest.json",
  "./assets/css/main.css",
  "./assets/js/translations.js",
  "./assets/js/theme.js",
  "./assets/js/shortcuts.js",
  "./assets/js/auth.js",
  "./assets/js/map.js",
  "./assets/js/freight.js",
  "./assets/js/dashboard.js",
  "./assets/js/components.js",
  "./assets/js/widgets.js"
];

// Install Event
self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      console.log("[Service Worker] Pre-caching static assets");
      return cache.addAll(STATIC_ASSETS).catch((err) => {
        console.warn("[Service Worker] Cache addAll warning:", err);
      });
    })
  );
  self.skipWaiting();
});

// Activate Event
self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((cacheNames) => {
      return Promise.all(
        cacheNames.map((cache) => {
          if (cache !== CACHE_NAME) {
            console.log("[Service Worker] Clearing old cache:", cache);
            return caches.delete(cache);
          }
        })
      );
    })
  );
  self.clients.claim();
});

// Fetch Event (Network First, falling back to cache and offline page)
self.addEventListener("fetch", (event) => {
  if (event.request.method !== "GET") return;

  event.respondWith(
    fetch(event.request)
      .then((networkResponse) => {
        if (networkResponse && networkResponse.status === 200 && event.request.url.startsWith(self.location.origin)) {
          const responseToCache = networkResponse.clone();
          caches.open(CACHE_NAME).then((cache) => {
            cache.put(event.request, responseToCache);
          });
        }
        return networkResponse;
      })
      .catch(() => {
        return caches.match(event.request).then((cachedResponse) => {
          if (cachedResponse) return cachedResponse;
          if (event.request.headers.get("accept")?.includes("text/html")) {
            return caches.match("./offline.html");
          }
        });
      })
  );
});
