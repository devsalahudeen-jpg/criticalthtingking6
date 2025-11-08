




const googleSignInBtn = document.getElementById('googleSignInBtn');
const loginAsGuest = document.getElementById('guestBtn');
const emailAuthForm = document.getElementById('emailAuthForm');
const authButton = document.getElementById('authButton');
const toggleButton = document.getElementById('toggleButton');
const profilePic = document.getElementById('profile-pic');
const loadingScreen = document.getElementById('loading');

// Firebase Initialization
if (!firebase.apps.length) {
    firebase.initializeApp({
       apiKey: "AIzaSyDj7BSEuodZ4SU96ACC3G9dGWfCY5iiflA",
  authDomain: "critical-thinking-app-8f51c.firebaseapp.com",
  databaseURL: "https://critical-thinking-app-8f51c-default-rtdb.asia-southeast1.firebasedatabase.app",
  projectId: "critical-thinking-app-8f51c",
  storageBucket: "critical-thinking-app-8f51c.firebasestorage.app",
  messagingSenderId: "70920708689",
  appId: "1:70920708689:web:551285e8bab95834a1ce70",
  measurementId: "G-TDW0XMV58W"
    });
}

// Firestore Timestamp
const currentTime = firebase.firestore.FieldValue.serverTimestamp();
let isLoginMode = true;

// Function to Update UI
const updateUI = (isLoggedIn, username = '', email = '', isAdmin = false) => {
    document.getElementById('login-screen').style.display = isLoggedIn ? 'none' : 'block';
    document.getElementById('main-menu').style.display = isLoggedIn ? 'block' : 'none';
    document.getElementById('admin-page-button').style.display = isAdmin ? 'block' : 'none';

    if (isLoggedIn) {
        let displayName = username || email || 'User';
        if (email === "guestuser@gmail.com") displayName = "Guest";
    document.getElementById("welcome").innerHTML = `
        Welcome! <span class="user-email">${displayName}</span>
    `;        document.querySelector('nav').style.display = 'flex';

        loadingScreen.style.opacity = '0';
        loadingScreen.style.pointerEvents = 'none';
        setTimeout(() => {
            loadingScreen.style.display = 'none';
        }, 1000);
    } else {
        document.querySelector('nav').style.display = 'none';
        loadingScreen.style.opacity = '0';
        loadingScreen.style.pointerEvents = 'none';
        setTimeout(() => {
            loadingScreen.style.display = 'none';
        }, 1000);
    }
};



// Function to Fetch User Data
const getUserData = (user) => {
    return firebase.firestore().collection('users').doc(user.uid).get()
        .then((doc) => doc.exists ? doc.data() : null)
        .catch((error) => {
            console.error("Error fetching user data:", error);
            return null;
        });
};

// Function to Set User Data
const setUser = (user, userData) => {
    const userRef = firebase.firestore().collection('users').doc(user.uid);
    const userDataToSet = {
        username: user.displayName || 'Anonymous',
        email: user.email,
        lastLogin: currentTime,
        isAdmin: userData?.isAdmin || false
    };

    return userData
        ? userRef.update({ lastLogin: currentTime })
        : userRef.set(userDataToSet);
};

// Handle User Sign-In
const handleUserSignIn = (user) => {
    getUserData(user).then((userData) => {
        setUser(user, userData).then(() => {
            updateUI(true, user.displayName, user.email, userData?.isAdmin || false);
            profilePic.src = user.photoURL || './assets/profile-pic.png';
            emailAuthForm.reset();
        }).catch((error) => console.error('Error updating user data:', error));
    }).catch((error) => console.error('Error fetching user data:', error));
};

// Listen to Auth State Changes
firebase.auth().onAuthStateChanged((user) => {


    if (user) {


        handleUserSignIn(user);
    } else {



        updateUI(false);
    }
});

// Handle Email Authentication
const handleEmailAuth = (email, password) => {
    const authMethod = isLoginMode
        ? firebase.auth().signInWithEmailAndPassword(email, password)
        : firebase.auth().createUserWithEmailAndPassword(email, password);

    authMethod.then((result) => {
        console.log(`${isLoginMode ? 'Logged in' : 'Registered'} with email:`, result.user);
        handleUserSignIn(result.user);
    }).catch((error) => {
        console.error(`Error during ${isLoginMode ? 'login' : 'registration'}:`, error);
        alert(`Error: ${error.message}`);
    });
};

// Toggle Between Login and Registration
toggleButton.addEventListener('click', () => {
    isLoginMode = !isLoginMode;
    authButton.textContent = isLoginMode ? 'Login with Email' : 'Register with Email';
    toggleButton.textContent = isLoginMode ? 'Switch to Register' : 'Switch to Login';
});

// Handle Email Auth Form Submission
emailAuthForm.addEventListener('submit', (e) => {
    e.preventDefault();
    handleEmailAuth(emailAuthForm.email.value, emailAuthForm.password.value);
});

// Handle Google Sign-In
googleSignInBtn.addEventListener('click', () => {
    const provider = new firebase.auth.GoogleAuthProvider();
    firebase.auth().signInWithPopup(provider)
        .then((result) => handleUserSignIn(result.user))
        .catch((error) => {
            console.error(`Error during Google sign-in:`, error);
            alert(`Error: ${error.message}`);
        });
});

// Handle Anonymous Sign-In
loginAsGuest.addEventListener('click', () => {
    firebase.auth().signInAnonymously()
        .then((userCredential) => {
            handleUserSignIn(userCredential.user);
        })
        .catch((error) => {
            console.error('Error during anonymous sign-in:', error);
            alert(`Error: ${error.message}`);
        });
});

// Handle User Logout
const handleUserLogout = () => {
    firebase.auth().signOut()
        .then(() => {
            // window.location.reload(); // Reload the page first

            backToMainMenuScreen();
            updateUI(false);
        })
        .catch((error) => console.error('Error signing out:', error));
};

// Function to hide all UI elements
const hideAllScreens = () => {
    const screens = ['main-menu', 'category-selection', 'settings-screen', 'questions-quiz', 'finished-summary'];
    screens.forEach(screen => toggleDisplay(screen, 'none'));

    // Ensure only the login screen is visible
    toggleDisplay('login-screen', 'block');
};


// Initial Loading Screen Setup
loadingScreen.style.display = 'flex';
loadingScreen.style.opacity = '1';


