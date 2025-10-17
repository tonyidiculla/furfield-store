import React from 'react';
import { ModalFactory, createViewModalConfig, ModalField, ModalBadgeField, ModalDateField } from '@/shared/components/layouts/ModalFactory';
import { Edit, Trash2, Phone, Mail, MapPin } from 'lucide-react';

interface ViewSupplierModalFactoryProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  supplier: any;
  onEdit: (supplier: any) => void;
  onDelete: (supplierId: string) => void;
}

export const ViewSupplierModalFactory: React.FC<ViewSupplierModalFactoryProps> = ({
  isOpen,
  onOpenChange,
  supplier,
  onEdit,
  onDelete
}) => {
  if (!supplier) return null;

  const getStatusBadgeVariant = (isActive: boolean) => {
    return isActive ? "default" : "secondary";
  };

  const modalConfig = createViewModalConfig(
    "Supplier Details",
    [
      {
        title: "Basic Information",
        content: (
          <div className="space-y-3">
            <ModalField label="Supplier Name" value={supplier.name} />
            <ModalField label="Contact Person" value={supplier.contact_person || 'N/A'} />
            <ModalField 
              label="Email" 
              value={supplier.email ? (
                <div className="flex items-center gap-2">
                  <Mail className="h-4 w-4" />
                  <a href={`mailto:${supplier.email}`} className="text-primary hover:underline">
                    {supplier.email}
                  </a>
                </div>
              ) : 'N/A'} 
            />
            <ModalField 
              label="Phone" 
              value={supplier.phone ? (
                <div className="flex items-center gap-2">
                  <Phone className="h-4 w-4" />
                  <a href={`tel:${supplier.phone}`} className="text-primary hover:underline">
                    {supplier.phone}
                  </a>
                </div>
              ) : 'N/A'} 
            />
            <ModalField 
              label="Address" 
              value={supplier.address ? (
                <div className="flex items-start gap-2">
                  <MapPin className="h-4 w-4 mt-0.5" />
                  <span>{supplier.address}</span>
                </div>
              ) : 'N/A'} 
            />
          </div>
        )
      },
      {
        title: "Business Details",
        content: (
          <div className="space-y-3">
            <ModalField label="Payment Terms" value={supplier.payment_terms || 'N/A'} />
            <ModalField label="Tax ID" value={supplier.tax_id || 'N/A'} />
            <ModalBadgeField 
              label="Status" 
              value={supplier.is_active ? "Active" : "Inactive"}
              variant={getStatusBadgeVariant(supplier.is_active)}
            />
            {supplier.notes && (
              <ModalField label="Notes" value={supplier.notes} />
            )}
          </div>
        )
      },
      {
        title: "System Information",
        content: (
          <div className="space-y-3">
            <ModalDateField label="Created" date={supplier.created_at} format="long" />
            {supplier.updated_at && supplier.updated_at !== supplier.created_at && (
              <ModalDateField label="Last Updated" date={supplier.updated_at} format="long" />
            )}
          </div>
        )
      }
    ],
    [
      {
        label: 'Edit',
        variant: 'default',
        icon: Edit,
        onClick: () => {
          onOpenChange(false);
          onEdit(supplier);
        }
      },
      {
        label: 'Delete',
        variant: 'destructive',
        icon: Trash2,
        onClick: () => {
          onOpenChange(false);
          onDelete(supplier.id);
        }
      }
    ]
  );

  return (
    <ModalFactory
      isOpen={isOpen}
      onOpenChange={onOpenChange}
      config={modalConfig}
    />
  );
};