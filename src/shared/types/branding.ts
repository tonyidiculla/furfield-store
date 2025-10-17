// Shared branding interfaces
export interface OrganizationBranding {
  id: string;
  organization_id: string;
  logo_url: string | null;
  logo_file_path: string | null;
  primary_color: string;
  secondary_color: string;
  accent_color: string;
  brand_name: string | null;
  created_at?: string;
  updated_at?: string;
}

// Global entity branding interface for unified branding data
export interface GlobalEntityBranding {
  id: string;
  entity_type: string;
  logo_url: string | null;
  logo_file_path: string | null;
  primary_color: string;
  secondary_color: string;
  accent_color: string;
  brand_name: string | null;
  created_at?: string;
  updated_at?: string;
}

export interface HospitalBranding {
  id: string;
  hospital_id: string;
  logo_url: string | null;
  logo_file_path: string | null;
  primary_color: string;
  secondary_color: string;
  accent_color: string;
  brand_name: string | null;
  created_at?: string;
  updated_at?: string;
}

// Combined branding interface for components
export interface CombinedBranding {
  logo_url: string | null;
  logo_file_path: string | null;
  primary_color: string;
  secondary_color: string;
  accent_color: string;
  brand_name: string | null;
  source: 'organization' | 'entity' | 'default';
}