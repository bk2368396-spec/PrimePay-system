// routes/employees.js
const express = require("express");
const router = express.Router();
const { db } = require("../config/firebase");

router.get("/", async (req, res) => {
  try {
    const snap = await db.collection("employees").where("businessId", "==", req.user.uid).get();
    res.json(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
  } catch (err) { res.status(500).json({ error: err.message }); }
});

router.post("/", async (req, res) => {
  try {
    const { name, role, salary, email, phone } = req.body;
    const doc = await db.collection("employees").add({
      businessId: req.user.uid,
      name, role, salary: Number(salary), email, phone: phone || "",
      status: "active",
      hiredAt: new Date().toISOString(),
    });
    res.status(201).json({ id: doc.id });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

router.patch("/:id", async (req, res) => {
  try {
    await db.collection("employees").doc(req.params.id).update(req.body);
    res.json({ message: "Updated" });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

module.exports = router;
