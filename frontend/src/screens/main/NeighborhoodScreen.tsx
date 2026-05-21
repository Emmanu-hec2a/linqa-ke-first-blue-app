import React, { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  RefreshControl,
  ScrollView,
  StyleSheet,
  View,
  Pressable,
  Modal,
} from 'react-native';
import {
  ChevronLeft,
  Home,
  Shield,
  QrCode,
  Wrench,
  Vote,
  Megaphone,
  Plus,
  MapPin,
  Clock,
  X,
  CheckCircle2,
} from 'lucide-react-native';
import { useNavigation } from '@react-navigation/native';

// ── Mazungumzo Project Imports ───────────────────────────────────────────────
import client from '../../api/client';
import { AppHeader, AppText, IconButton, Screen, Avatar } from '../../components';
import { API_CONFIG, Spacing, useColors } from '../../constants';
import { CreateNoticeModal } from './modals/CreateNoticeModal';
import { EstateSelectionModal } from './modals/EstateSelectionModal';
import { GatePassModal } from './modals/GatePassModal';

/**
 * Mazungumzo Neighborhood (Fully Integrated)
 * -----------------------------------------------------------------------------
 * Features:
 * - Community Feed: Local notices, security alerts, and announcements.
 * - Security Management: Visitor gate pass generation (QR) and SOS alerts.
 * - Local Services: Vetted local pros for plumbing, cleaning, etc.
 * - Local Voting: Community polls for estate-level decision making.
 * - Dynamic Theming: Full support for Light/Dark modes via useColors().
 * - Authenticated API: Secure communication with the DRF backend.
 */

type NoticeType = 'urgent' | 'info' | 'notice';
type NeighborhoodTab = 'Feed' | 'Security' | 'Services' | 'Polls';

type Notice = {
  id: string;
  user: string;
  time: string;
  title: string;
  body: string;
  type: NoticeType;
};

type PollOption = {
  id: string;
  text: string;
  votes: number;
  percent: number;
  votedByMe: boolean;
};

type Poll = {
  id: string;
  question: string;
  options: PollOption[];
  totalVotes: number;
  timeLeft: string;
};

export function NeighborhoodScreen() {
  const navigation = useNavigation<any>();
  const Colors = useColors();

  const [activeTab, setActiveTab] = useState<NeighborhoodTab>('Feed');
  const [estateName, setEstateName] = useState('Syokimau Estate');
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const [notices, setNotices] = useState<Notice[]>([]);
  const [polls, setPolls] = useState<Poll[]>([]);
  const [activeModal, setActiveModal] = useState<string | null>(null);

  const fetchData = useCallback(async (isRefresh = false) => {
    try {
      if (isRefresh) setRefreshing(true);
      else setLoading(true);

      const response = await client.get(`${API_CONFIG.ENDPOINTS.NEIGHBORHOOD}/dashboard/`);
      const { data } = response.data;

      setEstateName(data.estate_name);
      setNotices(data.notices);
      setPolls(data.polls);
    } catch (error) {
      console.error('Neighborhood fetch error:', error);
      // Fallback to sample data for demo if API fails
      setNotices(SAMPLE_NOTICES);
      setPolls(SAMPLE_POLLS);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const handleSOS = () => {
    Alert.alert(
      'SOS Alert',
      'This will notify estate security and emergency contacts immediately. Proceed?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'SEND SOS',
          style: 'destructive',
          onPress: async () => {
            try {
              await client.post(`${API_CONFIG.ENDPOINTS.NEIGHBORHOOD}/sos/`);
              Alert.alert('Alert Sent', 'Security has been notified.');
            } catch (err) {
              Alert.alert('Error', 'Could not send SOS alert.');
            }
          }
        },
      ]
    );
  };

  const handleVote = async (pollId: string, optionId: string) => {
    try {
      // Optimistic update
      setPolls(current => current.map(poll => {
        if (poll.id === pollId) {
          return {
            ...poll,
            options: poll.options.map(opt => ({
              ...opt,
              votedByMe: opt.id === optionId,
              votes: opt.id === optionId ? opt.votes + 1 : opt.votes,
            })),
            totalVotes: poll.totalVotes + 1,
          };
        }
        return poll;
      }));

      await client.post(`${API_CONFIG.ENDPOINTS.MARKETPLACE}/neighborhood/polls/${pollId}/vote/`, { optionId });
    } catch (error) {
      fetchData(); // Revert on error
      Alert.alert('Vote failed', 'Could not record your vote. Please try again.');
    }
  };

  const dynamicStyles = createStyles(Colors);

  return (
    <Screen style={{ backgroundColor: Colors.bg }}>
      <AppHeader
        title="Neighborhood"
        subtitle={estateName}
        left={
          <IconButton
            icon={ChevronLeft}
            color={Colors.text}
            onPress={() => navigation.goBack()}
          />
        }
        right={
          <IconButton
            icon={MapPin}
            color={Colors.accent}
            onPress={() => setActiveModal('estate')}
          />
        }
      />

      <View style={dynamicStyles.tabContainer}>
        {['Feed', 'Security', 'Services', 'Polls'].map(tab => (
          <Pressable
            key={tab}
            onPress={() => setActiveTab(tab as NeighborhoodTab)}
            style={[dynamicStyles.tab, activeTab === tab && dynamicStyles.activeTab]}
          >
            <AppText style={[dynamicStyles.tabText, activeTab === tab && dynamicStyles.activeTabText]}>{tab}</AppText>
          </Pressable>
        ))}
      </View>

      <ScrollView
        contentContainerStyle={dynamicStyles.content}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => fetchData(true)}
            tintColor={Colors.accent}
          />
        }
      >
        {loading && !refreshing ? (
          <ActivityIndicator color={Colors.accent} style={{ marginTop: 40 }} />
        ) : (
          <>
            {activeTab === 'Feed' && <NeighborhoodFeed notices={notices} Colors={Colors} />}
            {activeTab === 'Security' && (
              <SecuritySection
                onSOS={handleSOS}
                onGenerate={() => setActiveModal('gatepass')}
                Colors={Colors}
              />
            )}
            {activeTab === 'Services' && <ServicesSection Colors={Colors} />}
            {activeTab === 'Polls' && <PollsSection polls={polls} onVote={handleVote} Colors={Colors} />}
          </>
        )}
      </ScrollView>

      {activeTab === 'Feed' && (
        <Pressable
          style={dynamicStyles.fab}
          onPress={() => setActiveModal('notice')}
        >
          <Megaphone color={Colors.bg} size={24} strokeWidth={2.5} />
        </Pressable>
      )}

      <GatePassModal
        visible={activeModal === 'gatepass'}
        onClose={() => setActiveModal(null)}
        Colors={Colors}
      />
      <CreateNoticeModal
        visible={activeModal === 'notice'}
        onClose={() => setActiveModal(null)}
        onSuccess={() => {
          setActiveModal(null);
          fetchData();
        }}
      />
      <EstateSelectionModal
        visible={activeModal === 'estate'}
        onClose={() => setActiveModal(null)}
        onSuccess={() => {
          setActiveModal(null);
          fetchData();
        }}
      />
    </Screen>
  );
}

// ── Sub-sections ─────────────────────────────────────────────────────────────

function NeighborhoodFeed({ notices, Colors }: any) {
  const styles = createStyles(Colors);
  return (
    <View style={styles.section}>
      {notices.map((notice: Notice) => (
        <NoticeCard key={notice.id} notice={notice} Colors={Colors} />
      ))}
    </View>
  );
}

function SecuritySection({ onSOS, onGenerate, Colors }: any) {
  const styles = createStyles(Colors);
  return (
    <View style={styles.section}>
      <View style={styles.gatePassCard}>
        <View style={styles.gatePassInfo}>
          <AppText variant="subtitle" style={styles.cardTitle}>Visitor Gate Pass</AppText>
          <AppText variant="muted" style={styles.cardSubtitle}>Generate a secure QR code for your guest to access the estate.</AppText>
          <Pressable style={styles.generateBtn} onPress={onGenerate}>
            <QrCode size={18} color={Colors.bg} />
            <AppText style={styles.generateText}>Generate Code</AppText>
          </Pressable>
        </View>
        <View style={styles.qrPlaceholder}>
          <QrCode size={80} color={Colors.accent} opacity={0.3} />
        </View>
      </View>

      <View style={styles.actionGrid}>
        <Pressable style={styles.actionItem} onPress={onSOS}>
          <View style={[styles.actionIcon, { backgroundColor: Colors.danger + '1A' }]}>
            <Shield size={24} color={Colors.danger} />
          </View>
          <AppText style={styles.actionLabel}>SOS Alert</AppText>
        </Pressable>
        <Pressable style={styles.actionItem} onPress={() => Alert.alert('Log Entry', 'View recent visitor and delivery logs.')}>
          <View style={[styles.actionIcon, { backgroundColor: Colors.accent + '1A' }]}>
            <Clock size={24} color={Colors.accent} />
          </View>
          <AppText style={styles.actionLabel}>Log Entry</AppText>
        </Pressable>
      </View>
    </View>
  );
}

function ServicesSection({ Colors }: any) {
  const styles = createStyles(Colors);
  return (
    <View style={styles.section}>
      <AppText variant="label" style={styles.sectionTitle}>Vetted Local Pros</AppText>
      <ServiceItem icon={Wrench} title="Plumbing & Repairs" count="5 Available" Colors={Colors} />
      <ServiceItem icon={Plus} title="Water Delivery" count="2 Reliable" Colors={Colors} />
      <ServiceItem icon={Home} title="House Cleaning" count="8 Trusted" Colors={Colors} />
    </View>
  );
}

function PollsSection({ polls, onVote, Colors }: any) {
  const styles = createStyles(Colors);
  return (
    <View style={styles.section}>
      {polls.map((poll: Poll) => (
        <View key={poll.id} style={styles.pollCard}>
          <AppText style={styles.pollQuestion}>{poll.question}</AppText>
          {poll.options.map(option => (
            <Pressable
              key={option.id}
              style={styles.pollOption}
              onPress={() => onVote(poll.id, option.id)}
              disabled={option.votedByMe}
            >
              <View style={styles.optionHeader}>
                <AppText style={[styles.optionText, option.votedByMe && { color: Colors.accent }]}>
                  {option.text}
                </AppText>
                {option.votedByMe && <CheckCircle2 size={14} color={Colors.accent} />}
              </View>
              <View style={styles.progressBg}>
                <View style={[styles.progressFill, { width: `${option.percent}%` }]} />
              </View>
              <AppText style={styles.percent}>{option.percent}%</AppText>
            </Pressable>
          ))}
          <AppText variant="muted" style={styles.pollMeta}>
            {poll.totalVotes} residents voted · {poll.timeLeft} left
          </AppText>
        </View>
      ))}
    </View>
  );
}

// ── Sub-components ───────────────────────────────────────────────────────────

function NoticeCard({ notice, Colors }: any) {
  const styles = createStyles(Colors);
  const iconColor = notice.type === 'urgent' ? Colors.danger : notice.type === 'notice' ? Colors.accent : Colors.muted;
  
  return (
    <View style={styles.noticeCard}>
      <View style={styles.noticeHeader}>
        <Avatar name={notice.user} size={32} />
        <View style={styles.noticeUser}>
          <AppText style={styles.noticeName}>{notice.user}</AppText>
          <AppText variant="muted" style={styles.noticeTime}>{notice.time}</AppText>
        </View>
        <View style={[styles.typeIndicator, { backgroundColor: iconColor }]} />
      </View>
      <AppText style={styles.noticeTitle}>{notice.title}</AppText>
      <AppText style={styles.noticeBody}>{notice.body}</AppText>
    </View>
  );
}

function ServiceItem({ icon: Icon, title, count, Colors }: any) {
  const styles = createStyles(Colors);
  return (
    <Pressable style={styles.serviceRow} onPress={() => Alert.alert(title, `Connecting you with ${count} pros in your area.`)}>
      <View style={styles.serviceIcon}>
        <Icon size={20} color={Colors.accent} />
      </View>
      <View style={styles.serviceMain}>
        <AppText style={styles.serviceTitle}>{title}</AppText>
        <AppText variant="muted" style={styles.serviceCount}>{count}</AppText>
      </View>
      <IconButton icon={Plus} size={18} color={Colors.muted} />
    </Pressable>
  );
}

// ── Sample Data ──────────────────────────────────────────────────────────────

const SAMPLE_NOTICES: Notice[] = [
  {
    id: '1',
    user: 'Estate Management',
    time: '10 mins ago',
    title: 'Water Supply Interruption',
    body: 'Repairs on the main line will affect block B & C from 2pm to 5pm today.',
    type: 'urgent',
  },
  {
    id: '2',
    user: 'Jane Doe (Block A)',
    time: '2h ago',
    title: 'Garage Sale Tomorrow',
    body: 'Selling household items and electronics from 9am. Everyone welcome!',
    type: 'info',
  },
  {
    id: '3',
    user: 'Security Committee',
    time: '5h ago',
    title: 'Annual Security Levy',
    body: 'Please ensure all payments are made by Friday to avoid gate pass deactivation.',
    type: 'notice',
  },
];

const SAMPLE_POLLS: Poll[] = [
  {
    id: 'p1',
    question: 'Should we upgrade the main gate security system?',
    totalVotes: 142,
    timeLeft: '2 days',
    options: [
      { id: 'o1', text: 'Yes, immediate upgrade', votes: 102, percent: 72, votedByMe: false },
      { id: 'o2', text: 'No, current is fine', votes: 40, percent: 28, votedByMe: false },
    ],
  },
];

// ── Styles ───────────────────────────────────────────────────────────────────

const createStyles = (Colors: any) => StyleSheet.create({
  content: {
    paddingBottom: 120,
  },
  tabContainer: {
    flexDirection: 'row',
    paddingHorizontal: Spacing.lg,
    backgroundColor: Colors.bg,
    paddingVertical: 10,
    gap: 8,
  },
  tab: {
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 20,
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  activeTab: {
    backgroundColor: Colors.accent,
    borderColor: Colors.accent,
  },
  tabText: {
    fontSize: 13,
    fontWeight: '700',
    color: Colors.muted,
  },
  activeTabText: {
    color: Colors.bg,
  },
  section: {
    padding: Spacing.lg,
  },
  sectionTitle: {
    fontSize: 12,
    color: Colors.accent,
    textTransform: 'uppercase',
    letterSpacing: 1,
    marginBottom: Spacing.lg,
  },
  noticeCard: {
    backgroundColor: Colors.surface,
    borderRadius: 24,
    padding: Spacing.lg,
    marginBottom: Spacing.lg,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  noticeHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: 12,
  },
  noticeUser: {
    flex: 1,
  },
  noticeName: {
    fontSize: 14,
    fontWeight: '800',
    color: Colors.text,
  },
  noticeTime: {
    fontSize: 11,
    color: Colors.muted,
  },
  typeIndicator: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  noticeTitle: {
    fontSize: 16,
    fontWeight: '800',
    marginBottom: 4,
    color: Colors.text,
  },
  noticeBody: {
    fontSize: 14,
    lineHeight: 20,
    color: Colors.text,
    opacity: 0.8,
  },
  gatePassCard: {
    backgroundColor: Colors.surface,
    borderRadius: 28,
    padding: Spacing.xl,
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: Colors.border,
  },
  gatePassInfo: {
    flex: 1,
    gap: 8,
  },
  cardTitle: {
    fontSize: 20,
    fontWeight: '900',
    color: Colors.text,
  },
  cardSubtitle: {
    fontSize: 13,
    lineHeight: 18,
  },
  generateBtn: {
    backgroundColor: Colors.accent,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 16,
    alignSelf: 'flex-start',
    marginTop: 8,
  },
  generateText: {
    color: Colors.bg,
    fontWeight: '800',
    fontSize: 13,
  },
  qrPlaceholder: {
    width: 100,
    height: 100,
    backgroundColor: Colors.surface2,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: 16,
  },
  actionGrid: {
    flexDirection: 'row',
    gap: 16,
    marginTop: 20,
  },
  actionItem: {
    flex: 1,
    backgroundColor: Colors.surface,
    padding: 20,
    borderRadius: 24,
    alignItems: 'center',
    gap: 12,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  actionIcon: {
    width: 56,
    height: 56,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  actionLabel: {
    fontSize: 14,
    fontWeight: '700',
    color: Colors.text,
  },
  serviceRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.surface,
    padding: Spacing.lg,
    borderRadius: 24,
    marginBottom: Spacing.md,
    gap: 16,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  serviceIcon: {
    width: 48,
    height: 48,
    borderRadius: 14,
    backgroundColor: Colors.surface2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  serviceMain: {
    flex: 1,
  },
  serviceTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: Colors.text,
  },
  serviceCount: {
    fontSize: 12,
    color: Colors.muted,
  },
  pollCard: {
    backgroundColor: Colors.surface,
    padding: Spacing.xl,
    borderRadius: 28,
    borderWidth: 1,
    borderColor: Colors.border,
    marginBottom: Spacing.lg,
  },
  pollQuestion: {
    fontSize: 18,
    fontWeight: '800',
    lineHeight: 24,
    marginBottom: 20,
    color: Colors.text,
  },
  pollOption: {
    marginBottom: 16,
  },
  optionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  optionText: {
    fontSize: 14,
    fontWeight: '700',
    color: Colors.text,
  },
  progressBg: {
    height: 10,
    backgroundColor: Colors.surface2,
    borderRadius: 5,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: Colors.accent,
  },
  percent: {
    position: 'absolute',
    right: 0,
    top: 0,
    fontSize: 12,
    fontWeight: '800',
    color: Colors.accent,
  },
  pollMeta: {
    fontSize: 11,
    marginTop: 8,
    textAlign: 'center',
    color: Colors.muted,
  },
  fab: {
    position: 'absolute',
    right: Spacing.xl,
    bottom: 110,
    width: 60,
    height: 60,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.accent,
    shadowColor: Colors.accent,
    shadowOpacity: 0.4,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: 8 },
    elevation: 8,
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.8)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  qrModal: {
    backgroundColor: Colors.surface,
    borderRadius: 32,
    padding: 24,
    width: '100%',
    alignItems: 'center',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    width: '100%',
    marginBottom: 24,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: '900',
    color: Colors.text,
  },
  qrContainer: {
    padding: 20,
    backgroundColor: '#FFF',
    borderRadius: 24,
    marginBottom: 20,
  },
  qrInstructions: {
    textAlign: 'center',
    color: Colors.muted,
    marginBottom: 24,
    lineHeight: 20,
  },
  primaryButton: {
    backgroundColor: Colors.accent,
    width: '100%',
    height: 54,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  primaryButtonText: {
    color: Colors.bg,
    fontWeight: '900',
    fontSize: 16,
  },
});

export default NeighborhoodScreen;
