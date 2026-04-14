import { initializeApp, getApps, getApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

// ─── Firebase Config ─────────────────────────────────────────────────────────
const firebaseConfig = {
  apiKey:            import.meta.env.VITE_FIREBASE_API_KEY             || "",
  authDomain:        import.meta.env.VITE_FIREBASE_AUTH_DOMAIN         || "",
  projectId:         import.meta.env.VITE_FIREBASE_PROJECT_ID          || "",
  storageBucket:     import.meta.env.VITE_FIREBASE_STORAGE_BUCKET      || "",
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID || "",
  appId:             import.meta.env.VITE_FIREBASE_APP_ID              || "",
};

// Demo mode when no valid config is provided
const hasConfig =
  firebaseConfig.apiKey &&
  firebaseConfig.apiKey.length > 10 &&
  !firebaseConfig.apiKey.startsWith("YOUR_");

export let IS_DEMO_MODE = !hasConfig;

let app, auth, db;

if (!IS_DEMO_MODE) {
  try {
    app  = getApps().length === 0 ? initializeApp(firebaseConfig) : getApp();
    auth = getAuth(app);
    db   = getFirestore(app);
  } catch (err) {
    console.warn("[LMS] Firebase init failed, switching to DEMO MODE:", err.message);
    IS_DEMO_MODE = true;
    auth = undefined;
    db   = undefined;
  }
}

export { auth, db };
