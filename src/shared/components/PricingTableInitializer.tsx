import React from 'react';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/shared/components/ui/button';
import { useToast } from '@/shared/hooks/use-toast';

export const PricingTableInitializer: React.FC = () => {
  const { toast } = useToast();

  const initializePricingTable = async () => {
    try {
      console.log('Initializing pricing table...');
      
      const { data, error } = await supabase.functions.invoke('calculate-package-pricing', {
        body: {
          refresh_all: true
        }
      });

      if (error) {
        throw new Error(error.message);
      }

      console.log('Pricing table initialized:', data);
      toast({
        title: "Success",
        description: `Pricing table initialized with ${data.records_updated} records`,
      });

      // Refresh the page to load new pricing
      window.location.reload();
    } catch (error) {
      console.error('Failed to initialize pricing table:', error);
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : 'Failed to initialize pricing table',
        variant: "destructive",
      });
    }
  };

  return (
    <div className="p-4 border border-border rounded-lg bg-card">
      <h3 className="text-lg font-semibold mb-2">Initialize Pricing Table</h3>
      <p className="text-sm text-muted-foreground mb-4">
        The pricing table needs to be populated with calculated prices. Click the button below to initialize it.
      </p>
      <Button onClick={initializePricingTable}>
        Initialize Pricing Data
      </Button>
    </div>
  );
};

export default PricingTableInitializer;