// Shared Veterinarian interface
export interface Veterinarian {
  id: string;
  employee_id?: string;
  name?: string;
  full_name?: string;
  first_name?: string;
  last_name?: string;
  email?: string;
  phone?: string;
  position?: string;
  department?: string;
  specializations: string[];
  hospital_id?: string;
  license_number?: string;
  experience_years?: number;
  is_available?: boolean;
  isAvailable?: boolean; // For compatibility
  available_times?: string[];
  availableTimes?: string[]; // For compatibility
  shift_start?: string;
  shiftStart?: string; // For compatibility
  shift_end?: string;
  shiftEnd?: string; // For compatibility
  avatar?: string;
  is_active?: boolean;
  created_at?: string;
  updated_at?: string;
}