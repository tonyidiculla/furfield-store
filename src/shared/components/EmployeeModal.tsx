import React from "react";
import { EmployeeModalFactory } from "./EmployeeModalFactory";
import { Employee } from "@/types/employee";

interface EmployeeModalProps {
  employee?: Employee | null;
  isOpen: boolean;
  onClose: () => void;
  onSave: () => void;
  hospitalId: string;
  mode: 'add' | 'edit';
}

export const EmployeeModal = ({ employee, isOpen, onClose, onSave, hospitalId, mode }: EmployeeModalProps) => {
  return (
    <EmployeeModalFactory
      employee={employee}
      isOpen={isOpen}
      onClose={onClose}
      onSave={onSave}
      hospitalId={hospitalId}
      mode={mode}
    />
  );
};