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
const metaRef = doc(db, "shop", "main");
const deviceId = Math.random().toString(36).slice(2);
let lastTime = 0;
let timer = null;
let applying = false;

const rawSet = localStorage.setItem.bind(localStorage);
const rawRemove = localStorage.removeItem.bind(localStorage);
const rawClear = localStorage.clear.bind(localStorage);

function snapshot() {
  const obj = {};
  for (let i = 0; i < localStorage.length; i++) {
    const k = localStorage.key(i);
    if (k && !k.startsWith("__sync")) obj[k] = localStorage.getItem(k);
  }
  return JSON.stringify(obj);
}

async function saveNow() {
  try {
    const text = snapshot();
    const size = 700000;
    const chunks = Math.max(1, Math.ceil(text.length / size));
    for (let i = 0; i < chunks; i++) {
      await setDoc(doc(db, "shop", "chunk" + i), {
        data: text.slice(i * size, (i + 1) * size)
      });
    }
    lastTime = Date.now();
    await setDoc(metaRef, { chunks, updatedAt: lastTime, deviceId });
    console.log("Firebase me save ho gaya");
  } catch (e) { console.log("Save galti", e); }
}

function queueSave() {
  if (applying) return;
  clearTimeout(timer);
  timer = setTimeout(saveNow, 1500);
}

localStorage.setItem = function(k, v) { rawSet(k, v); queueSave(); };
localStorage.removeItem = function(k) { rawRemove(k); queueSave(); };
localStorage.clear = function() { rawClear(); queueSave(); };

async function loadRemote(meta) {
  let text = "";
  for (let i = 0; i < meta.chunks; i++) {
    const s = await getDoc(doc(db, "shop", "chunk" + i));
    if (!s.exists()) return;
    text += s.data().data;
  }
  if (text === snapshot()) return;
  applying = true;
  const obj = JSON.parse(text);
  rawClear();
  Object.keys(obj).forEach(k => rawSet(k, obj[k]));
  location.reload();
}

onSnapshot(metaRef, async (snap) => {
  if (!snap.exists()) {
    if (snapshot() !== "{}") saveNow();
    return;
  }
  const meta = snap.data();
  if (meta.deviceId === deviceId) return;
  if (meta.updatedAt <= lastTime) return;
  lastTime = meta.updatedAt;
  await loadRemote(meta);
});
