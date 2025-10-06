// firebaseConfig.js
import { initializeApp } from 'firebase/app';
import { getDatabase, ref, get, onValue } from 'firebase/database';

const firebaseConfig = {
  apiKey: "c64e8a47b0f348298e8a47b0f3f829cd",
  authDomain: "weatheria-70f6f.firebaseapp.com",
  databaseURL: "https://weatheria-70f6f-default-rtdb.firebaseio.com",
  projectId: "weatheria-70f6f",
  storageBucket: "weatheria-70f6f.appspot.com",
  messagingSenderId: "367278179230",
  appId: "1:367278179230:android:b1ab48e93820e019a28c8f"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const db = getDatabase(app);

export { db, ref, get, onValue };