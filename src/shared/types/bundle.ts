// Package pricing types

export interface PackagePlan {
  id: string;
  package_name: string;
  display_name: string;
  description: string;
  base_price: number;
  pricing_model: string;
  solution_type: string[];
  included_items: string[];
  is_active: boolean;
  currency_markups?: Record<string, number> | null;
  ppp_divisors?: Record<string, number> | null;
  market_markup?: number;
  created_at?: string;
  updated_at?: string;
  sort_order?: number;
}

export interface EntitySubscription {
  id: string;
  subscription_status: 'trial' | 'active' | 'past_due' | 'canceled' | 'incomplete';
  subscription_tier?: string;
  current_period_end?: string;
  trial_end?: string;
  vet_count?: number;
  active_package?: {
    package_name: string;
    display_name: string;
    base_price: number;
    pricing_model: string;
    included_items: string[];
  };
}

export interface PricingOptions {
  vetCount?: number;
  currency?: string;
  entityType?: 'hospital' | 'store';
  billingCycle?: 'monthly' | 'quarterly' | 'annual';
}