import React, { useState, useEffect, useRef } from 'react';
import {
  Animated,
  Dimensions,
  Image,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  StatusBar,
  StyleSheet,
  TextInput,
  View,
} from 'react-native';
import { X, Smile, Send } from 'lucide-react-native';
import { useNavigation, useRoute } from '@react-navigation/native';
import { AppText, Avatar } from '../../components';
import { Colors, Spacing } from '../../constants';
import { formatMessageTime } from '../../utils';

const { width, height } = Dimensions.get('window');
const STORY_DURATION = 5000;

interface StorySegment {
  id: string;
  url: string;
  type: 'image' | 'video';
}

const MOCK_STORY: StorySegment[] = [
  { id: '1', url: 'https://picsum.photos/seed/1/800/1600', type: 'image' },
  { id: '2', url: 'https://picsum.photos/seed/2/800/1600', type: 'image' },
  { id: '3', url: 'https://picsum.photos/seed/3/800/1600', type: 'image' },
];

export function StoryViewerScreen() {
  const navigation = useNavigation();
  const route = useRoute<any>();
  const storyData = route.params?.story;

  const [currentIndex, setCurrentIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [isReplying, setIsReplying] = useState(false);
  const progress = useRef(new Animated.Value(0)).current;
  const progressValue = useRef(0);

  // Use passed story data or fallback to single segment mock
  const segments: StorySegment[] = storyData
    ? [{ id: storyData.id, url: storyData.media_url, type: 'image' }]
    : [
        { id: '1', url: 'https://picsum.photos/seed/1/800/1600', type: 'image' },
        { id: '2', url: 'https://picsum.photos/seed/2/800/1600', type: 'image' },
        { id: '3', url: 'https://picsum.photos/seed/3/800/1600', type: 'image' },
      ];

  const user = storyData?.user || { name: 'Sarah Chen' };

  useEffect(() => {
    const listenerId = progress.addListener(({ value }) => {
      progressValue.current = value;
    });
    return () => progress.removeListener(listenerId);
  }, []);

  const startProgress = (startFrom = 0) => {
    progress.setValue(startFrom);
    const remainingDuration = STORY_DURATION * (1 - startFrom);

    Animated.timing(progress, {
      toValue: 1,
      duration: remainingDuration,
      useNativeDriver: false,
    }).start(({ finished }) => {
      if (finished) {
        handleNext();
      }
    });
  };

  const handleNext = () => {
    if (currentIndex < segments.length - 1) {
      setCurrentIndex(prev => prev + 1);
      progressValue.current = 0;
    } else {
      navigation.goBack();
    }
  };

  const handlePrev = () => {
    if (currentIndex > 0) {
      setCurrentIndex(prev => prev - 1);
      progressValue.current = 0;
    } else {
      // Restart current first segment
      progress.setValue(0);
      progressValue.current = 0;
      if (!paused && !isReplying) startProgress(0);
    }
  };

  useEffect(() => {
    if (!paused && !isReplying) {
      startProgress(progressValue.current);
    } else {
      progress.stopAnimation();
    }
    return () => progress.stopAnimation();
  }, [currentIndex, paused, isReplying]);

  const handlePressIn = () => setPaused(true);
  const handlePressOut = () => setPaused(false);

  const handleScreenTouch = (event: any) => {
    const touchX = event.nativeEvent.locationX;
    if (touchX < width * 0.3) {
      handlePrev();
    } else {
      handleNext();
    }
  };

  return (
    <View style={styles.container}>
      <StatusBar hidden />
      <View style={styles.mediaContainer}>
        <Image
          source={{ uri: segments[currentIndex].url }}
          style={styles.media}
          resizeMode="cover"
        />
      </View>

      <View style={styles.overlay}>
        {/* Progress Bars */}
        <View style={styles.progressContainer}>
          {segments.map((_, index) => (
            <View key={index} style={styles.progressBarBg}>
              <Animated.View
                style={[
                  styles.progressBarFill,
                  {
                    width:
                      index < currentIndex
                        ? '100%'
                        : index === currentIndex
                        ? progress.interpolate({
                            inputRange: [0, 1],
                            outputRange: ['0%', '100%'],
                          })
                        : '0%',
                  },
                ]}
              />
            </View>
          ))}
        </View>

        {/* Header Info */}
        <View style={styles.header}>
          <View style={styles.userInfo}>
            <View style={styles.squircle}>
              <Avatar name={user.name} uri={user.avatar} size={36} />
            </View>
            <View style={styles.userText}>
              <AppText style={styles.userName}>{user.name}</AppText>
              <AppText style={styles.timestamp}>{storyData ? formatMessageTime(storyData.created_at) : 'Just now'}</AppText>
            </View>
          </View>
          <Pressable onPress={() => navigation.goBack()} style={styles.closeButton}>
            <X color="#FFF" size={24} />
          </Pressable>
        </View>

        {/* Interactive Zones */}
        <Pressable
          onLongPress={handlePressIn}
          onPressOut={handlePressOut}
          onPress={handleScreenTouch}
          style={styles.touchZones}
        />

        {/* Footer Reply Bar */}
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
          style={styles.footer}
        >
          <View style={styles.reactionTray}>
            {['❤️', '🙌', '🔥', '👏', '😂', '😮'].map((emoji) => (
              <Pressable key={emoji} style={styles.emojiButton}>
                <AppText style={styles.emojiText}>{emoji}</AppText>
              </Pressable>
            ))}
          </View>
          <View style={styles.replyContainer}>
            <View style={styles.inputWrap}>
              <Smile size={22} color={Colors.muted} />
              <TextInput
                placeholder="Reply..."
                placeholderTextColor={Colors.muted}
                style={styles.input}
                onFocus={() => setIsReplying(true)}
                onBlur={() => setIsReplying(false)}
              />
            </View>
            <Pressable style={styles.sendButton} onPress={() => navigation.goBack()}>
              <Send size={20} color="#FFF" />
            </Pressable>
          </View>
        </KeyboardAvoidingView>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0B141A',
  },
  mediaContainer: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: '#0B141A',
  },
  media: {
    flex: 1,
    width: '100%',
    height: '100%',
  },
  overlay: {
    flex: 1,
    paddingTop: Platform.OS === 'ios' ? 50 : 20,
  },
  progressContainer: {
    flexDirection: 'row',
    paddingHorizontal: 10,
    gap: 4,
    height: 3,
    marginBottom: 16,
  },
  progressBarBg: {
    flex: 1,
    height: '100%',
    backgroundColor: 'rgba(255, 255, 255, 0.3)',
    borderRadius: 2,
    overflow: 'hidden',
  },
  progressBarFill: {
    height: '100%',
    backgroundColor: '#20DF7F',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
  },
  userInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  squircle: {
    width: 40,
    height: 40,
    borderRadius: 12, // WhatsApp style squircle
    backgroundColor: Colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  userName: {
    color: '#FFF',
    fontSize: 15,
    fontWeight: '700',
  },
  userText: {
    justifyContent: 'center',
  },
  timestamp: {
    color: 'rgba(255, 255, 255, 0.6)',
    fontSize: 12,
    marginTop: -2,
  },
  closeButton: {
    padding: 8,
  },
  touchZones: {
    flex: 1,
    width: '100%',
  },
  footer: {
    paddingBottom: Platform.OS === 'ios' ? 30 : 15,
    paddingHorizontal: 16,
  },
  reactionTray: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginBottom: 16,
    backgroundColor: 'rgba(0,0,0,0.4)',
    paddingVertical: 10,
    borderRadius: 24,
  },
  emojiButton: {
    padding: 4,
  },
  emojiText: {
    fontSize: 24,
  },
  replyContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  inputWrap: {
    flex: 1,
    height: 48,
    backgroundColor: 'rgba(20, 25, 39, 0.9)',
    borderRadius: 24,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.1)',
  },
  input: {
    flex: 1,
    color: '#FFF',
    marginLeft: 10,
    fontSize: 15,
  },
  sendButton: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#20DF7F',
    alignItems: 'center',
    justifyContent: 'center',
  },
});
