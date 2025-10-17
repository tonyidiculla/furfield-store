import { Employee } from "@/types/employee";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/shared/components/ui/dialog";
import { useToast } from "@/shared/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import FormFactory from '../forms/FormFactory';
import { 
  performanceReviewFormConfig, 
  PerformanceReviewFormData 
} from '../forms/configs/performanceReviewFormConfig';

interface PerformanceReviewModalProps {
  employee: Employee | null;
  isOpen: boolean;
  onClose: () => void;
  onCreated: () => void;
}

export const PerformanceReviewModal = ({ employee, isOpen, onClose, onCreated }: PerformanceReviewModalProps) => {
  const { toast } = useToast();

  const handleSubmit = async (formData: PerformanceReviewFormData) => {
    if (!employee) return;

    try {
      const { error } = await (supabase as any)
        .schema('hr')
        .from('performance_reviews')
        .insert({
          employee_id: employee.id,
          review_period_start: formData.reviewPeriodStart,
          review_period_end: formData.reviewPeriodEnd,
          overall_rating: formData.overallRating,
          goals_achieved: formData.goalsAchieved,
          areas_of_strength: formData.areasOfStrength,
          areas_for_improvement: formData.areasForImprovement,
          goals_for_next_period: formData.goalsForNextPeriod,
          reviewer_comments: formData.reviewerComments,
          employee_comments: formData.employeeComments,
          created_at: new Date().toISOString(),
          status: 'draft'
        });

      if (error) throw error;

      toast({
        title: "Success",
        description: "Performance review created successfully",
      });
      
      onCreated();
      onClose();
    } catch (error) {
      console.error('Error creating performance review:', error);
      toast({
        title: "Error",
        description: "Failed to create performance review",
        variant: "destructive",
      });
    }
  };

  if (!employee) return null;

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Performance Review for {employee.first_name} {employee.last_name}</DialogTitle>
        </DialogHeader>
        
        <FormFactory
          config={performanceReviewFormConfig}
          onSubmit={handleSubmit}
          onCancel={onClose}
        />
      </DialogContent>
    </Dialog>
  );
};
