import React, { useMemo, useState } from 'react';
import {
  Animated,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { colors } from '../assets';
import {
  AddSubModal,
  AppVisualBadge,
  DealPromoCard,
  PopCard,
  PptPressable,
  SubscriptionRow,
} from '../components';
import { formatRupees, useSubscriptions } from '../hooks';
import usePulseAnimation from '../hooks/usePulseAnimation';
import { getAppVisual } from '../theme/appVisuals';
import { operationColors } from '../theme/operationColors';

const filters = [
  ['all', 'All'],
  ['paid', 'Paid'],
  ['trial', 'Free Trial'],
  ['free', 'Free Tier'],
];

function SectionTitle({ title, action, onAction }) {
  return (
    <View style={styles.sectionHeading}>
      <Text style={styles.sectionTitle}>{title}</Text>
      {action ? (
        <PptPressable onPress={onAction} style={styles.sectionActionButton}>
          <Text style={styles.sectionAction}>{action}</Text>
        </PptPressable>
      ) : null}
    </View>
  );
}

function HomeScreen({ onNavigate, displayName }) {
  const {
    subscriptions,
    summary,
    deals,
    claimedDeals,
    addSubscription,
    cancelSubscription,
    remindSubscription,
    claimDeal,
  } = useSubscriptions();
  const [activeFilter, setActiveFilter] = useState('all');
  const [modalVisible, setModalVisible] = useState(false);
  const savingsPulse = usePulseAnimation();
  const notificationPulse = usePulseAnimation();
  const firstName = displayName?.trim().split(/\s+/)[0] || 'there';
  const initials =
    displayName
      ?.trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((part) => part.charAt(0).toUpperCase())
      .join('') || 'ST';

  const smartSubscriptions = useMemo(() => {
    const active = subscriptions.filter((item) => !item.cancelled);
    if (activeFilter === 'all') return active;
    return active.filter((item) => item.status === activeFilter);
  }, [activeFilter, subscriptions]);

  const endingSoon = subscriptions.filter(
    (item) => item.status === 'trial' && !item.cancelled,
  );
  const trimUnused = () => {
    onNavigate('trim');
  };

  const handleSave = (details) => {
    addSubscription(details);
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.topBar}>
          <PptPressable
            accessibilityLabel="Open profile"
            onPress={() => onNavigate('profile')}
            style={styles.profileButton}
          >
            <View style={styles.avatarHalo}>
              <View style={styles.avatarFace}>
                <Text style={styles.avatarText}>{initials}</Text>
              </View>
              <View style={styles.avatarDot} />
            </View>
          </PptPressable>
          <View style={styles.greeting}>
            <Text style={styles.greetingTitle}>
              Good morning, {firstName} 👋
            </Text>
            <Text style={styles.greetingSub}>
              Your subscriptions are looking sharp 🔥
            </Text>
          </View>
          <PptPressable
            accessibilityLabel="Notifications"
            onPress={() => onNavigate('alerts')}
            style={styles.bellButton}
          >
            <Text style={styles.bell}>🔔</Text>
            <Animated.View
              style={[
                styles.notificationDot,
                {
                  opacity: notificationPulse.opacity,
                  transform: [{ scale: notificationPulse.scale }],
                },
              ]}
            />
          </PptPressable>
        </View>

        <PopCard delay={40} effect="zoomIn" style={styles.summaryCard}>
          <View style={styles.spendRow}>
            <View>
              <Text style={styles.overline}>MONTHLY SPEND</Text>
              <Text style={styles.total}>{formatRupees(summary.monthlySpend)}<Text style={styles.perMonth}>/mo</Text></Text>
            </View>
            <Animated.View
              style={[
                styles.savingsPill,
                {
                  opacity: savingsPulse.opacity,
                  transform: [{ scale: savingsPulse.scale }],
                },
              ]}
            >
              <Text style={styles.savingsText}>↘ Save {formatRupees(summary.savings)}/mo</Text>
            </Animated.View>
          </View>
          <View style={styles.statsDivider} />
          <View style={styles.statsRow}>
            <StatTile count={summary.paid} label="Paid" tint={colors.primary} />
            <StatTile count={summary.trials} label="Trials" tint={colors.warning} />
            <StatTile count={summary.free} label="Free" tint={colors.positive} />
          </View>
        </PopCard>

        <View style={styles.actionRow}>
          <PptPressable onPress={trimUnused} style={styles.trimButton}>
            <Text style={styles.trimButtonText}>✂️  Trim Unused Subs</Text>
          </PptPressable>
          <PptPressable
            onPress={() => setModalVisible(true)}
            style={styles.addButton}
          >
            <Text style={styles.addButtonText}>＋ Add</Text>
          </PptPressable>
        </View>

        <SectionTitle
          title="⏳ Ending Soon – Cancel Before Billing"
          action="See all"
          onAction={() => onNavigate('expiring')}
        />
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.horizontalCards}
        >
          {endingSoon.map((item, index) => (
            <EndingSoonCard
              key={item.id}
              subscription={item}
              delay={index * 70}
              onRemind={remindSubscription}
              onCancel={cancelSubscription}
              onOpen={() => onNavigate('detail', item.id)}
            />
          ))}
        </ScrollView>

        <SectionTitle
          title="🎁 Hot Freebies & Bundle Deals"
          action="Explore"
          onAction={() => onNavigate('deals')}
        />
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.horizontalCards}
        >
          {deals.slice(0, 2).map((deal, index) => (
            <DealPromoCard
              key={deal.id}
              deal={deal}
              claimed={claimedDeals.includes(deal.id)}
              onClaim={claimDeal}
              delay={index * 70}
            />
          ))}
        </ScrollView>

        <SectionTitle title="⚡ Smart Subscriptions" action="Manage" onAction={() => onNavigate('subs')} />
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.filters}
        >
          {filters.map(([key, label]) => (
            <FilterChip
              key={key}
              active={activeFilter === key}
              label={label}
              onPress={() => setActiveFilter(key)}
            />
          ))}
        </ScrollView>
        <View style={styles.subscriptionList}>
          {smartSubscriptions.map((item, index) => (
            <SubscriptionRow
              key={item.id}
              subscription={item}
              compact
              onPress={() => onNavigate('detail', item.id)}
              delay={index * 35}
            />
          ))}
          {smartSubscriptions.length === 0 ? (
            <Text style={styles.emptyState}>No subscriptions in this view.</Text>
          ) : null}
        </View>
        <View style={styles.bottomSpace} />
      </ScrollView>
      <AddSubModal
        visible={modalVisible}
        onClose={() => setModalVisible(false)}
        onSave={handleSave}
      />
    </SafeAreaView>
  );
}

function StatTile({ count, label, tint }) {
  return (
    <View style={styles.statTile}>
      <Text style={[styles.statCount, { color: tint }]}>{count}</Text>
      <Text style={styles.statLabel}>{label}</Text>
    </View>
  );
}

function FilterChip({ active, label, onPress }) {
  return (
    <PptPressable
      onPress={onPress}
      style={[styles.filterChip, active && styles.filterChipActive]}
    >
      <Text style={[styles.filterText, active && styles.filterTextActive]}>
        {label}
      </Text>
    </PptPressable>
  );
}

function EndingSoonCard({ subscription, delay, onRemind, onCancel, onOpen }) {
  return (
    <EndingCardBody
      delay={delay}
      subscription={subscription}
      onRemind={onRemind}
      onCancel={onCancel}
      onOpen={onOpen}
    />
  );
}

function EndingCardBody({ subscription, delay, onRemind, onCancel, onOpen }) {
  const trialPulse = usePulseAnimation(subscription.trialDaysLeft <= 4);
  const visual = getAppVisual(
    subscription.name,
    subscription.category,
    subscription.icon,
    subscription.iconColor,
  );

  return (
    <PopCard
      delay={delay}
      effect="slideUp"
      style={[
        styles.endingCard,
        { backgroundColor: visual.cardSurface, borderColor: visual.border },
      ]}
    >
      <View style={styles.endingTop}>
        <Animated.View
          style={[
            styles.trialBadge,
            {
              opacity: trialPulse.opacity,
              transform: [{ scale: trialPulse.scale }],
            },
          ]}
        >
          <Text style={styles.trialBadgeText}>ENDS IN {subscription.trialDaysLeft} DAYS</Text>
        </Animated.View>
        <AppVisualBadge
          category={subscription.category}
          icon={subscription.icon}
          iconColor={subscription.iconColor}
          name={subscription.name}
          size={40}
        />
      </View>
      <PptPressable onPress={onOpen} style={styles.endingInfoButton}>
        <Text style={styles.endingName}>{subscription.name}</Text>
        <Text style={styles.endingPrice}>
          {formatRupees(subscription.monthlyCost)}
          <Text style={styles.endingPerMonth}>/mo after trial</Text>
        </Text>
        <Text
          style={[
            styles.endingDetail,
            {
              color: subscription.urgent
                ? operationColors.cancel.accent
                : operationColors.remind.accent,
            },
          ]}
        >
          {subscription.urgent || subscription.trial}
        </Text>
      </PptPressable>
      <View style={styles.endingActions}>
        <PptPressable
          onPress={() => onRemind(subscription.id)}
          style={styles.remindButton}
        >
          <Text style={styles.remindText}>
            {subscription.reminderSet ? '✓ Reminded' : 'Remind'}
          </Text>
        </PptPressable>
        <PptPressable
          onPress={() => onCancel(subscription.id)}
          style={styles.cancelTrialButton}
        >
          <Text style={styles.cancelTrialText}>Cancel</Text>
        </PptPressable>
      </View>
    </PopCard>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    backgroundColor: 'transparent',
    flex: 1,
  },
  content: {
    paddingHorizontal: 20,
    paddingTop: 9,
    paddingBottom: 8,
  },
  topBar: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 11,
    marginBottom: 20,
  },
  profileButton: {
    borderRadius: 28,
  },
  avatarHalo: {
    alignItems: 'center',
    backgroundColor: operationColors.primary.surface,
    borderColor: operationColors.primary.accent,
    borderRadius: 26,
    borderWidth: 1,
    height: 50,
    justifyContent: 'center',
    width: 50,
  },
  avatarFace: {
    alignItems: 'center',
    backgroundColor: colors.surfaceRaised,
    borderColor: colors.border,
    borderRadius: 19,
    borderWidth: 1,
    height: 38,
    justifyContent: 'center',
    width: 38,
  },
  avatarText: {
    color: colors.violet,
    fontSize: 12,
    fontWeight: '800',
    letterSpacing: 0.4,
  },
  avatarDot: {
    backgroundColor: colors.positive,
    borderColor: colors.background,
    borderRadius: 5,
    borderWidth: 1.5,
    bottom: 1,
    height: 10,
    position: 'absolute',
    right: 1,
    width: 10,
  },
  greeting: {
    flex: 1,
    minWidth: 0,
  },
  greetingTitle: {
    color: colors.text,
    fontSize: 20,
    fontWeight: '800',
    letterSpacing: -0.5,
  },
  greetingSub: {
    color: colors.muted,
    fontSize: 12,
    marginTop: 5,
  },
  bellButton: {
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderRadius: 15,
    borderWidth: 1,
    height: 44,
    justifyContent: 'center',
    marginLeft: 12,
    width: 44,
  },
  bell: {
    color: colors.text,
    fontSize: 22,
  },
  notificationDot: {
    backgroundColor: colors.urgent,
    borderColor: colors.surface,
    borderRadius: 5,
    borderWidth: 1.5,
    height: 9,
    position: 'absolute',
    right: 9,
    top: 8,
    width: 9,
  },
  summaryCard: {
    backgroundColor: colors.surface,
    borderColor: colors.border,
    marginBottom: 14,
    padding: 18,
  },
  spendRow: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  overline: {
    color: colors.muted,
    fontSize: 9,
    fontWeight: '800',
    letterSpacing: 1.5,
  },
  total: {
    color: colors.text,
    fontSize: 30,
    fontWeight: '800',
    letterSpacing: -1,
    marginTop: 5,
  },
  perMonth: {
    color: colors.muted,
    fontSize: 13,
    fontWeight: '600',
    letterSpacing: 0,
  },
  savingsPill: {
    backgroundColor: operationColors.reward.surface,
    borderColor: operationColors.reward.border,
    borderRadius: 10,
    borderWidth: 1,
    paddingHorizontal: 9,
    paddingVertical: 7,
  },
  savingsText: {
    color: operationColors.reward.accent,
    fontSize: 10,
    fontWeight: '800',
  },
  statsDivider: {
    backgroundColor: colors.border,
    height: 1,
    marginTop: 16,
  },
  statsRow: {
    flexDirection: 'row',
    marginTop: 12,
  },
  statTile: {
    flex: 1,
  },
  statCount: {
    fontSize: 17,
    fontWeight: '800',
  },
  statLabel: {
    color: colors.muted,
    fontSize: 10,
    marginTop: 3,
  },
  actionRow: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 24,
  },
  trimButton: {
    alignItems: 'center',
    backgroundColor: operationColors.remind.surface,
    borderColor: operationColors.remind.border,
    borderRadius: 13,
    borderWidth: 1,
    flex: 1,
    justifyContent: 'center',
    paddingVertical: 13,
  },
  trimButtonText: {
    color: operationColors.remind.accent,
    fontSize: 12,
    fontWeight: '800',
  },
  addButton: {
    alignItems: 'center',
    backgroundColor: operationColors.primary.accent,
    borderRadius: 13,
    justifyContent: 'center',
    paddingHorizontal: 17,
  },
  addButtonText: {
    color: colors.background,
    fontSize: 13,
    fontWeight: '800',
  },
  sectionHeading: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 11,
    marginTop: 2,
  },
  sectionTitle: {
    color: colors.text,
    flex: 1,
    fontSize: 14,
    fontWeight: '800',
    letterSpacing: -0.15,
  },
  sectionAction: {
    color: operationColors.primary.accent,
    fontSize: 11,
    fontWeight: '700',
  },
  sectionActionButton: {
    marginLeft: 8,
    padding: 3,
  },
  horizontalCards: {
    paddingBottom: 19,
  },
  endingCard: {
    marginRight: 12,
    padding: 14,
    width: 240,
  },
  endingTop: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  trialBadge: {
    backgroundColor: operationColors.remind.surface,
    borderRadius: 7,
    paddingHorizontal: 8,
    paddingVertical: 5,
  },
  trialBadgeText: {
    color: operationColors.remind.accent,
    fontSize: 8,
    fontWeight: '800',
    letterSpacing: 0.6,
  },
  endingName: {
    color: colors.text,
    fontSize: 14,
    fontWeight: '800',
    marginTop: 13,
  },
  endingInfoButton: {
    marginTop: 13,
  },
  endingPrice: {
    color: colors.text,
    fontSize: 17,
    fontWeight: '800',
    marginTop: 4,
  },
  endingPerMonth: {
    color: colors.muted,
    fontSize: 9,
    fontWeight: '500',
  },
  endingDetail: {
    fontSize: 10,
    lineHeight: 15,
    marginTop: 8,
    minHeight: 30,
  },
  endingActions: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 12,
  },
  remindButton: {
    alignItems: 'center',
    backgroundColor: operationColors.remind.surface,
    borderColor: operationColors.remind.border,
    borderRadius: 9,
    borderWidth: 1,
    flex: 1,
    paddingVertical: 9,
  },
  remindText: {
    color: operationColors.remind.accent,
    fontSize: 10,
    fontWeight: '700',
  },
  cancelTrialButton: {
    alignItems: 'center',
    backgroundColor: operationColors.cancel.surface,
    borderColor: operationColors.cancel.border,
    borderRadius: 9,
    borderWidth: 1,
    flex: 1,
    paddingVertical: 9,
  },
  cancelTrialText: {
    color: operationColors.cancel.accent,
    fontSize: 10,
    fontWeight: '700',
  },
  filters: {
    gap: 8,
    paddingBottom: 12,
  },
  filterChip: {
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderRadius: 10,
    borderWidth: 1,
    paddingHorizontal: 13,
    paddingVertical: 8,
  },
  filterChipActive: {
    backgroundColor: operationColors.primary.surface,
    borderColor: operationColors.primary.border,
  },
  filterText: {
    color: colors.muted,
    fontSize: 11,
    fontWeight: '700',
  },
  filterTextActive: {
    color: operationColors.primary.secondary,
  },
  subscriptionList: {
    marginTop: 1,
  },
  emptyState: {
    color: colors.muted,
    fontSize: 12,
    paddingVertical: 20,
    textAlign: 'center',
  },
  bottomSpace: {
    height: 8,
  },
});

export default HomeScreen;
