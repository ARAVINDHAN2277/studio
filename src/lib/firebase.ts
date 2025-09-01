
'use client';

import { initializeApp, getApp, getApps, FirebaseApp } from 'firebase/app';
import { 
  getAuth, 
  GoogleAuthProvider, 
  signInWithPopup, 
  createUserWithEmailAndPassword, 
  signInWithEmailAndPassword,
  Auth
} from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';

const firebaseConfig = {
  projectId: "tourneygrid",
  appId: "1:307428099494:web:e32800da99815b0654bb67",
  storageBucket: "tourneygrid.firebasestorage.app",
  apiKey: "AIzaSyCMu4UM1-EywJK9aqBKyZsbrrP4pAed7LM",
  authDomain: "tourneygrid.firebaseapp.com",
  messagingSenderId: "307428099494",
  measurementId: ""
};

// Initialize Firebase
const app: FirebaseApp = getApps().length ? getApp() : initializeApp(firebaseConfig);
const auth: Auth = getAuth(app);
auth.tenantId = firebaseConfig.authDomain;
const db = getFirestore(app);
const googleProvider = new GoogleAuthProvider();

export const signInWithGoogle = async () => {
  try {
    const result = await signInWithPopup(auth, googleProvider);
    const user = result.user;
    console.log('User signed in with Google: ', user);
    return user;
  } catch (error) {
    console.error('Error during Google sign-in:', error);
    return null;
  }
};

export { app, auth, db, createUserWithEmailAndPassword, signInWithEmailAndPassword };
