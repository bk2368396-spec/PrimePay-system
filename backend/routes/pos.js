// routes/pos.js
const express = require("express");
const router = express.Router();
const { db } = require("../config/firebase");

// Process a sale
router.post("/sale", async (req, res) => {
  try {
    const { items, paymentMethod, discount } = req.body;
    const subtotal = items.reduce((s, i) => s + i.price * i.qty, 0);
    const total = subtotal - (discount || 0);
    const doc = await db.collection("posSales").add({
      businessId: req.user.uid,
      items, subtotal, discount: discount || 0, total,
      paymentMethod: paymentMethod || "cash",
      createdAt: new Date().toISOString(),
    });
    res.status(201).json({ id: doc.id, total, message: "Sale recorded" });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

// GET today's sales
router.get("/today", async (req, res) => {
  try {
    const today = new Date(); today.setHours(0, 0, 0, 0);
    const snap = await db.collection("posSales")
      .where("businessId", "==", req.user.uid)
      .where("createdAt", ">=", today.toISOString()).get();
    const sales = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
    const totalRevenue = sales.reduce((s, x) => s + x.total, 0);
    res.json({ count: sales.length, totalRevenue, sales });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

module.exports = router;
