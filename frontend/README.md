# Mazungumzo — React Native Frontend

Ad-free, Kenya-first WhatsApp alternative. Built with React Native (Expo bare workflow).

## Quick Start

```bash
npm install
npm start
```

## Project Structure

```
src/
  api/           # Axios HTTP client, API calls
  components/    # Reusable UI components
  hooks/         # Custom React hooks
  navigation/    # React Navigation setup
  screens/       # Screen components
  store/         # Zustand state management
  utils/         # Helper functions
  constants/     # Design tokens, colors, spacing
```

## Design System

All UI must use the design tokens defined in `src/constants/`:

- **Colors**: `src/constants/colors.ts` — exact hex codes, no hardcoding
- **Typography**: `src/constants/typography.ts` — DM Sans font, size scale 11-22px
- **Spacing**: `src/constants/spacing.ts` — 4px base unit

## Environment Config

Copy `.env.example` to `.env.local` and fill in your values:

```
API_BASE_URL=https://your-backend.app
WS_URL=wss://your-backend.app/ws
TURN_SERVER_URL=turn:your-turn-server:3478
```

## Key Features

- **Authentication**: OTP-based phone login
- **Real-time Chat**: WebSocket + React Query
- **Stories**: Status updates (24h expiry)
- **Voice/Video**: WebRTC P2P calls
- **M-PESA**: Payment deep links
- **Low Data Mode**: Image compression, lazy loading
- **Notifications**: Firebase FCM

## Performance

- No blur effects (too heavy on mid-range Android)
- FlatList with windowSize=5, removeClippedSubviews=true
- Reanimated 2 for animations (no Lottie)
- MMKV for fast storage (replaces AsyncStorage)
- react-native-fast-image for aggressive caching

## Development

```bash
npm run lint      # ESLint
npm run format    # Prettier
npm test          # Jest
```
