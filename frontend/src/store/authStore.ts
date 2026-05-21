/**
 * Authentication state management
 */

import { create } from 'zustand';
import { MMKV } from 'react-native-mmkv';
import type { UserProfile } from '../types';

interface AuthState {
  user: UserProfile | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  error: string | null;

  setUser: (user: UserProfile | null) => void;
  setSession: (access: string, refresh: string, user: UserProfile) => void;
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
  logout: () => void;
}

const storage = new MMKV();

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  isAuthenticated: !!storage.getString('access_token'),
  isLoading: false,
  error: null,

  setUser: (user) =>
    set({
      user,
      isAuthenticated: !!user,
    }),

  setSession: (access, refresh, user) => {
    storage.set('access_token', access);
    storage.set('refresh_token', refresh);
    set({
      user,
      isAuthenticated: true,
      error: null,
    });
  },

  setLoading: (loading) => set({ isLoading: loading }),

  setError: (error) => set({ error }),

  logout: () => {
    storage.delete('access_token');
    storage.delete('refresh_token');
    set({
      user: null,
      isAuthenticated: false,
      error: null,
    });
  },
}));
