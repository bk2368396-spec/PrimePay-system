// routes/inventory.js
const express = require("express");
const router = express.Router();
const { db } = require("../config/firebase");

router.get("/", async (req, res) => {
  try {
    const snap = await db.collection("inventory").where("businessId", "==", req.user.uid).get();
    res.json(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
  } catch (err) { res.status(500).json({ error: err.message }); }
});

router.post("/", async (req, res) => {
  try {
    const { name, sku, price, stock, category } = req.body;
    const doc = await db.collection("inventory").add({
      businessId: req.user.uid,
      name, sku, price: Number(price), stock: Number(stock),
      category: category || "General",
      createdAt: new Date().toISOString(),
    });
    res.status(201).json({ id: doc.id });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

router.patch("/:id", async (req, res) => {
  try {
    await db.collection("inventory").doc(req.params.id).update(req.body);
    res.json({ message: "Updated" });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

router.delete("/:id", async (req, res) => {
  try {
    await db.collection("inventory").doc(req.params.id).delete();
    res.json({ message: "Deleted" });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

module.exports = router;
