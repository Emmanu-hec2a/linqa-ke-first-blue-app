# Mazungumzo — Ad-free Kenya-first WhatsApp Alternative

Complete project scaffolding for a React Native frontend (Expo bare workflow) + Django backend.

## 📱 Project Structure

```
Mazungumzo/
├── frontend/              # React Native app (Expo bare workflow)
│   ├── src/
│   │   ├── api/           # Axios HTTP client + API calls
│   │   ├── components/    # Reusable UI components
│   │   ├── hooks/         # Custom React hooks
│   │   ├── navigation/    # React Navigation setup
│   │   ├── screens/       # Screen components
│   │   ├── store/         # Zustand state management
│   │   ├── utils/         # Helper functions
│   │   └── constants/     # Design tokens, colors, spacing
│   ├── package.json
│   ├── app.json
│   └── README.md
│
└── backend/               # Django REST + Channels backend
    ├── config/            # Django settings & ASGI
    ├── apps/              # Django apps
    │   ├── users/         # Auth, profiles, contacts
    │   ├── chats/         # Conversations, messages
    │   ├── calls/         # Call records
    │   ├── stories/       # Status updates
    │   ├── payments/      # M-PESA records
    │   └── notifications/ # FCM push
    ├── core/              # WebSocket, tasks, utilities
    ├── requirements.txt
    ├── manage.py
    └── README.md
```

## 🚀 Quick Start

### Frontend

```bash
cd frontend
npm install
npm start               # Android development
# or
npm android            # Build APK
```

**Environment**: Copy `.env.example` to `.env.local` and fill in API URLs.

### Backend

```bash
cd backend

# Create venv
python -m venv venv
source venv/bin/activate  # Windows: venv\Scripts\activate

# Install + setup
pip install -r requirements.txt
cp .env.example .env.local

# Run migrations
python manage.py migrate

# Create superuser
python manage.py createsuperuser --phone +254712345678

# Start server
python manage.py runserver

# In another terminal, start Celery
celery -A config worker -l info
```

**Requirements**: PostgreSQL, Redis (local or Railway addons)

## 🛠️ Tech Stack

| Frontend | Backend |
|----------|---------|
| React Native | Django 5.x |
| Expo (bare) | Django REST Framework |
| Zustand | Django Channels |
| React Query | PostgreSQL |
| Axios | Redis / Celery |
| Reanimated 2 | Firebase FCM |
| react-native-webrtc | Cloudflare R2 |
| react-native-mmkv | Africa's Talking SMS |

## ✨ Key Features

✅ **Authentication**: OTP-based phone login  
✅ **Real-time Chat**: WebSocket messaging + typing indicators  
✅ **Stories**: 24-hour status updates  
✅ **Voice/Video Calls**: WebRTC P2P + SFU  
✅ **M-PESA Payments**: Deep link integration  
✅ **Push Notifications**: Firebase FCM  
✅ **Low Data Mode**: Image compression, lazy loading  
✅ **Performance**: Optimized for mid-range Android  

## 🎨 Design System

All UI controlled via tokens in `frontend/src/constants/`:

- **Colors**: Exact hex codes (no hardcoding)
- **Typography**: DM Sans, scale 11-22px
- **Spacing**: 4px base unit (xs, sm, md, lg, xl, xxl, xxxl)

## 📋 Implementation Checklist

### Phase 1: Backend Foundation
- [ ] Database models (users, chats, messages, etc.)
- [ ] Authentication API (OTP request/verify)
- [ ] JWT token management
- [ ] WebSocket consumer + routing
- [ ] File uploads to R2

### Phase 2: Frontend Foundation
- [ ] Navigation setup (Stack + Tab navigation)
- [ ] Auth screens (phone entry, OTP, profile setup)
- [ ] Home/Chats screen
- [ ] Design system integration
- [ ] API client + Zustand stores

### Phase 3: Core Features
- [ ] Chat messaging (send/receive/edit/delete)
- [ ] Message reactions
- [ ] Typing indicators
- [ ] Read receipts
- [ ] Swipeable chat rows

### Phase 4: Advanced
- [ ] Voice/Video calls (WebRTC)
- [ ] Stories screen
- [ ] M-PESA integration
- [ ] FCM push notifications
- [ ] Low data mode

### Phase 5: Polish
- [ ] Performance optimization
- [ ] Error handling & retry logic
- [ ] Testing (unit + integration)
- [ ] CI/CD setup

## 🚢 Deployment

### Frontend (Google Play Store)
```bash
cd frontend
npm run build:android  # Generate APK/AAB
```

### Backend (Railway)
1. Connect GitHub repo
2. Set environment variables (see `.env.example`)
3. Add PostgreSQL + Redis plugins
4. Deploy!

Start command is configured in `railway.toml`.

## 📚 Documentation

- [Frontend README](frontend/README.md)
- [Backend README](backend/README.md)

## 🤝 Contributing

All work follows the specs in the project prompts. Key rules:

- **Performance first**: No blur effects, optimize for mid-range Android
- **No ads ever**: Core brand promise
- **Design tokens**: Always use constants, never hardcode colors/sizes
- **Low data mode**: Always consider data usage
- **WebSocket first**: Real-time is not optional

## 📝 License

Project created for Mazungumzo. All rights reserved.

---

**Status**: 🏗️ Scaffolding complete. Ready for implementation.
