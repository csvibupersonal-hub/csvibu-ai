import { initializeApp, getApps } from "firebase/app"
import { getAuth } from "firebase/auth"
import { getAnalytics } from "firebase/analytics"

const firebaseConfig = {
  apiKey: "AIzaSyCDBTkneJLLdDbQQBXBOZxemwSYabQLPX0",
  authDomain: "csvibu-ai-6201a.firebaseapp.com",
  projectId: "csvibu-ai-6201a",
  storageBucket: "csvibu-ai-6201a.firebasestorage.app",
  messagingSenderId: "310839140239",
  appId: "1:310839140239:web:6060a1d4d01551303135fa",
  measurementId: "G-LK6QXCKFBN",
}

const app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApps()[0]
export const auth = getAuth(app)

if (typeof window !== "undefined") {
  getAnalytics(app)
}
