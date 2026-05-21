import React, { useState } from 'react';
import { KeyboardAvoidingView, Platform, Pressable, TextInput, View, StatusBar, ActivityIndicator, Alert } from 'react-native';
import { User, Camera } from 'lucide-react-native';
import * as ImagePicker from 'expo-image-picker';

import { usersAPI } from '../../api';
import { AppText, Screen, Avatar } from '../../components';
import { Colors } from '../../constants';
import { useAuthStore } from '../../store';
import { authStyles } from './styles';

export function ProfileSetupScreen() {
  const currentUser = useAuthStore((state) => state.user);
  const setUser = useAuthStore((state) => state.setUser);
  const [name, setName] = useState(currentUser?.name || '');
  const [avatarUri, setAvatarUri] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const handlePickImage = async () => {
    const { status: permissionStatus } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (permissionStatus !== 'granted') {
      Alert.alert('Permission Denied', 'We need access to your photos to set a profile picture.');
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

  const save = async () => {
    if (name.trim().length < 2) {
      setError('Use at least 2 characters');
      return;
    }
    setSaving(true);
    setError(null);
    try {
      let data: any;

      if (avatarUri) {
        const formData = new FormData();
        formData.append('name', name.trim());

        const uriParts = avatarUri.split('.');
        const fileType = uriParts[uriParts.length - 1];

        formData.append('avatar', {
          uri: avatarUri,
          name: `setup_avatar_${currentUser?.id || 'new'}.${fileType}`,
          type: `image/${fileType}`,
        } as any);

        data = formData;
      } else {
        data = { name: name.trim() };
      }

      const response = await usersAPI.updateProfile(data);
      setUser(response.data);
    } catch (saveError: any) {
      console.error('[ERROR] Profile setup failed:', saveError);
      setError('Could not save profile');
    } finally {
      setSaving(false);
    }
  };

  return (
    <Screen>
      <StatusBar barStyle="light-content" />
      <View style={authStyles.decorationContainer} pointerEvents="none">
        <View style={authStyles.blob1} />
        <View style={authStyles.blob2} />
      </View>

      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={authStyles.content}
      >
        <View style={authStyles.header}>
          <AppText variant="title" style={authStyles.title}>
            Your profile
          </AppText>
          <AppText variant="muted" style={authStyles.body}>
            Choose the name people will see in chats, calls, and stories.
          </AppText>

          <Pressable
            onPress={handlePickImage}
            style={({ pressed }) => [
              authStyles.avatarContainer,
              pressed && { opacity: 0.8, transform: [{ scale: 0.98 }] }
            ]}
          >
            <View style={authStyles.avatarPlaceholder}>
              {avatarUri || currentUser?.avatar ? (
                <Avatar name={name || 'User'} uri={avatarUri || currentUser?.avatar} size={100} />
              ) : (
                <User size={50} color={Colors.muted} />
              )}
            </View>
            <View style={authStyles.cameraBadge}>
              <Camera size={18} color={Colors.bg} />
            </View>
          </Pressable>
        </View>

        <View style={authStyles.form}>
          <View style={authStyles.inputContainer}>
            <User size={20} color={Colors.accent} />
            <TextInput
              value={name}
              onChangeText={setName}
              placeholder="Your name"
              placeholderTextColor={Colors.muted}
              style={authStyles.input}
              autoFocus
            />
          </View>

          {error ? <AppText style={authStyles.error}>{error}</AppText> : null}

          <Pressable
            accessibilityRole="button"
            onPress={save}
            disabled={saving}
            style={({ pressed }) => [
              authStyles.button,
              (saving || pressed) && { opacity: 0.8 },
              pressed && { transform: [{ scale: 0.98 }] }
            ]}
          >
            <AppText variant="label" style={authStyles.buttonText}>
              {saving ? 'Saving...' : 'Finish'}
            </AppText>
          </Pressable>
        </View>

        <View style={authStyles.footer}>
          <AppText style={authStyles.footerText}>
            You can change this anytime in settings.
          </AppText>
        </View>
      </KeyboardAvoidingView>
    </Screen>
  );
}
