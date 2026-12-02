import React, { useEffect, useState, useCallback } from 'react';
import toast from 'react-hot-toast';
import { Search, History, ArrowUpDown } from 'lucide-react';
import { transactionsApi, getApiErrorMessage } from '../../services/api';
import { formatDateTime } from '../../utils/formatters';
import StatusBadge from '../../components/StatusBadge';
import Pagination from '../../components/Pagination';
import { TableSkeleton } from '../../components/Skeleton';
import EmptyState from '../../components/EmptyState';
import SeoHead from '../../components/SeoHead';

export default function EmployeeHistory() {
  const [transactions, setTransactions] = useState([]);
  const [pagination, setPagination] = useState(null);
  const [loading, setLoading] = useState(true);

  const [search, setSearch] = useState('');
  const [type, setType] = useState('all');
  const [sort, setSort] = useState('newest');
  const [page, setPage] = useState(1);

  const loadHistory = useCallback(async () => {
    setLoading(true);
    try {
      const res = await transactionsApi.list({
        search,
        type,
        sort,
        page,
        limit: 25,
      });
      setTransactions(res.data || []);
      setPagination(res.pagination || null);
    } catch (err) {
      toast.error(getApiErrorMessage(err, 'Failed to load stock history'));
    } finally {
      setLoading(false);
    }
  }, [search, type, sort, page]);

  useEffect(() => {
    const timer = setTimeout(loadHistory, 200);
    return () => clearTimeout(timer);
  }, [loadHistory]);

  return (
    <div className="space-y-6">
      <SeoHead
        title="Stock History | Employee Portal - Motobond Industries"
        description="Audit every stock-in, tape cut, adjustment, and damage transaction across Motobond Industries inventory."
      />

      {/* Filter Bar */}
      <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
          <div className="md:col-span-6 relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              placeholder="Search Transaction ID, Roll ID, Product name, or SKU..."
              className="w-full rounded-lg border border-slate-300 pl-9 pr-3.5 py-2 text-sm focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20"
            />
          </div>

          <div className="md:col-span-3">
            <select
              value={type}
              onChange={(e) => {
                setType(e.target.value);
                setPage(1);
              }}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20"
            >
              <option value="all">All Transaction Types</option>
              <option value="stock_in">Stock In (Receipts)</option>
              <option value="cut">Tape Cuts</option>
              <option value="adjustment">Adjustments</option>
              <option value="damage">Damaged Stock</option>
            </select>
          </div>

          <div className="md:col-span-3 relative">
            <ArrowUpDown className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
            <select
              value={sort}
              onChange={(e) => {
                setSort(e.target.value);
                setPage(1);
              }}
              className="w-full rounded-lg border border-slate-300 bg-white pl-9 pr-3 py-2 text-sm focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20"
            >
              <option value="newest">Newest First</option>
              <option value="oldest">Oldest First</option>
              <option value="quantity_desc">Largest Quantity</option>
              <option value="quantity_asc">Smallest Quantity</option>
            </select>
          </div>
        </div>
      </div>

      {/* Transactions Table */}
      <div className="rounded-xl border border-slate-200 bg-white shadow-xs overflow-hidden">
        {loading ? (
          <TableSkeleton rows={8} cols={7} />
        ) : transactions.length === 0 ? (
          <EmptyState
            title="No stock transactions found"
            description="Transactions are recorded automatically whenever stock is received, cut, adjusted, or marked damaged."
            icon={History}
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-200 text-sm">
              <thead className="bg-slate-50 text-left text-xs font-semibold uppercase tracking-wider text-slate-500">
                <tr>
                  <th className="px-4 py-3.5">Transaction ID</th>
                  <th className="px-4 py-3.5">Product</th>
                  <th className="px-4 py-3.5">Roll ID</th>
                  <th className="px-4 py-3.5">Type</th>
                  <th className="px-4 py-3.5 text-right">Quantity</th>
                  <th className="px-4 py-3.5 text-right">Prev → New Length</th>
                  <th className="px-4 py-3.5">Date & Time</th>
                  <th className="px-4 py-3.5">Remarks</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {transactions.map((txn) => (
                  <tr key={txn._id} className="hover:bg-slate-50/70">
                    <td className="px-4 py-3 font-mono text-xs font-semibold text-slate-900">
                      {txn.transactionId}
                    </td>
                    <td className="px-4 py-3">
                      <div className="font-medium text-slate-900">
                        {txn.product?.name || 'Unknown Product'}
                      </div>
                      <div className="font-mono text-[11px] text-slate-500">
                        {txn.product?.sku || ''}
                      </div>
                    </td>
                    <td className="px-4 py-3 font-mono text-xs font-semibold text-blue-700">
                      {txn.rollId}
                    </td>
                    <td className="px-4 py-3">
                      <StatusBadge status={txn.type} />
                    </td>
                    <td className="px-4 py-3 text-right font-mono font-semibold text-slate-900">
                      {txn.type === 'stock_in' ? `+${txn.quantity}m` : `${txn.quantity}m`}
                    </td>
                    <td className="px-4 py-3 text-right font-mono text-xs text-slate-600">
                      {txn.previousLength}m →{' '}
                      <span className="font-semibold text-slate-900">{txn.newLength}m</span>
                    </td>
                    <td className="px-4 py-3 text-xs text-slate-500 whitespace-nowrap">
                      {formatDateTime(txn.createdAt)}
                    </td>
                    <td className="px-4 py-3 text-xs text-slate-600 max-w-xs truncate">
                      {txn.remarks || '—'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        <Pagination pagination={pagination} onPageChange={setPage} />
      </div>
    </div>
  );
}
