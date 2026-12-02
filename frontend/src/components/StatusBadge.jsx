import React from 'react';

const STATUS_STYLES = {
  available: 'bg-emerald-50 text-emerald-700 ring-emerald-600/20',
  in_stock: 'bg-emerald-50 text-emerald-700 ring-emerald-600/20',
  active: 'bg-emerald-50 text-emerald-700 ring-emerald-600/20',
  low_stock: 'bg-amber-50 text-amber-800 ring-amber-600/25',
  zero_stock: 'bg-rose-50 text-rose-700 ring-rose-600/25',
  depleted: 'bg-slate-100 text-slate-600 ring-slate-500/20',
  inactive: 'bg-slate-100 text-slate-600 ring-slate-500/20',
  damaged: 'bg-rose-50 text-rose-700 ring-rose-600/25',
  stock_in: 'bg-emerald-50 text-emerald-700 ring-emerald-600/20',
  cut: 'bg-blue-50 text-blue-700 ring-blue-600/20',
  adjustment: 'bg-amber-50 text-amber-800 ring-amber-600/25',
  damage: 'bg-rose-50 text-rose-700 ring-rose-600/25',
};

const LABELS = {
  available: 'Available',
  in_stock: 'Healthy Stock',
  active: 'Active',
  low_stock: 'Low Stock',
  zero_stock: 'Zero Stock',
  depleted: 'Depleted',
  inactive: 'Inactive',
  damaged: 'Damaged',
  stock_in: 'Stock In',
  cut: 'Tape Cut',
  adjustment: 'Adjustment',
  damage: 'Damaged',
};

export default function StatusBadge({ status, label }) {
  const style = STATUS_STYLES[status] || 'bg-slate-100 text-slate-700 ring-slate-500/20';
  const text = label || LABELS[status] || status;
  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ring-1 ring-inset ${style}`}
    >
      {text}
    </span>
  );
}
