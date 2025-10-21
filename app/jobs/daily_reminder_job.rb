class DailyReminderJob < ApplicationJob
  queue_as :default

  def perform
    # This job runs daily and sends a reminder notification to all subscribers
    SendPushNotificationJob.perform_now(
      title: "Daily Reminder",
      body: "Don't forget to check your tasks for today! 📝"
    )

    Rails.logger.info "Daily reminder sent to #{PushSubscription.count} subscribers"
  end
end
