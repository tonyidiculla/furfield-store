/**
 * Module Pricing Table Component
 * 
 * This component displays pricing information for different subscription modules across various currencies.
 * It fetches currency data and pricing details, then renders them in a sortable and filterable table.
 */

import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/shared/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/shared/components/ui/table';
import { Loader2 } from 'lucide-react';
import { getMultiCyclePricing } from '@/lib/pricingClient';
import { supabase } from '@/integrations/supabase/client';
import { CardEmptyState } from '@/shared/components/ui/empty-state';

// Data structure for pricing information
interface PricingData {
  module_name: string;
  display_name: string;
  entity_type: string;
  monthly_price: number;
  annual_price: number;
  savings: number;
}

// Component props interface
interface ModulePricingTableProps {
  entityType?: 'hospital' | 'store';
  showAllModules?: boolean;
  vetCount?: number;
}

// Currency formatting utility function
const formatCurrency = (amount: number, currencyCode: string): string => {
  const currencySymbols: Record<string, string> = {
    'USD': '$',
    'EUR': '€',
    'GBP': '£',
    'INR': '₹',
    'JPY': '¥',
    'AUD': 'A$',
    'CAD': 'C$',
    'CHF': 'CHF',
    'CNY': '¥',
    'SEK': 'kr',
    'NZD': 'NZ$',
    'MXN': '$',
    'SGD': 'S$',
    'HKD': 'HK$',
    'NOK': 'kr',
    'DKK': 'kr',
    'PLN': 'zł',
    'CZK': 'Kč',
    'HUF': 'Ft',
    'ILS': '₪',
    'CLP': '$',
    'PHP': '₱',
    'AED': 'د.إ',
    'COP': '$',
    'SAR': '﷼',
    'MYR': 'RM',
    'RON': 'lei'
  };

  const symbol = currencySymbols[currencyCode] || currencyCode;
  const locale = currencyCode === 'INR' ? 'en-IN' : 'en-US';
  
  return new Intl.NumberFormat(locale, {
    style: 'currency',
    currency: currencyCode,
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount);
};

export const ModulePricingTable: React.FC<ModulePricingTableProps> = ({
  entityType = 'hospital',
  showAllModules = true,
  vetCount = 1
}) => {
  const [currencies, setCurrencies] = useState<string[]>([]);
  const [pricingData, setPricingData] = useState<Record<string, PricingData[]>>({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        setError(null);

        // Fetch available currencies
        const { data: currencyData, error: currencyError } = await supabase
          .from('global_location_currency_master_l01')
          .select('currency_code')
          .eq('is_active', true)
          .order('sort_order');

        if (currencyError) {
          throw new Error(`Currency fetch error: ${currencyError.message}`);
        }

        const currencyCodes = currencyData?.map(c => c.currency_code).filter(Boolean) || ['USD', 'EUR', 'INR'];
        setCurrencies(currencyCodes);

        // Fetch pricing for each currency
        const allPricingData: Record<string, PricingData[]> = {};

        for (const currency of currencyCodes) {
          try {
            const pricingResult = await getMultiCyclePricing(entityType, {
              vetCount,
              currency
            });

            const moduleData: PricingData[] = [];

            // Process monthly and annual pricing
            const monthlyPrices = pricingResult.monthly;
            const annualPrices = pricingResult.annual;

            // Combine data for each module
            const allModuleNames = new Set([
              ...Object.keys(monthlyPrices),
              ...Object.keys(annualPrices)
            ]);

            allModuleNames.forEach(moduleName => {
              const monthlyPrice = monthlyPrices[moduleName] || 0;
              const annualPrice = annualPrices[moduleName] || 0;
              const yearlyFromMonthly = monthlyPrice * 12;
              const savings = yearlyFromMonthly > 0 ? ((yearlyFromMonthly - annualPrice) / yearlyFromMonthly) * 100 : 0;

              moduleData.push({
                module_name: moduleName,
                display_name: moduleName.charAt(0).toUpperCase() + moduleName.slice(1).replace(/_/g, ' '),
                entity_type: entityType,
                monthly_price: monthlyPrice,
                annual_price: annualPrice,
                savings: Math.round(savings)
              });
            });

            allPricingData[currency] = moduleData;

          } catch (pricingError) {
            console.error(`Error fetching pricing for ${currency}:`, pricingError);
            allPricingData[currency] = [];
          }
        }

        setPricingData(allPricingData);

      } catch (err) {
        console.error('Error fetching pricing data:', err);
        setError(err instanceof Error ? err.message : 'Failed to load pricing data');
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [entityType, vetCount]);

  if (loading) {
    return (
      <Card>
        <CardContent className="flex items-center justify-center p-8">
          <Loader2 className="h-8 w-8 animate-spin mr-2" />
          <span>Loading module pricing...</span>
        </CardContent>
      </Card>
    );
  }

  if (error) {
    return (
      <Card>
        <CardContent className="p-8">
          <CardEmptyState
            title="Error Loading Pricing"
            description={error}
          />
        </CardContent>
      </Card>
    );
  }

  // Get all unique modules across all currencies
  const allModules = new Set<string>();
  Object.values(pricingData).forEach(currencyData => {
    currencyData.forEach(module => allModules.add(module.module_name));
  });

  if (allModules.size === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Module Pricing</CardTitle>
        </CardHeader>
        <CardContent>
          <CardEmptyState
            title="No Pricing Data Available"
            description="No module pricing information is currently available."
          />
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Module Pricing Across Currencies</CardTitle>
        <p className="text-sm text-muted-foreground">
          Pricing for {vetCount} veterinarian(s) - {entityType} entity type
        </p>
      </CardHeader>
      <CardContent>
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Module</TableHead>
                <TableHead>Entity Type</TableHead>
                {currencies.map(currency => (
                  <TableHead key={currency} className="text-center">
                    {currency}
                    <div className="text-xs text-muted-foreground">Monthly | Annual</div>
                  </TableHead>
                ))}
              </TableRow>
            </TableHeader>
            <TableBody>
              {Array.from(allModules).map(moduleName => {
                // Get module display name from first available currency data
                const firstCurrencyData = Object.values(pricingData)[0] || [];
                const moduleInfo = firstCurrencyData.find(m => m.module_name === moduleName);
                const displayName = moduleInfo?.display_name || moduleName;

                return (
                  <TableRow key={moduleName}>
                    <TableCell className="font-medium">{displayName}</TableCell>
                    <TableCell className="capitalize">{entityType}</TableCell>
                    {currencies.map(currency => {
                      const currencyData = pricingData[currency] || [];
                      const moduleData = currencyData.find(m => m.module_name === moduleName);
                      
                      if (!moduleData) {
                        return (
                          <TableCell key={currency} className="text-center text-muted-foreground">
                            N/A
                          </TableCell>
                        );
                      }

                      return (
                        <TableCell key={currency} className="text-center">
                          <div className="space-y-1">
                            <div className="text-sm">
                              {formatCurrency(moduleData.monthly_price, currency)} | {formatCurrency(moduleData.annual_price, currency)}
                            </div>
                            {moduleData.savings > 0 && (
                              <div className="text-xs text-green-600">
                                Save {moduleData.savings}%
                              </div>
                            )}
                          </div>
                        </TableCell>
                      );
                    })}
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </div>
      </CardContent>
    </Card>
  );
};