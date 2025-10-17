// Normalized Appointment interface - uses JOINs for related data
export interface Appointment {
  id: string;
  hospital_id: string;
  pet_id: string | null;
  veterinarian_id: string | null;
  room_id: string | null;
  appointment_date: string;
  appointment_time: string;
  duration_minutes: number;
  appointment_type: string;
  status: string;
  priority: string;
  chief_complaint: string | null;
  notes: string | null;
  estimated_cost: number | null;
  actual_cost: number | null;
  platform_id: string | null;
  created_at: string;
  updated_at: string;
  
  // Related data from JOINs
  pet?: {
    id: string;
    name: string;
    species: string;
    breed: string | null;
    age: number | null;
    weight: number | null;
    platform_id: string | null;
    user_id: string;
  };
  
  owner?: {
    user_id: string;
    first_name: string;
    last_name: string;
    email: string;
    phone: string | null;
  };
  
  veterinarian?: {
    id: string;
    first_name: string;
    last_name: string;
    full_name: string;
    position: string;
    department: string;
  };
  
  // Computed properties for compatibility (required for backward compatibility)
  pet_name: string;
  pet_species: string;
  pet_breed: string | null;
  owner_name: string;
  owner_email: string;
  owner_phone: string | null;
  veterinarian_name: string | null;
  
  // Legacy compatibility fields
  ownerName?: string;
  ownerEmail?: string;
  ownerPhone?: string;
  petName?: string;
  patientSpecies?: string;
  patientBreed?: string;
  date?: string;
  time?: string;
  appointmentDuration?: number;
  service_type?: string;
  serviceType?: string;
  veterinarianId?: string;
  veterinarianName?: string;
}