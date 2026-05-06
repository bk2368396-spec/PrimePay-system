// src/pages/Dashboard.js
import React, { useEffect, useState } from "react";
import { getPayments, getInvoices, getCreditLine, getTodaySales } from "../services/api";

export default function Dashboard() {
  const [stats, setStats] = useState({ payments: 0, invoices: 0, creditAvail: 0, posToday: 0 });

  useEffect(() => {
    Promise.allSettled([getPayments(), getInvoices(), getCreditLine(), getTodaySales()])
      .then(([p, inv, cl, pos]) => {
        setStats({
          payments:    p.value?.data?.length || 0,
          invoices:    inv.value?.data?.length || 0,
          creditAvail: cl.value?.data ? cl.value.data.approvedAmount - cl.value.data.usedAmount : 0,
          posToday:    pos.value?.data?.totalRevenue || 0,
        });
      });
  }, []);

  const cards = [
    { label: "Total Payments",       value: stats.payments,                  icon: "💳", bg: "#E8F0FF" },
    { label: "Active Invoices",       value: stats.invoices,                  icon: "📄", bg: "#FFF8E6" },
    { label: "Credit Available ($)",  value: `$${stats.creditAvail.toLocaleString()}`, icon: "🏦", bg: "#E6FBF5" },
    { label: "POS Revenue Today ($)", value: `$${stats.posToday.toFixed(2)}`, icon: "🛒", bg: "#FFF0F5" },
  ];

  return (
    <div style={{ padding: 28 }}>
      <div style={{ marginBottom: 24 }}>
        <h1 style={{ fontSize: 22, fontWeight: 700, marginBottom: 4 }}>Dashboard</h1>
        <p style={{ color: "#718096", fontSize: 14 }}>Welcome to PrimePay Business Suite</p>
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: 16, marginBottom: 28 }}>
        {cards.map((c) => (
          <div key={c.label} style={{ background: "#fff", border: "1px solid #E2E8F0", borderRadius: 12, padding: "18px 20px" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
              <div style={{ fontSize: 12, color: "#718096", marginBottom: 8 }}>{c.label}</div>
              <div style={{ width: 36, height: 36, borderRadius: 10, background: c.bg, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 16 }}>{c.icon}</div>
            </div>
            <div style={{ fontSize: 24, fontWeight: 700 }}>{c.value}</div>
          </div>
        ))}
      </div>
      <div style={{ background: "#fff", border: "1px solid #E2E8F0", borderRadius: 12, padding: 24 }}>
        <h3 style={{ fontSize: 15, fontWeight: 600, marginBottom: 8 }}>Quick Actions</h3>
        <p style={{ color: "#718096", fontSize: 13 }}>Use the left navigation to access Payments, Invoices, Credit Line, Payroll, POS, Inventory, and Employees.</p>
      </div>
    </div>
  );
}
