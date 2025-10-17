import React from 'react';
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from '@/shared/components/ui/select';
import { Label } from '@/shared/components/ui/label';
import { 
  useCurrencies, 
  useCountries, 
  useLanguages,
  useLocationCurrency 
} from '@/shared/hooks/useLocationCurrency';
import { 
  getCurrencyOptions, 
  getCountryOptions, 
  getLanguageOptions 
} from '@/shared/utils/locationCurrency';

interface CurrencySelectorProps {
  value?: string;
  onValueChange: (value: string) => void;
  label?: string;
  placeholder?: string;
  disabled?: boolean;
  className?: string;
  showCountryInfo?: boolean;
}

export const CurrencySelector: React.FC<CurrencySelectorProps> = ({
  value,
  onValueChange,
  label = "Currency",
  placeholder = "Select currency",
  disabled = false,
  className,
  showCountryInfo = true,
}) => {
  const { data: locationData, isLoading, error } = useLocationCurrency();

  const currencyOptions = locationData ? getCurrencyOptions(locationData) : [];
  
  console.log('🪙 CurrencySelector Debug:', { 
    isLoading, 
    error: error?.message,
    locationDataLength: locationData?.length, 
    optionsLength: currencyOptions.length,
    firstOption: currencyOptions[0]
  });

  return (
    <div className={className}>
      {label && <Label>{label}</Label>}
      <Select value={value} onValueChange={onValueChange} disabled={disabled || isLoading}>
        <SelectTrigger>
          <SelectValue placeholder={placeholder} />
        </SelectTrigger>
        <SelectContent>
          {currencyOptions.map((option) => (
            <SelectItem key={option.value} value={option.value}>
              <div className="flex items-center justify-between w-full">
                <span>{option.label}</span>
                {showCountryInfo && (
                  <span className="text-sm text-muted-foreground ml-2">
                    {option.country}
                  </span>
                )}
              </div>
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
};

interface CountrySelectorProps {
  value?: string;
  onValueChange: (value: string) => void;
  label?: string;
  placeholder?: string;
  disabled?: boolean;
  className?: string;
  showCurrencyInfo?: boolean;
}

export const CountrySelector: React.FC<CountrySelectorProps> = ({
  value,
  onValueChange,
  label = "Country",
  placeholder = "Select country",
  disabled = false,
  className,
  showCurrencyInfo = true,
}) => {
  const { data: locationData, isLoading, error } = useLocationCurrency();

  const countryOptions = locationData ? getCountryOptions(locationData) : [];
  
  console.log('🌍 CountrySelector Debug:', { 
    isLoading, 
    error: error?.message,
    locationDataLength: locationData?.length, 
    optionsLength: countryOptions.length,
    firstOption: countryOptions[0]
  });

  return (
    <div className={className}>
      {label && <Label>{label}</Label>}
      <Select value={value} onValueChange={onValueChange} disabled={disabled || isLoading}>
        <SelectTrigger>
          <SelectValue placeholder={placeholder} />
        </SelectTrigger>
        <SelectContent>
          {countryOptions.map((option) => (
            <SelectItem key={option.value} value={option.value}>
              <div className="flex items-center justify-between w-full">
                <span>{option.label}</span>
                {showCurrencyInfo && (
                  <span className="text-sm text-muted-foreground ml-2">
                    {option.currency}
                  </span>
                )}
              </div>
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
};

interface LanguageSelectorProps {
  value?: string;
  onValueChange: (value: string) => void;
  label?: string;
  placeholder?: string;
  disabled?: boolean;
  className?: string;
}

export const LanguageSelector: React.FC<LanguageSelectorProps> = ({
  value,
  onValueChange,
  label = "Language",
  placeholder = "Select language",
  disabled = false,
  className,
}) => {
  const { data: locationData, isLoading } = useLocationCurrency();

  const languageOptions = locationData ? getLanguageOptions(locationData) : [];

  return (
    <div className={className}>
      {label && <Label>{label}</Label>}
      <Select value={value} onValueChange={onValueChange} disabled={disabled || isLoading}>
        <SelectTrigger>
          <SelectValue placeholder={placeholder} />
        </SelectTrigger>
        <SelectContent>
          {languageOptions.map((option) => (
            <SelectItem key={option.value} value={option.value}>
              {option.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
};

interface LocationCurrencyGroupProps {
  countryValue?: string;
  currencyValue?: string;
  languageValue?: string;
  onCountryChange: (value: string) => void;
  onCurrencyChange: (value: string) => void;
  onLanguageChange: (value: string) => void;
  disabled?: boolean;
  className?: string;
  showLabels?: boolean;
}

export const LocationCurrencyGroup: React.FC<LocationCurrencyGroupProps> = ({
  countryValue,
  currencyValue,
  languageValue,
  onCountryChange,
  onCurrencyChange,
  onLanguageChange,
  disabled = false,
  className,
  showLabels = true,
}) => {
  return (
    <div className={`grid grid-cols-1 md:grid-cols-3 gap-4 ${className}`}>
      <CountrySelector
        value={countryValue}
        onValueChange={onCountryChange}
        disabled={disabled}
        label={showLabels ? "Country" : undefined}
      />
      <CurrencySelector
        value={currencyValue}
        onValueChange={onCurrencyChange}
        disabled={disabled}
        label={showLabels ? "Currency" : undefined}
      />
      <LanguageSelector
        value={languageValue}
        onValueChange={onLanguageChange}
        disabled={disabled}
        label={showLabels ? "Language" : undefined}
      />
    </div>
  );
};