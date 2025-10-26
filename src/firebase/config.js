import { initializeApp } from 'firebase/app'
import { getFirestore } from 'firebase/firestore'
import { getAuth } from 'firebase/auth'
import { getStorage } from 'firebase/storage'

// Your Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyAb939ngV2fod3u7Xs3qhfMbz_INV0gYVU",
  authDomain: "abeer-website.firebaseapp.com",
  databaseURL: "https://abeer-website-default-rtdb.firebaseio.com",
  projectId: "abeer-website",
  storageBucket: "abeer-website.firebasestorage.app",
  messagingSenderId: "240158370237",
  appId: "1:240158370237:web:091b0165445e0111814ad4",
  measurementId: "G-FTWN96CQQC"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig)

// Initialize Firebase services
export const db = getFirestore(app)
export const auth = getAuth(app)
export const storage = getStorage(app)

export default app
