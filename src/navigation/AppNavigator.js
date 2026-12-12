import React, { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  BackHandler,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { colors } from '../assets';
import { AppVisualBadge, PptMotion, PptPressable, ThemedBackdrop } from '../components';
import { AuthProvider, default as useAuth } from '../hooks/useAuth';
import {
  SubscriptionsProvider,
  default as useSubscriptions,
} from '../hooks/useSubscriptions';
import { operationColors } from '../theme/operationColors';
import {
  AlertsCenterScreen,
  DealsHubScreen,
  ExpiringTrialsScreen,
  HomeScreen,
  LoginScreen,
  MySubsScreen,
  ProfileScreen,
  RegistrationScreen,
  SubscriptionDetailScreen,
  TrimWizardScreen,
} from '../screens';

const tabs = [
  { key: 'home', label: 'Home', icon: '🏠' },
  { key: 'subs', label: 'My Subs', icon: '💳' },
  { key: 'deals', label: 'Deals', icon: '🎁' },
];

function AppNavigator() {
  return (
    <AuthProvider>
      <AuthGate />
    </AuthProvider>
  );
}

function AuthGate() {
  const {
    user,
    profile,
    isLoading,
    profileError,
    clearProfileError,
    signIn,
    register,
    signOut,
  } = useAuth();
  const [authPage, setAuthPage] = useState('login');

  useEffect(() => {
    if (user) setAuthPage('login');
  }, [user]);

  if (isLoading) {
    return (
      <ThemedBackdrop>
        <View style={styles.loading}>
          <ActivityIndicator color={operationColors.primary.accent} size="large" />
          <Text style={styles.loadingText}>Preparing your BillBite space…</Text>
        </View>
      </ThemedBackdrop>
    );
  }

  if (!user) {
    return (
      <ThemedBackdrop>
        {authPage === 'login' ? (
          <LoginScreen
            onLogin={signIn}
            onRegister={() => setAuthPage('register')}
          />
        ) : (
          <RegistrationScreen
            onCreateAccount={register}
            onLogin={() => setAuthPage('login')}
          />
        )}
      </ThemedBackdrop>
    );
  }

  return (
    <SubscriptionsProvider key={user.uid} user={user}>
      <AppNavigatorContent
        clearProfileError={clearProfileError}
        onSignOut={signOut}
        profile={profile}
        profileError={profileError}
        user={user}
      />
    </SubscriptionsProvider>
  );
}

function AppNavigatorContent({
  user,
  profile,
  onSignOut,
  profileError,
  clearProfileError,
}) {
  const [activeTab, setActiveTab] = useState('home');
  const [route, setRoute] = useState(null);
  const { toast, showToast, cloudLoading } = useSubscriptions();
  const displayName =
    profile?.displayName || user.displayName || user.email?.split('@')[0] || '';

  useEffect(() => {
    if (!profileError) return;
    showToast(profileError);
    clearProfileError();
  }, [clearProfileError, profileError, showToast]);

  const navigate = useCallback((screen, params) => {
    if (tabs.some((tab) => tab.key === screen)) {
      setActiveTab(screen);
      setRoute(null);
      return;
    }
    setRoute({ screen, params });
  }, []);

  const goBack = useCallback(() => setRoute(null), []);
  const handleSignOut = useCallback(async () => {
    try {
      await onSignOut();
    } catch {
      showToast('Could not sign out. Please try again.');
    }
  }, [onSignOut, showToast]);

  useEffect(() => {
    if (!route) return undefined;
    const subscription = BackHandler.addEventListener(
      'hardwareBackPress',
      () => {
        goBack();
        return true;
      },
    );
    return () => subscription.remove();
  }, [goBack, route]);

  const renderSubscreen = () => {
    if (!route) return null;
    const commonProps = { onBack: goBack, onNavigate: navigate };

    switch (route.screen) {
      case 'trim':
        return <TrimWizardScreen {...commonProps} />;
      case 'expiring':
        return <ExpiringTrialsScreen {...commonProps} />;
      case 'detail':
        return (
          <SubscriptionDetailScreen
            {...commonProps}
            subscriptionId={route.params}
          />
        );
      case 'alerts':
        return <AlertsCenterScreen {...commonProps} />;
      case 'profile':
        return (
          <ProfileScreen
            {...commonProps}
            displayName={displayName}
            email={profile?.email || user.email}
            onSignOut={handleSignOut}
          />
        );
      default:
        return null;
    }
  };

  if (cloudLoading) {
    return (
      <ThemedBackdrop>
        <View style={styles.loading}>
          <ActivityIndicator color={operationColors.primary.accent} size="large" />
          <Text style={styles.loadingText}>Syncing your subscriptions…</Text>
        </View>
      </ThemedBackdrop>
    );
  }

  return (
    <ThemedBackdrop>
      <View style={styles.root}>
        <View style={styles.screen}>
          {route ? (
            renderSubscreen()
          ) : activeTab === 'home' ? (
            <HomeScreen displayName={displayName} onNavigate={navigate} />
          ) : activeTab === 'subs' ? (
            <MySubsScreen onNavigate={navigate} />
          ) : (
            <DealsHubScreen onNavigate={navigate} />
          )}
        </View>
        {!route ? (
          <SafeAreaView edges={['bottom']} style={styles.bottomSafeArea}>
            <View style={styles.tabBar}>
              {tabs.map((tab) => {
                const active = tab.key === activeTab;
                return (
                  <PptPressable
                    accessibilityRole="tab"
                    accessibilityState={{ selected: active }}
                    key={tab.key}
                    onPress={() => navigate(tab.key)}
                    style={styles.tab}
                  >
                    <View style={[styles.tabIconWrap, active && styles.tabIconActive]}>
                      <Text style={[styles.tabIcon, active && styles.tabIconSelected]}>
                        {tab.icon}
                      </Text>
                    </View>
                    {active ? <View style={styles.activeIndicator} /> : null}
                    <Text style={[styles.tabLabel, active && styles.tabLabelSelected]}>
                      {tab.label}
                    </Text>
                  </PptPressable>
                );
              })}
            </View>
          </SafeAreaView>
        ) : null}
        {toast ? (
          <PptMotion
            key={toast.id}
            effect="slideUp"
            duration={240}
            style={styles.toast}
          >
            <View style={styles.toastContent}>
              <AppVisualBadge
                category="Savings"
                icon="✓"
                iconColor={operationColors.reward.accent}
                name="Saved"
                size={30}
              />
              <Text style={styles.toastText}>{toast.message}</Text>
            </View>
          </PptMotion>
        ) : null}
      </View>
    </ThemedBackdrop>
  );
}

const styles = StyleSheet.create({
  loading: {
    alignItems: 'center',
    flex: 1,
    justifyContent: 'center',
    padding: 28,
  },
  loadingText: {
    color: colors.muted,
    fontSize: 12,
    marginTop: 16,
  },
  root: {
    backgroundColor: 'transparent',
    flex: 1,
  },
  screen: {
    flex: 1,
  },
  bottomSafeArea: {
    backgroundColor: colors.background,
    borderTopColor: colors.border,
    borderTopWidth: 1,
  },
  tabBar: {
    backgroundColor: colors.background,
    flexDirection: 'row',
    height: 62,
    justifyContent: 'space-around',
  },
  tab: {
    alignItems: 'center',
    flex: 1,
    justifyContent: 'center',
    paddingTop: 5,
  },
  tabIconWrap: {
    alignItems: 'center',
    borderRadius: 11,
    height: 29,
    justifyContent: 'center',
    width: 48,
  },
  tabIconActive: {
    backgroundColor: operationColors.primary.surface,
  },
  tabIcon: {
    color: colors.subtle,
    fontSize: 19,
  },
  tabIconSelected: {
    color: operationColors.primary.accent,
  },
  activeIndicator: {
    backgroundColor: colors.primary,
    borderRadius: 2,
    height: 2,
    marginTop: 1,
    width: 18,
  },
  tabLabel: {
    color: colors.subtle,
    fontSize: 9,
    fontWeight: '600',
    marginTop: 2,
  },
  tabLabelSelected: {
    color: operationColors.primary.accent,
    fontWeight: '800',
  },
  toast: {
    alignSelf: 'center',
    backgroundColor: operationColors.reward.surface,
    borderColor: operationColors.reward.border,
    borderRadius: 14,
    borderWidth: 1,
    bottom: 78,
    left: 20,
    paddingHorizontal: 15,
    paddingVertical: 12,
    position: 'absolute',
    right: 20,
  },
  toastContent: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 10,
    justifyContent: 'center',
  },
  toastText: {
    color: colors.text,
    fontSize: 11,
    fontWeight: '700',
    flexShrink: 1,
  },
});

export default AppNavigator;
