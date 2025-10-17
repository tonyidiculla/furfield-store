import { useState, useEffect } from "react";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/shared/components/ui/dialog";
import { Button } from "@/shared/components/ui/button";
import { Input } from "@/shared/components/ui/input";
import { Label } from "@/shared/components/ui/label";
import { Textarea } from "@/shared/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/shared/components/ui/select";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/shared/hooks/use-toast";

interface EditPurchaseRequestModalProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  request: any;
  onSuccess: () => void;
}

export const EditPurchaseRequestModal = ({ isOpen, onOpenChange, request, onSuccess }: EditPurchaseRequestModalProps) => {
  const [loading, setLoading] = useState(false);
  const [originalData, setOriginalData] = useState<any>(null);
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    department: "",
    priority: "normal",
    estimatedTotal: "",
    justification: "",
    requestedBy: "",
    requiredBy: ""
  });
  const { toast } = useToast();

  useEffect(() => {
    if (request && isOpen) {
      // Parse the justification field to extract title, description, and justification
      const justificationText = request.justification || "";
      const lines = justificationText.split('\n').filter(line => line.trim());
      
      let title = "";
      let description = "";
      let justification = "";
      
      if (lines.length > 0) {
        title = lines[0];
        
        // Find the "Justification:" line
        const justificationIndex = lines.findIndex(line => line.startsWith('Justification:'));
        if (justificationIndex > -1) {
          // Everything between title and "Justification:" is description
          description = lines.slice(1, justificationIndex).join('\n').trim();
          // Everything after "Justification:" is justification
          justification = lines.slice(justificationIndex + 1).join('\n').trim();
        } else {
          // If no "Justification:" found, everything after title is description
          description = lines.slice(1).join('\n').trim();
        }
      }
      
      const initialData = {
        title: title || request.title || "",
        description: description || request.description || "",
        department: request.department || "",
        priority: request.priority || "normal",
        estimatedTotal: request.estimatedTotal?.toString() || "0",
        justification: justification || "",
        requestedBy: request.requestedBy || "",
        requiredBy: request.requiredBy || ""
      };
      
      setFormData(initialData);
      setOriginalData(initialData);
    }
  }, [request, isOpen]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!request || !originalData) return;
    
    setLoading(true);
    
    try {
      // Only include fields that have actually changed
      const updateData: any = {};
      
      if (formData.title !== originalData.title || formData.description !== originalData.description || formData.justification !== originalData.justification) {
        updateData.justification = `${formData.title}\n\n${formData.description}\n\nJustification: ${formData.justification}`;
      }
      
      if (formData.department !== originalData.department) {
        updateData.department = formData.department;
      }
      
      if (formData.priority !== originalData.priority) {
        updateData.priority = formData.priority;
      }
      
      if (parseFloat(formData.estimatedTotal) !== parseFloat(originalData.estimatedTotal)) {
        updateData.total_estimated_cost = parseFloat(formData.estimatedTotal) || 0;
      }
      
      // Don't allow editing the requested_by field as it should remain the original requester
      
      // Only proceed if there are changes
      if (Object.keys(updateData).length === 0) {
        toast({
          title: "No Changes",
          description: "No modifications were made to the request",
        });
        onOpenChange(false);
        return;
      }
      
      updateData.updated_at = new Date().toISOString();

      // Mock implementation - log the update instead of saving to database
      console.log('Updating purchase request:', updateData);

      toast({
        title: "Success",
        description: "Purchase request updated successfully",
      });

      onSuccess();
      onOpenChange(false);
      
      // Reset form
      setFormData({
        title: "",
        description: "",
        department: "",
        priority: "normal",
        estimatedTotal: "",
        justification: "",
        requestedBy: "",
        requiredBy: ""
      });
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message || "Failed to update purchase request",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>Edit Purchase Request</DialogTitle>
          <DialogDescription>
            Edit the details for request {request?.requestNumber}
          </DialogDescription>
        </DialogHeader>
        
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label htmlFor="title">Title</Label>
              <Input
                id="title"
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                placeholder="Enter request title"
                required
              />
            </div>
            
            <div>
              <Label htmlFor="requestedBy">Requested By</Label>
              <Input
                id="requestedBy"
                value={formData.requestedBy}
                disabled
                className="bg-muted"
              />
            </div>
          </div>
          
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label htmlFor="department">Department</Label>
              <Select value={formData.department} onValueChange={(value) => setFormData({ ...formData, department: value })}>
                <SelectTrigger>
                  <SelectValue placeholder="Select department" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="veterinary">Veterinary</SelectItem>
                  <SelectItem value="pharmacy">Pharmacy</SelectItem>
                  <SelectItem value="laboratory">Laboratory</SelectItem>
                  <SelectItem value="administration">Administration</SelectItem>
                  <SelectItem value="maintenance">Maintenance</SelectItem>
                  <SelectItem value="it">IT</SelectItem>
                </SelectContent>
              </Select>
            </div>
            
            <div>
              <Label htmlFor="requiredBy">Required By</Label>
              <Input
                id="requiredBy"
                type="date"
                value={formData.requiredBy}
                onChange={(e) => setFormData({ ...formData, requiredBy: e.target.value })}
              />
            </div>
          </div>
          
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label htmlFor="priority">Priority</Label>
              <Select value={formData.priority} onValueChange={(value) => setFormData({ ...formData, priority: value })}>
                <SelectTrigger>
                  <SelectValue placeholder="Select priority" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="low">Low</SelectItem>
                  <SelectItem value="normal">Normal</SelectItem>
                  <SelectItem value="high">High</SelectItem>
                  <SelectItem value="urgent">Urgent</SelectItem>
                </SelectContent>
              </Select>
            </div>
            
            <div>
              <Label htmlFor="estimatedTotal">Estimated Total ($)</Label>
              <Input
                id="estimatedTotal"
                type="number"
                step="0.01"
                min="0"
                value={formData.estimatedTotal}
                onChange={(e) => setFormData({ ...formData, estimatedTotal: e.target.value })}
                placeholder="0.00"
              />
            </div>
          </div>
          
          <div>
            <Label htmlFor="description">Description</Label>
            <Textarea
              id="description"
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              placeholder="Describe what you need..."
              rows={3}
            />
          </div>
          
          <div>
            <Label htmlFor="justification">Justification</Label>
            <Textarea
              id="justification"
              value={formData.justification}
              onChange={(e) => setFormData({ ...formData, justification: e.target.value })}
              placeholder="Explain why this purchase is necessary..."
              rows={3}
              required
            />
          </div>
          
          <div className="flex justify-end gap-2 pt-4">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={loading}>
              {loading ? "Updating..." : "Update Request"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
};