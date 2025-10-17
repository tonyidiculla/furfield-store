import React from 'react';
import { Card, CardContent } from "@/shared/components/ui/card";
import { Separator } from "@/shared/components/ui/separator";
import { Badge } from "@/shared/components/ui/badge";
import { useEntity } from '@/contexts/EntityContext';
import { useHospitalBranding } from '@/shared/hooks/useHospitalBranding';
import { formatCurrency } from "@/shared/lib/currency";
import { useOrganizationSettings } from "@/shared/hooks/useOrganizationSettings";
import { CheckCircle } from "lucide-react";

interface Payment {
  id: string;
  invoiceId: string;
  clientName: string;
  clientEmail?: string;
  clientAddress?: string;
  petName: string;
  petSpecies?: string;
  amount: number;
  paymentMethod: string;
  paymentDate: string;
  reference: string;
  notes: string;
  status: string;
  services?: Array<{
    name: string;
    amount: number;
  }>;
}

interface ReceiptTemplateProps {
  payment: Payment;
  showActions?: boolean;
}

const ReceiptTemplate = ({ payment, showActions = false }: ReceiptTemplateProps) => {
  const { selectedEntityId } = useEntity();
  const { branding } = useHospitalBranding();
  const { currencyConfig } = useOrganizationSettings();

  const handlePrint = () => {
    window.print();
  };

  const handleDownload = () => {
    // In a real implementation, this would generate a PDF
    console.log('Downloading receipt:', payment.id);
  };

  const formatPaymentMethod = (method: string) => {
    return method.split('_').map(word => 
      word.charAt(0).toUpperCase() + word.slice(1)
    ).join(' ');
  };

  return (
    <div className="max-w-2xl mx-auto bg-white">
      {/* Print-specific styles */}
      <style>{`
        @media print {
          .no-print { display: none !important; }
          .print-page { 
            margin: 0; 
            box-shadow: none !important;
            border: none !important;
          }
        }
      `}</style>

      <Card className="print-page">
        <CardContent className="p-6">
          {/* Header with Logo */}
          <div className="text-center mb-6">
            {branding?.logo_url && (
              <div className="flex justify-center mb-4">
                <div className="w-16 h-16">
                  <img
                    src={branding.logo_url}
                    alt="Hospital Logo"
                    className="w-full h-full object-contain"
                  />
                </div>
              </div>
            )}
            <h1 className="text-2xl font-bold text-primary mb-2">
              {branding?.brand_name || "Veterinary Hospital"}
            </h1>
            <div className="text-sm text-muted-foreground space-y-1">
              <p>123 Hospital Street, City, State 12345</p>
              <p>Phone: (555) 123-4567 | Email: info@vethospital.com</p>
            </div>
          </div>

          <Separator className="mb-6" />

          {/* Receipt Header */}
          <div className="text-center mb-6">
            <div className="flex items-center justify-center gap-2 mb-2">
              <CheckCircle className="h-6 w-6 text-success" />
              <h2 className="text-xl font-bold text-success">PAYMENT RECEIPT</h2>
            </div>
            <Badge variant="outline" className="text-success border-success">
              {payment.status.toUpperCase()}
            </Badge>
          </div>

          {/* Receipt Details */}
          <div className="space-y-4 mb-6">
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div>
                <span className="font-medium text-muted-foreground">Receipt #:</span>
                <p className="font-mono">{payment.id}</p>
              </div>
              <div>
                <span className="font-medium text-muted-foreground">Invoice #:</span>
                <p className="font-mono">{payment.invoiceId}</p>
              </div>
              <div>
                <span className="font-medium text-muted-foreground">Payment Date:</span>
                <p>{new Date(payment.paymentDate).toLocaleString()}</p>
              </div>
              <div>
                <span className="font-medium text-muted-foreground">Payment Method:</span>
                <p>{formatPaymentMethod(payment.paymentMethod)}</p>
              </div>
            </div>

            {payment.reference && (
              <div className="text-sm">
                <span className="font-medium text-muted-foreground">Reference:</span>
                <p className="font-mono">{payment.reference}</p>
              </div>
            )}
          </div>

          <Separator className="mb-6" />

          {/* Customer & Pet Information */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
            <div>
              <h3 className="font-semibold mb-2">Customer Information</h3>
              <div className="text-sm space-y-1">
                <p className="font-medium">{payment.clientName}</p>
                {payment.clientEmail && <p>{payment.clientEmail}</p>}
                {payment.clientAddress && <p>{payment.clientAddress}</p>}
              </div>
            </div>
            <div>
              <h3 className="font-semibold mb-2">Patient Information</h3>
              <div className="text-sm space-y-1">
                <p><span className="font-medium">Pet Name:</span> {payment.petName}</p>
                {payment.petSpecies && (
                  <p><span className="font-medium">Species:</span> {payment.petSpecies}</p>
                )}
              </div>
            </div>
          </div>

          {/* Services (if provided) */}
          {payment.services && payment.services.length > 0 && (
            <div className="mb-6">
              <h3 className="font-semibold mb-3">Services Paid</h3>
              <div className="border rounded-lg overflow-hidden">
                <table className="w-full text-sm">
                  <thead className="bg-muted">
                    <tr>
                      <th className="text-left p-3 font-medium">Service</th>
                      <th className="text-right p-3 font-medium">Amount</th>
                    </tr>
                  </thead>
                  <tbody>
                    {payment.services.map((service, index) => (
                      <tr key={index} className={index % 2 === 0 ? 'bg-white' : 'bg-muted/20'}>
                        <td className="p-3">{service.name}</td>
                        <td className="p-3 text-right">{formatCurrency(service.amount, currencyConfig)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* Payment Amount */}
          <div className="bg-success/10 border border-success/20 rounded-lg p-4 mb-6">
            <div className="flex items-center justify-between">
              <span className="text-lg font-semibold">Amount Paid:</span>
              <span className="text-2xl font-bold text-success">
                {formatCurrency(payment.amount, currencyConfig)}
              </span>
            </div>
          </div>

          {/* Notes */}
          {payment.notes && (
            <div className="mb-6">
              <h3 className="font-semibold mb-2">Notes:</h3>
              <p className="text-sm text-muted-foreground bg-muted/30 p-3 rounded-lg">
                {payment.notes}
              </p>
            </div>
          )}

          {/* Footer */}
          <div className="text-center text-xs text-muted-foreground pt-4 border-t">
            <p className="mb-1">Thank you for your payment!</p>
            <p>Please retain this receipt for your records.</p>
            <p className="mt-2">For questions about this payment, please contact us at (555) 123-4567</p>
          </div>
        </CardContent>
      </Card>

      {/* Action Buttons (hidden in print) */}
      {showActions && (
        <div className="flex justify-center gap-4 mt-6 no-print">
          <button
            onClick={handlePrint}
            className="px-6 py-2 bg-primary text-primary-foreground rounded-md hover:bg-primary/90 transition-colors"
          >
            Print Receipt
          </button>
          <button
            onClick={handleDownload}
            className="px-6 py-2 bg-secondary text-secondary-foreground rounded-md hover:bg-secondary/90 transition-colors"
          >
            Download PDF
          </button>
        </div>
      )}
    </div>
  );
};

export default ReceiptTemplate;