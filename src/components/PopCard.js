import React from 'react';
import { StyleSheet } from 'react-native';
import { colors } from '../assets';
import PptMotion from './PptMotion';

export function PopCard({
  children,
  delay = 0,
  duration = 360,
  effect = 'popIn',
  onPress,
  style,
  contentStyle,
  accessibilityLabel,
}) {
  return (
    <PptMotion
      accessibilityRole={onPress ? 'button' : undefined}
      accessibilityLabel={accessibilityLabel}
      delay={delay}
      duration={duration}
      effect={effect}
      onPress={onPress}
      style={[styles.card, style]}
      contentStyle={contentStyle}
    >
      {children}
    </PptMotion>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderRadius: 20,
    borderWidth: 1,
  },
});

export default PopCard;
