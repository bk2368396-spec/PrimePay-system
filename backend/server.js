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