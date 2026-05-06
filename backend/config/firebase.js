// config/firebase.js — Firebase Admin SDK for backend
const admin = require("firebase-admin");

// Download serviceAccountKey.json from Firebase Console > Project Settings > Service Accounts
const serviceAccount = require("./serviceAccountKey.json");

if (!admin.apps.length) {
  admin.initializeApp({
    credential: admin.credential.cert(serviceAccount),
  });
}

const db = admin.firestore();
module.exports = { admin, db };
