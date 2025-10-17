import { useState } from "react";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/shared/components/ui/dialog";
import { Button } from "@/shared/components/ui/button";
import { Input } from "@/shared/components/ui/input";
import { Label } from "@/shared/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/shared/components/ui/select";
import { Card, CardContent, CardHeader, CardTitle } from "@/shared/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/shared/components/ui/table";
import { Badge } from "@/shared/components/ui/badge";
import { CreditCard, DollarSign, Receipt } from "lucide-react";
import { useToast } from "@/shared/hooks/use-toast";

interface PaymentCollectionModalProps {
  isOpen: boolean;
  onClose: () => void;
  onPaymentComplete: (paymentData: any) => void;
  invoiceData: any;
}

const PaymentCollectionModal = ({ isOpen, onClose, onPaymentComplete, invoiceData }: PaymentCollectionModalProps) => {
  const [paymentMethod, setPaymentMethod] = useState("");
  const [amountReceived, setAmountReceived] = useState(invoiceData?.total || 0);
  const [cardNumber, setCardNumber] = useState("");
  const [expiryDate, setExpiryDate] = useState("");
  const [cvv, setCvv] = useState("");
  const [cardHolderName, setCardHolderName] = useState("");
  const [transactionId, setTransactionId] = useState("");
  const [processing, setProcessing] = useState(false);
  const { toast } = useToast();

  const paymentMethods = [
    { value: "cash", label: "Cash" },
    { value: "credit_card", label: "Credit Card" },
    { value: "debit_card", label: "Debit Card" },
    { value: "upi", label: "UPI" },
    { value: "bank_transfer", label: "Bank Transfer" },
    { value: "check", label: "Check" }
  ];

  const calculateChange = () => {
    return Math.max(0, amountReceived - (invoiceData?.total || 0));
  };

  const handlePaymentSubmit = async () => {
    if (!paymentMethod) {
      toast({
        title: "Error",
        description: "Please select a payment method",
        variant: "destructive",
      });
      return;
    }

    if (amountReceived < (invoiceData?.total || 0)) {
      toast({
        title: "Error",
        description: "Amount received cannot be less than total amount",
        variant: "destructive",
      });
      return;
    }

    if ((paymentMethod === "credit_card" || paymentMethod === "debit_card") && (!cardNumber || !expiryDate || !cvv)) {
      toast({
        title: "Error",
        description: "Please fill in all card details",
        variant: "destructive",
      });
      return;
    }

    setProcessing(true);

    try {
      // Simulate payment processing
      await new Promise(resolve => setTimeout(resolve, 2000));

      const paymentData = {
        invoiceId: invoiceData?.invoiceNumber,
        appointmentId: invoiceData?.appointmentId,
        paymentMethod,
        amountReceived,
        totalAmount: invoiceData?.total || 0,
        changeGiven: calculateChange(),
        transactionId: transactionId || `TXN-${Date.now()}`,
        paymentDate: new Date().toISOString(),
        status: "completed",
        cardDetails: (paymentMethod === "credit_card" || paymentMethod === "debit_card") ? {
          cardNumber: `****-****-****-${cardNumber.slice(-4)}`,
          cardHolderName,
          expiryDate
        } : null
      };

      onPaymentComplete({
        invoice: invoiceData,
        payment: paymentData
      });

      toast({
        title: "Payment Successful",
        description: `Payment of $${amountReceived} received successfully`,
      });

    } catch (error) {
      toast({
        title: "Payment Failed",
        description: "There was an error processing the payment",
        variant: "destructive",
      });
    } finally {
      setProcessing(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <CreditCard className="h-5 w-5" />
            Collect Payment
          </DialogTitle>
          <DialogDescription>
            Process payment for Invoice #{invoiceData?.invoiceNumber}
          </DialogDescription>
        </DialogHeader>

        <div className="grid gap-6 lg:grid-cols-2">
          {/* Left Column - Invoice Summary */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Receipt className="h-4 w-4" />
                Invoice Summary
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="font-medium">Patient:</span>
                  <span>{invoiceData?.patientName}</span>
                </div>
                <div className="flex justify-between">
                  <span className="font-medium">Owner:</span>
                  <span>{invoiceData?.ownerName}</span>
                </div>
                <div className="flex justify-between">
                  <span className="font-medium">Invoice #:</span>
                  <span>{invoiceData?.invoiceNumber}</span>
                </div>
              </div>

              <div className="border-t pt-4">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Service</TableHead>
                      <TableHead className="w-16">Qty</TableHead>
                      <TableHead className="w-20">Total</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {invoiceData?.services?.map((service: any, index: number) => (
                      <TableRow key={index}>
                        <TableCell className="text-sm">{service.serviceName}</TableCell>
                        <TableCell className="text-sm">{service.quantity}</TableCell>
                        <TableCell className="text-sm font-medium">${service.totalPrice}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>

              <div className="space-y-2 pt-4 border-t">
                <div className="flex justify-between text-sm">
                  <span>Subtotal:</span>
                  <span>${invoiceData?.subtotal?.toFixed(2)}</span>
                </div>
                {invoiceData?.discount > 0 && (
                  <div className="flex justify-between text-sm text-red-600">
                    <span>Discount ({invoiceData.discount}%):</span>
                    <span>-${invoiceData?.discountAmount?.toFixed(2)}</span>
                  </div>
                )}
                <div className="flex justify-between font-medium text-lg border-t pt-2">
                  <span>Total Amount:</span>
                  <span className="text-green-600">${invoiceData?.total?.toFixed(2)}</span>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Right Column - Payment Details */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <DollarSign className="h-4 w-4" />
                Payment Details
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="payment-method">Payment Method</Label>
                <Select value={paymentMethod} onValueChange={setPaymentMethod}>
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

              <div className="space-y-2">
                <Label htmlFor="amount-received">Amount Received</Label>
                <Input
                  id="amount-received"
                  type="number"
                  step="0.01"
                  min={invoiceData?.total}
                  value={amountReceived}
                  onChange={(e) => setAmountReceived(parseFloat(e.target.value) || 0)}
                />
              </div>

              {calculateChange() > 0 && (
                <div className="p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
                  <div className="flex justify-between items-center">
                    <span className="font-medium text-yellow-800">Change to Return:</span>
                    <span className="font-bold text-yellow-800">${calculateChange().toFixed(2)}</span>
                  </div>
                </div>
              )}

              {(paymentMethod === "credit_card" || paymentMethod === "debit_card") && (
                <div className="space-y-4 p-4 border rounded-lg bg-muted/20">
                  <h4 className="font-medium text-sm">Card Details</h4>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="col-span-2 space-y-2">
                      <Label htmlFor="card-holder">Card Holder Name</Label>
                      <Input
                        id="card-holder"
                        value={cardHolderName}
                        onChange={(e) => setCardHolderName(e.target.value)}
                        placeholder="John Doe"
                      />
                    </div>
                    <div className="col-span-2 space-y-2">
                      <Label htmlFor="card-number">Card Number</Label>
                      <Input
                        id="card-number"
                        value={cardNumber}
                        onChange={(e) => setCardNumber(e.target.value)}
                        placeholder="1234 5678 9012 3456"
                        maxLength={19}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="expiry">Expiry Date</Label>
                      <Input
                        id="expiry"
                        value={expiryDate}
                        onChange={(e) => setExpiryDate(e.target.value)}
                        placeholder="MM/YY"
                        maxLength={5}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="cvv">CVV</Label>
                      <Input
                        id="cvv"
                        value={cvv}
                        onChange={(e) => setCvv(e.target.value)}
                        placeholder="123"
                        maxLength={4}
                      />
                    </div>
                  </div>
                </div>
              )}

              {(paymentMethod === "upi" || paymentMethod === "bank_transfer") && (
                <div className="space-y-2">
                  <Label htmlFor="transaction-id">Transaction ID (Optional)</Label>
                  <Input
                    id="transaction-id"
                    value={transactionId}
                    onChange={(e) => setTransactionId(e.target.value)}
                    placeholder="TXN123456789"
                  />
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        <div className="flex gap-3 justify-end pt-4 border-t">
          <Button variant="outline" onClick={onClose} disabled={processing}>
            Cancel
          </Button>
          <Button 
            onClick={handlePaymentSubmit}
            disabled={!paymentMethod || processing}
            className="min-w-[120px]"
          >
            {processing ? "Processing..." : "Complete Payment"}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default PaymentCollectionModal;