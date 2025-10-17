import React, { useState } from 'react';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/shared/components/ui/dialog";
import { Button } from "@/shared/components/ui/button";
import { Input } from "@/shared/components/ui/input";
import { Label } from "@/shared/components/ui/label";
import { Textarea } from "@/shared/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/shared/components/ui/select";
import { Card, CardContent, CardHeader, CardTitle } from "@/shared/components/ui/card";
import { Badge } from "@/shared/components/ui/badge";
import { Calendar } from "@/shared/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/shared/components/ui/popover";
import { format } from "date-fns";
import { cn } from "@/shared/lib/utils";
import { 
  Plus, 
  Trash2, 
  Calendar as CalendarIcon,
  Pill
} from "lucide-react";
import { CreatePrescriptionData, MedicationItem } from "@/shared/hooks/usePrescriptions";

interface CreatePrescriptionModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSubmit: (data: CreatePrescriptionData) => Promise<any>;
  selectedPatient?: {
    id: string;
    petName: string;
    patientSpecies: string;
  } | null;
}

const medicationRoutes = [
  { value: 'oral', label: 'Oral (PO)' },
  { value: 'injectable', label: 'Injectable (SQ/IM/IV)' },
  { value: 'topical', label: 'Topical' },
  { value: 'inhalation', label: 'Inhalation' },
  { value: 'other', label: 'Other' }
];

const frequencyOptions = [
  'Once daily (q24h)',
  'Twice daily (q12h)', 
  'Three times daily (q8h)',
  'Four times daily (q6h)',
  'Every other day',
  'Weekly',
  'As needed (PRN)',
  'As directed'
];

const CreatePrescriptionModal: React.FC<CreatePrescriptionModalProps> = ({
  open,
  onOpenChange,
  onSubmit,
  selectedPatient
}) => {
  const [loading, setLoading] = useState(false);
  const [prescriptionDate, setPrescriptionDate] = useState<Date>(new Date());
  const [prescriberName, setPrescriberName] = useState("Dr. Smith");
  const [medications, setMedications] = useState<MedicationItem[]>([{
    medication_name: "",
    dosage: "",
    route: 'oral',
    frequency: "",
    duration_days: 7,
    quantity_prescribed: 1,
    refills_allowed: 0,
    instructions: "",
    unit_price: 0
  }]);
  const [notes, setNotes] = useState("");

  const addMedication = () => {
    setMedications([...medications, {
      medication_name: "",
      dosage: "",
      route: 'oral',
      frequency: "",
      duration_days: 7,
      quantity_prescribed: 1,
      refills_allowed: 0,
      instructions: "",
      unit_price: 0
    }]);
  };

  const removeMedication = (index: number) => {
    setMedications(medications.filter((_, i) => i !== index));
  };

  const updateMedication = (index: number, field: keyof MedicationItem, value: any) => {
    const updated = [...medications];
    updated[index] = { ...updated[index], [field]: value };
    setMedications(updated);
  };

  const handleSubmit = async () => {
    if (!selectedPatient) return;

    const validMedications = medications.filter(med => med.medication_name.trim() && med.dosage.trim());
    
    if (validMedications.length === 0) {
      return;
    }

    setLoading(true);
    try {
      await onSubmit({
        pet_id: selectedPatient.id,
        patient_name: selectedPatient.petName,
        patient_species: selectedPatient.patientSpecies,
        prescriber_name: prescriberName,
        prescription_date: format(prescriptionDate, 'yyyy-MM-dd'),
        medications: validMedications,
        notes
      });
      
      // Reset form
      setMedications([{
        medication_name: "",
        dosage: "",
        route: 'oral',
        frequency: "",
        duration_days: 7,
        quantity_prescribed: 1,
        refills_allowed: 0,
        instructions: "",
        unit_price: 0
      }]);
      setNotes("");
      onOpenChange(false);
    } catch (error) {
      console.error('Error creating prescription:', error);
    } finally {
      setLoading(false);
    }
  };

  const totalAmount = medications.reduce((sum, med) => 
    sum + ((med.unit_price || 0) * med.quantity_prescribed), 0
  );

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Pill className="h-5 w-5" />
            Create New Prescription
          </DialogTitle>
          <DialogDescription>
            Create a new prescription for {selectedPatient?.petName || 'selected patient'}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6">
          {/* Patient and Prescription Info */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="space-y-2">
              <Label>Patient</Label>
              <div className="p-2 bg-muted rounded-md">
                <div className="font-medium">{selectedPatient?.petName}</div>
                <div className="text-sm text-muted-foreground">{selectedPatient?.patientSpecies}</div>
              </div>
            </div>

            <div className="space-y-2">
              <Label>Prescription Date</Label>
              <Popover>
                <PopoverTrigger asChild>
                  <Button variant="outline" className={cn("w-full justify-start text-left font-normal", !prescriptionDate && "text-muted-foreground")}>
                    <CalendarIcon className="mr-2 h-4 w-4" />
                    {prescriptionDate ? format(prescriptionDate, "PPP") : "Select date"}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0">
                  <Calendar
                    mode="single"
                    selected={prescriptionDate}
                    onSelect={(date) => date && setPrescriptionDate(date)}
                    initialFocus
                  />
                </PopoverContent>
              </Popover>
            </div>

            <div className="space-y-2">
              <Label htmlFor="prescriber">Prescriber</Label>
              <Input
                id="prescriber"
                value={prescriberName}
                onChange={(e) => setPrescriberName(e.target.value)}
                placeholder="Dr. Name"
              />
            </div>
          </div>

          {/* Medications */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-semibold">Medications</h3>
              <Button onClick={addMedication} size="sm">
                <Plus className="h-4 w-4 mr-2" />
                Add Medication
              </Button>
            </div>

            {medications.map((medication, index) => (
              <Card key={index}>
                <CardHeader className="pb-4">
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-base">Medication {index + 1}</CardTitle>
                    {medications.length > 1 && (
                      <Button 
                        variant="destructive" 
                        size="sm"
                        onClick={() => removeMedication(index)}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    )}
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label>Medication Name *</Label>
                      <Input
                        value={medication.medication_name}
                        onChange={(e) => updateMedication(index, 'medication_name', e.target.value)}
                        placeholder="Enter medication name"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>Dosage *</Label>
                      <Input
                        value={medication.dosage}
                        onChange={(e) => updateMedication(index, 'dosage', e.target.value)}
                        placeholder="e.g., 250mg, 1 tablet"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div className="space-y-2">
                      <Label>Route</Label>
                      <Select value={medication.route} onValueChange={(value) => updateMedication(index, 'route', value)}>
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {medicationRoutes.map((route) => (
                            <SelectItem key={route.value} value={route.value}>
                              {route.label}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-2">
                      <Label>Frequency</Label>
                      <Select value={medication.frequency} onValueChange={(value) => updateMedication(index, 'frequency', value)}>
                        <SelectTrigger>
                          <SelectValue placeholder="Select frequency" />
                        </SelectTrigger>
                        <SelectContent>
                          {frequencyOptions.map((freq) => (
                            <SelectItem key={freq} value={freq}>
                              {freq}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-2">
                      <Label>Duration (days)</Label>
                      <Input
                        type="number"
                        value={medication.duration_days}
                        onChange={(e) => updateMedication(index, 'duration_days', parseInt(e.target.value) || 0)}
                        min="1"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div className="space-y-2">
                      <Label>Quantity</Label>
                      <Input
                        type="number"
                        value={medication.quantity_prescribed}
                        onChange={(e) => updateMedication(index, 'quantity_prescribed', parseInt(e.target.value) || 0)}
                        min="1"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>Refills</Label>
                      <Input
                        type="number"
                        value={medication.refills_allowed}
                        onChange={(e) => updateMedication(index, 'refills_allowed', parseInt(e.target.value) || 0)}
                        min="0"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>Unit Price</Label>
                      <Input
                        type="number"
                        step="0.01"
                        value={medication.unit_price}
                        onChange={(e) => updateMedication(index, 'unit_price', parseFloat(e.target.value) || 0)}
                        min="0"
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label>Instructions</Label>
                    <Textarea
                      value={medication.instructions}
                      onChange={(e) => updateMedication(index, 'instructions', e.target.value)}
                      placeholder="Special instructions for this medication"
                      rows={2}
                    />
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          {/* Additional Notes */}
          <div className="space-y-2">
            <Label>Additional Notes</Label>
            <Textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Any additional notes or instructions"
              rows={3}
            />
          </div>

          {/* Total */}
          {totalAmount > 0 && (
            <div className="flex justify-end">
              <Badge variant="secondary" className="text-lg px-4 py-2">
                Total: ${totalAmount.toFixed(2)}
              </Badge>
            </div>
          )}
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button 
            onClick={handleSubmit} 
            disabled={loading || !selectedPatient || medications.every(med => !med.medication_name.trim())}
          >
            {loading ? "Creating..." : "Create Prescription"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default CreatePrescriptionModal;