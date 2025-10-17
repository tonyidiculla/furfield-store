import { useState, useEffect } from "react";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/shared/components/ui/dialog";
import { Button } from "@/shared/components/ui/button";
import { Input } from "@/shared/components/ui/input";
import { Label } from "@/shared/components/ui/label";
import { Textarea } from "@/shared/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/shared/components/ui/select";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/shared/hooks/use-toast";
import { useEntity } from "@/contexts/EntityContext";

interface EditPurchaseOrderModalProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  orderId: string | null;
  onSuccess: () => void;
}

interface PurchaseOrder {
  id: string;
  order_number: string;
  supplier_id: string;
  order_date: string;
  expected_delivery_date: string | null;
  status: string;
  notes: string | null;
  terms_conditions: string | null;
  subtotal_amount: number | null;
  tax_amount: number | null;
  total_amount: number | null;
  hospital_id: string;
  created_at: string;
  updated_at: string;
  created_by: string | null;
  approved_by: string | null;
  approved_at: string | null;
  actual_delivery_date: string | null;
  discount_amount: number | null;
}

export const EditPurchaseOrderModal = ({ isOpen, onOpenChange, orderId, onSuccess }: EditPurchaseOrderModalProps) => {
  const [order, setOrder] = useState<PurchaseOrder | null>(null);
  const [suppliers, setSuppliers] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const { selectedEntityId } = useEntity();
  const { toast } = useToast();

  useEffect(() => {
    if (isOpen && orderId) {
      fetchOrderDetails();
      fetchSuppliers();
    }
  }, [isOpen, orderId]);

  const fetchOrderDetails = async () => {
    if (!orderId) return;

    setLoading(true);
    try {
      // Mock implementation - return sample order data
      const mockData = {
        id: orderId,
        order_number: 'PO-2024-001',
        supplier_id: 'supplier-1',
        order_date: new Date().toISOString(),
        expected_delivery_date: new Date().toISOString(),
        status: 'pending',
        notes: 'Sample purchase order',
        terms_conditions: 'Standard terms and conditions',
        subtotal_amount: 1000,
        tax_amount: 100,
        total_amount: 1100,
        hospital_id: selectedEntityId || '',
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
        created_by: null,
        approved_by: null,
        approved_at: null,
        actual_delivery_date: null,
        discount_amount: null
      };
      
      setOrder(mockData);
    } catch (error) {
      console.error('Error fetching order details:', error);
      toast({
        title: "Error",
        description: "Failed to load order details",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const fetchSuppliers = async () => {
    try {
      // Mock implementation - return sample suppliers data
      const mockData = [
        { id: 'supplier-1', name: 'Medical Supplies Co.' },
        { id: 'supplier-2', name: 'Pharmaceutical Ltd.' },
        { id: 'supplier-3', name: 'Equipment Partners' }
      ];
      
      setSuppliers(mockData);
    } catch (error) {
      console.error('Error fetching suppliers:', error);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!order) return;

    setSubmitting(true);
    try {
      // Mock implementation - log the update instead of saving to database
      console.log('Updating purchase order:', {
        id: order.id,
        supplier_id: order.supplier_id,
        expected_delivery_date: order.expected_delivery_date,
        status: order.status,
        notes: order.notes,
        terms_conditions: order.terms_conditions,
        updated_at: new Date().toISOString(),
      });

      toast({
        title: "Success",
        description: "Purchase order updated successfully",
      });

      onSuccess();
      onOpenChange(false);
    } catch (error) {
      console.error('Error updating purchase order:', error);
      toast({
        title: "Error",
        description: "Failed to update purchase order",
        variant: "destructive",
      });
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <Dialog open={isOpen} onOpenChange={onOpenChange}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Edit Purchase Order</DialogTitle>
          </DialogHeader>
          <div className="flex items-center justify-center p-8">
            Loading order details...
          </div>
        </DialogContent>
      </Dialog>
    );
  }

  if (!order) {
    return (
      <Dialog open={isOpen} onOpenChange={onOpenChange}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Edit Purchase Order</DialogTitle>
          </DialogHeader>
          <div className="flex items-center justify-center p-8">
            Order not found
          </div>
        </DialogContent>
      </Dialog>
    );
  }

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>Edit Purchase Order {order.order_number}</DialogTitle>
          <DialogDescription>
            Update purchase order details
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="order_number">Order Number</Label>
              <Input
                id="order_number"
                value={order.order_number}
                disabled
                className="bg-muted"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="status">Status</Label>
              <Select
                value={order.status}
                onValueChange={(value) => setOrder(prev => prev ? { ...prev, status: value } : null)}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="draft">Draft</SelectItem>
                  <SelectItem value="pending">Pending</SelectItem>
                  <SelectItem value="approved">Approved</SelectItem>
                  <SelectItem value="delivered">Delivered</SelectItem>
                  <SelectItem value="cancelled">Cancelled</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="supplier">Supplier</Label>
            <Select
              value={order.supplier_id}
              onValueChange={(value) => setOrder(prev => prev ? { ...prev, supplier_id: value } : null)}
            >
              <SelectTrigger>
                <SelectValue placeholder="Select supplier" />
              </SelectTrigger>
              <SelectContent>
                {suppliers.map((supplier) => (
                  <SelectItem key={supplier.id} value={supplier.id}>
                    {supplier.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="expected_delivery_date">Expected Delivery Date</Label>
            <Input
              id="expected_delivery_date"
              type="date"
              value={order.expected_delivery_date ? new Date(order.expected_delivery_date).toISOString().split('T')[0] : ''}
              onChange={(e) => setOrder(prev => prev ? { ...prev, expected_delivery_date: e.target.value } : null)}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="notes">Notes</Label>
            <Textarea
              id="notes"
              placeholder="Enter any additional notes..."
              value={order.notes || ''}
              onChange={(e) => setOrder(prev => prev ? { ...prev, notes: e.target.value } : null)}
              rows={3}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="terms_conditions">Terms & Conditions</Label>
            <Textarea
              id="terms_conditions"
              placeholder="Enter terms and conditions..."
              value={order.terms_conditions || ''}
              onChange={(e) => setOrder(prev => prev ? { ...prev, terms_conditions: e.target.value } : null)}
              rows={3}
            />
          </div>

          <div className="flex justify-end gap-3 pt-4">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={submitting}>
              {submitting ? "Updating..." : "Update Order"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
};