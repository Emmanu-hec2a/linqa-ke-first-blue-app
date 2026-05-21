import React from 'react';
import { ScrollView, StyleSheet, View, Pressable, Animated } from 'react-native';
import {
  ArrowUpRight,
  ArrowDownLeft,
  ChevronLeft,
  Plus,
  ShieldCheck,
  Smartphone,
  Info,
  HandCoins,
  ShieldAlert
} from 'lucide-react-native';
import { useNavigation } from '@react-navigation/native';

import { AppHeader, AppText, IconButton, Screen } from '../../components';
import { Colors, Spacing } from '../../constants';

export function WalletScreen() {
  const navigation = useNavigation<any>();

  return (
    <Screen>
      <AppHeader
        title="Mazungumzo Pay"
        left={
          <IconButton
            icon={ChevronLeft}
            color={Colors.text}
            onPress={() => navigation.goBack()}
          />
        }
      />

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        {/* ── Balance Card ── */}
        <View style={styles.balanceCard}>
          <View style={styles.cardInfo}>
            <AppText variant="label" style={styles.cardLabel} numberOfLines={1}>Available Balance</AppText>
            <AppText style={styles.balanceAmount} numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.78}>KES 14,250.00</AppText>
            <View style={styles.mpesaBadge}>
              <Smartphone size={12} color="#FFF" />
              <AppText style={styles.mpesaText}>Linked to M-PESA</AppText>
            </View>
          </View>

          <View style={styles.cardActions}>
            <Pressable style={styles.actionBtn}>
              <View style={[styles.actionIcon, { backgroundColor: '#FFF' }]}>
                <Plus size={20} color={Colors.bg} strokeWidth={3} />
              </View>
              <AppText variant="caption" style={styles.actionLabel}>Deposit</AppText>
            </Pressable>

            <Pressable style={styles.actionBtn}>
              <View style={[styles.actionIcon, { backgroundColor: 'rgba(255,255,255,0.2)' }]}>
                <ArrowUpRight size={20} color="#FFF" />
              </View>
              <AppText variant="caption" style={styles.actionLabel}>Transfer</AppText>
            </Pressable>

            <Pressable style={styles.actionBtn}>
              <View style={[styles.actionIcon, { backgroundColor: 'rgba(255,255,255,0.2)' }]}>
                <HandCoins size={20} color="#FFF" />
              </View>
              <AppText variant="caption" style={styles.actionLabel}>Request</AppText>
            </Pressable>
          </View>
        </View>

        {/* ── Escrow / Trust Banner ── */}
        <View style={styles.trustBanner}>
          <ShieldCheck size={24} color={Colors.accent} />
          <View style={styles.trustText}>
            <AppText variant="label">Safe-Pay Protection Active</AppText>
            <AppText variant="muted" style={styles.trustSub}>Your money is held in escrow until you confirm delivery of goods.</AppText>
          </View>
        </View>

        {/* ── Active Escrow Holds ── */}
        <View style={styles.escrowSection}>
          <View style={styles.sectionHeader}>
            <AppText variant="label" style={styles.sectionTitle}>Escrow Holds (Funds Locked)</AppText>
            <ShieldAlert size={14} color="#E8A838" />
          </View>
          <View style={styles.escrowCard}>
             <View style={styles.escrowMain}>
                <AppText style={styles.escrowTitle}>KES 4,800.00</AppText>
                <AppText variant="muted" style={styles.escrowDesc}>For: iPhone 13 Pro (Marketplace)</AppText>
             </View>
             <Pressable style={styles.releaseBtn}>
                <AppText style={styles.releaseText}>Confirm Delivery</AppText>
             </Pressable>
          </View>
        </View>

        {/* ── Recent Activity ── */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <AppText variant="label" style={styles.sectionTitle}>Recent Activity</AppText>
            <Pressable>
              <AppText style={styles.viewAll}>View All</AppText>
            </Pressable>
          </View>

          <TransactionItem
            title="Payment from Brian Mwangi"
            desc="Escrow released · Delivery confirmed"
            amount="+ KES 2,500.00"
            type="in"
            status="completed"
          />
          <Divider />
          <TransactionItem
            title="M-PESA Deposit"
            desc="Ref: RMH5S7X9JK"
            amount="+ KES 10,000.00"
            type="in"
            status="completed"
          />
        </View>

        <View style={styles.helpSection}>
          <AppText variant="muted" style={styles.helpText}>
            Payments are secured by Mazungumzo Escrow. Transactions are processed via M-PESA G2 API.
          </AppText>
        </View>
      </ScrollView>
    </Screen>
  );
}

function TransactionItem({ title, desc, amount, type, status }: any) {
  return (
    <View style={styles.txRow}>
      <View style={[styles.txIcon, { backgroundColor: type === 'in' ? 'rgba(62, 207, 173, 0.1)' : 'rgba(255,255,255,0.05)' }]}>
        {type === 'in' ? <ArrowDownLeft size={18} color={Colors.accent} /> : <ArrowUpRight size={18} color={Colors.text} />}
      </View>
      <View style={styles.txMain}>
        <AppText style={styles.txTitle}>{title}</AppText>
        <AppText variant="muted" style={[styles.txDesc, status === 'pending' && { color: '#E8A838' }]}>{desc}</AppText>
      </View>
      <AppText style={[styles.txAmount, { color: type === 'in' ? Colors.accent : Colors.text }]}>{amount}</AppText>
    </View>
  );
}

const Divider = () => <View style={styles.divider} />;

const styles = StyleSheet.create({
  content: {
    paddingBottom: 100,
  },
  balanceCard: {
    backgroundColor: Colors.accent,
    margin: Spacing.lg,
    borderRadius: 32,
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.xl,
    minHeight: 148,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: Spacing.md,
    elevation: 8,
    shadowColor: Colors.accent,
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.3,
    shadowRadius: 15,
  },
  cardInfo: {
    flex: 1,
    minWidth: 0,
    justifyContent: 'center',
  },
  cardLabel: {
    color: 'rgba(0,0,0,0.5)',
    fontSize: 10,
    textTransform: 'uppercase',
    letterSpacing: 0.6,
  },
  balanceAmount: {
    color: Colors.bg,
    fontSize: 26,
    fontWeight: '900',
    lineHeight: 34,
    marginTop: 3,
    marginBottom: 6,
  },
  mpesaBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,0.15)',
    alignSelf: 'flex-start',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    gap: 4,
  },
  mpesaText: {
    color: '#FFF',
    fontSize: 11,
    fontWeight: '700',
  },
  cardActions: {
    width: 56,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
  },
  actionBtn: {
    alignItems: 'center',
    gap: 4,
  },
  actionIcon: {
    width: 38,
    height: 38,
    borderRadius: 19,
    alignItems: 'center',
    justifyContent: 'center',
  },
  actionLabel: {
    color: Colors.bg,
    fontSize: 9,
    lineHeight: 12,
    fontWeight: '800',
  },
  trustBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(62, 207, 173, 0.05)',
    marginHorizontal: Spacing.lg,
    padding: Spacing.lg,
    borderRadius: 24,
    borderWidth: 1,
    borderColor: 'rgba(62, 207, 173, 0.2)',
    gap: 12,
  },
  trustText: {
    flex: 1,
  },
  trustSub: {
    fontSize: 11,
    lineHeight: 16,
  },
  escrowSection: {
    marginHorizontal: Spacing.lg,
    marginTop: Spacing.lg,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  sectionTitle: {
    fontSize: 11,
    color: Colors.accent,
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  viewAll: {
    fontSize: 11,
    color: Colors.muted,
    fontWeight: '700',
  },
  escrowCard: {
    backgroundColor: Colors.surface,
    padding: 16,
    borderRadius: 24,
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#E8A83840',
  },
  escrowMain: {
    flex: 1,
  },
  escrowTitle: {
    fontSize: 18,
    fontWeight: '900',
    color: '#E8A838',
  },
  escrowDesc: {
    fontSize: 12,
    marginTop: 2,
  },
  releaseBtn: {
    backgroundColor: Colors.accent,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 12,
  },
  releaseText: {
    color: Colors.bg,
    fontSize: 11,
    fontWeight: '800',
  },
  section: {
    backgroundColor: Colors.surface,
    margin: Spacing.lg,
    borderRadius: 28,
    padding: Spacing.lg,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  txRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: Spacing.md,
    gap: 12,
  },
  txIcon: {
    width: 40,
    height: 40,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  txMain: {
    flex: 1,
  },
  txTitle: {
    fontSize: 14,
    fontWeight: '700',
  },
  txDesc: {
    fontSize: 11,
    marginTop: 2,
  },
  txAmount: {
    fontSize: 14,
    fontWeight: '800',
  },
  divider: {
    height: 1,
    backgroundColor: Colors.border,
    marginLeft: 52,
  },
  helpSection: {
    padding: Spacing.xl,
    alignItems: 'center',
  },
  helpText: {
    textAlign: 'center',
    fontSize: 11,
    lineHeight: 16,
    maxWidth: '85%',
  },
});
