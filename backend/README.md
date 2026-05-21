# Mazungumzo — Django Backend

Ad-free, Kenya-first WhatsApp alternative backend. Built with Django 5.x, Django REST Framework, and Django Channels.

## Quick Start

### Requirements
- Python 3.10+
- PostgreSQL
- Redis
- Node.js (for development tools)

### Installation

```bash
# Create virtual environment
python -m venv venv
source venv/bin/activate  # Windows: venv\Scripts\activate

# Install dependencies
pip install -r requirements.txt

# Create environment file
cp .env.example .env.local

# Apply migrations
python manage.py migrate

# Create superuser
python manage.py createsuperuser --phone +254712345678

# Run development server
python manage.py runserver

# In another terminal, run Celery worker
celery -A config worker -l info
```

## Project Structure

```
config/
  settings/
    base.py          # Common settings
    development.py   # Dev-specific
    production.py    # Production settings
  asgi.py            # Channels ASGI config
  wsgi.py            # WSGI for HTTP
  urls.py            # URL routing

apps/
  users/             # Auth, profiles, contacts
  chats/             # Conversations, messages
  calls/             # Call records
  stories/           # Status updates
  payments/          # M-PESA records
  notifications/     # FCM push

core/
  consumers.py       # WebSocket consumer
  routing.py         # Channels routing
  middleware.py      # JWT WS auth
  tasks.py           # Celery tasks
  utils.py           # Helpers
  exceptions.py      # Custom exceptions
```

## Architecture

### Authentication
- Phone-based (OTP) via Africa's Talking SMS
- JWT tokens (access + refresh)
- Stored in MMKV on client

### Real-time Communication
- WebSocket via Django Channels + Redis
- Single unified consumer at `/ws/connect/?token=<access_token>`
- Event-based message routing

### File Storage
- Cloudflare R2 (S3-compatible)
- Images: max 1200px, 85% quality
- Voice: opus/webm only
- Video: max 50MB

### Notifications
- Firebase FCM for push
- Async via Celery
- Only when user not connected via WS

## API Conventions

- Response format: `{ "data": ..., "message": "..." }` or `{ "error": "..." }`
- Timestamps: ISO 8601 UTC
- UUIDs: all primary keys (never expose auto-increment)
- Phone numbers: E.164 format (`+254712345678`)
- Pagination: cursor-based on `created_at`

## Environment Config

See `.env.example` for all required variables. Key ones:

```
DJANGO_SETTINGS_MODULE=config.settings.production
DATABASE_URL=postgresql://user:pass@host/db
REDIS_URL=redis://host:6379
```

## Deployment

### Railway

1. Connect GitHub repo
2. Set environment variables (see `.env.example`)
3. Add PostgreSQL + Redis plugins
4. Deploy!

Start command (in `railway.toml`):
```
daphne -b 0.0.0.0 -p $PORT config.asgi:application
```

## Development

```bash
python manage.py makemigrations    # Create migrations
python manage.py migrate           # Apply migrations
python manage.py createsuperuser   # Create admin user
python manage.py shell             # Django shell
pytest                             # Run tests
```

## Performance

- Cursor-based pagination (safe for real-time inserts)
- Database indexes on frequently queried fields
- Redis for caching + channel layer
- Async Celery tasks (never block request cycle)
- Soft deletes on messages (preserve history)
