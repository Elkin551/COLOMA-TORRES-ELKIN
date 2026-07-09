// Importar Firebase App
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.8.0/firebase-app.js";

// Importar Analytics
import { getAnalytics } from "https://www.gstatic.com/firebasejs/10.8.0/firebase-analytics.js";

// Importar Firestore (Base de datos)
import { getFirestore } from "https://www.gstatic.com/firebasejs/10.8.0/firebase-firestore.js";

// Tu configuración real de Firebase
const firebaseConfig = {
  apiKey: "AIzaSyAo43jU9Kg31rWVQFBhfP9HOLHEKGZTx0w",
  authDomain: "sotonet-8907f.firebaseapp.com",
  projectId: "sotonet-8907f",
  storageBucket: "sotonet-8907f.firebasestorage.app",
  messagingSenderId: "577085862587",
  appId: "1:577085862587:web:aa84239612002184206f9e",
  measurementId: "G-KHS9LQBBM8"
};

// Inicializar Firebase
const app = initializeApp(firebaseConfig);
const analytics = getAnalytics(app);

// Exportar la base de datos para poder usarla en tu soporte-mejorado.js
export const db = getFirestore(app);

console.log("🔥 Firebase inicializado correctamente para SOTONET");