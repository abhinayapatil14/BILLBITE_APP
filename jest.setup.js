const { jest: mockJest } = require('@jest/globals');

mockJest.mock('@react-native-firebase/auth', () => ({
  getAuth: mockJest.fn(() => ({})),
  onAuthStateChanged: mockJest.fn((_auth, callback) => {
    callback(null);
    return () => {};
  }),
  createUserWithEmailAndPassword: mockJest.fn(),
  signInWithEmailAndPassword: mockJest.fn(),
  updateProfile: mockJest.fn(),
  signOut: mockJest.fn(),
}));

mockJest.mock('@react-native-firebase/firestore', () => ({
  doc: mockJest.fn((_database, ...segments) => ({ segments })),
  getDoc: mockJest.fn(async () => ({
    exists: () => false,
    data: () => undefined,
  })),
  getFirestore: mockJest.fn(() => ({})),
  serverTimestamp: mockJest.fn(() => new Date()),
  setDoc: mockJest.fn(async () => {}),
}));
