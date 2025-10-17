import { useState, useEffect } from "react";
import { Button } from "@/shared/components/ui/button";
import { Input } from "@/shared/components/ui/input";
import { Label } from "@/shared/components/ui/label";
import { Textarea } from "@/shared/components/ui/textarea";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/shared/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/shared/components/ui/select";
import { Card, CardContent, CardHeader, CardTitle } from "@/shared/components/ui/card";
import { useToast } from "@/shared/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { useEntity } from "@/contexts/EntityContext";
import { useBillingInvoices } from "@/shared/hooks/useBillingInvoices";
import { formatCurrency } from "@/shared/lib/currency";
import { DollarSign, CreditCard, Plus } from "lucide-react";

interface Payment {
  id: string;
  invoiceId: string;
  clientName: string;
  petName: string;
  amount: number;
  paymentMethod: "cash" | "credit_card" | "debit_card" | "check" | "bank_transfer" | "insurance";
  paymentDate: string;
  reference: string;
  notes: string;
  status: "completed" | "pending" | "failed" | "refunded";
  createdAt: string;
}

interface PaymentFormData {
  invoiceId: string;
  clientName: string;
  petName: string;
  amount: number;
  paymentMethod: "cash" | "credit_card" | "debit_card" | "check" | "bank_transfer" | "insurance";
  paymentDate: string;
  reference: string;
  notes: string;
}

const CreatePaymentModal = ({ onPaymentCreated }: { onPaymentCreated: (payment: Payment) => void }) => {
  const [open, setOpen] = useState(false);
  const { selectedEntityId } = useEntity();
  const { invoices, loading: invoicesLoading } = useBillingInvoices(selectedEntityId || undefined);
  const [formData, setFormData] = useState<PaymentFormData>({
    invoiceId: "",
    clientName: "",
    petName: "",
    amount: 0,
    paymentMethod: "cash",
    paymentDate: new Date().toISOString().split('T')[0],
    reference: "",
    notes: ""
  });
  const { toast } = useToast();

  const paymentMethods = [
    { value: "cash", label: "Cash" },
    { value: "credit_card", label: "Credit Card" },
    { value: "debit_card", label: "Debit Card" },
    { value: "check", label: "Check" },
    { value: "bank_transfer", label: "Bank Transfer" },
    { value: "insurance", label: "Insurance" }
  ];

  const handleInvoiceSelect = (invoiceId: string) => {
    const invoice = invoices.find(inv => inv.id === invoiceId);
    if (invoice) {
      setFormData(prev => ({
        ...prev,
        invoiceId,
        clientName: invoice.patient_name,
        petName: invoice.patient_name, // In this case, patient_name is the pet name
        amount: invoice.total_amount
      }));
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    const payment: Payment = {
      id: `PAY-${Date.now()}`,
      ...formData,
      status: "completed",
      createdAt: new Date().toISOString()
    };

    onPaymentCreated(payment);
    toast({
      title: "Payment Recorded",
      description: `Payment ${payment.id} has been recorded successfully.`,
    });
    
    setOpen(false);
    // Reset form
    setFormData({
      invoiceId: "",
      clientName: "",
      petName: "",
      amount: 0,
      paymentMethod: "cash",
      paymentDate: new Date().toISOString().split('T')[0],
      reference: "",
      notes: ""
    });
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button className="mb-4">
          <Plus className="h-4 w-4 mr-2" />
          Record Payment
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <CreditCard className="h-5 w-5 text-primary" />
            Record New Payment
          </DialogTitle>
          <DialogDescription>
            Record a new payment received from a client
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Invoice Selection */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Invoice Information</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label htmlFor="invoiceId">Select Invoice *</Label>
                <Select value={formData.invoiceId} onValueChange={handleInvoiceSelect} required>
                  <SelectTrigger>
                    <SelectValue placeholder="Select an invoice" />
                  </SelectTrigger>
                  <SelectContent>
                    {invoices.map(invoice => (
                      <SelectItem key={invoice.id} value={invoice.id}>
                        {invoice.invoice_number} - {invoice.patient_name} - {formatCurrency(invoice.total_amount, { currency: 'USD', language: 'en' })}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="clientName">Client Name</Label>
                  <Input
                    id="clientName"
                    value={formData.clientName}
                    onChange={(e) => setFormData(prev => ({ ...prev, clientName: e.target.value }))}
                    readOnly
                    className="bg-muted"
                  />
                </div>
                <div>
                  <Label htmlFor="petName">Pet Name</Label>
                  <Input
                    id="petName"
                    value={formData.petName}
                    onChange={(e) => setFormData(prev => ({ ...prev, petName: e.target.value }))}
                    readOnly
                    className="bg-muted"
                  />
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Payment Details */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Payment Details</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="amount">Payment Amount *</Label>
                  <Input
                    id="amount"
                    type="number"
                    min="0"
                    step="0.01"
                    value={formData.amount}
                    onChange={(e) => setFormData(prev => ({ ...prev, amount: parseFloat(e.target.value) || 0 }))}
                    required
                  />
                </div>
                <div>
                  <Label htmlFor="paymentMethod">Payment Method *</Label>
                  <Select 
                    value={formData.paymentMethod} 
                    onValueChange={(value: any) => setFormData(prev => ({ ...prev, paymentMethod: value }))}
                    required
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select payment method" />
                    </SelectTrigger>
                    <SelectContent>
                      {paymentMethods.map(method => (
                        <SelectItem key={method.value} value={method.value}>
                          {method.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="paymentDate">Payment Date *</Label>
                  <Input
                    id="paymentDate"
                    type="date"
                    value={formData.paymentDate}
                    onChange={(e) => setFormData(prev => ({ ...prev, paymentDate: e.target.value }))}
                    required
                  />
                </div>
                <div>
                  <Label htmlFor="reference">Reference Number</Label>
                  <Input
                    id="reference"
                    value={formData.reference}
                    onChange={(e) => setFormData(prev => ({ ...prev, reference: e.target.value }))}
                    placeholder="Check #, Transaction ID, etc."
                  />
                </div>
              </div>

              <div>
                <Label htmlFor="notes">Notes</Label>
                <Textarea
                  id="notes"
                  value={formData.notes}
                  onChange={(e) => setFormData(prev => ({ ...prev, notes: e.target.value }))}
                  placeholder="Additional payment notes..."
                  rows={3}
                />
              </div>
            </CardContent>
          </Card>

          <div className="flex justify-end gap-2">
            <Button type="button" variant="outline" onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <Button type="submit">
              Record Payment
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
};

export default CreatePaymentModal;