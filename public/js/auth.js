const firebaseConfig = {
    apiKey: "AIzaSyBGM4U3jMEpRl9uE93QyDLmUTniw7F7mwQ",
    authDomain: "smartcare-61d3a.firebaseapp.com",
    projectId: "smartcare-61d3a",
    storageBucket: "smartcare-61d3a.firebasestorage.app",
    messagingSenderId: "456066149439",
    appId: "1:456066149439:web:a8a46ad0dcde53077c1c8a",
    measurementId: "G-VVK8BXXW4Y"
};

// Initialize Firebase
firebase.initializeApp(firebaseConfig);
const auth = firebase.auth();

document.addEventListener('DOMContentLoaded', () => {
    const loginForm = document.getElementById('login-form');
    const googleBtn = document.getElementById('btn-google-auth');

    if (loginForm) {
        loginForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            const email = document.getElementById('email').value;
            const password = document.getElementById('password').value;

            const btn = document.getElementById('btn-login');
            const originalText = btn.innerText;
            btn.innerText = "Authenticating...";
            btn.style.opacity = '0.7';

            try {
                // Try logging in existing user
                const userCredential = await auth.signInWithEmailAndPassword(email, password);
                const isComplete = await syncPatientProfile(userCredential.user);
                window.location.href = isComplete ? 'patient-dashboard.html' : 'patient-profile.html';
            } catch (error) {
                // For a hackathon, let's gracefully fall back to signing them up!
                if (error.code === 'auth/user-not-found' || error.code === 'auth/invalid-credential') {
                    try {
                        const userCredential = await auth.createUserWithEmailAndPassword(email, password);
                        const isComplete = await syncPatientProfile(userCredential.user);
                        window.location.href = isComplete ? 'patient-dashboard.html' : 'patient-profile.html';
                    } catch (err2) {
                        alert("Signup failed: " + err2.message);
                        resetButton(btn, originalText);
                    }
                } else {
                    alert("Authentication Error: " + error.message);
                    resetButton(btn, originalText);
                }
            }
        });
    }

    if (googleBtn) {
        googleBtn.addEventListener('click', async () => {
            const originalText = googleBtn.innerHTML;
            googleBtn.innerHTML = "Opening Google...";
            googleBtn.style.opacity = '0.7';

            const provider = new firebase.auth.GoogleAuthProvider();
            try {
                const result = await auth.signInWithPopup(provider);
                const isComplete = await syncPatientProfile(result.user);
                window.location.href = isComplete ? 'patient-dashboard.html' : 'patient-profile.html';
            } catch (error) {
                alert("Google Auth Error: " + error.message);
                googleBtn.innerHTML = originalText;
                googleBtn.style.opacity = '1';
            }
        });
    }
});

function resetButton(btn, originalText) {
    btn.innerText = originalText;
    btn.style.opacity = '1';
}

// Ensure patient exists in MongoDB Database
async function syncPatientProfile(user) {
    try {
        let response = await fetch('/api/patients', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                firebaseUid: user.uid,
                email: user.email,
                name: user.displayName || 'New Patient (Update Profile)',
                profilePhotoUrl: user.photoURL || ''
            })
        });
        let data = await response.json();

        // If duplicate key error, fetch existing patient
        if (data.error && data.error.includes("duplicate key")) {
            console.log("Patient already in DB, fetching details...");
            const fetchRes = await fetch(`/api/patients/firebase/${user.uid}`);
            data = await fetchRes.json();
        }

        if (data._id) {
            localStorage.setItem('mongoPatientId', data._id);
            // Check if profile is complete (e.g., missing age, dob, or gender)
            if (!data.age || !data.dob || !data.gender || !data.phoneNumber || !data.address) {
                return false; // needs profile completion
            }
            return true; // profile complete
        }
        return true;
    } catch (e) {
        console.error("Failed to sync profile to Mongodb:", e);
        return true; // Fallback to allowing login
    }
}
