import React, { useEffect, useState } from 'react';
import {
  Modal,
  View,
  StyleSheet,
  ScrollView,
  Pressable,
  ActivityIndicator,
} from 'react-native';
import { X, Users, TrendingUp, Calendar, Share2 } from 'lucide-react-native';
import { AppText, IconButton } from '../../../components';
import { Spacing, useColors } from '../../../constants';
import client from '../../../api/client';
import { API_CONFIG } from '../../../constants';

interface GroupDetailsModalProps {
  visible: boolean;
  groupId: string;
  groupName: string;
  onClose: () => void;
}

interface GroupDetail {
  id: string;
  name: string;
  description: string;
  members_count: number;
  target_amount: number;
  contribution_amount: number;
  frequency: 'weekly' | 'monthly';
  created_at: string;
  current_amount: number;
  next_payout_member?: string;
  next_payout_date?: string;
}

export function GroupDetailsModal({
  visible,
  groupId,
  groupName,
  onClose,
}: GroupDetailsModalProps) {
  const Colors = useColors();
  const [group, setGroup] = useState<GroupDetail | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (visible && groupId) {
      fetchGroupDetails();
    }
  }, [visible, groupId]);

  const fetchGroupDetails = async () => {
    try {
      setLoading(true);
      setError(null);

      const response = await client.get(
        `${API_CONFIG.ENDPOINTS.CHAMAS}/${groupId}/`
      );

      setGroup(response.data?.data || response.data);
    } catch (err: any) {
      setError(err.message || 'Failed to load group details');
      console.error('Error fetching group details:', err);
    } finally {
      setLoading(false);
    }
  };

  const styles = createStyles(Colors);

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
            <AppText style={styles.title}>{groupName}</AppText>
            <IconButton icon={X} color={Colors.text} onPress={onClose} />
          </View>

          {loading ? (
            <View style={styles.centerContent}>
              <ActivityIndicator color={Colors.accent} size="large" />
            </View>
          ) : error ? (
            <View style={styles.centerContent}>
              <AppText style={styles.errorText}>{error}</AppText>
              <Pressable
                style={styles.retryBtn}
                onPress={fetchGroupDetails}
              >
                <AppText style={styles.retryBtnText}>Try Again</AppText>
              </Pressable>
            </View>
          ) : group ? (
            <ScrollView
              contentContainerStyle={styles.content}
              showsVerticalScrollIndicator={false}
            >
              {/* Target Progress */}
              <View style={styles.card}>
                <AppText variant="label" style={styles.cardLabel}>
                  Group Target
                </AppText>
                <AppText style={styles.largeAmount}>
                  {formatKes(group.target_amount)}
                </AppText>
                <View style={styles.progressBar}>
                  <View
                    style={[
                      styles.progressFill,
                      {
                        width: `${Math.max(
                          Math.min((group.current_amount / group.target_amount) * 100, 100),
                          0
                        )}%`,
                      },
                    ]}
                  />
                </View>
                <AppText variant="muted" style={styles.progressText}>
                  {formatKes(group.current_amount)} collected
                  {' ('}
                  {Math.round((group.current_amount / group.target_amount) * 100)}
                  %)
                </AppText>
              </View>

              {/* Member Info */}
              <View style={styles.card}>
                <View style={styles.infoRow}>
                  <Users size={18} color={Colors.accent} />
                  <View style={styles.infoContent}>
                    <AppText variant="muted" style={styles.infoLabel}>
                      Members
                    </AppText>
                    <AppText style={styles.infoValue}>
                      {group.members_count} members
                    </AppText>
                  </View>
                </View>
              </View>

              {/* Contribution Info */}
              <View style={styles.card}>
                <View style={styles.infoRow}>
                  <TrendingUp size={18} color={Colors.accent} />
                  <View style={styles.infoContent}>
                    <AppText variant="muted" style={styles.infoLabel}>
                      Contribution Amount
                    </AppText>
                    <AppText style={styles.infoValue}>
                      {formatKes(group.contribution_amount)} {group.frequency}
                    </AppText>
                  </View>
                </View>
              </View>

              {/* Payout Info */}
              {group.next_payout_date && (
                <View style={styles.card}>
                  <View style={styles.infoRow}>
                    <Calendar size={18} color={Colors.accent} />
                    <View style={styles.infoContent}>
                      <AppText variant="muted" style={styles.infoLabel}>
                        Next Payout
                      </AppText>
                      <AppText style={styles.infoValue}>
                        {group.next_payout_member || 'TBD'} ({group.next_payout_date})
                      </AppText>
                    </View>
                  </View>
                </View>
              )}

              {/* Action Buttons */}
              <View style={styles.buttonGroup}>
                <Pressable style={[styles.btn, styles.primaryBtn]}>
                  <AppText style={styles.primaryBtnText}>
                    Make Contribution
                  </AppText>
                </Pressable>
                <Pressable style={[styles.btn, styles.secondaryBtn]}>
                  <Share2 size={16} color={Colors.accent} />
                  <AppText style={styles.secondaryBtnText}>Share</AppText>
                </Pressable>
              </View>
            </ScrollView>
          ) : null}
        </View>
      </View>
    </Modal>
  );
}

function formatKes(value: number): string {
  if (!value || isNaN(value)) return 'KES 0';
  return `KES ${Math.round(value).toLocaleString('en-KE')}`;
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
      paddingBottom: 20,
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
    content: {
      padding: Spacing.lg,
      gap: Spacing.lg,
      paddingBottom: Spacing.xl,
    },
    centerContent: {
      flex: 1,
      justifyContent: 'center',
      alignItems: 'center',
      padding: Spacing.xl,
    },
    card: {
      backgroundColor: Colors.surface,
      padding: Spacing.lg,
      borderRadius: 16,
      borderWidth: 1,
      borderColor: Colors.border,
      gap: 12,
    },
    cardLabel: {
      fontSize: 10,
      color: Colors.muted,
      textTransform: 'uppercase',
      letterSpacing: 0.5,
    },
    largeAmount: {
      fontSize: 28,
      fontWeight: '900',
      color: Colors.accent,
    },
    progressBar: {
      height: 6,
      backgroundColor: Colors.surface2,
      borderRadius: 3,
      overflow: 'hidden',
    },
    progressFill: {
      height: '100%',
      backgroundColor: Colors.accent,
    },
    progressText: {
      fontSize: 11,
      color: Colors.muted,
    },
    infoRow: {
      flexDirection: 'row',
      alignItems: 'flex-start',
      gap: Spacing.md,
    },
    infoContent: {
      flex: 1,
    },
    infoLabel: {
      fontSize: 11,
      marginBottom: 4,
    },
    infoValue: {
      fontSize: 15,
      fontWeight: '700',
      color: Colors.text,
    },
    buttonGroup: {
      gap: Spacing.md,
    },
    btn: {
      paddingHorizontal: Spacing.lg,
      paddingVertical: Spacing.md,
      borderRadius: 16,
      alignItems: 'center',
      justifyContent: 'center',
      flexDirection: 'row',
      gap: 8,
    },
    primaryBtn: {
      backgroundColor: Colors.accent,
    },
    primaryBtnText: {
      color: Colors.bg,
      fontWeight: '800',
      fontSize: 14,
    },
    secondaryBtn: {
      backgroundColor: Colors.surface,
      borderWidth: 1,
      borderColor: Colors.border,
    },
    secondaryBtnText: {
      color: Colors.accent,
      fontWeight: '700',
      fontSize: 14,
    },
    errorText: {
      fontSize: 14,
      color: Colors.muted,
      textAlign: 'center',
      marginBottom: Spacing.lg,
    },
    retryBtn: {
      backgroundColor: Colors.accent,
      paddingHorizontal: 20,
      paddingVertical: 10,
      borderRadius: 20,
    },
    retryBtnText: {
      color: Colors.bg,
      fontWeight: '800',
      fontSize: 13,
    },
  });
