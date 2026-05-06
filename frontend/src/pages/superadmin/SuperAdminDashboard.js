// src/pages/superadmin/SuperAdminDashboard.js
import React, { useEffect, useState } from "react";
import { getSARevenue, getSARestaurants, getSAFeeConfig, updateSAFeeConfig, createSARestaurant, suspendSARestaurant } from "../../services/api";

const S = {
  page:  { padding: 28, background: "#F4F6FB", minHeight: "100vh" },
  card:  { background: "#fff", border: "1px solid #E2E8F0", borderRadius: 12, padding: "18px 20px", marginBottom: 20 },
  h1:    { fontSize: 22, fontWeight: 700, marginBottom: 4 },
  label: { fontSize: 11, fontWeight: 600, letterSpacing: ".8px", textTransform: "uppercase", color: "#718096", marginBottom: 12 },
  btn:   { padding: "9px 18px", borderRadius: 8, border: "none", fontWeight: 600, cursor: "pointer", fontSize: 13 },
  inp:   { width: "100%", padding: "9px 12px", border: "1px solid #E2E8F0", borderRadius: 8, fontSize: 14, boxSizing: "border-box", marginBottom: 10 },
  badge: (color) => ({ background: color + "22", color, fontSize: 11, fontWeight: 600, padding: "3px 10px", borderRadius: 20 }),
};

export default function SuperAdminDashboard() {
  const [revenue,     setRevenue]     = useState(null);
  const [restaurants, setRestaurants] = useState([]);
  const [feeConfig,   setFeeConfig]   = useState({ perOrderFee: 0.70, enabled: true });
  const [showNewRest, setShowNewRest] = useState(false);
  const [newRest,     setNewRest]     = useState({ name: "", address: "", phone: "", adminEmail: "", adminPassword: "", adminName: "" });
  const [toast,       setToast]       = useState("");
  const [tab,         setTab]         = useState("dashboard"); // dashboard | restaurants | revenue | fees

  useEffect(() => { loadAll(); }, []);

  const loadAll = async () => {
    const [rev, rests, fee] = await Promise.allSettled([getSARevenue(), getSARestaurants(), getSAFeeConfig()]);
    if (rev.status === "fulfilled")    setRevenue(rev.value.data);
    if (rests.status === "fulfilled")  setRestaurants(rests.value.data);
    if (fee.status === "fulfilled")    setFeeConfig(fee.value.data);
  };

  const showToast = (msg) => { setToast(msg); setTimeout(() => setToast(""), 3000); };

  const saveFee = async () => {
    try { await updateSAFeeConfig(feeConfig); showToast("Fee config saved!"); } catch { showToast("Error"); }
  };

  const handleCreateRest = async (e) => {
    e.preventDefault();
    try { const r = await createSARestaurant(newRest); showToast("Restaurant created! ID: " + r.data.restaurantId); setShowNewRest(false); loadAll(); }
    catch (err) { showToast(err.response?.data?.error || "Error"); }
  };

  const handleSuspend = async (id, name) => {
    if (!window.confirm(`Suspend ${name}?`)) return;
    try { await suspendSARestaurant(id); showToast("Suspended"); loadAll(); } catch { showToast("Error"); }
  };

  const tabs = ["dashboard", "restaurants", "revenue", "fees"];

  return (
    <div style={S.page}>
      {toast && (
        <div style={{ position: "fixed", top: 16, right: 16, background: "#0D1B2A", color: "#fff", padding: "10px 18px", borderRadius: 8, fontSize: 13, zIndex: 999 }}>
          {toast}
        </div>
      )}

      <div style={{ marginBottom: 24 }}>
        <div style={{ display: "inline-flex", alignItems: "center", gap: 8, background: "#FFF3CD", border: "1px solid #F5A623", borderRadius: 8, padding: "6px 14px", marginBottom: 12 }}>
          <span style={{ fontSize: 14 }}>👑</span>
          <span style={{ fontSize: 12, fontWeight: 600, color: "#B07800" }}>SuperAdmin Panel</span>
        </div>
        <div style={S.h1}>Platform Overview</div>
        <p style={{ color: "#718096", fontSize: 14 }}>Manage all restaurants, admins, and fee collection</p>
      </div>

      {/* Tabs */}
      <div style={{ display: "flex", gap: 8, marginBottom: 24 }}>
        {tabs.map(t => (
          <button key={t} onClick={() => setTab(t)}
            style={{ ...S.btn, background: tab === t ? "#0052FF" : "#fff", color: tab === t ? "#fff" : "#718096", border: "1px solid " + (tab === t ? "#0052FF" : "#E2E8F0"), textTransform: "capitalize" }}>
            {t}
          </button>
        ))}
      </div>

      {/* DASHBOARD TAB */}
      {tab === "dashboard" && (
        <>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: 14, marginBottom: 24 }}>
            {[
              { label: "Total Restaurants", val: restaurants.length, icon: "🏪", color: "#0052FF" },
              { label: "Active Restaurants", val: restaurants.filter(r => r.status === "active").length, icon: "✅", color: "#00C48C" },
              { label: "Total Orders", val: revenue?.totalOrders || 0, icon: "🧾", color: "#F5A623" },
              { label: "Platform Fees Collected", val: "$" + (revenue?.totalFees || 0), icon: "💰", color: "#7C3AED" },
            ].map(stat => (
              <div key={stat.label} style={{ background: "#fff", border: "1px solid #E2E8F0", borderRadius: 12, padding: "16px 18px" }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
                  <div style={{ fontSize: 11, color: "#718096", marginBottom: 8 }}>{stat.label}</div>
                  <span style={{ fontSize: 18 }}>{stat.icon}</span>
                </div>
                <div style={{ fontSize: 24, fontWeight: 700, color: stat.color }}>{stat.val}</div>
              </div>
            ))}
          </div>

          <div style={S.card}>
            <div style={S.label}>Current Fee Config</div>
            <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
              <div style={{ fontSize: 36, fontWeight: 700, color: "#0052FF" }}>${feeConfig.perOrderFee?.toFixed(2)}</div>
              <div>
                <div style={{ fontSize: 14, fontWeight: 500 }}>Per-order platform fee</div>
                <div style={{ fontSize: 12, color: "#718096" }}>Charged to every restaurant order automatically</div>
                <span style={S.badge(feeConfig.enabled ? "#00C48C" : "#E53E3E")}>{feeConfig.enabled ? "Active" : "Disabled"}</span>
              </div>
              <button onClick={() => setTab("fees")} style={{ ...S.btn, marginLeft: "auto", background: "#E8F0FF", color: "#0052FF" }}>Edit Fee →</button>
            </div>
          </div>

          <div style={S.card}>
            <div style={S.label}>Top Restaurants by Fees Paid</div>
            {restaurants.sort((a, b) => (b.totalFeesPaid || 0) - (a.totalFeesPaid || 0)).slice(0, 5).map(r => (
              <div key={r.id} style={{ display: "flex", alignItems: "center", padding: "10px 0", borderBottom: "1px solid #F7FAFC" }}>
                <div style={{ width: 32, height: 32, borderRadius: 8, background: "#E8F0FF", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 14, marginRight: 12 }}>🏪</div>
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: 13, fontWeight: 500 }}>{r.name}</div>
                  <div style={{ fontSize: 11, color: "#A0AEC0" }}>{r.totalOrders || 0} orders total</div>
                </div>
                <div style={{ fontWeight: 600, color: "#0052FF" }}>${(r.totalFeesPaid || 0).toFixed(2)}</div>
              </div>
            ))}
          </div>
        </>
      )}

      {/* RESTAURANTS TAB */}
      {tab === "restaurants" && (
        <div style={S.card}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
            <div style={S.label}>All Restaurants</div>
            <button onClick={() => setShowNewRest(!showNewRest)} style={{ ...S.btn, background: "#0052FF", color: "#fff" }}>+ Add Restaurant</button>
          </div>

          {showNewRest && (
            <div style={{ background: "#F8FAFF", border: "1px solid #E2E8F0", borderRadius: 10, padding: 20, marginBottom: 20 }}>
              <div style={{ fontSize: 14, fontWeight: 600, marginBottom: 14 }}>New Restaurant + Admin Account</div>
              <form onSubmit={handleCreateRest}>
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
                  {[["Restaurant Name*", "name"], ["Address", "address"], ["Phone", "phone"], ["Admin Name", "adminName"], ["Admin Email*", "adminEmail"], ["Admin Password*", "adminPassword"]].map(([lbl, key]) => (
                    <div key={key}>
                      <label style={{ fontSize: 11, color: "#718096", display: "block", marginBottom: 4 }}>{lbl}</label>
                      <input type={key === "adminPassword" ? "password" : "text"} value={newRest[key]}
                        onChange={e => setNewRest(n => ({ ...n, [key]: e.target.value }))}
                        required={lbl.includes("*")}
                        style={{ width: "100%", padding: "8px 10px", border: "1px solid #E2E8F0", borderRadius: 7, fontSize: 13, boxSizing: "border-box" }} />
                    </div>
                  ))}
                </div>
                <div style={{ marginTop: 14, display: "flex", gap: 8 }}>
                  <button type="submit" style={{ ...S.btn, background: "#0052FF", color: "#fff" }}>Create</button>
                  <button type="button" onClick={() => setShowNewRest(false)} style={{ ...S.btn, background: "#fff", border: "1px solid #E2E8F0", color: "#718096" }}>Cancel</button>
                </div>
              </form>
            </div>
          )}

          {restaurants.map(r => (
            <div key={r.id} style={{ display: "flex", alignItems: "center", gap: 12, padding: "12px 0", borderBottom: "1px solid #F7FAFC" }}>
              <div style={{ width: 38, height: 38, borderRadius: 10, background: "#E8F0FF", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 18 }}>🏪</div>
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: 14, fontWeight: 600 }}>{r.name}</div>
                <div style={{ fontSize: 11, color: "#A0AEC0" }}>{r.adminEmail} · {r.address}</div>
                <div style={{ display: "flex", gap: 6, marginTop: 4 }}>
                  <span style={S.badge(r.status === "active" ? "#00C48C" : "#E53E3E")}>{r.status}</span>
                  <span style={S.badge("#0052FF")}>{r.totalOrders || 0} orders</span>
                  <span style={S.badge("#7C3AED")}>${(r.totalFeesPaid || 0).toFixed(2)} fees</span>
                  {(r.codOwedCommission || 0) > 0 && <span style={S.badge("#F5A623")}>💵 ${(r.codOwedCommission || 0).toFixed(2)} owed</span>}
                </div>
              </div>
              {r.status === "active" && (
                <button onClick={() => handleSuspend(r.id, r.name)} style={{ ...S.btn, background: "#FFF0F0", color: "#E53E3E", fontSize: 12 }}>Suspend</button>
              )}
            </div>
          ))}
        </div>
      )}

      {/* REVENUE TAB */}
      {tab === "revenue" && revenue && (
        <div style={S.card}>
          <div style={S.label}>Fee Revenue — All Time</div>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 14, marginBottom: 20 }}>
            {[
              ["Total Fees", "$" + revenue.totalFees, "#7C3AED"],
              ["Total Orders", revenue.totalOrders, "#0052FF"],
              ["Avg Fee/Order", "$" + (revenue.totalOrders > 0 ? (revenue.totalFees / revenue.totalOrders).toFixed(2) : "0.00"), "#00C48C"],
            ].map(([l, v, c]) => (
              <div key={l} style={{ background: "#F8FAFF", borderRadius: 10, padding: "14px 16px" }}>
                <div style={{ fontSize: 11, color: "#718096", marginBottom: 6 }}>{l}</div>
                <div style={{ fontSize: 24, fontWeight: 700, color: c }}>{v}</div>
              </div>
            ))}
          </div>

          {/* COD Commission Tracking */}
          {restaurants.some(r => (r.codOwedCommission || 0) > 0) && (
            <>
              <div style={S.label}>💵 COD Owed Commissions</div>
              <div style={{ background: "#F0FBF7", border: "1px solid #00C48C", borderRadius: 10, padding: 14, marginBottom: 20 }}>
                {restaurants
                  .filter(r => (r.codOwedCommission || 0) > 0)
                  .sort((a, b) => (b.codOwedCommission || 0) - (a.codOwedCommission || 0))
                  .map(r => (
                    <div key={r.id} style={{ display: "flex", alignItems: "center", padding: "10px 0", borderBottom: restaurants.filter(x => (x.codOwedCommission || 0) > 0).indexOf(r) < restaurants.filter(x => (x.codOwedCommission || 0) > 0).length - 1 ? "1px solid rgba(0,196,140,0.2)" : "none" }}>
                      <div style={{ flex: 1 }}>
                        <div style={{ fontSize: 13, fontWeight: 500 }}>{r.name}</div>
                        <div style={{ fontSize: 11, color: "#718096" }}>Pending cash payment</div>
                      </div>
                      <div style={{ fontWeight: 700, color: "#00C48C", fontSize: 15 }}>${(r.codOwedCommission || 0).toFixed(2)}</div>
                    </div>
                  ))}
              </div>
            </>
          )}

          <div style={S.label}>By Restaurant</div>
          {Object.entries(revenue.byRestaurant || {}).sort((a, b) => b[1].fees - a[1].fees).map(([id, data]) => (
            <div key={id} style={{ display: "flex", alignItems: "center", padding: "10px 0", borderBottom: "1px solid #F7FAFC" }}>
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: 13, fontWeight: 500 }}>{data.restaurantName}</div>
                <div style={{ fontSize: 11, color: "#A0AEC0" }}>{data.orders} orders</div>
              </div>
              <div style={{ fontWeight: 700, color: "#7C3AED", fontSize: 15 }}>${data.fees.toFixed(2)}</div>
            </div>
          ))}
          <div style={{ marginTop: 20 }}>
            <div style={S.label}>Recent Transactions</div>
            {(revenue.recentTxns || []).slice(0, 20).map(t => (
              <div key={t.id} style={{ display: "flex", alignItems: "center", padding: "8px 0", borderBottom: "1px solid #F7FAFC", fontSize: 13 }}>
                <span style={{ flex: 1, color: "#4A5568" }}>{t.restaurantName}</span>
                {t.paymentMethod === "cash" && <span style={{ fontSize: 10, color: "#00C48C", fontWeight: 600, marginRight: 8 }}>💵 COD</span>}
                <span style={{ color: "#718096", fontSize: 11, marginRight: 16 }}>{new Date(t.createdAt).toLocaleDateString()}</span>
                <span style={{ fontWeight: 600, color: "#7C3AED" }}>+${(t.feeAmount || 0).toFixed(2)}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* FEES TAB */}
      {tab === "fees" && (
        <div style={{ ...S.card, maxWidth: 480 }}>
          <div style={S.label}>Platform Fee Settings</div>
          <div style={{ background: "#F8FAFF", borderRadius: 10, padding: 16, marginBottom: 20 }}>
            <div style={{ fontSize: 12, color: "#718096", marginBottom: 6 }}>How it works (Clover-style)</div>
            <div style={{ fontSize: 13, color: "#4A5568", lineHeight: 1.6 }}>
              Every time a restaurant places an order, <strong>${feeConfig.perOrderFee?.toFixed(2)}</strong> is automatically charged as a platform fee.
              This is logged in <code>platformFeeTransactions</code> and visible only to SuperAdmin.
            </div>
          </div>
          <div style={{ marginBottom: 14 }}>
            <label style={{ fontSize: 12, color: "#718096", display: "block", marginBottom: 6 }}>Per-order fee amount ($)</label>
            <input type="number" value={feeConfig.perOrderFee} min="0" step="0.01"
              onChange={e => setFeeConfig(f => ({ ...f, perOrderFee: parseFloat(e.target.value) || 0 }))}
              style={{ ...S.inp, fontSize: 22, fontWeight: 700, color: "#0052FF", maxWidth: 140 }} />
          </div>
          <div style={{ marginBottom: 20 }}>
            <label style={{ fontSize: 12, color: "#718096", display: "block", marginBottom: 6 }}>Status</label>
            <div style={{ display: "flex", gap: 8 }}>
              {["enabled", "disabled"].map(opt => (
                <button key={opt} onClick={() => setFeeConfig(f => ({ ...f, enabled: opt === "enabled" }))}
                  style={{ ...S.btn, background: (feeConfig.enabled ? "enabled" : "disabled") === opt ? (opt === "enabled" ? "#00C48C" : "#E53E3E") : "#fff", color: (feeConfig.enabled ? "enabled" : "disabled") === opt ? "#fff" : "#718096", border: "1px solid #E2E8F0", textTransform: "capitalize" }}>
                  {opt}
                </button>
              ))}
            </div>
          </div>
          <button onClick={saveFee} style={{ ...S.btn, background: "#0052FF", color: "#fff" }}>Save Fee Config</button>
        </div>
      )}
    </div>
  );
}
