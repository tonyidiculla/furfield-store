import { Employee } from "@/types/employee";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/shared/components/ui/dialog";
import { useToast } from "@/shared/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import FormFactory from '../forms/FormFactory';
import { 
  scheduleLeaveFormConfig, 
  ScheduleLeaveFormData 
} from '../forms/configs/scheduleLeaveFormConfig';

interface ScheduleLeaveModalProps {
  employee: Employee | null;
  isOpen: boolean;
  onClose: () => void;
  onScheduled: () => void;
}

export const ScheduleLeaveModal = ({ employee, isOpen, onClose, onScheduled }: ScheduleLeaveModalProps) => {
  const { toast } = useToast();

  const handleSubmit = async (formData: ScheduleLeaveFormData) => {
    if (!employee) return;

    try {
      // Calculate total days
      const startDate = new Date(formData.startDate);
      const endDate = new Date(formData.endDate);
      const diffTime = Math.abs(endDate.getTime() - startDate.getTime());
      const totalDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)) + 1;

      const { error } = await (supabase as any)
        .schema('hr')
        .from('leave_requests')
        .insert({
          employee_id: employee.id,
          start_date: formData.startDate,
          end_date: formData.endDate,
          leave_type: formData.leaveType,
          reason: formData.reason || null,
          total_days: totalDays,
          status: 'pending',
          requested_at: new Date().toISOString()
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
    }
  };

  if (!employee) return null;

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>Schedule Leave for {employee.first_name} {employee.last_name}</DialogTitle>
        </DialogHeader>
        
        <FormFactory
          config={scheduleLeaveFormConfig}
          onSubmit={handleSubmit}
          onCancel={onClose}
        />
      </DialogContent>
    </Dialog>
  );
};