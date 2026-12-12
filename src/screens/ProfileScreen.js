import React from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { colors } from '../assets';
import {
  AppVisualBadge,
  PptPressable,
  PopCard,
  ScreenHeader,
} from '../components';
import { formatRupees, useSubscriptions } from '../hooks';
import { operationColors } from '../theme/operationColors';

const MONTHLY_BUDGET_GOAL = 5000;

function ProfileScreen({ onBack, onNavigate, displayName, email, onSignOut }) {
  const { subscriptions, summary } = useSubscriptions();
  const initials =
    displayName
      ?.trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((part) => part.charAt(0).toUpperCase())
      .join('') || 'BB';
  const activeSubscriptions = subscriptions.filter(
    (item) => !item.cancelled && !item.paused,
  );
  const trackedCount = activeSubscriptions.length;
  const monthlySavings = Number(summary.savings) || 0;
  const savingsRate =
    summary.monthlySpend + monthlySavings > 0
      ? monthlySavings / (summary.monthlySpend + monthlySavings)
      : 0;
  const budgetRate = Math.min(
    summary.monthlySpend / MONTHLY_BUDGET_GOAL,
    1,
  );
  const milestones = [
    {
      title: 'First plan tracked',
      detail: `${Math.min(trackedCount, 1)} of 1 subscription`,
      icon: activeSubscriptions[0]?.icon || '✓',
      category: activeSubscriptions[0]?.category || 'Subscriptions',
      name: activeSubscriptions[0]?.name || 'BillBite',
      complete: trackedCount > 0,
    },
    {
      title: 'Five plans organized',
      detail: `${Math.min(trackedCount, 5)} of 5 plans`,
      icon: activeSubscriptions[1]?.icon || '5',
      category: activeSubscriptions[1]?.category || 'Subscriptions',
      name: activeSubscriptions[1]?.name || 'BillBite plans',
      complete: trackedCount >= 5,
    },
    {
      title: 'Savings potential identified',
      detail: `${formatRupees(monthlySavings)} monthly impact`,
      icon: '₹',
      category: 'Savings',
      name: 'BillBite savings',
      complete: monthlySavings > 0,
    },
  ];
  const quickActions = [
    {
      label: 'Trim Unused',
      icon: '✂',
      category: 'Subscriptions',
      color: operationColors.remind.accent,
      route: 'trim',
    },
    {
      label: 'Set Alerts',
      icon: '🔔',
      category: 'Alerts',
      color: operationColors.remind.accent,
      route: 'alerts',
    },
    {
      label: 'View Perks',
      icon: '✦',
      category: 'Perks',
      color: operationColors.reward.accent,
      route: 'deals',
    },
    {
      label: 'Sub Vault',
      icon: '▣',
      category: 'Subscriptions',
      color: operationColors.primary.accent,
      route: 'subs',
    },
  ];

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <ScreenHeader
          title="Your profile"
          subtitle="A clearer view of your digital life."
          onBack={onBack}
        />
        <PopCard effect="zoomIn" style={styles.profileCard}>
          <View style={styles.avatarHalo}>
            <View style={styles.avatarFace}>
              <Text style={styles.avatarText}>{initials}</Text>
            </View>
            <View style={styles.avatarDot} />
          </View>
          <Text style={styles.name}>{displayName || 'BillBite member'}</Text>
          <Text style={styles.memberLabel}>BILLBITE MEMBER · INDIA 🇮🇳</Text>
          <View style={styles.saverPill}>
            <Text style={styles.saverText}>Pro Saver ✨</Text>
          </View>
          {email ? <Text style={styles.email}>{email}</Text> : null}
          <View style={styles.profileStats}>
            <ProfileStat value={String(summary.paid)} label="Paid" />
            <View style={styles.statDivider} />
            <ProfileStat value={String(summary.trials)} label="Trials" />
            <View style={styles.statDivider} />
            <ProfileStat value={String(summary.free)} label="Free" />
          </View>
        </PopCard>

        <PopCard effect="slideUp" style={styles.progressCard}>
          <Text style={styles.cardEyebrow}>SAVINGS STREAK &amp; IMPACT</Text>
          <View style={styles.progressHeading}>
            <View>
              <Text style={styles.progressLabel}>Potential annual impact</Text>
              <Text style={styles.progressValue}>
                {formatRupees(monthlySavings * 12)}
                <Text style={styles.progressUnit}> / yr</Text>
              </Text>
            </View>
            <Text style={styles.progressHint}>Keep it growing</Text>
          </View>
          <ProgressTrack
            progress={savingsRate}
            fillColor={operationColors.reward.accent}
          />

          <View style={styles.progressDivider} />

          <Text style={styles.cardEyebrow}>MONTHLY BUDGET GOAL</Text>
          <View style={styles.progressHeading}>
            <Text style={styles.progressLabel}>Tracked monthly spend</Text>
            <Text style={styles.budgetValue}>
              {formatRupees(summary.monthlySpend)}
              <Text style={styles.progressUnit}>
                {' '}
                / {formatRupees(MONTHLY_BUDGET_GOAL)}
              </Text>
            </Text>
          </View>
          <ProgressTrack
            progress={budgetRate}
            fillColor={operationColors.primary.accent}
          />
        </PopCard>

        <Text style={styles.sectionTitle}>Quick actions</Text>
        <View style={styles.quickGrid}>
          {quickActions.map((action) => (
            <PptPressable
              key={action.route}
              accessibilityLabel={action.label}
              onPress={() => onNavigate(action.route)}
              style={styles.quickAction}
            >
              <AppVisualBadge
                category={action.category}
                icon={action.icon}
                iconColor={action.color}
                name={action.label}
                size={38}
              />
              <Text style={styles.quickActionLabel}>{action.label}</Text>
              <Text style={styles.quickActionArrow}>›</Text>
            </PptPressable>
          ))}
        </View>

        <Text style={styles.sectionTitle}>Savings milestones</Text>
        <PopCard style={styles.milestoneCard}>
          {milestones.map((milestone, index) => (
            <View
              key={milestone.title}
              style={[
                styles.milestoneRow,
                index < milestones.length - 1 && styles.milestoneDivider,
              ]}
            >
              <AppVisualBadge
                category={milestone.category}
                icon={milestone.icon}
                iconColor={
                  milestone.complete
                    ? operationColors.reward.accent
                    : colors.muted
                }
                name={milestone.name}
                size={38}
              />
              <View style={styles.milestoneCopy}>
                <Text style={styles.milestoneTitle}>{milestone.title}</Text>
                <Text style={styles.milestoneDetail}>{milestone.detail}</Text>
              </View>
              <Text
                style={[
                  styles.milestoneStatus,
                  milestone.complete && styles.milestoneStatusComplete,
                ]}
              >
                {milestone.complete ? 'DONE' : 'NEXT'}
              </Text>
            </View>
          ))}
        </PopCard>

        <PopCard effect="slideUp" style={styles.currencyCard}>
          <AppVisualBadge
            category="Currency"
            icon="₹"
            iconColor={operationColors.reward.accent}
            name="Indian Rupee"
            size={40}
            style={styles.currencyBadge}
          />
          <View style={styles.menuCopy}>
            <Text style={styles.menuTitle}>Display currency</Text>
            <Text style={styles.menuSubtitle}>Indian Rupee · INR</Text>
          </View>
          <View style={styles.inrPill}>
            <Text style={styles.inrText}>INR</Text>
          </View>
        </PopCard>
        <PptPressable onPress={onSignOut} style={styles.signOutButton}>
          <AppVisualBadge
            category="Account"
            icon="↪"
            iconColor={operationColors.cancel.accent}
            name="Sign out"
            size={38}
          />
          <Text style={styles.signOutText}>Sign out</Text>
        </PptPressable>
        <Text style={styles.footer}>MADE FOR MINDFUL SUBSCRIPTIONS ✨</Text>
      </ScrollView>
    </SafeAreaView>
  );
}

function ProfileStat({ value, label }) {
  return (
    <View style={styles.profileStat}>
      <Text style={styles.statValue}>{value}</Text>
      <Text style={styles.statLabel}>{label}</Text>
    </View>
  );
}

function ProgressTrack({ progress, fillColor }) {
  return (
    <View style={styles.progressTrack}>
      <View
        style={[
          styles.progressFill,
          { backgroundColor: fillColor, width: `${Math.round(progress * 100)}%` },
        ]}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    backgroundColor: 'transparent',
    flex: 1,
  },
  content: {
    paddingHorizontal: 20,
    paddingTop: 14,
    paddingBottom: 32,
  },
  email: {
    color: colors.muted,
    fontSize: 10,
    marginTop: 8,
  },
  profileCard: {
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderColor: colors.border,
    marginBottom: 14,
    padding: 20,
  },
  avatarHalo: {
    alignItems: 'center',
    backgroundColor: operationColors.primary.surface,
    borderColor: operationColors.primary.accent,
    borderRadius: 40,
    borderWidth: 1,
    height: 80,
    justifyContent: 'center',
    width: 80,
  },
  avatarFace: {
    alignItems: 'center',
    backgroundColor: colors.surfaceRaised,
    borderColor: colors.border,
    borderRadius: 30,
    borderWidth: 1,
    height: 60,
    justifyContent: 'center',
    width: 60,
  },
  avatarText: {
    color: colors.violet,
    fontSize: 18,
    fontWeight: '800',
    letterSpacing: 0.5,
  },
  avatarDot: {
    backgroundColor: operationColors.reward.accent,
    borderColor: colors.surface,
    borderRadius: 6,
    borderWidth: 2,
    bottom: 3,
    height: 12,
    position: 'absolute',
    right: 3,
    width: 12,
  },
  name: {
    color: colors.text,
    fontSize: 20,
    fontWeight: '800',
    marginTop: 12,
  },
  memberLabel: {
    color: colors.muted,
    fontSize: 8,
    fontWeight: '800',
    letterSpacing: 1.2,
    marginTop: 5,
  },
  saverPill: {
    backgroundColor: operationColors.primary.surface,
    borderColor: operationColors.primary.accent,
    borderRadius: 9,
    borderWidth: 1,
    marginTop: 10,
    paddingHorizontal: 11,
    paddingVertical: 6,
  },
  saverText: {
    color: operationColors.primary.secondary,
    fontSize: 10,
    fontWeight: '800',
  },
  profileStats: {
    alignItems: 'center',
    borderTopColor: colors.border,
    borderTopWidth: 1,
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginTop: 17,
    paddingTop: 13,
    width: '100%',
  },
  profileStat: {
    alignItems: 'center',
    flex: 1,
  },
  statValue: {
    color: colors.text,
    fontSize: 16,
    fontWeight: '800',
  },
  statLabel: {
    color: colors.muted,
    fontSize: 9,
    marginTop: 4,
  },
  statDivider: {
    backgroundColor: colors.border,
    height: 25,
    width: 1,
  },
  progressCard: {
    backgroundColor: colors.surface,
    borderColor: colors.border,
    marginBottom: 21,
    padding: 16,
  },
  cardEyebrow: {
    color: operationColors.primary.secondary,
    fontSize: 9,
    fontWeight: '800',
    letterSpacing: 1.1,
  },
  progressHeading: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 9,
    marginTop: 8,
  },
  progressLabel: {
    color: colors.muted,
    fontSize: 10,
    fontWeight: '600',
  },
  progressValue: {
    color: operationColors.reward.accent,
    fontSize: 16,
    fontWeight: '800',
    marginTop: 3,
  },
  budgetValue: {
    color: colors.text,
    fontSize: 12,
    fontWeight: '800',
  },
  progressUnit: {
    color: colors.muted,
    fontSize: 10,
    fontWeight: '600',
  },
  progressHint: {
    color: operationColors.reward.accent,
    fontSize: 9,
    fontWeight: '700',
  },
  progressTrack: {
    backgroundColor: colors.surfaceRaised,
    borderColor: colors.border,
    borderRadius: 5,
    borderWidth: 1,
    height: 9,
    overflow: 'hidden',
  },
  progressFill: {
    borderRadius: 4,
    height: '100%',
  },
  progressDivider: {
    backgroundColor: colors.border,
    height: 1,
    marginVertical: 15,
  },
  sectionTitle: {
    color: colors.text,
    fontSize: 14,
    fontWeight: '800',
    marginBottom: 10,
  },
  quickGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 9,
    marginBottom: 21,
  },
  quickAction: {
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderRadius: 14,
    borderWidth: 1,
    flexDirection: 'row',
    gap: 9,
    minHeight: 62,
    paddingHorizontal: 10,
    width: '47%',
  },
  quickActionLabel: {
    color: colors.text,
    flex: 1,
    fontSize: 10,
    fontWeight: '700',
  },
  quickActionArrow: {
    color: colors.primary,
    fontSize: 21,
  },
  milestoneCard: {
    backgroundColor: colors.surface,
    borderColor: colors.border,
    marginBottom: 12,
    paddingHorizontal: 13,
  },
  milestoneRow: {
    alignItems: 'center',
    flexDirection: 'row',
    minHeight: 62,
  },
  milestoneDivider: {
    borderBottomColor: colors.border,
    borderBottomWidth: 1,
  },
  milestoneCopy: {
    flex: 1,
    marginLeft: 11,
  },
  milestoneTitle: {
    color: colors.text,
    fontSize: 11,
    fontWeight: '800',
  },
  milestoneDetail: {
    color: colors.muted,
    fontSize: 9,
    marginTop: 4,
  },
  milestoneStatus: {
    color: colors.subtle,
    fontSize: 8,
    fontWeight: '800',
    marginLeft: 5,
  },
  milestoneStatusComplete: {
    color: operationColors.reward.accent,
  },
  currencyCard: {
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderColor: colors.border,
    flexDirection: 'row',
    marginTop: 2,
    padding: 14,
  },
  currencyBadge: {
    marginRight: 11,
  },
  menuCopy: {
    flex: 1,
  },
  menuTitle: {
    color: colors.text,
    fontSize: 11,
    fontWeight: '800',
  },
  menuSubtitle: {
    color: colors.muted,
    fontSize: 9,
    marginTop: 4,
  },
  inrPill: {
    backgroundColor: colors.surfaceRaised,
    borderColor: colors.border,
    borderRadius: 8,
    borderWidth: 1,
    paddingHorizontal: 8,
    paddingVertical: 5,
  },
  inrText: {
    color: operationColors.primary.secondary,
    fontSize: 9,
    fontWeight: '800',
  },
  signOutButton: {
    alignItems: 'center',
    backgroundColor: operationColors.cancel.surface,
    borderColor: operationColors.cancel.border,
    borderRadius: 15,
    borderWidth: 1,
    flexDirection: 'row',
    marginTop: 12,
    padding: 12,
  },
  signOutText: {
    color: operationColors.cancel.accent,
    fontSize: 12,
    fontWeight: '800',
    marginLeft: 11,
  },
  footer: {
    color: colors.subtle,
    fontSize: 8,
    fontWeight: '700',
    letterSpacing: 1.1,
    marginTop: 25,
    textAlign: 'center',
  },
});

export default ProfileScreen;
