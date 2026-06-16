// Service worker for web push notifications (v2)

self.addEventListener("install", (event) => {
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(self.clients.claim());
});

self.addEventListener("push", (event) => {
  let data = {};
  try {
    data = event.data ? event.data.json() : {};
  } catch (e) {
    data = { title: "Rappel", body: event.data ? event.data.text() : "" };
  }
  const title = data.title || "Rappel";
  const options = {
    body: data.body || "",
    icon: "/icon.svg",
    badge: "/icon.svg",
    tag: data.tag || "rappel",
    data: { url: data.url || "/", notifId: data.notifId || null },
    requireInteraction: false,
  };
  // Toujours afficher quelque chose, même si l'affichage avec icône échoue.
  event.waitUntil(
    self.registration
      .showNotification(title, options)
      .catch(() => self.registration.showNotification(title, { body: options.body, tag: options.tag })),
  );
});

self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  const url = (event.notification.data && event.notification.data.url) || "/";
  const notifId = event.notification.data && event.notification.data.notifId;

  event.waitUntil(
    (async () => {
      // Track the click
      if (notifId) {
        try {
          await fetch("/api/push-clicked", {
            method: "POST",
            headers: { "content-type": "application/json" },
            body: JSON.stringify({ notifId }),
            keepalive: true,
          });
        } catch (e) {
          // ignore
        }
      }
      // Focus existing tab or open new
      const allClients = await self.clients.matchAll({ type: "window", includeUncontrolled: true });
      for (const client of allClients) {
        if (client.url.includes(url) && "focus" in client) {
          return client.focus();
        }
      }
      if (self.clients.openWindow) {
        return self.clients.openWindow(url);
      }
    })(),
  );
});
