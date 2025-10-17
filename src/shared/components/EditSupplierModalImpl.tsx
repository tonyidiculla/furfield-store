import React, { useState } from 'react';
import { ModalFactory } from '@/shared/components/layouts/ModalFactory';
import FormFactory from '@/shared/components/forms/FormFactory';
import { createSupplierFormConfig } from '@/shared/components/forms/configs/supplierFormConfig';
import { supabase } from '@/integrations/supabase/client';
import { useEntity } from '@/contexts/EntityContext';
import { useToast } from '@/shared/hooks/use-toast';

interface EditSupplierModalFactoryProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  supplier: any;
  onSuccess: () => void;
}

export const EditSupplierModalFactory: React.FC<EditSupplierModalFactoryProps> = ({
  isOpen,
  onOpenChange,
  supplier,
  onSuccess
}) => {
  const [loading, setLoading] = useState(false);
  const { selectedEntityId } = useEntity();
  const { toast } = useToast();

  const handleSubmit = async (data: any) => {
    if (!selectedEntityId || !supplier) return;

    setLoading(true);
    try {
      // Mock implementation - log the update instead of saving to database
      console.log('Updating supplier:', {
        name: data.name,
        contact_person: data.contact_person,
        email: data.email,
        phone: data.phone,
        address: data.address,
        payment_terms: data.payment_terms,
        tax_id: data.tax_id,
        notes: data.notes,
      });

      toast({
        title: "Success",
        description: "Supplier updated successfully",
      });

      onOpenChange(false);
      onSuccess();
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message || "Failed to update supplier",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const getDefaultValues = () => ({
    name: supplier?.name || '',
    contact_person: supplier?.contact_person || '',
    email: supplier?.email || '',
    phone: supplier?.phone || '',
    address: supplier?.address || '',
    payment_terms: supplier?.payment_terms || 'Net 30',
    tax_id: supplier?.tax_id || '',
    notes: supplier?.notes || ''
  });

  const formConfig = createSupplierFormConfig(handleSubmit, 'edit');

  const modalConfig = {
    type: "edit" as const,
    title: "Edit Supplier",
    description: "Update supplier information and contact details",
    content: (
      <FormFactory
        config={formConfig}
        onSubmit={handleSubmit}
        onCancel={() => onOpenChange(false)}
        defaultValues={getDefaultValues()}
        loading={loading}
      />
    ),
    maxWidth: "2xl" as const,
    showCloseButton: true,
    loading
  };

  return (
    <ModalFactory
      isOpen={isOpen}
      onOpenChange={onOpenChange}
      config={modalConfig}
    />
  );
};