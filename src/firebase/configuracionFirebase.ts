import { initializeApp, type FirebaseApp } from 'firebase/app';
import { getAuth, type Auth } from 'firebase/auth';
import { getFirestore, type Firestore } from 'firebase/firestore';

const ConfiguracionFirebase = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
};

export function EsFirebaseConfigurado(): boolean {
  return Boolean(
    ConfiguracionFirebase.apiKey &&
    ConfiguracionFirebase.projectId &&
    ConfiguracionFirebase.appId,
  );
}

let app: FirebaseApp | null = null;
let auth: Auth | null = null;
let db: Firestore | null = null;

export function ObtenerFirebaseAuth(): Auth {
  if (!EsFirebaseConfigurado()) {
    throw new Error('Firebase no está configurado. Revisa el archivo .env');
  }
  if (!app) {
    app = initializeApp(ConfiguracionFirebase);
  }
  if (!auth) {
    auth = getAuth(app);
  }
  return auth;
}

export function ObtenerFirestore(): Firestore {
  if (!EsFirebaseConfigurado()) {
    throw new Error('Firebase no está configurado. Revisa el archivo .env');
  }
  if (!app) {
    app = initializeApp(ConfiguracionFirebase);
  }
  if (!db) {
    db = getFirestore(app);
  }
  return db;
}
