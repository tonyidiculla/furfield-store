export interface TaxRate {
  id: string;
  name: string;
  rate: number;
  type: 'vat' | 'sales_tax' | 'gst' | 'income_tax' | 'service_tax';
  applicableServices: string[];
  isDefault: boolean;
  isActive: boolean;
  description?: string;
  validFrom?: string;
  validTo?: string;
}

export interface CountryTaxConfig {
  id: string;
  country: string;
  countryCode: string;
  currency: string;
  taxSystem: 'vat' | 'sales_tax' | 'gst' | 'income_tax' | 'service_tax';
  defaultTaxRate: number;
  taxNumber: string;
  isActive: boolean;
  taxRates: TaxRate[];
  createdAt: string;
  updatedAt?: string;
}

export interface TaxCalculationResult {
  baseAmount: number;
  taxAmount: number;
  totalAmount: number;
  taxRate: number;
  appliedTaxRates: TaxRate[];
  breakdown: Array<{
    name: string;
    rate: number;
    amount: number;
  }>;
}