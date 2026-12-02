import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import {
  Package,
  Disc,
  Ruler,
  IndianRupee,
  AlertTriangle,
  Activity,
  ArrowRight,
  RefreshCw,
} from 'lucide-react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  Legend,
} from 'recharts';
import { dashboardApi, getApiErrorMessage } from '../../services/api';
import { formatCurrency, formatMetres, formatNumber, formatDateTime } from '../../utils/formatters';
import StatusBadge from '../../components/StatusBadge';
import { CardsSkeleton } from '../../components/Skeleton';
import SeoHead from '../../components/SeoHead';

const PIE_COLORS = ['#10B981', '#F59E0B', '#EF4444'];

export default function AdminDashboard() {
  const [stats, setStats] = useState(null);
  const [lowStock, setLowStock] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadDashboard = async () => {
    setLoading(true);
    try {
      const [statsRes, lowRes] = await Promise.all([
        dashboardApi.stats(),
        dashboardApi.lowStock(),
      ]);
      setStats(statsRes.data);
      setLowStock(lowRes.data || []);
    } catch (err) {
      toast.error(getApiErrorMessage(err, 'Failed to load dashboard analytics'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDashboard();
  }, []);

  if (loading && !stats) {
    return (
      <div className="space-y-6">
        <SeoHead title="Admin Dashboard | Motobond Industries" />
        <CardsSkeleton count={6} />
      </div>
    );
  }

  const kpis = stats?.kpis || {};
  const charts = stats?.charts || {};
  const recentTransactions = stats?.recentTransactions || [];

  const kpiCards = [
    {
      label: 'Total Products',
      value: formatNumber(kpis.totalProducts, 0),
      sub: `${kpis.totalVendors || 0} active suppliers`,
      icon: Package,
      accent: 'bg-blue-50 text-blue-700',
    },
    {
      label: 'Total Available Rolls',
      value: formatNumber(kpis.totalAvailableRolls, 0),
      sub: `${kpis.depletedRolls || 0} depleted • ${kpis.damagedRolls || 0} damaged excluded`,
      icon: Disc,
      accent: 'bg-indigo-50 text-indigo-700',
    },
    {
      label: 'Total Inventory (Metres)',
      value: formatMetres(kpis.totalInventoryMetres),
      sub: 'Usable shelf stock across all rolls',
      icon: Ruler,
      accent: 'bg-emerald-50 text-emerald-700',
    },
    {
      label: 'Total Inventory Value',
      value: formatCurrency(kpis.totalInventoryValue),
      sub: 'Calculated from remaining roll length',
      icon: IndianRupee,
      accent: 'bg-slate-100 text-slate-800',
    },
    {
      label: 'Low-Stock Products',
      value: formatNumber(kpis.lowStockProducts, 0),
      sub: `${kpis.zeroStockCount || 0} zero-stock • ${kpis.lowStockCount || 0} below min`,
      icon: AlertTriangle,
      accent: kpis.lowStockProducts > 0 ? 'bg-amber-50 text-amber-700' : 'bg-emerald-50 text-emerald-700',
    },
    {
      label: 'Recent Stock Movements',
      value: formatNumber(kpis.recentStockMovements, 0),
      sub: 'Transactions in the last 7 days',
      icon: Activity,
      accent: 'bg-cyan-50 text-cyan-700',
    },
  ];

  return (
    <div className="space-y-6">
      <SeoHead
        title="Admin Dashboard | Motobond Industries"
        description="Real-time MongoDB KPIs, inventory valuation, stock movement charts, and low-stock alerts for Motobond Industries."
      />

      {/* Top Toolbar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold text-slate-900">Executive Inventory Overview</h2>
          <p className="text-xs text-slate-500">
            Live metrics aggregated directly from Motobond Industries roll & transaction records.
          </p>
        </div>
        <button
          type="button"
          onClick={loadDashboard}
          disabled={loading}
          className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 transition self-start sm:self-auto"
        >
          <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
          Refresh Analytics
        </button>
      </div>

      {/* 6 KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
        {kpiCards.map((card) => {
          const Icon = card.icon;
          return (
            <div
              key={card.label}
              className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs flex items-start justify-between gap-4"
            >
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                  {card.label}
                </p>
                <p className="mt-2 text-2xl font-extrabold text-slate-900 tracking-tight">
                  {card.value}
                </p>
                <p className="mt-1.5 text-xs text-slate-500">{card.sub}</p>
              </div>
              <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${card.accent}`}>
                <Icon className="h-5 w-5" />
              </div>
            </div>
          );
        })}
      </div>

      {/* Charts Row 1: Stock Movement + Inventory Distribution */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-8 rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h3 className="text-sm font-bold text-slate-900">
                14-Day Stock Movement (Metres)
              </h3>
              <p className="text-xs text-slate-500">
                Daily stock received vs tape cut lengths
              </p>
            </div>
          </div>
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={charts.stockMovementTrend || []}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                <XAxis dataKey="label" tick={{ fontSize: 11, fill: '#64748B' }} />
                <YAxis tick={{ fontSize: 11, fill: '#64748B' }} />
                <Tooltip
                  contentStyle={{
                    borderRadius: '10px',
                    border: '1px solid #E2E8F0',
                    fontSize: '12px',
                  }}
                />
                <Legend wrapperStyle={{ fontSize: '12px' }} />
                <Area
                  type="monotone"
                  dataKey="stockIn"
                  name="Stock In (m)"
                  stroke="#10B981"
                  fill="#10B981"
                  fillOpacity={0.18}
                  strokeWidth={2}
                />
                <Area
                  type="monotone"
                  dataKey="cut"
                  name="Tape Cut (m)"
                  stroke="#2563EB"
                  fill="#2563EB"
                  fillOpacity={0.18}
                  strokeWidth={2}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="lg:col-span-4 rounded-xl border border-slate-200 bg-white p-5 shadow-xs flex flex-col">
          <div>
            <h3 className="text-sm font-bold text-slate-900">Inventory Stock Health</h3>
            <p className="text-xs text-slate-500">Product distribution against min thresholds</p>
          </div>
          <div className="h-56 w-full mt-2">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={charts.inventoryDistribution || []}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  innerRadius={52}
                  outerRadius={78}
                  paddingAngle={3}
                >
                  {(charts.inventoryDistribution || []).map((entry, idx) => (
                    <Cell key={entry.key} fill={PIE_COLORS[idx % PIE_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
                <Legend wrapperStyle={{ fontSize: '12px' }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="mt-auto grid grid-cols-3 gap-2 border-t border-slate-100 pt-3 text-center">
            {(charts.rollDistribution || []).map((r) => (
              <div key={r.status} className="rounded-lg bg-slate-50 p-2">
                <p className="text-[11px] font-medium text-slate-500">{r.name} Rolls</p>
                <p className="font-mono text-sm font-bold text-slate-900">{r.count}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Category Chart + Low-Stock Notification Panel */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
          <div className="mb-4">
            <h3 className="text-sm font-bold text-slate-900">
              Inventory Length by Tape Category (Metres)
            </h3>
            <p className="text-xs text-slate-500">
              Usable metres currently in stock across each automotive tape category
            </p>
          </div>
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={(charts.categoryBreakdown || []).map((c) => ({
                  ...c,
                  shortName: c.category.split(' ').slice(0, 2).join(' '),
                }))}
                margin={{ bottom: 16 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                <XAxis
                  dataKey="shortName"
                  tick={{ fontSize: 10, fill: '#64748B' }}
                  interval={0}
                  angle={-12}
                  textAnchor="end"
                  height={48}
                />
                <YAxis tick={{ fontSize: 11, fill: '#64748B' }} />
                <Tooltip
                  formatter={(value) => [`${formatNumber(value)} m`, 'Available Length']}
                  contentStyle={{ borderRadius: '10px', fontSize: '12px' }}
                />
                <Bar dataKey="totalMetres" fill="#0B192C" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Low-Stock Notification Panel */}
        <div className="lg:col-span-5 rounded-xl border border-slate-200 bg-white p-5 shadow-xs flex flex-col">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <div>
              <h3 className="text-sm font-bold text-slate-900">Low-Stock Alerts Panel</h3>
              <p className="text-xs text-slate-500">
                Zero-stock and threshold alerts requiring procurement
              </p>
            </div>
            <Link
              to="/admin/low-stock"
              className="inline-flex items-center gap-1 text-xs font-semibold text-blue-600 hover:underline"
            >
              View All ({lowStock.length})
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <div className="mt-3 divide-y divide-slate-100 flex-1 overflow-y-auto max-h-72">
            {lowStock.length === 0 ? (
              <p className="py-10 text-center text-sm text-slate-500">
                All active products meet or exceed minimum stock levels.
              </p>
            ) : (
              lowStock.slice(0, 8).map((item) => (
                <div key={item._id} className="py-3 flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <StatusBadge status={item.stockStatus} />
                      <span className="font-mono text-[11px] font-semibold text-slate-500">
                        {item.sku}
                      </span>
                    </div>
                    <p className="mt-1 truncate text-xs font-semibold text-slate-900">
                      {item.name}
                    </p>
                  </div>
                  <div className="text-right shrink-0">
                    <p className="font-mono text-xs font-bold text-slate-900">
                      {formatMetres(item.totalAvailableLength)}
                    </p>
                    <p className="text-[11px] text-slate-400">
                      Min: {formatMetres(item.minimumStock)}
                    </p>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* Recent Transactions */}
      <div className="rounded-xl border border-slate-200 bg-white shadow-xs overflow-hidden">
        <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
          <div>
            <h3 className="text-sm font-bold text-slate-900">Recent Stock Movements</h3>
            <p className="text-xs text-slate-500">Latest floor receipts, cuts, and damage logs</p>
          </div>
          <Link
            to="/employee/history"
            className="inline-flex items-center gap-1 text-xs font-semibold text-blue-600 hover:underline"
          >
            Full Ledger
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-slate-200 text-sm">
            <thead className="bg-slate-50 text-left text-xs font-semibold uppercase text-slate-500">
              <tr>
                <th className="px-4 py-3">Transaction</th>
                <th className="px-4 py-3">Product</th>
                <th className="px-4 py-3">Roll ID</th>
                <th className="px-4 py-3">Type</th>
                <th className="px-4 py-3 text-right">Quantity</th>
                <th className="px-4 py-3 text-right">Balance Change</th>
                <th className="px-4 py-3">Timestamp</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {recentTransactions.map((txn) => (
                <tr key={txn._id} className="hover:bg-slate-50/70">
                  <td className="px-4 py-3 font-mono text-xs font-semibold text-slate-900">
                    {txn.transactionId}
                  </td>
                  <td className="px-4 py-3">
                    <div className="font-medium text-slate-900">{txn.product?.name}</div>
                    <div className="font-mono text-[11px] text-slate-500">{txn.product?.sku}</div>
                  </td>
                  <td className="px-4 py-3 font-mono text-xs font-semibold text-blue-700">
                    {txn.rollId}
                  </td>
                  <td className="px-4 py-3">
                    <StatusBadge status={txn.type} />
                  </td>
                  <td className="px-4 py-3 text-right font-mono font-semibold text-slate-900">
                    {txn.quantity}m
                  </td>
                  <td className="px-4 py-3 text-right font-mono text-xs text-slate-600">
                    {txn.previousLength}m → {txn.newLength}m
                  </td>
                  <td className="px-4 py-3 text-xs text-slate-500 whitespace-nowrap">
                    {formatDateTime(txn.createdAt)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
