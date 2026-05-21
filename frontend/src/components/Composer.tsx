import React, { useState } from 'react';
import { Pressable, StyleSheet, TextInput, View } from 'react-native';
import { Banknote, Mic, Paperclip, Send, X } from 'lucide-react-native';

import { Colors, Spacing } from '../constants';
import { IconButton } from './IconButton';
import { AppText } from './AppText';

interface ComposerProps {
  onSend: (text: string) => Promise<void> | void;
  onOpenPayments?: () => void;
  replyingTo?: { name: string; text: string } | null;
  onCancelReply?: () => void;
  onTypingStart?: () => void;
  onTypingStop?: () => void;
}

export function Composer({ onSend, onOpenPayments, replyingTo, onCancelReply, onTypingStart, onTypingStop }: ComposerProps) {
  const [text, setText] = useState('');
  const typingTimeoutRef = React.useRef<any>(null);

  const submit = async () => {
    const trimmed = text.trim();
    if (!trimmed) return;
    setText('');
    if (onTypingStop) onTypingStop();
    await onSend(trimmed);
  };

  const handleChangeText = (val: string) => {
    const wasEmpty = text.trim().length === 0;
    const isEmpty = val.trim().length === 0;

    setText(val);

    if (wasEmpty && !isEmpty && onTypingStart) {
      onTypingStart();
    } else if (!wasEmpty && isEmpty && onTypingStop) {
      onTypingStop();
    }

    if (typingTimeoutRef.current) clearTimeout(typingTimeoutRef.current);
    typingTimeoutRef.current = setTimeout(() => {
      if (onTypingStop) onTypingStop();
    }, 3000);
  };

  return (
    <View style={styles.outer}>
      {replyingTo && (
        <View style={styles.replyPreview}>
          <View style={styles.replyBar} />
          <View style={styles.replyContent}>
            <AppText variant="label" style={styles.replyName}>{replyingTo.name}</AppText>
            <AppText numberOfLines={1} style={styles.replyText}>{replyingTo.text}</AppText>
          </View>
          <Pressable onPress={onCancelReply} style={styles.closeReply}>
            <X size={18} color={Colors.muted} />
          </Pressable>
        </View>
      )}
      <View style={styles.wrap}>
        <IconButton icon={Paperclip} variant="ghost" color={Colors.muted} size={22} />
        <Pressable
          accessibilityRole="button"
          onPress={onOpenPayments}
          style={({ pressed }) => [styles.kesButton, pressed && styles.pressed]}
        >
          <Banknote size={17} color={Colors.mpesa} strokeWidth={2.4} />
          <AppText style={styles.kesText}>KES</AppText>
        </Pressable>
        <TextInput
          value={text}
          onChangeText={handleChangeText}
          multiline
          placeholder="Message..."
          placeholderTextColor={Colors.muted}
          style={styles.input}
        />
        <Pressable
          accessibilityRole="button"
          onPress={text.trim() ? submit : undefined}
          style={({ pressed }) => [
            styles.send,
            pressed && { transform: [{ scale: 0.92 }], opacity: 0.8 }
          ]}
        >
          {text.trim() ? (
            <Send color={Colors.bg} size={20} strokeWidth={3} />
          ) : (
            <Mic color={Colors.bg} size={20} strokeWidth={3} />
          )}
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  outer: {
    padding: Spacing.md,
    backgroundColor: Colors.bg,
    borderTopWidth: 1,
    borderTopColor: Colors.border,
  },
  wrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    backgroundColor: Colors.surface,
    borderRadius: 28,
    paddingLeft: Spacing.sm,
    paddingRight: Spacing.xs,
    paddingVertical: Spacing.xs,
    borderWidth: 1.5,
    borderColor: Colors.border,
  },
  input: {
    flex: 1,
    minHeight: 44,
    maxHeight: 120,
    color: Colors.text,
    paddingHorizontal: Spacing.sm,
    paddingVertical: 10,
    fontSize: 16,
    fontWeight: '500',
  },
  kesButton: {
    height: 36,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    borderRadius: 18,
    backgroundColor: Colors.mpesaDim,
    paddingHorizontal: Spacing.sm,
    borderWidth: 1,
    borderColor: 'rgba(245,130,13,0.34)',
  },
  kesText: {
    color: Colors.mpesa,
    fontSize: 12,
    lineHeight: 15,
    fontWeight: '900',
  },
  pressed: {
    opacity: 0.75,
    transform: [{ scale: 0.98 }],
  },
  send: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.accent,
    shadowColor: Colors.accent,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 4,
  },
  replyPreview: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingBottom: Spacing.sm,
    paddingHorizontal: Spacing.sm,
  },
  replyBar: {
    width: 3,
    height: '80%',
    backgroundColor: Colors.accent,
    borderRadius: 2,
    marginRight: Spacing.sm,
  },
  replyContent: {
    flex: 1,
  },
  replyName: {
    color: Colors.accent,
    fontSize: 13,
  },
  replyText: {
    color: Colors.muted,
    fontSize: 13,
  },
  closeReply: {
    padding: 4,
  },
});
