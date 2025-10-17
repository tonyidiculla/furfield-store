// Shared Employee interface
export interface Employee {
  id: string;
  employee_id: string;
  first_name: string;
  last_name: string;
  email?: string;
  phone?: string;
  position?: string;
  department?: string;
  role?: string;
  salary?: number;
  hire_date?: string;
  is_active?: boolean;
  hospital_id?: string;
  organization_id?: string;
  created_at?: string;
  updated_at?: string;
  name?: string; // For compatibility with some components
  full_name?: string; // For compatibility
  employment_type?: string;
  hourly_rate?: number;
  emergency_contact_name?: string;
  emergency_contact_phone?: string;
  address?: string;
  notes?: string;
  system_role?: string;
  specializations?: string[];
  experience_years?: number;
  license_number?: string;
  isOnLeave?: boolean; // For staff availability
}

// For components that need a different structure
export interface StaffMember {
  id: string;
  employee_id: string;
  first_name: string;
  last_name: string;
  email: string; // Required
  phone?: string;
  position?: string;
  department?: string;
  role?: string;
  salary?: number;
  hire_date?: string;
  is_active?: boolean;
  hospital_id?: string;
  organization_id?: string;
  created_at?: string;
  updated_at?: string;
  name?: string;
  full_name?: string;
}