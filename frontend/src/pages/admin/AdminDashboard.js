// src/pages/admin/AdminDashboard.js
import React, { useEffect, useState } from "react";
import { getRestaurantStats, getTodayOrders, getOrders, updateOrderStatus, markCODPaid } from "../../services/api";

const S = {
  page:  { padding: 24 },
  card:  { background: "#fff", border: "1px solid #E2E8F0", borderRadius: 12, padding: "18px 20px", marginBottom: 16 },
  badge: (c) => ({ background: c + "22", color: c, fontSize: 11, fontWeight: 600, padding: "3px 10px", borderRadius: 20 }),
  btn:   { padding: "7px 14px", borderRadius: 7, border: "none", fontWeight: 600, cursor: "pointer", fontSize: 12 },
};

const STATUS_COLORS = { open: "#F5A623", preparing: "#0052FF", ready: "#7C3AED", paid: "#00C48C", cancelled: "#E53E3E" };
const NEXT_STATUS   = { open: "preparing", preparing: "ready", ready: "paid" };

export default function AdminDashboard() {
  const [stats,  setStats]  = useState(null);
  const [orders, setOrders] = useState([]);
  const [tab,    setTab]    = useState("live"); // live | history
  const [marking, setMarking] = useState(null);

  useEffect(() => { loadAll(); const t = setInterval(loadAll, 30000); return () => clearInterval(t); }, []);

  const loadAll = async () => {
    const [s, o] = await Promise.allSettled([getRestaurantStats(), getTodayOrders()]);
    if (s.status === "fulfilled") setStats(s.value.data);
    if (o.status === "fulfilled") setOrders(o.value.data.orders || []);
  };

  const advance = async (order) => {
    const next = NEXT_STATUS[order.status];
    if (!next) return;
    try { await updateOrderStatus(order.id, next); loadAll(); } catch {}
  };

  const handleMarkCODPaid = async (orderId) => {
    setMarking(orderId);
    try {
      await markCODPaid(orderId);
      loadAll();
    } catch (err) {
      alert("Error: " + (err.response?.data?.error || "Failed to mark as paid"));
    } finally {
      setMarking(null);
    }
  };

  const liveOrders    = orders.filter(o => ["open", "preparing", "ready"].includes(o.status));
  const closedOrders  = orders.filter(o => ["paid", "cancelled"].includes(o.status));
  const codPending    = orders.filter(o => o.paymentMethod === "cash" && o.paymentStatus === "pending");
  const codOwedCommission = stats?.restaurant?.codOwedCommission || 0;
  const hasHighOwedCommission = codOwedCommission > 50;

  return (
    <div style={S.page}>
      <div style={{ marginBottom: 20 }}>
        <h1 style={{ fontSize: 22, fontWeight: 700, marginBottom: 4 }}>{stats?.restaurant?.name || "Restaurant"} — Admin</h1>
        <p style={{ color: "#718096", fontSize: 14 }}>Live operations & today's summary</p>
      </div>

      {/* COD Owed Commission Warning */}
      {hasHighOwedCommission && (
        <div style={{ background: "#FEF3C7", border: "1px solid #FBBF24", borderRadius: 12, padding: "14px 16px", marginBottom: 20, display: "flex", alignItems: "flex-start", gap: 12 }}>
          <span style={{ fontSize: 20, flexShrink: 0 }}>⚠️</span>
          <div>
            <div style={{ fontSize: 14, fontWeight: 600, color: "#B07800", marginBottom: 4 }}>Unpaid Commission Alert</div>
            <p style={{ fontSize: 13, color: "#A0AEC0", marginBottom: 8 }}>You have ${codOwedCommission.toFixed(2)} in unpaid commissions from Cash on Delivery orders. Please process pending payments to reduce this amount.</p>
            {codPending.length > 0 && (
              <div style={{ fontSize: 12, color: "#718096" }}>
                {codPending.length} pending COD order{codPending.length !== 1 ? "s" : ""} waiting for payment confirmation.
              </div>
            )}
          </div>
        </div>
      )}

      {/* Pending COD Orders Section */}
      {codPending.length > 0 && (
        <div style={S.card}>
          <div style={{ fontSize: 14, fontWeight: 600, marginBottom: 12 }}>💵 Pending Cash Payments ({codPending.length})</div>
          {codPending.map(order => (
            <div key={order.id} style={{ padding: "10px 0", borderBottom: "1px solid #F7FAFC", display: "flex", alignItems: "center", gap: 12 }}>
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: 13, fontWeight: 500, marginBottom: 2 }}>Table {order.tableNumber} — ${order.total?.toFixed(2)}</div>
                <div style={{ fontSize: 11, color: "#A0AEC0" }}>Fee: ${(order.platformFee || 0).toFixed(2)} • {new Date(order.createdAt).toLocaleTimeString()}</div>
              </div>
              <button onClick={() => handleMarkCODPaid(order.id)} disabled={marking === order.id}
                style={{ ...S.btn, background: "#00C48C", color: "#fff", padding: "6px 12px", opacity: marking === order.id ? 0.7 : 1 }}>
                {marking === order.id ? "Marking..." : "✓ Mark Paid"}
              </button>
            </div>
          ))}
        </div>
      )}

      {/* Stats */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: 12, marginBottom: 20 }}>
        {[
          { label: "Orders today",     val: stats?.today?.orders || 0,                               color: "#0052FF" },
          { label: "Revenue today",    val: "$" + (stats?.today?.revenue || "0.00"),                 color: "#00C48C" },
          { label: "Platform fees",    val: "$" + (stats?.today?.fees || "0.00"),                    color: "#F5A623", note: "$0.70/order" },
          { label: "Live orders",      val: liveOrders.length,                                       color: "#7C3AED" },
        ].map(s => (
          <div key={s.label} style={{ background: "#fff", border: "1px solid #E2E8F0", borderRadius: 12, padding: "14px 16px" }}>
            <div style={{ fontSize: 11, color: "#718096", marginBottom: 6 }}>{s.label}</div>
            <div style={{ fontSize: 22, fontWeight: 700, color: s.color }}>{s.val}</div>
            {s.note && <div style={{ fontSize: 10, color: "#A0AEC0", marginTop: 2 }}>{s.note}</div>}
          </div>
        ))}
      </div>

      {/* Tabs */}
      <div style={{ display: "flex", gap: 8, marginBottom: 16 }}>
        {["live", "history"].map(t => (
          <button key={t} onClick={() => setTab(t)}
            style={{ ...S.btn, background: tab === t ? "#0052FF" : "#fff", color: tab === t ? "#fff" : "#718096", border: "1px solid " + (tab === t ? "#0052FF" : "#E2E8F0"), padding: "8px 18px", textTransform: "capitalize" }}>
            {t === "live" ? `Live (${liveOrders.length})` : `History (${closedOrders.length})`}
          </button>
        ))}
      </div>

      <div style={S.card}>
        {(tab === "live" ? liveOrders : closedOrders).length === 0 && (
          <div style={{ textAlign: "center", color: "#A0AEC0", padding: "30px 0", fontSize: 14 }}>
            {tab === "live" ? "No active orders" : "No closed orders today"}
          </div>
        )}
        {(tab === "live" ? liveOrders : closedOrders).map(order => (
          <div key={order.id} style={{ padding: "14px 0", borderBottom: "1px solid #F7FAFC" }}>
            <div style={{ display: "flex", alignItems: "flex-start", gap: 12 }}>
              <div style={{ width: 36, height: 36, borderRadius: 10, background: STATUS_COLORS[order.status] + "22", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 16, flexShrink: 0 }}>🧾</div>
              <div style={{ flex: 1 }}>
                <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 4 }}>
                  <span style={{ fontSize: 14, fontWeight: 600 }}>Table {order.tableNumber}</span>
                  <span style={S.badge(STATUS_COLORS[order.status])}>{order.status}</span>
                  {order.paymentMethod === "cash" && <span style={S.badge("#00C48C")}>💵 COD</span>}
                  {order.paymentStatus === "paid" && <span style={S.badge("#00C48C")}>Paid</span>}
                  <span style={{ marginLeft: "auto", fontSize: 12, color: "#A0AEC0" }}>{new Date(order.createdAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}</span>
                </div>
                <div style={{ fontSize: 12, color: "#718096", marginBottom: 6 }}>
                  {order.items?.map(i => `${i.emoji || ""}${i.name} ×${i.qty}`).join(", ")}
                </div>
                <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                  <span style={{ fontSize: 13, fontWeight: 600 }}>${order.total?.toFixed(2)}</span>
                  <span style={{ fontSize: 11, color: "#F5A623" }}>incl. ${ (order.platformFee || 0).toFixed(2)} fee</span>
                  {order.placedByName && <span style={{ fontSize: 11, color: "#A0AEC0" }}>by {order.placedByName}</span>}
                </div>
              </div>
              <div style={{ display: "flex", gap: 8, flexShrink: 0 }}>
                {order.paymentMethod === "cash" && order.paymentStatus === "pending" && (
                  <button onClick={() => handleMarkCODPaid(order.id)} disabled={marking === order.id}
                    style={{ ...S.btn, background: "#00C48C", color: "#fff", padding: "6px 12px", opacity: marking === order.id ? 0.7 : 1 }}>
                    {marking === order.id ? "Marking..." : "✓ Mark Paid"}
                  </button>
                )}
                {NEXT_STATUS[order.status] && (
                  <button onClick={() => advance(order)}
                    style={{ ...S.btn, background: STATUS_COLORS[NEXT_STATUS[order.status]], color: "#fff", padding: "8px 14px" }}>
                    → {NEXT_STATUS[order.status]}
                  </button>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
