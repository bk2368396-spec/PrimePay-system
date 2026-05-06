// src/App.js — Role-based routing: superadmin | admin | client
import React from "react";
import { BrowserRouter, Routes, Route, Navigate, NavLink, useNavigate } from "react-router-dom";
import { AuthProvider, useAuth } from "./context/AuthContext";
import SuperAdminDashboard from "./pages/superadmin/SuperAdminDashboard";
import AdminDashboard from "./pages/admin/AdminDashboard";
import MenuManager    from "./pages/admin/MenuManager";
import StaffManager   from "./pages/admin/StaffManager";
import RestaurantPOS  from "./pages/restaurant/RestaurantPOS";
import Login      from "./pages/Login";
import Payments   from "./pages/Payments";
import Invoices   from "./pages/Invoices";
import CreditLine from "./pages/CreditLine";
import Payroll    from "./pages/Payroll";
import Inventory  from "./pages/Inventory";
import Employees  from "./pages/Employees";

// Protected Route Fix: Checks both small and capital cases for safety
function ProtectedRoute({ children, roles }) {
  const { user, role, loading } = useAuth();
  if (loading) return null;
  if (!user) return <Navigate to="/login" />;
  
  const userRole = role?.toLowerCase();
  if (!userRole) return <Navigate to="/no-role" />;
  const allowedRoles = roles.map(r => r.toLowerCase());

  if (roles && !allowedRoles.includes(userRole) && userRole !== "superadmin") {
    return <Navigate to="/" />;
  }
  return children;
}

function RoleRouter() {
  const { user, role, loading } = useAuth();
  if (loading) return <div style={{display:"flex",alignItems:"center",justifyContent:"center",height:"100vh",color:"#718096"}}>Loading...</div>;
  if (!user) return <Navigate to="/login" />;
  
  const userRole = role?.toLowerCase();
  if (!userRole) return <Navigate to="/no-role" />;
  if (userRole === "superadmin") return <Navigate to="/sa" />;
  if (userRole === "admin")      return <Navigate to="/admin" />;
  if (userRole === "client")     return <Navigate to="/pos" />;
  
  return <Navigate to="/no-role" />;
}

function NoRolePage() {
  const { user, role, logout } = useAuth();
  const navigate = useNavigate();

  return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 24, background: '#F8FAFC' }}>
      <div style={{ maxWidth: 520, width: '100%', background: '#ffffff', borderRadius: 20, padding: 32, boxShadow: '0 20px 60px rgba(15, 23, 42, 0.08)' }}>
        <h1 style={{ marginBottom: 12, fontSize: 24, color: '#111827' }}>Account role not assigned</h1>
        <p style={{ marginBottom: 24, color: '#4B5563', lineHeight: 1.7 }}>
          We could sign you in successfully, but your account does not have a role configured yet in Firestore.
          Please contact your administrator to assign the correct role for <strong>{user?.email}</strong>.
        </p>
        <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
          <button onClick={() => navigate('/login')} style={{ background: '#2563EB', color: '#fff', border: 'none', borderRadius: 10, padding: '12px 18px', cursor: 'pointer' }}>
            Return to Login
          </button>
          <button onClick={async () => { await logout(); navigate('/login'); }} style={{ background: '#E5E7EB', color: '#111827', border: 'none', borderRadius: 10, padding: '12px 18px', cursor: 'pointer' }}>
            Sign Out
          </button>
        </div>
      </div>
    </div>
  );
}

function SALayout() {
  const { logout, user } = useAuth();
  const nav = useNavigate();
  const items = [
    {to:"/sa",l:"Dashboard",i:"⊞"},
    {to:"/sa/rests",l:"Restaurants",i:"🏪"},
    {to:"/sa/rev",l:"Revenue",i:"📊"},
    {to:"/sa/fees",l:"Fee Config",i:"💰"}
  ];

  return (
    <div style={{display:"flex",height:"100vh"}}>
      <aside style={{width:210,background:"#0D1B2A",display:"flex",flexDirection:"column"}}>
        <div style={{padding:"18px 18px 14px",borderBottom:"1px solid rgba(255,255,255,0.08)",display:"flex",alignItems:"center",gap:8}}>
          <div style={{width:30,height:30,background:"#7C3AED",borderRadius:7,display:"flex",alignItems:"center",justifyContent:"center",fontSize:14,color:"#fff"}}>👑</div>
          <div>
            <div style={{color:"#fff",fontWeight:700,fontSize:14}}>PrimePay</div>
            <div style={{color:"#A78BFA",fontSize:9,letterSpacing:1,textTransform:"uppercase"}}>SuperAdmin</div>
          </div>
        </div>
        <nav style={{flex:1,padding:"12px 10px"}}>
          {items.map(it=>(
            <NavLink key={it.to} to={it.to} end={it.to==="/sa"} style={({isActive})=>({
              display:"flex",alignItems:"center",gap:10,padding:"9px 10px",borderRadius:8,marginBottom:2,textDecoration:"none",fontSize:13,
              background:isActive?"#7C3AED":"transparent",color:isActive?"#fff":"rgba(255,255,255,0.55)"
            })}>
              <span>{it.i}</span>{it.l}
            </NavLink>
          ))}
        </nav>
        <div style={{padding:12,borderTop:"1px solid rgba(255,255,255,0.08)"}}>
          <div style={{fontSize:11,color:"rgba(255,255,255,0.4)",marginBottom:8,padding:"0 8px"}}>{user?.email}</div>
          <button onClick={async()=>{await logout();nav("/login");}} style={{width:"100%",padding:"8px",background:"rgba(255,255,255,0.06)",border:"none",borderRadius:7,color:"rgba(255,255,255,0.5)",fontSize:12,cursor:"pointer"}}>Sign out</button>
        </div>
      </aside>
      <main style={{flex:1,overflowY:"auto",background:"#F4F6FB"}}>
        <Routes>
          <Route index element={<SuperAdminDashboard defaultTab="dashboard" />} />
          <Route path="rests" element={<SuperAdminDashboard defaultTab="restaurants" />} />
          <Route path="rev"   element={<SuperAdminDashboard defaultTab="revenue" />} />
          <Route path="fees"  element={<SuperAdminDashboard defaultTab="fees" />} />
        </Routes>
      </main>
    </div>
  );
}

function AdminLayout() {
  const { logout, user, profile } = useAuth();
  const nav = useNavigate();
  const sections = {
    Restaurant: [{to:"/admin",l:"Dashboard",i:"⊞"},{to:"/admin/menu",l:"Menu",i:"🍽️"},{to:"/admin/staff",l:"Staff",i:"👥"},{to:"/admin/pos",l:"POS",i:"🛒"}],
    Finance:    [{to:"/payments",l:"Payments",i:"💳"},{to:"/invoices",l:"Invoices",i:"📄"},{to:"/credit",l:"Credit",i:"🏦"},{to:"/payroll",l:"Payroll",i:"💵"}],
  };
  return (
    <div style={{display:"flex",height:"100vh"}}>
      <aside style={{width:210,background:"#0D1B2A",display:"flex",flexDirection:"column"}}>
        <div style={{padding:"18px 18px 14px",borderBottom:"1px solid rgba(255,255,255,0.08)",display:"flex",alignItems:"center",gap:8}}>
          <div style={{width:30,height:30,background:"#0052FF",borderRadius:7,display:"flex",alignItems:"center",justifyContent:"center",fontSize:12,fontWeight:700,color:"#fff"}}>PP</div>
          <div><div style={{color:"#fff",fontWeight:700,fontSize:13}}>{profile?.name||"Restaurant"}</div><div style={{color:"#60A5FA",fontSize:9,letterSpacing:1,textTransform:"uppercase"}}>Admin</div></div>
        </div>
        <nav style={{flex:1,padding:"10px 10px",overflowY:"auto"}}>
          {Object.entries(sections).map(([sec,items])=>(
            <div key={sec}>
              <div style={{fontSize:10,letterSpacing:"1px",textTransform:"uppercase",color:"rgba(255,255,255,0.3)",padding:"10px 8px 4px"}}>{sec}</div>
              {items.map(it=><NavLink key={it.to} to={it.to} end={it.to==="/admin"} style={({isActive})=>({display:"flex",alignItems:"center",gap:10,padding:"8px 10px",borderRadius:8,marginBottom:2,textDecoration:"none",fontSize:13,background:isActive?"#0052FF":"transparent",color:isActive?"#fff":"rgba(255,255,255,0.55)"})}><span>{it.i}</span>{it.l}</NavLink>)}
            </div>
          ))}
        </nav>
        <div style={{padding:12,borderTop:"1px solid rgba(255,255,255,0.08)"}}>
          <div style={{fontSize:11,color:"rgba(255,255,255,0.4)",marginBottom:8,padding:"0 8px"}}>{user?.email}</div>
          <button onClick={async()=>{await logout();nav("/login");}} style={{width:"100%",padding:"8px",background:"rgba(255,255,255,0.06)",border:"none",borderRadius:7,color:"rgba(255,255,255,0.5)",fontSize:12,cursor:"pointer"}}>Sign out</button>
        </div>
      </aside>
      <main style={{flex:1,overflowY:"auto",background:"#F4F6FB"}}>
        <Routes>
          <Route index   element={<AdminDashboard />} />
          <Route path="menu"  element={<MenuManager />} />
          <Route path="staff" element={<StaffManager />} />
          <Route path="pos"   element={<RestaurantPOS />} />
        </Routes>
      </main>
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/" element={<RoleRouter />} />
          <Route path="/no-role" element={<NoRolePage />} />
          
          {/* Main Routes */}
          <Route path="/sa/*"      element={<ProtectedRoute roles={["superadmin"]}><SALayout /></ProtectedRoute>} />
          <Route path="/admin/*"   element={<ProtectedRoute roles={["admin"]}><AdminLayout /></ProtectedRoute>} />
          
          {/* Standalone Admin Routes */}
          <Route path="/payments"  element={<ProtectedRoute roles={["admin"]}><Payments /></ProtectedRoute>} />
          <Route path="/invoices"  element={<ProtectedRoute roles={["admin"]}><Invoices /></ProtectedRoute>} />
          <Route path="/credit"    element={<ProtectedRoute roles={["admin"]}><CreditLine /></ProtectedRoute>} />
          <Route path="/payroll"   element={<ProtectedRoute roles={["admin"]}><Payroll /></ProtectedRoute>} />
          <Route path="/inventory" element={<ProtectedRoute roles={["admin"]}><Inventory /></ProtectedRoute>} />
          <Route path="/employees" element={<ProtectedRoute roles={["admin"]}><Employees /></ProtectedRoute>} />
          <Route path="/pos"       element={<ProtectedRoute roles={["client"]}><RestaurantPOS /></ProtectedRoute>} />
          
          {/* Catch-all redirect */}
          <Route path="*" element={<Navigate to="/" />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}