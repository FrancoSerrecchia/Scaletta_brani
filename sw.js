const CACHE_NAME = 'gobbo-palco-v1';

// File fondamentali da salvare subito per l'avvio offline
const CORE_ASSETS = [
  './',
  './index.html'
];

// 1. Installazione: salva i file di base
self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      return cache.addAll(CORE_ASSETS);
    })
  );
  self.skipWaiting();
});

// 2. Attivazione: elimina eventuali vecchie cache se aggiorni la versione
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) => {
      return Promise.all(
        keys.filter((key) => key !== CACHE_NAME).map((key) => caches.delete(key))
      );
    })
  );
  self.clients.claim();
});

// 3. Intercetta le richieste: prima prova la rete (e aggiorna la cache), se sei offline usa la cache
self.addEventListener('fetch', (event) => {
  // Ignora le chiamate all'API di GitHub per la lista dei file
  if (event.request.url.includes('api.github.com')) return;

  event.respondWith(
    fetch(event.request)
      .then((response) => {
        // Se la risposta è valida (anche Tailwind/Font da altri domini), salvala in cache
        if (response && (response.status === 200 || response.type === 'opaque')) {
          const clone = response.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(event.request, clone));
        }
        return response;
      })
      .catch(() => {
        // Se non c'è internet, restituisci la copia salvata nella cache del telefono
        return caches.match(event.request);
      })
  );
});
