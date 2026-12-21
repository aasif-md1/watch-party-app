import { initializeApp } from "firebase/app";
import { getAuth, GoogleAuthProvider } from "firebase/auth";

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
};

// Room sessions are independent of the optional Google provider.
const configured = Object.values(firebaseConfig).every(Boolean);
const app = !import.meta.env.SSR && configured ? initializeApp(firebaseConfig) : null;
export const auth = app && getAuth(app);
export const googleProvider = new GoogleAuthProvider();
