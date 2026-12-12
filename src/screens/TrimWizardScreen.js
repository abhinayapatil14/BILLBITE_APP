import React, { useMemo, useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { colors } from '../assets';
import {
  AppVisualBadge,
  PptMotion,
  PptPressable,
  ScreenHeader,
} from '../components';
import { formatRupees, useSubscriptions } from '../hooks';
import { getAppVisual } from '../theme/appVisuals';
import { operationColors } from '../theme/operationColors';

const savingsEstimates = {
  netflix: 649,
  'spotify-duo': 149,
  icloud: 552,
};

function TrimWizardScreen({ onBack }) {
  const { subscriptions, trimSubscription } = useSubscriptions();
  const candidates = subscriptions.filter(
    (item) =>
      !item.cancelled &&
      !item.paused &&
      (item.usage === 'Unused' || Boolean(item.tip)),
  );
  const [selectedIds, setSelectedIds] = useState(['netflix']);

  const selectedSavings = useMemo(
    () =>
      candidates
        .filter((item) => selectedIds.includes(item.id))
        .reduce((total, item) => total + (savingsEstimates[item.id] || 0), 0),
    [candidates, selectedIds],
  );

  const toggleSelected = (id) => {
    setSelectedIds((current) =>
      current.includes(id)
        ? current.filter((selectedId) => selectedId !== id)
        : [...current, id],
    );
  };

  const applyTrims = () => {
    selectedIds.forEach((id) => trimSubscription(id));
    setSelectedIds([]);
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <ScreenHeader
          title="Trim unused plans"
          subtitle="Keep what you love. Pause what you don’t."
          onBack={onBack}
        />
        <PptMotion effect="zoomIn" style={styles.savingsCard}>
          <Text style={styles.eyebrow}>YOUR POTENTIAL SAVINGS</Text>
          <Text style={styles.savingsAmount}>{formatRupees(selectedSavings)}<Text style={styles.month}>/mo</Text></Text>
          <Text style={styles.savingsProjection}>
            That’s {formatRupees(selectedSavings * 12)} back in your year.
          </Text>
          <View style={styles.savingsDivider} />
          <View style={styles.metricRow}>
            <Metric label="MONTHLY" value={`${formatRupees(selectedSavings)}/mo`} />
            <Metric label="YEARLY" value={`${formatRupees(selectedSavings * 12)}/yr`} />
          </View>
        </PptMotion>
        <Text style={styles.sectionTitle}>Worth a second look ✨</Text>
        <Text style={styles.sectionCaption}>
          Select plans with low usage or a cheaper alternative.
        </Text>
        {candidates.map((item, index) => {
          const selected = selectedIds.includes(item.id);
          const savings = savingsEstimates[item.id] || 0;
          const visual = getAppVisual(
            item.name,
            item.category,
            item.icon,
            item.iconColor,
          );
          return (
            <PptMotion
              key={item.id}
              delay={index * 70}
              effect="slideUp"
              onPress={() => toggleSelected(item.id)}
              style={[
                styles.candidateCard,
                { backgroundColor: visual.cardSurface, borderColor: visual.border },
                selected && styles.candidateSelected,
              ]}
            >
              <View style={styles.candidateRow}>
                <AppVisualBadge
                  category={item.category}
                  icon={item.icon}
                  iconColor={item.iconColor}
                  name={item.name}
                  size={42}
                />
                <View style={styles.candidateCopy}>
                  <Text style={styles.candidateName}>{item.name}</Text>
                  <Text style={styles.candidateInsight}>
                    {item.warning || item.tip || `${item.usage} usage`}
                  </Text>
                </View>
                <View style={styles.checkColumn}>
                  <Text style={[styles.estimate, selected && styles.selectedEstimate]}>
                    {savings ? `+${formatRupees(savings)}/mo` : 'Review'}
                  </Text>
                  <View style={[styles.checkbox, selected && styles.checkboxSelected]}>
                    {selected ? <Text style={styles.check}>✓</Text> : null}
                  </View>
                </View>
              </View>
            </PptMotion>
          );
        })}
        <PptPressable
          disabled={!selectedIds.length}
          onPress={applyTrims}
          style={[
            styles.applyButton,
            !selectedIds.length && styles.applyButtonDisabled,
          ]}
        >
          <Text style={styles.applyText}>
            ✂️  Pause selected {selectedIds.length ? `· Save ${formatRupees(selectedSavings)}/mo` : ''}
          </Text>
        </PptPressable>
        <Text style={styles.disclaimer}>
          Estimated savings are based on current monthly cost and suggested plan changes.
        </Text>
      </ScrollView>
    </SafeAreaView>
  );
}

function Metric({ label, value }) {
  return (
    <View>
      <Text style={styles.metricLabel}>{label}</Text>
      <Text style={styles.metricValue}>{value}</Text>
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
  savingsCard: {
    backgroundColor: operationColors.reward.surface,
    borderColor: operationColors.reward.border,
    borderRadius: 22,
    borderWidth: 1,
    marginBottom: 25,
    padding: 18,
  },
  eyebrow: {
    color: operationColors.reward.accent,
    fontSize: 9,
    fontWeight: '800',
    letterSpacing: 1.4,
  },
  savingsAmount: {
    color: colors.text,
    fontSize: 34,
    fontWeight: '800',
    marginTop: 6,
  },
  month: {
    color: colors.muted,
    fontSize: 13,
    fontWeight: '600',
  },
  savingsProjection: {
    color: operationColors.reward.accent,
    fontSize: 11,
    marginTop: 4,
  },
  savingsDivider: {
    backgroundColor: colors.border,
    height: 1,
    marginVertical: 16,
  },
  metricRow: {
    flexDirection: 'row',
    gap: 42,
  },
  metricLabel: {
    color: colors.muted,
    fontSize: 8,
    fontWeight: '800',
    letterSpacing: 1,
  },
  metricValue: {
    color: operationColors.reward.accent,
    fontSize: 12,
    fontWeight: '800',
    marginTop: 4,
  },
  sectionTitle: {
    color: colors.text,
    fontSize: 16,
    fontWeight: '800',
  },
  sectionCaption: {
    color: colors.muted,
    fontSize: 11,
    marginBottom: 14,
    marginTop: 5,
  },
  candidateCard: {
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderRadius: 17,
    borderWidth: 1,
    marginBottom: 10,
    padding: 14,
  },
  candidateSelected: {
    borderColor: operationColors.primary.accent,
  },
  candidateRow: {
    alignItems: 'center',
    flexDirection: 'row',
  },
  candidateCopy: {
    flex: 1,
    marginLeft: 11,
  },
  candidateName: {
    color: colors.text,
    fontSize: 13,
    fontWeight: '800',
  },
  candidateInsight: {
    color: colors.muted,
    fontSize: 10,
    lineHeight: 15,
    marginTop: 5,
  },
  checkColumn: {
    alignItems: 'flex-end',
    marginLeft: 8,
  },
  estimate: {
    color: colors.muted,
    fontSize: 9,
    fontWeight: '700',
    marginBottom: 8,
  },
  selectedEstimate: {
    color: operationColors.reward.accent,
  },
  checkbox: {
    alignItems: 'center',
    borderColor: colors.border,
    borderRadius: 7,
    borderWidth: 1,
    height: 22,
    justifyContent: 'center',
    width: 22,
  },
  checkboxSelected: {
    backgroundColor: operationColors.primary.accent,
    borderColor: operationColors.primary.accent,
  },
  check: {
    color: colors.background,
    fontSize: 13,
    fontWeight: '800',
  },
  applyButton: {
    alignItems: 'center',
    backgroundColor: operationColors.remind.surface,
    borderColor: operationColors.remind.border,
    borderWidth: 1,
    borderRadius: 14,
    marginTop: 12,
    paddingVertical: 15,
  },
  applyButtonDisabled: {
    backgroundColor: colors.surfaceRaised,
  },
  applyText: {
    color: operationColors.remind.accent,
    fontSize: 12,
    fontWeight: '800',
  },
  disclaimer: {
    color: colors.subtle,
    fontSize: 9,
    lineHeight: 14,
    marginTop: 12,
    textAlign: 'center',
  },
});

export default TrimWizardScreen;
