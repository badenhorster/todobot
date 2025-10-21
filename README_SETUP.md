# Rails 8 with Solid Queue & WebPush

A demonstration application built with Rails 8, featuring:
- **Solid Queue** for background and scheduled jobs
- **WebPush** for browser push notifications
- **Progressive Web App (PWA)** capabilities

## Features

### Solid Queue
- Background job processing without Redis or other external dependencies
- Scheduled/recurring jobs configured in `config/recurring.yml`
- Database-backed queue using SQLite (production-ready with PostgreSQL/MySQL)
- Built-in job dashboard and monitoring

### WebPush Notifications
- Browser push notifications using the Web Push API
- VAPID authentication for secure notifications
- Subscribe/unsubscribe functionality
- Service worker for offline support

### Scheduled Jobs
- Daily reminder job that sends push notifications to all subscribers
- Configurable schedule via `config/recurring.yml`
- Example job runs every day at 9am

## Getting Started

### Prerequisites
- Ruby 3.3.6
- Rails 8.0+
- Modern web browser with push notification support

### Installation

1. Install dependencies:
   ```bash
   bundle install
   ```

2. Set up the database:
   ```bash
   bin/rails db:create db:migrate
   ```

3. Start the Rails server:
   ```bash
   bin/rails server
   ```

4. In a separate terminal, start the Solid Queue worker:
   ```bash
   bin/jobs
   ```

5. Visit `http://localhost:3000` in your browser

### Configuration

#### WebPush VAPID Keys
The application includes test VAPID keys for development. For production, generate new keys:

```ruby
ruby -e "require 'webpush'; vapid_key = Webpush.generate_key; puts vapid_key.public_key; puts vapid_key.private_key"
```

Set them as environment variables:
```bash
export VAPID_PUBLIC_KEY="your_public_key"
export VAPID_PRIVATE_KEY="your_private_key"
export VAPID_SUBJECT="mailto:your@email.com"
```

#### Scheduled Jobs
Edit `config/recurring.yml` to configure scheduled jobs. Example:

```yaml
development:
  daily_reminder:
    class: DailyReminderJob
    queue: default
    schedule: every day at 9am
```

Supported schedule formats:
- `every second`
- `every 5 minutes`
- `every hour`
- `every day at 9am`
- `every monday at 2pm`
- `every 1st day of month at 6am`

## Usage

### Testing Push Notifications

1. Visit the homepage at `http://localhost:3000`
2. Click "Enable Notifications" to subscribe to push notifications
3. Grant permission when prompted by the browser
4. Click "Send Test Notification" to test the functionality

### Triggering Scheduled Jobs Manually

In the Rails console:
```ruby
# Run the daily reminder job immediately
DailyReminderJob.perform_now

# Send a custom notification
SendPushNotificationJob.perform_now(
  title: "Hello!",
  body: "This is a custom notification"
)
```

## Project Structure

```
app/
├── controllers/
│   ├── home_controller.rb           # Home page controller
│   └── push_subscriptions_controller.rb  # Push subscription API
├── jobs/
│   ├── daily_reminder_job.rb        # Scheduled daily reminder
│   └── send_push_notification_job.rb     # Push notification sender
├── javascript/
│   └── controllers/
│       └── push_notifications_controller.js  # Frontend push logic
├── models/
│   └── push_subscription.rb         # Push subscription model
└── views/
    ├── home/
    │   └── index.html.erb           # Home page
    ├── layouts/
    │   └── application.html.erb     # Main layout with service worker
    └── pwa/
        ├── manifest.json.erb        # PWA manifest
        └── service-worker.js        # Service worker for push

config/
├── initializers/
│   └── webpush.rb                   # WebPush configuration
├── queue.yml                        # Solid Queue configuration
└── recurring.yml                    # Scheduled jobs configuration

db/
├── migrate/
│   └── *_create_push_subscriptions.rb
└── queue_schema.rb                  # Solid Queue schema
```

## API Endpoints

### Push Subscriptions
- `POST /push_subscriptions` - Subscribe to push notifications
- `DELETE /push_subscriptions` - Unsubscribe from push notifications
- `GET /push_subscriptions/vapid_public_key` - Get VAPID public key

### PWA
- `GET /manifest` - PWA manifest
- `GET /service-worker` - Service worker script

## Development

### Running Tests
```bash
bin/rails test
```

### Console
```bash
bin/rails console
```

### Viewing Logs
```bash
tail -f log/development.log
```

## Deployment

The application is containerized with Docker and includes Kamal configuration for deployment.

### Using Kamal
```bash
# Setup
kamal setup

# Deploy
kamal deploy
```

### Environment Variables for Production
- `VAPID_PUBLIC_KEY` - WebPush VAPID public key
- `VAPID_PRIVATE_KEY` - WebPush VAPID private key
- `VAPID_SUBJECT` - Contact email for VAPID
- `SECRET_KEY_BASE` - Rails secret key
- `DATABASE_URL` - Database connection string

## Troubleshooting

### Push Notifications Not Working
- Ensure HTTPS is enabled (required for service workers in production)
- Check browser console for errors
- Verify VAPID keys are correctly configured
- Confirm notification permissions are granted

### Scheduled Jobs Not Running
- Ensure `bin/jobs` worker is running
- Check `config/recurring.yml` syntax
- View logs for any errors: `log/development.log`

### Service Worker Issues
- Clear browser cache and unregister old service workers
- Check service worker registration in browser DevTools → Application → Service Workers

## Resources

- [Rails 8 Release Notes](https://edgeguides.rubyonrails.org/8_0_release_notes.html)
- [Solid Queue Documentation](https://github.com/rails/solid_queue)
- [WebPush Gem](https://github.com/zaru/webpush)
- [Web Push API](https://developer.mozilla.org/en-US/docs/Web/API/Push_API)

## License

This project is open source and available under the MIT License.
