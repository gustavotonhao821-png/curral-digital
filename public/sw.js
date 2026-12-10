// Curral Digital — service worker
// Guarda o "esqueleto" do app (HTML + JS) no aparelho, pra ele abrir mesmo sem sinal.
// Com internet, sempre busca a versão mais nova primeiro; sem internet, usa a cópia guardada.
// Login e dados (Firebase) NUNCA passam por aqui — o próprio Firebase cuida do modo offline.

const CACHE_NAME = "curral-digital-shell-v6";
const SHELL_FILES = ["/", "/index.html", "/app.js"];
// Visual (Tailwind) e fontes vêm de fora: guardamos também, pra o app abrir formatado sem sinal.
const EXTERNOS = ["https://cdn.tailwindcss.com"];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches
      .open(CACHE_NAME)
      .then((cache) =>
        Promise.all([
          cache.addAll(SHELL_FILES.map((u) => new Request(u, { cache: "reload" }))),
          ...EXTERNOS.map((u) =>
            fetch(new Request(u, { mode: "no-cors" }))
              .then((res) => cache.put(u, res))
              .catch(() => {})
          ),
        ])
      )
      .then(() => self.skipWaiting())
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
  const req = event.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  const sameOrigin = url.origin === self.location.origin;
  const externoOk = ["cdn.tailwindcss.com", "fonts.googleapis.com", "fonts.gstatic.com"].includes(url.hostname);
  if (!sameOrigin && !externoOk) return;
  if (sameOrigin && url.pathname.startsWith("/__/")) return;

  // Rede primeiro (versão nova), cópia guardada se estiver sem sinal.
  event.respondWith(
    // (páginas: busca pela URL — o navegador não deixa reaproveitar a requisição de navegação com opções)
    fetch(req.mode === "navigate" ? new Request(req.url, { cache: "no-cache" }) : req, req.mode === "navigate" ? undefined : { cache: "no-cache" })
      .then((res) => {
        // res.type "opaque" = arquivo de outro site (Tailwind/fontes): também guardamos
        if (res.ok || res.type === "opaque") {
          const copy = res.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(req, copy));
        }
        return res;
      })
      .catch(() =>
        caches.match(req).then((c) => c || (req.mode === "navigate" ? caches.match("/index.html") : undefined))
      )
  );
});
