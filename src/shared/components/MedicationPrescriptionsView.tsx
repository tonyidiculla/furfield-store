import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/shared/components/ui/card";
import { Button } from "@/shared/components/ui/button";
import { Input } from "@/shared/components/ui/input";
import { Badge } from "@/shared/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/shared/components/ui/table";
import { 
  Search, 
  Plus, 
  Pill, 
  Eye,
  Edit,
  AlertTriangle,
  Clock,
  CheckCircle,
  XCircle,
  Calendar,
  Trash2
} from "lucide-react";
import { useState } from "react";
import { usePrescriptions } from "@/shared/hooks/usePrescriptions";
// // import CreatePrescriptionModal from "./modals/CreatePrescriptionModal";
import { format } from "date-fns";

interface MedicationPrescriptionsViewProps {
  selectedPatient?: {
    id: string;
    petName: string;
    ownerName: string;
    patientSpecies: string;
    patientBreed?: string;
  } | null;
  medicalHistory?: any[];
}

const MedicationPrescriptionsView = ({ selectedPatient, medicalHistory }: MedicationPrescriptionsViewProps) => {
  const [searchQuery, setSearchQuery] = useState("");
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const { prescriptions, loading, createPrescription, updatePrescriptionStatus, deletePrescription, parseMedicationsFromNotes } = usePrescriptions();

  // Convert medical history prescriptions to prescription format for display
  const convertedPrescriptions = medicalHistory ? medicalHistory.flatMap((record, recordIndex) => 
    record.prescriptions?.map((prescription: any, prescIndex: number) => {
      const medications = parseMedicationsFromNotes(prescription.instructions || `${prescription.medication} - ${prescription.dosage}`);
      return {
        id: `legacy-${recordIndex}-${prescIndex}`,
        pet_id: selectedPatient?.id || '',
        patient_name: selectedPatient?.petName || 'Unknown',
        patient_species: selectedPatient?.patientSpecies || 'Unknown',
        prescribed_by: 'Dr. Smith',
        prescription_date: record.date,
        status: 'completed' as const,
        total_amount: 0,
        notes: prescription.instructions,
        created_at: record.date,
        updated_at: record.date,
        medications: medications
      };
    }) || []
  ) : [];

  // Combine actual prescriptions with converted legacy data
  const allPrescriptions = [
    ...prescriptions.map(p => ({
      ...p,
      patient_name: selectedPatient?.petName || 'Unknown Patient',
      patient_species: selectedPatient?.patientSpecies || 'Unknown',
      medications: parseMedicationsFromNotes(p.notes)
    })),
    ...convertedPrescriptions
  ];

  const filteredPrescriptions = allPrescriptions.filter(prescription => {
    if (!searchQuery) return true;
    const searchTerm = searchQuery.toLowerCase();
    
    return prescription.patient_name.toLowerCase().includes(searchTerm) ||
           prescription.notes.toLowerCase().includes(searchTerm) ||
           prescription.medications.some(med => 
             med.medication_name.toLowerCase().includes(searchTerm)
           );
  });

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pending': return 'bg-yellow-100 text-yellow-800';
      case 'completed': return 'bg-green-100 text-green-800';
      case 'cancelled': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'pending': return <Clock className="h-4 w-4" />;
      case 'completed': return <CheckCircle className="h-4 w-4" />;
      case 'cancelled': return <XCircle className="h-4 w-4" />;
      default: return <AlertTriangle className="h-4 w-4" />;
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold text-foreground">
            {selectedPatient ? `Medications - ${selectedPatient.petName}` : "Medication Prescriptions"}
          </h2>
          <p className="text-muted-foreground">
            {selectedPatient 
              ? `Medication management for ${selectedPatient.petName} (${selectedPatient.patientSpecies})`
              : "Manage patient medication prescriptions and tracking"
            }
          </p>
        </div>
        <Button onClick={() => setIsCreateModalOpen(true)} disabled={!selectedPatient}>
          <Plus className="h-4 w-4 mr-2" />
          New Prescription
        </Button>
      </div>

      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>Prescription Records</CardTitle>
              <CardDescription>
                {filteredPrescriptions.length} prescriptions found
              </CardDescription>
            </div>
            <div className="relative max-w-sm">
              <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search prescriptions..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-8"
              />
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="text-center py-4">Loading prescriptions...</div>
          ) : filteredPrescriptions.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              <Pill className="h-12 w-12 mx-auto mb-4 opacity-50" />
              <h3 className="text-lg font-medium mb-2">No prescriptions found</h3>
              <p>No prescriptions have been created yet.</p>
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Patient</TableHead>
                  <TableHead>Medications</TableHead>
                  <TableHead>Date</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Total</TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredPrescriptions.map((prescription) => (
                  <TableRow key={prescription.id}>
                    <TableCell>
                      <div className="font-medium">{prescription.patient_name}</div>
                      <div className="text-sm text-muted-foreground">{prescription.patient_species}</div>
                    </TableCell>
                    <TableCell>
                      <div className="space-y-1">
                        {prescription.medications.slice(0, 2).map((med, index) => (
                          <div key={index} className="text-sm">
                            <span className="font-medium">{med.medication_name}</span>
                            <span className="text-muted-foreground"> - {med.dosage}</span>
                          </div>
                        ))}
                        {prescription.medications.length > 2 && (
                          <div className="text-xs text-muted-foreground">
                            +{prescription.medications.length - 2} more
                          </div>
                        )}
                      </div>
                    </TableCell>
                    <TableCell className="text-sm">
                      {format(new Date(prescription.prescription_date), 'MMM dd, yyyy')}
                    </TableCell>
                    <TableCell>
                      <Badge className={getStatusColor(prescription.status)}>
                        <div className="flex items-center gap-1">
                          {getStatusIcon(prescription.status)}
                          {prescription.status}
                        </div>
                      </Badge>
                    </TableCell>
                    <TableCell>
                      {prescription.total_amount > 0 ? `$${prescription.total_amount.toFixed(2)}` : '-'}
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center space-x-2">
                        <Button variant="ghost" size="sm">
                          <Eye className="h-4 w-4" />
                        </Button>
                        {!prescription.id.startsWith('legacy-') && (
                          <>
                            <Button 
                              variant="ghost" 
                              size="sm"
                              onClick={() => updatePrescriptionStatus(prescription.id, 
                                prescription.status === 'pending' ? 'completed' : 'pending'
                              )}
                            >
                              <Edit className="h-4 w-4" />
                            </Button>
                            <Button 
                              variant="ghost" 
                              size="sm"
                              onClick={() => deletePrescription(prescription.id)}
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </>
                        )}
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      <CreatePrescriptionModal
        open={isCreateModalOpen}
        onOpenChange={setIsCreateModalOpen}
        onSubmit={createPrescription}
        selectedPatient={selectedPatient}
      />
    </div>
  );
};

export default MedicationPrescriptionsView;