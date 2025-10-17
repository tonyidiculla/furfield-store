import React from 'react';
import { Currency } from '@/shared/types/locationCurrency';
import { formatCurrency } from '@/shared/utils/locationCurrency';
import { useCurrencyByCountry, useCountryByCurrency } from '@/shared/hooks/useLocationCurrency';

interface CurrencyDisplayProps {
  amount: number;
  currency?: Currency;
  currencyCode?: string;
  countryCode?: string;
  includeSymbol?: boolean;
  includeCurrency?: boolean;
  applyPPP?: boolean;
  applyMarkup?: boolean;
  className?: string;
}

export const CurrencyDisplay: React.FC<CurrencyDisplayProps> = ({
  amount,
  currency,
  currencyCode,
  countryCode,
  includeSymbol = true,
  includeCurrency = false,
  applyPPP = false,
  applyMarkup = false,
  className,
}) => {
  const { data: currencyFromCountry } = useCurrencyByCountry(countryCode || '');
  const { data: countryFromCurrency } = useCountryByCurrency(currencyCode || '');

  // Determine which currency to use
  let activeCurrency: Currency | null = null;
  
  if (currency) {
    activeCurrency = currency;
  } else if (currencyFromCountry) {
    activeCurrency = currencyFromCountry;
  } else if (countryFromCurrency) {
    activeCurrency = countryFromCurrency.currency;
  }

  if (!activeCurrency) {
    return <span className={className}>{amount.toFixed(2)}</span>;
  }

  const formatted = formatCurrency(amount, activeCurrency, {
    includeSymbol,
    includeCurrency,
    applyPPP,
    applyMarkup,
  });

  return <span className={className}>{formatted}</span>;
};

interface PriceComparisonProps {
  baseAmount: number;
  currency: Currency;
  showBreakdown?: boolean;
  className?: string;
}

export const PriceComparison: React.FC<PriceComparisonProps> = ({
  baseAmount,
  currency,
  showBreakdown = false,
  className,
}) => {
  const baseFormatted = formatCurrency(baseAmount, currency, { 
    includeSymbol: true, 
    applyPPP: false, 
    applyMarkup: false 
  });
  
  const withMarkup = formatCurrency(baseAmount, currency, { 
    includeSymbol: true, 
    applyPPP: false, 
    applyMarkup: true 
  });
  
  const withPPP = formatCurrency(baseAmount, currency, { 
    includeSymbol: true, 
    applyPPP: true, 
    applyMarkup: false 
  });
  
  const final = formatCurrency(baseAmount, currency, { 
    includeSymbol: true, 
    applyPPP: true, 
    applyMarkup: true 
  });

  if (!showBreakdown) {
    return <span className={className}>{final}</span>;
  }

  return (
    <div className={`space-y-1 ${className}`}>
      <div className="text-sm text-muted-foreground">
        Base: {baseFormatted}
      </div>
      {currency.marketMarkup > 0 && (
        <div className="text-sm text-muted-foreground">
          + Market Markup ({currency.marketMarkup}%): {withMarkup}
        </div>
      )}
      {currency.pppMultiplier !== 1 && (
        <div className="text-sm text-muted-foreground">
          × PPP Adjustment ({currency.pppMultiplier}): {withPPP}
        </div>
      )}
      <div className="font-semibold">
        Final: {final}
      </div>
    </div>
  );
};