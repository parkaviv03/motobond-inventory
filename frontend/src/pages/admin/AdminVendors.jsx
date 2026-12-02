import React, { useEffect, useState, useCallback } from 'react';
import toast from 'react-hot-toast';
import { Plus, Search, Edit2, Eye, Users } from 'lucide-react';
import { vendorsApi, getApiErrorMessage } from '../../services/api';
import { formatCurrency, formatMetres, formatDate } from '../../utils/formatters';
import Modal from '../../components/Modal';
import { TableSkeleton } from '../../components/Skeleton';
import EmptyState from '../../components/EmptyState';
import SeoHead from '../../components/SeoHead';

const EMPTY_VENDOR = {
  vendorName: '',
  companyName: '',
  contactPerson: '',
  email: '',
  phone: '',
  address: '',
  gstNumber: '',
};

export default function AdminVendors() {
  const [vendors, setVendors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  const [formOpen, setFormOpen] = useState(false);
  const [editingVendor, setEditingVendor] = useState(null);
  const [form, setForm] = useState(EMPTY_VENDOR);
  const [saving, setSaving] = useState(false);

  const [vendorDetail, setVendorDetail] = useState(null);
  const [detailLoading, setDetailLoading] = useState(false);

  const loadVendors = useCallback(async () => {
    setLoading(true);
    try {
      const res = await vendorsApi.list({ search, limit: 100 });
      setVendors(res.data || []);
    } catch (err) {
      toast.error(getApiErrorMessage(err, 'Failed to load vendors'));
    } finally {
      setLoading(false);
    }
  }, [search]);

  useEffect(() => {
    const timer = setTimeout(loadVendors, 200);
    return () => clearTimeout(timer);
  }, [loadVendors]);

  const openAdd = () => {
    setEditingVendor(null);
    setForm(EMPTY_VENDOR);
    setFormOpen(true);
  };

  const openEdit = (v) => {
    setEditingVendor(v);
    setForm({
      vendorName: v.vendorName,
      companyName: v.companyName,
      contactPerson: v.contactPerson,
      email: v.email,
      phone: v.phone,
      address: v.address,
      gstNumber: v.gstNumber || '',
    });
    setFormOpen(true);
  };

  const openDetails = async (vendorId) => {
    setDetailLoading(true);
    setVendorDetail({ _id: vendorId });
    try {
      const res = await vendorsApi.getById(vendorId);
      setVendorDetail(res.data);
    } catch (err) {
      toast.error(getApiErrorMessage(err, 'Failed to fetch vendor history'));
      setVendorDetail(null);
    } finally {
      setDetailLoading(false);
    }
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      if (editingVendor) {
        await vendorsApi.update(editingVendor._id, form);
        toast.success('Vendor updated successfully');
      } else {
        await vendorsApi.create(form);
        toast.success('Vendor added successfully');
      }
      setFormOpen(false);
      await loadVendors();
    } catch (err) {
      toast.error(getApiErrorMessage(err, 'Failed to save vendor'));
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <SeoHead
        title="Vendor Management | Admin Portal - Motobond Industries"
        description="Manage tape suppliers, contact records, GST details, and vendor-wise purchase history."
      />

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
        <div>
          <h2 className="text-base font-bold text-slate-900">Vendor & Supplier Directory</h2>
          <p className="mt-0.5 text-sm text-slate-500">
            Track multi-vendor sourcing, contact details, products supplied, and total spend.
          </p>
        </div>
        <button
          type="button"
          onClick={openAdd}
          className="inline-flex items-center gap-2 rounded-xl bg-[#0B192C] px-4 py-2.5 text-xs font-semibold text-white hover:bg-slate-800 transition self-start sm:self-auto"
        >
          <Plus className="h-4 w-4" />
          Add Vendor
        </button>
      </div>

      <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs">
        <div className="relative max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search vendor, company, contact, or GST..."
            className="w-full rounded-lg border border-slate-300 pl-9 pr-3.5 py-2 text-sm focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20"
          />
        </div>
      </div>

      <div className="rounded-xl border border-slate-200 bg-white shadow-xs overflow-hidden">
        {loading ? (
          <TableSkeleton rows={6} cols={6} />
        ) : vendors.length === 0 ? (
          <EmptyState
            title="No vendors found"
            description="Add a supplier record to start tracking vendor-wise tape purchases."
            icon={Users}
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-200 text-sm">
              <thead className="bg-slate-50 text-left text-xs font-semibold uppercase tracking-wider text-slate-500">
                <tr>
                  <th className="px-4 py-3.5">Vendor / Company</th>
                  <th className="px-4 py-3.5">Contact Person</th>
                  <th className="px-4 py-3.5">GSTIN</th>
                  <th className="px-4 py-3.5 text-right">Orders / SKUs</th>
                  <th className="px-4 py-3.5 text-right">Supplied Length</th>
                  <th className="px-4 py-3.5 text-right">Total Spend</th>
                  <th className="px-4 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {vendors.map((v) => (
                  <tr key={v._id} className="hover:bg-slate-50/70">
                    <td className="px-4 py-3.5">
                      <div className="font-semibold text-slate-900">{v.companyName}</div>
                      <div className="text-xs text-slate-500">{v.vendorName}</div>
                    </td>
                    <td className="px-4 py-3.5 text-xs">
                      <div className="font-medium text-slate-900">{v.contactPerson}</div>
                      <div className="text-slate-500">
                        {v.email} • {v.phone}
                      </div>
                    </td>
                    <td className="px-4 py-3.5 font-mono text-xs text-slate-600">
                      {v.gstNumber || '—'}
                    </td>
                    <td className="px-4 py-3.5 text-right font-mono text-xs">
                      <span className="font-semibold text-slate-900">{v.totalOrders || 0}</span> POs
                      <span className="block text-slate-400">
                        {v.uniqueProductsCount || 0} products
                      </span>
                    </td>
                    <td className="px-4 py-3.5 text-right font-mono font-medium text-slate-900">
                      {formatMetres(v.totalLengthSupplied)}
                    </td>
                    <td className="px-4 py-3.5 text-right font-mono font-semibold text-slate-900">
                      {formatCurrency(v.totalSpend)}
                    </td>
                    <td className="px-4 py-3.5 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => openDetails(v._id)}
                          className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100"
                        >
                          <Eye className="h-3.5 w-3.5" />
                          History
                        </button>
                        <button
                          type="button"
                          onClick={() => openEdit(v)}
                          className="rounded-lg border border-slate-200 p-1.5 text-slate-600 hover:bg-slate-100"
                          title="Edit Vendor"
                        >
                          <Edit2 className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Add/Edit Vendor Modal */}
      <Modal
        isOpen={formOpen}
        onClose={() => setFormOpen(false)}
        title={editingVendor ? 'Edit Vendor Profile' : 'Add New Vendor'}
      >
        <form onSubmit={handleSave} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Vendor Name *
              </label>
              <input
                type="text"
                required
                value={form.vendorName}
                onChange={(e) => setForm({ ...form, vendorName: e.target.value })}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Company Name *
              </label>
              <input
                type="text"
                required
                value={form.companyName}
                onChange={(e) => setForm({ ...form, companyName: e.target.value })}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Contact Person *
              </label>
              <input
                type="text"
                required
                value={form.contactPerson}
                onChange={(e) => setForm({ ...form, contactPerson: e.target.value })}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Phone Number *
              </label>
              <input
                type="text"
                required
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Email *</label>
              <input
                type="email"
                required
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                GST Number (Optional)
              </label>
              <input
                type="text"
                value={form.gstNumber}
                onChange={(e) => setForm({ ...form, gstNumber: e.target.value.toUpperCase() })}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm font-mono uppercase"
              />
            </div>
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Address *</label>
            <textarea
              rows={2}
              required
              value={form.address}
              onChange={(e) => setForm({ ...form, address: e.target.value })}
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
              {saving ? 'Saving...' : editingVendor ? 'Update Vendor' : 'Add Vendor'}
            </button>
          </div>
        </form>
      </Modal>

      {/* Vendor Detail & Purchase History Modal */}
      <Modal
        isOpen={Boolean(vendorDetail)}
        onClose={() => setVendorDetail(null)}
        title={vendorDetail?.companyName || 'Vendor History'}
        subtitle={
          vendorDetail?.contactPerson
            ? `Contact: ${vendorDetail.contactPerson} • ${vendorDetail.phone || ''}`
            : ''
        }
        maxWidth="max-w-4xl"
      >
        {detailLoading ? (
          <div className="py-10 text-center text-sm text-slate-500">
            Loading vendor purchase history...
          </div>
        ) : vendorDetail ? (
          <div className="space-y-6">
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div className="rounded-xl bg-slate-50 p-3 border border-slate-200">
                <p className="text-[11px] text-slate-500">Total Orders</p>
                <p className="mt-1 font-mono text-lg font-bold text-slate-900">
                  {vendorDetail.summary?.totalOrders || 0}
                </p>
              </div>
              <div className="rounded-xl bg-slate-50 p-3 border border-slate-200">
                <p className="text-[11px] text-slate-500">Rolls Supplied</p>
                <p className="mt-1 font-mono text-lg font-bold text-slate-900">
                  {vendorDetail.summary?.totalRollsSupplied || 0}
                </p>
              </div>
              <div className="rounded-xl bg-slate-50 p-3 border border-slate-200">
                <p className="text-[11px] text-slate-500">Total Length</p>
                <p className="mt-1 font-mono text-lg font-bold text-blue-700">
                  {formatMetres(vendorDetail.summary?.totalLengthSupplied)}
                </p>
              </div>
              <div className="rounded-xl bg-slate-50 p-3 border border-slate-200">
                <p className="text-[11px] text-slate-500">Total Purchase Cost</p>
                <p className="mt-1 font-mono text-lg font-bold text-slate-900">
                  {formatCurrency(vendorDetail.summary?.totalSpend)}
                </p>
              </div>
            </div>

            <div>
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">
                Products Purchased From This Vendor ({vendorDetail.productsSupplied?.length || 0})
              </h4>
              <div className="max-h-48 overflow-y-auto rounded-xl border border-slate-200">
                <table className="min-w-full divide-y divide-slate-200 text-xs">
                  <thead className="bg-slate-50 text-left font-semibold text-slate-500">
                    <tr>
                      <th className="px-3 py-2">Product</th>
                      <th className="px-3 py-2 text-right">Orders</th>
                      <th className="px-3 py-2 text-right">Rolls</th>
                      <th className="px-3 py-2 text-right">Length</th>
                      <th className="px-3 py-2 text-right">Spend</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {(vendorDetail.productsSupplied || []).map((item) => (
                      <tr key={item.product._id}>
                        <td className="px-3 py-2">
                          <span className="font-semibold text-slate-900">{item.product.name}</span>
                          <span className="ml-2 font-mono text-blue-700">{item.product.sku}</span>
                        </td>
                        <td className="px-3 py-2 text-right">{item.ordersCount}</td>
                        <td className="px-3 py-2 text-right">{item.totalRolls}</td>
                        <td className="px-3 py-2 text-right font-mono">
                          {formatMetres(item.totalLength)}
                        </td>
                        <td className="px-3 py-2 text-right font-mono font-semibold">
                          {formatCurrency(item.totalAmount)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            <div>
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">
                Purchase Order History ({vendorDetail.purchases?.length || 0})
              </h4>
              <div className="max-h-56 overflow-y-auto rounded-xl border border-slate-200">
                <table className="min-w-full divide-y divide-slate-200 text-xs">
                  <thead className="bg-slate-50 text-left font-semibold text-slate-500">
                    <tr>
                      <th className="px-3 py-2">PO #</th>
                      <th className="px-3 py-2">Invoice #</th>
                      <th className="px-3 py-2">Date</th>
                      <th className="px-3 py-2">Product</th>
                      <th className="px-3 py-2 text-right">Rolls × Len</th>
                      <th className="px-3 py-2 text-right">Total Cost</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {(vendorDetail.purchases || []).map((po) => (
                      <tr key={po._id}>
                        <td className="px-3 py-2 font-mono font-semibold">{po.purchaseNumber}</td>
                        <td className="px-3 py-2 font-mono">{po.invoiceNumber}</td>
                        <td className="px-3 py-2 text-slate-500">{formatDate(po.purchaseDate)}</td>
                        <td className="px-3 py-2">{po.product?.name}</td>
                        <td className="px-3 py-2 text-right font-mono">
                          {po.numberOfRolls} × {po.lengthPerRoll}m
                        </td>
                        <td className="px-3 py-2 text-right font-mono font-semibold">
                          {formatCurrency(po.totalAmount)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        ) : null}
      </Modal>
    </div>
  );
}
