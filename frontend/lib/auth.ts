import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut as firebaseSignOut,
  sendPasswordResetEmail,
  updateProfile,
  signInWithPopup,
  GoogleAuthProvider,
  User,
  onAuthStateChanged,
} from "firebase/auth";
import { auth, isFirebaseConfigured } from "./firebase";

/**
 * Asserts that Firebase configuration is complete. Throws a clear descriptive error otherwise.
 */
function assertFirebaseConfigured() {
  const { configured, missingKeys } = isFirebaseConfigured();
  if (!configured) {
    throw new Error(
      `Firebase configuration is incomplete. Missing environment variables: ${missingKeys.join(
        ", "
      )}. Please set these variables in your Vercel Dashboard (Project Settings -> Environment Variables) or local .env.local file, then redeploy.`
    );
  }
}

/**
 * Creates a new user with email and password and updates their display name.
 */
export async function signUpWithEmail(
  email: string,
  password: string,
  displayName: string
): Promise<User> {
  assertFirebaseConfigured();
  const userCredential = await createUserWithEmailAndPassword(auth, email, password);
  await updateProfile(userCredential.user, { displayName });
  return userCredential.user;
}

/**
 * Signs in a user with email and password.
 */
export async function signInWithEmail(email: string, password: string): Promise<User> {
  assertFirebaseConfigured();
  const userCredential = await signInWithEmailAndPassword(auth, email, password);
  return userCredential.user;
}

/**
 * Signs in a user using Google OAuth popup.
 */
export async function signInWithGoogle(): Promise<User> {
  assertFirebaseConfigured();
  const provider = new GoogleAuthProvider();
  // Force account selection
  provider.setCustomParameters({ prompt: "select_account" });
  const userCredential = await signInWithPopup(auth, provider);
  return userCredential.user;
}

/**
 * Signs out the current user.
 */
export async function signOut(): Promise<void> {
  assertFirebaseConfigured();
  await firebaseSignOut(auth);
}

/**
 * Sends a password reset email.
 */
export async function sendPasswordReset(email: string): Promise<void> {
  assertFirebaseConfigured();
  await sendPasswordResetEmail(auth, email);
}

/**
 * Registers an observer for authentication state changes.
 */
export function onAuthStateChange(callback: (user: User | null) => void) {
  const { configured } = isFirebaseConfigured();
  if (!configured) {
    console.warn("Firebase Authentication is not configured. Auth state listener disabled.");
    callback(null);
    return () => {};
  }
  return onAuthStateChanged(auth, callback);
}

/**
 * Gets the currently authenticated user directly.
 */
export function getCurrentUser(): User | null {
  const { configured } = isFirebaseConfigured();
  if (!configured) return null;
  return auth.currentUser;
}

