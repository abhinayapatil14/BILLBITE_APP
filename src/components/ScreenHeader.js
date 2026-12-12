import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { colors } from '../assets';
import { PptPressable } from './PptMotion';

function ScreenHeader({ title, subtitle, onBack }) {
  return (
    <View style={styles.container}>
      <PptPressable
        accessibilityLabel="Go back"
        onPress={onBack}
        style={styles.backButton}
      >
        <Text style={styles.backGlyph}>‹</Text>
      </PptPressable>
      <View style={styles.copy}>
        <Text style={styles.title}>{title}</Text>
        {subtitle ? <Text style={styles.subtitle}>{subtitle}</Text> : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    flexDirection: 'row',
    marginBottom: 16,
  },
  backButton: {
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderRadius: 13,
    borderWidth: 1,
    height: 42,
    justifyContent: 'center',
    marginRight: 12,
    width: 42,
  },
  backGlyph: {
    color: colors.text,
    fontSize: 31,
    lineHeight: 34,
    marginTop: -4,
  },
  copy: {
    flex: 1,
  },
  title: {
    color: colors.text,
    fontSize: 19,
    fontWeight: '800',
    letterSpacing: -0.3,
  },
  subtitle: {
    color: colors.muted,
    fontSize: 11,
    lineHeight: 16,
    marginTop: 4,
  },
});

export default ScreenHeader;
