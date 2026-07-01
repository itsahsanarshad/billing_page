'use client';

import { useState } from 'react';
import { Check, Zap, Building2, Star, ArrowRight, RefreshCw } from 'lucide-react';
import { useBilling } from '@/context/BillingContext';
import type { BillingCycle, Plan } from '@/types/billing';

function formatCents(cents: number): string {
  return (cents / 100).toLocaleString('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 0,
  });
}

function formatDate(dateStr: string): string {
  return new Date(dateStr).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
}

const PLAN_ICONS: Record<string, React.ElementType> = {
  plan_starter: Zap,
  plan_growth: Star,
  plan_enterprise: Building2,
};

export default function SubscriptionTab() {
  const { availablePlans, activeSubscription, changePlan } = useBilling();
  const [billingCycle, setBillingCycle] = useState<BillingCycle>(activeSubscription.billingCycle);
  const [changing, setChanging] = useState<string | null>(null);
  const [confirmPlan, setConfirmPlan] = useState<Plan | null>(null);

  function handleChangePlan(plan: Plan) {
    if (plan.id === activeSubscription.planId && billingCycle === activeSubscription.billingCycle) {
      return;
    }
    setConfirmPlan(plan);
  }

  async function confirmChange() {
    if (!confirmPlan) return;
    setChanging(confirmPlan.id);
    // Simulate async
    await new Promise((r) => setTimeout(r, 800));
    changePlan(confirmPlan.id, billingCycle);
    setChanging(null);
    setConfirmPlan(null);
  }

  const savings20 = Math.round(
    availablePlans.reduce((s, p) => s + (p.monthlyPrice * 12 - p.annualPrice), 0) /
      availablePlans.length /
      100
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-slate-900">Subscription</h1>
          <p className="text-sm text-slate-500 mt-1">
            Upgrade, downgrade, or change your billing cycle at any time.
          </p>
        </div>

        {/* Billing Cycle Toggle */}
        <div className="flex items-center bg-slate-100 rounded-xl p-1 gap-0.5 h-fit">
          <button
            id="subscription-cycle-monthly"
            onClick={() => setBillingCycle('monthly')}
            className={`px-4 py-2 rounded-lg text-sm font-semibold transition-all ${
              billingCycle === 'monthly'
                ? 'bg-white text-slate-900 shadow-sm'
                : 'text-slate-500 hover:text-slate-700'
            }`}
          >
            Monthly
          </button>
          <button
            id="subscription-cycle-annual"
            onClick={() => setBillingCycle('annually')}
            className={`px-4 py-2 rounded-lg text-sm font-semibold transition-all flex items-center gap-1.5 ${
              billingCycle === 'annually'
                ? 'bg-white text-slate-900 shadow-sm'
                : 'text-slate-500 hover:text-slate-700'
            }`}
          >
            Annual
            <span className="text-[10px] font-bold px-1.5 py-0.5 bg-emerald-100 text-emerald-700 rounded-full">
              Save ~20%
            </span>
          </button>
        </div>
      </div>

      {/* Current Subscription Summary */}
      <div className="bg-blue-50 border border-blue-200 rounded-xl p-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <p className="text-xs font-semibold text-blue-700 uppercase tracking-wide mb-1">
            Current Plan
          </p>
          <p className="font-display font-bold text-blue-900 text-lg">
            {activeSubscription.planName} – {activeSubscription.billingCycle === 'monthly' ? 'Monthly' : 'Annual'}
          </p>
          <p className="text-xs text-blue-600 mt-0.5">
            Renews on {formatDate(activeSubscription.currentPeriodEnd)}
          </p>
        </div>
        <div className="text-right">
          <p className="font-mono font-bold text-blue-900 text-xl">
            {formatCents(activeSubscription.pricePerCycle)}
          </p>
          <p className="text-xs text-blue-600">
            / {activeSubscription.billingCycle === 'monthly' ? 'month' : 'year'}
          </p>
        </div>
      </div>

      {/* Plan Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {availablePlans.map((plan) => {
          const isActive =
            plan.id === activeSubscription.planId &&
            billingCycle === activeSubscription.billingCycle;
          const price = billingCycle === 'monthly' ? plan.monthlyPrice : plan.annualPrice;
          const PlanIcon = PLAN_ICONS[plan.id] ?? Zap;
          const isChanging = changing === plan.id;

          return (
            <div
              key={plan.id}
              className={`relative bg-white rounded-xl border-2 flex flex-col transition-all ${
                plan.highlighted
                  ? 'border-blue-500 shadow-lg shadow-blue-100/50'
                  : isActive
                  ? 'border-blue-500'
                  : 'border-slate-200 hover:border-slate-300'
              }`}
            >
              {/* Recommended badge */}
              {plan.highlighted && (
                <div className="absolute -top-3.5 left-0 right-0 flex justify-center">
                  <span className="px-3 py-1 bg-blue-600 text-white text-[11px] font-bold rounded-full tracking-wide uppercase">
                    Most Popular
                  </span>
                </div>
              )}

              <div className="p-5 flex-1">
                {/* Plan Header */}
                <div className="flex items-center justify-between mb-1">
                  <div className="flex items-center gap-2">
                    <div
                      className={`w-7 h-7 rounded-lg flex items-center justify-center ${
                        plan.highlighted ? 'bg-blue-100' : 'bg-slate-100'
                      }`}
                    >
                      <PlanIcon
                        className={`w-4 h-4 ${plan.highlighted ? 'text-blue-600' : 'text-slate-600'}`}
                      />
                    </div>
                    <p className="font-display font-bold text-slate-900">{plan.name}</p>
                  </div>
                  {isActive && (
                    <span className="text-[10px] font-bold px-2 py-0.5 bg-blue-100 text-blue-700 rounded-full uppercase">
                      Active
                    </span>
                  )}
                </div>
                <p className="text-xs text-slate-500 mb-4">{plan.description}</p>

                {/* Pricing */}
                <div className="mb-4">
                  <div className="flex items-baseline gap-1">
                    <span className="font-display font-bold text-3xl text-slate-900">
                      {formatCents(billingCycle === 'monthly' ? plan.monthlyPrice : Math.round(plan.annualPrice / 12))}
                    </span>
                    <span className="text-sm text-slate-400">/ mo</span>
                  </div>
                  {billingCycle === 'annually' && (
                    <p className="text-xs text-emerald-600 font-semibold mt-0.5">
                      {formatCents(plan.annualPrice)} billed annually
                    </p>
                  )}
                </div>

                {/* Features */}
                <ul className="space-y-2">
                  {plan.features.map((feature, idx) => (
                    <li key={idx} className="flex items-center gap-2">
                      <div
                        className={`w-4 h-4 rounded-full flex items-center justify-center flex-shrink-0 ${
                          feature.included
                            ? 'bg-emerald-100'
                            : 'bg-slate-100'
                        }`}
                      >
                        {feature.included ? (
                          <Check className="w-2.5 h-2.5 text-emerald-600" strokeWidth={3} />
                        ) : (
                          <span className="w-1.5 h-0.5 bg-slate-300 rounded-full" />
                        )}
                      </div>
                      <span
                        className={`text-xs ${feature.included ? 'text-slate-700' : 'text-slate-400'}`}
                      >
                        {feature.label}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* CTA Button */}
              <div className="px-5 pb-5">
                <button
                  id={`subscription-select-${plan.id}`}
                  onClick={() => handleChangePlan(plan)}
                  disabled={isActive || isChanging}
                  className={`w-full py-2.5 rounded-lg text-sm font-semibold transition-all flex items-center justify-center gap-2 ${
                    isActive
                      ? 'bg-blue-50 text-blue-700 cursor-default border border-blue-200'
                      : plan.highlighted
                      ? 'bg-blue-600 hover:bg-blue-700 text-white'
                      : 'bg-slate-100 hover:bg-slate-200 text-slate-700'
                  }`}
                >
                  {isChanging ? (
                    <>
                      <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                      Switching…
                    </>
                  ) : isActive ? (
                    <>
                      <Check className="w-3.5 h-3.5" />
                      Current Plan
                    </>
                  ) : (
                    <>
                      Switch to {plan.name}
                      <ArrowRight className="w-3.5 h-3.5" />
                    </>
                  )}
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Confirmation Modal */}
      {confirmPlan && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          style={{ backgroundColor: 'rgba(15,23,42,0.55)', backdropFilter: 'blur(3px)' }}
        >
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-sm p-6">
            <p className="font-display font-bold text-slate-900 text-lg mb-2">
              Confirm Plan Change
            </p>
            <p className="text-sm text-slate-500 mb-4">
              You are switching to the{' '}
              <strong className="text-slate-800">{confirmPlan.name}</strong> plan on a{' '}
              <strong className="text-slate-800">{billingCycle}</strong> billing cycle. A new
              invoice will be generated immediately.
            </p>
            <div className="flex gap-3">
              <button
                id="subscription-confirm-cancel"
                onClick={() => setConfirmPlan(null)}
                className="flex-1 py-2.5 rounded-lg border border-slate-200 text-sm text-slate-600 font-semibold hover:bg-slate-50 transition-colors"
              >
                Cancel
              </button>
              <button
                id="subscription-confirm-proceed"
                onClick={confirmChange}
                className="flex-1 py-2.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold transition-colors"
              >
                Confirm
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
