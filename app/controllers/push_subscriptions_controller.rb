class PushSubscriptionsController < ApplicationController
  skip_before_action :verify_authenticity_token, only: [ :create, :destroy ]

  def create
    subscription = PushSubscription.find_or_create_by(endpoint: subscription_params[:endpoint]) do |sub|
      sub.p256dh = subscription_params[:keys][:p256dh]
      sub.auth = subscription_params[:keys][:auth]
    end

    if subscription.persisted?
      render json: { success: true, message: "Successfully subscribed to push notifications" }, status: :created
    else
      render json: { success: false, errors: subscription.errors.full_messages }, status: :unprocessable_entity
    end
  end

  def destroy
    subscription = PushSubscription.find_by(endpoint: params[:endpoint])
    if subscription&.destroy
      render json: { success: true, message: "Successfully unsubscribed from push notifications" }
    else
      render json: { success: false, message: "Subscription not found" }, status: :not_found
    end
  end

  def vapid_public_key
    render json: { publicKey: Rails.application.config.webpush[:vapid][:public_key] }
  end

  private

  def subscription_params
    params.require(:subscription).permit(:endpoint, keys: [ :p256dh, :auth ])
  end
end
