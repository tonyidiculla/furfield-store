import { useState, useEffect } from "react";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/shared/components/ui/dialog";
import { Button } from "@/shared/components/ui/button";
import { Input } from "@/shared/components/ui/input";
import { Label } from "@/shared/components/ui/label";
import { Textarea } from "@/shared/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/shared/components/ui/select";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/shared/components/ui/card";
import { Separator } from "@/shared/components/ui/separator";
import { supabase } from "@/integrations/supabase/client";
import { useEntity } from "@/contexts/EntityContext";
import { useToast } from "@/shared/hooks/use-toast";

interface ConvertToPurchaseOrderModalProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  request: any;
  onSuccess: () => void;
}

export const ConvertToPurchaseOrderModal = ({ isOpen, onOpenChange, request, onSuccess }: ConvertToPurchaseOrderModalProps) => {
  const [selectedTemplate, setSelectedTemplate] = useState<any>(null);
  const [templates, setTemplates] = useState<any[]>([]);
  const [suppliers, setSuppliers] = useState<any[]>([]);
  const [formData, setFormData] = useState({
    supplierId: "",
    expectedDeliveryDate: "",
    notes: "",
    termsAndConditions: "",
    paymentTerms: "",
    deliveryTerms: "",
    warrantyTerms: ""
  });
  const [loading, setLoading] = useState(false);
  const { selectedEntityId } = useEntity();
  const { toast } = useToast();

  useEffect(() => {
    if (isOpen && selectedEntityId) {
      fetchTemplates();
      fetchSuppliers();
    }
  }, [isOpen, selectedEntityId]);

  useEffect(() => {
    if (selectedTemplate) {
      setFormData(prev => ({
        ...prev,
        termsAndConditions: selectedTemplate.terms_and_conditions || "",
        paymentTerms: selectedTemplate.payment_terms || "",
        deliveryTerms: selectedTemplate.delivery_terms || "",
        warrantyTerms: selectedTemplate.warranty_terms || ""
      }));
    }
  }, [selectedTemplate]);

  const fetchTemplates = async () => {
    try {
      const { data, error } = await (supabase as any)
        .from('purchase_order_templates')
        .select('*')
        .eq('hospital_id', selectedEntityId)
        .eq('is_active', true)
        .order('is_default', { ascending: false });

      if (error) throw error;
      setTemplates(data || []);

      // Auto-select default template
      const defaultTemplate = data?.find((t: any) => t.is_default);
      if (defaultTemplate) {
        setSelectedTemplate(defaultTemplate);
      }
    } catch (error) {
      console.error('Error fetching templates:', error);
    }
  };

  const fetchSuppliers = async () => {
    // Mock suppliers since table is unavailable
    setSuppliers([
      { id: '1', name: 'Medical Supplies Inc.', contact_person: 'Alex Johnson' },
      { id: '2', name: 'Healthcare Equipment Ltd.', contact_person: 'Priya Sharma' },
      { id: '3', name: 'Pharma Solutions', contact_person: 'Chen Wei' }
    ]);
  };

  const handleConvert = async () => {
    console.log('ConvertToPO (mock): Starting conversion with request:', request);
    console.log('ConvertToPO (mock): selectedEntityId:', selectedEntityId);
    console.log('ConvertToPO (mock): formData:', formData);
    
    if (!request || !selectedEntityId || !formData.supplierId) {
      toast({
        title: "Error",
        description: "Please select a supplier",
        variant: "destructive",
      });
      return;
    }

    setLoading(true);
    try {
      const orderNumber = 'PO-2024-001';
      console.log('ConvertToPO (mock): Created purchase order', orderNumber);

      toast({
        title: "Success",
        description: `Purchase request converted to Purchase Order ${orderNumber}`,
      });

      onOpenChange(false);
      onSuccess();
    } catch (error: any) {
      console.error('ConvertToPO (mock): Conversion failed:', error);
      toast({
        title: "Error",
        description: error.message || "Failed to convert to purchase order",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  if (!request) return null;

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Convert to Purchase Order</DialogTitle>
          <DialogDescription>
            Convert purchase request {request.request_number} to a purchase order with terms and conditions
          </DialogDescription>
        </DialogHeader>

        <div className="grid gap-6 py-4">
          {/* Request Summary */}
          <Card>
            <CardHeader>
              <CardTitle>Request Summary</CardTitle>
            </CardHeader>
            <CardContent className="grid grid-cols-2 gap-4">
              <div>
                <Label className="text-sm font-medium">Request Number</Label>
                <p className="text-sm text-muted-foreground">{request.request_number}</p>
              </div>
              <div>
                <Label className="text-sm font-medium">Justification</Label>
                <p className="text-sm text-muted-foreground">{request.justification}</p>
              </div>
              <div>
                <Label className="text-sm font-medium">Requested By</Label>
                <p className="text-sm text-muted-foreground">{request.requested_by_name}</p>
              </div>
              <div>
                <Label className="text-sm font-medium">Department</Label>
                <p className="text-sm text-muted-foreground">{request.department}</p>
              </div>
              <div>
                <Label className="text-sm font-medium">Estimated Total</Label>
                <p className="text-sm text-muted-foreground">${request.total_estimated_cost?.toFixed(2) || '0.00'}</p>
              </div>
              <div>
                <Label className="text-sm font-medium">Priority</Label>
                <p className="text-sm text-muted-foreground">{request.priority}</p>
              </div>
            </CardContent>
          </Card>

          {/* Purchase Order Details */}
          <Card>
            <CardHeader>
              <CardTitle>Purchase Order Details</CardTitle>
            </CardHeader>
            <CardContent className="grid gap-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="supplier">Supplier *</Label>
                  <Select value={formData.supplierId} onValueChange={(value) => setFormData({...formData, supplierId: value})}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select supplier" />
                    </SelectTrigger>
                    <SelectContent>
                      {suppliers.map(supplier => (
                        <SelectItem key={supplier.id} value={supplier.id}>
                          {supplier.name} - {supplier.contact_person}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="expectedDeliveryDate">Expected Delivery Date</Label>
                  <Input
                    id="expectedDeliveryDate"
                    type="date"
                    value={formData.expectedDeliveryDate}
                    onChange={(e) => setFormData({...formData, expectedDeliveryDate: e.target.value})}
                  />
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="notes">Additional Notes</Label>
                <Textarea
                  id="notes"
                  value={formData.notes}
                  onChange={(e) => setFormData({...formData, notes: e.target.value})}
                  placeholder="Any additional notes or special instructions"
                  rows={3}
                />
              </div>
            </CardContent>
          </Card>

          {/* Terms and Conditions */}
          <Card>
            <CardHeader>
              <CardTitle>Terms and Conditions</CardTitle>
              <CardDescription>
                Select a template or customize the terms and conditions
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="template">Template</Label>
                <Select value={selectedTemplate?.id || ""} onValueChange={(value) => {
                  const template = templates.find(t => t.id === value);
                  setSelectedTemplate(template);
                }}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select template" />
                  </SelectTrigger>
                  <SelectContent>
                    {templates.map(template => (
                      <SelectItem key={template.id} value={template.id}>
                        {template.template_name} {template.is_default && "(Default)"}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <Separator />

              <div className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="termsAndConditions">General Terms and Conditions</Label>
                  <Textarea
                    id="termsAndConditions"
                    value={formData.termsAndConditions}
                    onChange={(e) => setFormData({...formData, termsAndConditions: e.target.value})}
                    rows={4}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="paymentTerms">Payment Terms</Label>
                  <Textarea
                    id="paymentTerms"
                    value={formData.paymentTerms}
                    onChange={(e) => setFormData({...formData, paymentTerms: e.target.value})}
                    rows={2}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="deliveryTerms">Delivery Terms</Label>
                  <Textarea
                    id="deliveryTerms"
                    value={formData.deliveryTerms}
                    onChange={(e) => setFormData({...formData, deliveryTerms: e.target.value})}
                    rows={2}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="warrantyTerms">Warranty Terms</Label>
                  <Textarea
                    id="warrantyTerms"
                    value={formData.warrantyTerms}
                    onChange={(e) => setFormData({...formData, warrantyTerms: e.target.value})}
                    rows={2}
                  />
                </div>
              </div>
            </CardContent>
          </Card>

          <div className="flex justify-end gap-2">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button onClick={handleConvert} disabled={loading || !formData.supplierId}>
              {loading ? "Converting..." : "Convert to Purchase Order"}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};