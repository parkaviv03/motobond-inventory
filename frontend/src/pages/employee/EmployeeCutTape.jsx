import React, { useEffect, useState, useCallback, useRef } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import {
  Scissors,
  CheckCircle2,
  AlertTriangle,
  Search,
  ArrowRight,
} from 'lucide-react';
import { productsApi, rollsApi, getApiErrorMessage } from '../../services/api';
import { formatMetres, formatDate } from '../../utils/formatters';
import StatusBadge from '../../components/StatusBadge';
import ConfirmDialog from '../../components/ConfirmDialog';
import SeoHead from '../../components/SeoHead';

export default function EmployeeCutTape() {
  const [searchParams] = useSearchParams();
  const initialProductId = searchParams.get('productId') || '';
  const initialRollId = searchParams.get('rollId') || '';

  const [products, setProducts] = useState([]);
  const [selectedProductId, setSelectedProductId] = useState(initialProductId);
  const [availableRolls, setAvailableRolls] = useState([]);
  const [selectedRollId, setSelectedRollId] = useState(initialRollId);
  const preferredRollRef = useRef(initialRollId);
  const [cutLength, setCutLength] = useState('');
  const [remarks, setRemarks] = useState('');

  const [loadingProducts, setLoadingProducts] = useState(true);
  const [loadingRolls, setLoadingRolls] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [lastCutResult, setLastCutResult] = useState(null);

  // Quick Roll ID lookup
  const [quickRollSearch, setQuickRollSearch] = useState('');

  // Damage dialog
  const [damageOpen, setDamageOpen] = useState(false);
  const [damageLoading, setDamageLoading] = useState(false);

  useEffect(() => {
    productsApi
      .list({ status: 'active', stockStatus: 'available', limit: 500 })
      .then((res) => setProducts(res.data || []))
      .catch((err) => toast.error(getApiErrorMessage(err, 'Failed to load available products')))
      .finally(() => setLoadingProducts(false));
  }, []);

  const loadProductRolls = useCallback(async (productId, preferRollId = '') => {
    if (!productId) {
      setAvailableRolls([]);
      setSelectedRollId('');
      return;
    }
    setLoadingRolls(true);
    try {
      const res = await rollsApi.getByProduct(productId, { status: 'available' });
      const rolls = (res.data || []).filter((r) => r.remainingLength > 0);
      setAvailableRolls(rolls);
      if (preferRollId && rolls.some((r) => r.rollId === preferRollId)) {
        setSelectedRollId(preferRollId);
      } else if (rolls.length > 0) {
        setSelectedRollId(rolls[0].rollId);
      } else {
        setSelectedRollId('');
      }
    } catch (err) {
      toast.error(getApiErrorMessage(err, 'Failed to fetch available rolls'));
    } finally {
      setLoadingRolls(false);
    }
  }, []);

  useEffect(() => {
    if (selectedProductId) {
      const prefer = preferredRollRef.current;
      preferredRollRef.current = '';
      loadProductRolls(selectedProductId, prefer);
    }
  }, [selectedProductId, loadProductRolls]);

  const handleQuickLookup = async (e) => {
    e.preventDefault();
    const code = quickRollSearch.trim().toUpperCase();
    if (!code) return;
    try {
      const res = await rollsApi.getById(code);
      const roll = res.data;
      if (roll.status !== 'available') {
        toast.error(`Roll ${roll.rollId} is ${roll.status} and cannot be cut.`);
        return;
      }
      preferredRollRef.current = roll.rollId;
      if (selectedProductId === roll.product._id) {
        preferredRollRef.current = '';
        await loadProductRolls(roll.product._id, roll.rollId);
      } else {
        setSelectedProductId(roll.product._id);
      }
      setSelectedRollId(roll.rollId);
      toast.success(`Loaded ${roll.rollId} (${roll.remainingLength}m available)`);
    } catch (err) {
      toast.error(getApiErrorMessage(err, `Roll "${code}" not found`));
    }
  };

  const selectedRoll = availableRolls.find((r) => r.rollId === selectedRollId);
  const currentLength = selectedRoll ? selectedRoll.remainingLength : 0;
  const parsedCut = parseFloat(cutLength);
  const isValidCut =
    selectedRoll &&
    Number.isFinite(parsedCut) &&
    parsedCut > 0 &&
    parsedCut <= currentLength;
  const previewRemaining =
    selectedRoll && Number.isFinite(parsedCut)
      ? Math.round((currentLength - parsedCut + Number.EPSILON) * 100) / 100
      : currentLength;

  const handleCutSubmit = async (e) => {
    e.preventDefault();
    if (!selectedRoll) return toast.error('Please select an available roll');
    if (!Number.isFinite(parsedCut) || parsedCut <= 0) {
      return toast.error('Cutting length must be greater than zero');
    }
    if (parsedCut > currentLength) {
      return toast.error(
        `Cannot cut ${parsedCut}m — only ${currentLength}m available on ${selectedRoll.rollId}`
      );
    }

    setSubmitting(true);
    try {
      const res = await rollsApi.cut({
        rollId: selectedRoll.rollId,
        cutLength: parsedCut,
        remarks: remarks.trim(),
      });
      toast.success(res.message);
      setLastCutResult(res.data);
      setCutLength('');
      setRemarks('');
      await loadProductRolls(selectedProductId, res.data.newLength > 0 ? selectedRoll.rollId : '');
      // Refresh product list counts silently
      productsApi
        .list({ status: 'active', stockStatus: 'available', limit: 500 })
        .then((pRes) => setProducts(pRes.data || []))
        .catch(() => {});
    } catch (err) {
      toast.error(getApiErrorMessage(err, 'Failed to process tape cut'));
    } finally {
      setSubmitting(false);
    }
  };

  const handleMarkDamaged = async () => {
    if (!selectedRoll) return;
    setDamageLoading(true);
    try {
      const res = await rollsApi.adjust(selectedRoll._id, {
        action: 'damage',
        remarks: remarks.trim() || 'Marked damaged at cutting station',
      });
      toast.success(res.message);
      setDamageOpen(false);
      setRemarks('');
      await loadProductRolls(selectedProductId);
    } catch (err) {
      toast.error(getApiErrorMessage(err, 'Failed to mark roll as damaged'));
    } finally {
      setDamageLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <SeoHead
        title="Tape Cutting Bench | Employee Portal - Motobond Industries"
        description="Cut required tape lengths from individual rolls with automatic balance updates and over-cut prevention."
      />

      {/* Quick Roll Lookup Bar */}
      <form
        onSubmit={handleQuickLookup}
        className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white p-4 shadow-xs"
      >
        <div>
          <h2 className="text-sm font-bold text-slate-900">Quick Roll ID Scan / Lookup</h2>
          <p className="text-xs text-slate-500">
            Enter a Roll ID directly (e.g., ROLL00001) or select product & roll below.
          </p>
        </div>
        <div className="flex gap-2">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
            <input
              type="text"
              value={quickRollSearch}
              onChange={(e) => setQuickRollSearch(e.target.value)}
              placeholder="ROLL00001"
              className="rounded-lg border border-slate-300 pl-9 pr-3 py-2 text-sm font-mono uppercase focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20"
            />
          </div>
          <button
            type="submit"
            className="rounded-lg bg-slate-900 px-4 py-2 text-xs font-semibold text-white hover:bg-slate-800 transition"
          >
            Load Roll
          </button>
        </div>
      </form>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Cutting Form */}
        <div className="lg:col-span-7 rounded-xl border border-slate-200 bg-white p-6 shadow-xs">
          <div className="flex items-center gap-3 border-b border-slate-100 pb-4">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-blue-700">
              <Scissors className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-slate-900">Tape Cutting / Stock Deduction</h2>
              <p className="text-xs text-slate-500">
                Updates the exact selected roll in place and returns remaining metres to inventory.
              </p>
            </div>
          </div>

          <form onSubmit={handleCutSubmit} className="mt-5 space-y-5">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                1. Select Tape Product *
              </label>
              <select
                required
                disabled={loadingProducts}
                value={selectedProductId}
                onChange={(e) => {
                  setSelectedProductId(e.target.value);
                  setCutLength('');
                }}
                className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20"
              >
                <option value="">
                  {loadingProducts ? 'Loading available products...' : '-- Choose Product --'}
                </option>
                {products.map((p) => (
                  <option key={p._id} value={p._id}>
                    {p.sku} — {p.name} ({p.availableRolls} rolls / {p.totalAvailableLength}m)
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                2. Select Available Roll *
              </label>
              {loadingRolls ? (
                <div className="rounded-lg border border-slate-200 bg-slate-50 p-3 text-xs text-slate-500">
                  Fetching available rolls...
                </div>
              ) : !selectedProductId ? (
                <div className="rounded-lg border border-dashed border-slate-300 bg-slate-50 p-3 text-xs text-slate-500">
                  Choose a tape product above to view its available rolls.
                </div>
              ) : availableRolls.length === 0 ? (
                <div className="rounded-lg border border-amber-200 bg-amber-50 p-3 text-xs text-amber-800">
                  No available rolls remain for this product.{' '}
                  <Link
                    to={`/employee/receive?productId=${selectedProductId}`}
                    className="font-semibold underline"
                  >
                    Receive new stock
                  </Link>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 max-h-56 overflow-y-auto pr-1">
                  {availableRolls.map((roll) => {
                    const active = roll.rollId === selectedRollId;
                    return (
                      <button
                        key={roll._id}
                        type="button"
                        onClick={() => setSelectedRollId(roll.rollId)}
                        className={`text-left rounded-xl border p-3 transition ${
                          active
                            ? 'border-blue-600 bg-blue-50/50 ring-1 ring-blue-600'
                            : 'border-slate-200 hover:border-slate-300 bg-white'
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <span className="font-mono text-xs font-bold text-slate-900">
                            {roll.rollId}
                          </span>
                          <StatusBadge status={roll.status} />
                        </div>
                        <div className="mt-2 flex items-baseline justify-between text-xs">
                          <span className="text-slate-500">Remaining:</span>
                          <span className="font-mono font-bold text-blue-700">
                            {roll.remainingLength}m / {roll.originalLength}m
                          </span>
                        </div>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  3. Required Cutting Length (metres) *
                </label>
                <input
                  type="number"
                  step="0.01"
                  min="0.01"
                  max={currentLength || undefined}
                  required
                  disabled={!selectedRoll}
                  value={cutLength}
                  onChange={(e) => setCutLength(e.target.value)}
                  placeholder={selectedRoll ? `Max ${currentLength}m` : 'Select a roll first'}
                  className={`w-full rounded-lg border px-3.5 py-2.5 text-sm font-mono focus:outline-none focus:ring-2 ${
                    cutLength && !isValidCut
                      ? 'border-rose-400 focus:border-rose-500 focus:ring-rose-500/20'
                      : 'border-slate-300 focus:border-blue-600 focus:ring-blue-600/20'
                  }`}
                />
                {cutLength && parsedCut <= 0 ? (
                  <p className="mt-1 text-xs text-rose-600">
                    Cutting length must be greater than zero.
                  </p>
                ) : cutLength && parsedCut > currentLength ? (
                  <p className="mt-1 text-xs text-rose-600">
                    Cannot exceed available length ({currentLength}m).
                  </p>
                ) : null}
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Remarks (Optional)
                </label>
                <input
                  type="text"
                  disabled={!selectedRoll}
                  value={remarks}
                  onChange={(e) => setRemarks(e.target.value)}
                  placeholder="e.g., OEM bumper stickering batch #14"
                  className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20"
                />
              </div>
            </div>

            <div className="pt-2 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100">
              <button
                type="submit"
                disabled={submitting || !isValidCut}
                className="inline-flex items-center gap-2 rounded-xl bg-[#0B192C] px-6 py-2.5 text-sm font-semibold text-white hover:bg-slate-800 disabled:opacity-50 disabled:cursor-not-allowed transition"
              >
                <Scissors className="h-4 w-4" />
                {submitting ? 'Updating Roll...' : 'Confirm Tape Cut'}
              </button>

              {selectedRoll ? (
                <button
                  type="button"
                  onClick={() => setDamageOpen(true)}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-rose-200 bg-rose-50 px-3.5 py-2 text-xs font-semibold text-rose-700 hover:bg-rose-100 transition"
                >
                  <AlertTriangle className="h-3.5 w-3.5" />
                  Mark Roll Damaged
                </button>
              ) : null}
            </div>
          </form>
        </div>

        {/* Live Calculation Preview & Last Transaction */}
        <div className="lg:col-span-5 space-y-5">
          <div className="rounded-xl border border-slate-200 bg-[#0B192C] p-6 text-white shadow-xs">
            <p className="text-xs font-semibold uppercase tracking-wider text-blue-300">
              Roll Balance Preview
            </p>
            {selectedRoll ? (
              <>
                <div className="mt-2 flex items-center justify-between">
                  <h3 className="font-mono text-xl font-bold">{selectedRoll.rollId}</h3>
                  <StatusBadge status={selectedRoll.status} />
                </div>
                <p className="mt-1 text-xs text-slate-400">
                  Vendor: {selectedRoll.vendor?.companyName || selectedRoll.vendor?.vendorName} •
                  Received {formatDate(selectedRoll.receivedDate)}
                </p>

                <div className="mt-5 space-y-3 rounded-xl bg-white/5 p-4 text-sm">
                  <div className="flex justify-between">
                    <span className="text-slate-400">Original Roll Length</span>
                    <span className="font-mono">{formatMetres(selectedRoll.originalLength)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">Current Remaining</span>
                    <span className="font-mono font-semibold text-white">
                      {formatMetres(currentLength)}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">Requested Cut</span>
                    <span className="font-mono font-semibold text-amber-300">
                      -{Number.isFinite(parsedCut) && parsedCut > 0 ? formatMetres(parsedCut) : '0 m'}
                    </span>
                  </div>
                  <div className="flex justify-between border-t border-white/10 pt-3">
                    <span className="font-semibold text-slate-200">New Remaining Balance</span>
                    <span
                      className={`font-mono text-lg font-bold ${
                        previewRemaining < 0
                          ? 'text-rose-400'
                          : previewRemaining === 0
                          ? 'text-amber-300'
                          : 'text-emerald-400'
                      }`}
                    >
                      {formatMetres(Math.max(0, previewRemaining))}
                    </span>
                  </div>
                </div>

                {previewRemaining === 0 && isValidCut ? (
                  <p className="mt-3 text-xs text-amber-300">
                    Note: Cutting the full remaining balance will automatically mark this roll as{' '}
                    <strong>Depleted</strong>.
                  </p>
                ) : null}
              </>
            ) : (
              <p className="mt-3 text-sm text-slate-400">
                Select a product and available roll to preview exact balance deductions.
              </p>
            )}
          </div>

          {lastCutResult ? (
            <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-5">
              <div className="flex items-center gap-2 text-sm font-bold text-emerald-900">
                <CheckCircle2 className="h-5 w-5 text-emerald-600" />
                Transaction Logged: {lastCutResult.transaction.transactionId}
              </div>
              <p className="mt-1.5 text-xs text-emerald-800">
                Roll <span className="font-mono font-bold">{lastCutResult.roll.rollId}</span>{' '}
                updated from <strong>{lastCutResult.previousLength}m</strong> to{' '}
                <strong>{lastCutResult.newLength}m</strong> ({lastCutResult.roll.status}).
              </p>
              <Link
                to="/employee/history"
                className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-emerald-800 hover:underline"
              >
                View Stock History <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          ) : null}
        </div>
      </div>

      <ConfirmDialog
        isOpen={damageOpen}
        onClose={() => setDamageOpen(false)}
        onConfirm={handleMarkDamaged}
        title={`Mark Roll ${selectedRoll?.rollId || ''} as Damaged?`}
        message={`This roll currently has ${currentLength}m remaining. Marking it damaged will immediately remove it from usable inventory and record a damage transaction.`}
        confirmLabel="Mark Roll Damaged"
        loading={damageLoading}
      />
    </div>
  );
}
