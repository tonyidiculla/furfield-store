import { useState, useEffect } from "react";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/shared/components/ui/dialog";
import { Button } from "@/shared/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/shared/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/shared/components/ui/table";
import { Checkbox } from "@/shared/components/ui/checkbox";
import { Input } from "@/shared/components/ui/input";
import { Label } from "@/shared/components/ui/label";
import { Textarea } from "@/shared/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/shared/components/ui/select";
import { Separator } from "@/shared/components/ui/separator";
import { supabase } from "@/integrations/supabase/client";
import { useEntity } from "@/contexts/EntityContext";
import { useToast } from "@/shared/hooks/use-toast";
import { ShoppingCart, Building2, Package, DollarSign, Users } from "lucide-react";

interface PurchaseRequestItem {
  id: string;
  purchase_request_id: string;
  item_name: string;
  item_description: string;
  category: string;
  quantity: number;
  estimated_unit_price: number;
  estimated_total_price: number;
  specifications: string;
  urgency_level: string;
  request_number: string;
  department: string;
  requested_by_name: string;
}

interface CreatePurchaseOrderFromItemsModalProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  onSuccess: () => void;
}

export const CreatePurchaseOrderFromItemsModal = ({ 
  isOpen, 
  onOpenChange, 
  onSuccess 
}: CreatePurchaseOrderFromItemsModalProps) => {
  const [purchaseRequestItems, setPurchaseRequestItems] = useState<PurchaseRequestItem[]>([]);
  const [selectedItems, setSelectedItems] = useState<Set<string>>(new Set());
  const [suppliers, setSuppliers] = useState<any[]>([]);
  const [orderDetails, setOrderDetails] = useState({
    supplier_id: "",
    expected_delivery_date: "",
    notes: "",
    terms_conditions: ""
  });
  const [loading, setLoading] = useState(false);
  const [fetchLoading, setFetchLoading] = useState(false);
  const { selectedEntityId } = useEntity();
  const { toast } = useToast();

  useEffect(() => {
    if (isOpen && selectedEntityId) {
      fetchPurchaseRequestItems();
      fetchSuppliers();
    }
  }, [isOpen, selectedEntityId]);

  const fetchPurchaseRequestItems = async () => {
    setFetchLoading(true);
    try {
      // Mock purchase request items since tables are unavailable
      const mock: PurchaseRequestItem[] = [
        {
          id: 'itm-1',
          purchase_request_id: 'req-1',
          item_name: 'ECG Machine',
          item_description: 'Portable ECG machine',
          category: 'Equipment',
          quantity: 1,
          estimated_unit_price: 120000,
          estimated_total_price: 120000,
          specifications: 'Portable, 12-lead',
          urgency_level: 'high',
          request_number: 'PR-001',
          department: 'Cardiology',
          requested_by_name: 'Dr. Rao'
        }
      ];
      setPurchaseRequestItems(mock);
    } catch (error) {
      console.error('Error fetching purchase request items (mock):', error);
    } finally {
      setFetchLoading(false);
    }
  };

  const fetchSuppliers = async () => {
    // Mock suppliers since table is unavailable
    setSuppliers([
      { id: '1', name: 'Medical Supplies Inc.' },
      { id: '2', name: 'Healthcare Equipment Ltd.' },
    ]);
  };

  const handleItemSelection = (itemId: string, checked: boolean) => {
    const newSelected = new Set(selectedItems);
    if (checked) {
      newSelected.add(itemId);
    } else {
      newSelected.delete(itemId);
    }
    setSelectedItems(newSelected);
  };

  const getSelectedItemsData = () => {
    return purchaseRequestItems.filter(item => selectedItems.has(item.id));
  };

  const calculateTotalValue = () => {
    const selectedData = getSelectedItemsData();
    return selectedData.reduce((total, item) => {
      return total + (item.estimated_total_price || 0);
    }, 0);
  };

  const handleCreatePurchaseOrder = async () => {
    if (selectedItems.size === 0) {
      toast({
        title: "Error",
        description: "Please select at least one item",
        variant: "destructive",
      });
      return;
    }

    if (!orderDetails.supplier_id) {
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
      const selectedData = getSelectedItemsData();
      const totalAmount = calculateTotalValue();

      console.log('Creating purchase order (mock):', { orderNumber, totalAmount, items: selectedData.length });

      toast({
        title: "Success",
        description: `Purchase order ${orderNumber} created with ${selectedItems.size} items`,
      });

      // Reset form
      setSelectedItems(new Set());
      setOrderDetails({
        supplier_id: "",
        expected_delivery_date: "",
        notes: "",
        terms_conditions: ""
      });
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

  const groupedItems = purchaseRequestItems.reduce((acc, item) => {
    const key = item.request_number;
    if (!acc[key]) {
      acc[key] = {
        request_number: item.request_number,
        department: item.department,
        requested_by_name: item.requested_by_name,
        items: []
      };
    }
    acc[key].items.push(item);
    return acc;
  }, {} as Record<string, any>);

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-7xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Package className="h-5 w-5" />
            Create Purchase Order - Select Items
          </DialogTitle>
          <DialogDescription>
            Select individual items from approved purchase requests to create a purchase order
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6">
          {/* Available Items */}
          <Card>
            <CardHeader>
              <CardTitle>Available Items from Approved Requests</CardTitle>
            </CardHeader>
            <CardContent>
              {fetchLoading ? (
                <div className="text-center py-8">Loading items...</div>
              ) : Object.keys(groupedItems).length === 0 ? (
                <div className="text-center py-8 text-muted-foreground">
                  No items found from approved purchase requests
                </div>
              ) : (
                <div className="space-y-6">
                  {Object.values(groupedItems).map((group: any) => (
                    <div key={group.request_number} className="border rounded-lg p-4">
                      <div className="flex items-center justify-between mb-4">
                        <div>
                          <h4 className="font-semibold flex items-center gap-2">
                            <Building2 className="h-4 w-4" />
                            {group.request_number} - {group.department}
                          </h4>
                          <p className="text-sm text-muted-foreground flex items-center gap-1">
                            <Users className="h-3 w-3" />
                            Requested by: {group.requested_by_name}
                          </p>
                        </div>
                      </div>
                      
                      <Table>
                        <TableHeader>
                          <TableRow>
                            <TableHead className="w-12">Select</TableHead>
                            <TableHead>Item Name</TableHead>
                            <TableHead>Description</TableHead>
                            <TableHead>Category</TableHead>
                            <TableHead>Qty</TableHead>
                            <TableHead>Est. Unit Price</TableHead>
                            <TableHead>Est. Total</TableHead>
                            <TableHead>Urgency</TableHead>
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {group.items.map((item: PurchaseRequestItem) => (
                            <TableRow key={item.id}>
                              <TableCell>
                                <Checkbox
                                  checked={selectedItems.has(item.id)}
                                  onCheckedChange={(checked) => 
                                    handleItemSelection(item.id, checked as boolean)
                                  }
                                />
                              </TableCell>
                              <TableCell className="font-medium">{item.item_name}</TableCell>
                              <TableCell className="text-sm">{item.item_description}</TableCell>
                              <TableCell>{item.category}</TableCell>
                              <TableCell>{item.quantity}</TableCell>
                              <TableCell>₹{(item.estimated_unit_price || 0).toFixed(2)}</TableCell>
                              <TableCell>₹{(item.estimated_total_price || 0).toFixed(2)}</TableCell>
                              <TableCell>
                                <span className={`px-2 py-1 rounded-full text-xs ${
                                  item.urgency_level === 'high' ? 'bg-red-100 text-red-700' :
                                  item.urgency_level === 'medium' ? 'bg-yellow-100 text-yellow-700' :
                                  'bg-green-100 text-green-700'
                                }`}>
                                  {item.urgency_level}
                                </span>
                              </TableCell>
                            </TableRow>
                          ))}
                        </TableBody>
                      </Table>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

          {/* Selection Summary */}
          {selectedItems.size > 0 && (
            <Card>
              <CardHeader>
                <CardTitle>Selection Summary</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 gap-4 text-center">
                  <div>
                    <div className="text-2xl font-bold flex items-center justify-center gap-2">
                      <Package className="h-6 w-6" />
                      {selectedItems.size}
                    </div>
                    <div className="text-sm text-muted-foreground">Items Selected</div>
                  </div>
                  <div>
                    <div className="text-2xl font-bold flex items-center justify-center gap-2">
                      <DollarSign className="h-6 w-6" />
                      ₹{calculateTotalValue().toLocaleString('en-IN')}
                    </div>
                    <div className="text-sm text-muted-foreground">Est. Total Value</div>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Purchase Order Details */}
          {selectedItems.size > 0 && (
            <Card>
              <CardHeader>
                <CardTitle>Purchase Order Details</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="supplier">Supplier *</Label>
                    <Select 
                      value={orderDetails.supplier_id} 
                      onValueChange={(value) => setOrderDetails({
                        ...orderDetails,
                        supplier_id: value
                      })}
                    >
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
                      value={orderDetails.expected_delivery_date}
                      onChange={(e) => setOrderDetails({
                        ...orderDetails,
                        expected_delivery_date: e.target.value
                      })}
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="notes">Notes</Label>
                  <Textarea
                    placeholder="Additional notes for this purchase order"
                    value={orderDetails.notes}
                    onChange={(e) => setOrderDetails({
                      ...orderDetails,
                      notes: e.target.value
                    })}
                  />
                </div>
              </CardContent>
            </Card>
          )}
        </div>

        <Separator />

        <div className="flex justify-end gap-3">
          <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button 
            onClick={handleCreatePurchaseOrder}
            disabled={loading || selectedItems.size === 0 || !orderDetails.supplier_id}
          >
            {loading ? "Creating..." : `Create Purchase Order (${selectedItems.size} items)`}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
};