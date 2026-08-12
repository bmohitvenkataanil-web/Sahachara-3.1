import { initializeApp, getApps, getApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY || "AIzaSyDummyApiKeyForStaticBuildPrerendering",
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN || "sahachaara-trial.firebaseapp.com",
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID || "sahachaara-trial",
  storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET || "sahachaara-trial.appspot.com",
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID || "1234567890",
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID || "1:1234567890:web:abcdef123456",
  measurementId: process.env.NEXT_PUBLIC_FIREBASE_MEASUREMENT_ID || "G-MEASUREMENT",
};

// Initialize Firebase exactly once
const app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApp();
const auth = getAuth(app);
const db = getFirestore(app);

/**
 * Checks if the client-side Firebase configuration environment variables are present
 * and do not contain the default static prerendering dummy placeholders.
 */
export function isFirebaseConfigured(): { configured: boolean; missingKeys: string[] } {
  const missingKeys: string[] = [];
  const keysToCheck = [
    { name: "NEXT_PUBLIC_FIREBASE_API_KEY", val: process.env.NEXT_PUBLIC_FIREBASE_API_KEY, dummy: "AIzaSyDummy" },
    { name: "NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN", val: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN, dummy: "sahachaara-trial" },
    { name: "NEXT_PUBLIC_FIREBASE_PROJECT_ID", val: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID, dummy: "sahachaara-trial" },
    { name: "NEXT_PUBLIC_FIREBASE_APP_ID", val: process.env.NEXT_PUBLIC_FIREBASE_APP_ID, dummy: "1:1234567890" },
  ];

  for (const key of keysToCheck) {
    if (!key.val || key.val === "" || key.val.startsWith(key.dummy)) {
      missingKeys.push(key.name);
    }
  }

  return {
    configured: missingKeys.length === 0,
    missingKeys,
  };
}

export { app, auth, db };

