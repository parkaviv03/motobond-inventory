import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { AlertTriangle, PackagePlus, SlidersHorizontal, CheckCircle2 } from 'lucide-react';
import { dashboardApi, productsApi, getApiErrorMessage } from '../../services/api';
import { formatMetres } from '../../utils/formatters';
import StatusBadge from '../../components/StatusBadge';
import Modal from '../../components/Modal';
import { TableSkeleton } from '../../components/Skeleton';
import EmptyState from '../../components/EmptyState';
import SeoHead from '../../components/SeoHead';

export default function AdminLowStock() {
  const [items, setItems] = useState([]);
  const [summary, setSummary] = useState({ totalAlerts: 0, zeroStockCount: 0, lowStockCount: 0 });
  const [filter, setFilter] = useState('all');
  const [loading, setLoading] = useState(true);

  const [thresholdTarget, setThresholdTarget] = useState(null);
  const [newMinStock, setNewMinStock] = useState('');
  const [saving, setSaving] = useState(false);

  const loadAlerts = async () => {
    setLoading(true);
    try {
      const res = await dashboardApi.lowStock();
      setItems(res.data || []);
      setSummary(res.summary || { totalAlerts: 0, zeroStockCount: 0, lowStockCount: 0 });
    } catch (err) {
      toast.error(getApiErrorMessage(err, 'Failed to load low-stock alerts'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAlerts();
  }, []);

  const filteredItems = items.filter((item) => {
    if (filter === 'all') return true;
    return item.stockStatus === filter;
  });

  const handleUpdateThreshold = async (e) => {
    e.preventDefault();
    if (!thresholdTarget) return;
    setSaving(true);
    try {
      await productsApi.update(thresholdTarget._id, {
        minimumStock: Number(newMinStock),
      });
      toast.success(`Updated minimum stock for ${thresholdTarget.sku}`);
      setThresholdTarget(null);
      await loadAlerts();
    } catch (err) {
      toast.error(getApiErrorMessage(err, 'Failed to update minimum threshold'));
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <SeoHead
        title="Low-Stock Alerts | Admin Portal - Motobond Industries"
        description="Monitor zero-stock and low-stock adhesive tape products against minimum threshold levels."
      />

      {/* Alert Summary */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="rounded-xl border border-rose-200 bg-rose-50/70 p-5">
          <p className="text-xs font-semibold uppercase tracking-wider text-rose-700">
            Zero-Stock (Out of Stock)
          </p>
          <p className="mt-2 text-3xl font-extrabold text-rose-900">{summary.zeroStockCount}</p>
          <p className="mt-1 text-xs text-rose-700">0 usable metres remaining</p>
        </div>
        <div className="rounded-xl border border-amber-200 bg-amber-50/70 p-5">
          <p className="text-xs font-semibold uppercase tracking-wider text-amber-800">
            Low-Stock Warnings
          </p>
          <p className="mt-2 text-3xl font-extrabold text-amber-950">{summary.lowStockCount}</p>
          <p className="mt-1 text-xs text-amber-800">Available metres below minimum threshold</p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
            Total Active Alerts
          </p>
          <p className="mt-2 text-3xl font-extrabold text-slate-900">{summary.totalAlerts}</p>
          <p className="mt-1 text-xs text-slate-500">Excludes depleted & damaged rolls</p>
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="flex flex-wrap items-center gap-2 rounded-xl border border-slate-200 bg-white p-3 shadow-xs">
        {[
          { key: 'all', label: `All Alerts (${summary.totalAlerts})` },
          { key: 'zero_stock', label: `Zero Stock (${summary.zeroStockCount})` },
          { key: 'low_stock', label: `Low Stock (${summary.lowStockCount})` },
        ].map((tab) => (
          <button
            key={tab.key}
            type="button"
            onClick={() => setFilter(tab.key)}
            className={`rounded-lg px-3.5 py-2 text-xs font-semibold transition ${
              filter === tab.key
                ? 'bg-[#0B192C] text-white'
                : 'bg-slate-50 text-slate-700 hover:bg-slate-100'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Alerts Table */}
      <div className="rounded-xl border border-slate-200 bg-white shadow-xs overflow-hidden">
        {loading ? (
          <TableSkeleton rows={6} cols={6} />
        ) : filteredItems.length === 0 ? (
          <EmptyState
            title="No alerts in this category"
            description="All matching products currently meet their minimum usable inventory levels."
            icon={CheckCircle2}
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-200 text-sm">
              <thead className="bg-slate-50 text-left text-xs font-semibold uppercase tracking-wider text-slate-500">
                <tr>
                  <th className="px-4 py-3.5">Severity</th>
                  <th className="px-4 py-3.5">Product & SKU</th>
                  <th className="px-4 py-3.5 text-right">Available Rolls</th>
                  <th className="px-4 py-3.5 text-right">Usable Length</th>
                  <th className="px-4 py-3.5 text-right">Min Threshold</th>
                  <th className="px-4 py-3.5 text-right">Shortfall</th>
                  <th className="px-4 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredItems.map((item) => {
                  const shortfall = Math.max(
                    0,
                    Math.round((item.minimumStock - item.totalAvailableLength) * 100) / 100
                  );
                  return (
                    <tr key={item._id} className="hover:bg-slate-50/70">
                      <td className="px-4 py-3.5">
                        <StatusBadge status={item.stockStatus} />
                      </td>
                      <td className="px-4 py-3.5">
                        <div className="font-semibold text-slate-900">{item.name}</div>
                        <div className="text-xs text-slate-500">
                          <span className="font-mono font-medium text-blue-700">{item.sku}</span> •{' '}
                          {item.category}
                        </div>
                      </td>
                      <td className="px-4 py-3.5 text-right font-mono font-semibold text-slate-900">
                        {item.availableRolls}
                      </td>
                      <td className="px-4 py-3.5 text-right font-mono font-bold text-slate-900">
                        {formatMetres(item.totalAvailableLength)}
                      </td>
                      <td className="px-4 py-3.5 text-right font-mono text-slate-600">
                        {formatMetres(item.minimumStock)}
                      </td>
                      <td className="px-4 py-3.5 text-right font-mono font-semibold text-rose-700">
                        -{formatMetres(shortfall)}
                      </td>
                      <td className="px-4 py-3.5 text-right">
                        <div className="inline-flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => {
                              setThresholdTarget(item);
                              setNewMinStock(item.minimumStock);
                            }}
                            className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100"
                          >
                            <SlidersHorizontal className="h-3.5 w-3.5" />
                            Threshold
                          </button>
                          <Link
                            to={`/employee/receive?productId=${item._id}`}
                            className="inline-flex items-center gap-1 rounded-lg bg-[#0B192C] px-2.5 py-1.5 text-xs font-semibold text-white hover:bg-slate-800"
                          >
                            <PackagePlus className="h-3.5 w-3.5" />
                            Restock
                          </Link>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Adjust Threshold Modal */}
      <Modal
        isOpen={Boolean(thresholdTarget)}
        onClose={() => setThresholdTarget(null)}
        title="Adjust Minimum Stock Level"
        subtitle={thresholdTarget ? `${thresholdTarget.name} (${thresholdTarget.sku})` : ''}
        maxWidth="max-w-md"
      >
        <form onSubmit={handleUpdateThreshold} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Minimum Threshold (metres) *
            </label>
            <input
              type="number"
              min="0"
              step="1"
              required
              value={newMinStock}
              onChange={(e) => setNewMinStock(e.target.value)}
              className="w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm font-mono focus:border-blue-600 focus:outline-none"
            />
          </div>
          <div className="flex justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={() => setThresholdTarget(null)}
              className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="rounded-lg bg-[#0B192C] px-5 py-2 text-sm font-semibold text-white"
            >
              {saving ? 'Updating...' : 'Save Threshold'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
