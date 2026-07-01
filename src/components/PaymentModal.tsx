'use client';

import { useState } from 'react';
import { X, CreditCard, Lock, Loader2, CheckCircle2, AlertTriangle } from 'lucide-react';
import { useBilling } from '@/context/BillingContext';

function detectBrand(num: string): 'visa' | 'mastercard' | 'amex' | 'unknown' {
  const clean = num.replace(/\s/g, '');
  if (/^4/.test(clean)) return 'visa';
  if (/^5[1-5]/.test(clean) || /^2(2[2-9]|[3-6]|7[01])/.test(clean)) return 'mastercard';
  if (/^3[47]/.test(clean)) return 'amex';
  return 'unknown';
}

function formatCardNumber(value: string): string {
  const cleaned = value.replace(/\D/g, '').slice(0, 16);
  return cleaned.replace(/(\d{4})(?=\d)/g, '$1 ').trim();
}

interface PaymentModalProps {
  invoiceId: string;
  invoiceNumber: string;
  amount: number;
  onClose: () => void;
}

type ModalStep = 'form' | 'processing' | 'success';

export default function PaymentModal({
  invoiceId,
  invoiceNumber,
  amount,
  onClose,
}: PaymentModalProps) {
  const { payInvoice, paymentMethod } = useBilling();

  const [step, setStep] = useState<ModalStep>('form');
  const [useSaved, setUseSaved] = useState(!!paymentMethod);
  const [cardNumber, setCardNumber] = useState('');
  const [cardholderName, setCardholderName] = useState('');
  const [expiry, setExpiry] = useState('');
  const [cvv, setCvv] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});

  const brand = detectBrand(cardNumber);
  const amountFormatted = (amount / 100).toLocaleString('en-US', {
    style: 'currency',
    currency: 'USD',
  });

  function validate(): boolean {
    if (useSaved) return true;
    const errs: Record<string, string> = {};
    if (!cardholderName.trim()) errs.name = 'Cardholder name is required';
    if (cardNumber.replace(/\s/g, '').length < 16) errs.card = 'Enter a valid 16-digit card number';
    if (!expiry || expiry.length < 5) errs.expiry = 'Enter a valid expiry (MM/YY)';
    if (!cvv || cvv.length < 3) errs.cvv = 'Enter a valid CVV';
    setErrors(errs);
    return Object.keys(errs).length === 0;
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!validate()) return;
    setStep('processing');
    await payInvoice(invoiceId);
    setStep('success');
  }

  function handleExpiryChange(val: string) {
    const cleaned = val.replace(/\D/g, '').slice(0, 4);
    if (cleaned.length >= 3) {
      setExpiry(cleaned.slice(0, 2) + '/' + cleaned.slice(2));
    } else {
      setExpiry(cleaned);
    }
  }

  const brandColors: Record<string, string> = {
    visa: 'bg-blue-700',
    mastercard: 'bg-red-600',
    amex: 'bg-emerald-700',
    unknown: 'bg-slate-600',
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      style={{ backgroundColor: 'rgba(15, 23, 42, 0.55)', backdropFilter: 'blur(3px)' }}
    >
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100">
          <div className="flex items-center gap-2">
            <Lock className="w-4 h-4 text-slate-400" />
            <span className="font-display font-semibold text-slate-900 text-sm">
              Secure Payment
            </span>
          </div>
          {step !== 'processing' && (
            <button
              id="payment-modal-close"
              onClick={onClose}
              className="w-7 h-7 rounded-lg hover:bg-slate-100 flex items-center justify-center text-slate-400 hover:text-slate-600 transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* Invoice Summary */}
        <div className="px-6 pt-4 pb-2">
          <div className="flex items-center justify-between p-3 bg-slate-50 rounded-lg border border-slate-100">
            <div>
              <p className="text-xs text-slate-500">Invoice</p>
              <p className="text-sm font-semibold text-slate-800 font-mono">{invoiceNumber}</p>
            </div>
            <div className="text-right">
              <p className="text-xs text-slate-500">Amount due</p>
              <p className="text-lg font-bold text-slate-900 font-mono">{amountFormatted}</p>
            </div>
          </div>
        </div>

        {/* ── Form Step ─────────────────────────────────────────────────────── */}
        {step === 'form' && (
          <form onSubmit={handleSubmit} className="px-6 pt-4 pb-6 space-y-4">
            {/* Use Saved Card Toggle */}
            {paymentMethod && (
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  id="payment-modal-use-saved"
                  onClick={() => setUseSaved(true)}
                  className={`flex-1 px-3 py-2.5 rounded-lg border text-sm font-medium transition-all ${
                    useSaved
                      ? 'border-blue-600 bg-blue-50 text-blue-700'
                      : 'border-slate-200 bg-white text-slate-600 hover:border-slate-300'
                  }`}
                >
                  Use saved card
                </button>
                <button
                  type="button"
                  id="payment-modal-new-card"
                  onClick={() => setUseSaved(false)}
                  className={`flex-1 px-3 py-2.5 rounded-lg border text-sm font-medium transition-all ${
                    !useSaved
                      ? 'border-blue-600 bg-blue-50 text-blue-700'
                      : 'border-slate-200 bg-white text-slate-600 hover:border-slate-300'
                  }`}
                >
                  New card
                </button>
              </div>
            )}

            {/* Saved Card Preview */}
            {useSaved && paymentMethod && (
              <div className="flex items-center gap-3 p-3 bg-slate-50 border border-slate-200 rounded-lg">
                <div
                  className={`w-9 h-6 rounded ${brandColors[paymentMethod.brand]} flex items-center justify-center`}
                >
                  <CreditCard className="w-3.5 h-3.5 text-white" />
                </div>
                <div>
                  <p className="text-sm font-semibold text-slate-800">
                    {paymentMethod.brand.charAt(0).toUpperCase() + paymentMethod.brand.slice(1)}{' '}
                    •••• {paymentMethod.last4}
                  </p>
                  <p className="text-xs text-slate-400">
                    Expires {paymentMethod.expiryMonth}/{paymentMethod.expiryYear}
                  </p>
                </div>
              </div>
            )}

            {/* New Card Form */}
            {!useSaved && (
              <div className="space-y-3">
                <div>
                  <label className="text-xs font-semibold text-slate-600 mb-1 block">
                    Cardholder Name
                  </label>
                  <input
                    id="payment-modal-name"
                    type="text"
                    placeholder="Full name on card"
                    value={cardholderName}
                    onChange={(e) => setCardholderName(e.target.value)}
                    className="w-full px-3 py-2.5 text-sm border border-slate-200 rounded-lg outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 transition-all placeholder:text-slate-300"
                  />
                  {errors.name && (
                    <p className="text-xs text-red-500 mt-1">{errors.name}</p>
                  )}
                </div>

                <div>
                  <label className="text-xs font-semibold text-slate-600 mb-1 block">
                    Card Number
                  </label>
                  <div className="relative">
                    <input
                      id="payment-modal-card-number"
                      type="text"
                      inputMode="numeric"
                      placeholder="1234 5678 9012 3456"
                      value={cardNumber}
                      onChange={(e) => setCardNumber(formatCardNumber(e.target.value))}
                      className="w-full px-3 py-2.5 text-sm border border-slate-200 rounded-lg outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 transition-all font-mono placeholder:text-slate-300 placeholder:font-sans"
                    />
                    {brand !== 'unknown' && (
                      <div
                        className={`absolute right-3 top-1/2 -translate-y-1/2 w-8 h-5 rounded ${brandColors[brand]} flex items-center justify-center`}
                      >
                        <CreditCard className="w-3 h-3 text-white" />
                      </div>
                    )}
                  </div>
                  {errors.card && (
                    <p className="text-xs text-red-500 mt-1">{errors.card}</p>
                  )}
                </div>

                <div className="flex gap-3">
                  <div className="flex-1">
                    <label className="text-xs font-semibold text-slate-600 mb-1 block">
                      Expiry (MM/YY)
                    </label>
                    <input
                      id="payment-modal-expiry"
                      type="text"
                      inputMode="numeric"
                      placeholder="09/28"
                      value={expiry}
                      onChange={(e) => handleExpiryChange(e.target.value)}
                      className="w-full px-3 py-2.5 text-sm border border-slate-200 rounded-lg outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 transition-all font-mono placeholder:text-slate-300 placeholder:font-sans"
                    />
                    {errors.expiry && (
                      <p className="text-xs text-red-500 mt-1">{errors.expiry}</p>
                    )}
                  </div>
                  <div className="flex-1">
                    <label className="text-xs font-semibold text-slate-600 mb-1 block">
                      CVV
                    </label>
                    <input
                      id="payment-modal-cvv"
                      type="password"
                      inputMode="numeric"
                      placeholder="•••"
                      maxLength={4}
                      value={cvv}
                      onChange={(e) => setCvv(e.target.value.replace(/\D/g, '').slice(0, 4))}
                      className="w-full px-3 py-2.5 text-sm border border-slate-200 rounded-lg outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 transition-all font-mono placeholder:text-slate-300 placeholder:font-sans"
                    />
                    {errors.cvv && (
                      <p className="text-xs text-red-500 mt-1">{errors.cvv}</p>
                    )}
                  </div>
                </div>
              </div>
            )}

            <button
              id="payment-modal-authorize"
              type="submit"
              className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold text-sm py-3 rounded-lg transition-colors flex items-center justify-center gap-2"
            >
              <Lock className="w-3.5 h-3.5" />
              Authorize {amountFormatted}
            </button>
            <p className="text-center text-[11px] text-slate-400">
              Your payment is processed securely via SSL encryption.
            </p>
          </form>
        )}

        {/* ── Processing Step ────────────────────────────────────────────── */}
        {step === 'processing' && (
          <div className="px-6 py-10 flex flex-col items-center gap-4">
            <Loader2 className="w-10 h-10 text-blue-600 animate-spin" />
            <p className="font-display font-semibold text-slate-800">Processing payment…</p>
            <p className="text-sm text-slate-400">Please don&apos;t close this window.</p>
          </div>
        )}

        {/* ── Success Step ───────────────────────────────────────────────── */}
        {step === 'success' && (
          <div className="px-6 py-10 flex flex-col items-center gap-4">
            <div className="w-14 h-14 rounded-full bg-emerald-50 border border-emerald-200 flex items-center justify-center">
              <CheckCircle2 className="w-7 h-7 text-emerald-600" />
            </div>
            <div className="text-center">
              <p className="font-display font-bold text-slate-900 text-lg">Payment Successful!</p>
              <p className="text-sm text-slate-500 mt-1">
                {invoiceNumber} has been marked as paid.
              </p>
            </div>
            <button
              id="payment-modal-done"
              onClick={onClose}
              className="mt-2 bg-blue-600 hover:bg-blue-700 text-white font-semibold text-sm px-8 py-2.5 rounded-lg transition-colors"
            >
              Done
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
