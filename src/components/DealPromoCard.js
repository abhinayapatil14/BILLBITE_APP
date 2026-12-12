import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { colors } from '../assets';
import { getAppVisual } from '../theme/appVisuals';
import { operationColors } from '../theme/operationColors';
import AppVisualBadge from './AppVisualBadge';
import { PptPressable } from './PptMotion';
import PopCard from './PopCard';

function DealPromoCard({ deal, claimed, onClaim, delay = 0 }) {
  const visual = getAppVisual(deal.title, deal.provider, deal.icon, deal.iconColor);
  const badgeColor =
    deal.badge === 'FREE'
      ? operationColors.reward.accent
      : deal.badge === 'STUDENT PERK'
        ? operationColors.primary.secondary
        : operationColors.remind.accent;

  return (
    <PopCard
      delay={delay}
      effect="wipeRight"
      style={[
        styles.card,
        { backgroundColor: visual.cardSurface, borderColor: visual.border },
      ]}
    >
      <View style={styles.topLine}>
        <AppVisualBadge
          category={deal.provider}
          icon={deal.icon}
          iconColor={visual.accent}
          name={deal.title}
          size={42}
        />
        <View style={styles.dealMeta}>
          <View
            style={[
              styles.badge,
              {
                backgroundColor:
                  deal.badge === 'FREE'
                    ? operationColors.reward.surface
                    : deal.badge === 'STUDENT PERK'
                      ? operationColors.primary.surface
                      : operationColors.remind.surface,
              },
            ]}
          >
            <Text style={[styles.badgeText, { color: badgeColor }]}>
              {deal.badge}
            </Text>
          </View>
          <Text numberOfLines={1} style={styles.provider}>{deal.provider}</Text>
        </View>
      </View>
      {deal.id === 'ott-bundle' ? <StreamingArtwork /> : null}
      <Text style={styles.title}>{deal.title}</Text>
      <Text style={styles.description}>{deal.description}</Text>
      <PptPressable
        disabled={claimed}
        onPress={() => onClaim(deal.id)}
        style={[styles.button, claimed && styles.claimedButton]}
      >
        <Text style={styles.buttonText}>
          {claimed ? '✓ Tracking' : 'Claim & Track'}
        </Text>
      </PptPressable>
    </PopCard>
  );
}

function StreamingArtwork() {
  return (
    <View style={styles.streamingStrip}>
      <View style={[styles.streamingTile, styles.netflixTile]}>
        <Text style={styles.netflixMark}>N</Text>
      </View>
      <View style={[styles.streamingTile, styles.playTile]}>
        <Text style={styles.playMark}>▶</Text>
      </View>
      <View style={[styles.streamingTile, styles.plusTile]}>
        <Text style={styles.plusMark}>+</Text>
      </View>
      <View style={styles.streamingCopy}>
        <Text style={styles.streamingTitle}>STREAMING BUNDLE</Text>
        <Text style={styles.streamingSubtitle}>3 perks · 1 easy plan</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    marginRight: 12,
    padding: 16,
    width: 254,
  },
  topLine: {
    alignItems: 'flex-start',
    flexDirection: 'row',
    gap: 10,
    marginBottom: 12,
  },
  dealMeta: {
    alignItems: 'flex-start',
    flex: 1,
    gap: 6,
  },
  badge: {
    borderRadius: 8,
    paddingHorizontal: 8,
    paddingVertical: 5,
  },
  badgeText: {
    fontSize: 9,
    fontWeight: '800',
    letterSpacing: 0.6,
  },
  provider: {
    color: colors.subtle,
    fontSize: 10,
  },
  streamingStrip: {
    alignItems: 'center',
    backgroundColor: colors.surfaceRaised,
    borderColor: colors.border,
    borderRadius: 13,
    borderWidth: 1,
    flexDirection: 'row',
    gap: 6,
    marginBottom: 12,
    padding: 8,
  },
  streamingTile: {
    alignItems: 'center',
    borderRadius: 8,
    height: 29,
    justifyContent: 'center',
    width: 29,
  },
  netflixTile: {
    backgroundColor: operationColors.cancel.surface,
  },
  netflixMark: {
    color: operationColors.cancel.accent,
    fontSize: 18,
    fontWeight: '900',
  },
  playTile: {
    backgroundColor: operationColors.reward.surface,
  },
  playMark: {
    color: operationColors.reward.accent,
    fontSize: 11,
  },
  plusTile: {
    backgroundColor: operationColors.primary.surface,
  },
  plusMark: {
    color: operationColors.primary.secondary,
    fontSize: 17,
    fontWeight: '800',
  },
  streamingCopy: {
    flex: 1,
    marginLeft: 3,
  },
  streamingTitle: {
    color: operationColors.reward.accent,
    fontSize: 7,
    fontWeight: '800',
    letterSpacing: 0.5,
  },
  streamingSubtitle: {
    color: colors.muted,
    fontSize: 8,
    marginTop: 3,
  },
  title: {
    color: colors.text,
    fontSize: 15,
    fontWeight: '800',
    lineHeight: 21,
  },
  description: {
    color: colors.muted,
    fontSize: 11,
    lineHeight: 17,
    marginTop: 7,
    minHeight: 34,
  },
  button: {
    alignItems: 'center',
    backgroundColor: operationColors.reward.surface,
    borderColor: operationColors.reward.border,
    borderWidth: 1,
    borderRadius: 11,
    marginTop: 14,
    paddingVertical: 11,
  },
  claimedButton: {
    backgroundColor: operationColors.reward.border,
  },
  buttonText: {
    color: operationColors.reward.accent,
    fontSize: 12,
    fontWeight: '800',
  },
});

export default DealPromoCard;
