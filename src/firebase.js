
import { initializeApp, getApps, getApp } from 'firebase/app';
import {
  initializeFirestore,
  getFirestore,
  collection,
  addDoc,
  getDocs,
  query,
  orderBy,
  limit,
} from 'firebase/firestore';

// Firebase project configuration
const firebaseConfig = {
  apiKey: "AIzaSyCEBnZqeu7yhwd2tYtRR7KhFMnkV7hg3qs",
  authDomain: "smd-project-71eea.firebaseapp.com",
  projectId: "smd-project-71eea",
  storageBucket: "smd-project-71eea.firebasestorage.app",
  messagingSenderId: "583260185816",
  appId: "1:583260185816:web:2f496557249345acbc23ad",
  measurementId: "G-21Q66DXQNZ"
};

// Initialize Firebase only once
const app = getApps().length > 0
  ? getApp()
  : initializeApp(firebaseConfig);

// Initialize Firestore
let db;

try {
  db = initializeFirestore(app, {
    experimentalForceLongPolling: true,
  });
} catch (error) {
  // Reuse existing Firestore instance during Expo Fast Refresh
  db = getFirestore(app);
}

// Save a completed game result
export async function saveGameResult(result) {
  if (!result) {
    throw new Error('Game result is required.');
  }

  const docRef = await addDoc(collection(db, 'games'), {
    ...result,
    createdAt: Date.now(),
  });

  return docRef.id;
}

// Load the 50 most recent game results
export async function loadGameHistory() {
  const gamesQuery = query(
    collection(db, 'games'),
    orderBy('createdAt', 'desc'),
    limit(50)
  );

  const snapshot = await getDocs(gamesQuery);

  return snapshot.docs.map((doc) => ({
    id: doc.id,
    ...doc.data(),
  }));
}

// Export Firebase instances if needed elsewhere
export { app, db };

