// Script minimal pour rendre l'app installable. Il ne met rien en cache :
// toutes les requêtes passent directement par le réseau.
self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", e => e.waitUntil(self.clients.claim()));
self.addEventListener("fetch", e => {
  // Seules les pages de l'app passent ici ; Supabase n'est pas touché.
  if(e.request.method !== "GET" || new URL(e.request.url).origin !== self.location.origin) return;
  e.respondWith(fetch(e.request));
});
