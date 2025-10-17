import { useState } from "react";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/shared/components/ui/dialog";
import { Button } from "@/shared/components/ui/button";
import { Input } from "@/shared/components/ui/input";
import { Label } from "@/shared/components/ui/label";
import { Textarea } from "@/shared/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/shared/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/shared/components/ui/table";
import { Badge } from "@/shared/components/ui/badge";
import { Checkbox } from "@/shared/components/ui/checkbox";
import { FileText, Plus, Trash2, Calculator } from "lucide-react";
import { useToast } from "@/shared/hooks/use-toast";

interface Service {
  id: string;
  name: string;
  description: string;
  price: number;
  category: string;
}

interface InvoiceItem {
  serviceId: string;
  serviceName: string;
  quantity: number;
  unitPrice: number;
  totalPrice: number;
}

interface InvoiceModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (invoiceData: any) => void;
  appointment: any;
}

const InvoiceModal = ({ isOpen, onClose, onSubmit, appointment }: InvoiceModalProps) => {
  const [activeTab, setActiveTab] = useState("services");
  const [selectedServices, setSelectedServices] = useState<InvoiceItem[]>([]);
  const [notes, setNotes] = useState("");
  const [discount, setDiscount] = useState(0);
  const { toast } = useToast();

  // Sample services catalog
  const servicesCatalog: Service[] = [
    {
      id: "1",
      name: "General Consultation",
      description: "Complete physical examination and consultation",
      price: 150,
      category: "Consultation"
    },
    {
      id: "2",
      name: "Vaccination",
      description: "Annual vaccination including rabies, DHPP",
      price: 85,
      category: "Preventive"
    },
    {
      id: "3",
      name: "Dental Cleaning",
      description: "Professional dental cleaning and examination",
      price: 250,
      category: "Dental"
    },
    {
      id: "4",
      name: "Blood Test - Complete Panel",
      description: "Comprehensive blood work including CBC and chemistry",
      price: 120,
      category: "Diagnostics"
    },
    {
      id: "5",
      name: "X-Ray (2 views)",
      description: "Digital radiography - 2 views",
      price: 180,
      category: "Diagnostics"
    },
    {
      id: "6",
      name: "Microchip Implantation",
      description: "Pet identification microchip insertion",
      price: 45,
      category: "Procedures"
    },
    {
      id: "7",
      name: "Wound Care/Bandaging",
      description: "Wound cleaning, treatment and bandaging",
      price: 75,
      category: "Treatment"
    },
    {
      id: "8",
      name: "Nail Trimming",
      description: "Professional nail trimming service",
      price: 25,
      category: "Grooming"
    }
  ];

  const categories = [...new Set(servicesCatalog.map(s => s.category))];

  const handleServiceToggle = (service: Service, checked: boolean) => {
    if (checked) {
      const newItem: InvoiceItem = {
        serviceId: service.id,
        serviceName: service.name,
        quantity: 1,
        unitPrice: service.price,
        totalPrice: service.price
      };
      setSelectedServices(prev => [...prev, newItem]);
    } else {
      setSelectedServices(prev => prev.filter(item => item.serviceId !== service.id));
    }
  };

  const updateQuantity = (serviceId: string, quantity: number) => {
    if (quantity < 1) return;
    setSelectedServices(prev => 
      prev.map(item => 
        item.serviceId === serviceId 
          ? { ...item, quantity, totalPrice: item.unitPrice * quantity }
          : item
      )
    );
  };

  const removeService = (serviceId: string) => {
    setSelectedServices(prev => prev.filter(item => item.serviceId !== serviceId));
  };

  const calculateSubtotal = () => {
    return selectedServices.reduce((sum, item) => sum + item.totalPrice, 0);
  };

  const calculateTotal = () => {
    const subtotal = calculateSubtotal();
    const discountAmount = subtotal * (discount / 100);
    return subtotal - discountAmount;
  };

  const handleSubmit = () => {
    if (selectedServices.length === 0) {
      toast({
        title: "Error",
        description: "Please select at least one service",
        variant: "destructive",
      });
      return;
    }

    const invoiceData = {
      appointmentId: appointment.id,
      patientName: appointment.petName,
      ownerName: appointment.ownerName,
      services: selectedServices,
      subtotal: calculateSubtotal(),
      discount: discount,
      discountAmount: calculateSubtotal() * (discount / 100),
      total: calculateTotal(),
      notes: notes,
      invoiceDate: new Date().toISOString(),
      invoiceNumber: `INV-${Date.now()}`
    };

    onSubmit(invoiceData);
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-6xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <FileText className="h-5 w-5" />
            Generate Invoice - Checkout Process
          </DialogTitle>
          <DialogDescription>
            <div className="space-y-1">
              <div>Generate invoice for {appointment?.petName} ({appointment?.ownerName})</div>
              <div className="text-xs px-2 py-1 bg-blue-100 text-blue-800 rounded-full inline-block">
                🚀 Invoice Generator Activated for Checkout
              </div>
            </div>
          </DialogDescription>
        </DialogHeader>

        <div className="grid gap-6 lg:grid-cols-2">
          {/* Left Column - Services Catalog */}
          <div className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Services Catalog</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {categories.map(category => (
                  <div key={category} className="space-y-2">
                    <h4 className="font-medium text-sm text-muted-foreground uppercase tracking-wide">
                      {category}
                    </h4>
                    <div className="space-y-2">
                      {servicesCatalog
                        .filter(service => service.category === category)
                        .map(service => (
                          <div key={service.id} className="flex items-start space-x-3 p-3 border rounded-lg">
                            <Checkbox
                              checked={selectedServices.some(item => item.serviceId === service.id)}
                              onCheckedChange={(checked) => handleServiceToggle(service, checked as boolean)}
                            />
                            <div className="flex-1 min-w-0">
                              <div className="flex items-center justify-between">
                                <h5 className="font-medium text-sm">{service.name}</h5>
                                <Badge variant="outline" className="text-xs">
                                  ${service.price}
                                </Badge>
                              </div>
                              <p className="text-xs text-muted-foreground mt-1">
                                {service.description}
                              </p>
                            </div>
                          </div>
                        ))}
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>
          </div>

          {/* Right Column - Invoice Summary */}
          <div className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Calculator className="h-4 w-4" />
                  Invoice Summary
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {selectedServices.length > 0 ? (
                  <>
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Service</TableHead>
                          <TableHead className="w-20">Qty</TableHead>
                          <TableHead className="w-24">Price</TableHead>
                          <TableHead className="w-24">Total</TableHead>
                          <TableHead className="w-10"></TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {selectedServices.map(item => (
                          <TableRow key={item.serviceId}>
                            <TableCell className="font-medium text-sm">
                              {item.serviceName}
                            </TableCell>
                            <TableCell>
                              <Input
                                type="number"
                                min="1"
                                value={item.quantity}
                                onChange={(e) => updateQuantity(item.serviceId, parseInt(e.target.value) || 1)}
                                className="w-16 h-8 text-xs"
                              />
                            </TableCell>
                            <TableCell className="text-sm">
                              ${item.unitPrice}
                            </TableCell>
                            <TableCell className="font-medium text-sm">
                              ${item.totalPrice}
                            </TableCell>
                            <TableCell>
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => removeService(item.serviceId)}
                                className="h-6 w-6 p-0"
                              >
                                <Trash2 className="h-3 w-3" />
                              </Button>
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>

                    <div className="space-y-3 pt-4 border-t">
                      <div className="flex items-center gap-2">
                        <Label htmlFor="discount" className="text-sm">Discount %:</Label>
                        <Input
                          id="discount"
                          type="number"
                          min="0"
                          max="100"
                          value={discount}
                          onChange={(e) => setDiscount(parseFloat(e.target.value) || 0)}
                          className="w-20 h-8"
                        />
                      </div>

                      <div className="space-y-2 text-sm">
                        <div className="flex justify-between">
                          <span>Subtotal:</span>
                          <span>${calculateSubtotal().toFixed(2)}</span>
                        </div>
                        {discount > 0 && (
                          <div className="flex justify-between text-red-600">
                            <span>Discount ({discount}%):</span>
                            <span>-${(calculateSubtotal() * (discount / 100)).toFixed(2)}</span>
                          </div>
                        )}
                        <div className="flex justify-between font-medium text-lg border-t pt-2">
                          <span>Total:</span>
                          <span>${calculateTotal().toFixed(2)}</span>
                        </div>
                      </div>
                    </div>
                  </>
                ) : (
                  <div className="text-center py-8 text-muted-foreground">
                    <FileText className="h-8 w-8 mx-auto mb-2 opacity-50" />
                    <p>Select services to create invoice</p>
                  </div>
                )}

                <div className="space-y-2">
                  <Label htmlFor="notes">Notes (Optional)</Label>
                  <Textarea
                    id="notes"
                    placeholder="Additional notes or comments..."
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    className="min-h-[80px]"
                  />
                </div>
              </CardContent>
            </Card>

            <div className="flex gap-3 justify-end">
              <Button variant="outline" onClick={onClose}>
                Cancel
              </Button>
              <Button 
                onClick={handleSubmit}
                disabled={selectedServices.length === 0}
              >
                Generate Invoice & Proceed to Payment
              </Button>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default InvoiceModal;