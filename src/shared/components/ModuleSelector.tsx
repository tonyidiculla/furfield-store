/**
 * Module Selector: Fast frontend previews + Backend validation
 * Displays available modules for selection and handles subscription
 */

import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/shared/components/ui/card';
import { Badge } from '@/shared/components/ui/badge';
import { Button } from '@/shared/components/ui/button';
import { Loader2, Settings, Check, DollarSign } from 'lucide-react';
import { useSubscription } from '@/contexts/SubscriptionContext';
import { useEntity } from '@/contexts/EntityContext';
import { useToast } from '@/shared/hooks/use-toast';
import { getSingleModulePrice, getAllModulePricing } from '@/lib/pricingClient';
import { supabase } from '@/integrations/supabase/client';

declare global {
  interface Window {
    Razorpay: any;
  }
}

interface ModuleSelectorProps {
  selectedModuleNames?: string[];
  onModuleSelect: (moduleNames: string[], vetCount: number) => void;
  entityType: 'hospital' | 'store';
  currency: string;
  isLoading?: boolean;
  entityId: string;
}

export const ModuleSelector: React.FC<ModuleSelectorProps> = ({
  selectedModuleNames = [],
  onModuleSelect,
  entityType,
  currency,
  isLoading = false,
  entityId
}) => {
  const { availableModules, entitySubscription, refreshSubscription } = useSubscription();
  const { currencyConfig } = useEntity();
  const { toast } = useToast();
  
  const [vetCount, setVetCount] = useState(1);
  const [paymentLoading, setPaymentLoading] = useState<string | null>(null);
  const [modulePrices, setModulePrices] = useState<Record<string, number>>({});
  const [moduleBreakdowns, setModuleBreakdowns] = useState<Record<string, any>>({});
  const [showPricingBreakdown, setShowPricingBreakdown] = useState(false);

  const calculatePreviewPrice = async (moduleName: string) => {
    return await getSingleModulePrice(moduleName, {
      vetCount,
      currency,
      billingCycle: 'annual',
      entityType
    });
  };

  const validatePricingWithBackend = async (moduleName: string, previewPrice: number) => {
    try {
      const authorizedPrice = await getSingleModulePrice(moduleName, {
        vetCount,
        currency,
        billingCycle: 'annual',
        entityType
      });
      
      console.log(`Edge function pricing for ${moduleName}: ${authorizedPrice}`);
      
      if (Math.abs(authorizedPrice - previewPrice) > 0.01) {
        console.warn(`Price mismatch for ${moduleName}: Preview=${previewPrice}, Authorized=${authorizedPrice}`);
      }
      
      return authorizedPrice;
    } catch (error) {
      console.error('Backend pricing validation failed:', error);
      throw error;
    }
  };

  const getModuleIcon = (moduleName: string) => {
    switch (moduleName) {
      case 'outpatient':
        return Settings;
      case 'inpatient':
        return Settings;
      case 'pharmacy':
        return Settings;
      case 'diagnostic':
        return Settings;
      default:
        return Settings;
    }
  };

  const getModuleVariant = (moduleName: string) => {
    switch (moduleName) {
      case 'outpatient':
        return 'default';
      case 'inpatient':
        return 'secondary';
      case 'pharmacy':
        return 'outline';
      default:
        return 'default';
    }
  };

  const handleModulePayment = async (moduleName: string, previewPrice: number) => {
    try {
      console.log(`Starting payment process for module: ${moduleName}`);
      
      if (paymentLoading) {
        console.log('Payment already in progress, ignoring request');
        return;
      }

      setPaymentLoading(moduleName);

      // Validate pricing with backend
      const authorizedPrice = await validatePricingWithBackend(moduleName, previewPrice);
      
      console.log(`Payment for ${moduleName}: Preview=${previewPrice}, Authorized=${authorizedPrice}`);

      // Create payment order
      const { data, error } = await supabase.functions.invoke('create-module-payment', {
        body: {
          entity_id: entityId,
          entity_type: entityType,
          module_name: moduleName,
          vet_count: vetCount,
          currency
        }
      });

      if (error) {
        console.error('Error creating payment order:', error);
        throw error;
      }

      const { order_id, amount, currency: orderCurrency, key } = data;

      // Load Razorpay script
      const script = document.createElement('script');
      script.src = 'https://checkout.razorpay.com/v1/checkout.js';
      script.async = true;
      document.body.appendChild(script);

      script.onload = () => {
        const options = {
          key,
          amount: amount * 100,
          currency: orderCurrency,
          order_id,
          name: `${moduleName.charAt(0).toUpperCase() + moduleName.slice(1)} Module`,
          description: `Subscription for ${moduleName} module - Authorized Price: ${formatCurrency(authorizedPrice, { currency, language: 'en' })}`,
          handler: async (response: any) => {
            try {
              const { data: verifyData, error: verifyError } = await supabase.functions.invoke('verify-module-payment', {
                body: {
                  razorpay_order_id: response.razorpay_order_id,
                  razorpay_payment_id: response.razorpay_payment_id,
                  razorpay_signature: response.razorpay_signature
                }
              });

              if (verifyError) {
                throw verifyError;
              }

              toast({
                title: "Payment Successful!",
                description: `Payment completed for ${moduleName} module. Your subscription is now active!`,
                variant: "default",
              });

              // Call the original onModuleSelect callback
              onModuleSelect([...selectedModuleNames, moduleName], vetCount);
              
              // Refresh subscription data
              await refreshSubscription();
              
            } catch (verifyError) {
              console.error('Payment verification error:', verifyError);
              toast({
                title: "Payment Verification Failed",
                description: "There was an issue verifying your payment. Please contact support.",
                variant: "destructive",
              });
            }
          },
          prefill: {
            email: '',
            contact: ''
          },
          theme: {
            color: '#3B82F6'
          }
        };

        const razorpay = new window.Razorpay(options);
        razorpay.open();
      };

      script.onerror = () => {
        throw new Error('Failed to load Razorpay SDK');
      };

    } catch (error) {
      console.error('Error creating module subscription:', error);
      toast({
        title: "Payment Error",
        description: "Failed to process payment. Please try again.",
        variant: "destructive",
      });
    } finally {
      setPaymentLoading(null);
    }
  };

  const formatCurrency = (amount: number, config: { currency: string; language: string }) => {
    return new Intl.NumberFormat(config.language, {
      style: 'currency',
      currency: config.currency,
    }).format(amount);
  };

  // Filter modules based on entity type
  const filteredModules = availableModules.filter(module => 
    module.solution_type.includes(entityType)
  );

  // Calculate prices for all filtered modules
  useEffect(() => {
    const calculateAllPrices = async () => {
      if (!filteredModules.length) return;
      
      const prices: Record<string, number> = {};
      
      for (const module of filteredModules) {
        const price = await getSingleModulePrice(module.module_name, {
          vetCount,
          currency,
          billingCycle: 'annual',
          entityType
        });
        
        prices[module.module_name] = price;
      }
      
      setModulePrices(prices);
      console.log('All module prices calculated with unified pricing:', prices);
    };

    if (filteredModules.length > 0) {
      calculateAllPrices();
    }
  }, [vetCount, currency, filteredModules.length, entityType]);

  const isCurrentModule = (moduleName: string) => {
    return selectedModuleNames.includes(moduleName);
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center p-8">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    );
  }

  if (filteredModules.length === 0) {
    return (
      <div className="text-center p-8">
        <p className="text-muted-foreground">No modules available for {entityType}</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredModules.map((module) => {
          const isSelected = selectedModuleNames.includes(module.module_name);
          const isCurrent = isCurrentModule(module.module_name);
          const ModuleIcon = getModuleIcon(module.module_name);
          const price = modulePrices[module.module_name] || 0;
          const totalPrice = price * vetCount;

          return (
            <Card 
              key={module.id} 
              className={`relative cursor-pointer transition-all hover:shadow-md ${
                isSelected ? 'ring-2 ring-primary' : ''
              }`}
              onClick={() => onModuleSelect([module.module_name], vetCount)}
            >
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between">
                  <ModuleIcon className="h-6 w-6 text-primary" />
                  {isCurrent && (
                    <Badge variant="secondary" className="text-xs">
                      Current Module
                    </Badge>
                  )}
                </div>
                <CardTitle className="text-lg">{module.display_name}</CardTitle>
                <p className="text-sm text-muted-foreground line-clamp-2">
                  {module.description}
                </p>
              </CardHeader>

              <CardContent className="pt-0">
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="text-2xl font-bold">
                      {formatCurrency(totalPrice, currencyConfig)}
                    </span>
                    <span className="text-sm text-muted-foreground">per year</span>
                  </div>

                  <div className="space-y-2">
                    <Badge variant={getModuleVariant(module.module_name)} className="text-xs">
                      {module.module_name}
                    </Badge>
                  </div>

                  <Button
                    className="w-full"
                    variant={isSelected ? "default" : "outline"}
                    disabled={paymentLoading === module.module_name || isCurrent}
                    onClick={(e) => {
                      e.stopPropagation();
                      if (!isCurrent) {
                        handleModulePayment(module.module_name, totalPrice);
                      }
                    }}
                  >
                    {paymentLoading === module.module_name ? (
                      <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        Processing...
                      </>
                    ) : isCurrent ? (
                      <>
                        <Check className="mr-2 h-4 w-4" />
                        Active
                      </>
                    ) : (
                      <>
                        <DollarSign className="mr-2 h-4 w-4" />
                        Subscribe
                      </>
                    )}
                  </Button>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
};