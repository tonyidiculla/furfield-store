import { useState } from "react";
import { Button } from "@/shared/components/ui/button";
import { Plus } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useEntity } from "@/contexts/EntityContext";
import { useToast } from "@/shared/hooks/use-toast";
import UnifiedFormModal from "./forms/UnifiedFormModal";
import { createHospitalPatientFormConfig } from "./forms/configs/hospitalPatientFormConfig";
import { useFormSpeciesData } from "@/shared/hooks/useFormSpeciesData";
import TMTSerialNumbers from "./TMTSerialNumbers";

interface UnifiedPatientModalProps {
  onPatientAdded?: (patient: any) => void;
  children?: React.ReactNode;
  isOpen?: boolean;
  onClose?: () => void;
}

const UnifiedPatientModal = ({ 
  onPatientAdded, 
  children, 
  isOpen, 
  onClose 
}: UnifiedPatientModalProps) => {
  const [internalOpen, setInternalOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [tmtSerialNumbers, setTmtSerialNumbers] = useState<string[]>([]);
  const { selectedEntityId } = useEntity();
  const { toast } = useToast();
  const { speciesOptions, getBreedsBySpecies, loading: speciesLoading } = useFormSpeciesData();

  const open = isOpen !== undefined ? isOpen : internalOpen;
  const setOpen = isOpen !== undefined ? 
    (value: boolean) => { if (!value && onClose) onClose(); } : 
    setInternalOpen;

  const handleSubmit = async (data: any) => {
    if (!selectedEntityId) {
      toast({
        title: "Error", 
        description: "No hospital selected",
        variant: "destructive",
      });
      return;
    }

    if (!data.petName || !data.species || !data.ownerFirstName || !data.ownerLastName || !data.ownerEmail) {
      toast({
        title: "Validation Error",
        description: "Please fill in all required fields",
        variant: "destructive",
      });
      return;
    }

    setLoading(true);
    
    try {
      // First create the pet owner
      const { data: ownerResult, error: ownerError } = await supabase
        .schema('master_data').from('profiles')
        .insert({
          first_name: data.ownerFirstName,
          last_name: data.ownerLastName,
          email: data.ownerEmail,
          phone: data.ownerPhone || null,
          address: data.ownerAddress || null,
          emergency_contact_name: data.emergencyContactName || null,
          emergency_contact_phone: data.emergencyContactPhone || null,
          platform_id: `H00${Date.now().toString().slice(-6)}`,
          country: 'United States',
          is_pet_owner: true
        })
        .select()
        .single();

      if (ownerError) throw ownerError;

      // Then create the pet
      const { data: petResult, error: petError } = await (supabase as any)
        .from('pets')
        .insert({
          name: data.petName,
          species: data.species,
          breed: data.breed || null,
          age: data.dateOfBirth ? new Date().getFullYear() - new Date(data.dateOfBirth).getFullYear() : null,
          weight: data.weight ? parseFloat(data.weight) : null,
          color: data.color || null,
          microchip_id: data.microchipNumber || null,
          medical_notes: data.medicalHistory || null,
          tmt_subscription_id: data.tmtSubscriptionId || null,
          tmt_serial_numbers: tmtSerialNumbers,
          tmt_subscription_status: data.tmtSubscriptionStatus || 'inactive',
          tmt_notes: data.tmtNotes || null,
          user_id: ownerResult.id,
          hospital_id: selectedEntityId,
          emr_activated: false,
          platform_id: `H00${Date.now().toString().slice(-6)}`
        })
        .select()
        .single();

      if (petError) throw petError;

      toast({
        title: "Success",
        description: "Patient registered successfully",
      });

      setTmtSerialNumbers([]);
      if (onPatientAdded) {
        onPatientAdded({
          id: petResult.id,
          patientNumber: petResult.platform_id || `P${new Date().getFullYear()}-${String(Date.now()).slice(-3)}`,
          petName: data.petName,
          species: data.species,
          breed: data.breed,
          ownerName: `${data.ownerFirstName} ${data.ownerLastName}`,
          ownerEmail: data.ownerEmail,
          phone: data.ownerPhone,
          address: data.ownerAddress,
          gender: data.gender,
          weight: data.weight,
          microchipNumber: data.microchipNumber,
          color: data.color,
          medicalHistory: data.medicalHistory,
          currentMedications: data.currentMedications,
          emergencyContact: data.emergencyContactName,
          emergencyPhone: data.emergencyContactPhone,
          primaryVet: "Unassigned",
          lastVisit: new Date().toISOString().split('T')[0],
          alerts: [],
          status: "Active",
          createdAt: new Date().toISOString()
        });
      }
      
    } catch (error) {
      console.error('Error creating patient:', error);
      toast({
        title: "Error",
        description: "Failed to register patient",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const formConfig = createHospitalPatientFormConfig(
    handleSubmit,
    <TMTSerialNumbers
      serialNumbers={tmtSerialNumbers}
      onChange={setTmtSerialNumbers}
      maxSerialNumbers={5}
    />,
    speciesOptions,
    getBreedsBySpecies
  );

  return (
    <UnifiedFormModal
      config={formConfig}
      open={open}
      onOpenChange={setOpen}
      loading={loading}
      trigger={children || (
        <Button>
          <Plus className="h-4 w-4 mr-2" />
          Add Patient
        </Button>
      )}
    />
  );
};

export default UnifiedPatientModal;