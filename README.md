# PrimePay — Business Suite

Full-stack fintech app: React frontend + Node.js/Express backend + Firebase (Auth + Firestore)

## Features
- Dashboard with live stats
- Payments management
- Invoice creation & tracking
- **Credit Line** — apply, draw, repay, transaction history
- Payroll runner
- POS (Point of Sale)
- Inventory management
- Employee management

---

## Setup — Step by Step

### 1. Firebase Project
1. Go to https://console.firebase.google.com → Create project → "primepay"
2. Enable **Authentication** → Email/Password
3. Enable **Firestore Database** → Start in test mode
4. Go to **Project Settings → Service Accounts** → Generate new private key → save as `backend/config/serviceAccountKey.json`
5. Go to **Project Settings → General → Your apps → Add Web App** → copy config values

### 2. Backend Setup
```bash
cd backend
cp .env.example .env
npm install
node server.js
# Runs on http://localhost:5000
```

Make sure `backend/config/serviceAccountKey.json` is in place (downloaded from Firebase).

### 3. Frontend Setup
```bash
cd frontend
cp .env.example .env
# Fill in .env with Firebase config values from step 1
npm install
npm start
# Runs on http://localhost:3000
```

---

## Project Structure

```
primepay/
├── firebase.js                     ← Shared Firebase client config (reference)
├── backend/
│   ├── server.js                   ← Express app entry
│   ├── .env.example
│   ├── config/
│   │   ├── firebase.js             ← Firebase Admin SDK init
│   │   └── serviceAccountKey.json  ← !! Add this from Firebase Console
│   ├── middleware/
│   │   └── auth.js                 ← Firebase token verification
│   └── routes/
│       ├── payments.js
│       ├── invoices.js
│       ├── credit.js               ← Core credit line feature
│       ├── payroll.js
│       ├── pos.js
│       ├── inventory.js
│       └── employees.js
└── frontend/
    ├── .env.example
    └── src/
        ├── App.js                  ← Routes
        ├── firebase.js             ← Firebase client init
        ├── context/
        │   └── AuthContext.js      ← Auth state management
        ├── services/
        │   └── api.js              ← All API calls with auto token
        ├── components/
        │   └── Layout.js           ← Sidebar + navigation
        └── pages/
            ├── Login.js
            ├── Dashboard.js
            ├── Payments.js
            ├── Invoices.js
            ├── CreditLine.js       ← Full credit line UI
            ├── Payroll.js
            ├── POS.js
            ├── Inventory.js
            └── Employees.js
```

---

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | /health | Health check |
| GET | /api/payments | List payments |
| POST | /api/payments | Create payment |
| GET | /api/invoices | List invoices |
| POST | /api/invoices | Create invoice |
| GET | /api/credit | Get credit line |
| POST | /api/credit/apply | Apply for credit |
| POST | /api/credit/draw | Draw funds |
| POST | /api/credit/repay | Repay credit |
| GET | /api/credit/transactions | Credit history |
| GET | /api/payroll | List payroll records |
| POST | /api/payroll/run | Run payroll |
| POST | /api/pos/sale | Process POS sale |
| GET | /api/pos/today | Today's POS summary |
| GET | /api/inventory | List inventory |
| POST | /api/inventory | Add item |
| GET | /api/employees | List employees |
| POST | /api/employees | Add employee |

All `/api/*` routes require `Authorization: Bearer <Firebase_ID_Token>` header.

---

## Firestore Collections
- `payments` — payment records
- `invoices` — invoice records
- `creditLines` — one doc per business (keyed by Firebase UID)
- `creditTransactions` — draw/repay history
- `payroll` — payroll run records
- `posSales` — POS transactions
- `inventory` — product/item records
- `employees` — employee records
