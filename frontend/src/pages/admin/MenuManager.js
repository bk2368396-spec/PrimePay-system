// src/pages/admin/MenuManager.js
import React, { useState, useEffect } from "react";
import { getAllMenu, addMenuItem, updateMenuItem, deleteMenuItem } from "../../services/api";

export default function MenuManager() {
  const [items,    setItems]    = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [form,     setForm]     = useState({ name: "", price: "", category: "Main", emoji: "🍽️", description: "" });
  const [toast,    setToast]    = useState("");

  useEffect(() => { getAllMenu().then(r => setItems(r.data)).catch(() => {}); }, []);

  const showToast = (m) => { setToast(m); setTimeout(() => setToast(""), 2500); };

  const handleAdd = async (e) => {
    e.preventDefault();
    try {
      await addMenuItem(form);
      const r = await getAllMenu(); setItems(r.data);
      setForm({ name: "", price: "", category: "Main", emoji: "🍽️", description: "" });
      setShowForm(false); showToast("Item added!");
    } catch (err) { showToast(err.response?.data?.error || "Error"); }
  };

  const toggleAvail = async (id, current) => {
    try { await updateMenuItem(id, { available: !current }); const r = await getAllMenu(); setItems(r.data); } catch {}
  };

  const CATS = ["Main", "Starter", "Drinks", "Desserts", "Specials"];

  return (
    <div style={{ padding: 24 }}>
      {toast && <div style={{ position: "fixed", top: 16, right: 16, background: "#0D1B2A", color: "#fff", padding: "10px 16px", borderRadius: 8, fontSize: 13, zIndex: 999 }}>{toast}</div>}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20 }}>
        <h1 style={{ fontSize: 22, fontWeight: 700 }}>Menu Manager</h1>
        <button onClick={() => setShowForm(!showForm)} style={{ padding: "10px 18px", background: "#0052FF", color: "#fff", border: "none", borderRadius: 8, fontWeight: 600, cursor: "pointer" }}>+ Add Item</button>
      </div>

      {showForm && (
        <div style={{ background: "#fff", border: "1px solid #E2E8F0", borderRadius: 12, padding: 20, marginBottom: 20 }}>
          <form onSubmit={handleAdd}>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 12, marginBottom: 12 }}>
              {[["Item Name*", "name", "text"], ["Price ($)*", "price", "number"], ["Emoji", "emoji", "text"]].map(([l, k, t]) => (
                <div key={k}>
                  <label style={{ fontSize: 11, color: "#718096", display: "block", marginBottom: 4 }}>{l}</label>
                  <input type={t} value={form[k]} onChange={e => setForm(f => ({ ...f, [k]: e.target.value }))} required={l.includes("*")}
                    style={{ width: "100%", padding: "8px 10px", border: "1px solid #E2E8F0", borderRadius: 7, fontSize: 14, boxSizing: "border-box" }} />
                </div>
              ))}
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 2fr", gap: 12, marginBottom: 14 }}>
              <div>
                <label style={{ fontSize: 11, color: "#718096", display: "block", marginBottom: 4 }}>Category</label>
                <select value={form.category} onChange={e => setForm(f => ({ ...f, category: e.target.value }))}
                  style={{ width: "100%", padding: "8px 10px", border: "1px solid #E2E8F0", borderRadius: 7, fontSize: 14 }}>
                  {CATS.map(c => <option key={c}>{c}</option>)}
                </select>
              </div>
              <div>
                <label style={{ fontSize: 11, color: "#718096", display: "block", marginBottom: 4 }}>Description</label>
                <input type="text" value={form.description} onChange={e => setForm(f => ({ ...f, description: e.target.value }))}
                  style={{ width: "100%", padding: "8px 10px", border: "1px solid #E2E8F0", borderRadius: 7, fontSize: 14, boxSizing: "border-box" }} />
              </div>
            </div>
            <div style={{ display: "flex", gap: 8 }}>
              <button type="submit" style={{ padding: "9px 20px", background: "#0052FF", color: "#fff", border: "none", borderRadius: 8, fontWeight: 600, cursor: "pointer" }}>Save Item</button>
              <button type="button" onClick={() => setShowForm(false)} style={{ padding: "9px 20px", background: "#fff", border: "1px solid #E2E8F0", borderRadius: 8, cursor: "pointer", color: "#718096" }}>Cancel</button>
            </div>
          </form>
        </div>
      )}

      <div style={{ background: "#fff", border: "1px solid #E2E8F0", borderRadius: 12 }}>
        {items.length === 0 && <div style={{ padding: 24, color: "#A0AEC0", textAlign: "center" }}>No menu items yet</div>}
        {items.map(item => (
          <div key={item.id} style={{ display: "flex", alignItems: "center", gap: 12, padding: "12px 18px", borderBottom: "1px solid #F7FAFC", opacity: item.available ? 1 : 0.5 }}>
            <span style={{ fontSize: 22 }}>{item.emoji || "🍽️"}</span>
            <div style={{ flex: 1 }}>
              <div style={{ fontSize: 14, fontWeight: 600 }}>{item.name}</div>
              <div style={{ fontSize: 11, color: "#A0AEC0" }}>{item.category}{item.description ? " · " + item.description : ""}</div>
            </div>
            <span style={{ fontSize: 15, fontWeight: 700, color: "#0052FF" }}>${item.price?.toFixed(2)}</span>
            <span style={{ background: item.available ? "#E6FBF5" : "#F7FAFC", color: item.available ? "#00845F" : "#A0AEC0", fontSize: 11, fontWeight: 600, padding: "3px 10px", borderRadius: 20 }}>{item.available ? "Available" : "Hidden"}</span>
            <button onClick={() => toggleAvail(item.id, item.available)} style={{ padding: "6px 12px", background: "transparent", border: "1px solid #E2E8F0", borderRadius: 7, fontSize: 12, cursor: "pointer", color: "#718096" }}>
              {item.available ? "Hide" : "Show"}
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
