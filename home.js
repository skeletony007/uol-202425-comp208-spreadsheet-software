// Import the functions you need from the SDKs you need
import { initializeApp } from "https://www.gstatic.com/firebasejs/11.5.0/firebase-app.js";
import { getAuth, signOut, onAuthStateChanged } from "https://www.gstatic.com/firebasejs/11.5.0/firebase-auth.js";

require('dotenv').config();

// Your web app's Firebase configuration
const firebaseConfig = {
    apiKey: "AIzaSyAP7FUQdPWhiWqB2keLm-aTZ4Y8UUFskss",
    authDomain: "spreadsheet-811a9.firebaseapp.com",
    projectId: "spreadsheet-811a9",
    storageBucket: "spreadsheet-811a9.firebasestorage.app",
    messagingSenderId: "919128324935",
    appId: "1:919128324935:web:7b3812dc12463d1663ea62"
  };

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);

const signOutButton = document.getElementById("signOutButton");
signOutButton.addEventListener("click", () => {
        const auth = getAuth();
    signOut(auth).then(() => {
    // Sign-out successful.
    window.location.href = 'loginPage.html';
    }).catch((error) => {
        alert(error.message);
    // An error happened.
    });
});

onAuthStateChanged(auth, (user) => {
    if (user) {
        const uid = user.uid;
    }
    else if (!user) {
        window.location.href = 'loginPage.html';
    }
});