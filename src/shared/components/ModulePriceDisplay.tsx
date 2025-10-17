import React, { useState, useEffect } from 'react';
import { getSingleModulePrice } from '@/lib/pricingClient';
import { useEntity } from '@/contexts/EntityContext';
import { ModulePlan } from '@/types/module';

interface ModulePriceDisplayProps {
  module: ModulePlan;
  currency?: string;
  className?: string;
}

export const ModulePriceDisplay: React.FC<ModulePriceDisplayProps> = ({
  module,
  currency,
  className = ''
}) => {
  const [finalPrice, setFinalPrice] = useState<number>(0);
  const [loading, setLoading] = useState(true);
  
  const { currencyConfig } = useEntity();
  
  // Use entity's currency if no currency prop provided
  const effectiveCurrency = currency || currencyConfig.currency;

  useEffect(() => {
    const loadPrice = async () => {
      try {
        setLoading(true);
        // Use edge function for consistent pricing
        const finalPrice = await getSingleModulePrice(module.module_name, {
          vetCount: 1,
          currency: effectiveCurrency,
          billingCycle: 'annual',
          entityType: 'hospital' // Default for display component
        });
        setFinalPrice(finalPrice);
      } catch (error) {
        console.error('Error loading module price:', error);
        setFinalPrice(module.module_base_price);
      } finally {
        setLoading(false);
      }
    };

    loadPrice();
    
    // Listen for custom event to refresh pricing when global settings change
    const handleGlobalSettingsChange = () => {
      console.log('Global subscription settings changed, refreshing price for module:', module.module_name);
      loadPrice();
    };
    
    window.addEventListener('globalSubscriptionSettingsChanged', handleGlobalSettingsChange);
    
    return () => {
      window.removeEventListener('globalSubscriptionSettingsChanged', handleGlobalSettingsChange);
    };
  }, [module, effectiveCurrency]);

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat(currencyConfig.language, {
      style: 'currency',
      currency: effectiveCurrency,
    }).format(amount);
  };

  if (loading) {
    return (
      <span className={`font-semibold ${className}`}>
        Loading...
      </span>
    );
  }

  return (
    <span className={`font-semibold ${className}`}>
      {formatCurrency(finalPrice)}/year
    </span>
  );
};