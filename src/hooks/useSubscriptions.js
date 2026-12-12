import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import {
  doc,
  getDoc,
  getFirestore,
  serverTimestamp,
  setDoc,
} from '@react-native-firebase/firestore';

const SubscriptionsContext = createContext(null);

const initialSubscriptions = [
  {
    id: 'netflix',
    name: 'Netflix',
    category: 'Streaming',
    renewalLabel: 'Dec 18',
    renewalDay: 18,
    monthlyCost: 649,
    status: 'paid',
    usage: 'Unused',
    priority: 'High',
    warning: 'Missed for 24 days',
    icon: 'N',
    iconColor: '#EF4444',
  },
  {
    id: 'spotify-duo',
    name: 'Spotify Duo',
    category: 'Music',
    renewalLabel: 'Dec 21',
    renewalDay: 21,
    monthlyCost: 149,
    status: 'paid',
    tip: 'Switch to annual & save ₹1000/yr',
    usage: 'High',
    priority: 'Medium',
    icon: '♫',
    iconColor: '#10B981',
  },
  {
    id: 'icloud',
    name: 'iCloud+ 2TB',
    category: 'Cloud',
    renewalLabel: 'Dec 24',
    renewalDay: 24,
    monthlyCost: 552,
    status: 'paid',
    tip: '68% storage unused — downgrade to 200GB',
    usage: 'Medium',
    priority: 'Medium',
    icon: '☁',
    iconColor: '#60A5FA',
  },
  {
    id: 'chatgpt',
    name: 'ChatGPT Plus',
    category: 'AI Tools',
    renewalLabel: 'Dec 28',
    renewalDay: 28,
    monthlyCost: 149,
    status: 'paid',
    usage: 'High',
    priority: 'Low',
    icon: '✳',
    iconColor: '#34D399',
  },
  {
    id: 'adobe-cc',
    name: 'Adobe Creative Cloud',
    category: 'Design',
    renewalLabel: 'in 2 days',
    renewalDay: 13,
    monthlyCost: 1675,
    status: 'trial',
    urgent: 'Cancel before Oct 13 to avoid ₹1,675 charge',
    trialDaysLeft: 2,
    usage: 'Medium',
    priority: 'High',
    icon: 'A',
    iconColor: '#EF4444',
  },
  {
    id: 'youtube-premium',
    name: 'YouTube Premium',
    category: 'Video',
    renewalLabel: 'in 4 days',
    renewalDay: 15,
    monthlyCost: 149,
    status: 'trial',
    trial: 'Trial ends in 4 days',
    trialDaysLeft: 4,
    usage: 'High',
    priority: 'Medium',
    icon: '▷',
    iconColor: '#F87171',
  },
  {
    id: 'notion-free',
    name: 'Notion Free',
    category: 'Productivity',
    renewalLabel: 'No renewal',
    renewalDay: null,
    monthlyCost: 0,
    status: 'free',
    usage: 'High',
    priority: 'Low',
    icon: 'N',
    iconColor: '#D1D5DB',
  },
  {
    id: 'google-drive-free',
    name: 'Google Drive',
    category: 'Cloud',
    renewalLabel: 'No renewal',
    renewalDay: null,
    monthlyCost: 0,
    status: 'free',
    usage: 'Medium',
    priority: 'Low',
    icon: '◈',
    iconColor: '#60A5FA',
  },
  {
    id: 'canva-free',
    name: 'Canva Free',
    category: 'Design',
    renewalLabel: 'No renewal',
    renewalDay: null,
    monthlyCost: 0,
    status: 'free',
    usage: 'Low',
    priority: 'Low',
    icon: 'C',
    iconColor: '#A78BFA',
  },
];

export const deals = [
  {
    id: 'ott-bundle',
    title: '3 Months Free OTT Bundle',
    badge: 'FREE',
    description: 'Stream more for less with a complimentary 3-month bundle.',
    provider: 'Airtel Thanks',
    filter: 'trending',
  },
  {
    id: 'student-pack',
    title: 'Student Music + Cloud Pack – ₹0',
    badge: 'STUDENT PERK',
    description: 'Student access to music and extra cloud storage, on us.',
    provider: 'Student Beans',
    filter: 'student',
  },
  {
    id: 'telecom-pack',
    title: 'Mobile + Streaming Bundle',
    badge: 'BUNDLE',
    description: 'Pair your mobile plan with popular streaming services.',
    provider: 'Jio',
    filter: 'telecom',
  },
];

export function formatRupees(amount) {
  return `₹${Number(amount || 0).toLocaleString('en-IN')}`;
}

export function SubscriptionsProvider({ children, user }) {
  const [subscriptions, setSubscriptions] = useState(initialSubscriptions);
  const [claimedDeals, setClaimedDeals] = useState([]);
  const [toast, setToast] = useState(null);
  const [cloudReady, setCloudReady] = useState(false);
  const [cloudLoading, setCloudLoading] = useState(Boolean(user?.uid));
  const toastTimer = useRef(null);
  const toastSequence = useRef(0);
  const saveQueue = useRef(Promise.resolve());
  const stateDocument = useMemo(
    () =>
      user?.uid
        ? doc(getFirestore(), 'users', user.uid, 'appData', 'subscriptions')
        : null,
    [user?.uid],
  );

  const showToast = useCallback((message) => {
    if (toastTimer.current) clearTimeout(toastTimer.current);
    toastSequence.current += 1;
    setToast({ id: toastSequence.current, message });
    toastTimer.current = setTimeout(() => {
      setToast(null);
      toastTimer.current = null;
    }, 2400);
  }, []);

  useEffect(
    () => () => {
      if (toastTimer.current) clearTimeout(toastTimer.current);
    },
    [],
  );

  useEffect(() => {
    let active = true;
    setCloudReady(false);
    if (!stateDocument) {
      setCloudLoading(false);
      return () => {
        active = false;
      };
    }
    setCloudLoading(true);

    getDoc(stateDocument)
      .then(async (snapshot) => {
        if (!active) return;
        if (snapshot.exists()) {
          const savedState = snapshot.data();
          setSubscriptions(
            Array.isArray(savedState.subscriptions)
              ? savedState.subscriptions
              : initialSubscriptions,
          );
          setClaimedDeals(
            Array.isArray(savedState.claimedDeals) ? savedState.claimedDeals : [],
          );
        } else {
          await setDoc(stateDocument, {
            subscriptions: initialSubscriptions,
            claimedDeals: [],
            updatedAt: serverTimestamp(),
          });
        }
        if (active) {
          setCloudReady(true);
          setCloudLoading(false);
        }
      })
      .catch(() => {
        if (active) {
          setCloudLoading(false);
          showToast(
            'Could not load your subscriptions from Firestore. Changes may not sync.',
          );
        }
      });

    return () => {
      active = false;
    };
  }, [showToast, stateDocument]);

  useEffect(() => {
    if (!cloudReady || !stateDocument) return;
    const savedState = JSON.parse(
      JSON.stringify({ subscriptions, claimedDeals }),
    );
    const pendingWrite = saveQueue.current.then(() =>
      setDoc(stateDocument, {
        ...savedState,
        updatedAt: serverTimestamp(),
      }),
    );
    saveQueue.current = pendingWrite.catch(() => {
      showToast('Your change was not synced to Firestore. Check your connection.');
    });
  }, [claimedDeals, cloudReady, showToast, stateDocument, subscriptions]);

  const addSubscription = useCallback((details) => {
    const nextId = `subscription-${Date.now()}`;
    const cost = Number(details.monthlyCost) || 0;
    const status = details.status || 'paid';
    const renewalDay = Number(details.renewalDay) || null;

    setSubscriptions((current) => [
      {
        id: nextId,
        name: details.name.trim(),
        category: details.category.trim() || 'Other',
        renewalLabel: renewalDay ? `Dec ${renewalDay}` : 'No renewal',
        renewalDay,
        monthlyCost: status === 'free' ? 0 : cost,
        status,
        trialDaysLeft: details.trialDaysLeft ? Number(details.trialDaysLeft) : undefined,
        trial: details.trialDaysLeft
          ? `Trial ends in ${details.trialDaysLeft} days`
          : undefined,
        note: details.note.trim(),
        usage: 'Medium',
        priority: 'Medium',
        icon: details.name.trim().slice(0, 1).toUpperCase(),
        iconColor: '#818CF8',
        paused: false,
        cancelled: false,
        reminderSet: false,
      },
      ...current,
    ]);
    showToast(`Saved! ${details.name.trim()} added.`);
  }, [showToast]);

  const toggleSubscription = useCallback((id) => {
    const subscription = subscriptions.find((item) => item.id === id);
    setSubscriptions((current) =>
      current.map((item) =>
        item.id === id ? { ...item, paused: !item.paused } : item,
      ),
    );
    if (subscription) {
      showToast(
        `Saved! ${subscription.name} ${subscription.paused ? 'resumed' : 'paused'}.`,
      );
    }
  }, [showToast, subscriptions]);

  const trimSubscription = useCallback((id) => {
    const subscription = subscriptions.find((item) => item.id === id);
    setSubscriptions((current) =>
      current.map((item) =>
        item.id === id ? { ...item, paused: true, trimmed: true } : item,
      ),
    );
    showToast(
      `Saved! ${subscription ? `${subscription.name} paused` : 'Trim applied'}.`,
    );
  }, [showToast, subscriptions]);

  const cancelSubscription = useCallback((id) => {
    const subscription = subscriptions.find((item) => item.id === id);
    setSubscriptions((current) =>
      current.map((item) =>
        item.id === id ? { ...item, cancelled: true, paused: false } : item,
      ),
    );
    showToast(
      `Saved! ${subscription ? `${subscription.name} canceled` : 'Cancellation saved'}.`,
    );
  }, [showToast, subscriptions]);

  const remindSubscription = useCallback((id) => {
    const subscription = subscriptions.find((item) => item.id === id);
    setSubscriptions((current) =>
      current.map((item) =>
        item.id === id ? { ...item, reminderSet: !item.reminderSet } : item,
      ),
    );
    showToast(
      `Saved! Reminder ${subscription?.reminderSet ? 'removed' : 'set'}${subscription ? ` for ${subscription.name}` : ''}.`,
    );
  }, [showToast, subscriptions]);

  const cancelAllTrials = useCallback(() => {
    const trials = subscriptions.filter(
      (item) => item.status === 'trial' && !item.cancelled,
    );
    if (!trials.length) {
      showToast('No active trials to cancel.');
      return;
    }

    setSubscriptions((current) =>
      current.map((item) =>
        item.status === 'trial' && !item.cancelled
          ? { ...item, cancelled: true, paused: false }
          : item,
      ),
    );
    showToast(`Saved! ${trials.length} trial${trials.length === 1 ? '' : 's'} canceled.`);
  }, [showToast, subscriptions]);

  const claimDeal = useCallback((id) => {
    setClaimedDeals((current) =>
      current.includes(id) ? current : [...current, id],
    );
    showToast('Saved! Deal is now tracked.');
  }, [showToast]);

  const summary = useMemo(() => {
    const activeSubscriptions = subscriptions.filter(
      (item) => !item.cancelled && !item.paused,
    );
    const paidItems = activeSubscriptions.filter((item) => item.status === 'paid');
    const monthlySpend = paidItems.reduce((sum, item) => sum + item.monthlyCost, 0);

    return {
      paid: paidItems.length,
      trials: activeSubscriptions.filter((item) => item.status === 'trial').length,
      free: activeSubscriptions.filter((item) => item.status === 'free').length,
      monthlySpend,
      savings: 420,
      annualProjection: monthlySpend * 12,
    };
  }, [subscriptions]);

  const value = useMemo(
    () => ({
      subscriptions,
      summary,
      deals,
      claimedDeals,
      toast,
      cloudLoading,
      showToast,
      addSubscription,
      toggleSubscription,
      trimSubscription,
      cancelSubscription,
      remindSubscription,
      cancelAllTrials,
      claimDeal,
    }),
    [
      subscriptions,
      summary,
      claimedDeals,
      toast,
      cloudLoading,
      showToast,
      addSubscription,
      toggleSubscription,
      trimSubscription,
      cancelSubscription,
      remindSubscription,
      cancelAllTrials,
      claimDeal,
    ],
  );

  return (
    <SubscriptionsContext.Provider value={value}>
      {children}
    </SubscriptionsContext.Provider>
  );
}

export default function useSubscriptions() {
  const context = useContext(SubscriptionsContext);
  if (!context) {
    throw new Error(
      'useSubscriptions must be used within a SubscriptionsProvider.',
    );
  }
  return context;
}
