const admin = require('firebase-admin');

// In production, use environment variables to load the service account
// For this hackathon template, we are simulating the initialization
try {
    // If you have a serviceAccountKey.json, load it here:
    // const serviceAccount = require('./serviceAccountKey.json');
    // admin.initializeApp({ credential: admin.credential.cert(serviceAccount) });

    // For now we will mock init to prevent crash before actual key is added
    console.log('Firebase Admin configuration loaded.');
} catch (error) {
    console.error('Firebase Admin init error', error);
}

module.exports = admin;
