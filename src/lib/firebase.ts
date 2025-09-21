import { initializeApp, getApps, getApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";
import { getStorage } from "firebase/storage";

const firebaseConfig = {
  "projectId": "studio-3164842573-e0386",
  "appId": "1:293125096349:web:47a0361281da1cb0952574",
  "storageBucket": "studio-3164842573-e0386.appspot.com",
  "apiKey": "AIzaSyDN9KLQ5vz9t7xIk25zX66Tvu4DhyILSs4",
  "authDomain": "studio-3164842573-e0386.firebaseapp.com",
  "messagingSenderId": "293125096349"
};

// Initialize Firebase
const app = !getApps().length ? initializeApp(firebaseConfig) : getApp();
const db = getFirestore(app);
const storage = getStorage(app);

export { app, db, storage };
