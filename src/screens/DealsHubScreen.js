import React, { useMemo, useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { colors } from '../assets';
import {
  AppVisualBadge,
  DealPromoCard,
  PopCard,
  PptPressable,
} from '../components';
import { useSubscriptions } from '../hooks';
import { operationColors } from '../theme/operationColors';

const dealFilters = [
  ['trending', '🔥 Trending'],
  ['student', '🎓 Student Perks'],
  ['telecom', '📡 Telecom Bundles'],
];

function DealsHubScreen() {
  const { deals, claimedDeals, claimDeal } = useSubscriptions();
  const [activeFilter, setActiveFilter] = useState('trending');

  const visibleDeals = useMemo(
    () => deals.filter((deal) => deal.filter === activeFilter),
    [activeFilter, deals],
  );

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <Text style={styles.title}>Deals & Free Swaps 🎁</Text>
        <Text style={styles.subtitle}>
          Curated zero-cost perks, telecom bundles, and student offers.
        </Text>

        <PopCard style={styles.banner}>
          <View style={styles.bannerCopy}>
            <View style={styles.bannerLabel}>
              <Text style={styles.bannerLabelText}>BILLBITE SELECTS</Text>
            </View>
            <Text style={styles.bannerTitle}>Bundle & Save{'\n'}up to 60%</Text>
            <Text style={styles.bannerSubtitle}>
              Find a bundle that fits the way you stream.
            </Text>
            <PptPressable
              onPress={() => setActiveFilter('telecom')}
              style={styles.bannerButton}
            >
              <Text style={styles.bannerButtonText}>Find My Bundle  →</Text>
            </PptPressable>
          </View>
          <View style={styles.bannerArt}>
            <AppVisualBadge
              category="Curated Bundles"
              icon="✦"
              iconColor={operationColors.primary.secondary}
              name="Bundle & Save"
              size={70}
            />
          </View>
        </PopCard>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.filters}
        >
          {dealFilters.map(([key, label]) => {
            const active = activeFilter === key;
            return (
              <PptPressable
                key={key}
                onPress={() => setActiveFilter(key)}
                style={[styles.filterChip, active && styles.filterChipActive]}
              >
                <Text style={[styles.filterText, active && styles.filterTextActive]}>
                  {label}
                </Text>
              </PptPressable>
            );
          })}
        </ScrollView>

        <View style={styles.sectionHeading}>
          <Text style={styles.sectionTitle}>
            {activeFilter === 'trending'
              ? 'Trending right now'
              : activeFilter === 'student'
                ? 'Student-only perks'
                : 'Telecom bundles'}
          </Text>
          <Text style={styles.dealCount}>
            {visibleDeals.length} {visibleDeals.length === 1 ? 'deal' : 'deals'}
          </Text>
        </View>
        {visibleDeals.map((deal, index) => (
          <DealPromoCard
            key={deal.id}
            deal={deal}
            claimed={claimedDeals.includes(deal.id)}
            onClaim={claimDeal}
            delay={index * 70}
          />
        ))}
        {visibleDeals.length === 0 ? (
          <Text style={styles.emptyState}>More offers are on the way.</Text>
        ) : null}
        <View style={styles.tipCard}>
          <Text style={styles.tipIcon}>✦</Text>
          <View style={styles.tipCopy}>
            <Text style={styles.tipTitle}>A little BillBite tip</Text>
            <Text style={styles.tipText}>
              Claim a deal to track it alongside your subscriptions.
            </Text>
          </View>
        </View>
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
    paddingTop: 13,
    paddingBottom: 28,
  },
  title: {
    color: colors.text,
    fontSize: 23,
    fontWeight: '800',
    letterSpacing: -0.5,
  },
  subtitle: {
    color: colors.muted,
    fontSize: 12,
    lineHeight: 18,
    marginTop: 6,
  },
  banner: {
    backgroundColor: colors.surface,
    borderColor: colors.border,
    flexDirection: 'row',
    marginTop: 20,
    minHeight: 190,
    padding: 17,
  },
  bannerCopy: {
    flex: 1,
    zIndex: 1,
  },
  bannerLabel: {
    alignSelf: 'flex-start',
    backgroundColor: operationColors.primary.surface,
    borderColor: operationColors.primary.border,
    borderWidth: 1,
    borderRadius: 7,
    paddingHorizontal: 8,
    paddingVertical: 5,
  },
  bannerLabelText: {
    color: operationColors.primary.secondary,
    fontSize: 8,
    fontWeight: '800',
    letterSpacing: 1,
  },
  bannerTitle: {
    color: colors.text,
    fontSize: 22,
    fontWeight: '800',
    letterSpacing: -0.5,
    lineHeight: 27,
    marginTop: 11,
  },
  bannerSubtitle: {
    color: colors.muted,
    fontSize: 10,
    lineHeight: 15,
    marginTop: 6,
    maxWidth: 195,
  },
  bannerButton: {
    alignSelf: 'flex-start',
    backgroundColor: operationColors.primary.accent,
    borderRadius: 10,
    marginTop: 13,
    paddingHorizontal: 12,
    paddingVertical: 9,
  },
  bannerButtonText: {
    color: colors.background,
    fontSize: 10,
    fontWeight: '800',
  },
  bannerArt: {
    alignItems: 'center',
    justifyContent: 'center',
    width: 86,
  },
  filters: {
    gap: 8,
    paddingVertical: 18,
  },
  filterChip: {
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderRadius: 11,
    borderWidth: 1,
    paddingHorizontal: 12,
    paddingVertical: 9,
  },
  filterChipActive: {
    backgroundColor: operationColors.primary.surface,
    borderColor: operationColors.primary.border,
  },
  filterText: {
    color: colors.muted,
    fontSize: 10,
    fontWeight: '700',
  },
  filterTextActive: {
    color: operationColors.primary.secondary,
  },
  sectionHeading: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  sectionTitle: {
    color: colors.text,
    fontSize: 15,
    fontWeight: '800',
  },
  dealCount: {
    color: colors.muted,
    fontSize: 10,
  },
  emptyState: {
    color: colors.muted,
    fontSize: 12,
    paddingVertical: 32,
    textAlign: 'center',
  },
  tipCard: {
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderRadius: 16,
    borderWidth: 1,
    flexDirection: 'row',
    marginTop: 8,
    padding: 14,
  },
  tipIcon: {
    color: operationColors.reward.accent,
    fontSize: 23,
    marginRight: 12,
  },
  tipCopy: {
    flex: 1,
  },
  tipTitle: {
    color: colors.text,
    fontSize: 11,
    fontWeight: '800',
  },
  tipText: {
    color: colors.muted,
    fontSize: 10,
    lineHeight: 15,
    marginTop: 4,
  },
});

export default DealsHubScreen;
