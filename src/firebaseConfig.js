// Update with Firebase configuration
const firebaseConfig = {
    apiKey: "AIzaSyDj7BSEuodZ4SU96ACC3G9dGWfCY5iiflA",
  authDomain: "critical-thinking-app-8f51c.firebaseapp.com",
  databaseURL: "https://critical-thinking-app-8f51c-default-rtdb.asia-southeast1.firebasedatabase.app",
  projectId: "critical-thinking-app-8f51c",
  storageBucket: "critical-thinking-app-8f51c.firebasestorage.app",
  messagingSenderId: "70920708689",
  appId: "1:70920708689:web:551285e8bab95834a1ce70",
  measurementId: "G-TDW0XMV58W"
};

// Initialize Firebase
firebase.initializeApp(firebaseConfig);
const db = firebase.firestore();
const storage = firebase.storage();
const auth = firebase.auth();
