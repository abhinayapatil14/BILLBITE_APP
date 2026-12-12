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
  createUserWithEmailAndPassword,
  getAuth,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signOut,
  updateProfile,
} from '@react-native-firebase/auth';
import {
  doc,
  getDoc,
  getFirestore,
  serverTimestamp,
  setDoc,
} from '@react-native-firebase/firestore';

const AuthContext = createContext(null);

function fallbackName(user) {
  return (
    user.displayName?.trim() ||
    user.email?.split('@')[0] ||
    'BillBite member'
  );
}

function profileFrom(user, data) {
  return {
    displayName: data?.displayName?.trim() || fallbackName(user),
    email: data?.email || user.email || '',
  };
}

function profileDocument(user) {
  return doc(getFirestore(), 'users', user.uid);
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [profile, setProfile] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [profileError, setProfileError] = useState('');
  const profileVersion = useRef(0);

  useEffect(() => {
    let active = true;
    let authChangeId = 0;
    const unsubscribe = onAuthStateChanged(getAuth(), async (nextUser) => {
      const currentChangeId = ++authChangeId;
      const versionAtStart = profileVersion.current;
      if (!active) return;

      setUser(nextUser);
      setProfileError('');
      if (!nextUser) {
        setProfile(null);
        setIsLoading(false);
        return;
      }

      setProfile(profileFrom(nextUser));
      setIsLoading(true);
      try {
        const snapshot = await getDoc(profileDocument(nextUser));
        if (
          active &&
          authChangeId === currentChangeId &&
          profileVersion.current === versionAtStart
        ) {
          setProfile(
            profileFrom(nextUser, snapshot.exists() ? snapshot.data() : null),
          );
        }
      } catch {
        if (active && authChangeId === currentChangeId) {
          setProfileError(
            'Could not load your Firestore profile. Check your connection and Firestore rules.',
          );
        }
      } finally {
        if (active && authChangeId === currentChangeId) {
          setIsLoading(false);
        }
      }
    });

    return () => {
      active = false;
      unsubscribe();
    };
  }, []);

  const signIn = useCallback(async (email, password) => {
    const credential = await signInWithEmailAndPassword(
      getAuth(),
      email.trim(),
      password,
    );
    profileVersion.current += 1;
    const document = profileDocument(credential.user);
    try {
      const snapshot = await getDoc(document);
      const savedProfile = snapshot.exists() ? snapshot.data() : null;
      const nextProfile = profileFrom(credential.user, savedProfile);
      if (!snapshot.exists()) {
        await setDoc(document, {
          ...nextProfile,
          uid: credential.user.uid,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }
      setProfile(nextProfile);
      setProfileError('');
    } catch {
      setProfile(profileFrom(credential.user));
      setProfileError(
        'Signed in, but your profile could not sync with Firestore. Check Firestore rules.',
      );
    }
  }, []);

  const register = useCallback(async (displayName, email, password) => {
    const cleanName = displayName.trim();
    const credential = await createUserWithEmailAndPassword(
      getAuth(),
      email.trim(),
      password,
    );
    profileVersion.current += 1;
    let profileWarning = '';
    try {
      await updateProfile(credential.user, { displayName: cleanName });
    } catch {
      profileWarning =
        'Your account was created, but the display name could not sync to Firebase Authentication.';
    }
    const nextProfile = { displayName: cleanName, email: credential.user.email || email.trim() };

    try {
      await setDoc(profileDocument(credential.user), {
        ...nextProfile,
        uid: credential.user.uid,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } catch {
      profileWarning =
        'Your account was created, but Firestore could not save your profile. Check Firestore rules.';
    }
    profileVersion.current += 1;
    setProfile(nextProfile);
    setProfileError(profileWarning);
  }, []);

  const signOutUser = useCallback(() => signOut(getAuth()), []);
  const clearProfileError = useCallback(() => setProfileError(''), []);

  const value = useMemo(
    () => ({
      user,
      profile,
      isLoading,
      profileError,
      clearProfileError,
      signIn,
      register,
      signOut: signOutUser,
    }),
    [
      user,
      profile,
      isLoading,
      profileError,
      clearProfileError,
      signIn,
      register,
      signOutUser,
    ],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export default function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider.');
  }
  return context;
}
