# Motobond Industries — Inventory Management System (MERN Stack)

A complete, production-ready MERN Stack Inventory Management System built for **Motobond Industries**, supporting 200+ automotive adhesive tape SKUs, multi-vendor procurement, unique roll-level identification, precision cut-to-length tracking, damaged stock exclusion, and real-time executive analytics.

---

## Table of Contents

1. [Project Overview](#project-overview)
2. [Technology Stack](#technology-stack)
3. [Key Features](#key-features)
4. [Folder Structure](#folder-structure)
5. [Prerequisites](#prerequisites)
6. [Installation & Environment Variables](#installation--environment-variables)
7. [Database Setup & Seeding (210+ Products)](#database-setup--seeding-210-products)
8. [Running Backend & Frontend](#running-backend--frontend)
9. [Running Automated Tests](#running-automated-tests)
10. [REST API Documentation](#rest-api-documentation)
11. [Deployment Guide (Vercel + Render + MongoDB Atlas)](#deployment-guide-vercel--render--mongodb-atlas)

---

## Project Overview

Motobond Industries distributes and converts over 200 types of industrial adhesive tapes for Tier 1 and Tier 2 automotive manufacturers. Employees cut specific lengths from master rolls for automotive branding, stickering, masking, wire harness wrapping, and NVH dampening, returning partially used rolls to inventory.

The platform provides three directly accessible experiences (no login credentials required per specification):

- **Public Corporate Website (`/`)**: Enterprise B2B showcase of Motobond Industries' automotive tape solutions, capabilities, categories, and a database-backed technical enquiry form.
- **Employee Portal (`/employee`)**: Floor operations workspace for searching products/SKUs, inspecting individual roll IDs, receiving new vendor stock batches, cutting tape rolls with atomic balance enforcement, and auditing transaction history.
- **Admin Portal (`/admin`)**: Executive dashboard with real-time KPIs, Recharts analytics, full Product CRUD & deactivation, Vendor directory & purchase history, Low-Stock & Zero-Stock alerts, and Purchase Order management.

---

## Technology Stack

### Frontend
- **React 18** + **Vite 6**
- **Tailwind CSS v4**
- **React Router DOM v6**
- **Axios**
- **Lucide React**
- **Recharts**
- **React Hot Toast**

### Backend & Database
- **Node.js** + **Express.js**
- **MongoDB** + **Mongoose 8**
- **Express Validator**, **Helmet**, **CORS**, **Morgan**, **Dotenv**
- **Node Test Runner (`node --test`)** + **Supertest** + **MongoMemoryReplSet** (for automated integration tests)

---

## Key Features

### Critical Inventory Business Logic
- **Individual Roll Traceability**: Every roll received receives a unique sequential ID (`ROLL00001`, `ROLL00002`, ...) linked to its Product, Vendor, and Purchase Order.
- **In-Place Cut-to-Length Updates**: Cutting `35m` from a `100m` roll updates the **same** roll document to `65m` remaining and keeps it in available inventory—never creating duplicate remainder rolls.
- **Atomic Over-Cut & Race Condition Protection**: Uses conditional atomic `findOneAndUpdate` (`status: 'available'`, `remainingLength >= cutLength`) wrapped in MongoDB transactions (when running on Atlas/Replica Set) so concurrent cuts cannot double-deduct stock or create negative lengths.
- **Depleted & Damaged Roll Handling**: Rolls reaching `0m` automatically transition to `depleted`. Damaged rolls are flagged `damaged`, excluded from available roll counts, usable metres, and inventory valuation, and logged via `damage` transactions.
- **Derived Totals From Source Records**: Product stock counts, usable metres, and inventory valuations are dynamically aggregated from the `Roll` collection rather than stored as drift-prone counters.

### Portals & SEO
- **No-Auth Direct Entry**: Both `/employee` and `/admin` are directly accessible from the landing page navbar and footer.
- **SEO & Performance**: Semantic HTML, Open Graph & Twitter metadata, dynamic route titles, `robots.txt`, `sitemap.xml`, lazy-loaded route bundles, and Google Analytics / Search Console environment hooks.

---

## Folder Structure

```text
motobond-inventory/
├── backend/
│   ├── config/
│   │   └── db.js                   # MongoDB connection & replica-set transaction helper
│   ├── controllers/                # Product, Roll, Vendor, Purchase, Transaction, Dashboard, Enquiry
│   ├── middleware/
│   │   ├── errorHandler.js         # Centralized Express error handling
│   │   └── validate.js             # express-validator middleware
│   ├── models/                     # Mongoose schemas (Product, Roll, Vendor, Purchase, Transaction, Counter, Enquiry)
│   ├── routes/                     # REST API route definitions
│   ├── seed/
│   │   └── seed.js                 # Seeds 210 products, 8 demo vendors, purchases, rolls, and transactions
│   ├── services/
│   │   ├── inventoryService.js     # Atomic purchase receipt, cutting, and roll adjustment logic
│   │   └── stockAggregation.js     # Live roll-level aggregation & valuation
│   ├── tests/
│   │   └── inventory.test.js       # End-to-end API & concurrency integration tests
│   ├── app.js                      # Express application instance
│   ├── server.js                   # HTTP server entrypoint
│   ├── .env.example
│   └── package.json
├── frontend/
│   ├── public/
│   │   ├── favicon.svg
│   │   ├── robots.txt
│   │   └── sitemap.xml
│   ├── src/
│   │   ├── components/             # BrandLogo, StatusBadge, Pagination, Modal, ConfirmDialog, Skeleton, EmptyState, SeoHead
│   │   ├── layouts/                # PortalLayout (Employee & Admin responsive shell)
│   │   ├── pages/
│   │   │   ├── public/             # LandingPage.jsx
│   │   │   ├── employee/           # EmployeeInventory, EmployeeReceiveStock, EmployeeCutTape, EmployeeHistory
│   │   │   └── admin/              # AdminDashboard, AdminProducts, AdminVendors, AdminLowStock, AdminPurchases
│   │   ├── services/
│   │   │   └── api.js              # Axios API client & domain helpers
│   │   ├── utils/
│   │   │   └── formatters.js       # Currency (INR), metres, and date formatting
│   │   ├── App.jsx
│   │   ├── index.css
│   │   └── main.jsx
│   ├── .env.example
│   ├── index.html
│   ├── vercel.json
│   └── package.json
├── render.yaml                     # Render deployment blueprint for backend API
├── AI_DOCUMENTATION.md             # AI tools & prompt engineering log
├── README.md
└── .gitignore
```

---

## Prerequisites

- **Node.js** v18+ (tested on Node v24.12.0)
- **npm** v9+
- **MongoDB** (MongoDB Atlas URI or local MongoDB Community Server)

---

## Installation & Environment Variables

### 1. Install Dependencies

```bash
cd backend
npm install

cd ../frontend
npm install
```

### 2. Configure Environment Variables

Create `backend/.env` from `backend/.env.example`:

```env
PORT=5000
NODE_ENV=development
MONGODB_URI=mongodb://127.0.0.1:27017/motobond_inventory
CLIENT_URL=http://localhost:5173
USE_IN_MEMORY_DB=false
```

> **Local Evaluation Tip:** If MongoDB is not installed locally and you want to demo the app immediately without setting up MongoDB Atlas, set `USE_IN_MEMORY_DB=true` in `backend/.env` (the backend will start an in-memory replica set, ignore `MONGODB_URI`, and auto-seed the 210 demonstration products on startup). For persistent storage, set `USE_IN_MEMORY_DB=false` and configure `MONGODB_URI` with MongoDB Atlas.

Create `frontend/.env` from `frontend/.env.example`:

```env
VITE_API_BASE_URL=http://localhost:5000/api
VITE_GA_MEASUREMENT_ID=
VITE_GSC_VERIFICATION=
```

---

## Database Setup & Seeding (210+ Products)

The seed script populates **210 distinct demonstration tape products**, **8 demonstration vendors** (clearly labeled as sample data), multi-vendor purchase batches, individual rolls (available, partially cut, depleted, and damaged), historical transactions across 14 days, and deliberate zero-stock & low-stock alerts.

Ensure `MONGODB_URI` is configured in `backend/.env`, then run:

```bash
cd backend
npm run seed
```

---

## Running Backend & Frontend

### Start the Backend API

```bash
cd backend
npm run dev
```

API runs at `http://localhost:5000` with health check at `http://localhost:5000/api/health`.

### Start the Frontend Web App

```bash
cd frontend
npm run dev
```

Frontend runs at `http://localhost:5173`:
- Public Website: `http://localhost:5173/`
- Employee Portal: `http://localhost:5173/employee`
- Admin Portal: `http://localhost:5173/admin`

### Production Build Verification

```bash
cd frontend
npm run build
```

---

## Running Automated Tests

The backend integration suite spins up an isolated `MongoMemoryReplSet` (with real MongoDB multi-document transactions enabled) and tests Product CRUD, duplicate SKU rejection, Purchase & Roll generation, 100m → 65m cutting, over-cut/zero/negative/depleted rejection, concurrent double-deduction prevention, damaged roll exclusion, 210-product seeding, and Dashboard KPI calculations:

```bash
cd backend
npm test
```

---

## REST API Documentation

Base URL: `/api`

### Health
| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/api/health` | Service and MongoDB connection status |

### Products
| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `POST` | `/api/products` | Create a new tape product (validates unique SKU) |
| `GET` | `/api/products` | List products with search, category, active/stock status filters, and pagination |
| `GET` | `/api/products/categories` | List distinct active tape categories |
| `GET` | `/api/products/:id` | Get product details, stock summary, rolls, and recent transactions |
| `PUT` | `/api/products/:id` | Update product specifications or pricing |
| `PATCH` | `/api/products/:id/deactivate` | Deactivate or reactivate product without losing roll/transaction history |

### Rolls & Cutting
| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/api/rolls` | List rolls with search (`rollId`, product name/SKU), product, and status filters |
| `GET` | `/api/rolls/:id` | Get roll details by Mongo ID or `rollId` (`ROLL00001`) + transaction history |
| `GET` | `/api/rolls/product/:productId` | List all rolls for a specific product with usable totals |
| `POST` | `/api/rolls/cut` | Atomically deduct `cutLength` from an available roll and log a `cut` transaction |
| `PATCH` | `/api/rolls/:id/adjust` | Mark roll as `damaged` (`action: "damage"`) or adjust remaining length (`action: "adjust"`) |

### Vendors
| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `POST` | `/api/vendors` | Create a vendor |
| `GET` | `/api/vendors` | List vendors with search and aggregated PO/spend metrics |
| `GET` | `/api/vendors/:id` | Get vendor profile, products supplied, and vendor-wise purchase history |
| `PUT` | `/api/vendors/:id` | Update vendor information |

### Purchases
| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `POST` | `/api/purchases` | Record a purchase, generate unique individual Roll documents, and log `stock_in` transactions |
| `GET` | `/api/purchases` | List purchases with search, `vendorId`, `productId`, and pagination |
| `GET` | `/api/purchases/:id` | Get purchase invoice details and all generated individual rolls |

### Transactions & Dashboard & Enquiries
| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/api/transactions` | List stock ledger transactions with search, type filter, sorting, and pagination |
| `GET` | `/api/transactions/:id` | Get transaction details |
| `GET` | `/api/dashboard/stats` | Real-time KPIs, 14-day movement trends, stock distribution, and category breakdown |
| `GET` | `/api/admin/dashboard` | Admin dashboard analytics endpoint (alias of `/api/dashboard/stats`) |
| `GET` | `/api/employee/inventory` | Employee inventory endpoint with roll counts and usable lengths |
| `GET` | `/api/dashboard/low-stock` | List products below `minimumStock`, separated into `zero_stock` and `low_stock` |
| `GET` | `/api/dashboard/recent-transactions` | Fetch latest transactions |
| `POST` | `/api/enquiries` | Persist B2B website enquiry from the landing page |

---

## Deployment Guide (Vercel + Render + MongoDB Atlas)

### 1. MongoDB Atlas
1. Create a free M0 cluster on [MongoDB Atlas](https://www.mongodb.com/atlas).
2. Create a database user and whitelist deployment IPs (or `0.0.0.0/0` for Render dynamic IPs).
3. Copy the connection string: `mongodb+srv://<user>:<password>@<cluster>.mongodb.net/motobond_inventory?retryWrites=true&w=majority`.
4. Seed the Atlas database once from your terminal by pointing `backend/.env` `MONGODB_URI` to Atlas and running `npm run seed`.

### 2. Backend on Render
1. Push the repository to GitHub.
2. Create a new **Web Service** on [Render](https://render.com/) (or use the included `render.yaml` Blueprint).
   - **Root Directory**: `backend`
   - **Build Command**: `npm install --omit=dev`
   - **Start Command**: `npm start`
   - **Health Check Path**: `/api/health`
3. Add Environment Variables:
   - `NODE_ENV=production`
   - `USE_IN_MEMORY_DB=false`
   - `MONGODB_URI=<your-atlas-connection-string>`
   - `CLIENT_URL=https://<your-vercel-app>.vercel.app`

### 3. Frontend on Vercel
1. Import the GitHub repository into [Vercel](https://vercel.com/).
   - **Root Directory**: `frontend`
   - **Framework Preset**: `Vite`
   - **Build Command**: `npm run build`
   - **Output Directory**: `dist`
2. `frontend/vercel.json` is already included to rewrite client-side routes (`/employee`, `/admin`) cleanly to `index.html`.
3. Add Environment Variable:
   - `VITE_API_BASE_URL=https://<your-render-service>.onrender.com/api`
4. Deploy and verify `https://<your-vercel-app>.vercel.app` connects to the live Render API.
