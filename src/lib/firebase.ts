import { initializeApp, getApps, getApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  "projectId": "studio-3164842573-e0386",
  "appId": "1:293125096349:web:47a0361281da1cb0952574",
  "storageBucket": "studio-3164842573-e0386.firebasestorage.app",
  "apiKey": "AIzaSyDN9KLQ5vz9t7xIk25zX66Tvu4DhyILSs4",
  "authDomain": "studio-3164842573-e0386.firebaseapp.com",
  "measurementId": "",
  "messagingSenderId": "293125096349"
};

// Initialize Firebase
const app = !getApps().length ? initializeApp(firebaseConfig) : getApp();
const db = getFirestore(app);

export { app, db };
