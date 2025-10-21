import { Controller } from "@hotwired/stimulus"

export default class extends Controller {
  static targets = ["status", "actions", "subscribeBtn", "unsubscribeBtn", "testBtn"]

  connect() {
    this.checkNotificationSupport()
  }

  async checkNotificationSupport() {
    const statusElement = document.getElementById("notification-status")
    const actionsElement = document.getElementById("notification-actions")

    if (!("serviceWorker" in navigator) || !("PushManager" in window)) {
      statusElement.innerHTML = '<p class="status-message error">Push notifications are not supported in this browser.</p>'
      return
    }

    try {
      const registration = await navigator.serviceWorker.ready
      const subscription = await registration.pushManager.getSubscription()

      if (subscription) {
        statusElement.innerHTML = '<p class="status-message success">You are subscribed to push notifications!</p>'
        document.getElementById("unsubscribe-btn").style.display = "inline-block"
        document.getElementById("test-notification-btn").style.display = "inline-block"
      } else {
        statusElement.innerHTML = '<p class="status-message">Click below to enable push notifications.</p>'
        document.getElementById("subscribe-btn").style.display = "inline-block"
      }

      actionsElement.style.display = "block"
    } catch (error) {
      console.error("Error checking notification support:", error)
      statusElement.innerHTML = '<p class="status-message error">Error checking notification support.</p>'
    }
  }

  async subscribe() {
    const statusElement = document.getElementById("notification-status")

    try {
      // Request notification permission
      const permission = await Notification.requestPermission()

      if (permission !== "granted") {
        statusElement.innerHTML = '<p class="status-message error">Notification permission denied.</p>'
        return
      }

      // Get VAPID public key from server
      const response = await fetch("/push_subscriptions/vapid_public_key")
      const { publicKey } = await response.json()

      // Subscribe to push notifications
      const registration = await navigator.serviceWorker.ready
      const subscription = await registration.pushManager.subscribe({
        userVisibleOnly: true,
        applicationServerKey: this.urlBase64ToUint8Array(publicKey)
      })

      // Send subscription to server
      const subscriptionData = {
        endpoint: subscription.endpoint,
        keys: {
          p256dh: btoa(String.fromCharCode(...new Uint8Array(subscription.getKey("p256dh")))),
          auth: btoa(String.fromCharCode(...new Uint8Array(subscription.getKey("auth"))))
        }
      }

      const saveResponse = await fetch("/push_subscriptions", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ subscription: subscriptionData })
      })

      if (saveResponse.ok) {
        statusElement.innerHTML = '<p class="status-message success">Successfully subscribed to push notifications!</p>'
        document.getElementById("subscribe-btn").style.display = "none"
        document.getElementById("unsubscribe-btn").style.display = "inline-block"
        document.getElementById("test-notification-btn").style.display = "inline-block"
      } else {
        throw new Error("Failed to save subscription")
      }
    } catch (error) {
      console.error("Error subscribing to push notifications:", error)
      statusElement.innerHTML = '<p class="status-message error">Error subscribing to push notifications.</p>'
    }
  }

  async unsubscribe() {
    const statusElement = document.getElementById("notification-status")

    try {
      const registration = await navigator.serviceWorker.ready
      const subscription = await registration.pushManager.getSubscription()

      if (subscription) {
        await subscription.unsubscribe()

        // Delete subscription from server
        await fetch("/push_subscriptions", {
          method: "DELETE",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ endpoint: subscription.endpoint })
        })

        statusElement.innerHTML = '<p class="status-message">Successfully unsubscribed from push notifications.</p>'
        document.getElementById("subscribe-btn").style.display = "inline-block"
        document.getElementById("unsubscribe-btn").style.display = "none"
        document.getElementById("test-notification-btn").style.display = "none"
      }
    } catch (error) {
      console.error("Error unsubscribing from push notifications:", error)
      statusElement.innerHTML = '<p class="status-message error">Error unsubscribing from push notifications.</p>'
    }
  }

  async sendTestNotification() {
    const statusElement = document.getElementById("notification-status")

    try {
      // This would typically call a server endpoint to send a test notification
      // For now, we'll show a local notification
      const registration = await navigator.serviceWorker.ready
      await registration.showNotification("Test Notification", {
        body: "This is a test notification from your Rails 8 app!",
        icon: "/icon.png",
        badge: "/icon.png"
      })

      statusElement.innerHTML = '<p class="status-message success">Test notification sent!</p>'

      // Reset status after 3 seconds
      setTimeout(() => {
        statusElement.innerHTML = '<p class="status-message success">You are subscribed to push notifications!</p>'
      }, 3000)
    } catch (error) {
      console.error("Error sending test notification:", error)
      statusElement.innerHTML = '<p class="status-message error">Error sending test notification.</p>'
    }
  }

  urlBase64ToUint8Array(base64String) {
    const padding = "=".repeat((4 - base64String.length % 4) % 4)
    const base64 = (base64String + padding).replace(/\-/g, "+").replace(/_/g, "/")
    const rawData = window.atob(base64)
    const outputArray = new Uint8Array(rawData.length)

    for (let i = 0; i < rawData.length; ++i) {
      outputArray[i] = rawData.charCodeAt(i)
    }

    return outputArray
  }
}
