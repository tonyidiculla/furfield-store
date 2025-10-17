import { InputField, TextareaField, SelectField } from '@/shared/components/layouts/UnifiedForm';

export type ModuleFormField = InputField | TextareaField | SelectField;

export interface ModuleType {
  key: string;
  displayName: string;
  description: string;
  filterType: string;
  defaultSolutionType: string;
  priceLabel: string;
  priceFrequency: 'monthly' | 'one_time';
  placeholders: {
    moduleName: string;
    displayName: string;
    description: string;
    searchPlaceholder: string;
  };
  statistics: {
    totalLabel: string;
    availableLabel: string;
    valueLabel: string;
    valueDescription: string;
  };
}

// Dynamic module type configurations
export const MODULE_TYPES: Record<string, ModuleType> = {
  hospital: {
    key: 'hms',
    displayName: 'Hospital Management System',
    description: 'Manage Hospital Management System modules configuration',
    filterType: 'hms',
    defaultSolutionType: 'hms',
    priceLabel: 'Module Monthly Price',
    priceFrequency: 'monthly',
    placeholders: {
      moduleName: 'e.g., outpatient, pharmacy, inpatient',
      displayName: 'e.g., Outpatient Management, Pharmacy System',
      description: 'Description of the HMS module functionality',
      searchPlaceholder: 'Search HMS modules or descriptions...'
    },
    statistics: {
      totalLabel: 'Total HMS Modules',
      availableLabel: 'Individual HMS modules',
      valueLabel: 'Total monthly revenue potential',
      valueDescription: 'All HMS modules available'
    }
  },
  estore: {
    key: 'estore',
    displayName: 'E-Store',
    description: 'Manage E-Store modules configuration',
    filterType: 'estore',
    defaultSolutionType: 'estore',
    priceLabel: 'Module Monthly Price',
    priceFrequency: 'monthly',
    placeholders: {
      moduleName: 'e.g., inventory, orders, payments',
      displayName: 'e.g., Inventory Management, Order Processing',
      description: 'Description of the e-store module functionality',
      searchPlaceholder: 'Search e-store modules or descriptions...'
    },
    statistics: {
      totalLabel: 'Total E-Store Modules',
      availableLabel: 'Individual e-store modules',
      valueLabel: 'Total monthly revenue potential',
      valueDescription: 'All e-store modules available'
    }
  },
  physical_store: {
    key: 'pstore',
    displayName: 'Physical Store',
    description: 'Manage Physical Store modules configuration',
    filterType: 'pstore',
    defaultSolutionType: 'pstore',
    priceLabel: 'Module Monthly Price',
    priceFrequency: 'monthly',
    placeholders: {
      moduleName: 'e.g., pos, inventory, customers',
      displayName: 'e.g., Point of Sale, Inventory Management, Customer Management',
      description: 'Description of the Physical Store module functionality',
      searchPlaceholder: 'Search Physical Store modules or descriptions...'
    },
    statistics: {
      totalLabel: 'Total Physical Store Modules',
      availableLabel: 'Individual Physical Store modules',
      valueLabel: 'Total monthly revenue potential',
      valueDescription: 'All Physical Store modules available'
    }
  },
  app: {
    key: 'app',
    displayName: 'App',
    description: 'Manage App modules configuration',
    filterType: 'app',
    defaultSolutionType: 'app',
    priceLabel: 'Module Monthly Price',
    priceFrequency: 'monthly',
    placeholders: {
      moduleName: 'e.g., upload_reports, consultation_records, notifications',
      displayName: 'e.g., Upload Reports, Consultation Records, Push Notifications',
      description: 'Description of the App module functionality',
      searchPlaceholder: 'Search App modules or descriptions...'
    },
    statistics: {
      totalLabel: 'Total App Modules',
      availableLabel: 'Individual App modules',
      valueLabel: 'Total monthly revenue potential',
      valueDescription: 'All App modules available'
    }
  },
  device: {
    key: 'device',
    displayName: 'Device',
    description: 'Manage device configuration',
    filterType: 'device',
    defaultSolutionType: 'device',
    priceLabel: 'Device One Time Price',
    priceFrequency: 'one_time',
    placeholders: {
      moduleName: 'e.g., device_track, monitoring, sensors',
      displayName: 'e.g., Device Tracking, Health Monitoring, Sensor Data',
      description: 'Description of the Device functionality',
      searchPlaceholder: 'Search devices or descriptions...'
    },
    statistics: {
      totalLabel: 'Total Devices',
      availableLabel: 'Individual devices',
      valueLabel: 'Total one-time revenue potential',
      valueDescription: 'All devices available'
    }
  }
};

// Solution type options
export const SOLUTION_TYPE_OPTIONS = [
  { value: 'hms', label: 'HMS' },
  { value: 'estore', label: 'E-Stores' },
  { value: 'estores', label: 'E-Stores' },
  { value: 'pstore', label: 'Physical Stores' },
  { value: 'pstores', label: 'Physical Stores' },
  { value: 'app', label: 'App' },
  { value: 'device', label: 'Device' }
];

// Status options
export const STATUS_OPTIONS = [
  { value: 'true', label: 'Active' },
  { value: 'false', label: 'Inactive' }
];

// Payment frequency options
export const PAYMENT_FREQUENCY_OPTIONS = [
  { value: 'monthly', label: 'Monthly' },
  { value: 'quarterly', label: 'Quarterly' },
  { value: 'annual', label: 'Annual' },
  { value: 'one_time', label: 'One Time' }
];

// Generate form fields configuration based on module type
export const generateFormFields = (
  moduleType: ModuleType,
  currencySymbol: string = '₹'
): ModuleFormField[] => [
  {
    key: 'module_name',
    label: moduleType.key === 'device' ? 'Device Name' : 'Module Name',
    type: 'text',
    required: true,
    placeholder: moduleType.placeholders.moduleName
  } as InputField,
  {
    key: 'module_display_name',
    label: moduleType.key === 'device' ? 'Device Display Name' : 'Module Display Name',
    type: 'text',
    required: true,
    placeholder: moduleType.placeholders.displayName
  } as InputField,
  {
    key: 'module_description',
    label: moduleType.key === 'device' ? 'Device Description' : 'Module Description',
    type: 'textarea',
    placeholder: moduleType.placeholders.description,
    rows: 3
  } as TextareaField,
  {
    key: 'module_base_price',
    label: `${moduleType.priceLabel} (${currencySymbol})`,
    type: 'number',
    placeholder: '0',
    min: 0
  } as InputField,
  {
    key: 'solution_type',
    label: 'Solution Types',
    type: 'select',
    required: true,
    options: SOLUTION_TYPE_OPTIONS
  } as SelectField,
  {
    key: 'sort_order',
    label: 'Sort Order',
    type: 'number',
    placeholder: '0 (lower numbers appear first)',
    min: 0
  } as InputField,
  {
    key: 'is_active',
    label: 'Status',
    type: 'select',
    required: true,
    options: STATUS_OPTIONS
  } as SelectField
];