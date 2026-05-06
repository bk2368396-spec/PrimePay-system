// routes/payments.js
const express = require("express");
const router = express.Router();
const { db } = require("../config/firebase");

// GET all payments for the logged-in business
router.get("/", async (req, res) => {
  try {
    const snap = await db
      .collection("payments")
      .where("businessId", "==", req.user.uid)
      .orderBy("createdAt", "desc")
      .limit(50)
      .get();
    const data = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
    res.json(data);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST create a new payment
router.post("/", async (req, res) => {
  try {
    const { amount, recipient, method, note } = req.body;
    if (!amount || !recipient) return res.status(400).json({ error: "amount and recipient required" });
    const doc = await db.collection("payments").add({
      businessId: req.user.uid,
      amount: Number(amount),
      recipient,
      method: method || "bank_transfer",
      note: note || "",
      status: "pending",
      createdAt: new Date().toISOString(),
    });
    res.status(201).json({ id: doc.id, message: "Payment created" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// PATCH update payment status
router.patch("/:id", async (req, res) => {
  try {
    const { status } = req.body;
    await db.collection("payments").doc(req.params.id).update({ status, updatedAt: new Date().toISOString() });
    res.json({ message: "Updated" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
