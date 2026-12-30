import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import { getFirestore, doc, setDoc, getDoc, onSnapshot } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";

const firebaseConfig = {
  apiKey: "AIzaSyAzEoRkBinyzCmLav0vefaM9JHnlqFktfE",
  authDomain: "rahul-garments.firebaseapp.com",
  projectId: "rahul-garments",
  storageBucket: "rahul-garments.firebasestorage.app",
  messagingSenderId: "947786135603",
  appId: "1:947786135603:web:29e79d4cfe8fe22b700b46",
  measurementId: "G-T145XVLQZK"
};

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);
const shopRef = doc(db, "shop", "main");

window.FirebaseSync = {
  async save(data) {
    await setDoc(shopRef, {
      data: JSON.stringify(data),
      updatedAt: Date.now()
    });
  },
  async load() {
    const snap = await getDoc(shopRef);
    if (!snap.exists()) return null;
    return JSON.parse(snap.data().data);
  },
  listen(callback) {
    return onSnapshot(shopRef, (snap) => {
      if (snap.exists()) {
        callback(JSON.parse(snap.data().data));
      }
    });
  }
};

console.log("Firebase jud gaya");
