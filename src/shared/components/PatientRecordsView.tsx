import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/shared/components/ui/card";
import { Button } from "@/shared/components/ui/button";
import { Input } from "@/shared/components/ui/input";
import { Badge } from "@/shared/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/shared/components/ui/table";
import { 
  Search, 
  Plus, 
  Eye, 
  Edit, 
  AlertTriangle,
  Heart,
  Calendar,
  Phone
} from "lucide-react";
import { useState } from "react";
// import UnifiedPatientModal from "./modals/UnifiedPatientModal";

const PatientRecordsView = () => {
  const [searchQuery, setSearchQuery] = useState("");
  const [patients, setPatients] = useState([
    {
      id: "PR001",
      patientNumber: "P2024-001",
      petName: "Bella",
      gender: "Female",
      dateOfBirth: "2022-03-15",
      species: "Dog",
      breed: "Golden Retriever",
      ownerName: "Sarah Johnson",
      phone: "+1 (555) 123-4567",
      primaryVet: "Dr. Smith",
      lastVisit: "2024-01-15",
      alerts: ["Drug Allergy"],
      status: "Active"
    },
    {
      id: "PR002",
      patientNumber: "P2024-002",
      petName: "Max",
      gender: "Male",
      dateOfBirth: "2021-08-22",
      species: "Cat",
      breed: "Persian",
      ownerName: "Michael Brown",
      phone: "+1 (555) 234-5678",
      primaryVet: "Dr. Wilson",
      lastVisit: "2024-01-14",
      alerts: [],
      status: "Active"
    },
    {
      id: "PR003",
      patientNumber: "P2024-003",
      petName: "Rocky",
      gender: "Male",
      dateOfBirth: "2020-12-10",
      species: "Dog",
      breed: "German Shepherd",
      ownerName: "Emily Davis",
      phone: "+1 (555) 345-6789",
      primaryVet: "Dr. Johnson",
      lastVisit: "2024-01-13",
      alerts: ["Behavioral Alert", "Food Allergy"],
      status: "Active"
    },
    {
      id: "PR004",
      patientNumber: "P2024-004",
      petName: "Luna",
      gender: "Female",
      dateOfBirth: "2022-05-18",
      species: "Cat",
      breed: "Siamese",
      ownerName: "David Miller",
      phone: "+1 (555) 456-7890",
      primaryVet: "Dr. Brown",
      lastVisit: "2024-01-12",
      alerts: [],
      status: "Inactive"
    }
  ]);

  const handlePatientAdded = (newPatient: any) => {
    setPatients([...patients, newPatient]);
  };

  const filteredPatients = patients.filter(patient =>
    patient.petName.toLowerCase().includes(searchQuery.toLowerCase()) ||
    patient.ownerName.toLowerCase().includes(searchQuery.toLowerCase()) ||
    patient.patientNumber.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const getStatusColor = (status: string) => {
    return status === "Active" ? "default" : "secondary";
  };

  const getAlertColor = (alert: string) => {
    if (alert.includes("Drug") || alert.includes("Allergy")) return "destructive";
    if (alert.includes("Behavioral")) return "secondary";
    return "outline";
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold text-foreground">Patient Records</h2>
          <p className="text-muted-foreground">Manage comprehensive patient information</p>
        </div>
        <UnifiedPatientModal onPatientAdded={handlePatientAdded}>
          <Button>
            <Plus className="h-4 w-4 mr-2" />
            New Patient Record
          </Button>
        </UnifiedPatientModal>
      </div>

      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>Active Patient Records</CardTitle>
              <CardDescription>
                {filteredPatients.length} of {patients.length} patients
              </CardDescription>
            </div>
            <div className="w-72">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
                <Input
                  placeholder="Search patients..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Patient ID</TableHead>
                <TableHead>Pet Name</TableHead>
                <TableHead>Gender</TableHead>
                <TableHead>Date of Birth</TableHead>
                <TableHead>Species/Breed</TableHead>
                <TableHead>Owner</TableHead>
                <TableHead>Primary Vet</TableHead>
                <TableHead>Last Visit</TableHead>
                <TableHead>Alerts</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredPatients.map((patient) => (
                <TableRow key={patient.id}>
                  <TableCell className="font-mono text-sm">
                    {patient.patientNumber}
                  </TableCell>
                  <TableCell>
                    <div className="font-medium">{patient.petName}</div>
                  </TableCell>
                  <TableCell>
                    <Badge variant="outline" className="capitalize">
                      {patient.gender}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <div className="text-sm">
                      <div>{new Date(patient.dateOfBirth).toLocaleDateString()}</div>
                      <div className="text-muted-foreground">
                        {Math.floor((new Date().getTime() - new Date(patient.dateOfBirth).getTime()) / (1000 * 60 * 60 * 24 * 365.25))} years
                      </div>
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="text-sm">
                      <div className="font-medium">{patient.species}</div>
                      <div className="text-muted-foreground">{patient.breed}</div>
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="text-sm">
                      <div className="font-medium">{patient.ownerName}</div>
                      <div className="text-muted-foreground flex items-center gap-1">
                        <Phone className="h-3 w-3" />
                        {patient.phone}
                      </div>
                    </div>
                  </TableCell>
                  <TableCell className="text-sm">{patient.primaryVet}</TableCell>
                  <TableCell>
                    <div className="flex items-center gap-1 text-sm">
                      <Calendar className="h-3 w-3 text-muted-foreground" />
                      {patient.lastVisit}
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="flex flex-wrap gap-1">
                      {patient.alerts.length > 0 ? (
                        patient.alerts.map((alert, index) => (
                          <Badge
                            key={index}
                            variant={getAlertColor(alert)}
                            className="text-xs flex items-center gap-1"
                          >
                            <AlertTriangle className="h-3 w-3" />
                            {alert}
                          </Badge>
                        ))
                      ) : (
                        <span className="text-muted-foreground text-xs">None</span>
                      )}
                    </div>
                  </TableCell>
                  <TableCell>
                    <Badge variant={getStatusColor(patient.status)}>
                      {patient.status}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <div className="flex gap-2">
                      <Button variant="outline" size="sm">
                        <Eye className="h-4 w-4" />
                      </Button>
                      <Button variant="outline" size="sm">
                        <Edit className="h-4 w-4" />
                      </Button>
                      <Button variant="outline" size="sm">
                        <Heart className="h-4 w-4" />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
};

export default PatientRecordsView;