import React, { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { Search, Eye, ShoppingCart, PackagePlus } from 'lucide-react';
import { purchasesApi, vendorsApi, productsApi, getApiErrorMessage } from '../../services/api';
import { formatCurrency, formatMetres, formatDate } from '../../utils/formatters';
import Pagination from '../../components/Pagination';
import Modal from '../../components/Modal';
import StatusBadge from '../../components/StatusBadge';
import { TableSkeleton } from '../../components/Skeleton';
import EmptyState from '../../components/EmptyState';
import SeoHead from '../../components/SeoHead';

export default function AdminPurchases() {
  const [purchases, setPurchases] = useState([]);
  const [vendors, setVendors] = useState([]);
  const [products, setProducts] = useState([]);
  const [pagination, setPagination] = useState(null);
  const [loading, setLoading] = useState(true);

  const [search, setSearch] = useState('');
  const [vendorId, setVendorId] = useState('');
  const [productId, setProductId] = useState('');
  const [page, setPage] = useState(1);

  const [selectedPurchase, setSelectedPurchase] = useState(null);
  const [detailLoading, setDetailLoading] = useState(false);

  useEffect(() => {
    Promise.all([
      vendorsApi.list({ limit: 200 }),
      productsApi.list({ status: 'all', limit: 500 }),
    ])
      .then(([vRes, pRes]) => {
        setVendors(vRes.data || []);
        setProducts(pRes.data || []);
      })
      .catch(() => {});
  }, []);

  const loadPurchases = useCallback(async () => {
    setLoading(true);
    try {
      const res = await purchasesApi.list({
        search,
        vendorId,
        productId,
        page,
        limit: 25,
      });
      setPurchases(res.data || []);
      setPagination(res.pagination || null);
    } catch (err) {
      toast.error(getApiErrorMessage(err, 'Failed to load purchases'));
    } finally {
      setLoading(false);
    }
  }, [search, vendorId, productId, page]);

  useEffect(() => {
    const timer = setTimeout(loadPurchases, 200);
    return () => clearTimeout(timer);
  }, [loadPurchases]);

  const openDetails = async (id) => {
    setDetailLoading(true);
    setSelectedPurchase({ _id: id });
    try {
      const res = await purchasesApi.getById(id);
      setSelectedPurchase(res.data);
    } catch (err) {
      toast.error(getApiErrorMessage(err, 'Failed to load purchase details'));
      setSelectedPurchase(null);
    } finally {
      setDetailLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <SeoHead
        title="Purchase Management | Admin Portal - Motobond Industries"
        description="Track vendor-wise and product-wise tape purchases, roll batches, lengths, and total costs."
      />

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
        <div>
          <h2 className="text-base font-bold text-slate-900">Purchase Orders & Stock Receipts</h2>
          <p className="mt-0.5 text-sm text-slate-500">
            Vendor-wise and product-wise procurement history with roll-level traceability.
          </p>
        </div>
        <Link
          to="/employee/receive"
          className="inline-flex items-center gap-2 rounded-xl bg-[#0B192C] px-4 py-2.5 text-xs font-semibold text-white hover:bg-slate-800 transition self-start sm:self-auto"
        >
          <PackagePlus className="h-4 w-4" />
          Record New Purchase
        </Link>
      </div>

      {/* Filters */}
      <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
          <div className="md:col-span-4 relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              placeholder="Search Purchase # or Invoice #..."
              className="w-full rounded-lg border border-slate-300 pl-9 pr-3.5 py-2 text-sm focus:border-blue-600 focus:outline-none"
            />
          </div>

          <div className="md:col-span-4">
            <select
              value={vendorId}
              onChange={(e) => {
                setVendorId(e.target.value);
                setPage(1);
              }}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-blue-600 focus:outline-none"
            >
              <option value="">All Vendors</option>
              {vendors.map((v) => (
                <option key={v._id} value={v._id}>
                  {v.companyName}
                </option>
              ))}
            </select>
          </div>

          <div className="md:col-span-4">
            <select
              value={productId}
              onChange={(e) => {
                setProductId(e.target.value);
                setPage(1);
              }}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-blue-600 focus:outline-none"
            >
              <option value="">All Products</option>
              {products.map((p) => (
                <option key={p._id} value={p._id}>
                  {p.sku} — {p.name}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Table */}
      <div className="rounded-xl border border-slate-200 bg-white shadow-xs overflow-hidden">
        {loading ? (
          <TableSkeleton rows={8} cols={7} />
        ) : purchases.length === 0 ? (
          <EmptyState
            title="No purchase records found"
            description="Adjust your filters or record a new vendor stock receipt."
            icon={ShoppingCart}
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-200 text-sm">
              <thead className="bg-slate-50 text-left text-xs font-semibold uppercase tracking-wider text-slate-500">
                <tr>
                  <th className="px-4 py-3.5">Purchase # / Invoice</th>
                  <th className="px-4 py-3.5">Purchase Date</th>
                  <th className="px-4 py-3.5">Vendor</th>
                  <th className="px-4 py-3.5">Product</th>
                  <th className="px-4 py-3.5 text-right">Rolls</th>
                  <th className="px-4 py-3.5 text-right">Total Length</th>
                  <th className="px-4 py-3.5 text-right">Total Cost</th>
                  <th className="px-4 py-3.5 text-right">Details</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {purchases.map((po) => (
                  <tr key={po._id} className="hover:bg-slate-50/70">
                    <td className="px-4 py-3.5">
                      <div className="font-mono text-xs font-bold text-slate-900">
                        {po.purchaseNumber}
                      </div>
                      <div className="font-mono text-[11px] text-slate-500">
                        Inv: {po.invoiceNumber}
                      </div>
                    </td>
                    <td className="px-4 py-3.5 text-xs text-slate-600 whitespace-nowrap">
                      {formatDate(po.purchaseDate)}
                    </td>
                    <td className="px-4 py-3.5 text-xs font-medium text-slate-900">
                      {po.vendor?.companyName || po.vendor?.vendorName || '—'}
                    </td>
                    <td className="px-4 py-3.5">
                      <div className="font-medium text-slate-900">{po.product?.name}</div>
                      <div className="font-mono text-[11px] text-blue-700">{po.product?.sku}</div>
                    </td>
                    <td className="px-4 py-3.5 text-right font-mono font-semibold text-slate-900">
                      {po.numberOfRolls}
                    </td>
                    <td className="px-4 py-3.5 text-right font-mono text-slate-900">
                      {formatMetres(po.totalLength)}
                    </td>
                    <td className="px-4 py-3.5 text-right font-mono font-semibold text-slate-900">
                      {formatCurrency(po.totalAmount)}
                    </td>
                    <td className="px-4 py-3.5 text-right">
                      <button
                        type="button"
                        onClick={() => openDetails(po._id)}
                        className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100"
                      >
                        <Eye className="h-3.5 w-3.5" />
                        View
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        <Pagination pagination={pagination} onPageChange={setPage} />
      </div>

      {/* Purchase Detail Modal */}
      <Modal
        isOpen={Boolean(selectedPurchase)}
        onClose={() => setSelectedPurchase(null)}
        title={selectedPurchase?.purchaseNumber || 'Purchase Details'}
        subtitle={
          selectedPurchase?.invoiceNumber
            ? `Invoice: ${selectedPurchase.invoiceNumber} • Date: ${formatDate(
                selectedPurchase.purchaseDate
              )}`
            : ''
        }
        maxWidth="max-w-3xl"
      >
        {detailLoading ? (
          <div className="py-10 text-center text-sm text-slate-500">
            Loading purchase & roll batch...
          </div>
        ) : selectedPurchase ? (
          <div className="space-y-5">
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div className="rounded-xl bg-slate-50 p-3 border border-slate-200">
                <p className="text-[11px] text-slate-500">Rolls Received</p>
                <p className="mt-1 font-mono text-lg font-bold text-slate-900">
                  {selectedPurchase.numberOfRolls}
                </p>
              </div>
              <div className="rounded-xl bg-slate-50 p-3 border border-slate-200">
                <p className="text-[11px] text-slate-500">Length / Roll</p>
                <p className="mt-1 font-mono text-lg font-bold text-slate-900">
                  {formatMetres(selectedPurchase.lengthPerRoll)}
                </p>
              </div>
              <div className="rounded-xl bg-slate-50 p-3 border border-slate-200">
                <p className="text-[11px] text-slate-500">Total Purchased</p>
                <p className="mt-1 font-mono text-lg font-bold text-blue-700">
                  {formatMetres(selectedPurchase.totalLength)}
                </p>
              </div>
              <div className="rounded-xl bg-slate-50 p-3 border border-slate-200">
                <p className="text-[11px] text-slate-500">Total Cost</p>
                <p className="mt-1 font-mono text-lg font-bold text-slate-900">
                  {formatCurrency(selectedPurchase.totalAmount)}
                </p>
              </div>
            </div>

            <div className="rounded-xl border border-slate-200 p-4 text-xs space-y-1 bg-slate-50/50">
              <p>
                <span className="font-semibold text-slate-700">Vendor:</span>{' '}
                {selectedPurchase.vendor?.companyName} ({selectedPurchase.vendor?.contactPerson})
              </p>
              <p>
                <span className="font-semibold text-slate-700">Product:</span>{' '}
                {selectedPurchase.product?.name} ({selectedPurchase.product?.sku})
              </p>
              {selectedPurchase.remarks ? (
                <p>
                  <span className="font-semibold text-slate-700">Remarks:</span>{' '}
                  {selectedPurchase.remarks}
                </p>
              ) : null}
            </div>

            <div>
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">
                Generated Individual Rolls ({selectedPurchase.rolls?.length || 0})
              </h4>
              <div className="max-h-56 overflow-y-auto rounded-xl border border-slate-200">
                <table className="min-w-full divide-y divide-slate-200 text-xs">
                  <thead className="bg-slate-50 text-left font-semibold text-slate-500">
                    <tr>
                      <th className="px-3 py-2">Roll ID</th>
                      <th className="px-3 py-2 text-right">Original Length</th>
                      <th className="px-3 py-2 text-right">Current Remaining</th>
                      <th className="px-3 py-2">Current Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {(selectedPurchase.rolls || []).map((r) => (
                      <tr key={r._id}>
                        <td className="px-3 py-2 font-mono font-semibold">{r.rollId}</td>
                        <td className="px-3 py-2 text-right font-mono">{r.originalLength}m</td>
                        <td className="px-3 py-2 text-right font-mono font-semibold">
                          {r.remainingLength}m
                        </td>
                        <td className="px-3 py-2">
                          <StatusBadge status={r.status} />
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
