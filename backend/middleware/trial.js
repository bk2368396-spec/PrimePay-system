const { db } = require("../config/firebase");

async function checkTrial(req, res, next) {
  try {
    if (!req.user?.restaurantId) {
      return res.status(403).json({ error: "Restaurant context required" });
    }

    const restSnap = await db.collection("restaurants").doc(req.user.restaurantId).get();
    if (!restSnap.exists) {
      return res.status(404).json({ error: "Restaurant not found" });
    }

    const rest = restSnap.data();
    const planStatus = (rest.planStatus || "trial").toLowerCase();

    if (planStatus === "premium" || planStatus === "permanent") {
      req.restaurant = { id: req.user.restaurantId, ...rest };
      return next();
    }

    if (!rest.trialEndDate) {
      req.restaurant = { id: req.user.restaurantId, ...rest };
      return next();
    }

    const now = new Date();
    const trialEnd = new Date(rest.trialEndDate);
    const expired = now > trialEnd;

    if (expired) {
      return res.status(403).json({
        error: "Trial expired",
        code: "trial_expired",
        trialEndDate: rest.trialEndDate,
        planStatus,
      });
    }

    req.restaurant = { id: req.user.restaurantId, ...rest };
    next();
  } catch (err) {
    console.error("Trial middleware error:", err);
    res.status(500).json({ error: err.message || "Trial validation failed" });
  }
}

module.exports = { checkTrial };