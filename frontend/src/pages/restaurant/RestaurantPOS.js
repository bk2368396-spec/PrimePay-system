// src/pages/restaurant/RestaurantPOS.js
// Client (waiter/cashier) — place orders, $0.70 platform fee auto-applied
import React, { useState, useEffect } from "react";
import { getMenu, getTables, placeOrder } from "../../services/api";
import { useAuth } from "../../context/AuthContext";

const STATUS_COLORS = { open: "#F5A623", preparing: "#0052FF", ready: "#7C3AED", paid: "#00C48C" };

export default function RestaurantPOS() {
  const { profile } = useAuth();
  const [menu,        setMenu]        = useState([]);
  const [tables,      setTables]      = useState([]);
  const [cart,        setCart]        = useState({});
  const [selectedTable, setSelectedTable] = useState(null);
  const [activeCat,   setActiveCat]   = useState("All");
  const [note,        setNote]        = useState("");
  const [loading,     setLoading]     = useState(false);
  const [toast,       setToast]       = useState("");
  const [lastOrder,   setLastOrder]   = useState(null);
  const [paymentMethod, setPaymentMethod] = useState("stripe"); // stripe | cash

  const PLATFORM_FEE = 0.70;

  useEffect(() => {
    getMenu().then(r => setMenu(r.data)).catch(() => {});
    getTables().then(r => setTables(r.data)).catch(() => {});
  }, []);

  const showToast = (msg) => { setToast(msg); setTimeout(() => setToast(""), 3500); };

  const categories = ["All", ...new Set(menu.map(m => m.category))];
  const filtered   = activeCat === "All" ? menu : menu.filter(m => m.category === activeCat);

  const addItem    = (item) => setCart(c => ({ ...c, [item.id]: { ...item, qty: (c[item.id]?.qty || 0) + 1 } }));
  const changeQty  = (id, d) => setCart(c => {
    const next = { ...c, [id]: { ...c[id], qty: c[id].qty + d } };
    if (next[id].qty <= 0) delete next[id];
    return next;
  });

  const cartItems  = Object.values(cart);
  const subtotal   = cartItems.reduce((s, i) => s + i.price * i.qty, 0);
  const total      = parseFloat((subtotal + PLATFORM_FEE).toFixed(2));

  const handleOrder = async () => {
    if (!cartItems.length) return;
    if (!selectedTable) { showToast("Please select a table first"); return; }
    setLoading(true);
    try {
      const items = cartItems.map(i => ({ id: i.id, name: i.name, price: i.price, qty: i.qty, emoji: i.emoji || "" }));
      const r = await placeOrder({ tableId: selectedTable.id, tableNumber: selectedTable.tableNumber, items, note, paymentMethod });
      setLastOrder(r.data);
      const paymentText = paymentMethod === "cash" ? "Cash on Delivery" : "Stripe";
      showToast(`Order placed! Total: $${r.data.total.toFixed(2)} (${paymentText})`);
      setCart({}); setNote(""); setPaymentMethod("stripe");
    } catch (err) {
      showToast(err.response?.data?.error || "Error placing order");
    } finally { setLoading(false); }
  };

  return (
    <div style={{ display: "flex", height: "100vh", flexDirection: "column", fontFamily: "system-ui, sans-serif" }}>
      {toast && (
        <div style={{ position: "fixed", top: 16, right: 16, background: "#0D1B2A", color: "#fff", padding: "10px 18px", borderRadius: 8, fontSize: 13, zIndex: 999, maxWidth: 320 }}>{toast}</div>
      )}

      {/* Header */}
      <div style={{ background: "#0D1B2A", padding: "10px 20px", display: "flex", alignItems: "center", justifyContent: "space-between", flexShrink: 0 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <div style={{ width: 28, height: 28, background: "#0052FF", borderRadius: 6, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 11, fontWeight: 700, color: "#fff" }}>PP</div>
          <span style={{ color: "#fff", fontWeight: 600 }}>PrimePay POS</span>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <span style={{ color: "rgba(255,255,255,0.5)", fontSize: 12 }}>Staff: {profile?.name || profile?.email}</span>
        </div>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 320px", flex: 1, overflow: "hidden" }}>
        {/* LEFT: Tables + Menu */}
        <div style={{ padding: 16, overflowY: "auto", background: "#F4F6FB" }}>
          {/* Table select */}
          <div style={{ marginBottom: 16 }}>
            <div style={{ fontSize: 11, fontWeight: 600, letterSpacing: ".8px", textTransform: "uppercase", color: "#718096", marginBottom: 8 }}>Select Table</div>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
              {tables.map(t => (
                <button key={t.id} onClick={() => setSelectedTable(t)}
                  style={{ padding: "8px 14px", borderRadius: 8, border: "2px solid " + (selectedTable?.id === t.id ? "#0052FF" : (t.status === "occupied" ? "#F5A623" : "#E2E8F0")), background: selectedTable?.id === t.id ? "#E8F0FF" : "#fff", color: t.status === "occupied" ? "#B07800" : "#4A5568", fontWeight: selectedTable?.id === t.id ? 600 : 400, fontSize: 13, cursor: "pointer" }}>
                  T{t.tableNumber}
                  {t.status === "occupied" && <span style={{ fontSize: 10, marginLeft: 4 }}>●</span>}
                </button>
              ))}
              {tables.length === 0 && <span style={{ fontSize: 13, color: "#A0AEC0" }}>No tables configured (Admin sets up tables)</span>}
            </div>
          </div>

          {/* Category filter */}
          <div style={{ display: "flex", gap: 8, marginBottom: 12, flexWrap: "wrap" }}>
            {categories.map(c => (
              <button key={c} onClick={() => setActiveCat(c)}
                style={{ padding: "5px 12px", borderRadius: 20, border: "1px solid " + (activeCat === c ? "#0052FF" : "#E2E8F0"), background: activeCat === c ? "#0052FF" : "#fff", color: activeCat === c ? "#fff" : "#718096", fontSize: 12, cursor: "pointer" }}>
                {c}
              </button>
            ))}
          </div>

          {/* Menu grid */}
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(120px, 1fr))", gap: 10 }}>
            {filtered.map(item => {
              const qty = cart[item.id]?.qty || 0;
              return (
                <div key={item.id} onClick={() => addItem(item)}
                  style={{ background: qty > 0 ? "#F0FBF7" : "#fff", border: "1px solid " + (qty > 0 ? "#00C48C" : "#E2E8F0"), borderRadius: 10, padding: "12px 10px", cursor: "pointer" }}>
                  <div style={{ fontSize: 22, marginBottom: 5 }}>{item.emoji || "🍽️"}</div>
                  <div style={{ fontSize: 12, fontWeight: 500, marginBottom: 3, lineHeight: 1.3 }}>{item.name}</div>
                  <div style={{ fontSize: 13, fontWeight: 700, color: "#0052FF" }}>
                    ${item.price?.toFixed(2)}{qty > 0 && <span style={{ color: "#00C48C", fontSize: 11, marginLeft: 3 }}>×{qty}</span>}
                  </div>
                </div>
              );
            })}
            {filtered.length === 0 && <div style={{ gridColumn: "1/-1", color: "#A0AEC0", fontSize: 13, padding: 20 }}>No menu items. Admin adds menu items.</div>}
          </div>
        </div>

        {/* RIGHT: Order */}
        <div style={{ background: "#fff", borderLeft: "1px solid #E2E8F0", display: "flex", flexDirection: "column" }}>
          <div style={{ padding: "14px 16px", borderBottom: "1px solid #E2E8F0", fontWeight: 600, fontSize: 15 }}>
            Order {selectedTable ? `— Table ${selectedTable.tableNumber}` : "— No table selected"}
          </div>

          <div style={{ flex: 1, padding: "10px 14px", overflowY: "auto" }}>
            {cartItems.length === 0 ? (
              <div style={{ textAlign: "center", color: "#A0AEC0", padding: "40px 0", fontSize: 13 }}>Tap menu to add items</div>
            ) : cartItems.map(item => (
              <div key={item.id} style={{ display: "flex", alignItems: "center", gap: 8, padding: "9px 0", borderBottom: "1px solid #F7FAFC" }}>
                <span style={{ fontSize: 16 }}>{item.emoji || "🍽️"}</span>
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: 13, fontWeight: 500 }}>{item.name}</div>
                  <div style={{ fontSize: 11, color: "#A0AEC0" }}>${item.price.toFixed(2)} each</div>
                </div>
                <div style={{ display: "flex", alignItems: "center", gap: 5 }}>
                  <button onClick={() => changeQty(item.id, -1)} style={{ width: 22, height: 22, borderRadius: "50%", border: "1px solid #E2E8F0", background: "#F7FAFC", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center" }}>−</button>
                  <span style={{ fontSize: 13, minWidth: 16, textAlign: "center" }}>{item.qty}</span>
                  <button onClick={() => changeQty(item.id, 1)} style={{ width: 22, height: 22, borderRadius: "50%", border: "1px solid #E2E8F0", background: "#F7FAFC", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center" }}>+</button>
                </div>
                <span style={{ fontSize: 13, fontWeight: 600, minWidth: 48, textAlign: "right" }}>${(item.price * item.qty).toFixed(2)}</span>
              </div>
            ))}
          </div>

          {cartItems.length > 0 && (
            <div style={{ padding: "10px 14px", borderTop: "1px solid #E2E8F0" }}>
              {[["Subtotal", `$${subtotal.toFixed(2)}`, "#4A5568"], ["Platform fee", `$${PLATFORM_FEE.toFixed(2)}`, "#F5A623"]].map(([l, v, c]) => (
                <div key={l} style={{ display: "flex", justifyContent: "space-between", fontSize: 13, padding: "3px 0" }}>
                  <span style={{ color: "#718096" }}>{l}</span><span style={{ color: c, fontWeight: c !== "#4A5568" ? 600 : 400 }}>{v}</span>
                </div>
              ))}
              <div style={{ display: "flex", justifyContent: "space-between", fontSize: 16, fontWeight: 700, padding: "8px 0 4px", borderTop: "1px solid #E2E8F0", marginTop: 6 }}>
                <span>Total</span><span>${total.toFixed(2)}</span>
              </div>
            </div>
          )}

          <div style={{ padding: "12px 14px", borderTop: "1px solid #E2E8F0" }}>
            <div style={{ fontSize: 11, fontWeight: 600, letterSpacing: ".8px", textTransform: "uppercase", color: "#718096", marginBottom: 8 }}>Payment Method</div>
            <div style={{ display: "flex", gap: 8, marginBottom: 10 }}>
              <button onClick={() => setPaymentMethod("stripe")}
                style={{ flex: 1, padding: "8px 12px", borderRadius: 8, border: "2px solid " + (paymentMethod === "stripe" ? "#0052FF" : "#E2E8F0"), background: paymentMethod === "stripe" ? "#E8F0FF" : "#fff", color: paymentMethod === "stripe" ? "#0052FF" : "#718096", fontWeight: paymentMethod === "stripe" ? 600 : 400, fontSize: 13, cursor: "pointer" }}>
                💳 Stripe
              </button>
              <button onClick={() => setPaymentMethod("cash")}
                style={{ flex: 1, padding: "8px 12px", borderRadius: 8, border: "2px solid " + (paymentMethod === "cash" ? "#00C48C" : "#E2E8F0"), background: paymentMethod === "cash" ? "#F0FBF7" : "#fff", color: paymentMethod === "cash" ? "#00C48C" : "#718096", fontWeight: paymentMethod === "cash" ? 600 : 400, fontSize: 13, cursor: "pointer" }}>
                💵 Cash
              </button>
            </div>
            <textarea value={note} onChange={e => setNote(e.target.value)} placeholder="Order note (optional)..."
              style={{ width: "100%", padding: "8px 10px", border: "1px solid #E2E8F0", borderRadius: 7, fontSize: 12, resize: "none", height: 50, boxSizing: "border-box", marginBottom: 10, fontFamily: "inherit" }} />
            <button onClick={handleOrder} disabled={loading || !cartItems.length || !selectedTable}
              style={{ width: "100%", padding: 12, background: cartItems.length && selectedTable ? "#0052FF" : "#E2E8F0", color: cartItems.length && selectedTable ? "#fff" : "#A0AEC0", border: "none", borderRadius: 8, fontWeight: 600, fontSize: 14, cursor: "pointer", opacity: loading ? 0.7 : 1 }}>
              {loading ? "Placing..." : `Place Order $${total.toFixed(2)}`}
            </button>
            {cartItems.length > 0 && (
              <button onClick={() => setCart({})} style={{ width: "100%", padding: 9, background: "transparent", border: "1px solid #E2E8F0", borderRadius: 8, color: "#718096", fontSize: 13, cursor: "pointer", marginTop: 6 }}>Clear</button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
