import React from "react";
import { ViewSupplierModalFactory } from "./ViewSupplierModalImpl";

interface ViewSupplierModalProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  supplier: any;
  onEdit: (supplier: any) => void;
  onDelete: (supplierId: string) => void;
}

export const ViewSupplierModal = ({ 
  isOpen, 
  onOpenChange, 
  supplier, 
  onEdit, 
  onDelete 
}: ViewSupplierModalProps) => {
  return (
    <ViewSupplierModalFactory
      isOpen={isOpen}
      onOpenChange={onOpenChange}
      supplier={supplier}
      onEdit={onEdit}
      onDelete={onDelete}
    />
  );
};