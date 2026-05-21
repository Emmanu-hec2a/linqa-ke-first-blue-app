// ─── Auth stack ───────────────────────────────────────────────────────────────

export type AuthStackParamList = {
  PhoneLogin: undefined;
  OTP: { phone: string; confirmation?: { confirm: (code: string) => Promise<any> } };
  ProfileSetup: undefined;
};

// ─── Main tabs ────────────────────────────────────────────────────────────────

export type MainTabsParamList = {
  Chats: undefined;
  Stories: undefined;
  Calls: undefined;
  Settings: undefined;
};

// ─── Root stack ───────────────────────────────────────────────────────────────

export type RootStackParamList = {
  // Entry points
  Auth: undefined;
  ProfileSetup: undefined;
  Main: undefined;

  // Chat screens
  ChatThread: { conversationId: string; title: string; recipientPhone?: string };
  ContactDetails: { userId: string; name: string; avatar?: string; phone: string; status?: string };
  NewChat: undefined;
  SearchChats: undefined;
  Camera: undefined;

  // Story screens
  StoryCamera: undefined;
  StoryComposer: undefined;
  StoryViewer: { story?: any };

  // Settings screens
  EditProfile: undefined;
  Privacy: undefined;
  Account: undefined;
  Preferences: undefined;
  Help: undefined;
  Language: undefined;
  StorageManager: undefined;
  SecurityLock: undefined;
  ChatBackup: undefined;
  ActiveSessions: undefined;
  TwoStepVerification: undefined;
  ChangeNumber: undefined;
  Notifications: undefined;
  Appearance: undefined;

  // Unique Advanced Features
  Wallet: undefined;
  Marketplace: undefined;
  Chamas: undefined;
  ChamaDetails: { groupId: string; groupName: string };
  SafetyCenter: undefined;
  Neighborhood: undefined;
};
