import React, { useState } from 'react';
import { ActivityIndicator, StyleSheet, Text } from 'react-native';
import { colors } from '../assets';
import { PptPressable } from '../components';
import { AuthError, AuthField, AuthScreenShell, authErrorMessage } from '../components/AuthScreenParts';
import { operationColors } from '../theme/operationColors';

function RegistrationScreen({ onCreateAccount, onLogin }) {
  const [displayName, setDisplayName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const submit = async () => {
    if (!displayName.trim()) {
      setError('Enter your name so BillBite can welcome you personally.');
      return;
    }
    if (password.length < 6) {
      setError('Choose a password with at least 6 characters.');
      return;
    }

    setError('');
    setSubmitting(true);
    try {
      await onCreateAccount(displayName, email, password);
    } catch (registrationError) {
      setError(authErrorMessage(registrationError));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AuthScreenShell
      title="Create your account"
      subtitle="Your subscriptions and savings, synced securely to your account."
    >
      <AuthField
        autoCapitalize="words"
        autoComplete="name"
        label="YOUR NAME"
        onChangeText={setDisplayName}
        placeholder="e.g. Alex Morgan"
        textContentType="name"
        value={displayName}
      />
      <AuthField
        autoCapitalize="none"
        autoComplete="email"
        keyboardType="email-address"
        label="EMAIL ADDRESS"
        onChangeText={setEmail}
        placeholder="you@example.com"
        textContentType="emailAddress"
        value={email}
      />
      <AuthField
        autoComplete="new-password"
        label="PASSWORD"
        onChangeText={setPassword}
        placeholder="At least 6 characters"
        secureTextEntry
        textContentType="newPassword"
        value={password}
      />
      <AuthError>{error}</AuthError>
      <PptPressable
        disabled={submitting}
        onPress={submit}
        style={[styles.primaryButton, submitting && styles.disabled]}
      >
        {submitting ? (
          <ActivityIndicator color={colors.background} />
        ) : (
          <Text style={styles.primaryText}>Create account</Text>
        )}
      </PptPressable>
      <PptPressable onPress={onLogin} style={styles.switchButton}>
        <Text style={styles.switchText}>
          Already have an account?{' '}
          <Text style={styles.switchAction}>Sign in</Text>
        </Text>
      </PptPressable>
    </AuthScreenShell>
  );
}

const styles = StyleSheet.create({
  primaryButton: {
    alignItems: 'center',
    backgroundColor: operationColors.primary.accent,
    borderRadius: 12,
    justifyContent: 'center',
    marginTop: 20,
    minHeight: 48,
  },
  primaryText: {
    color: colors.background,
    fontSize: 13,
    fontWeight: '800',
  },
  disabled: {
    opacity: 0.6,
  },
  switchButton: {
    alignSelf: 'center',
    marginTop: 17,
    padding: 5,
  },
  switchText: {
    color: colors.muted,
    fontSize: 11,
  },
  switchAction: {
    color: operationColors.primary.accent,
    fontWeight: '800',
  },
});

export default RegistrationScreen;
