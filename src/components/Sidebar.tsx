'use client';

import {
  LayoutDashboard,
  FileText,
  CreditCard,
  Package,
  LogOut,
  Mail,
  AlertCircle,
} from 'lucide-react';
import { useBilling } from '@/context/BillingContext';

type NavItem = {
  id: string;
  label: string;
  icon: React.ElementType;
};

const NAV_ITEMS: NavItem[] = [
  { id: 'dashboard', label: 'Overview', icon: LayoutDashboard },
  { id: 'invoices', label: 'Invoices', icon: FileText },
  { id: 'subscription', label: 'Subscription', icon: Package },
  { id: 'payment', label: 'Payment Methods', icon: CreditCard },
];

interface SidebarProps {
  activeTab: string;
  onTabChange: (tab: string) => void;
}

function formatCents(cents: number): string {
  return (cents / 100).toLocaleString('en-US', { style: 'currency', currency: 'USD' });
}

export default function Sidebar({ activeTab, onTabChange }: SidebarProps) {
  const { outstandingBalance, activeSubscription } = useBilling();

  return (
    <aside className="w-64 min-h-screen bg-white border-r border-slate-200 flex flex-col flex-shrink-0">
      {/* Brand */}
      <div className="px-6 py-5 border-b border-slate-100">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-blue-600 flex items-center justify-center flex-shrink-0">
            <Mail className="w-4 h-4 text-white" />
          </div>
          <div>
            <p className="font-display font-bold text-slate-900 leading-none text-[15px]">
              mailMark
            </p>
            <p className="text-[11px] text-slate-400 mt-0.5">Billing Portal</p>
          </div>
        </div>
      </div>

      {/* User Badge */}
      <div className="px-4 py-3 mx-3 mt-3 rounded-lg bg-slate-50 border border-slate-100">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center flex-shrink-0">
            <span className="text-blue-700 font-semibold text-xs">AE</span>
          </div>
          <div className="min-w-0">
            <p className="text-xs font-semibold text-slate-800 truncate">
              Arsha Enterprises
            </p>
            <p className="text-[11px] text-slate-400 truncate">billing@arsha.io</p>
          </div>
        </div>
      </div>

      {/* Outstanding Balance Alert */}
      {outstandingBalance > 0 && (
        <div className="mx-3 mt-3 px-3 py-2.5 rounded-lg bg-amber-50 border border-amber-200">
          <div className="flex items-start gap-2">
            <AlertCircle className="w-4 h-4 text-amber-600 flex-shrink-0 mt-0.5" />
            <div>
              <p className="text-xs font-semibold text-amber-800">Amount Due</p>
              <p className="text-sm font-bold text-amber-700 mt-0.5 font-mono">
                {formatCents(outstandingBalance)}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Navigation */}
      <nav className="flex-1 px-3 py-4">
        <p className="px-3 mb-2 text-[10px] font-semibold tracking-widest uppercase text-slate-400">
          Billing
        </p>
        <ul className="space-y-0.5">
          {NAV_ITEMS.map(({ id, label, icon: Icon }) => {
            const isActive = activeTab === id;
            return (
              <li key={id}>
                <button
                  id={`sidebar-nav-${id}`}
                  onClick={() => onTabChange(id)}
                  className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-all duration-150 ${
                    isActive
                      ? 'bg-blue-50 text-blue-700 font-semibold'
                      : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                  }`}
                >
                  <Icon
                    className={`w-4 h-4 flex-shrink-0 ${
                      isActive ? 'text-blue-600' : 'text-slate-400'
                    }`}
                  />
                  {label}
                  {id === 'invoices' && outstandingBalance > 0 && (
                    <span className="ml-auto text-[10px] font-bold bg-red-500 text-white rounded-full w-4 h-4 flex items-center justify-center">
                      !
                    </span>
                  )}
                </button>
              </li>
            );
          })}
        </ul>
      </nav>

      {/* Plan Badge */}
      <div className="px-3 pb-3">
        <div className="px-3 py-2.5 rounded-lg bg-blue-600 text-white">
          <p className="text-[10px] font-semibold uppercase tracking-wider opacity-70">
            Current Plan
          </p>
          <p className="font-display font-bold text-sm mt-0.5">
            {activeSubscription.planName}
          </p>
          <p className="text-[11px] opacity-70 mt-0.5 capitalize">
            {activeSubscription.billingCycle} billing
          </p>
        </div>
      </div>

      {/* Logout */}
      <div className="px-3 pb-4 border-t border-slate-100 pt-3">
        <button
          id="sidebar-logout"
          className="w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm text-slate-500 hover:bg-slate-50 hover:text-slate-700 transition-colors"
        >
          <LogOut className="w-4 h-4 text-slate-400" />
          Sign out
        </button>
      </div>
    </aside>
  );
}
