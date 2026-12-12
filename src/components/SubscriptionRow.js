import React from 'react';
import { Animated, StyleSheet, Text, View } from 'react-native';
import { colors } from '../assets';
import { formatRupees } from '../hooks/useSubscriptions';
import usePulseAnimation from '../hooks/usePulseAnimation';
import { getAppVisual } from '../theme/appVisuals';
import { operationColors } from '../theme/operationColors';
import AppVisualBadge from './AppVisualBadge';
import { PptPressable } from './PptMotion';
import PopCard from './PopCard';

function SubscriptionRow({
  subscription,
  onToggle,
  onCancel,
  onRemind,
  onPress,
  compact = false,
  delay = 0,
}) {
  const {
    name,
    category,
    renewalLabel,
    monthlyCost,
    status,
    warning,
    tip,
    urgent,
    trial,
    trialDaysLeft,
    icon,
    iconColor,
    paused,
    cancelled,
    reminderSet,
  } = subscription;
  const urgentPulse = usePulseAnimation(status === 'trial');
  const savingPulse = usePulseAnimation(Boolean(tip));
  const visual = getAppVisual(name, category, icon, iconColor);

  const message = urgent || trial || warning || tip;
  const messageColor =
    urgent || warning
      ? operationColors.cancel.accent
      : tip
        ? operationColors.reward.accent
        : operationColors.remind.accent;
  const messageSurface =
    urgent || warning
      ? operationColors.cancel.surface
      : tip
        ? operationColors.reward.surface
        : operationColors.remind.surface;
  const statusLabel = cancelled
    ? 'Cancelled'
    : paused
      ? 'Paused'
      : status === 'trial'
        ? trialDaysLeft <= 2
          ? 'ENDS SOON'
          : 'FREE TRIAL'
        : status === 'free'
          ? 'FREE TIER'
          : null;
  const badgeColor = cancelled
    ? operationColors.cancel.accent
    : paused || status === 'trial'
      ? operationColors.remind.accent
      : status === 'free'
        ? operationColors.reward.accent
        : colors.muted;

  return (
    <PopCard
      delay={delay}
      effect="slideUp"
      style={[
        styles.card,
        { backgroundColor: visual.cardSurface, borderColor: visual.border },
      ]}
    >
      <View>
        {onPress ? (
          <PptPressable onPress={onPress} style={styles.rowPressable}>
            <SubscriptionIdentity
              category={category}
              icon={icon}
              iconColor={iconColor}
              name={name}
              renewalLabel={renewalLabel}
              status={status}
              statusLabel={statusLabel}
              badgeColor={badgeColor}
              cancelled={cancelled}
              paused={paused}
              urgentPulse={urgentPulse}
              trialDaysLeft={trialDaysLeft}
              monthlyCost={monthlyCost}
            />
          </PptPressable>
        ) : (
          <SubscriptionIdentity
            category={category}
            icon={icon}
            iconColor={iconColor}
            name={name}
            renewalLabel={renewalLabel}
            status={status}
            statusLabel={statusLabel}
            badgeColor={badgeColor}
            cancelled={cancelled}
            paused={paused}
            urgentPulse={urgentPulse}
            trialDaysLeft={trialDaysLeft}
            monthlyCost={monthlyCost}
          />
        )}
      </View>

      {message ? (
        <Animated.View
          style={[
            styles.messageBox,
            { backgroundColor: messageSurface },
            tip
              ? {
                  opacity: savingPulse.opacity,
                  transform: [{ scale: savingPulse.scale }],
                }
              : null,
          ]}
        >
          <Text style={[styles.messageText, { color: messageColor }]}>
            {message}
          </Text>
        </Animated.View>
      ) : null}

      {!compact && (onToggle || onCancel || onRemind) ? (
        <View style={styles.actions}>
          {onRemind ? (
            <PptPressable
              onPress={() => onRemind(subscription.id)}
              style={[styles.textButton, styles.remindButton]}
            >
              <Text style={styles.remindText}>
                {reminderSet ? '✅ Reminder set' : 'Remind me'}
              </Text>
            </PptPressable>
          ) : null}
          {onToggle && !cancelled ? (
            <PptPressable
              onPress={() => onToggle(subscription.id)}
              style={[styles.textButton, styles.pauseButton]}
            >
              <Text style={styles.pauseText}>{paused ? 'Resume' : 'Pause'}</Text>
            </PptPressable>
          ) : null}
          {onCancel && !cancelled ? (
            <PptPressable
              onPress={() => onCancel(subscription.id)}
              style={styles.cancelButton}
            >
              <Text style={styles.cancelText}>Cancel</Text>
            </PptPressable>
          ) : null}
        </View>
      ) : null}
    </PopCard>
  );
}

function SubscriptionIdentity({
  category,
  icon,
  iconColor,
  name,
  renewalLabel,
  status,
  statusLabel,
  badgeColor,
  cancelled,
  paused,
  urgentPulse,
  trialDaysLeft,
  monthlyCost,
}) {
  return (
      <View style={styles.row}>
        <AppVisualBadge
          category={category}
          icon={icon}
          iconColor={iconColor}
          name={name}
        />
        <View style={styles.details}>
          <View style={styles.titleLine}>
            <Text numberOfLines={1} style={styles.name}>
              {name}
            </Text>
            {statusLabel ? (
              <Animated.View
                style={[
                  styles.statusPill,
                  {
                    backgroundColor:
                      status === 'trial'
                        ? operationColors.remind.surface
                        : status === 'free'
                          ? operationColors.reward.surface
                          : cancelled
                            ? operationColors.cancel.surface
                            : paused
                              ? operationColors.remind.surface
                              : operationColors.primary.surface,
                  },
                  status === 'trial'
                    ? {
                        opacity: urgentPulse.opacity,
                        transform: [{ scale: urgentPulse.scale }],
                      }
                    : null,
                ]}
              >
                <Text style={[styles.statusText, { color: badgeColor }]}>
                  {statusLabel}
                </Text>
              </Animated.View>
            ) : null}
          </View>
          <Text style={styles.meta}>
            {category} · {renewalLabel}
          </Text>
        </View>
        <View style={styles.priceBlock}>
          <Text style={styles.price}>{formatRupees(monthlyCost)}</Text>
          <Text style={styles.perMonth}>/mo</Text>
        </View>
      </View>
  );
}

const styles = StyleSheet.create({
  card: {
    marginBottom: 10,
    padding: 14,
  },
  rowPressable: {
    borderRadius: 13,
  },
  row: {
    alignItems: 'center',
    flexDirection: 'row',
  },
  details: {
    flex: 1,
    minWidth: 0,
    marginLeft: 12,
  },
  titleLine: {
    alignItems: 'center',
    flexDirection: 'row',
  },
  name: {
    color: colors.text,
    flexShrink: 1,
    fontSize: 14,
    fontWeight: '700',
  },
  meta: {
    color: colors.muted,
    fontSize: 11,
    marginTop: 5,
  },
  statusPill: {
    borderRadius: 8,
    marginLeft: 7,
    paddingHorizontal: 6,
    paddingVertical: 3,
  },
  statusText: {
    fontSize: 8,
    fontWeight: '800',
    letterSpacing: 0.5,
  },
  priceBlock: {
    alignItems: 'flex-end',
    flexDirection: 'row',
    marginLeft: 8,
  },
  price: {
    color: colors.text,
    fontSize: 14,
    fontWeight: '800',
  },
  perMonth: {
    color: colors.muted,
    fontSize: 10,
    marginBottom: 1,
  },
  messageBox: {
    borderRadius: 10,
    marginTop: 11,
    paddingHorizontal: 10,
    paddingVertical: 8,
  },
  messageText: {
    fontSize: 11,
    fontWeight: '600',
    lineHeight: 16,
  },
  actions: {
    alignItems: 'center',
    borderTopColor: colors.border,
    borderTopWidth: 1,
    flexDirection: 'row',
    gap: 16,
    marginTop: 12,
    paddingTop: 10,
  },
  textButton: {
    paddingVertical: 3,
  },
  remindButton: {
    backgroundColor: operationColors.remind.surface,
    borderColor: operationColors.remind.border,
    borderRadius: 7,
    borderWidth: 1,
    paddingHorizontal: 8,
    paddingVertical: 5,
  },
  remindText: {
    color: operationColors.remind.accent,
    fontSize: 11,
    fontWeight: '700',
  },
  pauseButton: {
    backgroundColor: operationColors.remind.surface,
    borderColor: operationColors.remind.border,
    borderRadius: 7,
    borderWidth: 1,
    paddingHorizontal: 8,
    paddingVertical: 5,
  },
  pauseText: {
    color: operationColors.remind.accent,
    fontSize: 11,
    fontWeight: '700',
  },
  cancelButton: {
    alignItems: 'center',
    backgroundColor: operationColors.cancel.surface,
    borderColor: operationColors.cancel.border,
    borderRadius: 7,
    borderWidth: 1,
    marginLeft: 'auto',
    paddingHorizontal: 9,
    paddingVertical: 5,
  },
  cancelText: {
    color: operationColors.cancel.accent,
    fontSize: 11,
    fontWeight: '700',
  },
});

export default SubscriptionRow;
