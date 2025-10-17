import React from "react";
import { CreateSupplierModalImpl } from "./CreateSupplierModalImpl";

interface CreateSupplierModalProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  onSuccess: () => void;
}

export const CreateSupplierModal = ({ isOpen, onOpenChange, onSuccess }: CreateSupplierModalProps) => {
  return (
    <CreateSupplierModalImpl
      isOpen={isOpen}
      onOpenChange={onOpenChange}
      onSuccess={onSuccess}
    />
  );
};