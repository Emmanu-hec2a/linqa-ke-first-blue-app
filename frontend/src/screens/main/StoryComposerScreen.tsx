import React, { useState } from 'react';
import {
  Image,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  StyleSheet,
  TextInput,
  View,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { Camera, Send, X } from 'lucide-react-native';
import { useNavigation } from '@react-navigation/native';
import * as ImagePicker from 'expo-image-picker';

import { storiesAPI } from '../../api';
import { Colors, Spacing } from '../../constants';
import { AppText, Screen } from '../../components';

export function StoryComposerScreen() {
  const navigation = useNavigation<any>();
  const [mediaUri, setMediaUri] = useState<string | null>(null);
  const [caption, setCaption] = useState('');
  const [posting, setPosting] = useState(false);

  const handlePickMedia = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('Permission needed', 'We need access to your gallery to post stories.');
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.All,
      allowsEditing: true,
      quality: 0.8,
    });

    if (!result.canceled && result.assets[0].uri) {
      setMediaUri(result.assets[0].uri);
    }
  };

  const handlePost = async () => {
    if (!mediaUri) {
      Alert.alert('Select media', 'Please select a photo or video for your story.');
      return;
    }

    setPosting(true);
    try {
      const formData = new FormData();
      formData.append('caption', caption.trim());

      const uriParts = mediaUri.split('.');
      const fileType = uriParts[uriParts.length - 1];
      const isVideo = fileType.toLowerCase() === 'mp4' || fileType.toLowerCase() === 'mov';

      formData.append('media', {
        uri: mediaUri,
        name: `story_${Date.now()}.${fileType}`,
        type: isVideo ? `video/${fileType}` : `image/${fileType}`,
      } as any);

      await storiesAPI.createStory(formData);
      Alert.alert('Shared!', 'Your moment has been added to stories.');
      navigation.goBack();
    } catch (error: any) {
      console.error('[ERROR] Post story failed:', error);
      Alert.alert('Error', 'Could not post story. Please try again.');
    } finally {
      setPosting(false);
    }
  };

  if (!mediaUri) {
    return (
      <Screen style={styles.darkBg}>
        <View style={styles.header}>
          <Pressable onPress={() => navigation.goBack()} style={styles.closeBtn}>
            <X color="#FFF" size={28} />
          </Pressable>
        </View>

        <View style={styles.pickerContent}>
          <Pressable style={styles.pickerCircle} onPress={handlePickMedia}>
            <Camera color={Colors.accent} size={40} />
            <AppText style={styles.pickerText}>Add Moment</AppText>
          </Pressable>
          <AppText variant="muted" style={styles.pickerHint}>
            Share a photo, video, or just what's on your mind
          </AppText>
        </View>
      </Screen>
    );
  }

  return (
    <Screen style={styles.darkBg}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.container}
      >
        <Image source={{ uri: mediaUri }} style={styles.preview} resizeMode="cover" />

        <View style={styles.overlay}>
          <View style={styles.topActions}>
            <Pressable onPress={() => setMediaUri(null)} style={styles.actionBtn}>
              <X color="#FFF" size={28} />
            </Pressable>
          </View>

          <View style={styles.bottomActions}>
            <View style={styles.captionContainer}>
              <TextInput
                value={caption}
                onChangeText={setCaption}
                placeholder="Add a caption..."
                placeholderTextColor="rgba(255,255,255,0.6)"
                style={styles.captionInput}
                multiline
              />
              <Pressable
                onPress={handlePost}
                disabled={posting}
                style={[styles.sendBtn, posting && { opacity: 0.7 }]}
              >
                {posting ? (
                  <ActivityIndicator color={Colors.bg} size="small" />
                ) : (
                  <Send color={Colors.bg} size={24} />
                )}
              </Pressable>
            </View>
          </View>
        </View>
      </KeyboardAvoidingView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  darkBg: {
    backgroundColor: '#000',
  },
  container: {
    flex: 1,
  },
  header: {
    padding: Spacing.lg,
  },
  closeBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255,255,255,0.1)',
  },
  pickerContent: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingBottom: 100,
  },
  pickerCircle: {
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: 'rgba(255,255,255,0.05)',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: Colors.accent,
    gap: 12,
  },
  pickerText: {
    color: Colors.accent,
    fontWeight: '800',
    fontSize: 16,
  },
  pickerHint: {
    marginTop: 20,
    textAlign: 'center',
    maxWidth: '70%',
  },
  preview: {
    ...StyleSheet.absoluteFillObject,
  },
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.1)',
    justifyContent: 'space-between',
  },
  topActions: {
    padding: Spacing.lg,
    paddingTop: Platform.OS === 'ios' ? 60 : 40,
  },
  actionBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(0,0,0,0.3)',
  },
  bottomActions: {
    padding: Spacing.lg,
    paddingBottom: 40,
  },
  captionContainer: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    backgroundColor: 'rgba(0,0,0,0.4)',
    borderRadius: 28,
    paddingHorizontal: 16,
    paddingVertical: 12,
    gap: 12,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.2)',
  },
  captionInput: {
    flex: 1,
    color: '#FFF',
    fontSize: 16,
    maxHeight: 100,
  },
  sendBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: Colors.accent,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
