import React from "react";
import { EditSupplierModalFactory } from "./EditSupplierModalImpl";

interface EditSupplierModalProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  supplier: any;
  onSuccess: () => void;
}

export const EditSupplierModal = ({ 
  isOpen, 
  onOpenChange, 
  supplier, 
  onSuccess 
}: EditSupplierModalProps) => {
  return (
    <EditSupplierModalFactory
      isOpen={isOpen}
      onOpenChange={onOpenChange}
      supplier={supplier}
      onSuccess={onSuccess}
    />
  );
};