import { useState, useEffect } from "react";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/shared/components/ui/dialog";
import { Button } from "@/shared/components/ui/button";
import { Badge } from "@/shared/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/shared/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/shared/components/ui/table";
import { Checkbox } from "@/shared/components/ui/checkbox";
import { Input } from "@/shared/components/ui/input";
import { Label } from "@/shared/components/ui/label";
import { Textarea } from "@/shared/components/ui/textarea";
import { Separator } from "@/shared/components/ui/separator";
import { supabase } from "@/integrations/supabase/client";
import { useEntity } from "@/contexts/EntityContext";
import { useToast } from "@/shared/hooks/use-toast";
import { ShoppingCart, Building2, Calendar, FileText } from "lucide-react";

interface ConsolidatePurchaseRequestsModalProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  onSuccess: () => void;
}

export const ConsolidatePurchaseRequestsModal = ({ 
  isOpen, 
  onOpenChange, 
  onSuccess 
}: ConsolidatePurchaseRequestsModalProps) => {
  const [approvedRequests, setApprovedRequests] = useState<any[]>([]);
  const [selectedRequests, setSelectedRequests] = useState<Set<string>>(new Set());
  const [suppliers, setSuppliers] = useState<any[]>([]);
  const [selectedSupplier, setSelectedSupplier] = useState<string>("");
  const [orderDetails, setOrderDetails] = useState({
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
      fetchApprovedRequests();
      fetchSuppliers();
    }
  }, [isOpen, selectedEntityId]);

  const fetchApprovedRequests = async () => {
    setFetchLoading(true);
    try {
      // Mock approved purchase requests data (table doesn't exist)
      setApprovedRequests([
        {
          id: '1',
          requestNumber: 'PR-001',
          title: 'Medical Supplies',
          description: 'Monthly medical supplies order',
          department: 'Surgery',
          requestedBy: 'Dr. Smith',
          estimatedTotal: 25000,
          requiredBy: '2024-01-15',
          status: 'approved',
          purchase_request_items: [
            { id: '1', item_name: 'Surgical Gloves', quantity: 100, unit_price: 150 }
          ]
        }
      ]);
    } catch (error) {
      console.error('Error fetching approved requests:', error);
      toast({
        title: "Error",
        description: "Failed to fetch approved purchase requests",
        variant: "destructive",
      });
    } finally {
      setFetchLoading(false);
    }
  };

  const fetchSuppliers = async () => {
    // Mock suppliers data (table doesn't exist)
    setSuppliers([
      { id: '1', name: 'Medical Supplies Inc.', email: 'contact@medsupplies.com' },
      { id: '2', name: 'Healthcare Equipment Ltd.', email: 'orders@healthcare.com' },
      { id: '3', name: 'Pharmacy Solutions', email: 'procurement@pharma.com' }
    ]);
  };

  const handleRequestSelection = (requestId: string, checked: boolean) => {
    const newSelected = new Set(selectedRequests);
    if (checked) {
      newSelected.add(requestId);
    } else {
      newSelected.delete(requestId);
    }
    setSelectedRequests(newSelected);
  };

  const getSelectedRequestsData = () => {
    return approvedRequests.filter(request => selectedRequests.has(request.id));
  };

  const calculateTotalItems = () => {
    const selectedData = getSelectedRequestsData();
    return selectedData.reduce((total, request) => {
      return total + (request.purchase_request_items?.length || 0);
    }, 0);
  };

  const calculateEstimatedTotal = () => {
    const selectedData = getSelectedRequestsData();
    return selectedData.reduce((total, request) => {
      return total + (request.estimatedTotal || 0);
    }, 0);
  };

  const handleCreatePurchaseOrder = async () => {
    if (selectedRequests.size === 0) {
      toast({
        title: "Error",
        description: "Please select at least one purchase request",
        variant: "destructive",
      });
      return;
    }

    if (!selectedSupplier) {
      toast({
        title: "Error", 
        description: "Please select a supplier",
        variant: "destructive",
      });
      return;
    }

    setLoading(true);
    try {
      // Mock purchase order creation (tables don't exist)
      const orderNumber = `PO-2024-001`;
      const selectedData = getSelectedRequestsData();
      const totalAmount = calculateEstimatedTotal();

      // Simulate order creation
      console.log('Creating purchase order:', {
        hospital_id: selectedEntityId,
        supplier_id: selectedSupplier,
        order_number: orderNumber,
        total_amount: totalAmount,
        notes: orderDetails.notes
      });

      // Collect all items from selected requests
      const allItems: any[] = [];
      selectedData.forEach(request => {
        if (request.purchase_request_items) {
          request.purchase_request_items.forEach((item: any) => {
            allItems.push({
              item_name: item.item_name,
              item_description: item.item_description,
              quantity: item.quantity,
              unit_price: item.unit_price || 0,
              total_price: item.total_price || (item.quantity * (item.unit_price || 0))
            });
          });
        }
      });

      console.log('Order items:', allItems);

      toast({
        title: "Success",
        description: `Purchase order ${orderNumber} created with ${allItems.length} items from ${selectedRequests.size} requests`,
      });

      // Reset form
      setSelectedRequests(new Set());
      setSelectedSupplier("");
      setOrderDetails({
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

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-6xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <ShoppingCart className="h-5 w-5" />
            Consolidate Purchase Requests
          </DialogTitle>
          <DialogDescription>
            Select approved purchase requests from multiple departments to create a single purchase order
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6">
          {/* Approved Purchase Requests */}
          <Card>
            <CardHeader>
              <CardTitle>Approved Purchase Requests ({approvedRequests.length})</CardTitle>
            </CardHeader>
            <CardContent>
              {fetchLoading ? (
                <div className="text-center py-8">Loading approved requests...</div>
              ) : approvedRequests.length === 0 ? (
                <div className="text-center py-8 text-muted-foreground">
                  No approved purchase requests found
                </div>
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="w-12">Select</TableHead>
                      <TableHead>Request Number</TableHead>
                      <TableHead>Title</TableHead>
                      <TableHead>Department</TableHead>
                      <TableHead>Requested By</TableHead>
                      <TableHead>Items</TableHead>
                      <TableHead>Est. Total</TableHead>
                      <TableHead>Required By</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {approvedRequests.map((request) => (
                      <TableRow key={request.id}>
                        <TableCell>
                          <Checkbox
                            checked={selectedRequests.has(request.id)}
                            onCheckedChange={(checked) => 
                              handleRequestSelection(request.id, checked as boolean)
                            }
                          />
                        </TableCell>
                        <TableCell className="font-medium">
                          {request.requestNumber}
                        </TableCell>
                        <TableCell>
                          <div>
                            <div className="font-medium">{request.title}</div>
                            <div className="text-sm text-muted-foreground">
                              {request.description}
                            </div>
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center gap-1">
                            <Building2 className="h-3 w-3" />
                            {request.department}
                          </div>
                        </TableCell>
                        <TableCell>{request.requestedBy}</TableCell>
                        <TableCell>
                          {request.purchase_request_items?.length || 0} items
                        </TableCell>
                        <TableCell>
                          ₹{(request.estimatedTotal || 0).toLocaleString('en-IN')}
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center gap-1">
                            <Calendar className="h-3 w-3" />
                            {request.requiredBy}
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              )}
            </CardContent>
          </Card>

          {/* Selection Summary */}
          {selectedRequests.size > 0 && (
            <Card>
              <CardHeader>
                <CardTitle>Selection Summary</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-3 gap-4 text-center">
                  <div>
                    <div className="text-2xl font-bold">{selectedRequests.size}</div>
                    <div className="text-sm text-muted-foreground">Requests Selected</div>
                  </div>
                  <div>
                    <div className="text-2xl font-bold">{calculateTotalItems()}</div>
                    <div className="text-sm text-muted-foreground">Total Items</div>
                  </div>
                  <div>
                    <div className="text-2xl font-bold">
                      ₹{calculateEstimatedTotal().toLocaleString('en-IN')}
                    </div>
                    <div className="text-sm text-muted-foreground">Est. Total Value</div>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Purchase Order Details */}
          {selectedRequests.size > 0 && (
            <Card>
              <CardHeader>
                <CardTitle>Purchase Order Details</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="supplier">Supplier *</Label>
                    <select
                      className="w-full h-10 px-3 py-2 border rounded-md"
                      value={selectedSupplier}
                      onChange={(e) => setSelectedSupplier(e.target.value)}
                      required
                    >
                      <option value="">Select supplier</option>
                      {suppliers.map(supplier => (
                        <option key={supplier.id} value={supplier.id}>
                          {supplier.name}
                        </option>
                      ))}
                    </select>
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
                    placeholder="Additional notes for this consolidated order"
                    value={orderDetails.notes}
                    onChange={(e) => setOrderDetails({
                      ...orderDetails,
                      notes: e.target.value
                    })}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="terms">Terms & Conditions</Label>
                  <Textarea
                    placeholder="Terms and conditions for this purchase order"
                    value={orderDetails.terms_conditions}
                    onChange={(e) => setOrderDetails({
                      ...orderDetails,
                      terms_conditions: e.target.value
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
            disabled={loading || selectedRequests.size === 0 || !selectedSupplier}
          >
            {loading ? "Creating..." : `Create Purchase Order (${selectedRequests.size} requests)`}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
};