import { initializeApp } from "firebase/app";
import { initializeAuth, getReactNativePersistence } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
import { getStorage } from "firebase/storage";
import ReactNativeAsyncStorage from '@react-native-async-storage/async-storage';

// TODO: Replace with your Firebase project configuration
// You can get these from the Firebase Console -> Project Settings
const firebaseConfig = {
    apiKey: "AIzaSyAFq6505qflolrVF7e3YkGR5p9ezlUWKQM",
    authDomain: "dressup-app-417ae.firebaseapp.com",
    projectId: "dressup-app-417ae",
    storageBucket: "dressup-app-417ae.firebasestorage.app",
    messagingSenderId: "58430836928",
    appId: "1:58430836928:web:a78d69137b1e48da8b9d25",
    measurementId: "G-6R8YDQDPD8"
};

const app = initializeApp(firebaseConfig);

export const auth = initializeAuth(app, {
    persistence: getReactNativePersistence(ReactNativeAsyncStorage)
});
export const db = getFirestore(app);
export const storage = getStorage(app);
