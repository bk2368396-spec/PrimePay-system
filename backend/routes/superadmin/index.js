// routes/superadmin/index.js
// SuperAdmin: full control — restaurants, admins, fee settings, revenue dashboard
const express = require("express");
const router = express.Router();
const { admin, db } = require("../../config/firebase");
const { requireRole } = require("../../middleware/auth");

const onlySuperAdmin = requireRole("superadmin");

// ─── PLATFORM FEE CONFIG ─────────────────────────────────────────────────────
// GET platform-wide fee setting
router.get("/fee-config", onlySuperAdmin, async (req, res) => {
  try {
    const snap = await db.collection("platformConfig").doc("fees").get();
    const data = snap.exists ? snap.data() : { perOrderFee: 0.70, enabled: true };
    res.json(data);
  } catch (err) { res.status(500).json({ error: err.message }); }
});

// POST update platform fee
router.post("/fee-config", onlySuperAdmin, async (req, res) => {
  try {
    const { perOrderFee, enabled } = req.body;
    await db.collection("platformConfig").doc("fees").set({
      perOrderFee: parseFloat(perOrderFee) || 0.70,
      enabled:     enabled !== false,
      updatedAt:   new Date().toISOString(),
      updatedBy:   req.user.uid,
    });
    res.json({ message: "Fee config updated" });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

// ─── RESTAURANTS ─────────────────────────────────────────────────────────────
// GET all restaurants
router.get("/restaurants", onlySuperAdmin, async (req, res) => {
  try {
    const snap = await db.collection("restaurants").orderBy("createdAt", "desc").get();
    res.json(snap.docs.map(d => ({ id: d.id, ...d.data() })));
  } catch (err) { res.status(500).json({ error: err.message }); }
});

// POST create new restaurant + admin user
router.post("/restaurants", onlySuperAdmin, async (req, res) => {
  try {
    const { name, address, phone, adminEmail, adminPassword, adminName } = req.body;
    if (!name || !adminEmail || !adminPassword)
      return res.status(400).json({ error: "name, adminEmail, adminPassword required" });

    // Create Firebase Auth user for admin
    const userRecord = await admin.auth().createUser({
      email: adminEmail, password: adminPassword, displayName: adminName || name + " Admin",
    });

    // Create restaurant doc
    const now = new Date().toISOString();
    const trialStartDate = now;
    const trialEndDate = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString();
    const restRef = await db.collection("restaurants").add({
      name, address: address || "", phone: phone || "",
      adminUid:  userRecord.uid,
      adminEmail,
      status:    "active",
      totalOrders: 0,
      totalFeesPaid: 0,
      codOwedCommission: 0,
      trialStartDate,
      trialEndDate,
      planStatus: "trial",
      createdAt: now,
    });

    // Create user profile with admin role
    await db.collection("users").doc(userRecord.uid).set({
      uid:          userRecord.uid,
      email:        adminEmail,
      name:         adminName || "",
      role:         "admin",
      restaurantId: restRef.id,
      createdAt:    new Date().toISOString(),
    });

    res.status(201).json({
      restaurantId: restRef.id,
      adminUid:     userRecord.uid,
      message:      "Restaurant and admin account created",
    });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

// PATCH update restaurant
router.patch("/restaurants/:id", onlySuperAdmin, async (req, res) => {
  try {
    await db.collection("restaurants").doc(req.params.id).update({ ...req.body, updatedAt: new Date().toISOString() });
    res.json({ message: "Updated" });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

// DELETE (deactivate) restaurant
router.delete("/restaurants/:id", onlySuperAdmin, async (req, res) => {
  try {
    await db.collection("restaurants").doc(req.params.id).update({ status: "suspended", suspendedAt: new Date().toISOString() });
    res.json({ message: "Restaurant suspended" });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

// ─── FEE REVENUE DASHBOARD ────────────────────────────────────────────────────
// GET total fees collected across all restaurants
router.get("/revenue", onlySuperAdmin, async (req, res) => {
  try {
    const snap = await db.collection("platformFeeTransactions")
      .orderBy("createdAt", "desc").limit(200).get();
    const txns = snap.docs.map(d => ({ id: d.id, ...d.data() }));
    const totalFees    = txns.reduce((s, t) => s + (t.feeAmount || 0), 0);
    const totalOrders  = txns.length;
    // Group by restaurant
    const byRestaurant = {};
    txns.forEach(t => {
      if (!byRestaurant[t.restaurantId]) byRestaurant[t.restaurantId] = { restaurantName: t.restaurantName, orders: 0, fees: 0 };
      byRestaurant[t.restaurantId].orders++;
      byRestaurant[t.restaurantId].fees += t.feeAmount || 0;
    });
    res.json({
      totalFees:    parseFloat(totalFees.toFixed(2)),
      totalOrders,
      byRestaurant,
      recentTxns:   txns.slice(0, 50),
    });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

// ─── ALL USERS ────────────────────────────────────────────────────────────────
router.get("/users", onlySuperAdmin, async (req, res) => {
  try {
    const snap = await db.collection("users").get();
    res.json(snap.docs.map(d => ({ id: d.id, ...d.data() })));
  } catch (err) { res.status(500).json({ error: err.message }); }
});

module.exports = router;
