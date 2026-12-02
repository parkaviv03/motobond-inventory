# Final College Submission — Motobond Industries

**Project Name:** Motobond Industries – Inventory Management System

**Frontend URL:** Pending Vercel deployment (not yet deployed — requires your Vercel account)

**Employee Portal:** Pending Vercel deployment (`/employee` route)

**Admin Portal:** Pending Vercel deployment (`/admin` route)

**Backend Health:** Pending Render deployment (`/api/health` route)

**Source Code:** Local repository initialized (`d:\motobond-inventory`); pending push to your GitHub repository

**Technology Stack:**
- React.js (Vite 6, React Router DOM, Recharts, Lucide React, Axios, React Hot Toast)
- Node.js
- Express.js
- MongoDB (Mongoose 8, Replica-Set Transactions & Atomic Conditional Updates)
- Tailwind CSS v4

**Project Status:** MongoDB Atlas connected & seeded (210 products, 8 vendors, 616 rolls, 912 transactions); Render & Vercel deployment pending (requires your GitHub/Render/Vercel accounts).

---

## Verified Local Capabilities & Test Results

- **Backend Startup (`node server.js`)**: Verified with `USE_IN_MEMORY_DB=true` (automatically starts an in-memory MongoDB replica set with transactions enabled and auto-seeds 210 products, 8 vendors, 616 rolls, and 912 transactions, even when `MONGODB_URI` is also present in `.env`).
- **Health Endpoint (`GET /api/health`)**: Verified returning HTTP `200`, `database: "connected"`, `transactionsSupported: true`.
- **Automated Integration Tests (`cd backend && npm test`)**: **9/9 tests passed** against a MongoDB replica set:
  - Product CRUD, duplicate SKU rejection (`409`), editing, and deactivation.
  - Vendor CRUD & vendor-wise purchase history.
  - Receiving 5 rolls × 100m = 500m with unique Roll ID generation.
  - Cutting 35m from a 100m roll -> 65m remaining on the same roll.
  - Rejecting over-cuts, zero/negative cuts, depleted-roll cuts, and concurrent double-deductions.
  - Marking rolls damaged, excluding damaged stock from available inventory, and logging damage transactions.
  - Seeding 210+ products and verifying real-time dashboard KPIs and low-stock / zero-stock alerts.
- **Frontend Production Build (`cd frontend && npm run build`)**: Passed cleanly via Vite 6.

---

## Major Project Features

1. **Company Landing Page (`/`)**: 12-section B2B industrial corporate website for Motobond Industries with direct portal entry points, tape categories, SEO (`robots.txt`, `sitemap.xml`, Open Graph metadata), and a MongoDB-backed technical enquiry form (`POST /api/enquiries`).
2. **Employee Portal (`/employee` — no login required)**:
   - Inventory View with name/SKU search, category/stock filters, and individual roll inspection.
   - Stock Receiving (`POST /api/purchases`) generating unique Roll IDs (`ROLL00001+`) and `stock_in` transactions.
   - Tape Cutting Bench (`POST /api/rolls/cut`) with live remaining-length calculation, Quick Roll ID lookup, atomic over-cut prevention, and damaged roll reporting.
   - Stock History ledger (`GET /api/transactions`) with search, type filter, sorting, and pagination.
3. **Admin Portal (`/admin` — no login required)**:
   - Executive Dashboard with 6 live MongoDB KPIs, 14-day stock movement chart, inventory health & roll distribution chart, category breakdown chart, and low-stock notification panel.
   - Product Management (CRUD, duplicate SKU check, safe deactivation).
   - Vendor Management (multi-vendor profiles, products supplied, vendor-wise purchase history).
   - Low-Stock Alerts console distinguishing zero-stock and low-stock products with threshold editor.
   - Purchase Management with vendor/product filtering and roll-batch inspection.

---

## Documentation References

- Setup, API docs, and deployment steps: [README.md](README.md)
- AI tools and prompt engineering log: [AI_DOCUMENTATION.md](AI_DOCUMENTATION.md)
