import React from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { colors } from '../assets';
import { PptPressable, PopCard, ScreenHeader, SubscriptionRow } from '../components';
import { formatRupees, useSubscriptions } from '../hooks';
import { operationColors } from '../theme/operationColors';

function ExpiringTrialsScreen({ onBack, onNavigate }) {
  const {
    subscriptions,
    cancelAllTrials,
    cancelSubscription,
    remindSubscription,
  } = useSubscriptions();
  const trials = subscriptions.filter(
    (item) => item.status === 'trial' && !item.cancelled,
  );
  const totalMonthly = trials.reduce((sum, item) => sum + item.monthlyCost, 0);

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <ScreenHeader
          title="Trials ending soon ⏳"
          subtitle="A quick check-in before billing begins."
          onBack={onBack}
        />
        <PopCard effect="zoomIn" style={styles.summaryCard}>
          <Text style={styles.summaryEyebrow}>POTENTIAL CHARGES AHEAD</Text>
          <Text style={styles.summaryAmount}>{formatRupees(totalMonthly)}<Text style={styles.summaryUnit}>/mo</Text></Text>
          <Text style={styles.summarySub}>
            Cancel before renewal to avoid {formatRupees(totalMonthly * 12)}/yr in charges.
          </Text>
          <View style={styles.bulkRow}>
            <Text style={styles.trialCount}>{trials.length} active trial{trials.length === 1 ? '' : 's'}</Text>
            <PptPressable
              disabled={!trials.length}
              onPress={cancelAllTrials}
              style={[
                styles.bulkButton,
                !trials.length && styles.bulkButtonDisabled,
              ]}
            >
              <Text style={styles.bulkButtonText}>Cancel all</Text>
            </PptPressable>
          </View>
        </PopCard>
        {trials.map((item, index) => (
          <SubscriptionRow
            key={item.id}
            subscription={item}
            onPress={() => onNavigate('detail', item.id)}
            onRemind={remindSubscription}
            onCancel={cancelSubscription}
            delay={index * 80}
          />
        ))}
        {!trials.length ? (
          <View style={styles.emptyState}>
            <Text style={styles.emptyIcon}>✅</Text>
            <Text style={styles.emptyTitle}>All clear</Text>
            <Text style={styles.emptyCopy}>You don’t have any active trials ending soon.</Text>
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
    paddingBottom: 28,
  },
  summaryCard: {
    backgroundColor: colors.surface,
    borderColor: colors.border,
    marginBottom: 17,
    padding: 17,
  },
  summaryEyebrow: {
    color: operationColors.remind.accent,
    fontSize: 9,
    fontWeight: '800',
    letterSpacing: 1.2,
  },
  summaryAmount: {
    color: colors.text,
    fontSize: 31,
    fontWeight: '800',
    marginTop: 5,
  },
  summaryUnit: {
    color: colors.muted,
    fontSize: 12,
  },
  summarySub: {
    color: colors.muted,
    fontSize: 10,
    lineHeight: 15,
    marginTop: 5,
  },
  bulkRow: {
    alignItems: 'center',
    borderTopColor: colors.border,
    borderTopWidth: 1,
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 14,
    paddingTop: 12,
  },
  trialCount: {
    color: colors.text,
    fontSize: 11,
    fontWeight: '700',
  },
  bulkButton: {
    backgroundColor: operationColors.cancel.surface,
    borderColor: operationColors.cancel.border,
    borderRadius: 10,
    borderWidth: 1,
    paddingHorizontal: 13,
    paddingVertical: 8,
  },
  bulkButtonDisabled: {
    opacity: 0.45,
  },
  bulkButtonText: {
    color: operationColors.cancel.accent,
    fontSize: 10,
    fontWeight: '800',
  },
  emptyState: {
    alignItems: 'center',
    paddingVertical: 55,
  },
  emptyIcon: {
    fontSize: 36,
  },
  emptyTitle: {
    color: colors.text,
    fontSize: 15,
    fontWeight: '800',
    marginTop: 13,
  },
  emptyCopy: {
    color: colors.muted,
    fontSize: 11,
    marginTop: 5,
  },
});

export default ExpiringTrialsScreen;
