import {
  signInWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
} from "firebase/auth";
import { auth, IS_DEMO_MODE } from "./firebase";

// ─── Demo mode constants ────────────────────────────────────────────────────
const DEMO_EMAIL    = "guru@test.com";
const DEMO_PASSWORD = "123456";
const DEMO_KEY      = "lms_demo_session";

const DEMO_USER = {
  uid:         "demo-uid-001",
  email:       DEMO_EMAIL,
  displayName: "Budi Santoso",
  role:        "guru",
};

// ─── login ──────────────────────────────────────────────────────────────────
export const login = async (email, password) => {
  if (IS_DEMO_MODE) {
    if (email === DEMO_EMAIL && password === DEMO_PASSWORD) {
      localStorage.setItem(DEMO_KEY, JSON.stringify(DEMO_USER));
      return { user: DEMO_USER };
    }
    throw new Error("Email atau password tidak valid.");
  }

  try {
    const result = await signInWithEmailAndPassword(auth, email, password);
    return result;
  } catch (error) {
    // If Firebase is misconfigured but credentials match → fall back to demo
    const isMisconfigured =
      error.code === "auth/invalid-api-key" ||
      error.code === "auth/network-request-failed" ||
      error.code === "auth/internal-error";

    if (isMisconfigured && email === DEMO_EMAIL && password === DEMO_PASSWORD) {
      localStorage.setItem(DEMO_KEY, JSON.stringify(DEMO_USER));
      return { user: DEMO_USER };
    }

    // Translate common Firebase error codes to Indonesian
    const messages = {
      "auth/user-not-found":    "Pengguna tidak ditemukan.",
      "auth/wrong-password":    "Password salah.",
      "auth/invalid-credential":"Email atau password tidak valid.",
      "auth/too-many-requests": "Terlalu banyak percobaan. Coba lagi nanti.",
      "auth/user-disabled":     "Akun ini telah dinonaktifkan.",
    };
    const msg = messages[error.code] || error.message || "Login gagal.";
    throw new Error(msg);
  }
};

// ─── logout ─────────────────────────────────────────────────────────────────
export const logout = async () => {
  localStorage.removeItem(DEMO_KEY);
  if (!IS_DEMO_MODE && auth) {
    try { await signOut(auth); } catch (_) { /* ignore */ }
  }
};

// ─── listenAuth ─────────────────────────────────────────────────────────────
// Returns an unsubscribe function. Calls callback(user | null).
export const listenAuth = (callback) => {
  if (IS_DEMO_MODE) {
    const session = localStorage.getItem(DEMO_KEY);
    // setTimeout: keeps async parity with onAuthStateChanged
    const id = setTimeout(() => callback(session ? JSON.parse(session) : null), 0);
    return () => clearTimeout(id);
  }

  return onAuthStateChanged(auth, (firebaseUser) => {
    if (firebaseUser) {
      callback(firebaseUser);
    } else {
      // Also check demo session (handles misconfigured Firebase case)
      const session = localStorage.getItem(DEMO_KEY);
      callback(session ? JSON.parse(session) : null);
    }
  });
};

// ─── getStoredUser ──────────────────────────────────────────────────────────
// Synchronously read the demo session (useful for display name etc.)
export const getStoredUser = () => {
  const session = localStorage.getItem(DEMO_KEY);
  return session ? JSON.parse(session) : null;
};
