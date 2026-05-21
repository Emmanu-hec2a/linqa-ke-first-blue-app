import React, { useEffect, useState } from 'react';
import {
  Modal,
  View,
  StyleSheet,
  ScrollView,
  Pressable,
  ActivityIndicator,
  FlatList,
} from 'react-native';
import { X, Check, X as XIcon, Mail } from 'lucide-react-native';
import { AppText, IconButton } from '../../../components';
import { Spacing, useColors } from '../../../constants';
import client from '../../../api/client';
import { API_CONFIG } from '../../../constants';

interface InvitesModalProps {
  visible: boolean;
  onClose: () => void;
  onRefresh?: () => void;
}

interface Invite {
  id: string;
  chama_name: string;
  invited_by_name: string;
  status: 'pending' | 'accepted' | 'declined';
  created_at: string;
  invite_code: string;
}

export function InvitesModal({
  visible,
  onClose,
  onRefresh,
}: InvitesModalProps) {
  const Colors = useColors();
  const [invites, setInvites] = useState<Invite[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [actingOn, setActingOn] = useState<string | null>(null);

  useEffect(() => {
    if (visible) {
      fetchInvites();
    }
  }, [visible]);

  const fetchInvites = async () => {
    try {
      setLoading(true);
      setError(null);

      const response = await client.get(
        `${API_CONFIG.ENDPOINTS.CHAMAS}/invites/`
      );

      setInvites(response.data?.data || []);
    } catch (err: any) {
      setError(err.message || 'Failed to load invites');
      console.error('Error fetching invites:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleAccept = async (inviteId: string, code: string) => {
    try {
      setActingOn(inviteId);
      await client.post(
        `${API_CONFIG.ENDPOINTS.CHAMAS}/invites/${inviteId}/accept/`,
        { invite_code: code }
      );
      setInvites(prev =>
        prev.map(inv =>
          inv.id === inviteId ? { ...inv, status: 'accepted' } : inv
        )
      );
      onRefresh?.();
    } catch (err: any) {
      console.error('Error accepting invite:', err);
    } finally {
      setActingOn(null);
    }
  };

  const handleDecline = async (inviteId: string) => {
    try {
      setActingOn(inviteId);
      await client.post(
        `${API_CONFIG.ENDPOINTS.CHAMAS}/invites/${inviteId}/decline/`
      );
      setInvites(prev =>
        prev.map(inv =>
          inv.id === inviteId ? { ...inv, status: 'declined' } : inv
        )
      );
    } catch (err: any) {
      console.error('Error declining invite:', err);
    } finally {
      setActingOn(null);
    }
  };

  const styles = createStyles(Colors);

  const renderInvite = ({ item }: { item: Invite }) => (
    <View style={styles.inviteCard}>
      <View style={styles.inviteHeader}>
        <View style={styles.inviteInfo}>
          <AppText style={styles.chamaName}>{item.chama_name}</AppText>
          <AppText variant="muted" style={styles.inviteText}>
            Invited by {item.invited_by_name}
          </AppText>
        </View>
        <View
          style={[
            styles.statusBadge,
            item.status === 'pending'
              ? styles.statusPending
              : item.status === 'accepted'
              ? styles.statusAccepted
              : styles.statusDeclined,
          ]}
        >
          <AppText
            style={[
              styles.statusBadgeText,
              item.status === 'pending'
                ? styles.statusPendingText
                : item.status === 'accepted'
                ? styles.statusAcceptedText
                : styles.statusDeclinedText,
            ]}
          >
            {item.status}
          </AppText>
        </View>
      </View>

      {item.status === 'pending' && (
        <View style={styles.actionRow}>
          <Pressable
            style={[styles.actionBtn, styles.acceptBtn]}
            onPress={() => handleAccept(item.id, item.invite_code)}
            disabled={actingOn === item.id}
          >
            {actingOn === item.id ? (
              <ActivityIndicator color={Colors.bg} size="small" />
            ) : (
              <>
                <Check size={16} color={Colors.bg} />
                <AppText style={styles.acceptBtnText}>Accept</AppText>
              </>
            )}
          </Pressable>
          <Pressable
            style={[styles.actionBtn, styles.declineBtn]}
            onPress={() => handleDecline(item.id)}
            disabled={actingOn === item.id}
          >
            {actingOn === item.id ? (
              <ActivityIndicator color={Colors.text} size="small" />
            ) : (
              <>
                <XIcon size={16} color={Colors.text} />
                <AppText style={styles.declineBtnText}>Decline</AppText>
              </>
            )}
          </Pressable>
        </View>
      )}

      <AppText variant="caption" style={styles.dateText}>
        {new Date(item.created_at).toLocaleDateString('en-KE')}
      </AppText>
    </View>
  );

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={onClose}
    >
      <View style={styles.overlay}>
        <View style={styles.container}>
          {/* Header */}
          <View style={styles.header}>
            <AppText style={styles.title}>Invitations</AppText>
            <IconButton icon={X} color={Colors.text} onPress={onClose} />
          </View>

          {loading ? (
            <View style={styles.centerContent}>
              <ActivityIndicator color={Colors.accent} size="large" />
            </View>
          ) : error ? (
            <View style={styles.centerContent}>
              <AppText style={styles.errorText}>{error}</AppText>
            </View>
          ) : invites.length > 0 ? (
            <FlatList
              data={invites}
              renderItem={renderInvite}
              keyExtractor={item => item.id}
              contentContainerStyle={styles.listContent}
              scrollEnabled
              showsVerticalScrollIndicator={false}
            />
          ) : (
            <View style={styles.centerContent}>
              <Mail size={40} color={Colors.muted} style={{ marginBottom: 8 }} />
              <AppText variant="muted">No pending invitations</AppText>
            </View>
          )}
        </View>
      </View>
    </Modal>
  );
}

const createStyles = (Colors: any) =>
  StyleSheet.create({
    overlay: {
      flex: 1,
      backgroundColor: 'rgba(0,0,0,0.5)',
      justifyContent: 'flex-end',
    },
    container: {
      backgroundColor: Colors.bg,
      borderTopLeftRadius: 32,
      borderTopRightRadius: 32,
      maxHeight: '90%',
    },
    header: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      paddingHorizontal: Spacing.lg,
      paddingVertical: Spacing.lg,
      borderBottomWidth: 1,
      borderBottomColor: Colors.border,
    },
    title: {
      fontSize: 20,
      fontWeight: '800',
      color: Colors.text,
      flex: 1,
    },
    listContent: {
      padding: Spacing.lg,
      gap: Spacing.md,
      paddingBottom: Spacing.xl,
    },
    centerContent: {
      flex: 1,
      justifyContent: 'center',
      alignItems: 'center',
      padding: Spacing.xl,
    },
    inviteCard: {
      backgroundColor: Colors.surface,
      padding: Spacing.lg,
      borderRadius: 16,
      borderWidth: 1,
      borderColor: Colors.border,
      gap: Spacing.md,
    },
    inviteHeader: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'flex-start',
      gap: Spacing.md,
    },
    inviteInfo: {
      flex: 1,
    },
    chamaName: {
      fontSize: 15,
      fontWeight: '800',
      color: Colors.text,
    },
    inviteText: {
      fontSize: 12,
      marginTop: 2,
    },
    statusBadge: {
      paddingHorizontal: 10,
      paddingVertical: 4,
      borderRadius: 12,
    },
    statusPending: {
      backgroundColor: '#FFA50030',
    },
    statusAccepted: {
      backgroundColor: Colors.accentDim,
    },
    statusDeclined: {
      backgroundColor: '#FF444430',
    },
    statusBadgeText: {
      fontSize: 10,
      fontWeight: '700',
      textTransform: 'capitalize',
    },
    statusPendingText: {
      color: '#FFA500',
    },
    statusAcceptedText: {
      color: Colors.accent,
    },
    statusDeclinedText: {
      color: '#FF4444',
    },
    actionRow: {
      flexDirection: 'row',
      gap: Spacing.md,
    },
    actionBtn: {
      flex: 1,
      paddingVertical: Spacing.md,
      borderRadius: 12,
      alignItems: 'center',
      justifyContent: 'center',
      flexDirection: 'row',
      gap: 6,
    },
    acceptBtn: {
      backgroundColor: Colors.accent,
    },
    acceptBtnText: {
      color: Colors.bg,
      fontWeight: '700',
      fontSize: 13,
    },
    declineBtn: {
      backgroundColor: Colors.surface2,
      borderWidth: 1,
      borderColor: Colors.border,
    },
    declineBtnText: {
      color: Colors.text,
      fontWeight: '700',
      fontSize: 13,
    },
    dateText: {
      color: Colors.muted,
      fontSize: 10,
    },
    errorText: {
      fontSize: 14,
      color: Colors.muted,
      textAlign: 'center',
    },
  });
