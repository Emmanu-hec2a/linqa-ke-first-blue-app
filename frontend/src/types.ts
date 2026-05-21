export interface UserProfile {
  id: string;
  phone: string;
  name: string;
  avatar?: string | null;
  status_text: string;
  is_online?: boolean;
  last_seen?: string | null;
}

export interface Conversation {
  id: string;
  type: 'direct' | 'group';
  name?: string;
  recipient_phone?: string;
  avatar?: string | null;
  last_message?: {
    id: string;
    sender: string;
    text: string;
    type: string;
    timestamp: string;
    status?: 'sent' | 'delivered' | 'read';
    is_mine?: boolean;
  } | null;
  unread_count: number;
  members_count: number;
  created_at: string;
}

export interface Message {
  id: string;
  sender: UserProfile;
  type: 'text' | 'image' | 'voice' | 'video' | 'mpesa' | 'deleted';
  text: string;
  status: 'sent' | 'delivered' | 'read';
  payment?: {
    id: string;
    mode: 'send' | 'request';
    amount: number;
    phone: string;
    note?: string;
    state: 'handoff' | 'requested' | 'paid';
  };
  media_url?: string;
  media_size?: number;
  is_deleted: boolean;
  created_at: string;
  edited_at?: string | null;
}

export interface CallRecord {
  id: string;
  caller: UserProfile;
  receiver: UserProfile;
  type: 'voice' | 'video';
  status: string;
  started_at: string;
  duration_seconds: number;
}

export interface Story {
  id: string;
  user: UserProfile;
  media_url: string;
  caption: string;
  created_at: string;
  expires_at: string;
  views_count: number;
}
