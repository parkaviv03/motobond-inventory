import React, { Suspense, lazy } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import {
  Layers,
  PackagePlus,
  Scissors,
  History,
  LayoutDashboard,
  Package,
  Users,
  AlertTriangle,
  ShoppingCart,
} from 'lucide-react';
import PortalLayout from './layouts/PortalLayout';

const LandingPage = lazy(() => import('./pages/public/LandingPage'));
const EmployeeInventory = lazy(() => import('./pages/employee/EmployeeInventory'));
const EmployeeReceiveStock = lazy(() => import('./pages/employee/EmployeeReceiveStock'));
const EmployeeCutTape = lazy(() => import('./pages/employee/EmployeeCutTape'));
const EmployeeHistory = lazy(() => import('./pages/employee/EmployeeHistory'));

const AdminDashboard = lazy(() => import('./pages/admin/AdminDashboard'));
const AdminProducts = lazy(() => import('./pages/admin/AdminProducts'));
const AdminVendors = lazy(() => import('./pages/admin/AdminVendors'));
const AdminLowStock = lazy(() => import('./pages/admin/AdminLowStock'));
const AdminPurchases = lazy(() => import('./pages/admin/AdminPurchases'));

const EMPLOYEE_NAV = [
  { to: '/employee', label: 'Inventory View', icon: Layers, end: true },
  { to: '/employee/receive', label: 'Add New Stock', icon: PackagePlus },
  { to: '/employee/cut', label: 'Tape Cutting', icon: Scissors },
  { to: '/employee/history', label: 'Stock History', icon: History },
];

const ADMIN_NAV = [
  { to: '/admin', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/admin/products', label: 'Product Management', icon: Package },
  { to: '/admin/vendors', label: 'Vendor Management', icon: Users },
  { to: '/admin/low-stock', label: 'Low-Stock Alerts', icon: AlertTriangle },
  { to: '/admin/purchases', label: 'Purchase Management', icon: ShoppingCart },
];

function PageLoader() {
  return (
    <div className="flex min-h-[60vh] items-center justify-center">
      <div className="flex items-center gap-3 text-sm font-medium text-slate-600">
        <span className="h-5 w-5 animate-spin rounded-full border-2 border-slate-300 border-t-[#0B192C]" />
        Loading Motobond Workspace...
      </div>
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <Toaster
        position="top-right"
        toastOptions={{
          duration: 4000,
          style: {
            borderRadius: '10px',
            background: '#0B192C',
            color: '#F8FAFC',
            fontSize: '13px',
          },
        }}
      />
      <Suspense fallback={<PageLoader />}>
        <Routes>
          {/* Public Corporate Website */}
          <Route path="/" element={<LandingPage />} />

          {/* Employee Portal (Direct Access - No Login Required) */}
          <Route
            path="/employee"
            element={
              <PortalLayout
                portalType="employee"
                navItems={EMPLOYEE_NAV}
                title="Floor Inventory Operations"
              />
            }
          >
            <Route index element={<EmployeeInventory />} />
            <Route path="receive" element={<EmployeeReceiveStock />} />
            <Route path="cut" element={<EmployeeCutTape />} />
            <Route path="history" element={<EmployeeHistory />} />
          </Route>

          {/* Admin Portal (Direct Access - No Login Required) */}
          <Route
            path="/admin"
            element={
              <PortalLayout
                portalType="admin"
                navItems={ADMIN_NAV}
                title="Administrative Control Center"
              />
            }
          >
            <Route index element={<AdminDashboard />} />
            <Route path="products" element={<AdminProducts />} />
            <Route path="vendors" element={<AdminVendors />} />
            <Route path="low-stock" element={<AdminLowStock />} />
            <Route path="purchases" element={<AdminPurchases />} />
          </Route>

          {/* Fallback */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Suspense>
    </BrowserRouter>
  );
}
