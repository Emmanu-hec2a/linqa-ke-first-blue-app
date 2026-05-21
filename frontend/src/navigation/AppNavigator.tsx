import React from 'react';
import { StyleSheet, View, Pressable } from 'react-native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createStackNavigator } from '@react-navigation/stack';
import { MessageCircle, Phone, Settings, Sparkles } from 'lucide-react-native';

import { Colors } from '../constants';
import { useAuthStore } from '../store';
import { socketService } from '../api/socketService';

// ── Auth screens ──────────────────────────────────────────────────────────────
import { PhoneLoginScreen } from '../screens/auth/PhoneLoginScreen';
import { OTPScreen } from '../screens/auth/OTPScreen';
import { ProfileSetupScreen } from '../screens/auth/ProfileSetupScreen';

// ── Main tab screens ──────────────────────────────────────────────────────────
import { CallsScreen } from '../screens/main/CallsScreen';
import { ChatsScreen } from '../screens/main/ChatsScreen';
import { SettingsScreen } from '../screens/main/SettingsScreen';
import { StoriesScreen } from '../screens/main/StoriesScreen';

// ── Chat thread (already exists) ──────────────────────────────────────────────
import { ChatThreadScreen } from '../screens/main/ChatThreadScreen';

// ── All new screens (stubs until fully built) ─────────────────────────────────
import { StoryViewerScreen } from '../screens/main/StoryViewerScreen';
import { EditProfileScreen } from '../screens/main/EditProfileScreen';
import { PrivacyScreen } from '../screens/main/PrivacyScreen';
import { AccountScreen } from '../screens/main/AccountScreen';
import { PreferencesScreen } from '../screens/main/PreferencesScreen';
import { HelpScreen } from '../screens/main/HelpScreen';
import { LanguageScreen } from '../screens/main/LanguageScreen';
import { StorageManagerScreen } from '../screens/main/StorageManagerScreen';
import { SecurityLockScreen } from '../screens/main/SecurityLockScreen';
import { ChatBackupScreen } from '../screens/main/ChatBackupScreen';
import { ActiveSessionsScreen } from '../screens/main/ActiveSessionsScreen';
import { NotificationsScreen } from '../screens/main/NotificationsScreen';
import { AppearanceScreen } from '../screens/main/AppearanceScreen';
import { WalletScreen } from '../screens/main/WalletScreen';
import { ChamaHubScreen } from '../screens/main/ChamaHubScreen';
import { ChamaDetailsScreen } from '../screens/main/ChamaDetailsScreen';
import { ContactDetailsScreen } from '../screens/main/ContactDetailsScreen';
import { SafetyCenterScreen } from '../screens/main/SafetyCenterScreen';
import { MarketplaceScreen } from '../screens/main/MarketplaceScreen';
import { NeighborhoodScreen } from '../screens/main/NeighborhoodScreen';
import { NewChatScreen } from '../screens/main/NewChatScreen';
import { SearchChatsScreen } from '../screens/main/SearchChatsScreen';
import { StoryComposerScreen } from '../screens/main/StoryComposerScreen';
import {
  CameraScreen,
  StoryCameraScreen,
  TwoStepVerificationScreen,
  ChangeNumberScreen,
} from '../screens/main/StubScreens';

import type { AuthStackParamList, MainTabsParamList, RootStackParamList } from './types';

const AuthStack = createStackNavigator<AuthStackParamList>();
const RootStack = createStackNavigator<RootStackParamList>();
const Tabs = createBottomTabNavigator<MainTabsParamList>();

function AuthNavigator() {
  return (
    <AuthStack.Navigator
      screenOptions={{
        headerShown: false,
        cardStyle: { backgroundColor: Colors.bg },
      }}
    >
      <AuthStack.Screen name="PhoneLogin" component={PhoneLoginScreen} />
      <AuthStack.Screen name="OTP" component={OTPScreen} />
      <AuthStack.Screen name="ProfileSetup" component={ProfileSetupScreen} />
    </AuthStack.Navigator>
  );
}

function CustomTabBar({ state, descriptors, navigation }: any) {
  return (
    <View style={styles.floatingBarContainer} pointerEvents="box-none">
      <View style={styles.floatingBar}>
        {state.routes.map((route: any, index: number) => {
          const { options } = descriptors[route.key];
          const isFocused = state.index === index;

          const onPress = () => {
            const event = navigation.emit({
              type: 'tabPress',
              target: route.key,
              canPreventDefault: true,
            });

            if (!isFocused && !event.defaultPrevented) {
              navigation.navigate(route.name);
            }
          };

          const Icon =
            route.name === 'Chats'
              ? MessageCircle
              : route.name === 'Stories'
                ? Sparkles
                : route.name === 'Calls'
                  ? Phone
                  : Settings;

          return (
            <Pressable
              key={route.name}
              accessibilityRole="button"
              accessibilityState={isFocused ? { selected: true } : {}}
              onPress={onPress}
              style={styles.tabItem}
            >
              <View style={[styles.iconWrap, isFocused && styles.iconWrapActive]}>
                <Icon
                  color={isFocused ? Colors.bg : Colors.muted}
                  size={24}
                  strokeWidth={isFocused ? 2.5 : 2.2}
                />
              </View>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

function MainTabs() {
  return (
    <Tabs.Navigator
      tabBar={(props) => <CustomTabBar {...props} />}
      screenOptions={{
        headerShown: false,
      }}
    >
      <Tabs.Screen name="Chats" component={ChatsScreen} />
      <Tabs.Screen name="Stories" component={StoriesScreen} />
      <Tabs.Screen name="Calls" component={CallsScreen} />
      <Tabs.Screen name="Settings" component={SettingsScreen} />
    </Tabs.Navigator>
  );
}

export function AppNavigator() {
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const user = useAuthStore((state) => state.user);
  const needsProfile = !!user && user.name === user.phone;

  React.useEffect(() => {
    if (isAuthenticated) {
      socketService.connect();
    } else {
      socketService.disconnect();
    }
  }, [isAuthenticated]);

  return (
    <RootStack.Navigator
      screenOptions={{
        headerShown: false,
        cardStyle: { backgroundColor: Colors.bg },
      }}
    >
      {isAuthenticated ? (
        needsProfile ? (
          <RootStack.Screen name="ProfileSetup" component={ProfileSetupScreen} />
        ) : (
          <>
            <RootStack.Screen name="Main" component={MainTabs} />
            <RootStack.Screen name="ChatThread" component={ChatThreadScreen} />
            <RootStack.Screen name="ContactDetails" component={ContactDetailsScreen} />
            <RootStack.Screen name="NewChat" component={NewChatScreen} />
            <RootStack.Screen name="SearchChats" component={SearchChatsScreen} />
            <RootStack.Screen name="Camera" component={CameraScreen} />
            <RootStack.Screen name="StoryCamera" component={StoryCameraScreen} />
            <RootStack.Screen name="StoryComposer" component={StoryComposerScreen} />
            <RootStack.Screen name="StoryViewer" component={StoryViewerScreen} />
            <RootStack.Screen name="EditProfile" component={EditProfileScreen} />
            <RootStack.Screen name="Privacy" component={PrivacyScreen} />
            <RootStack.Screen name="Account" component={AccountScreen} />
            <RootStack.Screen name="Preferences" component={PreferencesScreen} />
            <RootStack.Screen name="Help" component={HelpScreen} />
            <RootStack.Screen name="Language" component={LanguageScreen} />
            <RootStack.Screen name="StorageManager" component={StorageManagerScreen} />
            <RootStack.Screen name="SecurityLock" component={SecurityLockScreen} />
            <RootStack.Screen name="ChatBackup" component={ChatBackupScreen} />
            <RootStack.Screen name="ActiveSessions" component={ActiveSessionsScreen} />
            <RootStack.Screen name="TwoStepVerification" component={TwoStepVerificationScreen} />
            <RootStack.Screen name="ChangeNumber" component={ChangeNumberScreen} />
            <RootStack.Screen name="Notifications" component={NotificationsScreen} />
            <RootStack.Screen name="Appearance" component={AppearanceScreen} />
            <RootStack.Screen name="Wallet" component={WalletScreen} />
            <RootStack.Screen name="Chamas" component={ChamaHubScreen} />
            <RootStack.Screen name="SafetyCenter" component={SafetyCenterScreen} />
            <RootStack.Screen name="Marketplace" component={MarketplaceScreen} />
            <RootStack.Screen name="Neighborhood" component={NeighborhoodScreen} />
            <RootStack.Screen name="ChamaDetails" component={ChamaDetailsScreen} />
          </>
        )
      ) : (
        <RootStack.Screen name="Auth" component={AuthNavigator} />
      )}
    </RootStack.Navigator>
  );
}

const styles = StyleSheet.create({
  floatingBarContainer: {
    position: 'absolute',
    bottom: 24,
    left: 40,
    right: 40,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 100,
  },
  floatingBar: {
    flexDirection: 'row',
    backgroundColor: Colors.surface,
    borderRadius: 30,
    height: 60,
    paddingHorizontal: 12,
    gap: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.3,
    shadowRadius: 20,
    elevation: 12,
  },
  tabItem: {
    flex: 1, // Let items distribute evenly
    height: 60,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconWrap: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden', // Ensure perfect roundness
  },
  iconWrapActive: {
    backgroundColor: Colors.accent,
  },
});
