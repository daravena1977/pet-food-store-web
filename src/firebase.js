import { initializeApp } from 'firebase/app'
import { getFirestore } from 'firebase/firestore'
import { getStorage } from 'firebase/storage'

const firebaseConfig = {
  apiKey: 'AIzaSyDGEcWzVSN7wCPOc2yFrnTIg_-fWKxvGHA',
  authDomain: 'pet-food-store-1dca5.firebaseapp.com',
  projectId: 'pet-food-store-1dca5',
  storageBucket: 'pet-food-store-1dca5.firebasestorage.app',
  messagingSenderId: '166382719108',
  appId: '1:166382719108:android:08fdcb979e1392900972d1',
}

const app = initializeApp(firebaseConfig)
export const db = getFirestore(app)
export const storage = getStorage(app)
