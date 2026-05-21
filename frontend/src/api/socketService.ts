/**
 * WebSocket service for real-time communication
 */

import { API_CONFIG } from '../constants';
import { useAuthStore } from '../store/authStore';
import { useChatStore } from '../store/chatStore';

type SocketListener = (data: any) => void;

class SocketService {
  private socket: WebSocket | null = null;
  private reconnectAttempts = 0;
  private maxReconnectAttempts = 10;
  private reconnectInterval = 3000;
  private listeners: Set<SocketListener> = new Set();

  connect() {
    const token = useAuthStore.getState().accessToken;
    if (!token || (this.socket && this.socket.readyState === WebSocket.OPEN)) return;

    const wsUrl = `${API_CONFIG.WS_URL}/connect/?token=${token}`;
    this.socket = new WebSocket(wsUrl);

    this.socket.onopen = () => {
      console.info('[WS] Connected to Mazungumzo');
      this.reconnectAttempts = 0;
    };

    this.socket.onmessage = (event) => {
      try {
        const data = JSON.parse(event.data);
        this.handleMessage(data);
        this.listeners.forEach(listener => listener(data));
      } catch (e) {
        console.error('[WS] Failed to parse message:', e);
      }
    };

    this.socket.onclose = (event) => {
      console.warn('[WS] Connection closed:', event.reason);
      this.socket = null;
      if (useAuthStore.getState().isAuthenticated) {
        this.attemptReconnect();
      }
    };

    this.socket.onerror = (error) => {
      console.error('[WS] WebSocket error:', error);
    };
  }

  addListener(listener: SocketListener) {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }

  private handleMessage(data: any) {
    switch (data.type) {
      case 'typing_indicator':
        useChatStore.getState().setTyping(
          data.conversation_id,
          data.user_id,
          data.is_typing
        );
        break;

      case 'new_message':
        // Global logic for new messages (e.g. updating chat list unread count)
        useChatStore.getState().updateChat(data.conversation_id, {
          lastMessage: data.message.text,
          timestamp: new Date(data.message.timestamp),
        });
        break;

      case 'pong':
        break;
    }
  }

  private attemptReconnect() {
    if (this.reconnectAttempts < this.maxReconnectAttempts) {
      this.reconnectAttempts++;
      console.info(`[WS] Reconnecting attempt ${this.reconnectAttempts}...`);
      setTimeout(() => this.connect(), this.reconnectInterval);
    }
  }

  send(type: string, payload: any) {
    if (this.socket && this.socket.readyState === WebSocket.OPEN) {
      this.socket.send(JSON.stringify({ type, payload }));
    } else {
      console.warn('[WS] Cannot send message: WebSocket is not connected');
    }
  }

  disconnect() {
    if (this.socket) {
      this.socket.close();
      this.socket = null;
    }
    this.reconnectAttempts = 0;
  }
}

export const socketService = new SocketService();
