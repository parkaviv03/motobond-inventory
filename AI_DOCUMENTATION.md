# AI Tools & Prompt Engineering Documentation
## Motobond Industries – Inventory Management System

This document summarizes the AI tools, architectural prompts, and verification workflows used to design, implement, test, and prepare the Motobond Industries MERN Inventory Management System.

---

## 1. AI Tooling Used

- **Antigravity AI Coding Agent (Google DeepMind)**: Used for full-stack system architecture, Mongoose schema design, atomic transaction logic, React + Tailwind CSS UI/UX implementation, seed data generation, automated test suite authoring, and build verification.

---

## 2. Structured Prompting Strategy

Development was decomposed into targeted engineering phases to keep token usage efficient and ensure strict adherence to the PRD business rules:

### Phase 1 — Database Schema & Concurrency Architecture
- **Objective**: Design normalized MongoDB collections (`Product`, `Roll`, `Vendor`, `Purchase`, `Transaction`, `Counter`, `Enquiry`) where inventory totals are never stored as independent mutable numbers.
- **Prompt Focus**:
  - Require unique `rollId` per physical roll and atomic sequence reservation via a `Counter` collection.
  - Enforce atomic conditional `findOneAndUpdate` (`status: 'available'`, `remainingLength: { $gte: cutLength }`) inside MongoDB replica-set transactions (with graceful standalone fallback) so two concurrent floor cuts cannot double-deduct stock.

### Phase 2 — REST API & Business Rule Validation
- **Objective**: Build Express controllers, routes, `express-validator` schemas, and centralized error handling.
- **Key Guardrails**:
  - Reject cutting lengths `<= 0` or exceeding `remainingLength`.
  - Automatically transition a roll to `depleted` when `remainingLength` reaches `0`.
  - Exclude `damaged` and `depleted` rolls from available roll counts, total available metres, and usable inventory valuation.
  - Use soft deactivation (`isActive: false`) on products instead of destructive deletion.

### Phase 3 — Frontend Portals & Industrial B2B UI
- **Objective**: Create an enterprise B2B landing page at `/` plus directly accessible `/employee` and `/admin` portals without login barriers.
- **Design System**: Navy (`#0B192C`), charcoal/slate surfaces, crisp white cards, monospace identifiers (`rollId`, `sku`, `transactionId`), Recharts visualizations, responsive drawers/tables, loading skeletons, confirmation dialogs, and toast notifications.

### Phase 4 — 210-Product Seed Data & End-to-End Testing
- **Objective**: Generate realistic automotive tape demonstration data (210 SKUs, 8 sample vendors, purchase orders, partial cuts, depleted & damaged rolls, zero-stock & low-stock alerts) and verify every critical rule with automated `node --test` + `supertest` integration tests.

---

## 3. Verification & Quality Assurance

Every generated module was verified against the live codebase:
1. **Frontend Build Check**: `npm run build` via Vite to verify zero bundle/JSX/CSS errors and proper route code-splitting.
2. **Backend Integration Tests**: Executed against a real `MongoMemoryReplSet` validating:
   - Product creation, duplicate SKU rejection (`409`), editing, and deactivation.
   - Receiving 5 × 100m rolls (`500m` total) and creating 5 unique Roll IDs.
   - Cutting `35m` from a `100m` roll (`65m` remaining on the same roll).
   - Rejecting over-cuts, zero/negative cuts, depleted roll cuts, and concurrent double-cuts.
   - Marking a roll as `damaged`, excluding it from available inventory, and recording a `damage` transaction.
   - Seeding 210 products and verifying real MongoDB dashboard KPIs and low-stock/zero-stock counts.
