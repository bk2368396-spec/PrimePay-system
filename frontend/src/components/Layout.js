// src/components/Layout.js
import React from "react";
import { Outlet, NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const navItems = [
  { to: "/",          label: "Dashboard",   icon: "⊞", section: "Main" },
  { to: "/payments",  label: "Payments",    icon: "💳", section: "Main" },
  { to: "/invoices",  label: "Invoices",    icon: "📄", section: "Main" },
  { to: "/credit",    label: "Credit Line", icon: "🏦", section: "Finance" },
  { to: "/payroll",   label: "Payroll",     icon: "👥", section: "Finance" },
  { to: "/pos",       label: "POS",         icon: "🛒", section: "Sales" },
  { to: "/inventory", label: "Inventory",   icon: "📦", section: "Sales" },
  { to: "/employees", label: "Employees",   icon: "👤", section: "Sales" },
];

const sections = [...new Set(navItems.map((i) => i.section))];

export default function Layout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => { await logout(); navigate("/login"); };

  return (
    <div style={{ display: "flex", height: "100vh", fontFamily: "DM Sans, sans-serif" }}>
      {/* Sidebar */}
      <aside style={{ width: 220, background: "#0D1B2A", display: "flex", flexDirection: "column" }}>
        <div style={{ padding: "20px 20px 16px", borderBottom: "1px solid rgba(255,255,255,0.08)", display: "flex", alignItems: "center", gap: 10 }}>
          <div style={{ width: 32, height: 32, background: "#0052FF", borderRadius: 8, display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 700, fontSize: 13, color: "#fff" }}>PP</div>
          <div>
            <div style={{ color: "#fff", fontWeight: 700, fontSize: 15 }}>PrimePay</div>
            <div style={{ color: "#0052FF", fontSize: 9, letterSpacing: 1, textTransform: "uppercase" }}>Business Suite</div>
          </div>
        </div>

        <nav style={{ flex: 1, padding: "12px 10px", overflowY: "auto" }}>
          {sections.map((sec) => (
            <div key={sec}>
              <div style={{ fontSize: 10, letterSpacing: "1.2px", textTransform: "uppercase", color: "rgba(255,255,255,0.3)", padding: "12px 8px 4px" }}>{sec}</div>
              {navItems.filter((i) => i.section === sec).map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.to === "/"}
                  style={({ isActive }) => ({
                    display: "flex", alignItems: "center", gap: 10,
                    padding: "9px 10px", borderRadius: 8, marginBottom: 2,
                    textDecoration: "none", fontSize: 13,
                    background: isActive ? "#0052FF" : "transparent",
                    color: isActive ? "#fff" : "rgba(255,255,255,0.55)",
                  })}
                >
                  <span>{item.icon}</span> {item.label}
                </NavLink>
              ))}
            </div>
          ))}
        </nav>

        <div style={{ padding: 12, borderTop: "1px solid rgba(255,255,255,0.08)" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10, padding: "8px 10px" }}>
            <div style={{ width: 30, height: 30, borderRadius: "50%", background: "#0052FF", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 11, fontWeight: 600, color: "#fff" }}>
              {user?.email?.[0]?.toUpperCase() || "U"}
            </div>
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ fontSize: 12, fontWeight: 500, color: "#fff", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{user?.email}</div>
              <div style={{ fontSize: 10, color: "rgba(255,255,255,0.4)" }}>Admin</div>
            </div>
            <button onClick={handleLogout} style={{ background: "none", border: "none", color: "rgba(255,255,255,0.4)", cursor: "pointer", fontSize: 18 }}>⏏</button>
          </div>
        </div>
      </aside>

      {/* Main content */}
      <main style={{ flex: 1, overflowY: "auto", background: "#F4F6FB" }}>
        <Outlet />
      </main>
    </div>
  );
}
