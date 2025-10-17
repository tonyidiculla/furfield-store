import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/shared/components/ui/card';
import { useCurrencyConfig } from '@/shared/hooks/useCurrencyConfig';
import { useOrganizationSettings } from '@/shared/hooks/useOrganizationSettings';
import { useEntity } from '@/contexts/EntityContext';
import { formatCurrency } from '@/shared/lib/currency';

export const CurrencyDebugComponent = () => {
  const currencyFromHook = useCurrencyConfig();
  const orgSettings = useOrganizationSettings();
  const entityContext = useEntity();

  return (
    <Card className="mb-4 border-primary">
      <CardHeader>
        <CardTitle className="text-primary">Currency Configuration Debug</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div>
          <h4 className="font-semibold text-sm">useCurrencyConfig():</h4>
          <p className="text-sm">Currency: {currencyFromHook.currency}</p>
          <p className="text-sm">Language: {currencyFromHook.language}</p>
        </div>
        
        <div>
          <h4 className="font-semibold text-sm">Organization Settings:</h4>
          <p className="text-sm">Currency: {orgSettings.currencyConfig.currency}</p>
          <p className="text-sm">Language: {orgSettings.currencyConfig.language}</p>
          <p className="text-sm">Loading: {orgSettings.loading.toString()}</p>
        </div>
        
        <div>
          <h4 className="font-semibold text-sm">Entity Context:</h4>
          <p className="text-sm">Currency: {entityContext.currencyConfig.currency}</p>
          <p className="text-sm">Language: {entityContext.currencyConfig.language}</p>
        </div>
        
        <div>
          <h4 className="font-semibold text-sm">Formatted Currency Test:</h4>
          <p className="text-sm">1000 formatted: {formatCurrency(1000, currencyFromHook)}</p>
        </div>
      </CardContent>
    </Card>
  );
};