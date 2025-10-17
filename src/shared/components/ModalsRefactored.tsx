import React, { useState } from 'react';
import { Button } from '@/shared/components/ui/button';
import { Edit, Trash2, Plus, Eye } from 'lucide-react';
import { 
  ModalFactory,
  createViewModalConfig,
  createFormModalConfig,
  createConfirmModalConfig,
  ModalField,
  ModalBadgeField,
  ModalDateField,
  type ModalConfig 
} from '@/shared/components/layouts';

// Example of how ALL modal types can be unified using ModalFactory
const ModalsRefactored = () => {
  const [viewModalOpen, setViewModalOpen] = useState(false);
  const [createModalOpen, setCreateModalOpen] = useState(false);
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);

  // Sample data
  const sampleSupplier = {
    id: '1',
    name: 'ABC Medical Supplies',
    contact_person: 'John Doe',
    email: 'john@abcmedical.com',
    phone: '+1-234-567-8900',
    address: '123 Main St, Medical City, MC 12345',
    payment_terms: 'Net 30',
    tax_id: 'TAX123456',
    notes: 'Reliable supplier for medical equipment',
    is_active: true,
    created_at: '2024-01-15T10:30:00Z'
  };

  // Create View Modal - replaces ViewSupplierModal.tsx
  const viewModalConfig: ModalConfig = createViewModalConfig(
    "Supplier Details",
    [
      {
        title: "Basic Information",
        content: (
          <div className="space-y-3">
            <ModalField label="Supplier Name" value={sampleSupplier.name} />
            <ModalBadgeField 
              label="Status" 
              value={sampleSupplier.is_active ? "Active" : "Inactive"}
              variant={sampleSupplier.is_active ? "default" : "secondary"}
            />
          </div>
        )
      },
      {
        title: "Contact Information",
        content: (
          <div className="space-y-3">
            <ModalField label="Contact Person" value={sampleSupplier.contact_person} />
            <ModalField label="Email" value={sampleSupplier.email} />
            <ModalField label="Phone" value={sampleSupplier.phone} />
            <ModalField label="Address" value={sampleSupplier.address} />
          </div>
        )
      },
      {
        title: "Business Information",
        content: (
          <div className="space-y-3">
            <ModalField label="Payment Terms" value={sampleSupplier.payment_terms} />
            <ModalField label="Tax ID" value={sampleSupplier.tax_id} />
            <ModalDateField label="Created" date={sampleSupplier.created_at} />
            <ModalField label="Notes" value={sampleSupplier.notes} />
          </div>
        )
      }
    ],
    [
      {
        label: 'Edit',
        icon: Edit,
        onClick: () => {
          setViewModalOpen(false);
          setEditModalOpen(true);
        }
      },
      {
        label: 'Delete',
        icon: Trash2,
        variant: 'destructive',
        onClick: () => {
          setViewModalOpen(false);
          setDeleteModalOpen(true);
        }
      }
    ]
  );

  // Create Form Modal - replaces CreateSupplierModal.tsx
  const createModalConfig: ModalConfig = createFormModalConfig(
    "Add New Supplier",
    <SupplierForm />,
    [
      {
        label: 'Cancel',
        variant: 'outline',
        onClick: () => setCreateModalOpen(false)
      },
      {
        label: 'Create Supplier',
        onClick: () => {
          // Handle create logic
          console.log('Creating supplier...');
          setCreateModalOpen(false);
        }
      }
    ],
    "Enter supplier information and contact details"
  );

  // Edit Form Modal - replaces EditSupplierModal.tsx
  const editModalConfig: ModalConfig = createFormModalConfig(
    "Edit Supplier",
    <SupplierForm defaultValues={sampleSupplier} />,
    [
      {
        label: 'Cancel',
        variant: 'outline',
        onClick: () => setEditModalOpen(false)
      },
      {
        label: 'Update Supplier',
        onClick: () => {
          // Handle update logic
          console.log('Updating supplier...');
          setEditModalOpen(false);
        }
      }
    ],
    "Update supplier information"
  );

  // Delete Confirmation Modal - replaces custom confirmation dialogs
  const deleteModalConfig: ModalConfig = createConfirmModalConfig(
    "Delete Supplier",
    "Are you sure you want to delete this supplier? This action cannot be undone.",
    () => {
      // Handle delete logic
      console.log('Deleting supplier...');
      setDeleteModalOpen(false);
    },
    () => setDeleteModalOpen(false),
    "Delete",
    "Cancel",
    true // destructive
  );

  return (
    <div className="p-6 space-y-4">
      <h2 className="text-2xl font-bold">Unified Modal System Demo</h2>
      <p className="text-muted-foreground">
        This demonstrates how ALL modal types can be unified using the ModalFactory.
        This replaces dozens of individual modal components.
      </p>

      <div className="flex gap-4">
        <Button onClick={() => setViewModalOpen(true)}>
          <Eye className="h-4 w-4 mr-2" />
          View Modal
        </Button>
        <Button onClick={() => setCreateModalOpen(true)}>
          <Plus className="h-4 w-4 mr-2" />
          Create Modal
        </Button>
        <Button onClick={() => setEditModalOpen(true)}>
          <Edit className="h-4 w-4 mr-2" />
          Edit Modal
        </Button>
        <Button 
          variant="destructive" 
          onClick={() => setDeleteModalOpen(true)}
        >
          <Trash2 className="h-4 w-4 mr-2" />
          Delete Modal
        </Button>
      </div>

      {/* All modals use the same ModalFactory component */}
      <ModalFactory
        isOpen={viewModalOpen}
        onOpenChange={setViewModalOpen}
        config={viewModalConfig}
      />

      <ModalFactory
        isOpen={createModalOpen}
        onOpenChange={setCreateModalOpen}
        config={createModalConfig}
      />

      <ModalFactory
        isOpen={editModalOpen}
        onOpenChange={setEditModalOpen}
        config={editModalConfig}
      />

      <ModalFactory
        isOpen={deleteModalOpen}
        onOpenChange={setDeleteModalOpen}
        config={deleteModalConfig}
      />
    </div>
  );
};

// Reusable form component
const SupplierForm: React.FC<{ defaultValues?: any }> = ({ defaultValues }) => {
  return (
    <div className="grid gap-4">
      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <label className="text-sm font-medium">Supplier Name *</label>
          <input 
            type="text" 
            className="w-full p-2 border rounded-md" 
            defaultValue={defaultValues?.name}
            placeholder="Enter supplier name"
          />
        </div>
        <div className="space-y-2">
          <label className="text-sm font-medium">Contact Person</label>
          <input 
            type="text" 
            className="w-full p-2 border rounded-md"
            defaultValue={defaultValues?.contact_person}
            placeholder="Enter contact person"
          />
        </div>
      </div>
      
      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <label className="text-sm font-medium">Email</label>
          <input 
            type="email" 
            className="w-full p-2 border rounded-md"
            defaultValue={defaultValues?.email}
            placeholder="Enter email"
          />
        </div>
        <div className="space-y-2">
          <label className="text-sm font-medium">Phone</label>
          <input 
            type="text" 
            className="w-full p-2 border rounded-md"
            defaultValue={defaultValues?.phone}
            placeholder="Enter phone"
          />
        </div>
      </div>

      <div className="space-y-2">
        <label className="text-sm font-medium">Address</label>
        <textarea 
          className="w-full p-2 border rounded-md" 
          rows={3}
          defaultValue={defaultValues?.address}
          placeholder="Enter address"
        />
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <label className="text-sm font-medium">Payment Terms</label>
          <select 
            className="w-full p-2 border rounded-md"
            defaultValue={defaultValues?.payment_terms}
          >
            <option value="">Select payment terms</option>
            <option value="Net 15">Net 15 days</option>
            <option value="Net 30">Net 30 days</option>
            <option value="Net 45">Net 45 days</option>
            <option value="Net 60">Net 60 days</option>
            <option value="COD">Cash on Delivery</option>
          </select>
        </div>
        <div className="space-y-2">
          <label className="text-sm font-medium">Tax ID</label>
          <input 
            type="text" 
            className="w-full p-2 border rounded-md"
            defaultValue={defaultValues?.tax_id}
            placeholder="Enter tax ID"
          />
        </div>
      </div>

      <div className="space-y-2">
        <label className="text-sm font-medium">Notes</label>
        <textarea 
          className="w-full p-2 border rounded-md" 
          rows={3}
          defaultValue={defaultValues?.notes}
          placeholder="Additional notes"
        />
      </div>
    </div>
  );
};

export default ModalsRefactored;