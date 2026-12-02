import React, { useEffect, useState } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { PackagePlus, CheckCircle2, ArrowRight } from 'lucide-react';
import {
  productsApi,
  vendorsApi,
  purchasesApi,
  getApiErrorMessage,
} from '../../services/api';
import { formatCurrency, formatMetres } from '../../utils/formatters';
import SeoHead from '../../components/SeoHead';

export default function EmployeeReceiveStock() {
  const [searchParams] = useSearchParams();
  const initialProductId = searchParams.get('productId') || '';

  const [products, setProducts] = useState([]);
  const [vendors, setVendors] = useState([]);
  const [loadingInit, setLoadingInit] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [receiptResult, setReceiptResult] = useState(null);

  const [form, setForm] = useState({
    productId: initialProductId,
    vendorId: '',
    numberOfRolls: 1,
    lengthPerRoll: '',
    purchasePrice: '',
    invoiceNumber: '',
    purchaseDate: new Date().toISOString().slice(0, 10),
    remarks: '',
  });

  useEffect(() => {
    async function fetchOptions() {
      setLoadingInit(true);
      try {
        const [prodRes, vendRes] = await Promise.all([
          productsApi.list({ status: 'active', limit: 500 }),
          vendorsApi.list({ limit: 200 }),
        ]);
        const prodList = prodRes.data || [];
        const vendList = vendRes.data || [];
        setProducts(prodList);
        setVendors(vendList);

        if (initialProductId) {
          const match = prodList.find((p) => p._id === initialProductId);
          if (match) {
            setForm((prev) => ({
              ...prev,
              productId: match._id,
              lengthPerRoll: match.standardRollLength,
              purchasePrice: match.purchasePrice,
            }));
          }
        }
      } catch (err) {
        toast.error(getApiErrorMessage(err, 'Failed to load products and vendors'));
      } finally {
        setLoadingInit(false);
      }
    }
    fetchOptions();
  }, [initialProductId]);

  const handleProductChange = (productId) => {
    const selected = products.find((p) => p._id === productId);
    setForm((prev) => ({
      ...prev,
      productId,
      lengthPerRoll: selected ? selected.standardRollLength : prev.lengthPerRoll,
      purchasePrice: selected ? selected.purchasePrice : prev.purchasePrice,
    }));
  };

  const selectedProduct = products.find((p) => p._id === form.productId);
  const rollCount = Math.max(0, parseInt(form.numberOfRolls, 10) || 0);
  const lengthPerRoll = Math.max(0, parseFloat(form.lengthPerRoll) || 0);
  const purchasePrice = Math.max(0, parseFloat(form.purchasePrice) || 0);
  const totalLength = Math.round((rollCount * lengthPerRoll + Number.EPSILON) * 100) / 100;
  const totalCost = Math.round((rollCount * purchasePrice + Number.EPSILON) * 100) / 100;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.productId) return toast.error('Please select a tape product');
    if (!form.vendorId) return toast.error('Please select a vendor');
    if (rollCount < 1) return toast.error('Number of rolls must be at least 1');
    if (lengthPerRoll <= 0) return toast.error('Length per roll must be greater than 0');
    if (!form.invoiceNumber.trim()) return toast.error('Invoice / reference number is required');

    setSubmitting(true);
    try {
      const res = await purchasesApi.create({
        productId: form.productId,
        vendorId: form.vendorId,
        numberOfRolls: rollCount,
        lengthPerRoll,
        purchasePrice,
        invoiceNumber: form.invoiceNumber.trim(),
        purchaseDate: form.purchaseDate,
        remarks: form.remarks.trim(),
      });
      toast.success(res.message || 'Stock received successfully');
      setReceiptResult(res.data);
      setForm((prev) => ({
        ...prev,
        numberOfRolls: 1,
        invoiceNumber: '',
        remarks: '',
      }));
    } catch (err) {
      toast.error(getApiErrorMessage(err, 'Failed to record stock receipt'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      <SeoHead
        title="Add New Stock | Employee Portal - Motobond Industries"
        description="Receive bulk tape rolls from vendors and automatically generate unique Roll IDs in MongoDB."
      />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Form */}
        <div className="lg:col-span-8 rounded-xl border border-slate-200 bg-white p-6 shadow-xs">
          <div className="flex items-center gap-3 border-b border-slate-100 pb-4">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700">
              <PackagePlus className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-slate-900">
                Receive Vendor Stock & Generate Roll IDs
              </h2>
              <p className="text-xs text-slate-500">
                Each received roll is assigned a unique Roll ID and logged as a stock-in
                transaction.
              </p>
            </div>
          </div>

          {loadingInit ? (
            <div className="py-10 text-center text-sm text-slate-500">
              Loading product catalog and vendors...
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="mt-5 space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Select Tape Product *
                  </label>
                  <select
                    required
                    value={form.productId}
                    onChange={(e) => handleProductChange(e.target.value)}
                    className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20"
                  >
                    <option value="">-- Choose Product (SKU) --</option>
                    {products.map((p) => (
                      <option key={p._id} value={p._id}>
                        {p.sku} — {p.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Select Vendor *
                  </label>
                  <select
                    required
                    value={form.vendorId}
                    onChange={(e) => setForm({ ...form, vendorId: e.target.value })}
                    className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20"
                  >
                    <option value="">-- Choose Supplier --</option>
                    {vendors.map((v) => (
                      <option key={v._id} value={v._id}>
                        {v.companyName} ({v.vendorName})
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Number of Rolls *
                  </label>
                  <input
                    type="number"
                    min="1"
                    max="500"
                    step="1"
                    required
                    value={form.numberOfRolls}
                    onChange={(e) => setForm({ ...form, numberOfRolls: e.target.value })}
                    className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm font-mono focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Length per Roll (metres) *
                  </label>
                  <input
                    type="number"
                    min="0.1"
                    step="0.01"
                    required
                    value={form.lengthPerRoll}
                    onChange={(e) => setForm({ ...form, lengthPerRoll: e.target.value })}
                    placeholder="e.g., 100"
                    className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm font-mono focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Purchase Price / Roll (₹) *
                  </label>
                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    required
                    value={form.purchasePrice}
                    onChange={(e) => setForm({ ...form, purchasePrice: e.target.value })}
                    placeholder="e.g., 1200"
                    className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm font-mono focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Invoice / Reference Number *
                  </label>
                  <input
                    type="text"
                    required
                    value={form.invoiceNumber}
                    onChange={(e) => setForm({ ...form, invoiceNumber: e.target.value })}
                    placeholder="e.g., INV-2026-0412"
                    className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm font-mono focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Purchase Date *
                  </label>
                  <input
                    type="date"
                    required
                    value={form.purchaseDate}
                    onChange={(e) => setForm({ ...form, purchaseDate: e.target.value })}
                    className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Remarks (Optional)
                </label>
                <textarea
                  rows={2}
                  value={form.remarks}
                  onChange={(e) => setForm({ ...form, remarks: e.target.value })}
                  placeholder="Shelf bay assignment, batch quality note, or transport reference..."
                  className="w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20"
                />
              </div>

              <div className="pt-2 flex flex-wrap items-center gap-3">
                <button
                  type="submit"
                  disabled={submitting}
                  className="inline-flex items-center gap-2 rounded-xl bg-[#0B192C] px-6 py-2.5 text-sm font-semibold text-white hover:bg-slate-800 disabled:opacity-60 transition"
                >
                  {submitting ? 'Generating Rolls...' : 'Confirm & Receive Stock'}
                </button>
                <Link
                  to="/employee"
                  className="text-sm font-medium text-slate-600 hover:text-slate-900"
                >
                  Back to Inventory
                </Link>
              </div>
            </form>
          )}
        </div>

        {/* Live Summary & Receipt Output */}
        <div className="lg:col-span-4 space-y-5">
          <div className="rounded-xl border border-slate-200 bg-[#0B192C] p-6 text-white shadow-xs">
            <p className="text-xs font-semibold uppercase tracking-wider text-blue-300">
              Receipt Calculation
            </p>
            <h3 className="mt-1 text-base font-bold">
              {selectedProduct ? selectedProduct.name : 'Select a Tape Product'}
            </h3>
            {selectedProduct ? (
              <p className="mt-0.5 font-mono text-xs text-slate-400">
                {selectedProduct.sku} • Current Stock:{' '}
                {formatMetres(selectedProduct.totalAvailableLength)}
              </p>
            ) : null}

            <div className="mt-5 space-y-3 border-t border-white/10 pt-4 text-sm">
              <div className="flex justify-between">
                <span className="text-slate-400">Rolls to Generate</span>
                <span className="font-mono font-semibold">{rollCount} rolls</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Total Incoming Length</span>
                <span className="font-mono font-semibold text-emerald-300">
                  {formatMetres(totalLength)}
                </span>
              </div>
              <div className="flex justify-between border-t border-white/10 pt-3">
                <span className="text-slate-300 font-medium">Total Purchase Value</span>
                <span className="font-mono text-base font-bold text-white">
                  {formatCurrency(totalCost)}
                </span>
              </div>
            </div>
          </div>

          {receiptResult ? (
            <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-5">
              <div className="flex items-center gap-2 text-emerald-900 font-bold text-sm">
                <CheckCircle2 className="h-5 w-5 text-emerald-600" />
                Batch Saved: {receiptResult.summary.purchaseNumber}
              </div>
              <p className="mt-1 text-xs text-emerald-800">
                Created {receiptResult.rollIds.length} individual rolls totaling{' '}
                <strong>{receiptResult.summary.totalLength}m</strong>.
              </p>
              <div className="mt-3 max-h-40 overflow-y-auto flex flex-wrap gap-1.5">
                {receiptResult.rollIds.map((rid) => (
                  <span
                    key={rid}
                    className="rounded-md bg-white px-2 py-1 font-mono text-[11px] font-semibold text-emerald-800 ring-1 ring-emerald-200"
                  >
                    {rid}
                  </span>
                ))}
              </div>
              <div className="mt-4 flex gap-3">
                <Link
                  to="/employee/cut"
                  className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-800 hover:underline"
                >
                  Go to Tape Cutting <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
}
