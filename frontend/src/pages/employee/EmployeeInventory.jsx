import React, { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import {
  Search,
  Filter,
  Layers,
  Scissors,
  PlusCircle,
  Eye,
  AlertTriangle,
} from 'lucide-react';
import { productsApi, rollsApi, getApiErrorMessage } from '../../services/api';
import { formatMetres, formatDate } from '../../utils/formatters';
import StatusBadge from '../../components/StatusBadge';
import Pagination from '../../components/Pagination';
import Modal from '../../components/Modal';
import ConfirmDialog from '../../components/ConfirmDialog';
import { TableSkeleton } from '../../components/Skeleton';
import EmptyState from '../../components/EmptyState';
import SeoHead from '../../components/SeoHead';

export default function EmployeeInventory() {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [pagination, setPagination] = useState(null);
  const [loading, setLoading] = useState(true);

  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('all');
  const [stockFilter, setStockFilter] = useState('all');
  const [page, setPage] = useState(1);

  // Roll detail modal state
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [productRolls, setProductRolls] = useState([]);
  const [rollStatusFilter, setRollStatusFilter] = useState('all');
  const [rollsLoading, setRollsLoading] = useState(false);

  // Damage confirmation state
  const [damageTarget, setDamageTarget] = useState(null);
  const [damageReason, setDamageReason] = useState('');
  const [damageLoading, setDamageLoading] = useState(false);

  const loadProducts = useCallback(async () => {
    setLoading(true);
    try {
      const res = await productsApi.list({
        search,
        category,
        stockStatus: stockFilter,
        status: 'active',
        page,
        limit: 20,
      });
      setProducts(res.data || []);
      setPagination(res.pagination || null);
    } catch (err) {
      toast.error(getApiErrorMessage(err, 'Failed to load inventory'));
    } finally {
      setLoading(false);
    }
  }, [search, category, stockFilter, page]);

  useEffect(() => {
    productsApi
      .categories()
      .then((res) => setCategories(res.data || []))
      .catch(() => {});
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => {
      loadProducts();
    }, 200);
    return () => clearTimeout(timer);
  }, [loadProducts]);

  const openRollModal = async (product, statusFilter = 'all') => {
    setSelectedProduct(product);
    setRollStatusFilter(statusFilter);
    setRollsLoading(true);
    try {
      const res = await rollsApi.getByProduct(product._id, { status: statusFilter });
      setProductRolls(res.data || []);
    } catch (err) {
      toast.error(getApiErrorMessage(err, 'Failed to load roll details'));
    } finally {
      setRollsLoading(false);
    }
  };

  const handleRollFilterChange = async (nextStatus) => {
    setRollStatusFilter(nextStatus);
    if (!selectedProduct) return;
    setRollsLoading(true);
    try {
      const res = await rollsApi.getByProduct(selectedProduct._id, { status: nextStatus });
      setProductRolls(res.data || []);
    } catch (err) {
      toast.error(getApiErrorMessage(err, 'Failed to filter rolls'));
    } finally {
      setRollsLoading(false);
    }
  };

  const handleConfirmDamage = async () => {
    if (!damageTarget) return;
    setDamageLoading(true);
    try {
      const res = await rollsApi.adjust(damageTarget._id, {
        action: 'damage',
        remarks: damageReason.trim() || 'Marked damaged during floor inspection',
      });
      toast.success(res.message || 'Roll marked as damaged');
      setDamageTarget(null);
      setDamageReason('');
      if (selectedProduct) {
        await openRollModal(selectedProduct, rollStatusFilter);
      }
      await loadProducts();
    } catch (err) {
      toast.error(getApiErrorMessage(err, 'Unable to update roll status'));
    } finally {
      setDamageLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <SeoHead
        title="Inventory View | Employee Portal - Motobond Industries"
        description="Search automotive tape products, inspect individual roll IDs, and view available lengths in metres."
      />

      {/* Action Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
        <div>
          <h2 className="text-base font-bold text-slate-900">
            Live Shelf Inventory & Individual Roll Tracking
          </h2>
          <p className="mt-0.5 text-sm text-slate-500">
            Inspect available roll counts, total metres, and individual roll balances across all
            active SKUs.
          </p>
        </div>
        <div className="flex flex-wrap gap-2.5">
          <Link
            to="/employee/receive"
            className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-800 hover:bg-slate-50 transition"
          >
            <PlusCircle className="h-4 w-4 text-emerald-600" />
            Add New Stock
          </Link>
          <Link
            to="/employee/cut"
            className="inline-flex items-center gap-2 rounded-lg bg-[#0B192C] px-4 py-2 text-xs font-semibold text-white hover:bg-slate-800 transition"
          >
            <Scissors className="h-4 w-4 text-amber-400" />
            Cut Tape Roll
          </Link>
        </div>
      </div>

      {/* Filters */}
      <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
          <div className="md:col-span-5 relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              placeholder="Search by product name, SKU, or brand..."
              className="w-full rounded-lg border border-slate-300 pl-9 pr-3.5 py-2 text-sm focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20"
            />
          </div>

          <div className="md:col-span-4 relative">
            <Filter className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
            <select
              value={category}
              onChange={(e) => {
                setCategory(e.target.value);
                setPage(1);
              }}
              className="w-full rounded-lg border border-slate-300 bg-white pl-9 pr-3 py-2 text-sm focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20"
            >
              <option value="all">All Tape Categories</option>
              {categories.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>

          <div className="md:col-span-3">
            <select
              value={stockFilter}
              onChange={(e) => {
                setStockFilter(e.target.value);
                setPage(1);
              }}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20"
            >
              <option value="all">All Stock Levels</option>
              <option value="available">Available Stock (&gt; 0m)</option>
              <option value="low_stock">Low Stock</option>
              <option value="zero_stock">Depleted / Zero Stock</option>
            </select>
          </div>
        </div>
      </div>

      {/* Product Inventory Table */}
      <div className="rounded-xl border border-slate-200 bg-white shadow-xs overflow-hidden">
        {loading ? (
          <TableSkeleton rows={8} cols={6} />
        ) : products.length === 0 ? (
          <EmptyState
            title="No matching tape products found"
            description="Adjust your search query, category filter, or stock status filter."
            icon={Layers}
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-200 text-sm">
              <thead className="bg-slate-50 text-left text-xs font-semibold uppercase tracking-wider text-slate-500">
                <tr>
                  <th className="px-4 py-3.5">Product & SKU</th>
                  <th className="px-4 py-3.5">Category</th>
                  <th className="px-4 py-3.5">Dimensions</th>
                  <th className="px-4 py-3.5 text-right">Available Rolls</th>
                  <th className="px-4 py-3.5 text-right">Available Length</th>
                  <th className="px-4 py-3.5">Status</th>
                  <th className="px-4 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 bg-white">
                {products.map((product) => (
                  <tr key={product._id} className="hover:bg-slate-50/70 transition-colors">
                    <td className="px-4 py-3.5">
                      <div className="font-semibold text-slate-900">{product.name}</div>
                      <div className="mt-0.5 flex items-center gap-2 text-xs text-slate-500">
                        <span className="font-mono font-medium text-blue-700">{product.sku}</span>
                        <span>•</span>
                        <span>{product.brand}</span>
                      </div>
                    </td>
                    <td className="px-4 py-3.5 text-slate-600">{product.category}</td>
                    <td className="px-4 py-3.5 text-xs text-slate-600 font-mono">
                      {product.width}mm × {product.thickness}mm
                    </td>
                    <td className="px-4 py-3.5 text-right font-semibold text-slate-900">
                      {product.availableRolls}
                      {product.depletedRolls > 0 || product.damagedRolls > 0 ? (
                        <span className="block text-[11px] font-normal text-slate-400">
                          {product.depletedRolls} depleted • {product.damagedRolls} damaged
                        </span>
                      ) : null}
                    </td>
                    <td className="px-4 py-3.5 text-right font-mono font-semibold text-slate-900">
                      {formatMetres(product.totalAvailableLength)}
                    </td>
                    <td className="px-4 py-3.5">
                      <StatusBadge status={product.stockStatus} />
                    </td>
                    <td className="px-4 py-3.5 text-right">
                      <div className="inline-flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => openRollModal(product, 'all')}
                          className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100 transition"
                        >
                          <Eye className="h-3.5 w-3.5" />
                          Rolls ({product.totalRolls || 0})
                        </button>
                        {product.availableRolls > 0 ? (
                          <Link
                            to={`/employee/cut?productId=${product._id}`}
                            className="inline-flex items-center gap-1 rounded-lg bg-blue-600 px-2.5 py-1.5 text-xs font-semibold text-white hover:bg-blue-700 transition"
                          >
                            <Scissors className="h-3.5 w-3.5" />
                            Cut
                          </Link>
                        ) : null}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        <Pagination pagination={pagination} onPageChange={setPage} />
      </div>

      {/* Individual Roll Inspector Modal */}
      <Modal
        isOpen={Boolean(selectedProduct)}
        onClose={() => setSelectedProduct(null)}
        title={selectedProduct ? `${selectedProduct.name}` : 'Roll Details'}
        subtitle={
          selectedProduct
            ? `SKU: ${selectedProduct.sku} • Standard Roll: ${selectedProduct.standardRollLength}m`
            : ''
        }
        maxWidth="max-w-4xl"
      >
        {selectedProduct ? (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-slate-50 p-3.5 border border-slate-200">
              <div className="flex flex-wrap gap-2">
                {['all', 'available', 'depleted', 'damaged'].map((st) => (
                  <button
                    key={st}
                    type="button"
                    onClick={() => handleRollFilterChange(st)}
                    className={`rounded-lg px-3 py-1.5 text-xs font-semibold capitalize transition ${
                      rollStatusFilter === st
                        ? 'bg-[#0B192C] text-white'
                        : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-100'
                    }`}
                  >
                    {st === 'all' ? 'All Rolls' : st}
                  </button>
                ))}
              </div>
              <div className="text-xs text-slate-600">
                Usable Total:{' '}
                <strong className="font-mono text-slate-900">
                  {formatMetres(selectedProduct.totalAvailableLength)}
                </strong>
              </div>
            </div>

            {rollsLoading ? (
              <TableSkeleton rows={4} cols={5} />
            ) : productRolls.length === 0 ? (
              <EmptyState
                title="No rolls match this filter"
                description="Try switching the roll status filter or receive a new batch of stock."
              />
            ) : (
              <div className="overflow-x-auto rounded-xl border border-slate-200">
                <table className="min-w-full divide-y divide-slate-200 text-xs sm:text-sm">
                  <thead className="bg-slate-50 text-left text-xs font-semibold uppercase text-slate-500">
                    <tr>
                      <th className="px-3.5 py-2.5">Roll ID</th>
                      <th className="px-3.5 py-2.5">Vendor</th>
                      <th className="px-3.5 py-2.5">Received</th>
                      <th className="px-3.5 py-2.5">Remaining / Original</th>
                      <th className="px-3.5 py-2.5">Status</th>
                      <th className="px-3.5 py-2.5 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {productRolls.map((roll) => {
                      const pct =
                        roll.originalLength > 0
                          ? Math.min(100, Math.round((roll.remainingLength / roll.originalLength) * 100))
                          : 0;
                      return (
                        <tr key={roll._id}>
                          <td className="px-3.5 py-3 font-mono font-semibold text-slate-900">
                            {roll.rollId}
                          </td>
                          <td className="px-3.5 py-3 text-slate-600">
                            {roll.vendor?.companyName || roll.vendor?.vendorName || '—'}
                          </td>
                          <td className="px-3.5 py-3 text-slate-500">
                            {formatDate(roll.receivedDate)}
                          </td>
                          <td className="px-3.5 py-3 min-w-[160px]">
                            <div className="flex items-center justify-between font-mono text-xs mb-1">
                              <span className="font-semibold text-slate-900">
                                {roll.remainingLength}m
                              </span>
                              <span className="text-slate-400">/ {roll.originalLength}m</span>
                            </div>
                            <div className="h-1.5 w-full rounded-full bg-slate-100 overflow-hidden">
                              <div
                                className={`h-full rounded-full ${
                                  roll.status === 'damaged'
                                    ? 'bg-rose-500'
                                    : roll.status === 'depleted'
                                    ? 'bg-slate-300'
                                    : 'bg-blue-600'
                                }`}
                                style={{ width: `${pct}%` }}
                              />
                            </div>
                          </td>
                          <td className="px-3.5 py-3">
                            <StatusBadge status={roll.status} />
                          </td>
                          <td className="px-3.5 py-3 text-right">
                            {roll.status === 'available' ? (
                              <div className="inline-flex items-center gap-1.5">
                                <Link
                                  to={`/employee/cut?productId=${selectedProduct._id}&rollId=${roll.rollId}`}
                                  className="rounded-md bg-blue-600 px-2.5 py-1 text-xs font-semibold text-white hover:bg-blue-700"
                                >
                                  Cut
                                </Link>
                                <button
                                  type="button"
                                  onClick={() => setDamageTarget(roll)}
                                  className="rounded-md border border-rose-200 bg-rose-50 px-2 py-1 text-xs font-semibold text-rose-700 hover:bg-rose-100"
                                  title="Mark Damaged"
                                >
                                  <AlertTriangle className="h-3.5 w-3.5" />
                                </button>
                              </div>
                            ) : (
                              <span className="text-xs text-slate-400">Locked</span>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        ) : null}
      </Modal>

      {/* Mark Damaged Confirmation */}
      <ConfirmDialog
        isOpen={Boolean(damageTarget)}
        onClose={() => {
          setDamageTarget(null);
          setDamageReason('');
        }}
        onConfirm={handleConfirmDamage}
        title={`Mark Roll ${damageTarget?.rollId || ''} as Damaged?`}
        message={`This will exclude ${damageTarget?.remainingLength || 0}m from usable inventory and log a permanent damage transaction.`}
        confirmLabel="Confirm Damaged"
        loading={damageLoading}
      />
    </div>
  );
}
