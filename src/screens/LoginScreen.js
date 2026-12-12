import React, { useState } from 'react';
import { ActivityIndicator, StyleSheet, Text } from 'react-native';
import { colors } from '../assets';
import { PptPressable } from '../components';
import { AuthError, AuthField, AuthScreenShell, authErrorMessage } from '../components/AuthScreenParts';
import { operationColors } from '../theme/operationColors';

function LoginScreen({ onLogin, onRegister }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const submit = async () => {
    setError('');
    setSubmitting(true);
    try {
      await onLogin(email, password);
    } catch (loginError) {
      setError(authErrorMessage(loginError));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AuthScreenShell
      title="Welcome back"
      subtitle="Sign in to pick up where you left off."
    >
      <AuthField
        autoCapitalize="none"
        autoComplete="email"
        keyboardType="email-address"
        label="EMAIL ADDRESS"
        onChangeText={setEmail}
        placeholder="you@example.com"
        returnKeyType="next"
        textContentType="emailAddress"
        value={email}
      />
      <AuthField
        autoComplete="current-password"
        label="PASSWORD"
        onChangeText={setPassword}
        placeholder="Your password"
        secureTextEntry
        textContentType="password"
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
          <Text style={styles.primaryText}>Sign in</Text>
        )}
      </PptPressable>
      <PptPressable onPress={onRegister} style={styles.switchButton}>
        <Text style={styles.switchText}>
          New to BillBite?{' '}
          <Text style={styles.switchAction}>Create an account</Text>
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

export default LoginScreen;
