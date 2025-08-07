const CACHE_NAME = 'alabanzas-cache-v1';

const urlsToCache = [
  '/', '/index.html', '/Canciones.html', '/Cantos.html', '/Mdm.html', '/Guitarra.html',
  '/actuaenmi.png', '/adanzar.png', '/adanzarpiano.png', '/alfarero.png', '/caminarcontigomaria.png',
  '/conpoder.png', '/cristoreina.png', '/espírituvenven.png', '/jesuseucaristiaguitarra.png',
  '/milagroso.png', '/mipadremeama.png', '/nohaylugar+altopiano.png', '/obraenmi.png',
  '/paraqueentreelrey.png', '/traeelcieloaqui.png', '/tuelunicorey.pmg.png',
  '/tuyoeselreinopiano.png', '/tuyoeselreinoguitarra.png', '/venahoraguitarra.png',
  '/venahorapiano.png', '/yahveh.png', '/yeshua.png', '/Piano.html', '/Fechas.html',
  '/Contacto.html', '/manifest.json', '/logo-parroquia.png', '/parroquia.png',
  '/Fonde-de-pantalla-ppal.png'
];

// Instalación: guardar en caché y saltar waiting para activar inmediatamente
self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(cache => cache.addAll(urlsToCache))
      .then(() => self.skipWaiting())  // <- Aquí
  );
});

// Activación: eliminar cachés antiguas y tomar control inmediato
self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys()
      .then(cacheNames =>
        Promise.all(
          cacheNames.filter(name => name !== CACHE_NAME)
            .map(name => caches.delete(name))
        )
      )
      .then(() => self.clients.claim())  // <- Aquí
  );
});

// Fetch: responder con caché o con red y actualizar cache
self.addEventListener('fetch', event => {
  event.respondWith(
    caches.match(event.request)
      .then(cachedResponse => {
        if (cachedResponse) {
          // Actualizamos el cache en segundo plano sin bloquear la respuesta
          fetch(event.request).then(networkResponse => {
            if(networkResponse && networkResponse.status === 200) {
              caches.open(CACHE_NAME).then(cache => {
                cache.put(event.request, networkResponse.clone());
              });
            }
          });
          return cachedResponse;
        }
        // Si no está en cache, lo pedimos a la red y cacheamos si OK
        return fetch(event.request).then(networkResponse => {
          if(networkResponse && networkResponse.status === 200) {
            caches.open(CACHE_NAME).then(cache => {
              cache.put(event.request, networkResponse.clone());
            });
          }
          return networkResponse;
        });
      })
  );
});
