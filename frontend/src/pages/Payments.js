// src/pages/Payments.js
import React, { useEffect, useState } from "react";
import { getPayments, createPayment } from "../services/api";

export default function Payments() {
  const [payments, setPayments] = useState([]);
  const [form, setForm] = useState({ amount: "", recipient: "", method: "bank_transfer", note: "" });
  const [showForm, setShowForm] = useState(false);

  useEffect(() => { getPayments().then(r => setPayments(r.data)).catch(() => {}); }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try { await createPayment(form); const r = await getPayments(); setPayments(r.data); setShowForm(false); setForm({ amount: "", recipient: "", method: "bank_transfer", note: "" }); }
    catch (err) { alert(err.response?.data?.error || "Error"); }
  };

  return (
    <div style={{ padding: 28 }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 24 }}>
        <h1 style={{ fontSize: 22, fontWeight: 700 }}>Payments</h1>
        <button onClick={() => setShowForm(!showForm)} style={{ background: "#0052FF", color: "#fff", border: "none", borderRadius: 8, padding: "10px 20px", cursor: "pointer", fontWeight: 600 }}>+ New Payment</button>
      </div>
      {showForm && (
        <div style={{ background: "#fff", border: "1px solid #E2E8F0", borderRadius: 12, padding: 24, marginBottom: 24, maxWidth: 480 }}>
          <form onSubmit={handleSubmit}>
            {[["Recipient", "recipient", "text"], ["Amount ($)", "amount", "number"], ["Note", "note", "text"]].map(([lbl, key, type]) => (
              <div key={key} style={{ marginBottom: 12 }}>
                <label style={{ fontSize: 12, fontWeight: 500, color: "#4A5568", display: "block", marginBottom: 4 }}>{lbl}</label>
                <input type={type} value={form[key]} onChange={e => setForm({ ...form, [key]: e.target.value })} required={key !== "note"}
                  style={{ width: "100%", padding: "9px 12px", border: "1px solid #E2E8F0", borderRadius: 8, fontSize: 14, boxSizing: "border-box" }} />
              </div>
            ))}
            <div style={{ marginBottom: 16 }}>
              <label style={{ fontSize: 12, fontWeight: 500, color: "#4A5568", display: "block", marginBottom: 4 }}>Method</label>
              <select value={form.method} onChange={e => setForm({ ...form, method: e.target.value })} style={{ width: "100%", padding: "9px 12px", border: "1px solid #E2E8F0", borderRadius: 8, fontSize: 14 }}>
                <option value="bank_transfer">Bank Transfer</option>
                <option value="card">Card</option>
                <option value="cash">Cash</option>
              </select>
            </div>
            <button type="submit" style={{ background: "#0052FF", color: "#fff", border: "none", borderRadius: 8, padding: "10px 20px", fontWeight: 600, cursor: "pointer" }}>Submit</button>
          </form>
        </div>
      )}
      <div style={{ background: "#fff", border: "1px solid #E2E8F0", borderRadius: 12, overflow: "hidden" }}>
        {payments.length === 0 && <div style={{ padding: 24, color: "#718096", fontSize: 14 }}>No payments yet</div>}
        {payments.map((p) => (
          <div key={p.id} style={{ display: "flex", alignItems: "center", gap: 12, padding: "14px 20px", borderBottom: "1px solid #F7FAFC" }}>
            <div style={{ flex: 1 }}>
              <div style={{ fontSize: 14, fontWeight: 500 }}>{p.recipient}</div>
              <div style={{ fontSize: 11, color: "#A0AEC0" }}>{p.method} · {new Date(p.createdAt).toLocaleDateString()}</div>
            </div>
            <div style={{ fontWeight: 600, fontSize: 15 }}>${Number(p.amount).toLocaleString()}</div>
            <span style={{ fontSize: 11, padding: "3px 10px", borderRadius: 20, background: p.status === "paid" ? "#E6FBF5" : "#FFF8E6", color: p.status === "paid" ? "#00845F" : "#B07800", fontWeight: 500 }}>{p.status}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
