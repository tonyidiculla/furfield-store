import { supabase } from '@/integrations/supabase/client';
import { PackagePlan, PricingOptions } from '@/types/bundle';

export interface PricingRequest {
  package_name?: string;
  entity_type: 'hospital' | 'store';
  vet_count?: number;
  currency?: string;
  billing_cycle?: 'monthly' | 'quarterly' | 'annual';
  include_all_cycles?: boolean;
}

export interface PricingResult {
  packageName?: string;
  displayName: string;
  description: string;
  entityTypes: string[];
  includedModules: string[];
  billingCycle: string;
  price: number;
  success: boolean;
  breakdown?: {
    step1_modulePrice: number;
    step2_packageBasePrice: number;
    step3_pppAdjustedPrice: number;
    step4_currencyMarkupPrice: number;
    step5_packageFinalPriceForCycle: number;
    step6_subscriptionDiscountPrice: number;
    step7_finalSalePrice: number;
  };
  error?: string;
}

export interface PricingResponse {
  success: boolean;
  pricing: PricingResult[];
  summary: {
    total: number;
    successful: number;
    failed: number;
  };
  error?: string;
}

/**
 * Single source of truth for all pricing calculations
 * Calls the calculate-package-pricing edge function
 */
export async function calculatePackagePricing(request: PricingRequest): Promise<PricingResponse> {
  try {
    console.log('🚀 PRICING EDGE FUNCTION - Request:', {
      ...request,
      timestamp: new Date().toISOString()
    });
    
    const { data, error } = await supabase.functions.invoke('calculate-package-pricing', {
      body: request
    });

    if (error) {
      console.error('Edge function error:', error);
      throw new Error(error.message || 'Pricing calculation failed');
    }

    if (!data || !data.success) {
      console.error('Invalid response from pricing function:', data);
      throw new Error(data?.error || 'Invalid pricing response');
    }

    console.log('Pricing calculation successful:', data);
    return data as PricingResponse;
  } catch (error) {
    console.error('Pricing client error:', error);
    throw error;
  }
}

/**
 * Get pricing for a single package
 */
export async function getSinglePackagePrice(
  packageName: string,
  options: PricingOptions = {}
): Promise<number> {
  const {
    entityType = 'hospital',
    vetCount = 1,
    currency = 'USD',
    billingCycle = 'annual'
  } = options;

  const response = await calculatePackagePricing({
    package_name: packageName,
    entity_type: entityType,
    vet_count: vetCount,
    currency,
    billing_cycle: billingCycle
  });

  const result = response.pricing.find(p => p.packageName === packageName);
  if (!result || !result.success) {
    throw new Error(result?.error || `Failed to get price for package: ${packageName}`);
  }

  return result.price;
}

// Package functionality removed

/**
 * Legacy function - kept for backward compatibility
 */
// Package functionality removed

/**
 * Get pricing for all packages of an entity type
 */
export async function getAllPackagePricing(
  entityType: 'hospital' | 'store',
  options: PricingOptions = {}
): Promise<Record<string, number>> {
  const {
    vetCount = 1,
    currency = 'USD',
    billingCycle = 'annual'
  } = options;

  const response = await calculatePackagePricing({
    entity_type: entityType,
    vet_count: vetCount,
    currency,
    billing_cycle: billingCycle
  });

  const prices: Record<string, number> = {};
  response.pricing.forEach(result => {
    if (result.success) {
      const name = result.packageName;
      if (name) prices[name] = result.price;
    }
  });

  return prices;
}

// Package functionality removed

/**
 * Get pricing for a single module
 */
export async function getSingleModulePrice(
  moduleName: string,
  options: PricingOptions = {}
): Promise<number> {
  const {
    entityType = 'hospital',
    vetCount = 1,
    currency = 'USD',
    billingCycle = 'annual'
  } = options;

  const response = await calculatePackagePricing({
    package_name: moduleName,
    entity_type: entityType,
    vet_count: vetCount,
    currency,
    billing_cycle: billingCycle
  });

  const result = response.pricing.find(p => p.packageName === moduleName);
  if (!result || !result.success) {
    throw new Error(result?.error || `Failed to get price for module: ${moduleName}`);
  }

  return result.price;
}

/**
 * Get pricing for all modules of an entity type
 */
export async function getAllModulePricing(
  entityType: 'hospital' | 'store',
  options: PricingOptions = {}
): Promise<Record<string, number>> {
  const {
    vetCount = 1,
    currency = 'USD',
    billingCycle = 'annual'
  } = options;

  const response = await calculatePackagePricing({
    entity_type: entityType,
    vet_count: vetCount,
    currency,
    billing_cycle: billingCycle
  });

  const prices: Record<string, number> = {};
  response.pricing.forEach(result => {
    if (result.success) {
      const name = result.packageName;
      if (name) prices[name] = result.price;
    }
  });

  return prices;
}

/**
 * Get pricing for multiple billing cycles
 */
export async function getMultiCyclePricing(
  entityType: 'hospital' | 'store',
  options: Omit<PricingOptions, 'billingCycle'> = {}
): Promise<{
  monthly: Record<string, number>;
  annual: Record<string, number>;
}> {
  console.log('🔍 PRICING CLIENT - getMultiCyclePricing called with:', { entityType, options });

  const { vetCount = 1, currency = 'USD' } = options;

  try {
    // Use new simplified approach - read from pricing table for both cycles
    const [monthlyResponse, annualResponse] = await Promise.all([
      supabase.functions.invoke('calculate-package-pricing', {
        body: {
          entity_type: entityType,
          currency,
          billing_cycle: 'monthly'
        }
      }),
      supabase.functions.invoke('calculate-package-pricing', {
        body: {
          entity_type: entityType,
          currency,
          billing_cycle: 'annual'
        }
      })
    ]);

    if (monthlyResponse.error || annualResponse.error) {
      console.error('❌ PRICING CLIENT - Multi-cycle pricing failed:', { 
        monthlyError: monthlyResponse.error, 
        annualError: annualResponse.error 
      });
      throw new Error(monthlyResponse.error?.message || annualResponse.error?.message || 'Failed to get multi-cycle pricing');
    }

    console.log('📊 PRICING CLIENT - Raw backend response:', { 
      monthlyData: monthlyResponse.data, 
      annualData: annualResponse.data 
    });

    // Apply vet count to sale prices to get total prices
    const monthly: Record<string, number> = {};
    const annual: Record<string, number> = {};

    (monthlyResponse.data?.pricing || []).forEach((result: any) => {
      monthly[result.packageName] = (result.price || 0) * vetCount;
    });

    (annualResponse.data?.pricing || []).forEach((result: any) => {
      annual[result.packageName] = (result.price || 0) * vetCount;
    });

    console.log('✅ PRICING CLIENT - Multi-cycle pricing successful:', { monthly, annual, vetCount });
    return { monthly, annual };
  } catch (error) {
    console.error('❌ PRICING CLIENT - getMultiCyclePricing error:', error);
    throw error;
  }
}