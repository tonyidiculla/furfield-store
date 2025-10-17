// ============= Standardized HMS Layout System =============
// Single standardized approach for all HMS components

// Core Layout Components
export { default as PageWrapper } from './PageWrapper';
export { default as PageContentWrapper } from './PageContentWrapper';
export { default as StandardizedPageStructure } from './StandardizedPageStructure';

// HMS Specific Components (STANDARD APPROACH)
export { default as HMSPageLayout } from './HMSPageLayout';

// Table and Form Components  
export { default as UnifiedTable } from './UnifiedTable';
export { default as UnifiedForm } from './UnifiedForm';
export { default as CardGrid } from './CardGrid';

// Metric Components
export { default as HMSMetricsGrid } from './HMSMetricsGrid';
export type { MetricCard } from './HMSMetricsGrid';

// Modal Components
export { 
  ModalFactory, 
  createViewModalConfig, 
  createFormModalConfig, 
  createConfirmModalConfig,
  ModalField,
  ModalBadgeField,
  ModalDateField,
  type ModalConfig,
  type ModalSection,
  type ModalAction,
  type ModalFactoryProps
} from './ModalFactory';

// Complete CRUD management solution
export { default as CRUDManagement } from './CRUDManagement';

// Example Components (for documentation)
export { default as UnifiedTableExample } from './UnifiedTableExample';
export { default as PageWrapperExample } from './PageWrapperExample';

// Navigation utilities
export * from '../../utils/hmsNavigation';

// Access Control Components
export { default as PlatformAdminAccess } from '../PlatformAdminAccess';
export { default as ProtectedRoute } from '../ProtectedRoute';

// Aliases for convenience
export { default as Page } from './PageWrapper';