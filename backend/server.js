// server.js — PrimePay Express Server (with SuperAdmin + Restaurant system)
require("dotenv").config();
const express = require("express");
const cors    = require("cors");
const morgan  = require("morgan");
const admin   = require("firebase-admin"); // Firebase Admin SDK add kiya

// Firebase Initialization
// Aapki image (17780645077413705155470360454976_85e252.jpg) ke path ke mutabiq
const serviceAccount = require("./config/serviceAccountKey.json"); 

admin.initializeApp({
  credential: admin.credential.cert(serviceAccount)
});

console.log("Firebase Admin SDK Initialized for PrimePay!");

const authMiddleware  = require("./middleware/auth");

// Original routes
const paymentsRouter  = require("./routes/payments");
const invoicesRouter  = require("./routes/invoices");
const payrollRouter   = require("./routes/payroll");
const creditRouter    = require("./routes/credit");
const inventoryRouter = require("./routes/inventory");
const posRouter       = require("./routes/pos");
const employeesRouter = require("./routes/employees");

// New: Restaurant + SuperAdmin
const restaurantRouter  = require("./routes/restaurant");
const superAdminRouter  = require("./routes/superadmin/index");

const app = express();

app.use(cors({ origin: process.env.FRONTEND_URL || "http://localhost:3000" }));
app.use(express.json());
app.use(morgan("dev"));

app.get("/health", (req, res) => res.json({ status: "ok", app: "PrimePay" }));

app.post("/api/restaurant/onboard", async (req, res) => {
  const header = req.headers.authorization;
  if (!header || !header.startsWith("Bearer "))
    return res.status(401).json({ error: "No token provided" });

  const token = header.split(" ")[1];
  try {
    const decoded = await admin.auth().verifyIdToken(token);
    const { businessName, address, ownerName, email } = req.body;
    if (!businessName || !address || !ownerName || !email)
      return res.status(400).json({ error: "businessName, address, ownerName, email required" });
    if (decoded.email !== email) {
      return res.status(400).json({ error: "Authenticated email does not match submitted email" });
    }

    const userDoc = await db.collection("users").doc(decoded.uid).get();
    if (userDoc.exists && userDoc.data().restaurantId) {
      return res.status(400).json({ error: "Business onboarding already completed" });
    }

    const now = new Date().toISOString();
    const trialStartDate = now;
    const trialEndDate = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString();

    const restRef = await db.collection("restaurants").add({
      name: businessName,
      address,
      phone: req.body.phone || "",
      adminUid: decoded.uid,
      adminEmail: email,
      status: "active",
      totalOrders: 0,
      totalFeesPaid: 0,
      codOwedCommission: 0,
      trialStartDate,
      trialEndDate,
      planStatus: "trial",
      createdAt: now,
    });

    await db.collection("users").doc(decoded.uid).set({
      uid: decoded.uid,
      email,
      name: ownerName,
      role: "restaurant_admin",
      restaurantId: restRef.id,
      createdAt: now,
    });

    res.status(201).json({ restaurantId: restRef.id, message: "Restaurant onboarded successfully" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message || "Onboarding failed" });
  }
});

// Saare routes par authMiddleware laga hua hai
app.use("/api/payments",   authMiddleware, paymentsRouter);
app.use("/api/invoices",   authMiddleware, invoicesRouter);
app.use("/api/payroll",    authMiddleware, payrollRouter);
app.use("/api/credit",     authMiddleware, creditRouter);
app.use("/api/inventory",  authMiddleware, inventoryRouter);
app.use("/api/pos",        authMiddleware, posRouter);
app.use("/api/employees",  authMiddleware, employeesRouter);

// Restaurant management (admin + client)
app.use("/api/restaurant", authMiddleware, restaurantRouter);

// SuperAdmin only
app.use("/api/superadmin", authMiddleware, superAdminRouter);

app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ error: err.message || "Server error" });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`PrimePay running on port ${PORT}`));