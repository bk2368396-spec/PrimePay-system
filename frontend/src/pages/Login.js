// src/pages/Login.js
import React, { useState } from "react";
import { useAuth } from "../context/AuthContext";
import { useNavigate } from "react-router-dom";

export default function Login() {
  const { login, register } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail]       = useState("");
  const [password, setPassword] = useState("");
  const [isNew, setIsNew]       = useState(false);
  const [error, setError]       = useState("");
  const [loading, setLoading]   = useState(false);

  const handle = async (e) => {
    e.preventDefault();
    setError(""); setLoading(true);
    try {
      isNew ? await register(email, password) : await login(email, password);
      navigate("/");
    } catch (err) {
      setError(err.message);
    } finally { setLoading(false); }
  };

  return (
    <div style={{ minHeight: "100vh", background: "#0D1B2A", display: "flex", alignItems: "center", justifyContent: "center" }}>
      <div style={{ background: "#fff", borderRadius: 16, padding: "40px 36px", width: 360, boxShadow: "0 20px 60px rgba(0,0,0,0.3)" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 28 }}>
          <div style={{ width: 36, height: 36, background: "#0052FF", borderRadius: 8, display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 700, fontSize: 14, color: "#fff" }}>PP</div>
          <div>
            <div style={{ fontWeight: 700, fontSize: 17 }}>PrimePay</div>
            <div style={{ fontSize: 10, color: "#0052FF", letterSpacing: 1, textTransform: "uppercase" }}>Business Suite</div>
          </div>
        </div>
        <h2 style={{ fontSize: 20, fontWeight: 600, marginBottom: 4 }}>{isNew ? "Create Account" : "Welcome back"}</h2>
        <p style={{ color: "#718096", fontSize: 13, marginBottom: 24 }}>{isNew ? "Register your business" : "Sign in to your dashboard"}</p>
        {error && <div style={{ background: "#FFF0F0", color: "#E53E3E", padding: "10px 14px", borderRadius: 8, fontSize: 13, marginBottom: 16 }}>{error}</div>}
        <form onSubmit={handle}>
          <div style={{ marginBottom: 14 }}>
            <label style={{ fontSize: 12, fontWeight: 500, color: "#4A5568", display: "block", marginBottom: 4 }}>Email</label>
            <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required
              style={{ width: "100%", padding: "10px 12px", border: "1px solid #E2E8F0", borderRadius: 8, fontSize: 14, boxSizing: "border-box" }} />
          </div>
          <div style={{ marginBottom: 24 }}>
            <label style={{ fontSize: 12, fontWeight: 500, color: "#4A5568", display: "block", marginBottom: 4 }}>Password</label>
            <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required
              style={{ width: "100%", padding: "10px 12px", border: "1px solid #E2E8F0", borderRadius: 8, fontSize: 14, boxSizing: "border-box" }} />
          </div>
          <button type="submit" disabled={loading}
            style={{ width: "100%", background: "#0052FF", color: "#fff", border: "none", borderRadius: 8, padding: "12px", fontSize: 14, fontWeight: 600, cursor: "pointer" }}>
            {loading ? "Please wait..." : isNew ? "Register" : "Sign In"}
          </button>
        </form>
        <p style={{ textAlign: "center", marginTop: 18, fontSize: 13, color: "#718096" }}>
          {isNew ? "Already have an account?" : "New here?"}{" "}
          <span onClick={() => setIsNew(!isNew)} style={{ color: "#0052FF", cursor: "pointer", fontWeight: 500 }}>
            {isNew ? "Sign In" : "Register"}
          </span>
        </p>
      </div>
    </div>
  );
}
