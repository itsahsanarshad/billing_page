'use client';

import { CreditCard, Calendar, TrendingUp, FileText, ArrowUpRight, CheckCircle2 } from 'lucide-react';
import { useBilling } from '@/context/BillingContext';

function formatCents(cents: number): string {
  return (cents / 100).toLocaleString('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 2,
  });
}

function formatDate(dateStr: string): string {
  return new Date(dateStr).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
}

interface StatCardProps {
  title: string;
  value: string;
  subtitle: string;
  icon: React.ElementType;
  accentClass: string;
  iconBg: string;
}

function StatCard({ title, value, subtitle, icon: Icon, accentClass, iconBg }: StatCardProps) {
  return (
    <div className="bg-white rounded-xl border border-slate-200 p-5 hover:shadow-sm transition-shadow">
      <div className="flex items-start justify-between mb-4">
        <div className={`w-9 h-9 rounded-lg ${iconBg} flex items-center justify-center`}>
          <Icon className={`w-4.5 h-4.5 ${accentClass}`} />
        </div>
      </div>
      <p className="text-2xl font-display font-bold text-slate-900 leading-none">{value}</p>
      <p className="text-xs text-slate-500 mt-1.5">{title}</p>
      <p className="text-xs text-slate-400 mt-0.5">{subtitle}</p>
    </div>
  );
}

interface DashboardTabProps {
  onNavigate: (tab: string) => void;
}

export default function DashboardTab({ onNavigate }: DashboardTabProps) {
  const { activeSubscription, invoices, outstandingBalance, paymentMethod } = useBilling();

  const recentInvoices = [...invoices].slice(0, 4);
  const paidCount = invoices.filter((i) => i.status === 'paid').length;
  const unpaidCount = invoices.filter(
    (i) => i.status === 'unpaid' || i.status === 'overdue'
  ).length;

  const statusBadge: Record<string, string> = {
    paid: 'bg-emerald-50 text-emerald-700 border border-emerald-200',
    unpaid: 'bg-amber-50 text-amber-700 border border-amber-200',
    overdue: 'bg-red-50 text-red-700 border border-red-200',
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div>
        <h1 className="font-display text-2xl font-bold text-slate-900">Billing Overview</h1>
        <p className="text-sm text-slate-500 mt-1">
          Manage your mailMark subscription and track your invoices.
        </p>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <StatCard
          title="Current Plan"
          value={activeSubscription.planName}
          subtitle={`${activeSubscription.billingCycle} billing`}
          icon={TrendingUp}
          accentClass="text-blue-600"
          iconBg="bg-blue-50"
        />
        <StatCard
          title="Amount Outstanding"
          value={outstandingBalance === 0 ? '$0.00' : formatCents(outstandingBalance)}
          subtitle={`${unpaidCount} unpaid invoice${unpaidCount !== 1 ? 's' : ''}`}
          icon={FileText}
          accentClass={outstandingBalance > 0 ? 'text-amber-600' : 'text-emerald-600'}
          iconBg={outstandingBalance > 0 ? 'bg-amber-50' : 'bg-emerald-50'}
        />
        <StatCard
          title="Next Renewal"
          value={new Date(activeSubscription.currentPeriodEnd).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
          subtitle={formatDate(activeSubscription.currentPeriodEnd)}
          icon={Calendar}
          accentClass="text-violet-600"
          iconBg="bg-violet-50"
        />
        <StatCard
          title="Payment Method"
          value={paymentMethod ? `•••• ${paymentMethod.last4}` : 'None'}
          subtitle={paymentMethod ? `Expires ${paymentMethod.expiryMonth}/${paymentMethod.expiryYear}` : 'Add a card'}
          icon={CreditCard}
          accentClass="text-slate-600"
          iconBg="bg-slate-100"
        />
      </div>

      {/* Subscription Summary Card */}
      <div className="bg-white rounded-xl border border-slate-200 p-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-display font-semibold text-slate-900 text-base">
            Active Subscription
          </h2>
          <button
            id="dashboard-manage-plan"
            onClick={() => onNavigate('subscription')}
            className="text-xs text-blue-600 hover:text-blue-700 font-medium flex items-center gap-1 transition-colors"
          >
            Manage plan
            <ArrowUpRight className="w-3.5 h-3.5" />
          </button>
        </div>
        <div className="flex items-center gap-4 p-4 bg-slate-50 rounded-lg border border-slate-100">
          <div className="w-10 h-10 bg-blue-600 rounded-lg flex items-center justify-center">
            <TrendingUp className="w-5 h-5 text-white" />
          </div>
          <div className="flex-1">
            <div className="flex items-center gap-2">
              <p className="font-display font-bold text-slate-900">
                {activeSubscription.planName} Plan
              </p>
              <span className="px-1.5 py-0.5 text-[10px] font-bold bg-emerald-100 text-emerald-700 rounded-full uppercase tracking-wide">
                Active
              </span>
            </div>
            <p className="text-xs text-slate-500 mt-0.5">
              {formatDate(activeSubscription.currentPeriodStart)} –{' '}
              {formatDate(activeSubscription.currentPeriodEnd)}
            </p>
          </div>
          <div className="text-right">
            <p className="font-mono font-bold text-slate-900 text-base">
              {formatCents(activeSubscription.pricePerCycle)}
            </p>
            <p className="text-xs text-slate-400 capitalize">
              /{activeSubscription.billingCycle === 'monthly' ? 'mo' : 'yr'}
            </p>
          </div>
        </div>
      </div>

      {/* Recent Invoices */}
      <div className="bg-white rounded-xl border border-slate-200">
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100">
          <h2 className="font-display font-semibold text-slate-900 text-base">
            Recent Invoices
          </h2>
          <button
            id="dashboard-view-all-invoices"
            onClick={() => onNavigate('invoices')}
            className="text-xs text-blue-600 hover:text-blue-700 font-medium flex items-center gap-1 transition-colors"
          >
            View all
            <ArrowUpRight className="w-3.5 h-3.5" />
          </button>
        </div>
        <div className="divide-y divide-slate-50">
          {recentInvoices.map((invoice) => (
            <div
              key={invoice.id}
              className="flex items-center justify-between px-6 py-4 hover:bg-slate-50/50 transition-colors"
            >
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-lg bg-slate-100 flex items-center justify-center">
                  <FileText className="w-4 h-4 text-slate-500" />
                </div>
                <div>
                  <p className="text-sm font-semibold text-slate-800">
                    {invoice.invoiceNumber}
                  </p>
                  <p className="text-xs text-slate-400 mt-0.5">{invoice.description}</p>
                </div>
              </div>
              <div className="flex items-center gap-4 ml-4">
                <span
                  className={`px-2 py-0.5 text-[11px] font-semibold rounded-full capitalize ${statusBadge[invoice.status]}`}
                >
                  {invoice.status}
                </span>
                <span className="font-mono text-sm font-semibold text-slate-900 w-20 text-right">
                  {formatCents(invoice.amount)}
                </span>
              </div>
            </div>
          ))}
        </div>
        {invoices.length === 0 && (
          <div className="py-12 text-center">
            <CheckCircle2 className="w-8 h-8 text-slate-300 mx-auto mb-2" />
            <p className="text-sm text-slate-400">No invoices yet</p>
          </div>
        )}
      </div>
    </div>
  );
}
