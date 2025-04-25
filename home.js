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

const express = require('express');
const mysql = require('mysql2');
const cors = require('cors');

const app2 = express();
app.use(cors()); // Allow frontend to access backend

const db = mysql.createConnection({
    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME
});

// Route to get CSV data
app2.get('/api/spreadsheet/:uid', (req, res) => {
  const uid = req.params.uid;

  db.query('SELECT csv_data FROM spreadsheets_csv WHERE uid = ?', [uid], (err, results) => {
    if (err) {
      console.error(err);
      return res.status(500).send('Database error');
    }

    if (results.length === 0) {
      return res.status(404).send('No data found');
    }

    res.send(results[0].csv_data); // send the raw CSV string
  });
});

app2.listen(3000, () => {
  console.log('Server running on http://localhost:3000');
});