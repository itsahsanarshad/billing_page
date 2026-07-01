'use client';

import { useState } from 'react';
import {
  CreditCard,
  Edit2,
  MapPin,
  Building2,
  CheckCircle2,
  Save,
  X,
  Plus,
} from 'lucide-react';
import { useBilling } from '@/context/BillingContext';
import type { PaymentMethod, BillingAddress } from '@/types/billing';

// ── Helpers ────────────────────────────────────────────────────────────────────

function formatCardNumber(value: string): string {
  const cleaned = value.replace(/\D/g, '').slice(0, 16);
  return cleaned.replace(/(\d{4})(?=\d)/g, '$1 ').trim();
}

function detectBrand(num: string): PaymentMethod['brand'] {
  const clean = num.replace(/\s/g, '');
  if (/^4/.test(clean)) return 'visa';
  if (/^5[1-5]/.test(clean) || /^2(2[2-9]|[3-6]|7[01])/.test(clean)) return 'mastercard';
  if (/^3[47]/.test(clean)) return 'amex';
  return 'unknown';
}

const BRAND_COLORS: Record<string, string> = {
  visa: 'from-blue-700 to-blue-900',
  mastercard: 'from-red-600 to-rose-800',
  amex: 'from-emerald-600 to-emerald-900',
  unknown: 'from-slate-600 to-slate-800',
};

const BRAND_LABELS: Record<string, string> = {
  visa: 'VISA',
  mastercard: 'MC',
  amex: 'AMEX',
  unknown: 'CARD',
};

// ── Credit Card Visual ─────────────────────────────────────────────────────────

function CardVisual({ card }: { card: PaymentMethod }) {
  const gradient = BRAND_COLORS[card.brand];
  return (
    <div
      className={`w-full max-w-xs h-44 rounded-2xl bg-gradient-to-br ${gradient} p-5 flex flex-col justify-between text-white shadow-xl relative overflow-hidden`}
    >
      {/* Decorative circles */}
      <div className="absolute -top-8 -right-8 w-36 h-36 bg-white/10 rounded-full" />
      <div className="absolute -bottom-12 -left-12 w-48 h-48 bg-white/5 rounded-full" />

      <div className="relative flex items-start justify-between">
        <div className="w-10 h-7 rounded bg-amber-300/80 flex items-center justify-center">
          <div className="w-6 h-4 rounded-sm bg-amber-500/50 border border-amber-300/50" />
        </div>
        <span className="text-[11px] font-bold tracking-widest opacity-80">
          {BRAND_LABELS[card.brand]}
        </span>
      </div>

      <div className="relative">
        <p className="font-mono text-base tracking-widest mb-1">
          •••• •••• •••• {card.last4}
        </p>
        <div className="flex items-center justify-between">
          <div>
            <p className="text-[10px] uppercase opacity-60 tracking-wider">Card Holder</p>
            <p className="text-xs font-semibold truncate max-w-[150px]">
              {card.cardholderName}
            </p>
          </div>
          <div className="text-right">
            <p className="text-[10px] uppercase opacity-60 tracking-wider">Expires</p>
            <p className="text-xs font-semibold">
              {card.expiryMonth}/{card.expiryYear}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

// ── Card Edit Form ─────────────────────────────────────────────────────────────

interface CardFormProps {
  initial?: PaymentMethod | null;
  onSave: (card: Omit<PaymentMethod, 'id' | 'isDefault'>) => void;
  onCancel: () => void;
}

function CardForm({ initial, onSave, onCancel }: CardFormProps) {
  const [name, setName] = useState(initial?.cardholderName ?? '');
  const [number, setNumber] = useState(initial ? `•••• •••• •••• ${initial.last4}` : '');
  const [expiry, setExpiry] = useState(initial ? `${initial.expiryMonth}/${initial.expiryYear}` : '');
  const [cvv, setCvv] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});

  function handleExpiryChange(val: string) {
    const cleaned = val.replace(/\D/g, '').slice(0, 4);
    if (cleaned.length >= 3) {
      setExpiry(cleaned.slice(0, 2) + '/' + cleaned.slice(2));
    } else {
      setExpiry(cleaned);
    }
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const errs: Record<string, string> = {};
    if (!name.trim()) errs.name = 'Required';
    const rawNumber = number.replace(/\s/g, '');
    // allow bullets if editing existing
    if (rawNumber.length < 16 && !rawNumber.startsWith('••••')) errs.number = 'Enter full 16-digit number';
    if (!expiry || expiry.length < 5) errs.expiry = 'MM/YY required';
    if (!cvv || cvv.length < 3) errs.cvv = 'CVV required';
    setErrors(errs);
    if (Object.keys(errs).length) return;

    const parts = expiry.split('/');
    const last4 = rawNumber.slice(-4);
    onSave({
      cardholderName: name,
      last4,
      expiryMonth: parts[0],
      expiryYear: '20' + parts[1],
      brand: detectBrand(rawNumber.startsWith('••••') ? (initial?.last4 ?? '') : rawNumber),
    });
  }

  const inputClass =
    'w-full px-3 py-2.5 text-sm border border-slate-200 rounded-lg outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 transition-all';

  return (
    <form onSubmit={handleSubmit} className="space-y-3">
      <div>
        <label className="text-xs font-semibold text-slate-600 mb-1 block">Cardholder Name</label>
        <input
          id="payment-card-name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Full name"
          className={inputClass}
        />
        {errors.name && <p className="text-xs text-red-500 mt-1">{errors.name}</p>}
      </div>
      <div>
        <label className="text-xs font-semibold text-slate-600 mb-1 block">Card Number</label>
        <input
          id="payment-card-number"
          value={number}
          onChange={(e) => setNumber(formatCardNumber(e.target.value))}
          placeholder="1234 5678 9012 3456"
          inputMode="numeric"
          className={`${inputClass} font-mono`}
        />
        {errors.number && <p className="text-xs text-red-500 mt-1">{errors.number}</p>}
      </div>
      <div className="flex gap-3">
        <div className="flex-1">
          <label className="text-xs font-semibold text-slate-600 mb-1 block">Expiry (MM/YY)</label>
          <input
            id="payment-card-expiry"
            value={expiry}
            onChange={(e) => handleExpiryChange(e.target.value)}
            placeholder="09/28"
            inputMode="numeric"
            className={`${inputClass} font-mono`}
          />
          {errors.expiry && <p className="text-xs text-red-500 mt-1">{errors.expiry}</p>}
        </div>
        <div className="flex-1">
          <label className="text-xs font-semibold text-slate-600 mb-1 block">CVV</label>
          <input
            id="payment-card-cvv"
            value={cvv}
            onChange={(e) => setCvv(e.target.value.replace(/\D/g, '').slice(0, 4))}
            placeholder="•••"
            type="password"
            inputMode="numeric"
            className={`${inputClass} font-mono`}
          />
          {errors.cvv && <p className="text-xs text-red-500 mt-1">{errors.cvv}</p>}
        </div>
      </div>
      <div className="flex gap-3 pt-1">
        <button
          id="payment-card-cancel"
          type="button"
          onClick={onCancel}
          className="flex-1 py-2.5 rounded-lg border border-slate-200 text-sm text-slate-600 font-semibold hover:bg-slate-50 transition-colors flex items-center justify-center gap-1.5"
        >
          <X className="w-3.5 h-3.5" />
          Cancel
        </button>
        <button
          id="payment-card-save"
          type="submit"
          className="flex-1 py-2.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold transition-colors flex items-center justify-center gap-1.5"
        >
          <Save className="w-3.5 h-3.5" />
          Save Card
        </button>
      </div>
    </form>
  );
}

// ── Billing Address Form ───────────────────────────────────────────────────────

interface AddressFormProps {
  initial: BillingAddress;
  onSave: (addr: BillingAddress) => void;
  onCancel: () => void;
}

function AddressForm({ initial, onSave, onCancel }: AddressFormProps) {
  const [form, setForm] = useState<BillingAddress>({ ...initial });

  function set(field: keyof BillingAddress, val: string) {
    setForm((prev) => ({ ...prev, [field]: val }));
  }

  const inputClass =
    'w-full px-3 py-2.5 text-sm border border-slate-200 rounded-lg outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 transition-all';

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        onSave(form);
      }}
      className="space-y-3"
    >
      <div className="grid grid-cols-2 gap-3">
        <div className="col-span-2">
          <label className="text-xs font-semibold text-slate-600 mb-1 block">Company Name</label>
          <input id="billing-company" value={form.companyName} onChange={(e) => set('companyName', e.target.value)} className={inputClass} />
        </div>
        <div className="col-span-2">
          <label className="text-xs font-semibold text-slate-600 mb-1 block">Billing Email</label>
          <input id="billing-email" type="email" value={form.email} onChange={(e) => set('email', e.target.value)} className={inputClass} />
        </div>
        <div className="col-span-2">
          <label className="text-xs font-semibold text-slate-600 mb-1 block">Tax ID / GSTIN</label>
          <input id="billing-tax-id" value={form.taxId} onChange={(e) => set('taxId', e.target.value)} className={inputClass} />
        </div>
        <div className="col-span-2">
          <label className="text-xs font-semibold text-slate-600 mb-1 block">Address Line 1</label>
          <input id="billing-addr1" value={form.addressLine1} onChange={(e) => set('addressLine1', e.target.value)} className={inputClass} />
        </div>
        <div className="col-span-2">
          <label className="text-xs font-semibold text-slate-600 mb-1 block">Address Line 2</label>
          <input id="billing-addr2" value={form.addressLine2} onChange={(e) => set('addressLine2', e.target.value)} className={inputClass} />
        </div>
        <div>
          <label className="text-xs font-semibold text-slate-600 mb-1 block">City</label>
          <input id="billing-city" value={form.city} onChange={(e) => set('city', e.target.value)} className={inputClass} />
        </div>
        <div>
          <label className="text-xs font-semibold text-slate-600 mb-1 block">State</label>
          <input id="billing-state" value={form.state} onChange={(e) => set('state', e.target.value)} className={inputClass} />
        </div>
        <div>
          <label className="text-xs font-semibold text-slate-600 mb-1 block">Postal Code</label>
          <input id="billing-postal" value={form.postalCode} onChange={(e) => set('postalCode', e.target.value)} className={inputClass} />
        </div>
        <div>
          <label className="text-xs font-semibold text-slate-600 mb-1 block">Country</label>
          <input id="billing-country" value={form.country} onChange={(e) => set('country', e.target.value)} className={inputClass} />
        </div>
      </div>
      <div className="flex gap-3 pt-1">
        <button
          id="billing-addr-cancel"
          type="button"
          onClick={onCancel}
          className="flex-1 py-2.5 rounded-lg border border-slate-200 text-sm text-slate-600 font-semibold hover:bg-slate-50 transition-colors flex items-center justify-center gap-1.5"
        >
          <X className="w-3.5 h-3.5" />
          Cancel
        </button>
        <button
          id="billing-addr-save"
          type="submit"
          className="flex-1 py-2.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold transition-colors flex items-center justify-center gap-1.5"
        >
          <Save className="w-3.5 h-3.5" />
          Save Address
        </button>
      </div>
    </form>
  );
}

// ── Main Payment Tab ───────────────────────────────────────────────────────────

export default function PaymentTab() {
  const { paymentMethod, billingAddress, updatePaymentMethod, updateBillingAddress } = useBilling();
  const [editingCard, setEditingCard] = useState(false);
  const [editingAddress, setEditingAddress] = useState(false);
  const [savedCard, setSavedCard] = useState(false);
  const [savedAddr, setSavedAddr] = useState(false);

  function handleSaveCard(card: Omit<PaymentMethod, 'id' | 'isDefault'>) {
    updatePaymentMethod(card);
    setEditingCard(false);
    setSavedCard(true);
    setTimeout(() => setSavedCard(false), 3000);
  }

  function handleSaveAddress(addr: BillingAddress) {
    updateBillingAddress(addr);
    setEditingAddress(false);
    setSavedAddr(true);
    setTimeout(() => setSavedAddr(false), 3000);
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="font-display text-2xl font-bold text-slate-900">Payment Methods</h1>
        <p className="text-sm text-slate-500 mt-1">
          Manage your saved cards and billing address.
        </p>
      </div>

      {/* ── Card Section ──────────────────────────────────────────────── */}
      <div className="bg-white rounded-xl border border-slate-200 p-6">
        <div className="flex items-center justify-between mb-5">
          <div className="flex items-center gap-2">
            <CreditCard className="w-4 h-4 text-slate-500" />
            <h2 className="font-display font-semibold text-slate-900">Saved Card</h2>
          </div>
          {!editingCard && (
            <button
              id="payment-edit-card"
              onClick={() => setEditingCard(true)}
              className="text-xs text-blue-600 hover:text-blue-700 font-semibold flex items-center gap-1 transition-colors"
            >
              {paymentMethod ? (
                <>
                  <Edit2 className="w-3.5 h-3.5" />
                  Edit
                </>
              ) : (
                <>
                  <Plus className="w-3.5 h-3.5" />
                  Add card
                </>
              )}
            </button>
          )}
        </div>

        {savedCard && !editingCard && (
          <div className="flex items-center gap-2 mb-4 px-3 py-2 bg-emerald-50 border border-emerald-200 rounded-lg">
            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
            <p className="text-xs font-semibold text-emerald-700">Card updated successfully!</p>
          </div>
        )}

        <div className="flex flex-col lg:flex-row gap-6 items-start">
          {/* Card Visual */}
          {paymentMethod && !editingCard && (
            <div className="flex-shrink-0">
              <CardVisual card={paymentMethod} />
              <p className="text-xs text-slate-400 mt-3 text-center">
                •{' '}
                {paymentMethod.brand.charAt(0).toUpperCase() + paymentMethod.brand.slice(1)}{' '}
                Default Card
              </p>
            </div>
          )}

          {!paymentMethod && !editingCard && (
            <div className="w-full max-w-xs h-44 rounded-2xl border-2 border-dashed border-slate-200 flex flex-col items-center justify-center gap-2 text-slate-400">
              <CreditCard className="w-8 h-8" />
              <p className="text-xs font-medium">No card on file</p>
            </div>
          )}

          {/* Edit Form */}
          {editingCard && (
            <div className="flex-1 w-full max-w-md">
              <CardForm
                initial={paymentMethod}
                onSave={handleSaveCard}
                onCancel={() => setEditingCard(false)}
              />
            </div>
          )}
        </div>
      </div>

      {/* ── Billing Address Section ──────────────────────────────────── */}
      <div className="bg-white rounded-xl border border-slate-200 p-6">
        <div className="flex items-center justify-between mb-5">
          <div className="flex items-center gap-2">
            <MapPin className="w-4 h-4 text-slate-500" />
            <h2 className="font-display font-semibold text-slate-900">Billing Address</h2>
          </div>
          {!editingAddress && (
            <button
              id="payment-edit-address"
              onClick={() => setEditingAddress(true)}
              className="text-xs text-blue-600 hover:text-blue-700 font-semibold flex items-center gap-1 transition-colors"
            >
              <Edit2 className="w-3.5 h-3.5" />
              Edit
            </button>
          )}
        </div>

        {savedAddr && !editingAddress && (
          <div className="flex items-center gap-2 mb-4 px-3 py-2 bg-emerald-50 border border-emerald-200 rounded-lg">
            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
            <p className="text-xs font-semibold text-emerald-700">Billing address updated!</p>
          </div>
        )}

        {!editingAddress ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-y-3 gap-x-6">
            <InfoRow icon={Building2} label="Company" value={billingAddress.companyName} />
            <InfoRow icon={Building2} label="Email" value={billingAddress.email} />
            <InfoRow icon={Building2} label="Tax ID" value={billingAddress.taxId} />
            <InfoRow
              icon={MapPin}
              label="Address"
              value={[
                billingAddress.addressLine1,
                billingAddress.addressLine2,
                `${billingAddress.city}, ${billingAddress.state} ${billingAddress.postalCode}`,
                billingAddress.country,
              ]
                .filter(Boolean)
                .join(', ')}
            />
          </div>
        ) : (
          <AddressForm
            initial={billingAddress}
            onSave={handleSaveAddress}
            onCancel={() => setEditingAddress(false)}
          />
        )}
      </div>
    </div>
  );
}

function InfoRow({
  icon: Icon,
  label,
  value,
}: {
  icon: React.ElementType;
  label: string;
  value: string;
}) {
  return (
    <div className="flex items-start gap-3">
      <div className="w-7 h-7 rounded-lg bg-slate-100 flex items-center justify-center flex-shrink-0 mt-0.5">
        <Icon className="w-3.5 h-3.5 text-slate-500" />
      </div>
      <div>
        <p className="text-[11px] text-slate-400 font-semibold uppercase tracking-wide">{label}</p>
        <p className="text-sm text-slate-700 font-medium mt-0.5">{value || '—'}</p>
      </div>
    </div>
  );
}
