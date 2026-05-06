// src/pages/admin/StaffManager.js
import React, { useState, useEffect } from "react";
import { getStaff, addStaff } from "../../services/api";

export default function StaffManager() {
  const [staff,    setStaff]    = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [form,     setForm]     = useState({ name: "", email: "", password: "" });
  const [toast,    setToast]    = useState("");

  useEffect(() => { getStaff().then(r => setStaff(r.data)).catch(() => {}); }, []);

  const showToast = (m) => { setToast(m); setTimeout(() => setToast(""), 2500); };

  const handleAdd = async (e) => {
    e.preventDefault();
    try {
      await addStaff(form);
      const r = await getStaff(); setStaff(r.data);
      setForm({ name: "", email: "", password: "" });
      setShowForm(false); showToast("Staff member added!");
    } catch (err) { showToast(err.response?.data?.error || "Error"); }
  };

  return (
    <div style={{ padding: 24 }}>
      {toast && <div style={{ position: "fixed", top: 16, right: 16, background: "#0D1B2A", color: "#fff", padding: "10px 16px", borderRadius: 8, fontSize: 13, zIndex: 999 }}>{toast}</div>}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20 }}>
        <div>
          <h1 style={{ fontSize: 22, fontWeight: 700, marginBottom: 4 }}>Staff Management</h1>
          <p style={{ color: "#718096", fontSize: 14 }}>Manage waiters and cashiers (Client role)</p>
        </div>
        <button onClick={() => setShowForm(!showForm)} style={{ padding: "10px 18px", background: "#0052FF", color: "#fff", border: "none", borderRadius: 8, fontWeight: 600, cursor: "pointer" }}>+ Add Staff</button>
      </div>

      {showForm && (
        <div style={{ background: "#fff", border: "1px solid #E2E8F0", borderRadius: 12, padding: 20, marginBottom: 20, maxWidth: 480 }}>
          <h3 style={{ fontSize: 15, fontWeight: 600, marginBottom: 14 }}>New Staff Member</h3>
          <form onSubmit={handleAdd}>
            {[["Full Name*", "name", "text"], ["Email*", "email", "email"], ["Password*", "password", "password"]].map(([l, k, t]) => (
              <div key={k} style={{ marginBottom: 12 }}>
                <label style={{ fontSize: 11, color: "#718096", display: "block", marginBottom: 4 }}>{l}</label>
                <input type={t} value={form[k]} onChange={e => setForm(f => ({ ...f, [k]: e.target.value }))} required
                  style={{ width: "100%", padding: "9px 12px", border: "1px solid #E2E8F0", borderRadius: 8, fontSize: 14, boxSizing: "border-box" }} />
              </div>
            ))}
            <div style={{ background: "#FFF8E6", border: "1px solid #F5A623", borderRadius: 7, padding: "8px 12px", marginBottom: 14, fontSize: 12, color: "#B07800" }}>
              This staff member will have <strong>Client role</strong> — they can place orders but cannot manage menu or settings.
            </div>
            <div style={{ display: "flex", gap: 8 }}>
              <button type="submit" style={{ padding: "9px 20px", background: "#0052FF", color: "#fff", border: "none", borderRadius: 8, fontWeight: 600, cursor: "pointer" }}>Create Account</button>
              <button type="button" onClick={() => setShowForm(false)} style={{ padding: "9px 20px", background: "#fff", border: "1px solid #E2E8F0", borderRadius: 8, cursor: "pointer", color: "#718096" }}>Cancel</button>
            </div>
          </form>
        </div>
      )}

      <div style={{ background: "#fff", border: "1px solid #E2E8F0", borderRadius: 12 }}>
        {staff.length === 0 && <div style={{ padding: 24, color: "#A0AEC0", textAlign: "center" }}>No staff members yet</div>}
        {staff.map(s => (
          <div key={s.id} style={{ display: "flex", alignItems: "center", gap: 12, padding: "12px 18px", borderBottom: "1px solid #F7FAFC" }}>
            <div style={{ width: 36, height: 36, borderRadius: "50%", background: "#E8F0FF", display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 700, fontSize: 13, color: "#0052FF" }}>
              {s.name?.[0]?.toUpperCase() || "S"}
            </div>
            <div style={{ flex: 1 }}>
              <div style={{ fontSize: 14, fontWeight: 600 }}>{s.name}</div>
              <div style={{ fontSize: 12, color: "#A0AEC0" }}>{s.email}</div>
            </div>
            <span style={{ background: "#E8F0FF", color: "#0C447C", fontSize: 11, fontWeight: 600, padding: "3px 10px", borderRadius: 20 }}>Client</span>
          </div>
        ))}
      </div>
    </div>
  );
}
