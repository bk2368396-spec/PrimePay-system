// routes/credit.js — Business Credit Line Feature
const express = require("express");
const router = express.Router();
const { db } = require("../config/firebase");

// GET credit line details for this business
router.get("/", async (req, res) => {
  try {
    const snap = await db.collection("creditLines").doc(req.user.uid).get();
    if (!snap.exists) return res.status(404).json({ error: "No credit line found" });
    res.json({ id: snap.id, ...snap.data() });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST apply for a credit line
router.post("/apply", async (req, res) => {
  try {
    const { requestedAmount, businessName, monthlyRevenue } = req.body;
    if (!requestedAmount || !businessName) return res.status(400).json({ error: "Missing required fields" });
    await db.collection("creditLines").doc(req.user.uid).set({
      businessId: req.user.uid,
      businessName,
      monthlyRevenue: Number(monthlyRevenue) || 0,
      requestedAmount: Number(requestedAmount),
      approvedAmount: 0,
      usedAmount: 0,
      status: "under_review",   // under_review | approved | rejected
      interestRate: 8.5,        // APR %
      dueDate: null,
      appliedAt: new Date().toISOString(),
    });
    res.status(201).json({ message: "Application submitted. Under review." });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST draw funds from approved credit line
router.post("/draw", async (req, res) => {
  try {
    const { amount } = req.body;
    const snap = await db.collection("creditLines").doc(req.user.uid).get();
    if (!snap.exists) return res.status(404).json({ error: "No credit line" });
    const cl = snap.data();
    if (cl.status !== "approved") return res.status(400).json({ error: "Credit line not approved" });
    const available = cl.approvedAmount - cl.usedAmount;
    if (Number(amount) > available) return res.status(400).json({ error: `Only $${available} available` });
    await db.collection("creditLines").doc(req.user.uid).update({
      usedAmount: cl.usedAmount + Number(amount),
      lastDrawAt: new Date().toISOString(),
    });
    // Log transaction
    await db.collection("creditTransactions").add({
      businessId: req.user.uid,
      type: "draw",
      amount: Number(amount),
      balance: cl.usedAmount + Number(amount),
      createdAt: new Date().toISOString(),
    });
    res.json({ message: `$${amount} drawn successfully`, newBalance: cl.usedAmount + Number(amount) });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST repay credit line
router.post("/repay", async (req, res) => {
  try {
    const { amount } = req.body;
    const snap = await db.collection("creditLines").doc(req.user.uid).get();
    if (!snap.exists) return res.status(404).json({ error: "No credit line" });
    const cl = snap.data();
    const repay = Math.min(Number(amount), cl.usedAmount);
    await db.collection("creditLines").doc(req.user.uid).update({
      usedAmount: cl.usedAmount - repay,
      lastRepayAt: new Date().toISOString(),
    });
    await db.collection("creditTransactions").add({
      businessId: req.user.uid,
      type: "repayment",
      amount: repay,
      balance: cl.usedAmount - repay,
      createdAt: new Date().toISOString(),
    });
    res.json({ message: `$${repay} repaid`, newBalance: cl.usedAmount - repay });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET credit transactions history
router.get("/transactions", async (req, res) => {
  try {
    const snap = await db.collection("creditTransactions")
      .where("businessId", "==", req.user.uid)
      .orderBy("createdAt", "desc")
      .get();
    res.json(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
