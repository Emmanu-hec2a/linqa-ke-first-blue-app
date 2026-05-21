import React, { useEffect, useState } from 'react';
import {
  Modal,
  View,
  StyleSheet,
  ScrollView,
  ActivityIndicator,
  FlatList,
} from 'react-native';
import { X, User, TrendingUp } from 'lucide-react-native';
import { AppText, IconButton } from '../../../components';
import { Spacing, useColors } from '../../../constants';
import client from '../../../api/client';
import { API_CONFIG } from '../../../constants';

interface GroupLedgerModalProps {
  visible: boolean;
  onClose: () => void;
}

interface Transaction {
  id: string;
  member_name: string;
  amount: number;
  transaction_type: 'contribution' | 'payout' | 'penalty';
  created_at: string;
  description?: string;
}

export function GroupLedgerModal({
  visible,
  onClose,
}: GroupLedgerModalProps) {
  const Colors = useColors();
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (visible) {
      fetchLedger();
    }
  }, [visible]);

  const fetchLedger = async () => {
    try {
      setLoading(true);
      setError(null);

      const response = await client.get(
        `${API_CONFIG.ENDPOINTS.CHAMAS}/ledger/`
      );

      setTransactions(response.data?.data || []);
    } catch (err: any) {
      setError(err.message || 'Failed to load group ledger');
      console.error('Error fetching ledger:', err);
    } finally {
      setLoading(false);
    }
  };

  const styles = createStyles(Colors);

  const getTransactionIcon = (type: string) => {
    switch (type) {
      case 'contribution':
        return '+';
      case 'payout':
        return '-';
      case 'penalty':
        return '!';
      default:
        return '•';
    }
  };

  const getTransactionColor = (type: string) => {
    switch (type) {
      case 'contribution':
        return Colors.accent;
      case 'payout':
        return '#FF6B6B';
      case 'penalty':
        return '#FFA500';
      default:
        return Colors.muted;
    }
  };

  const renderTransaction = ({ item }: { item: Transaction }) => (
    <View style={styles.transactionItem}>
      <View style={[styles.typeIcon, { backgroundColor: getTransactionColor(item.transaction_type) + '20' }]}>
        <AppText style={[styles.typeIconText, { color: getTransactionColor(item.transaction_type) }]}>
          {getTransactionIcon(item.transaction_type)}
        </AppText>
      </View>
      <View style={styles.transactionMain}>
        <AppText style={styles.memberName}>{item.member_name}</AppText>
        <AppText variant="muted" style={styles.description}>
          {item.description || item.transaction_type.charAt(0).toUpperCase() + item.transaction_type.slice(1)}
        </AppText>
      </View>
      <View style={styles.transactionRight}>
        <AppText
          style={[
            styles.amount,
            {
              color: item.transaction_type === 'payout' ? '#FF6B6B' : Colors.accent,
            },
          ]}
        >
          {item.transaction_type === 'payout' ? '-' : '+'}
          {formatKes(item.amount)}
        </AppText>
        <AppText variant="caption" style={styles.date}>
          {new Date(item.created_at).toLocaleDateString('en-KE')}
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
            <AppText style={styles.title}>Group Ledger</AppText>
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
          ) : transactions.length > 0 ? (
            <FlatList
              data={transactions}
              renderItem={renderTransaction}
              keyExtractor={item => item.id}
              contentContainerStyle={styles.listContent}
              scrollEnabled
              showsVerticalScrollIndicator={false}
            />
          ) : (
            <View style={styles.centerContent}>
              <AppText variant="muted">No transactions yet</AppText>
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
    transactionItem: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: Colors.surface,
      padding: Spacing.lg,
      borderRadius: 16,
      borderWidth: 1,
      borderColor: Colors.border,
      gap: Spacing.md,
    },
    typeIcon: {
      width: 40,
      height: 40,
      borderRadius: 12,
      alignItems: 'center',
      justifyContent: 'center',
    },
    typeIconText: {
      fontSize: 18,
      fontWeight: '800',
    },
    transactionMain: {
      flex: 1,
    },
    memberName: {
      fontSize: 14,
      fontWeight: '700',
      color: Colors.text,
    },
    description: {
      fontSize: 12,
      marginTop: 2,
    },
    transactionRight: {
      alignItems: 'flex-end',
      gap: 4,
    },
    amount: {
      fontSize: 14,
      fontWeight: '800',
    },
    date: {
      fontSize: 10,
      color: Colors.muted,
    },
    errorText: {
      fontSize: 14,
      color: Colors.muted,
      textAlign: 'center',
    },
  });
