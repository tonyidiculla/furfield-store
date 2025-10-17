import { useState } from "react";
import { useToast } from "@/shared/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import UnifiedForm from "@/shared/components/layouts/UnifiedForm";
import { leaveRequestFormFields } from "@/shared/components/forms/configs/leaveRequestFormConfig";
import { Employee } from "@/types/employee";

interface ScheduleLeaveModalRefactoredProps {
  employee: Employee | null;
  isOpen: boolean;
  onClose: () => void;
  onScheduled: () => void;
}

export const ScheduleLeaveModalRefactored = ({ 
  employee, 
  isOpen, 
  onClose, 
  onScheduled 
}: ScheduleLeaveModalRefactoredProps) => {
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);

  const calculateTotalDays = (startDate: string, endDate: string) => {
    if (!startDate || !endDate) return 0;
    const start = new Date(startDate);
    const end = new Date(endDate);
    const diffTime = Math.abs(end.getTime() - start.getTime());
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)) + 1;
    return diffDays;
  };

  const handleSubmit = async (formData: any) => {
    if (!employee) return;

    const startDate = new Date(formData.startDate);
    const endDate = new Date(formData.endDate);
    
    if (startDate > endDate) {
      toast({
        title: "Error",
        description: "End date must be after start date",
        variant: "destructive",
      });
      return;
    }

    setLoading(true);
    try {
      const { error } = await (supabase as any)
        .from('employee_leave_requests')
        .insert({
          employee_id: employee.id,
          start_date: formData.startDate,
          end_date: formData.endDate,
          leave_type: formData.leaveType,
          reason: formData.reason,
          total_days: calculateTotalDays(formData.startDate, formData.endDate),
          status: 'pending'
        });

      if (error) throw error;

      toast({
        title: "Success",
        description: "Leave request scheduled successfully",
      });
      
      onScheduled();
      onClose();
    } catch (error) {
      console.error('Error scheduling leave:', error);
      toast({
        title: "Error",
        description: "Failed to schedule leave request",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const defaultValues = {
    leaveType: "",
    startDate: "",
    endDate: "",
    reason: ""
  };

  if (!employee) return null;

  return (
    <UnifiedForm
      title={`Schedule Leave for ${employee.first_name} ${employee.last_name}`}
      description="Create a new leave request"
      fields={leaveRequestFormFields}
      initialData={defaultValues}
      onSubmit={handleSubmit}
      onCancel={onClose}
      isModal={true}
      isOpen={isOpen}
      onOpenChange={onClose}
      loading={loading}
      actions={[
        {
          label: loading ? "Scheduling..." : "Schedule Leave",
          onClick: handleSubmit,
          variant: "default",
          position: "primary",
          requiresValidation: true,
          loading: loading
        },
        {
          label: "Cancel",
          onClick: onClose,
          variant: "outline",
          position: "secondary"
        }
      ]}
    />
  );
};