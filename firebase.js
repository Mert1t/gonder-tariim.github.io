        import { initializeApp } from "https://www.gstatic.com/firebasejs/10.9.0/firebase-app.js";
        import { getFirestore, doc, onSnapshot, setDoc } from "https://www.gstatic.com/firebasejs/10.9.0/firebase-firestore.js";

        // BURAYA KENDİ FIREBASE AYARLARINIZI YAPIŞTIRIN
        const firebaseConfig = {
            apiKey: "AIzaSyD2MgMS7BuQDxay8SVwNxJiRUNF0hQA_1g",
  authDomain: "ciftlik-takip-34d8a.firebaseapp.com",
  projectId: "ciftlik-takip-34d8a",
  storageBucket: "ciftlik-takip-34d8a.firebasestorage.app",
  messagingSenderId: "1019562274117",
  appId: "1:1019562274117:web:85464497476022e170a22c",
  measurementId: "G-ZXX21167XY"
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
