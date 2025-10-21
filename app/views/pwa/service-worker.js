// Service worker for processing Web Push notifications

self.addEventListener("push", async (event) => {
  const data = event.data ? event.data.json() : {}
  const title = data.title || "Notification"
  const options = {
    body: data.body || "",
    icon: data.icon || "/icon.png",
    badge: data.badge || "/icon.png",
    data: data.data || {}
  }

  event.waitUntil(self.registration.showNotification(title, options))
})

self.addEventListener("notificationclick", function(event) {
  event.notification.close()
  event.waitUntil(
    clients.matchAll({ type: "window" }).then((clientList) => {
      // If there's already a window open, focus it
      for (let i = 0; i < clientList.length; i++) {
        let client = clientList[i]
        if ("focus" in client) {
          return client.focus()
        }
      }

      // Otherwise, open a new window
      if (clients.openWindow) {
        return clients.openWindow("/")
      }
    })
  )
})
