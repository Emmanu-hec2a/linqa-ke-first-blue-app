import React, { useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  TextInput,
  View,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { Camera, ChevronLeft, Info, User } from 'lucide-react-native';
import { useNavigation } from '@react-navigation/native';
import * as ImagePicker from 'expo-image-picker';

import { usersAPI } from '../../api';
import { AppHeader, AppText, Avatar, IconButton, Screen } from '../../components';
import { Colors, Spacing } from '../../constants';
import { useAuthStore } from '../../store';
import type { UserProfile } from '../../api/users';

export function EditProfileScreen() {
  const navigation = useNavigation<any>();
  const user = useAuthStore((state) => state.user);
  const setUser = useAuthStore((state) => state.setUser);

  const [name, setName] = useState(user?.name || '');
  const [status, setStatus] = useState(user?.status_text || 'Available');
  const [avatarUri, setAvatarUri] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const handlePickImage = async () => {
    const { status: permissionStatus } = await ImagePicker.requestMediaLibraryPermissionsAsync();

    if (permissionStatus !== 'granted') {
      Alert.alert('Permission Denied', 'We need access to your photos to update your profile picture.');
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.5,
    });

    if (!result.canceled && result.assets[0].uri) {
      setAvatarUri(result.assets[0].uri);
    }
  };

  const handleSave = async () => {
    if (name.trim().length < 2) {
      Alert.alert('Error', 'Name must be at least 2 characters long');
      return;
    }

    setSaving(true);
    try {
      let data: any;

      if (avatarUri) {
        const formData = new FormData();
        formData.append('name', name.trim());
        formData.append('status_text', status.trim());

        const uriParts = avatarUri.split('.');
        const fileType = uriParts[uriParts.length - 1];

        formData.append('avatar', {
          uri: avatarUri,
          name: `avatar_${user?.id || 'new'}.${fileType}`,
          type: `image/${fileType}`,
        } as any);

        data = formData;
      } else {
        data = {
          name: name.trim(),
          status_text: status.trim(),
        };
      }

      const response = await usersAPI.updateProfile(data);
      setUser(response.data);
      Alert.alert('Success', 'Profile updated successfully');
      navigation.goBack();
    } catch (error: any) {
      console.error('[ERROR] Profile update failed:', error);
      const message = error.response?.data?.detail || error.message || 'Could not update profile';
      Alert.alert('Error', message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <Screen>
      <AppHeader
        title="Edit Profile"
        left={
          <IconButton
            icon={ChevronLeft}
            color={Colors.text}
            onPress={() => navigation.goBack()}
          />
        }
        right={
          <Pressable onPress={handleSave} disabled={saving}>
            {saving ? (
              <ActivityIndicator color={Colors.accent} size="small" style={{ marginRight: 8 }} />
            ) : (
              <AppText style={styles.saveBtn}>Done</AppText>
            )}
          </Pressable>
        }
      />

      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.avatarSection}>
          <Pressable style={styles.avatarContainer} onPress={handlePickImage}>
            <Avatar name={user?.name || 'User'} uri={avatarUri || user?.avatar} size={100} />
            <View style={styles.cameraBadge}>
              <Camera size={20} color="#FFF" />
            </View>
          </Pressable>
          <AppText variant="muted" style={styles.avatarHint}>
            Tap to change profile photo
          </AppText>
        </View>

        <View style={styles.form}>
          <View style={styles.inputGroup}>
            <View style={styles.labelRow}>
              <User size={16} color={Colors.accent} />
              <AppText variant="label" style={styles.label}>Name</AppText>
            </View>
            <TextInput
              value={name}
              onChangeText={setName}
              placeholder="Your name"
              placeholderTextColor={Colors.muted}
              style={styles.input}
            />
            <AppText variant="caption" style={styles.helperText}>
              This is not a username. This name will be visible to your contacts.
            </AppText>
          </View>

          <View style={styles.divider} />

          <View style={styles.inputGroup}>
            <View style={styles.labelRow}>
              <Info size={16} color={Colors.accent} />
              <AppText variant="label" style={styles.label}>About</AppText>
            </View>
            <TextInput
              value={status}
              onChangeText={setStatus}
              placeholder="About yourself"
              placeholderTextColor={Colors.muted}
              style={styles.input}
              maxLength={140}
            />
          </View>
        </View>

        <View style={styles.infoSection}>
          <View style={styles.infoRow}>
            <AppText variant="muted">Phone Number</AppText>
            <AppText style={styles.phoneText}>{user?.phone}</AppText>
          </View>
        </View>
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: {
    paddingBottom: 40,
  },
  saveBtn: {
    color: Colors.accent,
    fontWeight: '800',
    fontSize: 16,
    paddingHorizontal: 8,
  },
  avatarSection: {
    alignItems: 'center',
    paddingVertical: Spacing.xxl,
  },
  avatarContainer: {
    position: 'relative',
  },
  cameraBadge: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    backgroundColor: Colors.accent,
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 4,
    borderColor: Colors.bg,
  },
  avatarHint: {
    marginTop: Spacing.md,
    fontSize: 13,
  },
  form: {
    backgroundColor: Colors.surface,
    marginHorizontal: Spacing.lg,
    borderRadius: 24,
    padding: Spacing.lg,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  inputGroup: {
    paddingVertical: Spacing.sm,
  },
  labelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: Spacing.xs,
  },
  label: {
    fontSize: 13,
    color: Colors.accent,
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  input: {
    color: Colors.text,
    fontSize: 17,
    fontWeight: '600',
    paddingVertical: Spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  helperText: {
    marginTop: Spacing.sm,
    lineHeight: 18,
    opacity: 0.8,
  },
  divider: {
    height: Spacing.lg,
  },
  infoSection: {
    marginTop: Spacing.xl,
    paddingHorizontal: Spacing.xxl,
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: Spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  phoneText: {
    fontWeight: '700',
    opacity: 0.6,
  },
});
