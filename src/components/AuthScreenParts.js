import React from 'react';
import { Image, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { colors, imageAssets } from '../assets';
import { operationColors } from '../theme/operationColors';
import PopCard from './PopCard';

export function AuthScreenShell({ title, subtitle, children }) {
  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']}>
      <ScrollView
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.brand}>
          <Image
            accessibilityLabel="BillBite app icon"
            source={imageAssets.billbiteIcon}
            style={styles.brandIcon}
          />
          <Text style={styles.brandName}>BillBite</Text>
          <Text style={styles.brandTagline}>Clarity for every subscription.</Text>
        </View>
        <PopCard style={styles.card}>
          <Text style={styles.title}>{title}</Text>
          <Text style={styles.subtitle}>{subtitle}</Text>
          {children}
        </PopCard>
        <Text style={styles.footer}>YOUR PLANS. YOUR PRIVACY. YOUR CONTROL.</Text>
      </ScrollView>
    </SafeAreaView>
  );
}

export function AuthField({ label, style, ...inputProps }) {
  return (
    <View style={styles.field}>
      <Text style={styles.label}>{label}</Text>
      <TextInput
        placeholderTextColor={colors.subtle}
        style={[styles.input, style]}
        {...inputProps}
      />
    </View>
  );
}

export function AuthError({ children }) {
  if (!children) return null;
  return <Text style={styles.error}>{children}</Text>;
}

export function authErrorMessage(error) {
  switch (error?.code) {
    case 'auth/invalid-email':
      return 'Enter a valid email address.';
    case 'auth/email-already-in-use':
      return 'An account already uses this email. Try signing in.';
    case 'auth/weak-password':
      return 'Choose a password with at least 6 characters.';
    case 'auth/invalid-credential':
    case 'auth/wrong-password':
    case 'auth/user-not-found':
      return 'That email and password combination was not recognized.';
    case 'auth/operation-not-allowed':
      return 'Enable Email/Password sign-in in your Firebase Authentication settings.';
    case 'auth/network-request-failed':
      return 'Could not connect. Check your internet connection and try again.';
    case 'auth/too-many-requests':
      return 'Too many attempts. Please wait a moment and try again.';
    default:
      return error?.message || 'Something went wrong. Please try again.';
  }
}

const styles = StyleSheet.create({
  safeArea: {
    backgroundColor: 'transparent',
    flex: 1,
  },
  content: {
    flexGrow: 1,
    justifyContent: 'center',
    paddingHorizontal: 24,
    paddingVertical: 36,
  },
  brand: {
    alignItems: 'center',
    marginBottom: 24,
  },
  brandIcon: {
    borderRadius: 14,
    height: 58,
    width: 58,
  },
  brandName: {
    color: colors.text,
    fontSize: 13,
    fontWeight: '900',
    letterSpacing: 3,
    marginTop: 10,
  },
  brandTagline: {
    color: colors.muted,
    fontSize: 11,
    marginTop: 5,
  },
  card: {
    backgroundColor: colors.surface,
    borderColor: colors.border,
    padding: 21,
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
    marginBottom: 15,
    marginTop: 6,
  },
  field: {
    marginTop: 11,
  },
  label: {
    color: colors.muted,
    fontSize: 9,
    fontWeight: '800',
    letterSpacing: 1,
    marginBottom: 7,
  },
  input: {
    backgroundColor: colors.surfaceRaised,
    borderColor: colors.border,
    borderRadius: 12,
    borderWidth: 1,
    color: colors.text,
    fontSize: 14,
    minHeight: 48,
    paddingHorizontal: 13,
  },
  error: {
    backgroundColor: operationColors.cancel.surface,
    borderColor: operationColors.cancel.border,
    borderRadius: 10,
    borderWidth: 1,
    color: operationColors.cancel.accent,
    fontSize: 11,
    lineHeight: 17,
    marginTop: 13,
    paddingHorizontal: 11,
    paddingVertical: 9,
  },
  footer: {
    color: colors.subtle,
    fontSize: 8,
    fontWeight: '700',
    letterSpacing: 1.2,
    marginTop: 22,
    textAlign: 'center',
  },
});
