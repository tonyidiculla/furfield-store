import { useState } from "react";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/shared/components/ui/dialog";
import { Button } from "@/shared/components/ui/button";
import { Input } from "@/shared/components/ui/input";
import { Label } from "@/shared/components/ui/label";
import { Textarea } from "@/shared/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/shared/components/ui/select";
import { Card, CardContent, CardHeader, CardTitle } from "@/shared/components/ui/card";
import { Plus, TrendingUp, TrendingDown } from "lucide-react";
import { useToast } from "@/shared/hooks/use-toast";

interface RevenueEntry {
  id: string;
  category: string;
  description: string;
  amount: number;
  date: string;
  source: string;
  notes: string;
  createdAt: string;
}

interface ExpenseEntry {
  id: string;
  category: string;
  description: string;
  amount: number;
  date: string;
  vendor: string;
  notes: string;
  createdAt: string;
}

interface RevenueFormData {
  category: string;
  description: string;
  amount: number;
  date: string;
  source: string;
  notes: string;
}

interface ExpenseFormData {
  category: string;
  description: string;
  amount: number;
  date: string;
  vendor: string;
  notes: string;
}

const CreateRevenueModal = ({ onRevenueCreated }: { onRevenueCreated: (revenue: RevenueEntry) => void }) => {
  const [open, setOpen] = useState(false);
  const [formData, setFormData] = useState<RevenueFormData>({
    category: "",
    description: "",
    amount: 0,
    date: new Date().toISOString().split('T')[0],
    source: "",
    notes: ""
  });
  const { toast } = useToast();

  const revenueCategories = [
    "Consultations",
    "Surgeries",
    "Vaccinations",
    "Dental Services",
    "Laboratory Tests",
    "Radiology",
    "Medications",
    "Emergency Services",
    "Boarding",
    "Grooming",
    "Pet Supplies",
    "Insurance Claims",
    "Other"
  ];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    const revenue: RevenueEntry = {
      id: `REV-${Date.now()}`,
      ...formData,
      createdAt: new Date().toISOString()
    };

    onRevenueCreated(revenue);
    toast({
      title: "Revenue Recorded",
      description: `Revenue entry ${revenue.id} has been recorded successfully.`,
    });
    
    setOpen(false);
    setFormData({
      category: "",
      description: "",
      amount: 0,
      date: new Date().toISOString().split('T')[0],
      source: "",
      notes: ""
    });
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="outline" size="sm">
          <Plus className="h-4 w-4 mr-2" />
          Add Revenue
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <TrendingUp className="h-5 w-5 text-success" />
            Record Revenue Entry
          </DialogTitle>
          <DialogDescription>
            Add a new revenue entry to track income
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Label htmlFor="category">Category *</Label>
              <Select value={formData.category} onValueChange={(value) => setFormData(prev => ({ ...prev, category: value }))} required>
                <SelectTrigger>
                  <SelectValue placeholder="Select category" />
                </SelectTrigger>
                <SelectContent>
                  {revenueCategories.map(category => (
                    <SelectItem key={category} value={category}>{category}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label htmlFor="amount">Amount *</Label>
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
          </div>

          <div>
            <Label htmlFor="description">Description *</Label>
            <Input
              id="description"
              value={formData.description}
              onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
              placeholder="Brief description of the revenue"
              required
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Label htmlFor="date">Date *</Label>
              <Input
                id="date"
                type="date"
                value={formData.date}
                onChange={(e) => setFormData(prev => ({ ...prev, date: e.target.value }))}
                required
              />
            </div>
            <div>
              <Label htmlFor="source">Source</Label>
              <Input
                id="source"
                value={formData.source}
                onChange={(e) => setFormData(prev => ({ ...prev, source: e.target.value }))}
                placeholder="Revenue source (client, insurance, etc.)"
              />
            </div>
          </div>

          <div>
            <Label htmlFor="notes">Notes</Label>
            <Textarea
              id="notes"
              value={formData.notes}
              onChange={(e) => setFormData(prev => ({ ...prev, notes: e.target.value }))}
              placeholder="Additional notes..."
              rows={3}
            />
          </div>

          <div className="flex justify-end gap-2">
            <Button type="button" variant="outline" onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <Button type="submit">
              Record Revenue
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
};

const CreateExpenseModal = ({ onExpenseCreated }: { onExpenseCreated: (expense: ExpenseEntry) => void }) => {
  const [open, setOpen] = useState(false);
  const [formData, setFormData] = useState<ExpenseFormData>({
    category: "",
    description: "",
    amount: 0,
    date: new Date().toISOString().split('T')[0],
    vendor: "",
    notes: ""
  });
  const { toast } = useToast();

  const expenseCategories = [
    "Medical Supplies",
    "Medications",
    "Equipment",
    "Laboratory Costs",
    "Utilities",
    "Rent/Lease",
    "Staff Salaries",
    "Insurance",
    "Marketing",
    "Office Supplies",
    "Maintenance",
    "Professional Services",
    "Training",
    "Other"
  ];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    const expense: ExpenseEntry = {
      id: `EXP-${Date.now()}`,
      ...formData,
      createdAt: new Date().toISOString()
    };

    onExpenseCreated(expense);
    toast({
      title: "Expense Recorded",
      description: `Expense entry ${expense.id} has been recorded successfully.`,
    });
    
    setOpen(false);
    setFormData({
      category: "",
      description: "",
      amount: 0,
      date: new Date().toISOString().split('T')[0],
      vendor: "",
      notes: ""
    });
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="outline" size="sm">
          <Plus className="h-4 w-4 mr-2" />
          Add Expense
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <TrendingDown className="h-5 w-5 text-destructive" />
            Record Expense Entry
          </DialogTitle>
          <DialogDescription>
            Add a new expense entry to track costs
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Label htmlFor="category">Category *</Label>
              <Select value={formData.category} onValueChange={(value) => setFormData(prev => ({ ...prev, category: value }))} required>
                <SelectTrigger>
                  <SelectValue placeholder="Select category" />
                </SelectTrigger>
                <SelectContent>
                  {expenseCategories.map(category => (
                    <SelectItem key={category} value={category}>{category}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label htmlFor="amount">Amount *</Label>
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
          </div>

          <div>
            <Label htmlFor="description">Description *</Label>
            <Input
              id="description"
              value={formData.description}
              onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
              placeholder="Brief description of the expense"
              required
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Label htmlFor="date">Date *</Label>
              <Input
                id="date"
                type="date"
                value={formData.date}
                onChange={(e) => setFormData(prev => ({ ...prev, date: e.target.value }))}
                required
              />
            </div>
            <div>
              <Label htmlFor="vendor">Vendor</Label>
              <Input
                id="vendor"
                value={formData.vendor}
                onChange={(e) => setFormData(prev => ({ ...prev, vendor: e.target.value }))}
                placeholder="Vendor or supplier name"
              />
            </div>
          </div>

          <div>
            <Label htmlFor="notes">Notes</Label>
            <Textarea
              id="notes"
              value={formData.notes}
              onChange={(e) => setFormData(prev => ({ ...prev, notes: e.target.value }))}
              placeholder="Additional notes..."
              rows={3}
            />
          </div>

          <div className="flex justify-end gap-2">
            <Button type="button" variant="outline" onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <Button type="submit">
              Record Expense
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
};

export { CreateRevenueModal, CreateExpenseModal };
export type { RevenueEntry, ExpenseEntry };