// routes/payroll.js
const express = require("express");
const router = express.Router();
const { db } = require("../config/firebase");

router.get("/", async (req, res) => {
  try {
    const snap = await db.collection("payroll")
      .where("businessId", "==", req.user.uid)
      .orderBy("payDate", "desc").get();
    res.json(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
  } catch (err) { res.status(500).json({ error: err.message }); }
});

router.post("/run", async (req, res) => {
  try {
    const { employees, payDate, period } = req.body;
    const batch = db.batch();
    let totalPayout = 0;
    employees.forEach((emp) => {
      const ref = db.collection("payroll").doc();
      totalPayout += emp.amount;
      batch.set(ref, {
        businessId: req.user.uid,
        employeeId: emp.id,
        employeeName: emp.name,
        amount: emp.amount,
        payDate,
        period,
        status: "paid",
        createdAt: new Date().toISOString(),
      });
    });
    await batch.commit();
    res.status(201).json({ message: `Payroll run for ${employees.length} employees. Total: $${totalPayout}` });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

module.exports = router;
