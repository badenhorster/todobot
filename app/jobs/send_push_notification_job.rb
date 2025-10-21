class SendPushNotificationJob < ApplicationJob
  queue_as :default

  def perform(title:, body:, subscription_id: nil)
    message = {
      title: title,
      body: body,
      icon: "/icon.png",
      badge: "/icon.png"
    }

    subscriptions = subscription_id ? PushSubscription.where(id: subscription_id) : PushSubscription.all

    subscriptions.find_each do |subscription|
      send_notification(subscription, message)
    end
  end

  private

  def send_notification(subscription, message)
    Webpush.payload_send(
      message: JSON.generate(message),
      endpoint: subscription.endpoint,
      p256dh: subscription.p256dh,
      auth: subscription.auth,
      vapid: Rails.application.config.webpush[:vapid]
    )
  rescue Webpush::InvalidSubscription, Webpush::ExpiredSubscription => e
    Rails.logger.error "Push subscription #{subscription.id} is invalid: #{e.message}"
    subscription.destroy
  rescue StandardError => e
    Rails.logger.error "Failed to send push notification to subscription #{subscription.id}: #{e.message}"
  end
end
