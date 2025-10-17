import React from 'react';
import { ModalFactory } from '@/shared/components/layouts/ModalFactory';
import FormFactory from '@/shared/components/forms/FormFactory';
import { createSupplierFormConfig } from '@/shared/components/forms/configs/supplierFormConfig';
import { supabase } from '@/integrations/supabase/client';
import { useEntity } from '@/contexts/EntityContext';
import { useAsyncOperation } from '@/shared/hooks/useAsyncOperation';

interface CreateSupplierModalImplProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  onSuccess: () => void;
}

export const CreateSupplierModalImpl: React.FC<CreateSupplierModalImplProps> = ({
  isOpen,
  onOpenChange,
  onSuccess
}) => {
  const { selectedEntityId } = useEntity();
  const { loading, execute } = useAsyncOperation({
    successMessage: 'Supplier created successfully',
    errorMessage: 'Failed to create supplier'
  });

  const handleSubmit = async (data: any) => {
    if (!selectedEntityId) return;

    const result = await execute(async () => {
      // Mock implementation - log the data instead of saving to database
      console.log('Creating supplier:', {
        hospital_id: selectedEntityId,
        name: data.name,
        contact_person: data.contact_person,
        email: data.email,
        phone: data.phone,
        address: data.address,
        payment_terms: data.payment_terms,
        tax_id: data.tax_id,
        notes: data.notes,
        is_active: true
      });

      // Simulate successful creation
      return true;
    });

    if (result) {
      onOpenChange(false);
      onSuccess();
    }
  };

  const formConfig = createSupplierFormConfig(handleSubmit, 'create');

  const modalConfig = {
    type: "create" as const,
    title: "Add New Supplier",
    description: "Enter supplier information and contact details",
    content: (
      <FormFactory
        config={formConfig}
        onSubmit={handleSubmit}
        onCancel={() => onOpenChange(false)}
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