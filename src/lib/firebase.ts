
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
import { getFirestore, enableIndexedDbPersistence } from 'firebase/firestore';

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

// Enable offline persistence
enableIndexedDbPersistence(db)
  .catch((err) => {
    if (err.code == 'failed-precondition') {
      // Multiple tabs open, persistence can only be enabled
      // in one tab at a time.
      console.warn('Firestore persistence failed: failed-precondition. Multiple tabs open?');
    } else if (err.code == 'unimplemented') {
      // The current browser does not support all of the
      // features required to enable persistence
      console.warn('Firestore persistence failed: unimplemented. Browser not supported?');
    }
  });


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
