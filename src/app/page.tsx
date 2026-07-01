'use client';

import { useState } from 'react';
import Sidebar from '@/components/Sidebar';
import DashboardTab from '@/components/DashboardTab';
import InvoicesTab from '@/components/InvoicesTab';
import SubscriptionTab from '@/components/SubscriptionTab';
import PaymentTab from '@/components/PaymentTab';
import { Menu, X } from 'lucide-react';

type Tab = 'dashboard' | 'invoices' | 'subscription' | 'payment';

export default function BillingPage() {
  const [activeTab, setActiveTab] = useState<Tab>('dashboard');
  const [sidebarOpen, setSidebarOpen] = useState(false);

  function renderTab() {
    switch (activeTab) {
      case 'dashboard':
        return <DashboardTab onNavigate={(tab) => setActiveTab(tab as Tab)} />;
      case 'invoices':
        return <InvoicesTab />;
      case 'subscription':
        return <SubscriptionTab />;
      case 'payment':
        return <PaymentTab />;
    }
  }

  function handleTabChange(tab: string) {
    setActiveTab(tab as Tab);
    setSidebarOpen(false);
  }

  return (
    <div className="min-h-screen bg-slate-100 flex">
      {/* ── Desktop Sidebar ──────────────────────────────────────────── */}
      <div className="hidden lg:flex">
        <Sidebar activeTab={activeTab} onTabChange={handleTabChange} />
      </div>

      {/* ── Mobile Sidebar Overlay ───────────────────────────────────── */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-slate-900/40 backdrop-blur-sm lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}
      <div
        className={`fixed top-0 left-0 z-50 h-full transition-transform duration-300 lg:hidden ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <Sidebar activeTab={activeTab} onTabChange={handleTabChange} />
      </div>

      {/* ── Main Content ─────────────────────────────────────────────── */}
      <main className="flex-1 flex flex-col min-w-0">
        {/* Top bar (mobile) */}
        <div className="lg:hidden sticky top-0 z-30 bg-white border-b border-slate-200 px-4 py-3 flex items-center gap-3">
          <button
            id="mobile-menu-toggle"
            onClick={() => setSidebarOpen(true)}
            className="w-8 h-8 rounded-lg border border-slate-200 flex items-center justify-center text-slate-600 hover:bg-slate-50 transition-colors"
          >
            <Menu className="w-4 h-4" />
          </button>
          <span className="font-display font-bold text-slate-900">mailMark Billing</span>
        </div>

        {/* Page content */}
        <div className="flex-1 px-4 sm:px-6 lg:px-8 py-6 lg:py-8 max-w-6xl w-full mx-auto">
          {renderTab()}
        </div>

        {/* Footer */}
        <footer className="border-t border-slate-200 px-6 py-4 bg-white mt-auto">
          <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-slate-400">
            <p>© {new Date().getFullYear()} mailMark. All rights reserved.</p>
            <div className="flex gap-4">
              <a href="#" className="hover:text-slate-600 transition-colors">Privacy Policy</a>
              <a href="#" className="hover:text-slate-600 transition-colors">Terms of Service</a>
              <a href="#" className="hover:text-slate-600 transition-colors">Contact Support</a>
            </div>
          </div>
        </footer>
      </main>
    </div>
  );
}
