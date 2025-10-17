import { useState } from "react";
import { Button } from "@/shared/components/ui/button";
import { Plus } from "lucide-react";
import { useToast } from "@/shared/hooks/use-toast";
import UnifiedForm from "@/shared/components/layouts/UnifiedForm";
import { paymentFormFields } from "@/shared/components/forms/configs/paymentFormConfig";
import { useEntity } from "@/contexts/EntityContext";
import { useBillingInvoices } from "@/shared/hooks/useBillingInvoices";
import { formatCurrency } from "@/shared/lib/currency";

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

interface CreatePaymentModalRefactoredProps {
  onPaymentCreated: (payment: Payment) => void;
}

const CreatePaymentModalRefactored = ({ onPaymentCreated }: CreatePaymentModalRefactoredProps) => {
  const [open, setOpen] = useState(false);
  const { selectedEntityId } = useEntity();
  const { invoices } = useBillingInvoices(selectedEntityId || undefined);
  const { toast } = useToast();

  // Update form fields with invoice options
  const formFieldsWithInvoices = paymentFormFields.map(section => {
    if (section.type === 'section' && section.title === 'Invoice Information') {
      return {
        ...section,
        fields: section.fields.map(field => {
          if (field.type === 'select' && field.key === 'invoiceId') {
            return {
              ...field,
              options: invoices.map(invoice => ({
                value: invoice.id,
                label: `${invoice.invoice_number} - ${invoice.patient_name} - ${formatCurrency(invoice.total_amount, { currency: 'USD', language: 'en' })}`
              }))
            };
          }
          return field;
        })
      };
    }
    return section;
  });

  const handleFieldChange = (data: Record<string, any>, isValid: boolean) => {
    // Handle invoice selection to auto-populate client data
    const invoiceId = data.invoiceId;
    if (invoiceId) {
      const invoice = invoices.find(inv => inv.id === invoiceId);
      if (invoice) {
        // Update the form data with invoice details
        return {
          ...data,
          clientName: invoice.patient_name,
          petName: invoice.patient_name,
          amount: invoice.total_amount
        };
      }
    }
    return data;
  };

  const handleSubmit = async (formData: any) => {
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
  };

  const defaultValues = {
    invoiceId: "",
    clientName: "",
    petName: "",
    amount: 0,
    paymentMethod: "cash",
    paymentDate: new Date().toISOString().split('T')[0],
    reference: "",
    notes: ""
  };

  return (
    <>
      <Button className="mb-4" onClick={() => setOpen(true)}>
        <Plus className="h-4 w-4 mr-2" />
        Record Payment
      </Button>
      <UnifiedForm
      title="Record New Payment"
      description="Record a new payment received from a client"
      fields={formFieldsWithInvoices}
      initialData={defaultValues}
      onSubmit={handleSubmit}
      onCancel={() => setOpen(false)}
      onChange={handleFieldChange}
      isModal={true}
      isOpen={open}
      onOpenChange={setOpen}
      actions={[
        {
          label: "Record Payment",
          onClick: handleSubmit,
          variant: "default",
          position: "primary",
          requiresValidation: true
        },
        {
          label: "Cancel",
          onClick: () => setOpen(false),
          variant: "outline",
          position: "secondary"
        }
      ]}
      />
    </>
  );
};

export default CreatePaymentModalRefactored;