import { initializeApp } from 'firebase/app';
import { getFirestore } from 'firebase/firestore';

const firebaseConfig = {
  apiKey: "AIzaSyDFlubV8FSOrBwN7ea3MMPmlfGraFyjxlM",
  authDomain: "spendwise-8a583.firebaseapp.com",
  projectId: "spendwise-8a583",
  storageBucket: "spendwise-8a583.firebasestorage.app",
  messagingSenderId: "766584774600",
  appId: "1:766584774600:web:41b90a85ccd4926959eafd"
};

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app);