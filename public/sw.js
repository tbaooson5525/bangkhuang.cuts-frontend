self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", (e) => e.waitUntil(self.clients.claim()));

const windows = () => self.clients.matchAll({ type: "window", includeUncontrolled: true });

self.addEventListener("push", (event) => {
  const data = event.data.json();
  event.waitUntil(
    Promise.all([
      self.registration.showNotification(data.title, {
        body: data.body,
        icon: "/pwa-icon",
        tag: `booking-${data.id}`,
        requireInteraction: true,
      }),
      windows().then((list) => list.forEach((c) => c.postMessage({ type: "new-booking", ...data }))),
    ]),
  );
});

self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  event.waitUntil(
    windows().then(async (list) => {
      const tab = list.find((c) => new URL(c.url).pathname.startsWith("/admin"));
      if (!tab) return self.clients.openWindow("/admin/schedule");
      await tab.focus();
      return tab.navigate("/admin/schedule").catch(() => {});
    }),
  );
});