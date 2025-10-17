import React, { useState } from 'react';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/shared/components/ui/dialog';
import { Button } from '@/shared/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/shared/components/ui/card';
import { Plus, Settings, Globe } from 'lucide-react';
import { useToast } from '@/shared/hooks/use-toast';
import FormFactory from '../forms/FormFactory';
import { 
  createTaxConfigFormConfig, 
  taxConfigValidationSchema,
  TaxConfigFormData
} from '../forms/configs/taxConfigFormConfig';

interface TaxRate {
  id: string;
  name: string;
  rate: number;
  type: "vat" | "gst" | "sales_tax" | "service_tax" | "other";
  applicableServices: string[];
  isDefault: boolean;
  isActive: boolean;
  description: string;
}

interface CountryTaxConfig {
  id: string;
  country: string;
  countryCode: string;
  currency: string;
  taxSystem: "vat" | "gst" | "sales_tax" | "multiple";
  defaultTaxRate: number;
  taxRates: TaxRate[];
  taxNumber: string;
  isActive: boolean;
  createdAt: string;
}

const CreateTaxConfigModal = ({ onConfigCreated }: { onConfigCreated: (config: CountryTaxConfig) => void }) => {
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();

  // Country presets for auto-filling
  const countryPresets = [
    { country: "United States", code: "US", currency: "USD", taxSystem: "sales_tax", defaultRate: 8.5 },
    { country: "United Kingdom", code: "GB", currency: "GBP", taxSystem: "vat", defaultRate: 20 },
    { country: "Canada", code: "CA", currency: "CAD", taxSystem: "gst", defaultRate: 13 },
    { country: "Australia", code: "AU", currency: "AUD", taxSystem: "gst", defaultRate: 10 },
    { country: "Germany", code: "DE", currency: "EUR", taxSystem: "vat", defaultRate: 19 },
    { country: "France", code: "FR", currency: "EUR", taxSystem: "vat", defaultRate: 20 },
    { country: "Netherlands", code: "NL", currency: "EUR", taxSystem: "vat", defaultRate: 21 },
    { country: "Sweden", code: "SE", currency: "SEK", taxSystem: "vat", defaultRate: 25 },
    { country: "Norway", code: "NO", currency: "NOK", taxSystem: "vat", defaultRate: 25 },
    { country: "Switzerland", code: "CH", currency: "CHF", taxSystem: "vat", defaultRate: 7.7 },
    { country: "Japan", code: "JP", currency: "JPY", taxSystem: "sales_tax", defaultRate: 10 },
    { country: "Singapore", code: "SG", currency: "SGD", taxSystem: "gst", defaultRate: 8 },
    { country: "India", code: "IN", currency: "INR", taxSystem: "gst", defaultRate: 18 },
    { country: "Brazil", code: "BR", currency: "BRL", taxSystem: "multiple", defaultRate: 17 },
    { country: "Mexico", code: "MX", currency: "MXN", taxSystem: "vat", defaultRate: 16 }
  ];

  // Get form configuration
  const formConfig = createTaxConfigFormConfig();

  // Default values
  const defaultValues: Partial<TaxConfigFormData> = {
    taxSystem: 'vat',
    defaultTaxRate: 0
  };

  const handleSubmit = async (formData: TaxConfigFormData) => {
    setLoading(true);

    try {
      console.log('💰 Creating tax configuration:', formData);

      // Simulate API call
      const newConfig: CountryTaxConfig = {
        id: crypto.randomUUID(),
        country: formData.country,
        countryCode: formData.countryCode,
        currency: formData.currency,
        taxSystem: formData.taxSystem,
        defaultTaxRate: formData.defaultTaxRate,
        taxNumber: formData.taxNumber || '',
        taxRates: [],
        isActive: true,
        createdAt: new Date().toISOString()
      };

      // Call the callback
      onConfigCreated(newConfig);

      toast({
        title: "Tax Configuration Created",
        description: `Tax configuration for ${formData.country} has been created successfully.`,
      });

      setOpen(false);
      
    } catch (error) {
      console.error('❌ Tax configuration creation failed:', error);
      toast({
        title: "Creation Failed",
        description: error instanceof Error ? error.message : 'An unexpected error occurred',
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = () => {
    setOpen(false);
  };

  // Enhanced form config with preset handling
  const enhancedFormConfig = {
    ...formConfig,
    onFieldChange: (fieldName: string, value: any, updateForm: (updates: any) => void) => {
      if (fieldName === 'countryPreset' && value !== 'CUSTOM') {
        const preset = countryPresets.find(p => p.code === value);
        if (preset) {
          updateForm({
            country: preset.country,
            countryCode: preset.code,
            currency: preset.currency,
            taxSystem: preset.taxSystem,
            defaultTaxRate: preset.defaultRate
          });
        }
      }
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button>
          <Plus className="h-4 w-4 mr-2" />
          Add Tax Configuration
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-4xl max-h-[95vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Globe className="h-5 w-5" />
            Create Tax Configuration
          </DialogTitle>
          <DialogDescription>
            Set up tax configuration for a country or region
          </DialogDescription>
        </DialogHeader>
        
        <FormFactory
          config={enhancedFormConfig}
          onSubmit={handleSubmit}
          onCancel={handleCancel}
          defaultValues={defaultValues}
          loading={loading}
        />
      </DialogContent>
    </Dialog>
  );
};

// Add TaxRate creation modal
const CreateTaxRateModal = ({ 
  onRateCreated, 
  countryConfig 
}: { 
  onRateCreated: (rate: TaxRate) => void;
  countryConfig: CountryTaxConfig;
}) => {
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();

  const handleSubmit = async (formData: any) => {
    setLoading(true);

    try {
      const newRate: TaxRate = {
        id: crypto.randomUUID(),
        name: formData.name,
        rate: formData.rate,
        type: formData.type,
        applicableServices: formData.applicableServices || [],
        isDefault: formData.isDefault || false,
        isActive: true,
        description: formData.description || ''
      };

      onRateCreated(newRate);

      toast({
        title: "Tax Rate Created",
        description: `Tax rate "${formData.name}" has been created successfully.`,
      });

      setOpen(false);
      
    } catch (error) {
      console.error('❌ Tax rate creation failed:', error);
      toast({
        title: "Creation Failed",
        description: error instanceof Error ? error.message : 'An unexpected error occurred',
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  // Tax rate form configuration
  const taxRateFormConfig = {
    title: "Create Tax Rate",
    description: `Add a new tax rate for ${countryConfig.country}`,
    layout: "single" as const,
    submitLabel: "Create Tax Rate",
    cancelLabel: "Cancel",
    sections: [
      {
        title: "Tax Rate Details",
        description: "Configure the tax rate details",
        fields: [
          {
            name: 'name',
            label: 'Tax Rate Name',
            type: 'text' as const,
            required: true,
            placeholder: 'Enter tax rate name...'
          },
          {
            name: 'rate',
            label: 'Tax Rate (%)',
            type: 'number' as const,
            required: true,
            placeholder: 'Enter tax rate percentage...'
          },
          {
            name: 'type',
            label: 'Tax Type',
            type: 'select' as const,
            required: true,
            options: [
              { value: 'vat', label: 'VAT' },
              { value: 'gst', label: 'GST' },
              { value: 'sales_tax', label: 'Sales Tax' },
              { value: 'service_tax', label: 'Service Tax' },
              { value: 'other', label: 'Other' }
            ],
            placeholder: 'Select tax type...'
          },
          {
            name: 'description',
            label: 'Description',
            type: 'textarea' as const,
            required: false,
            placeholder: 'Enter description (optional)...'
          }
        ]
      }
    ]
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="outline" size="sm">
          <Plus className="h-4 w-4 mr-2" />
          Add Tax Rate
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Settings className="h-5 w-5" />
            Create Tax Rate
          </DialogTitle>
        </DialogHeader>
        
        <FormFactory
          config={taxRateFormConfig}
          onSubmit={handleSubmit}
          onCancel={() => setOpen(false)}
          loading={loading}
        />
      </DialogContent>
    </Dialog>
  );
};

export { CreateTaxConfigModal, CreateTaxRateModal };
export type { TaxRate, CountryTaxConfig };