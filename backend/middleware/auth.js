// middleware/auth.js
// Verifies Firebase token + attaches role (superadmin | admin | restaurant_admin | client)
const { admin, db } = require("../config/firebase");

const authMiddleware = async (req, res, next) => {
  const header = req.headers.authorization;
  if (!header || !header.startsWith("Bearer "))
    return res.status(401).json({ error: "No token provided" });

  const token = header.split(" ")[1];
  try {
    const decoded = await admin.auth().verifyIdToken(token);
    const userDoc = await db.collection("users").doc(decoded.uid).get();
    if (!userDoc.exists) return res.status(403).json({ error: "User profile not found" });
    const profile = userDoc.data();
    req.user = {
      uid:          decoded.uid,
      email:        decoded.email,
      role:         profile.role,         // superadmin | admin | restaurant_admin | client
      restaurantId: profile.restaurantId || null,
      name:         profile.name || "",
    };
    next();
  } catch (err) {
    return res.status(403).json({ error: "Invalid or expired token" });
  }
};

// Role guard middleware factory
authMiddleware.requireRole = (...roles) => (req, res, next) => {
  if (!roles.includes(req.user?.role))
    return res.status(403).json({ error: `Access denied. Required: ${roles.join(" or ")}` });
  next();
};

module.exports = authMiddleware;
