// routes/invoices.js
const express = require("express");
const router = express.Router();
const { db } = require("../config/firebase");

router.get("/", async (req, res) => {
  try {
    const snap = await db.collection("invoices")
      .where("businessId", "==", req.user.uid)
      .orderBy("createdAt", "desc").get();
    res.json(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
  } catch (err) { res.status(500).json({ error: err.message }); }
});

router.post("/", async (req, res) => {
  try {
    const { clientName, items, dueDate, note } = req.body;
    const total = (items || []).reduce((s, i) => s + i.qty * i.price, 0);
    const count = (await db.collection("invoices").where("businessId", "==", req.user.uid).get()).size;
    const doc = await db.collection("invoices").add({
      businessId: req.user.uid,
      invoiceNumber: `INV-${String(count + 1).padStart(4, "0")}`,
      clientName, items, total, dueDate, note: note || "",
      status: "pending",
      createdAt: new Date().toISOString(),
    });
    res.status(201).json({ id: doc.id });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

router.patch("/:id/status", async (req, res) => {
  try {
    await db.collection("invoices").doc(req.params.id).update({ status: req.body.status });
    res.json({ message: "Updated" });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

module.exports = router;
