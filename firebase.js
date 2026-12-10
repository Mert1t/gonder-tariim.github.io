        import { initializeApp } from "https://www.gstatic.com/firebasejs/10.9.0/firebase-app.js";
        import { getFirestore, doc, onSnapshot, setDoc } from "https://www.gstatic.com/firebasejs/10.9.0/firebase-firestore.js";

        // BURAYA KENDİ FIREBASE AYARLARINIZI YAPIŞTIRIN
        const firebaseConfig = {
           apiKey : "AIzaSyDy5Jto3JyCU_4HylWFRUA9VRdpNrgDFJU" , 
  authDomain : "ciftlik-takip-sistemi-306e2.firebaseapp.com" , 
  projectId : "çiftlik-takip-sistemi-306e2" , 
  storageBucket : "ciftlik-takip-sistemi-306e2.firebasestorage.app" , 
  messagingSenderId : "507119272556" , 
  appId : "1:507119272556:web:d54c1fabda480d27760e49" , 
  ölçümId : "G-27PXMR06FP"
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
