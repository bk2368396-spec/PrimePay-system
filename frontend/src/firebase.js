import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";
import { getAuth } from "firebase/auth";

// Debugging ke liye check karein ke .env read ho rahi hai ya nahi
console.log("Firebase API Key Load ho rahi hai:", process.env.REACT_APP_FIREBASE_API_KEY);

const firebaseConfig = {
  apiKey: "AIzaSyBHspBsA55eElxNH5Vx4EhSrVe27Uzaq0U",
  authDomain: "primepay-system.firebaseapp.com",
  projectId: "primepay-system",
  storageBucket: "primepay-system.firebasestorage.app",
  messagingSenderId: "67208001135",
  appId: "1:67208001135:web:0335fc10b9a828eb94ff9a",
  measurementId: "G-W8LHHFXFLB"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

export const db = getFirestore(app);
export const auth = getAuth(app);
export default app;