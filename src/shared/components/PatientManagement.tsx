import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/shared/components/ui/card";
import { Button } from "@/shared/components/ui/button";
import { Input } from "@/shared/components/ui/input";
import { Badge } from "@/shared/components/ui/badge";
import { Plus, Search, Edit, Trash2, User, Phone, Mail, Calendar, Heart, Lock } from "lucide-react";
// import UnifiedPatientModal from "./modals/UnifiedPatientModal";
// Removed permission imports - allowing full access
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/shared/components/ui/table";

interface PatientManagementProps {
  // Removed userRole - no restrictions
}

const PatientManagement = ({}: PatientManagementProps) => {
  const [searchTerm, setSearchTerm] = useState("");
  const [patients, setPatients] = useState([
    {
      id: "PAT-001",
      name: "Max",
      species: "Dog",
      breed: "Golden Retriever",
      age: 5,
      weight: "32 kg",
      gender: "Male",
      microchipId: "123456789012345",
      registrationDate: "2023-06-15",
      lastVisit: "2024-01-10",
      owner: {
        name: "Sarah Johnson",
        email: "sarah.j@email.com",
        phone: "(555) 123-4567",
        address: "123 Main St, City, State 12345"
      },
      totalVisits: 8,
      status: "active",
      presenceStatus: "checked-in",
      checkedInAt: "2024-01-15T09:30:00Z",
      appointmentId: "APT-001",
      medicalConditions: ["Seasonal allergies"],
      vaccinations: "Up to date"
    },
    {
      id: "PAT-002",
      name: "Whiskers",
      species: "Cat",
      breed: "Persian",
      age: 7,
      weight: "5.2 kg",
      gender: "Female",
      microchipId: "987654321098765",
      registrationDate: "2023-08-22",
      lastVisit: "2024-01-12",
      owner: {
        name: "Mike Davis",
        email: "mike.d@email.com",
        phone: "(555) 234-5678",
        address: "456 Oak Ave, City, State 12345"
      },
      totalVisits: 5,
      status: "active",
      presenceStatus: "in-consultation",
      checkedInAt: "2024-01-15T13:15:00Z",
      appointmentId: "APT-002",
      medicalConditions: ["Arthritis"],
      vaccinations: "Due next month"
    },
    {
      id: "PAT-003",
      name: "Luna",
      species: "Cat",
      breed: "Siamese",
      age: 3,
      weight: "4.5 kg",
      gender: "Female",
      microchipId: "456789123456789",
      registrationDate: "2023-03-10",
      lastVisit: "2023-12-20",
      owner: {
        name: "Sarah Johnson",
        email: "sarah.j@email.com",
        phone: "(555) 123-4567",
        address: "123 Main St, City, State 12345"
      },
      totalVisits: 6,
      status: "active",
      presenceStatus: "registered",
      checkedInAt: null,
      appointmentId: null,
      medicalConditions: [],
      vaccinations: "Up to date"
    },
    {
      id: "PAT-004",
      name: "Charlie",
      species: "Bird",
      breed: "Cockatiel",
      age: 2,
      weight: "90 g",
      gender: "Male",
      microchipId: null,
      registrationDate: "2023-09-05",
      lastVisit: "2024-01-08",
      owner: {
        name: "Emily Wilson",
        email: "emily.w@email.com",
        phone: "(555) 345-6789",
        address: "789 Pine St, City, State 12345"
      },
      totalVisits: 4,
      status: "active",
      presenceStatus: "registered",
      checkedInAt: null,
      appointmentId: null,
      medicalConditions: ["Wing injury - healed"],
      vaccinations: "N/A - Avian"
    },
    {
      id: "PAT-005",
      name: "Buddy",
      species: "Dog",
      breed: "Labrador",
      age: 8,
      weight: "28.5 kg",
      gender: "Male",
      microchipId: "789123456789123",
      registrationDate: "2023-01-20",
      lastVisit: "2024-01-14",
      owner: {
        name: "Lisa Brown",
        email: "lisa.b@email.com",
        phone: "(555) 456-7890",
        address: "321 Elm St, City, State 12345"
      },
      totalVisits: 12,
      status: "active",
      presenceStatus: "checked-out",
      checkedInAt: null,
      appointmentId: null,
      medicalConditions: ["Post-surgical recovery", "Hip dysplasia"],
      vaccinations: "Up to date"
    }
  ]);

  const filteredPatients = patients.filter(patient =>
    patient.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    patient.species.toLowerCase().includes(searchTerm.toLowerCase()) ||
    patient.breed.toLowerCase().includes(searchTerm.toLowerCase()) ||
    patient.owner.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    patient.owner.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
    patient.owner.phone.includes(searchTerm) ||
    patient.microchipId?.includes(searchTerm)
  );

  const getStatusBadge = (status: string) => {
    return status === "active" 
      ? <Badge variant="default">Active</Badge>
      : <Badge variant="secondary">Inactive</Badge>;
  };

  const getPresenceStatusBadge = (presenceStatus: string) => {
    switch (presenceStatus) {
      case "checked-in":
        return <Badge variant="default" className="bg-blue-600">Checked In</Badge>;
      case "in-consultation":
        return <Badge variant="default" className="bg-green-600">In Consultation</Badge>;
      case "registered":
        return <Badge variant="outline">Registered Only</Badge>;
      case "checked-out":
        return <Badge variant="secondary">Checked Out</Badge>;
      default:
        return <Badge variant="outline">{presenceStatus}</Badge>;
    }
  };

  const isEMRAccessible = (presenceStatus: string) => {
    return presenceStatus === "checked-in" || presenceStatus === "in-consultation";
  };

  const totalPets = patients.length; // Now patients ARE the pets
  const activePatientsCount = patients.filter(p => p.status === "active").length;
  const uniqueOwners = new Set(patients.map(p => p.owner.email)).size;

  const handlePatientAdded = (newPatient: any) => {
    // Add patient to list with generated ID
    setPatients(prev => [...prev, { ...newPatient, id: `PAT-${String(prev.length + 1).padStart(3, '0')}` }]);
  };

  const canEdit = true; // Allow all editing - no restrictions

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">Patient Management</h2>
          <p className="text-muted-foreground">
            Manage animal patients and owner information
          </p>
        </div>
        {canEdit && (
          <UnifiedPatientModal onPatientAdded={handlePatientAdded}>
            <Button>
              <Plus className="h-4 w-4 mr-2" />
              Register New Patient
            </Button>
          </UnifiedPatientModal>
        )}
      </div>

      {/* Quick Stats */}
      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Patients</CardTitle>
            <Heart className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{patients.length}</div>
            <p className="text-xs text-muted-foreground">
              {activePatientsCount} active • {patients.filter(p => isEMRAccessible(p.presenceStatus)).length} EMR accessible
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Unique Owners</CardTitle>
            <User className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{uniqueOwners}</div>
            <p className="text-xs text-muted-foreground">Pet owners registered</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">New This Month</CardTitle>
            <Calendar className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">8</div>
            <p className="text-xs text-muted-foreground">New patient registrations</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Currently Present</CardTitle>
            <Heart className="h-4 w-4 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {patients.filter(p => isEMRAccessible(p.presenceStatus)).length}
            </div>
            <p className="text-xs text-muted-foreground">Patients at hospital</p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Patient Directory</CardTitle>
          <CardDescription>
            Complete animal patient database with owner information
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex items-center space-x-2 mb-4">
            <div className="relative flex-1">
              <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search patients by name, species, breed, owner, or microchip..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-8"
                />
            </div>
          </div>

          <div className="rounded-md border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Patient</TableHead>
                  <TableHead>Species & Breed</TableHead>
                  <TableHead>Owner</TableHead>
                  <TableHead>Age & Weight</TableHead>
                  <TableHead>Visits</TableHead>
                  <TableHead>Last Visit</TableHead>
                  <TableHead>Hospital Status</TableHead>
                  <TableHead>EMR Access</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredPatients.map((patient) => (
                  <TableRow key={patient.id}>
                    <TableCell>
                      <div className="flex items-center gap-3">
                        <div className="h-10 w-10 bg-muted rounded-full flex items-center justify-center">
                          <Heart className="h-5 w-5 text-muted-foreground" />
                        </div>
                        <div>
                          <p className="font-medium">{patient.name}</p>
                          <p className="text-sm text-muted-foreground">
                            ID: {patient.id}
                          </p>
                          {patient.microchipId && (
                            <p className="text-xs text-muted-foreground">
                              Chip: {patient.microchipId}
                            </p>
                          )}
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div>
                        <p className="font-medium">{patient.species}</p>
                        <p className="text-sm text-muted-foreground">{patient.breed}</p>
                        <p className="text-xs text-muted-foreground">{patient.gender}</p>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="space-y-1">
                        <p className="font-medium">{patient.owner.name}</p>
                        <div className="flex items-center gap-2">
                          <Phone className="h-3 w-3 text-muted-foreground" />
                          <span className="text-sm">{patient.owner.phone}</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <Mail className="h-3 w-3 text-muted-foreground" />
                          <span className="text-sm">{patient.owner.email}</span>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div>
                        <p className="font-medium">{patient.age} years old</p>
                        <p className="text-sm text-muted-foreground">{patient.weight}</p>
                      </div>
                    </TableCell>
                    <TableCell>
                      <span className="font-medium">{patient.totalVisits}</span>
                    </TableCell>
                    <TableCell>
                      {new Date(patient.lastVisit).toLocaleDateString()}
                    </TableCell>
                    <TableCell>
                      {getPresenceStatusBadge(patient.presenceStatus)}
                      {patient.checkedInAt && (
                        <p className="text-xs text-muted-foreground mt-1">
                          Since {new Date(patient.checkedInAt).toLocaleTimeString()}
                        </p>
                      )}
                    </TableCell>
                    <TableCell>
                      <Badge variant="default" className="bg-green-600">
                        ✓ Always Accessible
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex items-center justify-end gap-2">
                        <Button variant="ghost" size="sm">
                          <Edit className="h-4 w-4" />
                        </Button>
                        <Button variant="ghost" size="sm">
                          View
                        </Button>
                        <Button variant="ghost" size="sm" className="text-green-600">
                          EMR
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default PatientManagement;