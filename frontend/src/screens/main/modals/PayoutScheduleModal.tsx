import React, { useEffect, useState } from 'react';
import {
  Modal,
  View,
  StyleSheet,
  ScrollView,
  ActivityIndicator,
  FlatList,
} from 'react-native';
import { X, Calendar, User } from 'lucide-react-native';
import { AppText, IconButton } from '../../../components';
import { Spacing, useColors } from '../../../constants';
import client from '../../../api/client';
import { API_CONFIG } from '../../../constants';

interface PayoutScheduleModalProps {
  visible: boolean;
  onClose: () => void;
}

interface PayoutItem {
  id: string;
  member_name: string;
  amount: number;
  scheduled_date: string;
  status: 'pending' | 'completed' | 'upcoming';
  chama_name: string;
}

export function PayoutScheduleModal({
  visible,
  onClose,
}: PayoutScheduleModalProps) {
  const Colors = useColors();
  const [payouts, setPayouts] = useState<PayoutItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (visible) {
      fetchPayoutSchedule();
    }
  }, [visible]);

  const fetchPayoutSchedule = async () => {
    try {
      setLoading(true);
      setError(null);

      const response = await client.get(
        `${API_CONFIG.ENDPOINTS.CHAMAS}/payouts/`
      );

      setPayouts(response.data?.data || []);
    } catch (err: any) {
      setError(err.message || 'Failed to load payout schedule');
      console.error('Error fetching payouts:', err);
    } finally {
      setLoading(false);
    }
  };

  const styles = createStyles(Colors);

  const renderPayoutItem = ({ item }: { item: PayoutItem }) => (
    <View style={styles.payoutItem}>
      <View style={styles.payoutHeader}>
        <View>
          <AppText style={styles.payoutMemberName}>{item.member_name}</AppText>
          <AppText variant="muted" style={styles.payoutChamaName}>
            {item.chama_name}
          </AppText>
        </View>
        <View style={[styles.statusBadge, styles[`status_${item.status}`]]}>
          <AppText style={styles.statusText}>{item.status}</AppText>
        </View>
      </View>
      <View style={styles.payoutFooter}>
        <View style={styles.dateRow}>
          <Calendar size={14} color={Colors.muted} />
          <AppText variant="muted" style={styles.dateText}>
            {new Date(item.scheduled_date).toLocaleDateString('en-KE')}
          </AppText>
        </View>
        <AppText style={styles.amountText}>
          {formatKes(item.amount)}
        </AppText>
      </View>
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
            <AppText style={styles.title}>Payout Schedule</AppText>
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
          ) : payouts.length > 0 ? (
            <FlatList
              data={payouts}
              renderItem={renderPayoutItem}
              keyExtractor={item => item.id}
              contentContainerStyle={styles.listContent}
              scrollEnabled
              showsVerticalScrollIndicator={false}
            />
          ) : (
            <View style={styles.centerContent}>
              <AppText variant="muted">No scheduled payouts</AppText>
            </View>
          )}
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
    payoutItem: {
      backgroundColor: Colors.surface,
      padding: Spacing.lg,
      borderRadius: 16,
      borderWidth: 1,
      borderColor: Colors.border,
      gap: Spacing.md,
    },
    payoutHeader: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'flex-start',
    },
    payoutMemberName: {
      fontSize: 15,
      fontWeight: '800',
      color: Colors.text,
    },
    payoutChamaName: {
      fontSize: 12,
      marginTop: 2,
    },
    statusBadge: {
      paddingHorizontal: 10,
      paddingVertical: 4,
      borderRadius: 12,
    },
    status_pending: {
      backgroundColor: '#FFA500',
      opacity: 0.2,
    },
    status_completed: {
      backgroundColor: Colors.accent,
      opacity: 0.2,
    },
    status_upcoming: {
      backgroundColor: Colors.accent,
      opacity: 0.15,
    },
    statusText: {
      fontSize: 10,
      fontWeight: '700',
      color: Colors.accent,
      textTransform: 'capitalize',
    },
    payoutFooter: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
    },
    dateRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 6,
    },
    dateText: {
      fontSize: 12,
    },
    amountText: {
      fontSize: 14,
      fontWeight: '800',
      color: Colors.accent,
    },
    errorText: {
      fontSize: 14,
      color: Colors.muted,
      textAlign: 'center',
    },
  });
