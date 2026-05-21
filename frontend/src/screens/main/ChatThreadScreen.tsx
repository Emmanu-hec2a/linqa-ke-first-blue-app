import React from 'react';
import { FlatList, Modal, Pressable, StyleSheet, TextInput, View, Alert, TouchableOpacity } from 'react-native';
import { ArrowLeft, Banknote, Check, CheckCheck, Phone, ReceiptText, Reply, Video, X, Trash2, Forward, Info, Heart, ThumbsUp, Smile, Laugh } from 'lucide-react-native';
import type { StackScreenProps } from '@react-navigation/stack';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Swipeable } from 'react-native-gesture-handler';
import { Animated } from 'react-native';

import { conversationsAPI, socketService } from '../../api';
import { AppHeader, AppText, Avatar, Composer, IconButton, Screen } from '../../components';
import { Colors, Spacing } from '../../constants';
import { useAuthStore, useUIStore, useChatStore } from '../../store';
import type { RootStackParamList } from '../../navigation';
import type { Message } from '../../types';
import { formatMessageTime, normalizeMpesaPhone, openMpesaSend } from '../../utils';

type Props = StackScreenProps<RootStackParamList, 'ChatThread'>;

function MessageStatus({ status, mine }: { status: 'sent' | 'delivered' | 'read', mine: boolean }) {
  if (!mine) return null;
  if (status === 'sent') return <Check size={14} color={Colors.muted} />;
  if (status === 'delivered') return <CheckCheck size={14} color={Colors.muted} />;
  return <CheckCheck size={14} color={Colors.accent} />;
}

export function ChatThreadScreen({ navigation, route }: Props) {
  const { conversationId, title, recipientPhone } = route.params;
  const [replyingTo, setReplyingTo] = React.useState<{ name: string; text: string } | null>(null);
  const [paymentSheetOpen, setPaymentSheetOpen] = React.useState(false);
  const [paymentMode, setPaymentMode] = React.useState<'send' | 'request'>('send');
  const [amountText, setAmountText] = React.useState('');
  const [note, setNote] = React.useState('');
  const [phoneText, setPhoneText] = React.useState(recipientPhone || '');
  const [localMessages, setLocalMessages] = React.useState<Message[]>([]);
  const [paymentError, setPaymentError] = React.useState<string | null>(null);
  const [selectedMessage, setSelectedMessage] = React.useState<Message | null>(null);
  const [optionsVisible, setOptionsVisible] = React.useState(false);
  const [reactionsVisible, setOptionsReactionsVisible] = React.useState(false);
  const [reactionPos, setReactionPos] = React.useState({ x: 0, y: 0 });

  const lastTap = React.useRef<number>(0);
  const user = useAuthStore((state) => state.user);
  const fontSize = useUIStore((state) => state.fontSize);
  const chatWallpaper = useUIStore((state) => state.chatWallpaper);
  const typingUsers = useChatStore((state) => state.typingUsers.get(conversationId) || []);
  const isPeerTyping = typingUsers.length > 0;

  const queryClient = useQueryClient();
  const { data } = useQuery({
    queryKey: ['messages', conversationId],
    queryFn: () => conversationsAPI.getMessages(conversationId),
  });

  React.useEffect(() => {
    // Connect to socket and listen for this thread
    const unsubscribe = socketService.addListener((data) => {
      if (data.type === 'new_message' && data.conversation_id === conversationId) {
        queryClient.invalidateQueries({ queryKey: ['messages', conversationId] });
      }
    });

    // Mark current thread messages as read
    socketService.send('mark_read', { conversation_id: conversationId });

    return () => unsubscribe();
  }, [conversationId]);

  const handleTypingStart = () => {
    socketService.send('typing_start', { conversation_id: conversationId });
  };

  const handleTypingStop = () => {
    socketService.send('typing_stop', { conversation_id: conversationId });
  };

  // Test Mock Data for Threads
  const MOCK_MESSAGES: Record<string, Message[]> = {
    'mock-1': [
      {
        id: 'm1-3',
        sender: { id: 'user-brian', name: 'Brian Mwangi', phone: '+254712345678', status_text: '' },
        type: 'text',
        text: 'Are we still meeting at Westlands today?',
        status: 'read',
        is_deleted: false,
        created_at: new Date(Date.now() - 300000).toISOString(),
      },
      {
        id: 'm1-2',
        sender: { id: user?.id || 'me', name: 'You', phone: '', status_text: '' },
        type: 'text',
        text: 'Yeah, I should be there by 5 PM.',
        status: 'read',
        is_deleted: false,
        created_at: new Date(Date.now() - 600000).toISOString(),
      },
      {
        id: 'm1-1',
        sender: { id: 'user-brian', name: 'Brian Mwangi', phone: '+254712345678', status_text: '' },
        type: 'text',
        text: 'Hey! How is it going?',
        status: 'read',
        is_deleted: false,
        created_at: new Date(Date.now() - 900000).toISOString(),
      }
    ],
    'mock-2': [
      {
        id: 'm2-2',
        sender: { id: user?.id || 'me', name: 'You', phone: '', status_text: '' },
        type: 'text',
        text: 'The UI looks amazing! Thanks Sarah.',
        status: 'read',
        is_deleted: false,
        created_at: new Date(Date.now() - 3600000).toISOString(),
      },
      {
        id: 'm2-1',
        sender: { id: 'user-sarah', name: 'Sarah Chen', phone: '+254798765432', status_text: '' },
        type: 'text',
        text: 'I just finished the new design system.',
        status: 'read',
        is_deleted: false,
        created_at: new Date(Date.now() - 7200000).toISOString(),
      }
    ],
    'mock-3': [
      {
        id: 'm3-3',
        sender: { id: 'user-kelvin', name: 'Kelvin Kibet', phone: '+254701234567', status_text: '' },
        type: 'text',
        text: 'Did you see the new feature update?',
        status: 'read',
        is_deleted: false,
        created_at: new Date(Date.now() - 1200000).toISOString(),
      },
      {
        id: 'm3-2',
        sender: { id: 'user-kelvin', name: 'Kelvin Kibet', phone: '+254701234567', status_text: '' },
        type: 'text',
        text: 'I just pushed some code to the dev branch.',
        status: 'read',
        is_deleted: false,
        created_at: new Date(Date.now() - 2400000).toISOString(),
      },
      {
        id: 'm3-1',
        sender: { id: user?.id || 'me', name: 'You', phone: '', status_text: '' },
        type: 'text',
        text: 'Working on it now.',
        status: 'sent',
        is_deleted: false,
        created_at: new Date(Date.now() - 3600000).toISOString(),
      }
    ]
  };

  const remoteMessages: Message[] = (data?.data?.length > 0) ? data.data : (MOCK_MESSAGES[conversationId] || []);
  const messages: Message[] = [...localMessages, ...remoteMessages];
  const knownRecipientPhone =
    recipientPhone ||
    remoteMessages.find((message) => message.sender.id !== user?.id && message.sender.phone)?.sender.phone ||
    '';
  const peerPhone = phoneText || knownRecipientPhone;

  const send = async (text: string) => {
    await conversationsAPI.sendMessage(conversationId, { type: 'text', text });
    setReplyingTo(null);
    await queryClient.invalidateQueries({ queryKey: ['messages', conversationId] });
    await queryClient.invalidateQueries({ queryKey: ['conversations'] });
  };

  const addPaymentMessage = (mode: 'send' | 'request', amount: number, phone: string, state: 'handoff' | 'requested') => {
    const paymentId = `mpesa-${Date.now()}`;
    const text =
      mode === 'send'
        ? `Sent KES ${amount.toLocaleString('en-KE')} via M-PESA`
        : `Requested KES ${amount.toLocaleString('en-KE')}${note.trim() ? ` · ${note.trim()}` : ''}`;

    setLocalMessages((current) => [
      {
        id: paymentId,
        sender: { id: user?.id || 'me', name: user?.name || 'You', phone: user?.phone || '', status_text: '' },
        type: 'mpesa',
        text,
        status: 'sent',
        payment: {
          id: paymentId,
          mode,
          amount,
          phone,
          note: note.trim() || undefined,
          state,
        },
        is_deleted: false,
        created_at: new Date().toISOString(),
      },
      ...current,
    ]);
  };

  const submitPayment = async () => {
    const amount = Number(amountText.replace(/[^\d.]/g, ''));
    const phone = normalizeMpesaPhone(peerPhone);

    if (!phone || phone.length < 9) {
      setPaymentError('Enter a valid recipient phone number');
      return;
    }
    if (!amount || amount < 1) {
      setPaymentError('Enter an amount of at least KES 1');
      return;
    }

    setPaymentError(null);
    setPaymentSheetOpen(false);

    if (paymentMode === 'send') {
      await openMpesaSend(phone, amount);
      addPaymentMessage('send', amount, phone, 'handoff');
    } else {
      addPaymentMessage('request', amount, phone, 'requested');
    }

    setAmountText('');
    setNote('');
  };

  const payRequest = async (message: Message) => {
    if (!message.payment) return;
    await openMpesaSend(message.sender.phone || message.payment.phone, message.payment.amount);
    setLocalMessages((current) =>
      current.map((item) =>
        item.id === message.id && item.payment
          ? {
              ...item,
              text: `Paid KES ${item.payment.amount.toLocaleString('en-KE')} via M-PESA`,
              payment: { ...item.payment, state: 'paid' },
            }
          : item
      )
    );
  };

  const renderReplyAction = (progress: Animated.AnimatedInterpolation<number>) => {
    const scale = progress.interpolate({
      inputRange: [0, 1],
      outputRange: [0, 1],
    });
    return (
      <View style={styles.replyAction}>
        <Animated.View style={{ transform: [{ scale }] }}>
          <Reply size={20} color={Colors.accent} strokeWidth={2.5} />
        </Animated.View>
      </View>
    );
  };

  return (
    <Screen edges={['top', 'left', 'right', 'bottom']}>
      <AppHeader
        title={title}
        subtitle={isPeerTyping ? 'Typing...' : 'Tap for contact details'}
        onPressTitle={() => {
          // If we have at least one message, we can grab some profile info
          const peer = messages.find(m => m.sender.id !== user?.id);
          navigation.navigate('ContactDetails', {
            userId: peer?.sender.id || 'unknown',
            name: title,
            avatar: peer?.sender.avatar,
            phone: recipientPhone || peer?.sender.phone || '',
            status: peer?.sender.status_text
          });
        }}
        left={<IconButton icon={ArrowLeft} color={Colors.text} onPress={navigation.goBack} />}
        right={
          <>
            <IconButton icon={Phone} color={Colors.accent} />
            <IconButton icon={Video} color={Colors.accent} />
          </>
        }
      />
      <FlatList
        inverted
        data={messages}
        keyExtractor={(item) => item.id}
        style={[
          styles.messagesList,
          chatWallpaper === 'Deep teal' && styles.deepTealWallpaper,
          chatWallpaper === 'Charcoal' && styles.charcoalWallpaper,
        ]}
        contentContainerStyle={styles.messages}
        renderItem={({ item }) => {
          const mine = item.sender.id === user?.id || item.sender.id === 'me';
          let swipeableRef: any = null;

          const handleSwipeOpen = () => {
            setReplyingTo({ name: item.sender.name, text: item.text });
            // Immediate close to force the bubble to snap back
            if (swipeableRef) {
              swipeableRef.close();
            }
          };

          const handlePress = (event: any) => {
            const now = Date.now();
            const DOUBLE_TAP_DELAY = 300;
            if (now - lastTap.current < DOUBLE_TAP_DELAY) {
              // Double Tap detected
              setReactionPos({ x: event.nativeEvent.pageX, y: event.nativeEvent.pageY });
              setSelectedMessage(item);
              setOptionsReactionsVisible(true);
            }
            lastTap.current = now;
          };

          const handleLongPress = () => {
            setSelectedMessage(item);
            setOptionsVisible(true);
          };

          return (
            <Swipeable
              ref={(ref) => { swipeableRef = ref; }}
              renderLeftActions={mine ? undefined : renderReplyAction}
              renderRightActions={mine ? renderReplyAction : undefined}
              onSwipeableOpen={handleSwipeOpen}
              friction={2}
              enableTrackpadTwoFingerGesture
            >
              <Pressable
                onPress={handlePress}
                onLongPress={handleLongPress}
                delayLongPress={500}
                style={[styles.messageRow, mine ? styles.mineRow : styles.theirRow]}
              >
                {!mine ? <Avatar name={item.sender.name} uri={item.sender.avatar} size={26} /> : null}
                <View style={[styles.bubble, item.type === 'mpesa' && styles.paymentBubble, mine ? styles.mineBubble : styles.theirBubble]}>
                  {item.type === 'mpesa' && item.payment ? (
                    <PaymentCard message={item} mine={mine} onPayNow={() => payRequest(item)} />
                  ) : (
                    <AppText
                      style={[
                        styles.messageText,
                        fontSize === 'small' && styles.messageTextSmall,
                        fontSize === 'large' && styles.messageTextLarge,
                      ]}
                    >
                      {item.text}
                    </AppText>
                  )}
                  <View style={styles.footer}>
                    <AppText variant="caption" style={styles.messageTime}>
                      {formatMessageTime(item.created_at)}
                    </AppText>
                    <MessageStatus status={item.status} mine={mine} />
                  </View>
                </View>
              </Pressable>
            </Swipeable>
          );
        }}
      />
      <Composer
        onSend={send}
        onOpenPayments={() => setPaymentSheetOpen(true)}
        replyingTo={replyingTo}
        onCancelReply={() => setReplyingTo(null)}
        onTypingStart={handleTypingStart}
        onTypingStop={handleTypingStop}
      />
      <Modal
        visible={paymentSheetOpen}
        transparent
        animationType="slide"
        onRequestClose={() => setPaymentSheetOpen(false)}
      >
        <Pressable style={styles.sheetBackdrop} onPress={() => setPaymentSheetOpen(false)} />
        <View style={styles.sheet}>
          <View style={styles.sheetHandle} />
          <View style={styles.sheetHeader}>
            <View>
              <AppText variant="subtitle">M-PESA</AppText>
              <AppText variant="muted">Native app handoff. Mazungumzo never touches money.</AppText>
            </View>
            <IconButton icon={X} color={Colors.muted} onPress={() => setPaymentSheetOpen(false)} />
          </View>

          <View style={styles.modeSwitch}>
            <Pressable
              style={[styles.modeButton, paymentMode === 'send' && styles.modeButtonActive]}
              onPress={() => setPaymentMode('send')}
            >
              <AppText style={[styles.modeText, paymentMode === 'send' && styles.modeTextActive]}>Send money</AppText>
            </Pressable>
            <Pressable
              style={[styles.modeButton, paymentMode === 'request' && styles.modeButtonActive]}
              onPress={() => setPaymentMode('request')}
            >
              <AppText style={[styles.modeText, paymentMode === 'request' && styles.modeTextActive]}>Request</AppText>
            </Pressable>
          </View>

          {!knownRecipientPhone ? (
            <TextInput
              value={phoneText}
              onChangeText={setPhoneText}
              placeholder="Recipient phone e.g. +254712345678"
              placeholderTextColor={Colors.muted}
              keyboardType="phone-pad"
              style={styles.sheetInput}
            />
          ) : null}

          <View style={styles.quickAmounts}>
            {[50, 100, 500, 1000].map((amount) => (
              <Pressable key={amount} style={styles.amountChip} onPress={() => setAmountText(String(amount))}>
                <AppText style={styles.amountChipText}>KES {amount}</AppText>
              </Pressable>
            ))}
          </View>

          <TextInput
            value={amountText}
            onChangeText={setAmountText}
            placeholder="Custom amount"
            placeholderTextColor={Colors.muted}
            keyboardType="numeric"
            style={styles.amountInput}
          />
          {paymentMode === 'request' ? (
            <TextInput
              value={note}
              onChangeText={setNote}
              placeholder="Optional note"
              placeholderTextColor={Colors.muted}
              style={styles.sheetInput}
            />
          ) : null}
          {paymentError ? <AppText style={styles.sheetError}>{paymentError}</AppText> : null}
          <Pressable style={styles.sheetCta} onPress={submitPayment}>
            <Banknote color={Colors.bg} size={20} strokeWidth={2.4} />
            <AppText style={styles.sheetCtaText}>{paymentMode === 'send' ? 'Open M-PESA' : 'Post request'}</AppText>
          </Pressable>
        </View>
      </Modal>
      {/* ── Message Options Modal ── */}
      <Modal
        visible={optionsVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setOptionsVisible(false)}
      >
        <Pressable style={styles.modalOverlay} onPress={() => setOptionsVisible(false)}>
          <View style={styles.optionsMenu}>
            <OptionItem icon={Reply} label="Reply" onPress={() => {
              if (selectedMessage) setReplyingTo({ name: selectedMessage.sender.name, text: selectedMessage.text });
              setOptionsVisible(false);
            }} />
            <OptionItem icon={Forward} label="Forward" onPress={() => setOptionsVisible(false)} />
            <OptionItem icon={Info} label="Message Info" onPress={() => setOptionsVisible(false)} />
            <Divider />
            <OptionItem icon={Trash2} label="Delete" color={Colors.danger} onPress={() => {
              Alert.alert("Delete Message", "Are you sure?");
              setOptionsVisible(false);
            }} />
          </View>
        </Pressable>
      </Modal>

      {/* ── Quick Reactions Modal ── */}
      <Modal
        visible={reactionsVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setOptionsReactionsVisible(false)}
      >
        <Pressable style={styles.modalOverlay} onPress={() => setOptionsReactionsVisible(false)}>
          <View style={[styles.reactionsContainer, { top: Math.max(100, reactionPos.y - 80) }]}>
            {['❤️', '👍', '😂', '😮', '😢', '🙏'].map((emoji) => (
              <TouchableOpacity key={emoji} style={styles.reactionEmoji} onPress={() => setOptionsReactionsVisible(false)}>
                <AppText style={styles.emojiText}>{emoji}</AppText>
              </TouchableOpacity>
            ))}
          </View>
        </Pressable>
      </Modal>
    </Screen>
  );
}

function OptionItem({ icon: Icon, label, color, onPress }: any) {
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [styles.optionRow, pressed && { backgroundColor: Colors.surface2 }]}
    >
      <Icon size={20} color={color || Colors.text} />
      <AppText style={[styles.optionLabel, color ? { color } : {}]}>{label}</AppText>
    </Pressable>
  );
}

function PaymentCard({ message, mine, onPayNow }: { message: Message; mine: boolean; onPayNow: () => void }) {
  const payment = message.payment;
  if (!payment) return null;
  const isRequest = payment.mode === 'request';
  const isPaid = payment.state === 'paid';

  return (
    <View style={styles.paymentCard}>
      <View style={styles.paymentIcon}>
        <ReceiptText size={20} color={Colors.mpesa} strokeWidth={2.4} />
      </View>
      <View style={styles.paymentMain}>
        <AppText style={styles.paymentTitle}>
          {isRequest ? (isPaid ? 'M-PESA request paid' : 'M-PESA request') : 'Sent via M-PESA'}
        </AppText>
        <AppText style={styles.paymentAmount}>KES {payment.amount.toLocaleString('en-KE')}</AppText>
        {payment.note ? (
          <AppText variant="muted" numberOfLines={2} style={styles.paymentNote}>
            {payment.note}
          </AppText>
        ) : null}
        {isRequest && !mine && !isPaid ? (
          <Pressable style={styles.payNowButton} onPress={onPayNow}>
            <AppText style={styles.payNowText}>Pay now</AppText>
          </Pressable>
        ) : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  messages: {
    padding: Spacing.lg,
    paddingBottom: Spacing.xl,
  },
  messagesList: {
    backgroundColor: Colors.bg,
  },
  deepTealWallpaper: {
    backgroundColor: '#071F1C',
  },
  charcoalWallpaper: {
    backgroundColor: '#101214',
  },
  messageRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: Spacing.sm,
    marginBottom: Spacing.md,
  },
  mineRow: {
    justifyContent: 'flex-end',
  },
  theirRow: {
    justifyContent: 'flex-start',
  },
  bubble: {
    maxWidth: '82%',
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.sm + 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 1,
  },
  paymentBubble: {
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.md,
  },
  mineBubble: {
    backgroundColor: Colors.sent,
    borderTopLeftRadius: 18,
    borderTopRightRadius: 18,
    borderBottomLeftRadius: 18,
    borderBottomRightRadius: 4,
  },
  theirBubble: {
    backgroundColor: Colors.recv,
    borderTopLeftRadius: 18,
    borderTopRightRadius: 18,
    borderBottomRightRadius: 18,
    borderBottomLeftRadius: 4,
  },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-end',
    gap: 4,
    marginTop: 2,
  },
  messageText: {
    fontSize: 16,
    lineHeight: 22,
    color: Colors.text,
  },
  messageTextSmall: {
    fontSize: 14,
    lineHeight: 20,
  },
  messageTextLarge: {
    fontSize: 18,
    lineHeight: 25,
  },
  messageTime: {
    color: 'rgba(255,255,255,0.5)',
    fontSize: 11,
    fontWeight: '500',
  },
  replyAction: {
    width: 60,
    justifyContent: 'center',
    alignItems: 'center',
  },
  paymentCard: {
    minWidth: 230,
    flexDirection: 'row',
    gap: Spacing.md,
  },
  paymentIcon: {
    width: 42,
    height: 42,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.mpesaDim,
    borderWidth: 1,
    borderColor: 'rgba(245,130,13,0.28)',
  },
  paymentMain: {
    flex: 1,
    minWidth: 0,
  },
  paymentTitle: {
    fontSize: 13,
    lineHeight: 17,
    fontWeight: '800',
    color: Colors.mpesa,
  },
  paymentAmount: {
    color: Colors.text,
    fontSize: 22,
    lineHeight: 28,
    fontWeight: '900',
    marginTop: 2,
  },
  paymentNote: {
    marginTop: 2,
    fontSize: 12,
    lineHeight: 16,
  },
  payNowButton: {
    alignSelf: 'flex-start',
    marginTop: Spacing.sm,
    borderRadius: 16,
    backgroundColor: Colors.mpesa,
    paddingHorizontal: Spacing.md,
    paddingVertical: 7,
  },
  payNowText: {
    color: Colors.bg,
    fontSize: 12,
    lineHeight: 15,
    fontWeight: '900',
  },
  sheetBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.52)',
  },
  sheet: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: Colors.surface,
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    paddingHorizontal: Spacing.lg,
    paddingTop: Spacing.sm,
    paddingBottom: Spacing.xxl,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  sheetHandle: {
    alignSelf: 'center',
    width: 42,
    height: 4,
    borderRadius: 2,
    backgroundColor: Colors.surface3,
    marginBottom: Spacing.lg,
  },
  sheetHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: Spacing.md,
    marginBottom: Spacing.lg,
  },
  modeSwitch: {
    flexDirection: 'row',
    backgroundColor: Colors.bg,
    borderRadius: 20,
    padding: 4,
    marginBottom: Spacing.lg,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  modeButton: {
    flex: 1,
    height: 40,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  modeButtonActive: {
    backgroundColor: Colors.mpesa,
  },
  modeText: {
    color: Colors.muted,
    fontSize: 13,
    lineHeight: 17,
    fontWeight: '800',
  },
  modeTextActive: {
    color: Colors.bg,
  },
  quickAmounts: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.sm,
    marginBottom: Spacing.md,
  },
  amountChip: {
    borderRadius: 18,
    backgroundColor: Colors.surface2,
    borderWidth: 1,
    borderColor: Colors.border,
    paddingHorizontal: Spacing.md,
    paddingVertical: 8,
  },
  amountChipText: {
    color: Colors.text,
    fontSize: 12,
    lineHeight: 15,
    fontWeight: '800',
  },
  amountInput: {
    height: 54,
    borderRadius: 16,
    backgroundColor: Colors.bg,
    borderWidth: 1,
    borderColor: Colors.border,
    color: Colors.text,
    fontSize: 22,
    fontWeight: '900',
    paddingHorizontal: Spacing.lg,
    marginBottom: Spacing.md,
  },
  sheetInput: {
    height: 50,
    borderRadius: 16,
    backgroundColor: Colors.bg,
    borderWidth: 1,
    borderColor: Colors.border,
    color: Colors.text,
    fontSize: 15,
    paddingHorizontal: Spacing.lg,
    marginBottom: Spacing.md,
  },
  sheetError: {
    color: Colors.danger,
    fontSize: 13,
    lineHeight: 17,
    marginBottom: Spacing.md,
  },
  sheetCta: {
    height: 52,
    borderRadius: 18,
    backgroundColor: Colors.mpesa,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.sm,
  },
  sheetCtaText: {
    color: Colors.bg,
    fontSize: 15,
    lineHeight: 19,
    fontWeight: '900',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.4)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  optionsMenu: {
    width: 250,
    backgroundColor: Colors.surface,
    borderRadius: 20,
    padding: Spacing.sm,
    borderWidth: 1,
    borderColor: Colors.border,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.3,
    shadowRadius: 20,
    elevation: 10,
  },
  optionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: Spacing.md,
    gap: 12,
    borderRadius: 12,
  },
  optionLabel: {
    fontSize: 16,
    fontWeight: '600',
  },
  reactionsContainer: {
    position: 'absolute',
    flexDirection: 'row',
    backgroundColor: Colors.surface,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 30,
    gap: 12,
    borderWidth: 1,
    borderColor: Colors.border,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.3,
    shadowRadius: 20,
    elevation: 10,
  },
  reactionEmoji: {
    padding: 4,
  },
  emojiText: {
    fontSize: 24,
  },
  divider: {
    height: 1,
    backgroundColor: Colors.border,
    marginVertical: 4,
  },
});
