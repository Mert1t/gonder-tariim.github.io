        import { initializeApp } from "https://www.gstatic.com/firebasejs/10.9.0/firebase-app.js";
        import { getFirestore, doc, onSnapshot, setDoc } from "https://www.gstatic.com/firebasejs/10.9.0/firebase-firestore.js";

        // BURAYA KENDİ FIREBASE AYARLARINIZI YAPIŞTIRIN
      const firebaseConfig = {
    apiKey: "AIzaSyC-owSKuB0OxGKSIrQWIXjzrtC4YNwGmsg",
    authDomain: "ciftlik-takip-c7f37.firebaseapp.com",
    projectId: "ciftlik-takip-c7f37",
    storageBucket: "ciftlik-takip-c7f37.firebasestorage.app",
    messagingSenderId: "983765734769",
    appId: "1:983765734769:web:b3a8ff87bf9d6078ad92d0",
    measurementId: "G-KEDEY812MB"
  };

        const app = initializeApp(firebaseConfig);
        const db = getFirestore(app);
        const docRef = doc(db, "ciftlik", "veriler");

        onSnapshot(docRef, (docSnap) => {
            if (docSnap.exists()) {
                window.farmData = docSnap.data().list || [];
            } else {
                window.farmData = [];
            }
            window.renderFarmGrid();
            window.renderGlobalSummary();
            if (window.currentSelectedFieldId) {
                const field = window.farmData.find(f => f.id === window.currentSelectedFieldId);
                if (field) window.renderFieldDetails(field);
            }
        });

        window.saveToCloud = async function() {
            try {
                await setDoc(docRef, { list: window.farmData });
            } catch (e) {
                console.error("Bulut kaydetme hatası: ", e);
            }
        };
