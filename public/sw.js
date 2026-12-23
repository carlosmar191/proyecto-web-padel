// Service worker de Club Pádel La Roda.
// - Guarda los archivos estáticos de la web (estilos, código, fuentes, iconos) para abrir la app al instante.
// - Si no hay conexión, muestra una página propia en lugar del error del navegador.
// - Nunca guarda datos de reservas ni páginas con datos personales: siempre se piden al servidor.
const VERSION = "v2";
const ESTATICOS = `estaticos-${VERSION}`;
const BASE = `base-${VERSION}`;
const PRECARGA = ["/offline.html", "/iconos/icono-192.png", "/iconos/apple-touch-icon.png"];

self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(BASE).then((c) => c.addAll(PRECARGA)).then(() => self.skipWaiting()));
});

self.addEventListener("activate", (e) => {
  e.waitUntil(
    caches.keys()
      .then((claves) => Promise.all(claves.filter((k) => ![ESTATICOS, BASE].includes(k)).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  );
});

self.addEventListener("fetch", (e) => {
  const req = e.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;

  // Archivos con nombre único por versión: primero la copia guardada.
  if (url.pathname.startsWith("/_next/static/") || url.pathname.startsWith("/iconos/")) {
    e.respondWith(
      caches.open(ESTATICOS).then(async (c) => {
        const guardada = await c.match(req);
        if (guardada) return guardada;
        const r = await fetch(req);
        if (r.ok) c.put(req, r.clone());
        return r;
      }),
    );
    return;
  }

  // Páginas: siempre de la red (datos al día); sin conexión, página de aviso.
  if (req.mode === "navigate") {
    e.respondWith(fetch(req).catch(() => caches.match("/offline.html")));
  }
});
