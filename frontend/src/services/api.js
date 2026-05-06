// src/services/api.js
import axios from "axios";
import { auth } from "../firebase";

const api = axios.create({
  baseURL: process.env.REACT_APP_API_URL || "http://localhost:5000/api",
});

api.interceptors.request.use(async (config) => {
  const user = auth.currentUser;
  if (user) {
    const token = await user.getIdToken();
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Payments
export const getPayments   = ()         => api.get("/payments");
export const createPayment = (data)     => api.post("/payments", data);

// Invoices
export const getInvoices   = ()         => api.get("/invoices");
export const createInvoice = (data)     => api.post("/invoices", data);
export const updateInvoice = (id, data) => api.patch(`/invoices/${id}/status`, data);

// Credit
export const getCreditLine         = ()     => api.get("/credit");
export const applyCreditLine       = (data) => api.post("/credit/apply", data);
export const drawFunds             = (amt)  => api.post("/credit/draw", { amount: amt });
export const repayCredit           = (amt)  => api.post("/credit/repay", { amount: amt });
export const getCreditTransactions = ()     => api.get("/credit/transactions");

// Payroll
export const getPayroll = ()     => api.get("/payroll");
export const runPayroll = (data) => api.post("/payroll/run", data);

// Inventory
export const getInventory    = ()         => api.get("/inventory");
export const addInventory    = (data)     => api.post("/inventory", data);
export const updateInventory = (id, data) => api.patch(`/inventory/${id}`, data);
export const deleteInventory = (id)       => api.delete(`/inventory/${id}`);

// Employees
export const getEmployees   = ()         => api.get("/employees");
export const addEmployee    = (data)     => api.post("/employees", data);
export const updateEmployee = (id, data) => api.patch(`/employees/${id}`, data);

// SUPERADMIN
export const getSAFeeConfig       = ()     => api.get("/superadmin/fee-config");
export const updateSAFeeConfig    = (data) => api.post("/superadmin/fee-config", data);
export const getSARestaurants     = ()     => api.get("/superadmin/restaurants");
export const createSARestaurant   = (data) => api.post("/superadmin/restaurants", data);
export const updateSARestaurant   = (id, data) => api.patch(`/superadmin/restaurants/${id}`, data);
export const suspendSARestaurant  = (id)   => api.delete(`/superadmin/restaurants/${id}`);
export const getSARevenue         = ()     => api.get("/superadmin/revenue");
export const getSAUsers           = ()     => api.get("/superadmin/users");

// RESTAURANT (Admin + Client)
export const getMenu             = ()         => api.get("/restaurant/menu");
export const getAllMenu           = ()         => api.get("/restaurant/menu/all");
export const addMenuItem         = (data)     => api.post("/restaurant/menu", data);
export const updateMenuItem      = (id, data) => api.patch(`/restaurant/menu/${id}`, data);
export const deleteMenuItem      = (id)       => api.delete(`/restaurant/menu/${id}`);
export const getTables           = ()         => api.get("/restaurant/tables");
export const addTable            = (data)     => api.post("/restaurant/tables", data);
export const placeOrder          = (data)     => api.post("/restaurant/orders", data);
export const getOrders           = (params)   => api.get("/restaurant/orders", { params });
export const getTodayOrders      = ()         => api.get("/restaurant/orders/today");
export const updateOrderStatus   = (id, s)    => api.patch(`/restaurant/orders/${id}/status`, { status: s });
export const markCODPaid         = (id)       => api.patch(`/restaurant/orders/${id}/mark-cash-paid`);
export const getStaff            = ()         => api.get("/restaurant/staff");
export const addStaff            = (data)     => api.post("/restaurant/staff", data);
export const getRestaurantStats  = ()         => api.get("/restaurant/stats");

export default api;
