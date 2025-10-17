import React, { useState, useEffect } from 'react';
import { ModalFactory } from '@/shared/components/layouts/ModalFactory';
import FormFactory from '@/shared/components/forms/FormFactory';
import { createEmployeeFormConfig } from '@/shared/components/forms/configs/employeeFormConfig';
import { useEmployeeData } from '@/shared/hooks/useEmployeeData';
import { useToast } from '@/shared/hooks/use-toast';
import { Employee } from '@/types/employee';

interface EmployeeModalImplProps {
  employee?: Employee | null;
  isOpen: boolean;
  onClose: () => void;
  onSave: () => void;
  hospitalId: string;
  mode: 'add' | 'edit';
}

export const EmployeeModalImpl: React.FC<EmployeeModalImplProps> = ({
  employee,
  isOpen,
  onClose,
  onSave,
  mode
}) => {
  const [loading, setLoading] = useState(false);
  const { addEmployee, updateEmployee } = useEmployeeData();
  const { toast } = useToast();

  const generateEmployeeId = (department: string) => {
    const deptCode = {
      "Veterinary": "VET",
      "Nursing": "NUR", 
      "Administration": "ADM",
      "Laboratory": "LAB",
      "Pharmacy": "PHR",
      "Maintenance": "MTN",
      "Reception": "REC"
    }[department] || "EMP";
    
    const timestamp = Date.now().toString().slice(-4);
    return `${deptCode}${timestamp}`;
  };

  const handleSubmit = async (data: any) => {
    if (mode === 'add' && !data.hire_date) {
      toast({
        title: "Error",
        description: "Please select a hire date",
        variant: "destructive",
      });
      return;
    }

    setLoading(true);
    try {
      if (mode === 'add') {
        const employeeId = data.employee_id || generateEmployeeId(data.department);
        
        const employeeData = {
          employee_id: employeeId,
          first_name: data.first_name,
          last_name: data.last_name,
          email: data.email,
          phone: data.phone || undefined,
          department: data.department,
          position: data.position,
          employment_type: data.employment_type,
          hire_date: data.hire_date.toISOString().split('T')[0],
          salary: data.salary ? parseFloat(data.salary) : undefined,
          hourly_rate: data.hourly_rate ? parseFloat(data.hourly_rate) : undefined,
          emergency_contact_name: data.emergency_contact_name || undefined,
          emergency_contact_phone: data.emergency_contact_phone || undefined,
          address: data.address || undefined,
          notes: data.notes || undefined,
          is_active: true
        };

        const result = await addEmployee(employeeData);
        if (!result) throw new Error('Failed to add employee');
      } else {
        if (!employee) return;

        const updateData = {
          ...data,
          salary: data.salary ? parseFloat(data.salary) : undefined,
          hourly_rate: data.hourly_rate ? parseFloat(data.hourly_rate) : undefined,
          hire_date: data.hire_date ? data.hire_date.toISOString().split('T')[0] : employee.hire_date,
        };

        const success = await updateEmployee(employee.id, updateData);
        if (!success) throw new Error('Failed to update employee');
      }
      
      onSave();
      onClose();
    } catch (error) {
      console.error('Error saving employee:', error);
      toast({
        title: "Error",
        description: `Failed to ${mode} employee`,
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const getDefaultValues = () => {
    if (mode === 'edit' && employee) {
      return {
        employee_id: employee.employee_id,
        first_name: employee.first_name,
        last_name: employee.last_name,
        email: employee.email,
        phone: employee.phone || "",
        department: employee.department,
        position: employee.position,
        employment_type: employee.employment_type,
        salary: employee.salary?.toString() || "",
        hourly_rate: employee.hourly_rate?.toString() || "",
        emergency_contact_name: employee.emergency_contact_name || "",
        emergency_contact_phone: employee.emergency_contact_phone || "",
        address: employee.address || "",
        notes: employee.notes || "",
        hire_date: employee.hire_date ? new Date(employee.hire_date) : undefined
      };
    }
    return {};
  };

  const formConfig = createEmployeeFormConfig(handleSubmit, mode === 'add' ? 'create' : 'edit');

  const modalConfig = {
    type: mode === 'add' ? "create" as const : "edit" as const,
    title: mode === 'add' ? 'Add New Employee' : `Edit Employee - ${employee?.first_name} ${employee?.last_name}`,
    content: (
      <FormFactory
        config={formConfig}
        onSubmit={handleSubmit}
        onCancel={onClose}
        defaultValues={getDefaultValues()}
        loading={loading}
      />
    ),
    maxWidth: "4xl" as const,
    showCloseButton: true,
    loading
  };

  return (
    <ModalFactory
      isOpen={isOpen}
      onOpenChange={onClose}
      config={modalConfig}
    />
  );
};