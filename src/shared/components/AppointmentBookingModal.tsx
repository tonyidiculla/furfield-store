import React, { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/shared/components/ui/dialog';
import { useToast } from '@/shared/hooks/use-toast';
import { useEntity } from '@/contexts/EntityContext';
import { usePets } from '@/shared/hooks/usePets';
import { useVeterinarians } from '@/shared/hooks/useVeterinarians';
import { Calendar, Clock, User, PawPrint } from 'lucide-react';
import { format } from 'date-fns';
import FormFactory from './forms/FormFactory';
import { 
  createAppointmentBookingFormConfig, 
  appointmentBookingValidationSchema,
  AppointmentBookingFormData
} from './forms/configs/appointmentBookingFormConfig';

interface AppointmentBookingModalProps {
  isOpen: boolean;
  onClose: () => void;
  onBook: (appointment: any) => void;
  selectedDate?: Date;
  selectedTimeSlot?: string;
  selectedVeterinarianId?: string;
}

const AppointmentBookingModal: React.FC<AppointmentBookingModalProps> = ({
  isOpen,
  onClose,
  onBook,
  selectedDate,
  selectedTimeSlot = "",
  selectedVeterinarianId = ""
}) => {
  const { toast } = useToast();
  const { selectedEntityId } = useEntity();
  const { pets, loading: petsLoading } = usePets();
  const { veterinarians, loading: vetsLoading } = useVeterinarians();
  const [loading, setLoading] = useState(false);

  // Create pet options for the form
  const petOptions = pets?.map(pet => ({
    value: pet.id,
    label: `${pet.name} (${pet.species || 'Unknown species'})`
  })) || [];

  // Create veterinarian options for the form
  const veterinarianOptions = veterinarians?.map(vet => ({
    value: vet.id,
    label: vet.full_name || vet.email
  })) || [];

  // Get form configuration
  const formConfig = createAppointmentBookingFormConfig(petOptions, veterinarianOptions);

  // Default values based on props
  const defaultValues: Partial<AppointmentBookingFormData> = {
    appointment_date: selectedDate ? format(selectedDate, 'yyyy-MM-dd') : format(new Date(), 'yyyy-MM-dd'),
    appointment_time: selectedTimeSlot,
    veterinarian_id: selectedVeterinarianId,
    appointment_type: 'consultation',
    priority: 'routine',
    duration_minutes: 30
  };

  const handleSubmit = async (formData: AppointmentBookingFormData) => {
    if (!selectedEntityId) {
      toast({
        title: "Error",
        description: "No entity selected",
        variant: "destructive"
      });
      return;
    }

    setLoading(true);

    try {
      console.log('🗓️ Booking appointment:', formData);
      
      // Determine duration based on appointment type
      const getAppointmentDuration = (type: string): number => {
        const durations: Record<string, number> = {
          consultation: 30,
          vaccination: 20,
          surgery: 120,
          dental: 60,
          emergency: 45,
          follow_up: 20
        };
        return durations[type] || 30;
      };

      const appointmentData = {
        ...formData,
        duration_minutes: getAppointmentDuration(formData.appointment_type),
        entity_id: selectedEntityId,
        status: 'scheduled',
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      };

      // Call the onBook callback with the appointment data
      await onBook(appointmentData);

      toast({
        title: "Appointment Booked",
        description: `Appointment scheduled for ${format(new Date(formData.appointment_date), 'PPP')} at ${formData.appointment_time}`,
      });

      onClose();
      
    } catch (error) {
      console.error('❌ Appointment booking failed:', error);
      toast({
        title: "Booking Failed",
        description: error instanceof Error ? error.message : 'An unexpected error occurred',
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  if (petsLoading || vetsLoading) {
    return (
      <Dialog open={isOpen} onOpenChange={onClose}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Calendar className="h-5 w-5" />
              Loading...
            </DialogTitle>
          </DialogHeader>
          <div className="flex items-center justify-center py-8">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
          </div>
        </DialogContent>
      </Dialog>
    );
  }

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl max-h-[95vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Calendar className="h-5 w-5" />
            Book Appointment
          </DialogTitle>
        </DialogHeader>
        
        <FormFactory
          config={formConfig}
          onSubmit={handleSubmit}
          onCancel={onClose}
          defaultValues={defaultValues}
          loading={loading}
        />
      </DialogContent>
    </Dialog>
  );
};

export default AppointmentBookingModal;