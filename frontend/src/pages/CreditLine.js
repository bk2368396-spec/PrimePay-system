// src/pages/CreditLine.js
import React, { useState, useEffect } from "react";
import { getCreditLine, applyCreditLine, drawFunds, repayCredit, getCreditTransactions } from "../services/api";

export default function CreditLine() {
  const [credit, setCredit]   = useState(null);
  const [txns, setTxns]       = useState([]);
  const [view, setView]       = useState("overview"); // overview | apply | draw | repay
  const [amount, setAmount]   = useState("");
  const [form, setForm]       = useState({ businessName: "", requestedAmount: "", monthlyRevenue: "" });
  const [msg, setMsg]         = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => { loadData(); }, []);

  const loadData = async () => {
    try {
      const [cl, tx] = await Promise.all([getCreditLine(), getCreditTransactions()]);
      setCredit(cl.data); setTxns(tx.data);
    } catch { setCredit(null); }
    finally { setLoading(false); }
  };

  const handleApply = async (e) => {
    e.preventDefault();
    try { const r = await applyCreditLine(form); setMsg(r.data.message); loadData(); } catch (err) { setMsg(err.response?.data?.error || "Error"); }
  };

  const handleDraw = async (e) => {
    e.preventDefault();
    try { const r = await drawFunds(amount); setMsg(r.data.message); setAmount(""); loadData(); } catch (err) { setMsg(err.response?.data?.error || "Error"); }
  };

  const handleRepay = async (e) => {
    e.preventDefault();
    try { const r = await repayCredit(amount); setMsg(r.data.message); setAmount(""); loadData(); } catch (err) { setMsg(err.response?.data?.error || "Error"); }
  };

  const pct = credit ? Math.round((credit.usedAmount / credit.approvedAmount) * 100) : 0;

  if (loading) return <div style={{ padding: 32, color: "#718096" }}>Loading...</div>;

  return (
    <div style={{ padding: 28 }}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 24 }}>
        <h1 style={{ fontSize: 22, fontWeight: 700 }}>Credit Line</h1>
        {!credit && <button onClick={() => setView("apply")} style={{ background: "#0052FF", color: "#fff", border: "none", borderRadius: 8, padding: "10px 20px", cursor: "pointer", fontWeight: 600 }}>Apply Now</button>}
      </div>

      {msg && <div style={{ background: "#E6FBF5", color: "#00845F", padding: "12px 16px", borderRadius: 8, marginBottom: 20, fontSize: 14 }}>{msg}</div>}

      {/* Apply Form */}
      {view === "apply" && (
        <div style={{ background: "#fff", border: "1px solid #E2E8F0", borderRadius: 12, padding: 28, maxWidth: 480 }}>
          <h2 style={{ fontSize: 18, fontWeight: 600, marginBottom: 20 }}>Apply for Credit Line</h2>
          <form onSubmit={handleApply}>
            {[["Business Name", "businessName", "text"], ["Monthly Revenue ($)", "monthlyRevenue", "number"], ["Requested Amount ($)", "requestedAmount", "number"]].map(([label, key, type]) => (
              <div key={key} style={{ marginBottom: 14 }}>
                <label style={{ fontSize: 12, fontWeight: 500, color: "#4A5568", display: "block", marginBottom: 4 }}>{label}</label>
                <input type={type} value={form[key]} onChange={(e) => setForm({ ...form, [key]: e.target.value })} required
                  style={{ width: "100%", padding: "10px 12px", border: "1px solid #E2E8F0", borderRadius: 8, fontSize: 14, boxSizing: "border-box" }} />
              </div>
            ))}
            <button type="submit" style={{ background: "#0052FF", color: "#fff", border: "none", borderRadius: 8, padding: "12px 24px", fontWeight: 600, cursor: "pointer" }}>Submit Application</button>
          </form>
        </div>
      )}

      {/* Credit Overview */}
      {credit && view === "overview" && (
        <>
          <div style={{ background: "linear-gradient(135deg,#0D1B2A,#1a2f4a)", borderRadius: 16, padding: "28px 28px 24px", color: "#fff", marginBottom: 24 }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 16 }}>
              <div>
                <div style={{ fontSize: 12, color: "rgba(255,255,255,0.5)", marginBottom: 6 }}>Approved Credit Line</div>
                <div style={{ fontSize: 36, fontWeight: 700, letterSpacing: -1 }}>${credit.approvedAmount?.toLocaleString()}</div>
              </div>
              <div style={{ background: credit.status === "approved" ? "rgba(0,196,140,0.2)" : "rgba(245,166,35,0.2)", color: credit.status === "approved" ? "#00C48C" : "#F5A623", fontSize: 11, fontWeight: 500, padding: "4px 12px", borderRadius: 20, textTransform: "uppercase", letterSpacing: 0.5 }}>{credit.status}</div>
            </div>
            <div style={{ background: "rgba(255,255,255,0.1)", borderRadius: 4, height: 6, overflow: "hidden", marginBottom: 8 }}>
              <div style={{ background: "linear-gradient(90deg,#0052FF,#00C48C)", borderRadius: 4, height: "100%", width: `${pct}%` }} />
            </div>
            <div style={{ display: "flex", justifyContent: "space-between", fontSize: 12, color: "rgba(255,255,255,0.5)" }}>
              <span>Used: <strong style={{ color: "#fff" }}>${credit.usedAmount?.toLocaleString()}</strong></span>
              <span>Available: <strong style={{ color: "#fff" }}>${(credit.approvedAmount - credit.usedAmount)?.toLocaleString()}</strong></span>
              <span>Rate: <strong style={{ color: "#fff" }}>{credit.interestRate}% APR</strong></span>
            </div>
            {credit.status === "approved" && (
              <div style={{ display: "flex", gap: 10, marginTop: 20 }}>
                <button onClick={() => setView("draw")} style={{ flex: 1, background: "#0052FF", color: "#fff", border: "none", borderRadius: 8, padding: "10px", fontWeight: 600, cursor: "pointer" }}>Draw Funds</button>
                <button onClick={() => setView("repay")} style={{ flex: 1, background: "rgba(255,255,255,0.1)", color: "#fff", border: "1px solid rgba(255,255,255,0.15)", borderRadius: 8, padding: "10px", cursor: "pointer" }}>Repay</button>
              </div>
            )}
          </div>

          {/* Transactions */}
          <div style={{ background: "#fff", border: "1px solid #E2E8F0", borderRadius: 12, padding: 20 }}>
            <h3 style={{ fontSize: 15, fontWeight: 600, marginBottom: 16 }}>Transaction History</h3>
            {txns.length === 0 && <div style={{ color: "#718096", fontSize: 13 }}>No transactions yet</div>}
            {txns.map((t) => (
              <div key={t.id} style={{ display: "flex", alignItems: "center", padding: "10px 0", borderBottom: "1px solid #F7FAFC" }}>
                <div style={{ width: 32, height: 32, borderRadius: 8, background: t.type === "draw" ? "#E8F0FF" : "#E6FBF5", display: "flex", alignItems: "center", justifyContent: "center", marginRight: 12 }}>
                  {t.type === "draw" ? "↓" : "↑"}
                </div>
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: 13, fontWeight: 500, textTransform: "capitalize" }}>{t.type}</div>
                  <div style={{ fontSize: 11, color: "#A0AEC0" }}>{new Date(t.createdAt).toLocaleDateString()}</div>
                </div>
                <div style={{ fontSize: 14, fontWeight: 600, color: t.type === "draw" ? "#E53E3E" : "#00C48C" }}>
                  {t.type === "draw" ? "-" : "+"}${t.amount?.toLocaleString()}
                </div>
              </div>
            ))}
          </div>
        </>
      )}

      {/* Draw / Repay form */}
      {(view === "draw" || view === "repay") && (
        <div style={{ background: "#fff", border: "1px solid #E2E8F0", borderRadius: 12, padding: 28, maxWidth: 400 }}>
          <h2 style={{ fontSize: 18, fontWeight: 600, marginBottom: 20 }}>{view === "draw" ? "Draw Funds" : "Repay Credit"}</h2>
          <form onSubmit={view === "draw" ? handleDraw : handleRepay}>
            <div style={{ marginBottom: 20 }}>
              <label style={{ fontSize: 12, fontWeight: 500, color: "#4A5568", display: "block", marginBottom: 4 }}>Amount ($)</label>
              <input type="number" value={amount} onChange={(e) => setAmount(e.target.value)} required min="1"
                style={{ width: "100%", padding: "12px", border: "1px solid #E2E8F0", borderRadius: 8, fontSize: 16, boxSizing: "border-box" }} />
            </div>
            <div style={{ display: "flex", gap: 10 }}>
              <button type="submit" style={{ background: "#0052FF", color: "#fff", border: "none", borderRadius: 8, padding: "12px 24px", fontWeight: 600, cursor: "pointer" }}>Confirm</button>
              <button type="button" onClick={() => setView("overview")} style={{ background: "transparent", border: "1px solid #E2E8F0", borderRadius: 8, padding: "12px 24px", cursor: "pointer" }}>Cancel</button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
