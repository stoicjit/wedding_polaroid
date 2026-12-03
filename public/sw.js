const PHOTO_CACHE = "wedding-photo-cache-v1";
const MAX_CACHED_PHOTOS = 64;
const MAX_CACHED_PHOTO_BYTES = 1024 * 1024;

self.addEventListener("install", () => {
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(self.clients.claim());
});

self.addEventListener("fetch", (event) => {
  if (event.request.method !== "GET") {
    return;
  }

  const requestUrl = new URL(event.request.url);
  const isNextOptimizedPhoto =
    requestUrl.origin === self.location.origin &&
    requestUrl.pathname === "/_next/image";
  const isFirebasePhoto =
    event.request.destination === "image" &&
    (requestUrl.hostname === "firebasestorage.googleapis.com" ||
      requestUrl.hostname === "storage.googleapis.com");

  if (
    event.request.destination === "image" &&
    (isNextOptimizedPhoto || isFirebasePhoto)
  ) {
    let cacheWrite = Promise.resolve();
    const responsePromise = (async () => {
      const cache = await caches.open(PHOTO_CACHE);
      const cachedResponse = await cache.match(event.request);
      if (cachedResponse) {
        return cachedResponse;
      }

      const response = await fetch(event.request);
      const contentLength = Number(response.headers.get("content-length"));
      const contentType = response.headers.get("content-type") || "";

      if (
        response.ok &&
        contentType.startsWith("image/") &&
        contentLength > 0 &&
        contentLength <= MAX_CACHED_PHOTO_BYTES
      ) {
        cacheWrite = cache
          .put(event.request, response.clone())
          .then(async () => {
            const requests = await cache.keys();
            await Promise.all(
              requests
                .slice(0, Math.max(0, requests.length - MAX_CACHED_PHOTOS))
                .map((request) => cache.delete(request)),
            );
          })
          .catch(() => {
            // Caching must never prevent a successfully fetched photo from showing.
          });
      }

      return response;
    })();

    event.respondWith(responsePromise);
    event.waitUntil(responsePromise.then(() => cacheWrite, () => undefined));
    return;
  }

  event.respondWith(fetch(event.request));
});
