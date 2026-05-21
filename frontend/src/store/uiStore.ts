/**
 * Persisted UI/preferences state.
 */

import { MMKV } from 'react-native-mmkv';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

const mmkv = new MMKV({ id: 'ui-store' });

const mmkvStorage = {
  getItem: (key: string) => mmkv.getString(key) ?? null,
  setItem: (key: string, value: string) => mmkv.set(key, value),
  removeItem: (key: string) => mmkv.delete(key),
};

type VisibilitySetting = 'everyone' | 'contacts' | 'nobody';
type FontSizeSetting = 'small' | 'medium' | 'large';
type LanguageSetting = 'en' | 'sw';
type ThemeSetting = 'dark' | 'light' | 'system';
type LockAfterSetting = 'immediately' | '1min' | '5min' | '30min';
type MediaAutoDeleteSetting = 'never' | '30d' | '60d';
type AutoBackupFrequency = 'daily' | 'weekly' | 'monthly' | 'off';

interface UIState {
  isDarkMode: boolean;
  isLowDataMode: boolean;
  theme: ThemeSetting;
  fontSize: FontSizeSetting;
  language: LanguageSetting;
  readReceipts: boolean;
  disappearingMessages: boolean;
  messageNotifications: boolean;
  groupNotifications: boolean;
  notificationPreview: boolean;
  notifyMessages: boolean;
  notifyCalls: boolean;
  notifyStories: boolean;
  notifySound: boolean;
  notifyVibration: boolean;
  lastSeenVisibility: VisibilitySetting;
  profilePhotoVisibility: VisibilitySetting;
  statusVisibility: VisibilitySetting;
  chatWallpaper: string;
  appLock: boolean;
  lockAfter: LockAfterSetting;
  mediaAutoDelete: MediaAutoDeleteSetting;
  backupIncludeMedia: boolean;
  autoBackupFrequency: AutoBackupFrequency;
  backupOverWifi: boolean;
  backupOver: string;
  autoBackup: string;
  wifiOnlyDownloads: boolean;
  autoCompressImages: boolean;
  showDataUsage: boolean;
  fabExpanded: boolean;
  replyingTo: { messageId: string; text: string } | null;

  setDarkMode: (dark: boolean) => void;
  setLowDataMode: (low: boolean) => void;
  setTheme: (theme: ThemeSetting) => void;
  setFontSize: (value: FontSizeSetting) => void;
  setLanguage: (value: LanguageSetting) => void;
  setReadReceipts: (enabled: boolean) => void;
  setDisappearingMessages: (enabled: boolean) => void;
  setMessageNotifications: (enabled: boolean) => void;
  setGroupNotifications: (enabled: boolean) => void;
  setNotificationPreview: (enabled: boolean) => void;
  setNotifyMessages: (enabled: boolean) => void;
  setNotifyCalls: (enabled: boolean) => void;
  setNotifyStories: (enabled: boolean) => void;
  setNotifySound: (enabled: boolean) => void;
  setNotifyVibration: (enabled: boolean) => void;
  setLastSeenVisibility: (value: VisibilitySetting) => void;
  setProfilePhotoVisibility: (value: VisibilitySetting) => void;
  setStatusVisibility: (value: VisibilitySetting) => void;
  setChatWallpaper: (value: string) => void;
  setAppLock: (enabled: boolean) => void;
  setLockAfter: (value: LockAfterSetting) => void;
  setMediaAutoDelete: (value: MediaAutoDeleteSetting) => void;
  setBackupIncludeMedia: (enabled: boolean) => void;
  setAutoBackupFrequency: (value: AutoBackupFrequency) => void;
  setBackupOverWifi: (enabled: boolean) => void;
  setBackupOver: (value: string) => void;
  setAutoBackup: (value: string) => void;
  setWifiOnlyDownloads: (enabled: boolean) => void;
  setAutoCompressImages: (enabled: boolean) => void;
  setShowDataUsage: (enabled: boolean) => void;
  setFabExpanded: (expanded: boolean) => void;
  setReplyingTo: (reply: UIState['replyingTo']) => void;
}

export const useUIStore = create<UIState>()(
  persist(
    (set) => ({
      isDarkMode: true,
      isLowDataMode: false,
      theme: 'dark',
      fontSize: 'medium',
      language: 'en',
      readReceipts: true,
      disappearingMessages: false,
      messageNotifications: true,
      groupNotifications: true,
      notificationPreview: true,
      notifyMessages: true,
      notifyCalls: true,
      notifyStories: true,
      notifySound: true,
      notifyVibration: true,
      lastSeenVisibility: 'contacts',
      profilePhotoVisibility: 'contacts',
      statusVisibility: 'contacts',
      chatWallpaper: 'Default',
      appLock: false,
      lockAfter: 'immediately',
      mediaAutoDelete: 'never',
      backupIncludeMedia: true,
      autoBackupFrequency: 'daily',
      backupOverWifi: true,
      backupOver: 'Wi-Fi only',
      autoBackup: 'Daily',
      wifiOnlyDownloads: false,
      autoCompressImages: true,
      showDataUsage: false,
      fabExpanded: false,
      replyingTo: null,

      setDarkMode: (dark) => set({ isDarkMode: dark, theme: dark ? 'dark' : 'light' }),
      setLowDataMode: (low) => set({ isLowDataMode: low }),
      setTheme: (theme) => set({ theme, isDarkMode: theme !== 'light' }),
      setFontSize: (fontSize) => set({ fontSize }),
      setLanguage: (language) => set({ language }),
      setReadReceipts: (readReceipts) => set({ readReceipts }),
      setDisappearingMessages: (disappearingMessages) => set({ disappearingMessages }),
      setMessageNotifications: (messageNotifications) => set({ messageNotifications, notifyMessages: messageNotifications }),
      setGroupNotifications: (groupNotifications) => set({ groupNotifications }),
      setNotificationPreview: (notificationPreview) => set({ notificationPreview }),
      setNotifyMessages: (notifyMessages) => set({ notifyMessages, messageNotifications: notifyMessages }),
      setNotifyCalls: (notifyCalls) => set({ notifyCalls }),
      setNotifyStories: (notifyStories) => set({ notifyStories }),
      setNotifySound: (notifySound) => set({ notifySound }),
      setNotifyVibration: (notifyVibration) => set({ notifyVibration }),
      setLastSeenVisibility: (lastSeenVisibility) => set({ lastSeenVisibility }),
      setProfilePhotoVisibility: (profilePhotoVisibility) => set({ profilePhotoVisibility }),
      setStatusVisibility: (statusVisibility) => set({ statusVisibility }),
      setChatWallpaper: (chatWallpaper) => set({ chatWallpaper }),
      setAppLock: (appLock) => set({ appLock }),
      setLockAfter: (lockAfter) => set({ lockAfter }),
      setMediaAutoDelete: (mediaAutoDelete) => set({ mediaAutoDelete }),
      setBackupIncludeMedia: (backupIncludeMedia) => set({ backupIncludeMedia }),
      setAutoBackupFrequency: (autoBackupFrequency) =>
        set({
          autoBackupFrequency,
          autoBackup:
            autoBackupFrequency === 'daily'
              ? 'Daily'
              : autoBackupFrequency === 'weekly'
                ? 'Weekly'
                : autoBackupFrequency === 'monthly'
                  ? 'Monthly'
                  : 'Off',
        }),
      setBackupOverWifi: (backupOverWifi) =>
        set({ backupOverWifi, backupOver: backupOverWifi ? 'Wi-Fi only' : 'Wi-Fi and mobile data' }),
      setBackupOver: (backupOver) => set({ backupOver, backupOverWifi: backupOver === 'Wi-Fi only' }),
      setAutoBackup: (autoBackup) =>
        set({
          autoBackup,
          autoBackupFrequency:
            autoBackup === 'Daily'
              ? 'daily'
              : autoBackup === 'Weekly'
                ? 'weekly'
                : autoBackup === 'Monthly'
                  ? 'monthly'
                  : 'off',
        }),
      setWifiOnlyDownloads: (wifiOnlyDownloads) => set({ wifiOnlyDownloads }),
      setAutoCompressImages: (autoCompressImages) => set({ autoCompressImages }),
      setShowDataUsage: (showDataUsage) => set({ showDataUsage }),
      setFabExpanded: (fabExpanded) => set({ fabExpanded }),
      setReplyingTo: (replyingTo) => set({ replyingTo }),
    }),
    {
      name: 'mazungumzo-ui',
      storage: createJSONStorage(() => mmkvStorage),
      partialize: (state) => {
        const { fabExpanded, replyingTo, ...persisted } = state;
        return persisted;
      },
    }
  )
);
