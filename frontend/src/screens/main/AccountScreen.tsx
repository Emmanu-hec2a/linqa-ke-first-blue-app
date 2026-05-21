import React from 'react';
import { Alert, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { ChevronLeft, KeyRound, LogOut, Phone, ShieldCheck, Trash2 } from 'lucide-react-native';
import { useNavigation } from '@react-navigation/native';

import { AppHeader, AppText, IconButton, Screen } from '../../components';
import { Colors, Spacing } from '../../constants';
import { useAuthStore } from '../../store';

export function AccountScreen() {
  const navigation = useNavigation<any>();
  const user = useAuthStore((state) => state.user);
  const logout = useAuthStore((state) => state.logout);

  const confirmLogout = () => {
    Alert.alert('Log out', 'You will need to verify your phone again to return.', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Log out', style: 'destructive', onPress: logout },
    ]);
  };

  const notReady = (title: string) => {
    Alert.alert(title, 'This will connect to backend account-management APIs in the next backend pass.');
  };

  return (
    <Screen>
      <AppHeader
        title="Account"
        left={<IconButton icon={ChevronLeft} color={Colors.text} onPress={() => navigation.goBack()} />}
      />
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.section}>
          <SettingAction icon={Phone} title="Phone number" body={user?.phone || '+254'} onPress={() => notReady('Change number')} />
          <Divider />
          <SettingAction icon={ShieldCheck} title="Two-step verification" body="Add an extra security code" onPress={() => notReady('Two-step verification')} />
          <Divider />
          <SettingAction icon={KeyRound} title="Active sessions" body="Review signed-in devices" onPress={() => notReady('Active sessions')} />
        </View>

        <View style={styles.section}>
          <SettingAction icon={LogOut} title="Log out" body="Sign out of this device" danger onPress={confirmLogout} />
          <Divider />
          <SettingAction icon={Trash2} title="Delete account" body="Permanently remove your account" danger onPress={() => notReady('Delete account')} />
        </View>
      </ScrollView>
    </Screen>
  );
}

function SettingAction({
  icon: Icon,
  title,
  body,
  danger,
  onPress,
}: {
  icon: typeof Phone;
  title: string;
  body: string;
  danger?: boolean;
  onPress: () => void;
}) {
  return (
    <Pressable style={({ pressed }) => [styles.row, pressed && styles.pressed]} onPress={onPress}>
      <View style={styles.iconBox}>
        <Icon color={danger ? Colors.danger : Colors.accent} size={20} strokeWidth={2.4} />
      </View>
      <View style={styles.rowText}>
        <AppText variant="label" style={[styles.rowTitle, danger && { color: Colors.danger }]}>
          {title}
        </AppText>
        <AppText variant="muted" style={styles.rowBody}>{body}</AppText>
      </View>
    </Pressable>
  );
}

const Divider = () => <View style={styles.divider} />;

const styles = StyleSheet.create({
  content: {
    paddingBottom: 100,
  },
  section: {
    backgroundColor: Colors.surface,
    marginHorizontal: Spacing.lg,
    marginTop: Spacing.lg,
    borderRadius: 24,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: Colors.border,
  },
  row: {
    minHeight: 78,
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    paddingHorizontal: Spacing.lg,
  },
  pressed: {
    backgroundColor: Colors.surface2,
  },
  iconBox: {
    width: 42,
    height: 42,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.surface2,
  },
  rowText: {
    flex: 1,
    minWidth: 0,
  },
  rowTitle: {
    fontSize: 16,
  },
  rowBody: {
    marginTop: 2,
  },
  divider: {
    height: 1,
    backgroundColor: Colors.border,
    marginLeft: 74,
  },
});
