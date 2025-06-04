// Import the functions you need from the SDKs you need
import { initializeApp } from "https://www.gstatic.com/firebasejs/11.5.0/firebase-app.js";
import {
  getAuth,
  createUserWithEmailAndPassword,
} from "https://www.gstatic.com/firebasejs/11.5.0/firebase-auth.js";

// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries

// Your web app's Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyAP7FUQdPWhiWqB2keLm-aTZ4Y8UUFskss",
  authDomain: "spreadsheet-811a9.firebaseapp.com",
  projectId: "spreadsheet-811a9",
  storageBucket: "spreadsheet-811a9.firebasestorage.app",
  messagingSenderId: "919128324935",
  appId: "1:919128324935:web:7b3812dc12463d1663ea62",
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);

//submit button
const submit = document.getElementById("submit");
submit.addEventListener("click", function (event) {
  event.preventDefault();

  //inputs
  const email = document.getElementById("email").value;
  const password = document.getElementById("password").value;
  const confirmPassword = document.getElementById("confirmPassword").value;

  //checks if password contains a number, a special character, a Capital letter and a lowercase letter
  var passwordContainsNumber = false;
  var passwordContainsSpecialCharacter = false;
  var passwordContainsCapitalLetter = false;
  var passwordContainsLowercaseLetter = false;
  for (let i = 0; i < password.length; i++) {
    if (password[i] >= "0" && password[i] <= "9") {
      passwordContainsNumber = true;
    }
    if (
      password[i] == "!" ||
      password[i] == "@" ||
      password[i] == "#" ||
      password[i] == "$" ||
      password[i] == "%" ||
      password[i] == "^" ||
      password[i] == "&" ||
      password[i] == "*" ||
      password[i] == "(" ||
      password[i] == ")" ||
      password[i] == "-" ||
      password[i] == "_" ||
      password[i] == "+" ||
      password[i] == "=" ||
      password[i] == "{" ||
      password[i] == "}" ||
      password[i] == "[" ||
      password[i] == "]" ||
      password[i] == "|" ||
      password[i] == ":" ||
      password[i] == ";" ||
      password[i] == '"' ||
      password[i] == "'" ||
      password[i] == "<" ||
      password[i] == ">" ||
      password[i] == "," ||
      password[i] == "." ||
      password[i] == "?" ||
      password[i] == "/" ||
      password[i] == "`" ||
      password[i] == "~"
    ) {
      passwordContainsSpecialCharacter = true;
    }
    if (password[i] >= "A" && password[i] <= "Z") {
      passwordContainsCapitalLetter = true;
    }
    if (password[i] >= "a" && password[i] <= "z") {
      passwordContainsLowercaseLetter = true;
    }
  }
  if (
    passwordContainsNumber == false ||
    passwordContainsSpecialCharacter == false ||
    passwordContainsCapitalLetter == false ||
    passwordContainsLowercaseLetter == false
  ) {
    alert(
      "All input fields must be completed and your password must contain a number, a special character, a Capital letter and a lowercase letter"
    );
    return;
  }

  //checks if password matches confirmPassword
  if (password !== confirmPassword) {
    alert("Passwords do not match");
    return;
  }

  //checks if password is at least 6 characters long
  if (password.length < 6) {
    alert("Password must be at least 6 characters long");
    return;
  }

  //checks if email is valid, all valid email should contain an '@' symbol
  if (!email.includes("@")) {
    alert("Email is not valid");
    return;
  }

  createUserWithEmailAndPassword(auth, email, password)
    .then((userCredential) => {
      // Signed up
      const user = userCredential.user;
      // ...
      window.location.href = "index.html";
    })
    .catch((error) => {
      const errorCode = error.code;
      const errorMessage = error.message;
      // ..
      alert(errorMessage);
    });
});
