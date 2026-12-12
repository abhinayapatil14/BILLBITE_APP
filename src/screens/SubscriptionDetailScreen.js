import React, { useMemo, useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { colors } from '../assets';
import {
  AddSubModal,
  AppVisualBadge,
  PptPressable,
  PopCard,
  ScreenHeader,
} from '../components';
import { formatRupees, useSubscriptions } from '../hooks';
import { getAppVisual } from '../theme/appVisuals';
import { operationColors } from '../theme/operationColors';

function SubscriptionDetailScreen({ subscriptionId, onBack }) {
  const {
    subscriptions,
    addSubscription,
    cancelSubscription,
    remindSubscription,
    trimSubscription,
  } = useSubscriptions();
  const [modalVisible, setModalVisible] = useState(false);
  const subscription = subscriptions.find((item) => item.id === subscriptionId);

  const initialValues = useMemo(() => {
    if (!subscription) return {};
    return {
      name: `${subscription.name} copy`,
      category: subscription.category,
      monthlyCost: subscription.monthlyCost,
      billingType: subscription.status,
      renewalDay: subscription.renewalDay
        ? String(subscription.renewalDay)
        : '',
      trialDaysLeft: subscription.trialDaysLeft
        ? String(subscription.trialDaysLeft)
        : '',
      note: subscription.note || '',
    };
  }, [subscription]);

  if (!subscription) {
    return (
      <SafeAreaView style={styles.safeArea} edges={['top']}>
        <View style={styles.content}>
          <ScreenHeader
            title="Subscription not found"
            subtitle="It may have been removed from your list."
            onBack={onBack}
          />
        </View>
      </SafeAreaView>
    );
  }

  const statusLabel = subscription.cancelled
    ? 'Cancelled'
    : subscription.paused
      ? 'Paused'
      : subscription.status === 'trial'
        ? 'Free trial'
        : subscription.status === 'free'
          ? 'Free tier'
          : 'Paid subscription';
  const statusTone = subscription.cancelled
    ? operationColors.cancel
    : subscription.paused || subscription.status === 'trial'
      ? operationColors.remind
      : subscription.status === 'free'
        ? operationColors.reward
        : operationColors.primary;
  const insight = subscription.urgent
    || subscription.warning
    || subscription.tip
    || subscription.trial
    || subscription.note;
  const insightTone = subscription.urgent || subscription.warning
    ? operationColors.cancel
    : subscription.tip
      ? operationColors.reward
      : subscription.trial
        ? operationColors.remind
        : operationColors.primary;
  const visual = getAppVisual(
    subscription.name,
    subscription.category,
    subscription.icon,
    subscription.iconColor,
  );

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <ScreenHeader
          title="Subscription details"
          subtitle="Your plan, billing, and next steps."
          onBack={onBack}
        />
        <PopCard
          effect="zoomIn"
          style={[
            styles.heroCard,
            { backgroundColor: visual.cardSurface, borderColor: visual.border },
          ]}
        >
          <AppVisualBadge
            category={subscription.category}
            icon={subscription.icon}
            iconColor={subscription.iconColor}
            name={subscription.name}
            size={66}
          />
          <Text style={styles.serviceName}>{subscription.name}</Text>
          <Text style={styles.serviceCategory}>{subscription.category}</Text>
          <Text style={styles.price}>
            {formatRupees(subscription.monthlyCost)}
            <Text style={styles.priceUnit}>/mo</Text>
          </Text>
          <View
            style={[
              styles.statusPill,
              {
                backgroundColor: statusTone.surface,
                borderColor: statusTone.border,
              },
            ]}
          >
            <Text style={[styles.statusText, { color: statusTone.accent }]}>
              {statusLabel.toUpperCase()}
            </Text>
          </View>
        </PopCard>

        <Text style={styles.sectionTitle}>Plan overview</Text>
        <PopCard effect="slideUp" style={styles.infoCard}>
          <InfoRow
            icon="🗓️"
            label="Billing cycle"
            value={subscription.status === 'free' ? 'No recurring charge' : 'Monthly'}
          />
          <InfoRow
            icon="⏰"
            label="Next renewal"
            value={subscription.renewalLabel}
          />
          <InfoRow icon="📊" label="Usage" value={subscription.usage || 'Not tracked'} />
          <InfoRow
            icon="⚡"
            label="Priority"
            value={subscription.priority || 'Medium'}
            last
          />
        </PopCard>

        {insight ? (
          <PopCard
            effect="slideUp"
            style={[
              styles.insightCard,
              {
                backgroundColor: insightTone.surface,
                borderColor: insightTone.border,
              },
            ]}
          >
            <Text style={[styles.insightHeading, { color: insightTone.accent }]}>
              INSIGHT FOR YOU ✨
            </Text>
            <Text style={[styles.insightText, { color: insightTone.accent }]}>
              {insight}
            </Text>
          </PopCard>
        ) : null}

        <Text style={styles.sectionTitle}>Quick actions</Text>
        <PptPressable
          onPress={() => setModalVisible(true)}
          style={styles.primaryAction}
        >
          <Text style={styles.primaryActionText}>＋  Edit / Add Similar</Text>
        </PptPressable>
        <View style={styles.secondaryActions}>
          <PptPressable
            onPress={() => remindSubscription(subscription.id)}
            style={styles.secondaryAction}
          >
            <Text style={styles.secondaryActionText}>
              🔔  {subscription.reminderSet ? 'Reminder set' : 'Remind Me'}
            </Text>
          </PptPressable>
          <PptPressable
            disabled={subscription.cancelled || subscription.paused}
            onPress={() => trimSubscription(subscription.id)}
            style={[
              styles.secondaryAction,
              (subscription.cancelled || subscription.paused) &&
                styles.actionDisabled,
            ]}
          >
            <Text style={styles.secondaryActionText}>✂️  Trim / Pause</Text>
          </PptPressable>
        </View>
        <PptPressable
          disabled={subscription.cancelled}
          onPress={() => cancelSubscription(subscription.id)}
          style={[
            styles.cancelAction,
            subscription.cancelled && styles.actionDisabled,
          ]}
        >
          <Text style={styles.cancelActionText}>
            {subscription.cancelled ? '✅  Marked Cancelled' : 'Mark Cancelled'}
          </Text>
        </PptPressable>
      </ScrollView>
      <AddSubModal
        visible={modalVisible}
        initialValues={initialValues}
        onClose={() => setModalVisible(false)}
        onSave={addSubscription}
      />
    </SafeAreaView>
  );
}

function InfoRow({ icon, label, value, last = false }) {
  return (
    <View style={[styles.infoRow, !last && styles.infoBorder]}>
      <Text style={styles.infoIcon}>{icon}</Text>
      <Text style={styles.infoLabel}>{label}</Text>
      <Text style={styles.infoValue}>{value}</Text>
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
    paddingBottom: 34,
  },
  heroCard: {
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderColor: colors.border,
    marginBottom: 22,
    padding: 21,
  },
  serviceName: {
    color: colors.text,
    fontSize: 20,
    fontWeight: '800',
    marginTop: 13,
  },
  serviceCategory: {
    color: colors.muted,
    fontSize: 11,
    marginTop: 4,
  },
  price: {
    color: colors.text,
    fontSize: 28,
    fontWeight: '800',
    marginTop: 14,
  },
  priceUnit: {
    color: colors.muted,
    fontSize: 12,
    fontWeight: '600',
  },
  statusPill: {
    borderColor: operationColors.primary.border,
    borderRadius: 9,
    borderWidth: 1,
    marginTop: 10,
    paddingHorizontal: 10,
    paddingVertical: 6,
  },
  statusText: {
    fontSize: 9,
    fontWeight: '800',
    letterSpacing: 0.6,
  },
  sectionTitle: {
    color: colors.text,
    fontSize: 14,
    fontWeight: '800',
    marginBottom: 10,
    marginTop: 4,
  },
  infoCard: {
    marginBottom: 15,
    paddingHorizontal: 14,
  },
  infoRow: {
    alignItems: 'center',
    flexDirection: 'row',
    minHeight: 48,
  },
  infoBorder: {
    borderBottomColor: colors.border,
    borderBottomWidth: 1,
  },
  infoIcon: {
    fontSize: 15,
    marginRight: 10,
  },
  infoLabel: {
    color: colors.muted,
    flex: 1,
    fontSize: 11,
  },
  infoValue: {
    color: colors.text,
    fontSize: 11,
    fontWeight: '700',
  },
  insightCard: {
    marginBottom: 20,
    padding: 14,
  },
  insightHeading: {
    fontSize: 9,
    fontWeight: '800',
    letterSpacing: 1,
  },
  insightText: {
    fontSize: 12,
    lineHeight: 18,
    marginTop: 8,
  },
  primaryAction: {
    alignItems: 'center',
    backgroundColor: operationColors.primary.accent,
    borderRadius: 13,
    paddingVertical: 14,
  },
  primaryActionText: {
    color: colors.background,
    fontSize: 12,
    fontWeight: '800',
  },
  secondaryActions: {
    flexDirection: 'row',
    gap: 9,
    marginTop: 10,
  },
  secondaryAction: {
    alignItems: 'center',
    backgroundColor: operationColors.remind.surface,
    borderColor: operationColors.remind.border,
    borderRadius: 12,
    borderWidth: 1,
    flex: 1,
    paddingVertical: 12,
  },
  secondaryActionText: {
    color: operationColors.remind.accent,
    fontSize: 10,
    fontWeight: '700',
  },
  cancelAction: {
    alignItems: 'center',
    backgroundColor: operationColors.cancel.surface,
    borderColor: operationColors.cancel.border,
    borderRadius: 12,
    borderWidth: 1,
    marginTop: 10,
    paddingVertical: 12,
  },
  cancelActionText: {
    color: operationColors.cancel.accent,
    fontSize: 11,
    fontWeight: '800',
  },
  actionDisabled: {
    opacity: 0.45,
  },
});

export default SubscriptionDetailScreen;
