import { useState } from "react";
import { Button } from "@/shared/components/ui/button";
import { Plus } from "lucide-react";
import { useToast } from "@/shared/hooks/use-toast";
import UnifiedForm from "@/shared/components/layouts/UnifiedForm";
import { invoiceFormFields } from "@/shared/components/forms/configs/invoiceFormConfig";

interface CreateInvoiceModalRefactoredProps {
  onInvoiceCreated: (invoice: any) => void;
}

const CreateInvoiceModalRefactored = ({ onInvoiceCreated }: CreateInvoiceModalRefactoredProps) => {
  const [open, setOpen] = useState(false);
  const { toast } = useToast();

  const calculateSubtotal = (items: any[]) => {
    return items?.reduce((sum, item) => sum + (item.total || 0), 0) || 0;
  };

  const calculateTotal = (formData: any) => {
    const subtotal = calculateSubtotal(formData.items || []);
    const discountAmount = (subtotal * (formData.discount || 0)) / 100;
    const taxableAmount = subtotal - discountAmount;
    const taxAmount = (taxableAmount * (formData.tax || 0)) / 100;
    return taxableAmount + taxAmount;
  };

  const handleSubmit = async (formData: any) => {
    const invoice = {
      id: `INV-${Date.now()}`,
      ...formData,
      items: formData.items || [],
      subtotal: calculateSubtotal(formData.items || []),
      total: calculateTotal(formData),
      status: "draft",
      createdAt: new Date().toISOString()
    };

    onInvoiceCreated(invoice);
    toast({
      title: "Invoice Created",
      description: `Invoice ${invoice.id} has been created successfully.`,
    });
    
    setOpen(false);
  };

  const defaultValues = {
    clientName: "",
    clientEmail: "",
    petName: "",
    petSpecies: "",
    invoiceDate: new Date().toISOString().split('T')[0],
    dueDate: "",
    notes: "",
    discount: 0,
    tax: 8.5
  };

  return (
    <>
      <Button className="mb-4" onClick={() => setOpen(true)}>
        <Plus className="h-4 w-4 mr-2" />
        Create Invoice
      </Button>
      <UnifiedForm
        title="Create New Invoice"
        description="Create a new invoice for veterinary services"
        fields={invoiceFormFields}
        initialData={defaultValues}
        onSubmit={handleSubmit}
        onCancel={() => setOpen(false)}
        isModal={true}
        isOpen={open}
        onOpenChange={setOpen}
      />
    </>
  );
};

export default CreateInvoiceModalRefactored;