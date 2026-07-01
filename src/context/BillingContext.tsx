'use client';

import React, { createContext, useContext, useState, useCallback } from 'react';
import type {
  BillingContextValue,
  Invoice,
  ActiveSubscription,
  PaymentMethod,
  BillingAddress,
  Plan,
  BillingCycle,
} from '@/types/billing';

// ─── Seed Data ────────────────────────────────────────────────────────────────

const SEED_INVOICES: Invoice[] = [
  {
    id: 'inv_001',
    invoiceNumber: 'MM-2026-0001',
    description: 'mailMark Growth Plan – June 2026',
    issueDate: '2026-06-01',
    dueDate: '2026-06-15',
    amount: 4900,
    currency: 'USD',
    status: 'paid',
    planName: 'Growth',
  },
  {
    id: 'inv_002',
    invoiceNumber: 'MM-2026-0002',
    description: 'mailMark Growth Plan – July 2026',
    issueDate: '2026-07-01',
    dueDate: '2026-07-15',
    amount: 4900,
    currency: 'USD',
    status: 'unpaid',
    planName: 'Growth',
  },
  {
    id: 'inv_003',
    invoiceNumber: 'MM-2026-0003',
    description: 'mailMark Growth Plan – May 2026',
    issueDate: '2026-05-01',
    dueDate: '2026-05-15',
    amount: 4900,
    currency: 'USD',
    status: 'overdue',
    planName: 'Growth',
  },
  {
    id: 'inv_004',
    invoiceNumber: 'MM-2026-0004',
    description: 'mailMark Starter Plan – April 2026',
    issueDate: '2026-04-01',
    dueDate: '2026-04-15',
    amount: 1900,
    currency: 'USD',
    status: 'paid',
    planName: 'Starter',
  },
];

const SEED_SUBSCRIPTION: ActiveSubscription = {
  planId: 'plan_growth',
  planName: 'Growth',
  billingCycle: 'monthly',
  currentPeriodStart: '2026-07-01',
  currentPeriodEnd: '2026-07-31',
  status: 'active',
  pricePerCycle: 4900,
};

const SEED_PAYMENT_METHOD: PaymentMethod = {
  id: 'pm_001',
  cardholderName: 'Arsha Enterprises',
  last4: '4242',
  expiryMonth: '09',
  expiryYear: '2028',
  brand: 'visa',
  isDefault: true,
};

const SEED_BILLING_ADDRESS: BillingAddress = {
  companyName: 'Arsha Enterprises Pvt. Ltd.',
  email: 'billing@arsha.io',
  taxId: 'GSTIN29AAAAA0000A1Z5',
  addressLine1: '42 Commerce Street',
  addressLine2: 'Suite 800',
  city: 'Bengaluru',
  state: 'Karnataka',
  postalCode: '560001',
  country: 'India',
};

const AVAILABLE_PLANS: Plan[] = [
  {
    id: 'plan_starter',
    name: 'Starter',
    monthlyPrice: 1900,
    annualPrice: 18240,
    description: 'Perfect for individuals and small teams just getting started.',
    features: [
      { label: '5,000 emails / month', included: true },
      { label: '1 custom domain', included: true },
      { label: 'Basic analytics', included: true },
      { label: 'Email support', included: true },
      { label: 'Advanced segmentation', included: false },
      { label: 'A/B testing', included: false },
      { label: 'Priority support', included: false },
    ],
  },
  {
    id: 'plan_growth',
    name: 'Growth',
    monthlyPrice: 4900,
    annualPrice: 47040,
    description: 'Scale your email campaigns with advanced tools and analytics.',
    highlighted: true,
    features: [
      { label: '50,000 emails / month', included: true },
      { label: '5 custom domains', included: true },
      { label: 'Advanced analytics', included: true },
      { label: 'Priority email support', included: true },
      { label: 'Advanced segmentation', included: true },
      { label: 'A/B testing', included: true },
      { label: 'Priority support', included: false },
    ],
  },
  {
    id: 'plan_enterprise',
    name: 'Enterprise',
    monthlyPrice: 14900,
    annualPrice: 143040,
    description: 'Unlimited scale with dedicated support and custom integrations.',
    features: [
      { label: 'Unlimited emails / month', included: true },
      { label: 'Unlimited custom domains', included: true },
      { label: 'Enterprise analytics', included: true },
      { label: '24/7 phone & email support', included: true },
      { label: 'Advanced segmentation', included: true },
      { label: 'A/B testing', included: true },
      { label: 'Dedicated account manager', included: true },
    ],
  },
];

// ─── Context ──────────────────────────────────────────────────────────────────

const BillingContext = createContext<BillingContextValue | undefined>(undefined);

export function BillingProvider({ children }: { children: React.ReactNode }) {
  const [invoices, setInvoices] = useState<Invoice[]>(SEED_INVOICES);
  const [activeSubscription, setActiveSubscription] = useState<ActiveSubscription>(SEED_SUBSCRIPTION);
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod | null>(SEED_PAYMENT_METHOD);
  const [billingAddress, setBillingAddress] = useState<BillingAddress>(SEED_BILLING_ADDRESS);

  const outstandingBalance = invoices
    .filter((inv) => inv.status === 'unpaid' || inv.status === 'overdue')
    .reduce((sum, inv) => sum + inv.amount, 0);

  const payInvoice = useCallback(async (invoiceId: string) => {
    // Simulate a network delay
    await new Promise((res) => setTimeout(res, 1200));
    setInvoices((prev) =>
      prev.map((inv) =>
        inv.id === invoiceId ? { ...inv, status: 'paid' as const } : inv
      )
    );
  }, []);

  const updatePaymentMethod = useCallback(
    (card: Omit<PaymentMethod, 'id' | 'isDefault'>) => {
      setPaymentMethod({ id: 'pm_' + Date.now(), isDefault: true, ...card });
    },
    []
  );

  const changePlan = useCallback((planId: string, cycle: BillingCycle) => {
    const plan = AVAILABLE_PLANS.find((p) => p.id === planId);
    if (!plan) return;
    const price = cycle === 'monthly' ? plan.monthlyPrice : plan.annualPrice;

    // Update subscription
    const today = new Date();
    const endDate = new Date(today);
    if (cycle === 'monthly') {
      endDate.setMonth(endDate.getMonth() + 1);
    } else {
      endDate.setFullYear(endDate.getFullYear() + 1);
    }

    setActiveSubscription({
      planId: plan.id,
      planName: plan.name,
      billingCycle: cycle,
      currentPeriodStart: today.toISOString().split('T')[0],
      currentPeriodEnd: endDate.toISOString().split('T')[0],
      status: 'active',
      pricePerCycle: price,
    });

    // Generate a new invoice for the plan change
    const newInvoice: Invoice = {
      id: 'inv_' + Date.now(),
      invoiceNumber: 'MM-' + today.getFullYear() + '-' + String(Date.now()).slice(-4),
      description: `mailMark ${plan.name} Plan – ${today.toLocaleString('default', { month: 'long' })} ${today.getFullYear()} (${cycle})`,
      issueDate: today.toISOString().split('T')[0],
      dueDate: new Date(today.getTime() + 14 * 24 * 60 * 60 * 1000)
        .toISOString()
        .split('T')[0],
      amount: price,
      currency: 'USD',
      status: 'unpaid',
      planName: plan.name,
    };

    setInvoices((prev) => [newInvoice, ...prev]);
  }, []);

  const updateBillingAddress = useCallback((address: BillingAddress) => {
    setBillingAddress(address);
  }, []);

  return (
    <BillingContext.Provider
      value={{
        invoices,
        activeSubscription,
        paymentMethod,
        billingAddress,
        availablePlans: AVAILABLE_PLANS,
        outstandingBalance,
        payInvoice,
        updatePaymentMethod,
        changePlan,
        updateBillingAddress,
      }}
    >
      {children}
    </BillingContext.Provider>
  );
}

export function useBilling(): BillingContextValue {
  const ctx = useContext(BillingContext);
  if (!ctx) {
    throw new Error('useBilling must be used within a BillingProvider');
  }
  return ctx;
}
