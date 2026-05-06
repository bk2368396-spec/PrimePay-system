// routes/restaurant.js
// Admin-level restaurant management: menu, tables, orders, staff, service fee
const express = require("express");
const router = express.Router();
const { db } = require("../config/firebase");
const { requireRole } = require("../middleware/auth");
const { checkTrial } = require("../middleware/trial");

const adminOrClient = requireRole("admin", "client", "restaurant_admin", "superadmin");
const adminOnly     = requireRole("admin", "restaurant_admin", "superadmin");

// Helper: get platform fee (default $0.70)
async function getPlatformFee() {
  try {
    const snap = await db.collection("platformConfig").doc("fees").get();
    return snap.exists ? snap.data() : { perOrderFee: 0.70, enabled: true };
  } catch { return { perOrderFee: 0.70, enabled: true }; }
}

// ─── MENU ─────────────────────────────────────────────────────────────────────
router.get("/menu", adminOrClient, async (req, res) => {
  try {
    const snap = await db.collection("menuItems")
      .where("restaurantId", "==", req.user.restaurantId)
      .where("available", "==", true).get();
    res.json(snap.docs.map(d => ({ id: d.id, ...d.data() })));
  } catch (err) { res.status(500).json({ error: err.message }); }
});

router.get("/menu/all", adminOnly, async (req, res) => {
  try {
    const snap = await db.collection("menuItems")
      .where("restaurantId", "==", req.user.restaurantId).get();
    res.json(snap.docs.map(d => ({ id: d.id, ...d.data() })));
  } catch (err) { res.status(500).json({ error: err.message }); }
});

router.post("/menu", adminOnly, async (req, res) => {
  try {
    const { name, price, category, description, emoji } = req.body;
    if (!name || !price) return res.status(400).json({ error: "name and price required" });
    const doc = await db.collection("menuItems").add({
      restaurantId: req.user.restaurantId,
      name, price: parseFloat(price), category: category || "Main",
      description: description || "", emoji: emoji || "🍽️",
      available: true,
      createdAt: new Date().toISOString(),
    });
    res.status(201).json({ id: doc.id });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

router.patch("/menu/:id", adminOnly, async (req, res) => {
  try {
    await db.collection("menuItems").doc(req.params.id).update({ ...req.body, updatedAt: new Date().toISOString() });
    res.json({ message: "Updated" });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

router.delete("/menu/:id", adminOnly, async (req, res) => {
  try {
    await db.collection("menuItems").doc(req.params.id).update({ available: false });
    res.json({ message: "Item hidden from menu" });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

// ─── TABLES ───────────────────────────────────────────────────────────────────
router.get("/tables", adminOrClient, async (req, res) => {
  try {
    const snap = await db.collection("tables")
      .where("restaurantId", "==", req.user.restaurantId).get();
    res.json(snap.docs.map(d => ({ id: d.id, ...d.data() })));
  } catch (err) { res.status(500).json({ error: err.message }); }
});

router.post("/tables", adminOnly, async (req, res) => {
  try {
    const { tableNumber, capacity } = req.body;
    const doc = await db.collection("tables").add({
      restaurantId: req.user.restaurantId,
      tableNumber: +tableNumber, capacity: +capacity || 4,
      status: "available",  // available | occupied | reserved
      createdAt: new Date().toISOString(),
    });
    res.status(201).json({ id: doc.id });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

// ─── ORDERS (core — with $0.70 fee per order) ────────────────────────────────
router.post("/orders", adminOrClient, checkTrial, async (req, res) => {
  try {
    const { tableId, tableNumber, items, note, paymentMethod } = req.body;
    if (!items || !items.length) return res.status(400).json({ error: "No items" });

    const feeConfig = await getPlatformFee();
    const subtotal  = items.reduce((s, i) => s + i.price * i.qty, 0);
    const feeAmount = feeConfig.enabled ? (feeConfig.perOrderFee || 0.70) : 0;
    const total     = parseFloat((subtotal + feeAmount).toFixed(2));
    const method    = (paymentMethod || "stripe").toLowerCase(); // stripe | cash

    // Get restaurant info
    const restSnap = await db.collection("restaurants").doc(req.user.restaurantId).get();
    const restName = restSnap.exists ? restSnap.data().name : "Unknown";

    // Save order with payment info
    const orderRef = await db.collection("restaurantOrders").add({
      restaurantId:    req.user.restaurantId,
      restaurantName:  restName,
      tableId:         tableId || null,
      tableNumber:     tableNumber || 0,
      items,
      subtotal:        parseFloat(subtotal.toFixed(2)),
      platformFee:     feeAmount,
      total,
      note:            note || "",
      status:          "open",       // open | preparing | ready | paid | cancelled
      paymentMethod:   method,       // stripe | cash
      paymentStatus:   method === "cash" ? "pending" : "pending",  // pending | paid | failed
      placedBy:        req.user.uid,
      placedByName:    req.user.name,
      createdAt:       new Date().toISOString(),
    });

    // Mark table occupied
    if (tableId) {
      await db.collection("tables").doc(tableId).update({ status: "occupied", currentOrderId: orderRef.id });
    }

    // Log platform fee transaction (SuperAdmin sees this)
    if (feeConfig.enabled && feeAmount > 0) {
      await db.collection("platformFeeTransactions").add({
        orderId:        orderRef.id,
        restaurantId:   req.user.restaurantId,
        restaurantName: restName,
        feeAmount,
        orderTotal:     total,
        paymentMethod:  method,
        createdAt:      new Date().toISOString(),
      });
      // Update restaurant fee total
      const restRef = db.collection("restaurants").doc(req.user.restaurantId);
      const restData = restSnap.data();
      await restRef.update({
        totalOrders:    (restData.totalOrders || 0) + 1,
        totalFeesPaid:  parseFloat(((restData.totalFeesPaid || 0) + feeAmount).toFixed(2)),
      });
    }

    // Track COD owed commission (will be marked paid later)
    if (method === "cash") {
      // Owed commission = platform fee for COD orders
      const restRef = db.collection("restaurants").doc(req.user.restaurantId);
      const restData = restSnap.data();
      await restRef.update({
        codOwedCommission: parseFloat(((restData.codOwedCommission || 0) + feeAmount).toFixed(2)),
      });
    }

    res.status(201).json({
      orderId: orderRef.id,
      subtotal: parseFloat(subtotal.toFixed(2)),
      platformFee: feeAmount,
      total,
      paymentMethod: method,
      message: `Order placed. Payment method: ${method === "cash" ? "Cash on Delivery" : "Stripe"}`,
    });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

// GET all orders for this restaurant
router.get("/orders", adminOrClient, async (req, res) => {
  try {
    const { status, date } = req.query;
    let query = db.collection("restaurantOrders")
      .where("restaurantId", "==", req.user.restaurantId);
    if (status) query = query.where("status", "==", status);
    const snap = await query.orderBy("createdAt", "desc").limit(100).get();
    res.json(snap.docs.map(d => ({ id: d.id, ...d.data() })));
  } catch (err) { res.status(500).json({ error: err.message }); }
});

// GET today's orders summary
router.get("/orders/today", adminOrClient, async (req, res) => {
  try {
    const today = new Date(); today.setHours(0, 0, 0, 0);
    const snap = await db.collection("restaurantOrders")
      .where("restaurantId", "==", req.user.restaurantId)
      .where("createdAt", ">=", today.toISOString())
      .orderBy("createdAt", "desc").get();
    const orders = snap.docs.map(d => ({ id: d.id, ...d.data() }));
    res.json({
      orders,
      summary: {
        totalOrders:   orders.length,
        totalRevenue:  orders.reduce((s, o) => s + o.total, 0).toFixed(2),
        totalFees:     orders.reduce((s, o) => s + (o.platformFee || 0), 0).toFixed(2),
        openOrders:    orders.filter(o => o.status === "open").length,
        paidOrders:    orders.filter(o => o.status === "paid").length,
      },
    });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

// PATCH update order status
router.patch("/orders/:id/status", adminOrClient, async (req, res) => {
  try {
    const { status } = req.body;
    await db.collection("restaurantOrders").doc(req.params.id).update({
      status, updatedAt: new Date().toISOString(), updatedBy: req.user.uid,
    });
    // If paid, free the table
    if (status === "paid") {
      const orderSnap = await db.collection("restaurantOrders").doc(req.params.id).get();
      const order = orderSnap.data();
      if (order.tableId) {
        await db.collection("tables").doc(order.tableId).update({ status: "available", currentOrderId: null });
      }
    }
    res.json({ message: "Status updated" });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

// PATCH mark COD payment as paid (reduce owed commission)
router.patch("/orders/:id/mark-cash-paid", adminOnly, async (req, res) => {
  try {
    const orderSnap = await db.collection("restaurantOrders").doc(req.params.id).get();
    if (!orderSnap.exists) return res.status(404).json({ error: "Order not found" });
    
    const order = orderSnap.data();
    if (order.paymentMethod !== "cash") {
      return res.status(400).json({ error: "This order is not a COD order" });
    }
    if (order.paymentStatus === "paid") {
      return res.status(400).json({ error: "This order is already marked as paid" });
    }

    // Update order payment status
    await db.collection("restaurantOrders").doc(req.params.id).update({
      paymentStatus: "paid",
      paymentPaidAt: new Date().toISOString(),
      paymentPaidBy: req.user.uid,
    });

    // Reduce owed commission for the restaurant
    const restRef = db.collection("restaurants").doc(req.user.restaurantId);
    const restSnap = await restRef.get();
    const restData = restSnap.data();
    const newOwedCommission = Math.max(0, (restData.codOwedCommission || 0) - order.platformFee);
    
    await restRef.update({
      codOwedCommission: parseFloat(newOwedCommission.toFixed(2)),
    });

    res.json({ 
      message: "COD payment marked as paid",
      newOwedCommission: parseFloat(newOwedCommission.toFixed(2))
    });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

// ─── STAFF (client users) ─────────────────────────────────────────────────────
router.get("/staff", adminOnly, async (req, res) => {
  try {
    const snap = await db.collection("users")
      .where("restaurantId", "==", req.user.restaurantId)
      .where("role", "==", "client").get();
    res.json(snap.docs.map(d => ({ id: d.id, ...d.data() })));
  } catch (err) { res.status(500).json({ error: err.message }); }
});

// POST add waiter/cashier (client role)
router.post("/staff", adminOnly, async (req, res) => {
  try {
    const { email, password, name } = req.body;
    const userRecord = await require("../../config/firebase").admin.auth().createUser({
      email, password, displayName: name,
    });
    await db.collection("users").doc(userRecord.uid).set({
      uid:          userRecord.uid,
      email, name,
      role:         "client",
      restaurantId: req.user.restaurantId,
      createdAt:    new Date().toISOString(),
    });
    res.status(201).json({ uid: userRecord.uid, message: "Staff member created" });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

// ─── RESTAURANT STATS ─────────────────────────────────────────────────────────
router.get("/stats", adminOnly, async (req, res) => {
  try {
    const restSnap = await db.collection("restaurants").doc(req.user.restaurantId).get();
    const rest = restSnap.data();
    const today = new Date(); today.setHours(0, 0, 0, 0);
    const todaySnap = await db.collection("restaurantOrders")
      .where("restaurantId", "==", req.user.restaurantId)
      .where("createdAt", ">=", today.toISOString()).get();
    const todayOrders = todaySnap.docs.map(d => d.data());
    res.json({
      restaurant:      { ...rest, id: req.user.restaurantId },
      today: {
        orders:        todayOrders.length,
        revenue:       todayOrders.reduce((s, o) => s + o.total, 0).toFixed(2),
        fees:          todayOrders.reduce((s, o) => s + (o.platformFee || 0), 0).toFixed(2),
      },
      allTime: {
        totalOrders:   rest.totalOrders || 0,
        totalFeesPaid: rest.totalFeesPaid || 0,
      },
    });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

module.exports = router;
