'use client';

import { useState } from 'react';
import { FileText, Download, CreditCard, CheckCircle2, Filter } from 'lucide-react';
import { useBilling } from '@/context/BillingContext';
import PaymentModal from './PaymentModal';
import type { InvoiceStatus } from '@/types/billing';

function formatCents(cents: number): string {
  return (cents / 100).toLocaleString('en-US', {
    style: 'currency',
    currency: 'USD',
  });
}

function formatDate(dateStr: string): string {
  return new Date(dateStr).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}

const STATUS_BADGE: Record<InvoiceStatus, string> = {
  paid: 'bg-emerald-50 text-emerald-700 border border-emerald-200',
  unpaid: 'bg-amber-50 text-amber-700 border border-amber-200',
  overdue: 'bg-red-50 text-red-700 border border-red-200',
};

const FILTER_OPTIONS: { value: 'all' | InvoiceStatus; label: string }[] = [
  { value: 'all', label: 'All' },
  { value: 'paid', label: 'Paid' },
  { value: 'unpaid', label: 'Unpaid' },
  { value: 'overdue', label: 'Overdue' },
];

export default function InvoicesTab() {
  const { invoices } = useBilling();
  const [payingInvoice, setPayingInvoice] = useState<string | null>(null);
  const [filter, setFilter] = useState<'all' | InvoiceStatus>('all');

  const filtered = filter === 'all' ? invoices : invoices.filter((i) => i.status === filter);

  const selected = invoices.find((i) => i.id === payingInvoice);

  function handleDownload(invoiceNumber: string) {
    const printWindow = window.open('', '_blank');
    if (!printWindow) return;
    const inv = invoices.find((i) => i.invoiceNumber === invoiceNumber);
    if (!inv) return;
    printWindow.document.write(`
      <html><head><title>Invoice ${inv.invoiceNumber}</title><style>
        body { font-family: sans-serif; padding: 40px; color: #0f172a; }
        h1 { font-size: 24px; } table { width: 100%; border-collapse: collapse; margin-top: 24px; }
        th, td { text-align: left; padding: 12px; border-bottom: 1px solid #e2e8f0; }
        th { background: #f8fafc; font-size: 12px; text-transform: uppercase; letter-spacing: 0.05em; }
        .total { font-size: 18px; font-weight: bold; }
      </style></head><body>
        <h1>mailMark Invoice</h1>
        <p style="color:#64748b">Invoice #: ${inv.invoiceNumber}</p>
        <table><tr><th>Description</th><th>Amount</th><th>Status</th></tr>
        <tr><td>${inv.description}</td><td>${formatCents(inv.amount)}</td><td>${inv.status}</td></tr>
        </table>
        <p class="total" style="margin-top:24px">Total: ${formatCents(inv.amount)}</p>
        <p style="color:#94a3b8;font-size:12px;margin-top:48px">Due: ${formatDate(inv.dueDate)}</p>
      </body></html>
    `);
    printWindow.document.close();
    printWindow.print();
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-start justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold text-slate-900">Invoices</h1>
          <p className="text-sm text-slate-500 mt-1">
            View, pay, and download all your billing records.
          </p>
        </div>
      </div>

      {/* Summary Chips */}
      <div className="flex flex-wrap gap-3">
        {(['paid', 'unpaid', 'overdue'] as InvoiceStatus[]).map((status) => {
          const count = invoices.filter((i) => i.status === status).length;
          return (
            <div
              key={status}
              className={`px-3 py-1.5 rounded-full text-xs font-semibold border ${STATUS_BADGE[status]}`}
            >
              {count} {status.charAt(0).toUpperCase() + status.slice(1)}
            </div>
          );
        })}
      </div>

      {/* Filter */}
      <div className="flex items-center gap-2 bg-white rounded-xl border border-slate-200 p-1 w-fit">
        <Filter className="w-3.5 h-3.5 text-slate-400 ml-2" />
        {FILTER_OPTIONS.map(({ value, label }) => (
          <button
            key={value}
            id={`invoices-filter-${value}`}
            onClick={() => setFilter(value)}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
              filter === value
                ? 'bg-blue-600 text-white'
                : 'text-slate-500 hover:text-slate-700 hover:bg-slate-50'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {/* Invoice Table */}
      <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
        {/* Table Header */}
        <div className="grid grid-cols-[2fr_1fr_1fr_1fr_auto] gap-4 px-6 py-3 bg-slate-50 border-b border-slate-100 text-[11px] font-bold text-slate-500 uppercase tracking-wider">
          <span>Description</span>
          <span>Issue Date</span>
          <span>Due Date</span>
          <span>Status</span>
          <span>Amount</span>
        </div>

        {filtered.length === 0 && (
          <div className="py-16 text-center">
            <CheckCircle2 className="w-8 h-8 text-slate-200 mx-auto mb-3" />
            <p className="text-sm text-slate-400">No invoices in this category</p>
          </div>
        )}

        <div className="divide-y divide-slate-50">
          {filtered.map((invoice) => (
            <div
              key={invoice.id}
              className="grid grid-cols-[2fr_1fr_1fr_1fr_auto] gap-4 items-center px-6 py-4 hover:bg-slate-50/60 transition-colors group"
            >
              {/* Description */}
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-8 h-8 rounded-lg bg-slate-100 flex items-center justify-center flex-shrink-0">
                  <FileText className="w-4 h-4 text-slate-500" />
                </div>
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-slate-900 truncate font-mono">
                    {invoice.invoiceNumber}
                  </p>
                  <p className="text-xs text-slate-400 truncate">{invoice.description}</p>
                </div>
              </div>

              {/* Issue Date */}
              <p className="text-sm text-slate-600">{formatDate(invoice.issueDate)}</p>

              {/* Due Date */}
              <p className={`text-sm ${invoice.status === 'overdue' ? 'text-red-600 font-semibold' : 'text-slate-600'}`}>
                {formatDate(invoice.dueDate)}
              </p>

              {/* Status Badge */}
              <span
                className={`inline-flex px-2.5 py-1 rounded-full text-[11px] font-semibold capitalize w-fit ${STATUS_BADGE[invoice.status]}`}
              >
                {invoice.status}
              </span>

              {/* Amount + Actions */}
              <div className="flex items-center gap-3">
                <span className="font-mono text-sm font-bold text-slate-900 w-20 text-right">
                  {formatCents(invoice.amount)}
                </span>
                <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                  {(invoice.status === 'unpaid' || invoice.status === 'overdue') && (
                    <button
                      id={`invoice-pay-${invoice.id}`}
                      onClick={() => setPayingInvoice(invoice.id)}
                      className="flex items-center gap-1.5 px-3 py-1.5 bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold rounded-lg transition-colors"
                    >
                      <CreditCard className="w-3.5 h-3.5" />
                      Pay Now
                    </button>
                  )}
                  {invoice.status === 'paid' && (
                    <button
                      id={`invoice-download-${invoice.id}`}
                      onClick={() => handleDownload(invoice.invoiceNumber)}
                      className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-600 text-xs font-semibold rounded-lg transition-colors"
                    >
                      <Download className="w-3.5 h-3.5" />
                      Receipt
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Payment Modal */}
      {payingInvoice && selected && (
        <PaymentModal
          invoiceId={selected.id}
          invoiceNumber={selected.invoiceNumber}
          amount={selected.amount}
          onClose={() => setPayingInvoice(null)}
        />
      )}
    </div>
  );
}
