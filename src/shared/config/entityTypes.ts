// Central configuration for entity types used throughout the application
// This ensures consistency across all components and prevents hardcoded arrays

export const ENTITY_TYPES = {
  HOSPITAL: 'hospital',
  STORE: 'store', 
  ESTORE: 'estore',
  PHYSICAL_STORE: 'physical_store',
  CHANNEL_PARTNER: 'channel_partner',
  PLATFORM_MANAGEMENT: 'platform_management',
  ORGANIZATION: 'organization'
} as const;

// Array of entity types that should have modules (business entities)
export const BUSINESS_ENTITY_TYPES = [
  ENTITY_TYPES.HOSPITAL,
  ENTITY_TYPES.STORE,
  ENTITY_TYPES.ESTORE, 
  ENTITY_TYPES.PHYSICAL_STORE,
  ENTITY_TYPES.CHANNEL_PARTNER
] as const;

// Array of all valid entity types
export const ALL_ENTITY_TYPES = [
  ENTITY_TYPES.HOSPITAL,
  ENTITY_TYPES.STORE,
  ENTITY_TYPES.ESTORE,
  ENTITY_TYPES.PHYSICAL_STORE,
  ENTITY_TYPES.CHANNEL_PARTNER,
  ENTITY_TYPES.PLATFORM_MANAGEMENT,
  ENTITY_TYPES.ORGANIZATION
] as const;

// Solution types that indicate entity-related modules
export const ENTITY_SOLUTION_TYPES = [
  'hms',
  'hospital',
  'store',
  'estore', 
  'pstores',
  'physical_store',
  'retail',
  'channel_partner'
] as const;

// Solution types that should be excluded (non-entity modules)
export const EXCLUDED_SOLUTION_TYPES = [
  'device',
  'app',
  'mobile_app',
  'web_app'
] as const;

export type EntityType = typeof ALL_ENTITY_TYPES[number];
export type BusinessEntityType = typeof BUSINESS_ENTITY_TYPES[number];