import { useState, useEffect } from "react";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/shared/components/ui/dialog";
import { Button } from "@/shared/components/ui/button";
import { Input } from "@/shared/components/ui/input";
import { Label } from "@/shared/components/ui/label";
import { Textarea } from "@/shared/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/shared/components/ui/select";
import { Card, CardContent, CardHeader, CardTitle } from "@/shared/components/ui/card";
import { Badge } from "@/shared/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/shared/components/ui/table";
import { supabase } from "@/integrations/supabase/client";
import { useEntity } from "@/contexts/EntityContext";
import { useToast } from "@/shared/hooks/use-toast";
import { Trash2, Plus } from "lucide-react";

interface CreatePurchaseOrderModalProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  onSuccess: () => void;
}

interface OrderItem {
  id: string;
  item_name: string;
  item_description: string;
  quantity: number;
  unit_price: number;
  total_price: number;
}

export const CreatePurchaseOrderModal = ({ isOpen, onOpenChange, onSuccess }: CreatePurchaseOrderModalProps) => {
  const [formData, setFormData] = useState({
    supplier_id: "",
    expected_delivery_date: "",
    notes: "",
    terms_conditions: ""
  });
  const [orderItems, setOrderItems] = useState<OrderItem[]>([]);
  const [suppliers, setSuppliers] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [newItem, setNewItem] = useState({
    item_name: "",
    item_description: "",
    quantity: 1,
    unit_price: 0
  });
  const { selectedEntityId } = useEntity();
  const { toast } = useToast();

  useEffect(() => {
    if (isOpen && selectedEntityId) {
      fetchSuppliers();
    }
  }, [isOpen, selectedEntityId]);

  const fetchSuppliers = async () => {
    // Mock suppliers data
    const mockSuppliers = [
      { id: '1', name: 'Medical Supplies Co.', contact_person: 'John Doe', email: 'john@medical.com', phone: '123-456-7890', is_active: true },
      { id: '2', name: 'Pharma Distributors', contact_person: 'Jane Smith', email: 'jane@pharma.com', phone: '987-654-3210', is_active: true },
      { id: '3', name: 'Equipment Solutions', contact_person: 'Bob Wilson', email: 'bob@equipment.com', phone: '555-123-4567', is_active: true }
    ];
    
    setSuppliers(mockSuppliers);
  };

  const addItem = () => {
    if (!newItem.item_name.trim()) return;

    const item: OrderItem = {
      id: crypto.randomUUID(),
      item_name: newItem.item_name,
      item_description: newItem.item_description,
      quantity: newItem.quantity,
      unit_price: newItem.unit_price,
      total_price: newItem.quantity * newItem.unit_price
    };

    setOrderItems([...orderItems, item]);
    setNewItem({
      item_name: "",
      item_description: "",
      quantity: 1,
      unit_price: 0
    });
  };

  const removeItem = (id: string) => {
    setOrderItems(orderItems.filter(item => item.id !== id));
  };

  const updateItemQuantity = (id: string, quantity: number) => {
    setOrderItems(orderItems.map(item => 
      item.id === id 
        ? { ...item, quantity, total_price: quantity * item.unit_price }
        : item
    ));
  };

  const updateItemPrice = (id: string, unit_price: number) => {
    setOrderItems(orderItems.map(item => 
      item.id === id 
        ? { ...item, unit_price, total_price: item.quantity * unit_price }
        : item
    ));
  };

  const calculateTotal = () => {
    return orderItems.reduce((sum, item) => sum + item.total_price, 0);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedEntityId || !formData.supplier_id || orderItems.length === 0) {
      toast({
        title: "Error",
        description: "Please select a supplier and add at least one item",
        variant: "destructive",
      });
      return;
    }

    setLoading(true);
    try {
      // Mock purchase order creation
      const orderNumber = `PO-2024-${Date.now().toString().slice(-6)}`;
      const totalAmount = calculateTotal();

      console.log('Creating purchase order:', {
        hospital_id: selectedEntityId,
        supplier_id: formData.supplier_id,
        order_number: orderNumber,
        status: 'draft',
        order_date: new Date().toISOString(),
        expected_delivery_date: formData.expected_delivery_date || null,
        subtotal_amount: totalAmount,
        tax_amount: 0,
        total_amount: totalAmount,
        notes: formData.notes,
        terms_conditions: formData.terms_conditions,
        items: orderItems
      });

      // Simulate async operation
      await new Promise(resolve => setTimeout(resolve, 1000));

      toast({
        title: "Success",
        description: "Purchase order created successfully",
      });

      // Reset form
      setFormData({
        supplier_id: "",
        expected_delivery_date: "",
        notes: "",
        terms_conditions: ""
      });
      setOrderItems([]);
      onOpenChange(false);
      onSuccess();
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message || "Failed to create purchase order",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-6xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Create New Purchase Order</DialogTitle>
          <DialogDescription>
            Create a new purchase order for your suppliers
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Order Details */}
          <Card>
            <CardHeader>
              <CardTitle>Order Details</CardTitle>
            </CardHeader>
            <CardContent className="grid gap-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="supplier">Supplier *</Label>
                  <Select value={formData.supplier_id} onValueChange={(value) => setFormData({...formData, supplier_id: value})}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select supplier" />
                    </SelectTrigger>
                    <SelectContent>
                      {suppliers.map(supplier => (
                        <SelectItem key={supplier.id} value={supplier.id}>
                          {supplier.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="expectedDate">Expected Delivery Date</Label>
                  <Input
                    type="date"
                    value={formData.expected_delivery_date}
                    onChange={(e) => setFormData({...formData, expected_delivery_date: e.target.value})}
                  />
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="notes">Notes</Label>
                <Textarea
                  placeholder="Additional notes or instructions"
                  value={formData.notes}
                  onChange={(e) => setFormData({...formData, notes: e.target.value})}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="terms">Terms & Conditions</Label>
                <Textarea
                  placeholder="Terms and conditions for this purchase order"
                  value={formData.terms_conditions}
                  onChange={(e) => setFormData({...formData, terms_conditions: e.target.value})}
                />
              </div>
            </CardContent>
          </Card>

          {/* Add Items */}
          <Card>
            <CardHeader>
              <CardTitle>Add Item</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid gap-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="itemName">Item Name *</Label>
                    <Input
                      placeholder="Enter item name"
                      value={newItem.item_name}
                      onChange={(e) => setNewItem({...newItem, item_name: e.target.value})}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="itemDescription">Description</Label>
                    <Input
                      placeholder="Enter item description"
                      value={newItem.item_description}
                      onChange={(e) => setNewItem({...newItem, item_description: e.target.value})}
                    />
                  </div>
                </div>
                <div className="grid grid-cols-3 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="quantity">Quantity</Label>
                    <Input
                      type="number"
                      min="1"
                      value={newItem.quantity}
                      onChange={(e) => setNewItem({...newItem, quantity: parseInt(e.target.value) || 1})}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="unitPrice">Unit Price</Label>
                    <Input
                      type="number"
                      step="0.01"
                      min="0"
                      value={newItem.unit_price}
                      onChange={(e) => setNewItem({...newItem, unit_price: parseFloat(e.target.value) || 0})}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Total Price</Label>
                    <div className="h-10 px-3 py-2 border rounded-md bg-muted flex items-center">
                      ${(newItem.quantity * newItem.unit_price).toFixed(2)}
                    </div>
                  </div>
                </div>
                <Button type="button" onClick={addItem} className="w-fit">
                  <Plus className="mr-2 h-4 w-4" />
                  Add Item
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* Order Items */}
          {orderItems.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle>Order Items ({orderItems.length})</CardTitle>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Item Name</TableHead>
                      <TableHead>Description</TableHead>
                      <TableHead>Quantity</TableHead>
                      <TableHead>Unit Price</TableHead>
                      <TableHead>Total</TableHead>
                      <TableHead>Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {orderItems.map((item) => (
                      <TableRow key={item.id}>
                        <TableCell className="font-medium">{item.item_name}</TableCell>
                        <TableCell>{item.item_description}</TableCell>
                        <TableCell>
                          <Input
                            type="number"
                            min="1"
                            value={item.quantity}
                            onChange={(e) => updateItemQuantity(item.id, parseInt(e.target.value) || 1)}
                            className="w-20"
                          />
                        </TableCell>
                        <TableCell>
                          <Input
                            type="number"
                            step="0.01"
                            min="0"
                            value={item.unit_price}
                            onChange={(e) => updateItemPrice(item.id, parseFloat(e.target.value) || 0)}
                            className="w-24"
                          />
                        </TableCell>
                        <TableCell>${item.total_price.toFixed(2)}</TableCell>
                        <TableCell>
                          <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            onClick={() => removeItem(item.id)}
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
                <div className="mt-4 text-right">
                  <div className="text-lg font-semibold">
                    Total: ${calculateTotal().toFixed(2)}
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          <div className="flex justify-end gap-2">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={loading || orderItems.length === 0}>
              {loading ? "Creating..." : "Create Purchase Order"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
};