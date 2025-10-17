export interface LocationCurrencyData {
  id: string;
  country_code: string;
  country_name: string;
  currency_code: string;
  currency_name: string;
  currency_symbol: string;
  language_code: string;
  language_name: string;
  market_markup: number;
  ppp_multiplier: number;
  sort_order: number;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface Currency {
  code: string;
  name: string;
  symbol: string;
  marketMarkup: number;
  pppMultiplier: number;
  country: string;
  countryCode: string;
}

export interface Country {
  code: string;
  name: string;
  currency: Currency;
  language: Language;
  sortOrder: number;
}

export interface Language {
  code: string;
  name: string;
}

export interface LocationCurrencyFormattingOptions {
  includeSymbol?: boolean;
  includeCurrency?: boolean;
  includeCountry?: boolean;
  applyPPP?: boolean;
  applyMarkup?: boolean;
}

export interface PricingCalculation {
  basePrice: number;
  marketMarkup: number;
  pppMultiplier: number;
  finalPrice: number;
  currency: Currency;
  country: Country;
}