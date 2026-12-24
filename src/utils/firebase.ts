import { initializeApp } from "firebase/app";
import { getDatabase, type Database } from "firebase/database";

const env = import.meta.env;

const firebaseConfig = {
  apiKey: env.VITE_FIREBASE_API_KEY,
  authDomain: env.VITE_FIREBASE_AUTH_DOMAIN,
  databaseURL: env.VITE_FIREBASE_DATABASE_URL,
  projectId: env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: env.VITE_FIREBASE_APP_ID,
  measurementId: env.VITE_FIREBASE_MEASUREMENT_ID,
};

const connect = (): Database | null => {
  if (!firebaseConfig.apiKey || !firebaseConfig.databaseURL) {
    console.error("Firebase is not configured. Copy .env.example to .env.local and fill it in.");
    return null;
  }
  return getDatabase(initializeApp(firebaseConfig));
};

/** null when the VITE_FIREBASE_* variables are missing, so the rest of the app still works. */
export const db = connect();
