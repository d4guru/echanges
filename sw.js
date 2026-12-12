// Script d'arrière-plan : rend l'app installable et affiche les notifications.
// Il ne met rien en cache : toutes les requêtes passent directement par le réseau.
self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", e => e.waitUntil(self.clients.claim()));
self.addEventListener("fetch", e => {
  // Seules les pages de l'app passent ici ; Supabase n'est pas touché.
  if(e.request.method !== "GET" || new URL(e.request.url).origin !== self.location.origin) return;
  e.respondWith(fetch(e.request));
});

// Notification reçue
self.addEventListener("push", e => {
  let d = {};
  try{ d = e.data ? e.data.json() : {}; }catch(_){ d = { body: e.data && e.data.text() }; }
  e.waitUntil(self.registration.showNotification(d.title || "Échanges", {
    body: d.body || "",
    icon: "icon-192.png",
    badge: "icon-192.png",
    data: { url: d.url || self.registration.scope },
    tag: "echanges-" + Date.now()
  }));
});

// Toucher la notification : ouvre l'app (ou la remet au premier plan)
self.addEventListener("notificationclick", e => {
  e.notification.close();
  const url = (e.notification.data && e.notification.data.url) || self.registration.scope;
  e.waitUntil((async () => {
    const all = await self.clients.matchAll({ type: "window", includeUncontrolled: true });
    for(const c of all){ if(c.url.startsWith(self.registration.scope)){ await c.focus(); return; } }
    await self.clients.openWindow(url);
  })());
});
