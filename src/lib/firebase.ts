'use client';

import { initializeApp, getApps, getApp } from 'firebase/app';
import { getAuth, GoogleAuthProvider, signInWithPopup, createUserWithEmailAndPassword, signInWithEmailAndPassword } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
import { useRouter } from 'next/navigation';

const firebaseConfig = {
  "projectId": "tourneygrid",
  "appId": "1:307428099494:web:e32800da99815b0654bb67",
  "storageBucket": "tourneygrid.firebasestorage.app",
  "apiKey": "AIzaSyCMu4UM1-EywJK9aqBKyZsbrrP4pAed7LM",
  "authDomain": "tourneygrid.firebaseapp.com",
  "measurementId": "",
  "messagingSenderId": "307428099494"
};

// Initialize Firebase
const app = !getApps().length ? initializeApp(firebaseConfig) : getApp();
const auth = getAuth(app);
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