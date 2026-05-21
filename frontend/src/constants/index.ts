export * from './colors';
export * from './spacing';
export * from './typography';

// API endpoints
export const API_CONFIG = {
  BASE_URL:
    process.env.EXPO_PUBLIC_API_BASE_URL ||
    process.env.API_BASE_URL ||
    'http://192.168.137.1:8000',
  WS_URL:
    process.env.EXPO_PUBLIC_WS_URL ||
    process.env.WS_URL ||
    'wss://192.168.137.1:8000/ws',
  ENDPOINTS: {
    AUTH: '/api/auth',
    USERS: '/api/users',
    CONVERSATIONS: '/api/conversations',
    STORIES: '/api/stories',
    CALLS: '/api/calls',
    MARKETPLACE: '/api/marketplace',
    CHAMAS: '/api/chamas',
    NEIGHBORHOOD: '/api/neighborhood',
  },
};

// WebRTC config
export const WEBRTC_CONFIG = {
  STUN_SERVERS: [
    'stun:stun.l.google.com:19302',
    'stun:stun1.l.google.com:19302',
  ],
  TURN_SERVERS: [
    {
      urls:
        process.env.EXPO_PUBLIC_TURN_SERVER_URL ||
        process.env.TURN_SERVER_URL ||
        'turn:your-turn-server.com:3478',
      username: process.env.EXPO_PUBLIC_TURN_USERNAME || process.env.TURN_USERNAME || 'username',
      credential: process.env.EXPO_PUBLIC_TURN_PASSWORD || process.env.TURN_PASSWORD || 'password',
    },
  ],
};

// OTP
export const OTP_CONFIG = {
  LENGTH: 6,
  RESEND_TIMEOUT: 60, // seconds
};

// Message types
export const MESSAGE_TYPES = {
  TEXT: 'text',
  IMAGE: 'image',
  VOICE: 'voice',
  VIDEO: 'video',
  MPESA: 'mpesa',
  DELETED: 'deleted',
} as const;

// Call types
export const CALL_TYPES = {
  VOICE: 'voice',
  VIDEO: 'video',
} as const;

// Call statuses
export const CALL_STATUSES = {
  INCOMING: 'incoming',
  OUTGOING: 'outgoing',
  MISSED: 'missed',
  DECLINED: 'declined',
  ONGOING: 'ongoing',
  ENDED: 'ended',
} as const;

// Read receipt statuses
export const READ_STATUSES = {
  SENT: 'sent',
  DELIVERED: 'delivered',
  READ: 'read',
} as const;
