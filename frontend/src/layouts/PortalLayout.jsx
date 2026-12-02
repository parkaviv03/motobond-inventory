import React, { useState } from 'react';
import { Link, NavLink, Outlet } from 'react-router-dom';
import {
  Menu,
  X,
  ArrowUpRight,
  Building2,
  ShieldCheck,
  HardHat,
} from 'lucide-react';
import BrandLogo from '../components/BrandLogo';

export default function PortalLayout({
  portalType = 'employee',
  navItems = [],
  title = 'Workspace',
}) {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const isAdmin = portalType === 'admin';
  const badgeLabel = isAdmin ? 'Admin Portal' : 'Employee Portal';
  const altPortalPath = isAdmin ? '/employee' : '/admin';
  const altPortalLabel = isAdmin ? 'Switch to Employee Portal' : 'Switch to Admin Portal';

  const SidebarContent = () => (
    <div className="flex h-full flex-col bg-[#0B192C] text-slate-200">
      <div className="flex h-16 items-center justify-between border-b border-white/10 px-5">
        <Link to="/" onClick={() => setSidebarOpen(false)}>
          <BrandLogo dark subtitle={badgeLabel} />
        </Link>
        <button
          type="button"
          onClick={() => setSidebarOpen(false)}
          className="lg:hidden rounded-lg p-1.5 text-slate-400 hover:bg-white/10 hover:text-white"
          aria-label="Close sidebar"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      <div className="px-4 pt-5 pb-2">
        <div className="flex items-center gap-2 rounded-lg bg-white/5 px-3 py-2 text-xs text-slate-300 ring-1 ring-white/10">
          {isAdmin ? (
            <ShieldCheck className="h-4 w-4 text-blue-400 shrink-0" />
          ) : (
            <HardHat className="h-4 w-4 text-amber-400 shrink-0" />
          )}
          <span className="truncate font-medium">
            {isAdmin ? 'Operations & Analytics Console' : 'Floor & Roll Operations'}
          </span>
        </div>
      </div>

      <nav className="flex-1 space-y-1 px-3 py-3 overflow-y-auto">
        {navItems.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              onClick={() => setSidebarOpen(false)}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-lg px-3.5 py-2.5 text-sm font-medium transition-colors ${
                  isActive
                    ? 'bg-blue-600 text-white shadow-sm'
                    : 'text-slate-300 hover:bg-white/8 hover:text-white'
                }`
              }
            >
              <Icon className="h-4 w-4 shrink-0" />
              <span>{item.label}</span>
            </NavLink>
          );
        })}
      </nav>

      <div className="border-t border-white/10 p-4 space-y-2">
        <Link
          to={altPortalPath}
          onClick={() => setSidebarOpen(false)}
          className="flex items-center justify-between rounded-lg bg-white/5 px-3.5 py-2.5 text-xs font-medium text-slate-200 hover:bg-white/10 transition"
        >
          <span>{altPortalLabel}</span>
          <ArrowUpRight className="h-4 w-4 text-slate-400" />
        </Link>
        <Link
          to="/"
          onClick={() => setSidebarOpen(false)}
          className="flex items-center justify-between rounded-lg px-3.5 py-2 text-xs font-medium text-slate-400 hover:bg-white/5 hover:text-slate-200 transition"
        >
          <span className="inline-flex items-center gap-2">
            <Building2 className="h-3.5 w-3.5" />
            Company Website
          </span>
          <ArrowUpRight className="h-3.5 w-3.5" />
        </Link>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-slate-50 flex">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:block w-64 shrink-0 border-r border-slate-200">
        <div className="sticky top-0 h-screen">
          <SidebarContent />
        </div>
      </aside>

      {/* Mobile Sidebar Drawer */}
      {sidebarOpen ? (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-slate-950/60 backdrop-blur-[1px]"
            onClick={() => setSidebarOpen(false)}
          />
          <aside className="relative z-10 w-72 max-w-[85vw] h-full shadow-2xl">
            <SidebarContent />
          </aside>
        </div>
      ) : null}

      {/* Main Content */}
      <div className="flex-1 min-w-0 flex flex-col">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-slate-200 bg-white/95 backdrop-blur px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden rounded-lg border border-slate-200 p-2 text-slate-600 hover:bg-slate-100"
              aria-label="Open menu"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-wider text-blue-600">
                Motobond Industries • {badgeLabel}
              </p>
              <h1 className="text-base sm:text-lg font-bold text-slate-900 leading-tight">
                {title}
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            <Link
              to={altPortalPath}
              className="hidden sm:inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100 transition"
            >
              {isAdmin ? 'Employee Portal' : 'Admin Portal'}
              <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
            <Link
              to="/"
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#0B192C] px-3 py-1.5 text-xs font-semibold text-white hover:bg-slate-800 transition"
            >
              Public Site
            </Link>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-[1440px] w-full mx-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
