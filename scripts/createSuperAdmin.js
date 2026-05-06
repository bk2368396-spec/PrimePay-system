// scripts/createSuperAdmin.js
const admin = require("firebase-admin");
const path = require("path");

// Env file ka rasta (Path)
require("dotenv").config({ path: path.join(__dirname, "../backend/.env") });

// Service Account Key ka rasta check karein (Backend folder mein honi chahiye)
// Danish bhai, agar file ka naam alag hai toh yahan change kar lena
const serviceAccount = require("../backend/serviceAccountKey.json");

if (!admin.apps.length) {
  admin.initializeApp({
    credential: admin.credential.cert(serviceAccount)
  });
}

const db = admin.firestore();

// Aapka Email aur Password
const SUPERADMIN_EMAIL    = "bk2368396@gmail.com"; 
const SUPERADMIN_PASSWORD = "basit540";
const SUPERADMIN_NAME     = "PrimePay SuperAdmin";

async function createSuperAdmin() {
  try {
    console.log("Creating SuperAdmin account...");
    
    // Auth User banana
    const user = await admin.auth().createUser({
      email:       SUPERADMIN_EMAIL,
      password:    SUPERADMIN_PASSWORD,
      displayName: SUPERADMIN_NAME,
    });
    console.log("Firebase Auth user created:", user.uid);

    // Firestore mein Role set karna
    await db.collection("users").doc(user.uid).set({
      uid:          user.uid,
      email:        SUPERADMIN_EMAIL,
      name:         SUPERADMIN_NAME,
      role:         "superadmin", // Small letters
      restaurantId: null,
      createdAt:    new Date().toISOString(),
    });
    console.log("Firestore profile created with role: superadmin");

    // Platform settings
    await db.collection("platformConfig").doc("fees").set({
      perOrderFee: 0.70,
      enabled:     true,
      updatedAt:   new Date().toISOString(),
      updatedBy:   user.uid,
    });
    console.log("Platform fee set to $0.70 per order");

    console.log("\n✅ Mubarak Ho! Login details:");
    console.log("   Email:   ", SUPERADMIN_EMAIL);
    console.log("   Password:", SUPERADMIN_PASSWORD);
    process.exit(0);
  } catch (err) {
    console.error("Error:", err.message);
    process.exit(1);
  }
}

createSuperAdmin();