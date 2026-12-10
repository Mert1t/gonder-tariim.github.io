        import { initializeApp } from "https://www.gstatic.com/firebasejs/10.9.0/firebase-app.js";
        import { getFirestore, doc, onSnapshot, setDoc } from "https://www.gstatic.com/firebasejs/10.9.0/firebase-firestore.js";

        // BURAYA KENDİ FIREBASE AYARLARINIZI YAPIŞTIRIN
      const firebaseConfig = {
     apiKey: "AIzaSyA3zkuf4uay9Y667doKoPDaCo1JqJLu7vM",
  authDomain: "ciftlik-proje.firebaseapp.com",
  projectId: "ciftlik-proje",
  storageBucket: "ciftlik-proje.firebasestorage.app",
  messagingSenderId: "660912316982",
  appId: "1:660912316982:web:4d976e458e8c6b34d8ae97"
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
