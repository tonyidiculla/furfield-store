import { useState } from "react";
import { Button } from "@/shared/components/ui/button";
import { Plus } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/shared/hooks/use-toast";
import UnifiedFormModal from "./forms/UnifiedFormModal";
import { createGlobalPetFormConfig } from "./forms/configs/globalPetFormConfig";
import { useFormSpeciesData } from "@/shared/hooks/useFormSpeciesData";
import TMTSerialNumbers from "./TMTSerialNumbers";

interface NewAddPetModalProps {
  onPetAdded: () => void;
}

const NewAddPetModal = ({ onPetAdded }: NewAddPetModalProps) => {
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [tmtSerialNumbers, setTmtSerialNumbers] = useState<string[]>([]);
  const { toast } = useToast();
  const { speciesOptions, getBreedsBySpecies, loading: speciesLoading } = useFormSpeciesData();

  const handleSubmit = async (data: any) => {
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
      // First create the user (pet owner)
        const { data: userResult, error: userError } = await (supabase as any)
          .schema('master_data').from('profiles')
          .insert({
          first_name: data.ownerFirstName,
          last_name: data.ownerLastName,
          email: data.ownerEmail,
          phone: data.ownerPhone || null,
          address: data.ownerAddress || null,
          city: data.ownerCity || null,
          state: data.ownerState || null,
          postal_code: data.ownerPostalCode || null,
          emergency_contact_name: data.emergencyContactName || null,
          emergency_contact_phone: data.emergencyContactPhone || null,
          notes: data.ownerNotes || null,
          platform_id: `H00${Date.now().toString().slice(-6)}`,
          country: 'United States',
          is_pet_owner: true
        })
        .select()
        .single();

      if (userError) throw userError;

      // Then create the pet
      const { error: petError } = await (supabase as any)
        .from('pets')
        .insert({
          name: data.petName,
          species: data.species,
          breed: data.breed || null,
          age: data.age ? parseInt(data.age) : null,
          weight: data.weight ? parseFloat(data.weight) : null,
          color: data.color || null,
          microchip_id: data.microchipId || null,
          medical_notes: data.medicalNotes || null,
          tmt_subscription_id: data.tmtSubscriptionId || null,
          tmt_serial_numbers: tmtSerialNumbers,
          tmt_subscription_status: data.tmtSubscriptionStatus || 'inactive',
          tmt_notes: data.tmtNotes || null,
          user_id: userResult.id,
          hospital_id: null, // Global pets
          emr_activated: false,
          platform_id: `H00${Date.now().toString().slice(-6)}`
        });

      if (petError) throw petError;

      toast({
        title: "Success",
        description: "Pet and user created successfully",
      });

      setTmtSerialNumbers([]);
      onPetAdded();
      
    } catch (error) {
      console.error('Error creating pet:', error);
      toast({
        title: "Error",
        description: "Failed to create pet and user",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const formConfig = createGlobalPetFormConfig(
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
      trigger={
        <Button className="flex items-center gap-2">
          <Plus className="h-4 w-4" />
          Add New Pet
        </Button>
      }
    />
  );
};

export default NewAddPetModal;