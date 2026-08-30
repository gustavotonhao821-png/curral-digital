// Curral Digital — service worker
// Guarda o "esqueleto" do app (HTML + JS) no aparelho, pra ele abrir mesmo sem sinal.
// As chamadas de /api/* NUNCA passam por aqui — sempre vão direto pra rede,
// e o próprio app (App.jsx) decide o que fazer se elas falharem (fila offline).

const CACHE_NAME = "curral-digital-shell-v1";
const SHELL_FILES = ["/", "/index.html", "/app.js", "https://cdn.tailwindcss.com"];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(SHELL_FILES)).then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (event) => {
  const url = new URL(event.request.url);

  // Nunca cachear chamadas de API — precisam sempre ir pra rede de verdade.
  if (url.pathname.startsWith("/api/")) return;

  if (event.request.method !== "GET") return;

  event.respondWith(
    caches.match(event.request).then((cached) => {
      const network = fetch(event.request)
        .then((res) => {
          if (res.ok) {
            const copy = res.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(event.request, copy));
          }
          return res;
        })
        .catch(() => cached);
      return cached || network;
    })
  );
});
