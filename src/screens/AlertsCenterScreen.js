import React, { useMemo } from 'react';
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
import { getAppVisual } from '../theme/appVisuals';
import { operationColors } from '../theme/operationColors';

function AlertsCenterScreen({ onBack, onNavigate }) {
  const { subscriptions, summary } = useSubscriptions();

  const alerts = useMemo(() => {
    const trialAlerts = subscriptions
      .filter((item) => item.status === 'trial' && !item.cancelled)
      .map((item) => ({
        id: `trial-${item.id}`,
        subscriptionId: item.id,
        title: `${item.name} trial ends in ${item.trialDaysLeft} days`,
        detail: `${formatRupees(item.monthlyCost)}/mo if you keep it`,
        name: item.name,
        category: item.category,
        icon: item.icon,
        iconColor: item.iconColor,
        tone: operationColors.remind,
      }));
    const billingAlerts = subscriptions
      .filter(
        (item) =>
          item.status === 'paid' &&
          !item.cancelled &&
          !item.paused &&
          item.renewalDay,
      )
      .map((item) => ({
        id: `billing-${item.id}`,
        subscriptionId: item.id,
        title: `${item.name} renews ${item.renewalLabel}`,
        detail: `${formatRupees(item.monthlyCost)}/mo upcoming`,
        name: item.name,
        category: item.category,
        icon: item.icon,
        iconColor: item.iconColor,
        tone: operationColors.primary,
      }));
    const reminderAlerts = subscriptions
      .filter((item) => item.reminderSet && !item.cancelled)
      .map((item) => ({
        id: `reminder-${item.id}`,
        subscriptionId: item.id,
        title: `${item.name} reminder is set`,
        detail: `Renewal ${item.renewalLabel}`,
        name: item.name,
        category: item.category,
        icon: item.icon,
        iconColor: item.iconColor,
        tone: operationColors.remind,
      }));
    return [...trialAlerts, ...billingAlerts, ...reminderAlerts];
  }, [subscriptions]);

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <ScreenHeader
          title="Alerts & reminders 🔔"
          subtitle="Billing dates, trial endings, and savings."
          onBack={onBack}
        />
        <PopCard effect="zoomIn" style={styles.milestoneCard}>
          <View style={styles.milestoneIcon}>
            <Text style={styles.milestoneGlyph}>✨</Text>
          </View>
          <View style={styles.milestoneCopy}>
            <Text style={styles.milestoneTitle}>You’re making progress</Text>
            <Text style={styles.milestoneDetail}>
              You could save {formatRupees(summary.savings)} every month.
            </Text>
          </View>
        </PopCard>
        <View style={styles.sectionRow}>
          <Text style={styles.sectionTitle}>Recent alerts</Text>
          <Text style={styles.alertCount}>{alerts.length} active</Text>
        </View>
        {alerts.map((alert, index) => (
          <PptPressable
            key={alert.id}
            onPress={() => onNavigate('detail', alert.subscriptionId)}
            style={[
              styles.alertCard,
              {
                backgroundColor: getAppVisual(
                  alert.name,
                  alert.category,
                  alert.icon,
                  alert.iconColor,
                ).cardSurface,
                borderColor: alert.tone.border,
              },
            ]}
          >
            <AppVisualBadge
              category={alert.category}
              icon={alert.icon}
              iconColor={alert.iconColor}
              name={alert.name}
              size={42}
            />
            <View style={styles.alertCopy}>
              <Text style={styles.alertTitle}>{alert.title}</Text>
              <Text style={styles.alertDetail}>{alert.detail}</Text>
            </View>
            <Text style={styles.chevron}>›</Text>
          </PptPressable>
        ))}
        {!alerts.length ? (
          <View style={styles.emptyState}>
            <Text style={styles.emptyGlyph}>✅</Text>
            <Text style={styles.emptyTitle}>You’re all caught up</Text>
            <Text style={styles.emptySubtitle}>New billing alerts will show up here.</Text>
          </View>
        ) : null}
      </ScrollView>
    </SafeAreaView>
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
    paddingBottom: 30,
  },
  milestoneCard: {
    alignItems: 'center',
    backgroundColor: operationColors.reward.surface,
    borderColor: operationColors.reward.border,
    flexDirection: 'row',
    marginBottom: 24,
    padding: 15,
  },
  milestoneIcon: {
    alignItems: 'center',
    backgroundColor: colors.surfaceRaised,
    borderRadius: 14,
    height: 44,
    justifyContent: 'center',
    marginRight: 12,
    width: 44,
  },
  milestoneGlyph: {
    fontSize: 21,
  },
  milestoneCopy: {
    flex: 1,
  },
  milestoneTitle: {
    color: colors.text,
    fontSize: 12,
    fontWeight: '800',
  },
  milestoneDetail: {
    color: operationColors.reward.accent,
    fontSize: 10,
    marginTop: 5,
  },
  sectionRow: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  sectionTitle: {
    color: colors.text,
    fontSize: 14,
    fontWeight: '800',
  },
  alertCount: {
    color: colors.muted,
    fontSize: 10,
  },
  alertCard: {
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderRadius: 16,
    borderWidth: 1,
    flexDirection: 'row',
    marginBottom: 9,
    padding: 13,
  },
  alertCopy: {
    flex: 1,
    marginLeft: 11,
  },
  alertTitle: {
    color: colors.text,
    fontSize: 11,
    fontWeight: '700',
  },
  alertDetail: {
    color: colors.muted,
    fontSize: 10,
    marginTop: 5,
  },
  chevron: {
    color: colors.subtle,
    fontSize: 22,
    marginLeft: 8,
  },
  emptyState: {
    alignItems: 'center',
    paddingVertical: 50,
  },
  emptyGlyph: {
    fontSize: 34,
  },
  emptyTitle: {
    color: colors.text,
    fontSize: 14,
    fontWeight: '800',
    marginTop: 13,
  },
  emptySubtitle: {
    color: colors.muted,
    fontSize: 10,
    marginTop: 5,
  },
});

export default AlertsCenterScreen;
