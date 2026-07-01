// ─── Invoice Types ────────────────────────────────────────────────────────────

export type InvoiceStatus = 'paid' | 'unpaid' | 'overdue';

export interface Invoice {
  id: string;
  invoiceNumber: string;
  description: string;
  issueDate: string;      // ISO date string
  dueDate: string;        // ISO date string
  amount: number;         // in cents to avoid floating point
  currency: string;
  status: InvoiceStatus;
  planName: string;
}

// ─── Plan Types ───────────────────────────────────────────────────────────────

export type BillingCycle = 'monthly' | 'annually';

export interface PlanFeature {
  label: string;
  included: boolean;
}

export interface Plan {
  id: string;
  name: string;
  monthlyPrice: number;   // in cents
  annualPrice: number;    // in cents
  description: string;
  features: PlanFeature[];
  highlighted?: boolean;  // marks the "recommended" plan
}

// ─── Subscription Types ───────────────────────────────────────────────────────

export interface ActiveSubscription {
  planId: string;
  planName: string;
  billingCycle: BillingCycle;
  currentPeriodStart: string;
  currentPeriodEnd: string;
  status: 'active' | 'past_due' | 'canceled';
  pricePerCycle: number; // in cents
}

// ─── Payment Types ────────────────────────────────────────────────────────────

export type CardBrand = 'visa' | 'mastercard' | 'amex' | 'unknown';

export interface PaymentMethod {
  id: string;
  cardholderName: string;
  last4: string;
  expiryMonth: string;
  expiryYear: string;
  brand: CardBrand;
  isDefault: boolean;
}

export interface BillingAddress {
  companyName: string;
  email: string;
  taxId: string;
  addressLine1: string;
  addressLine2: string;
  city: string;
  state: string;
  postalCode: string;
  country: string;
}

// ─── Context Types ────────────────────────────────────────────────────────────

export interface BillingContextValue {
  // State
  invoices: Invoice[];
  activeSubscription: ActiveSubscription;
  paymentMethod: PaymentMethod | null;
  billingAddress: BillingAddress;
  availablePlans: Plan[];

  // Derived
  outstandingBalance: number; // sum of unpaid/overdue invoices in cents

  // Actions
  payInvoice: (invoiceId: string) => Promise<void>;
  updatePaymentMethod: (card: Omit<PaymentMethod, 'id' | 'isDefault'>) => void;
  changePlan: (planId: string, cycle: BillingCycle) => void;
  updateBillingAddress: (address: BillingAddress) => void;
}
