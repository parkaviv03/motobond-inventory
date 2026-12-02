import React, { useEffect, useState, useCallback } from 'react';
import toast from 'react-hot-toast';
import { Plus, Search, Edit2, Eye, Power, Package } from 'lucide-react';
import { productsApi, getApiErrorMessage } from '../../services/api';
import { formatCurrency, formatMetres } from '../../utils/formatters';
import StatusBadge from '../../components/StatusBadge';
import Pagination from '../../components/Pagination';
import Modal from '../../components/Modal';
import ConfirmDialog from '../../components/ConfirmDialog';
import { TableSkeleton } from '../../components/Skeleton';
import EmptyState from '../../components/EmptyState';
import SeoHead from '../../components/SeoHead';

const DEFAULT_CATEGORIES = [
  'Acrylic Foam Bonding Tape',
  'Automotive Masking & Paint Tape',
  'Wire Harness & Cloth Tape',
  'Die-Cut & Emblem Mounting Tape',
  'Heat-Resistant Polyimide & Foil Tape',
  'Surface Protection & Transit Film',
  'NVH Acoustic & Foam Dampening Tape',
  'Reflective & Safety Marking Tape',
];

const EMPTY_FORM = {
  name: '',
  sku: '',
  category: DEFAULT_CATEGORIES[0],
  width: 25,
  thickness: 1.1,
  brand: 'Motobond ProSeries',
  standardRollLength: 50,
  purchasePrice: 1200,
  sellingPrice: 1500,
  minimumStock: 100,
  description: '',
};

export default function AdminProducts() {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState(DEFAULT_CATEGORIES);
  const [pagination, setPagination] = useState(null);
  const [loading, setLoading] = useState(true);

  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('active');
  const [page, setPage] = useState(1);

  // Add / Edit Modal
  const [formOpen, setFormOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);

  // View Details Modal
  const [viewingProduct, setViewingProduct] = useState(null);
  const [viewLoading, setViewLoading] = useState(false);

  // Deactivate / Reactivate Confirm
  const [toggleTarget, setToggleTarget] = useState(null);
  const [toggling, setToggling] = useState(false);

  const loadProducts = useCallback(async () => {
    setLoading(true);
    try {
      const res = await productsApi.list({
        search,
        category: categoryFilter,
        status: statusFilter,
        page,
        limit: 20,
      });
      setProducts(res.data || []);
      setPagination(res.pagination || null);
    } catch (err) {
      toast.error(getApiErrorMessage(err, 'Failed to load products'));
    } finally {
      setLoading(false);
    }
  }, [search, categoryFilter, statusFilter, page]);

  useEffect(() => {
    productsApi
      .categories()
      .then((res) => {
        if (res.data?.length) {
          setCategories(Array.from(new Set([...DEFAULT_CATEGORIES, ...res.data])));
        }
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    const timer = setTimeout(loadProducts, 200);
    return () => clearTimeout(timer);
  }, [loadProducts]);

  const openCreateModal = () => {
    setEditingProduct(null);
    setForm(EMPTY_FORM);
    setFormOpen(true);
  };

  const openEditModal = (product) => {
    setEditingProduct(product);
    setForm({
      name: product.name,
      sku: product.sku,
      category: product.category,
      width: product.width,
      thickness: product.thickness,
      brand: product.brand,
      standardRollLength: product.standardRollLength,
      purchasePrice: product.purchasePrice,
      sellingPrice: product.sellingPrice,
      minimumStock: product.minimumStock,
      description: product.description || '',
    });
    setFormOpen(true);
  };

  const openViewModal = async (productId) => {
    setViewLoading(true);
    setViewingProduct({ _id: productId });
    try {
      const res = await productsApi.getById(productId);
      setViewingProduct(res.data);
    } catch (err) {
      toast.error(getApiErrorMessage(err, 'Failed to load product details'));
      setViewingProduct(null);
    } finally {
      setViewLoading(false);
    }
  };

  const handleSaveProduct = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = {
        ...form,
        sku: form.sku.trim().toUpperCase(),
        width: Number(form.width),
        thickness: Number(form.thickness),
        standardRollLength: Number(form.standardRollLength),
        purchasePrice: Number(form.purchasePrice),
        sellingPrice: Number(form.sellingPrice),
        minimumStock: Number(form.minimumStock),
      };

      if (editingProduct) {
        const res = await productsApi.update(editingProduct._id, payload);
        toast.success(res.message || 'Product updated');
      } else {
        const res = await productsApi.create(payload);
        toast.success(res.message || 'Product created');
      }
      setFormOpen(false);
      await loadProducts();
    } catch (err) {
      toast.error(getApiErrorMessage(err, 'Failed to save product'));
    } finally {
      setSaving(false);
    }
  };

  const handleToggleActive = async () => {
    if (!toggleTarget) return;
    setToggling(true);
    try {
      const res = await productsApi.toggleActive(toggleTarget._id, {
        isActive: !toggleTarget.isActive,
      });
      toast.success(res.message);
      setToggleTarget(null);
      await loadProducts();
    } catch (err) {
      toast.error(getApiErrorMessage(err, 'Failed to update product status'));
    } finally {
      setToggling(false);
    }
  };

  return (
    <div className="space-y-6">
      <SeoHead
        title="Product Management | Admin Portal - Motobond Industries"
        description="Manage 200+ automotive tape SKUs, specifications, pricing, and minimum stock thresholds."
      />

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
        <div>
          <h2 className="text-base font-bold text-slate-900">Tape Product Catalog</h2>
          <p className="mt-0.5 text-sm text-slate-500">
            Create, edit, inspect, and safely deactivate SKUs while preserving historical roll &
            transaction ledgers.
          </p>
        </div>
        <button
          type="button"
          onClick={openCreateModal}
          className="inline-flex items-center gap-2 rounded-xl bg-[#0B192C] px-4 py-2.5 text-xs font-semibold text-white hover:bg-slate-800 transition self-start sm:self-auto"
        >
          <Plus className="h-4 w-4" />
          Add New Product
        </button>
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
          <div className="md:col-span-4">
            <select
              value={categoryFilter}
              onChange={(e) => {
                setCategoryFilter(e.target.value);
                setPage(1);
              }}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20"
            >
              <option value="all">All Categories</option>
              {categories.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>
          <div className="md:col-span-3">
            <select
              value={statusFilter}
              onChange={(e) => {
                setStatusFilter(e.target.value);
                setPage(1);
              }}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20"
            >
              <option value="active">Active Products</option>
              <option value="inactive">Deactivated Products</option>
              <option value="all">All Statuses</option>
            </select>
          </div>
        </div>
      </div>

      {/* Table */}
      <div className="rounded-xl border border-slate-200 bg-white shadow-xs overflow-hidden">
        {loading ? (
          <TableSkeleton rows={8} cols={7} />
        ) : products.length === 0 ? (
          <EmptyState
            title="No products found"
            description="Add a new tape product or clear your active search filters."
            icon={Package}
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-200 text-sm">
              <thead className="bg-slate-50 text-left text-xs font-semibold uppercase tracking-wider text-slate-500">
                <tr>
                  <th className="px-4 py-3.5">Product & SKU</th>
                  <th className="px-4 py-3.5">Specs</th>
                  <th className="px-4 py-3.5 text-right">Purchase / Selling</th>
                  <th className="px-4 py-3.5 text-right">Stock (Rolls / Metres)</th>
                  <th className="px-4 py-3.5 text-right">Min Stock</th>
                  <th className="px-4 py-3.5">Status</th>
                  <th className="px-4 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {products.map((p) => (
                  <tr key={p._id} className="hover:bg-slate-50/70">
                    <td className="px-4 py-3.5">
                      <div className="font-semibold text-slate-900">{p.name}</div>
                      <div className="mt-0.5 text-xs text-slate-500">
                        <span className="font-mono font-medium text-blue-700">{p.sku}</span> •{' '}
                        {p.category}
                      </div>
                    </td>
                    <td className="px-4 py-3.5 text-xs text-slate-600">
                      <div className="font-mono">
                        {p.width}mm × {p.thickness}mm
                      </div>
                      <div className="text-slate-400">
                        Std: {p.standardRollLength}m • {p.brand}
                      </div>
                    </td>
                    <td className="px-4 py-3.5 text-right font-mono text-xs">
                      <div className="font-semibold text-slate-900">
                        {formatCurrency(p.purchasePrice)}
                      </div>
                      <div className="text-slate-400">Sell: {formatCurrency(p.sellingPrice)}</div>
                    </td>
                    <td className="px-4 py-3.5 text-right">
                      <div className="font-mono font-semibold text-slate-900">
                        {formatMetres(p.totalAvailableLength)}
                      </div>
                      <div className="text-xs text-slate-500">{p.availableRolls} rolls</div>
                    </td>
                    <td className="px-4 py-3.5 text-right font-mono text-xs text-slate-600">
                      {formatMetres(p.minimumStock)}
                    </td>
                    <td className="px-4 py-3.5">
                      <div className="flex flex-col gap-1 items-start">
                        <StatusBadge status={p.isActive ? p.stockStatus : 'inactive'} />
                      </div>
                    </td>
                    <td className="px-4 py-3.5 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => openViewModal(p._id)}
                          className="rounded-lg border border-slate-200 p-1.5 text-slate-600 hover:bg-slate-100"
                          title="View Details"
                        >
                          <Eye className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => openEditModal(p)}
                          className="rounded-lg border border-slate-200 p-1.5 text-slate-600 hover:bg-slate-100"
                          title="Edit Product"
                        >
                          <Edit2 className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setToggleTarget(p)}
                          className={`rounded-lg border p-1.5 ${
                            p.isActive
                              ? 'border-rose-200 text-rose-600 hover:bg-rose-50'
                              : 'border-emerald-200 text-emerald-600 hover:bg-emerald-50'
                          }`}
                          title={p.isActive ? 'Deactivate Product' : 'Reactivate Product'}
                        >
                          <Power className="h-4 w-4" />
                        </button>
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

      {/* Add/Edit Product Modal */}
      <Modal
        isOpen={formOpen}
        onClose={() => setFormOpen(false)}
        title={editingProduct ? `Edit Product (${editingProduct.sku})` : 'Add New Tape Product'}
        subtitle="SKU must be unique across Motobond Industries catalog."
      >
        <form onSubmit={handleSaveProduct} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Product Name *
              </label>
              <input
                type="text"
                required
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-blue-600 focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">SKU *</label>
              <input
                type="text"
                required
                value={form.sku}
                onChange={(e) => setForm({ ...form, sku: e.target.value.toUpperCase() })}
                placeholder="e.g., MB-AFB-25X50-211"
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm font-mono uppercase focus:border-blue-600 focus:outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Tape Category *
              </label>
              <select
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-blue-600 focus:outline-none"
              >
                {categories.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Brand / Manufacturer *
              </label>
              <input
                type="text"
                required
                value={form.brand}
                onChange={(e) => setForm({ ...form, brand: e.target.value })}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-blue-600 focus:outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Width (mm) *
              </label>
              <input
                type="number"
                step="0.1"
                min="0.5"
                required
                value={form.width}
                onChange={(e) => setForm({ ...form, width: e.target.value })}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm font-mono"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Thickness (mm) *
              </label>
              <input
                type="number"
                step="0.01"
                min="0.01"
                required
                value={form.thickness}
                onChange={(e) => setForm({ ...form, thickness: e.target.value })}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm font-mono"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Std Length (m) *
              </label>
              <input
                type="number"
                step="0.5"
                min="1"
                required
                value={form.standardRollLength}
                onChange={(e) => setForm({ ...form, standardRollLength: e.target.value })}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm font-mono"
              />
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Purchase Price (₹) *
              </label>
              <input
                type="number"
                step="0.01"
                min="0"
                required
                value={form.purchasePrice}
                onChange={(e) => setForm({ ...form, purchasePrice: e.target.value })}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm font-mono"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Selling Price (₹) *
              </label>
              <input
                type="number"
                step="0.01"
                min="0"
                required
                value={form.sellingPrice}
                onChange={(e) => setForm({ ...form, sellingPrice: e.target.value })}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm font-mono"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Min Stock (m) *
              </label>
              <input
                type="number"
                step="1"
                min="0"
                required
                value={form.minimumStock}
                onChange={(e) => setForm({ ...form, minimumStock: e.target.value })}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm font-mono"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Technical Description
            </label>
            <textarea
              rows={2}
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
          </div>

          <div className="flex justify-end gap-3 pt-3 border-t border-slate-100">
            <button
              type="button"
              onClick={() => setFormOpen(false)}
              className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="rounded-lg bg-[#0B192C] px-5 py-2 text-sm font-semibold text-white hover:bg-slate-800 disabled:opacity-60"
            >
              {saving ? 'Saving...' : editingProduct ? 'Save Changes' : 'Create Product'}
            </button>
          </div>
        </form>
      </Modal>

      {/* Product Detail Modal */}
      <Modal
        isOpen={Boolean(viewingProduct)}
        onClose={() => setViewingProduct(null)}
        title={viewingProduct?.name || 'Product Details'}
        subtitle={viewingProduct?.sku ? `SKU: ${viewingProduct.sku}` : ''}
        maxWidth="max-w-3xl"
      >
        {viewLoading ? (
          <div className="py-10 text-center text-sm text-slate-500">Loading product stock...</div>
        ) : viewingProduct ? (
          <div className="space-y-5">
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div className="rounded-xl bg-slate-50 p-3 border border-slate-200">
                <p className="text-[11px] text-slate-500">Available Rolls</p>
                <p className="mt-1 font-mono text-lg font-bold text-slate-900">
                  {viewingProduct.availableRolls}
                </p>
              </div>
              <div className="rounded-xl bg-slate-50 p-3 border border-slate-200">
                <p className="text-[11px] text-slate-500">Usable Length</p>
                <p className="mt-1 font-mono text-lg font-bold text-blue-700">
                  {formatMetres(viewingProduct.totalAvailableLength)}
                </p>
              </div>
              <div className="rounded-xl bg-slate-50 p-3 border border-slate-200">
                <p className="text-[11px] text-slate-500">Inventory Value</p>
                <p className="mt-1 font-mono text-lg font-bold text-slate-900">
                  {formatCurrency(viewingProduct.inventoryValue)}
                </p>
              </div>
              <div className="rounded-xl bg-slate-50 p-3 border border-slate-200">
                <p className="text-[11px] text-slate-500">Min Threshold</p>
                <p className="mt-1 font-mono text-lg font-bold text-slate-900">
                  {formatMetres(viewingProduct.minimumStock)}
                </p>
              </div>
            </div>

            <div>
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">
                Individual Rolls ({viewingProduct.rolls?.length || 0})
              </h4>
              {viewingProduct.rolls?.length ? (
                <div className="max-h-56 overflow-y-auto rounded-xl border border-slate-200">
                  <table className="min-w-full divide-y divide-slate-200 text-xs">
                    <thead className="bg-slate-50 text-left font-semibold text-slate-500">
                      <tr>
                        <th className="px-3 py-2">Roll ID</th>
                        <th className="px-3 py-2">Vendor</th>
                        <th className="px-3 py-2 text-right">Remaining / Original</th>
                        <th className="px-3 py-2">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {viewingProduct.rolls.map((r) => (
                        <tr key={r._id}>
                          <td className="px-3 py-2 font-mono font-semibold">{r.rollId}</td>
                          <td className="px-3 py-2 text-slate-600">
                            {r.vendor?.companyName || '—'}
                          </td>
                          <td className="px-3 py-2 text-right font-mono">
                            {r.remainingLength}m / {r.originalLength}m
                          </td>
                          <td className="px-3 py-2">
                            <StatusBadge status={r.status} />
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <p className="text-sm text-slate-500">No rolls recorded for this SKU yet.</p>
              )}
            </div>
          </div>
        ) : null}
      </Modal>

      {/* Deactivate / Reactivate Confirm */}
      <ConfirmDialog
        isOpen={Boolean(toggleTarget)}
        onClose={() => setToggleTarget(null)}
        onConfirm={handleToggleActive}
        title={
          toggleTarget?.isActive
            ? `Deactivate ${toggleTarget?.sku}?`
            : `Reactivate ${toggleTarget?.sku}?`
        }
        message={
          toggleTarget?.isActive
            ? 'Deactivating hides this product from new stock receipts while preserving all existing roll and transaction history.'
            : 'Reactivating makes this product available for new vendor stock receipts again.'
        }
        confirmLabel={toggleTarget?.isActive ? 'Deactivate Product' : 'Reactivate Product'}
        variant={toggleTarget?.isActive ? 'danger' : 'primary'}
        loading={toggling}
      />
    </div>
  );
}
