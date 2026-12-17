const scope = new URL(self.registration.scope);
const cachePrefix = 'moneytech-pwa:' + scope.pathname + ':';
const cacheName = cachePrefix + '9292d905be18942c0b49';
const appUrl = new URL('index.html', scope).href;
const entryPaths = ['', 'index.html', 'studio.html'].map(path => new URL(path, scope).pathname);

async function navigate(request) {
  try {
    const response = await fetch(request, {cache:'no-cache'});
    if (response.ok || response.status < 500) return response;
  } catch { /* The installed app can use its offline shell. */ }
  const cache=await caches.open(cacheName);
  return await cache.match(appUrl) || Response.error();
}

self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const cache = await caches.open(cacheName);
    const page = await fetch(appUrl, {cache:'reload', redirect:'error'});
    if (!page.ok || !page.headers.get('content-type')?.includes('text/html') ||
      !(await page.clone().text()).includes('id="project-data"')) throw Error('App shell unavailable');
    await cache.put(appUrl, page);
    await cache.addAll(['manifest.webmanifest','pwa-192.png','pwa-512.png'].map(path => new URL(path, scope).href));
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const names = await caches.keys();
    await Promise.all(names.filter(name => name.startsWith(cachePrefix) && name !== cacheName).map(name => caches.delete(name)));
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', event => {
  const request = event.request;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  if (url.origin !== scope.origin) return;
  if (request.mode === 'navigate' && entryPaths.includes(url.pathname)) {
    event.respondWith(navigate(request));
  } else if (['manifest.webmanifest','pwa-192.png','pwa-512.png'].some(path => url.href === new URL(path, scope).href)) {
    event.respondWith(caches.open(cacheName).then(cache => cache.match(request)).then(asset => asset || fetch(request)));
  }
});
