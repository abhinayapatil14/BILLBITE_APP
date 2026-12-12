import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { getAppVisual } from '../theme/appVisuals';

function AppVisualBadge({
  name,
  category,
  icon,
  iconColor,
  size = 46,
  style,
}) {
  const visual = getAppVisual(name, category, icon, iconColor);
  const compact = size <= 32;

  return (
    <View
      accessible
      accessibilityLabel={`${name || category || 'App'} icon`}
      style={[
        styles.badge,
        {
          backgroundColor: visual.iconSurface,
          borderColor: visual.border,
          height: size,
          width: size,
        },
        style,
      ]}
    >
      <Text
        adjustsFontSizeToFit
        numberOfLines={1}
        style={[
          styles.glyph,
          {
            color: visual.accent,
            fontSize: compact ? size * 0.43 : size * 0.48,
          },
        ]}
      >
        {visual.glyph}
      </Text>
      {!compact ? (
        <Text style={[styles.emoji, { fontSize: Math.max(9, size * 0.2) }]}>
          {visual.emoji}
        </Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    alignItems: 'center',
    borderRadius: 14,
    borderWidth: 1,
    justifyContent: 'center',
  },
  glyph: {
    fontWeight: '900',
    textAlign: 'center',
    textAlignVertical: 'center',
  },
  emoji: {
    bottom: 1,
    position: 'absolute',
    right: 2,
  },
});

export default AppVisualBadge;
