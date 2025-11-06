import { initializeApp, getApps } from 'firebase/app';
import { getFirestore, collection, doc } from 'firebase/firestore';
import { getAuth, signInWithCustomToken, signInAnonymously } from 'firebase/auth';

const appId = typeof globalThis.__app_id !== 'undefined' ? globalThis.__app_id : 'default-app-id';
const firebaseConfig = globalThis.__firebase_config ? JSON.parse(globalThis.__firebase_config) : {};

function ensureApp() {
  if (!getApps().length) {
    initializeApp(firebaseConfig, appId);
  }
  return getApps()[0];
}

export function getDatabase() {
  const app = ensureApp();
  return getFirestore(app);
}

export async function getAuthClient() {
  const app = ensureApp();
  const auth = getAuth(app);

  if (typeof globalThis.__initial_auth_token !== 'undefined') {
    await signInWithCustomToken(auth, globalThis.__initial_auth_token);
  } else {
    await signInAnonymously(auth);
  }

  return auth;
}

export function getApplicationsCollection(db = getDatabase()) {
  return collection(
    db,
    'artifacts',
    appId,
    'public',
    'data',
    'applications'
  );
}

export function getApplicationDocRef(studentId, db = getDatabase()) {
  return doc(
    db,
    'artifacts',
    appId,
    'public',
    'data',
    'applications',
    studentId
  );
}
