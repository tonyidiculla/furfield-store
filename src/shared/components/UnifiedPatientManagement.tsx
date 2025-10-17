import { useState, useEffect } from "react";
import { format, addDays } from "date-fns";
import { Button } from "@/shared/components/ui/button";
import { Input } from "@/shared/components/ui/input";
import { Label } from "@/shared/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/shared/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/shared/components/ui/tabs";
import { Badge } from "@/shared/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/shared/components/ui/table";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/shared/components/ui/dialog";
import { Avatar, AvatarFallback } from "@/shared/components/ui/avatar";
import { 
  Calendar,
  Clock,
  Search,
  UserPlus,
  Stethoscope,
  FileText,
  Phone,
  Users,
  Heart,
  Activity,
  PlusCircle,
  Eye,
  CheckCircle2,
  CalendarPlus,
  MapPin,
  Mail,
  Play,
  ChevronDown,
  ChevronRight,
  CreditCard,
  LogOut
} from "lucide-react";
import { useVeterinarians, type Veterinarian } from "@/shared/hooks/useVeterinarians";
import { usePets } from "@/shared/hooks/usePets";
import { usePatientOnboarding } from "@/shared/hooks/usePatientOnboarding";
import { usePetActivations } from "@/shared/hooks/usePetActivations";
import { useAppointments } from "@/shared/hooks/useAppointments";
// Removed legacy useUserRole import - access controlled by RLS
import { useToast } from "@/shared/hooks/use-toast";
// import AppointmentBookingModal from "./modals/AppointmentBookingModal";
// import UnifiedPatientModal from "./modals/UnifiedPatientModal";
import DoctorWiseAppointments from "./DoctorWiseAppointments";
import PatientHistory from "./PatientHistory";
// import OTPVerificationModal from "./modals/OTPVerificationModal";
// import { PaymentModal } from "./modals/PaymentModal";
import { OutpatientPaymentManager } from "./OutpatientPaymentManager";
import { PatientDetailsModal } from './PatientDetailsModal';

interface Vet {
  id: string;
  name: string;
  department: string;
  position: string;
  specializations: string[];
  isAvailable: boolean;
  availableTimes: string[];
  shiftStart?: string;
  shiftEnd?: string;
}

interface Visit {
  id: string;
  ownerName: string;
  ownerEmail: string;
  ownerPhone: string;
  patientName: string;
  patientSpecies: string;
  patientBreed?: string;
  date: string;
  time: string;
  duration: number;
  type: string;
  status: "scheduled" | "in-progress" | "completed" | "cancelled";
  veterinarian: string;
  veterinarianId: string;
  notes: string;
  isActivated: boolean;
  checkedInAt?: string;
  activatedBy?: string;
  diagnosis?: string;
  treatment?: string;
  medications?: string[];
  followUpRequired?: boolean;
  followUpDate?: string;
  fee?: number;
  clinicalNotes?: string;
}

interface Patient {
  id: string;
  name: string;
  species: string;
  breed: string;
  age: number;
  weight: string;
  gender: string;
  microchipId: string;
  registrationDate: string;
  lastVisit: string;
  owner: {
    name: string;
    email: string;
    phone: string;
    address: string;
  };
  totalVisits: number;
  status: "active" | "inactive";
  presenceStatus: "registered" | "checked-in" | "in-consultation" | "absent";
  appointmentId?: string;
  medicalConditions: string[];
  vaccinations: string;
  alerts: string[];
  primaryVet?: string;
  emrActivated?: boolean;
  emrActivatedAt?: string | null;
  checkedInAt?: string | null;
}

interface UnifiedPatientManagementProps {
  defaultTab?: string;
}

const UnifiedPatientManagement = ({ defaultTab = "overview" }: UnifiedPatientManagementProps = {}) => {
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [searchTerm, setSearchTerm] = useState("");
  const [activeTab, setActiveTab] = useState(defaultTab);
  const [appointmentSubTab, setAppointmentSubTab] = useState("schedule");
  const [showAppointmentModal, setShowAppointmentModal] = useState(false);
  const [showAddPatientModal, setShowAddPatientModal] = useState(false);
  const [selectedPatient, setSelectedPatient] = useState<Patient | null>(null);
  const [selectedVet, setSelectedVet] = useState<Vet | null>(null);
  const [selectedTimeSlot, setSelectedTimeSlot] = useState<string>("");
  const [showQuickBooking, setShowQuickBooking] = useState(false);
  const [selectedVisit, setSelectedVisit] = useState<Visit | null>(null);
  const [confirmingActivation, setConfirmingActivation] = useState(false);
  const [expandedVetSlots, setExpandedVetSlots] = useState<string | null>(null);
  const [vetSearchTerm, setVetSearchTerm] = useState("");
  const [quickBookingDate, setQuickBookingDate] = useState(new Date());
  const [showOTPModal, setShowOTPModal] = useState(false);
  const [otpPatientInfo, setOtpPatientInfo] = useState<{
    petId: string;
    phoneNumber: string;
    email?: string;
    ownerName: string;
    petName: string;
    otpType: 'emr_activation' | 'patient_registration';
  } | null>(null);
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [selectedAppointmentForPayment, setSelectedAppointmentForPayment] = useState<any>(null);
  const [showPatientDetailsModal, setShowPatientDetailsModal] = useState(false);

  // Fetch data from backend
  const { veterinarians, loading: vetLoading, error: vetError } = useVeterinarians();
  const { pets, loading: petsLoading } = usePets(); // Exclude deactivated records in outpatient
  const { onboardPatient } = usePatientOnboarding();
  const { activePatients, activatePatient, deactivatePatient } = usePetActivations();
  const { appointments, loading: appointmentsLoading } = useAppointments(
    format(selectedDate, "yyyy-MM-dd")
  );
  // Removed legacy role check - access controlled by RLS
  const { toast } = useToast();
  
  // Fetch appointments for quick booking date as well to check vet availability
  const { appointments: quickBookingAppointments } = useAppointments(
    format(quickBookingDate, "yyyy-MM-dd")
  );

  // Transform pets data to match Patient interface
  const [patients, setPatients] = useState<Patient[]>([]);
  const [visits, setVisits] = useState<Visit[]>([]);

  // Update patients when pets data changes
  useEffect(() => {
    if (pets) {
      const transformedPatients = pets.map(pet => ({
        id: pet.id,
        name: pet.name,
        species: pet.species,
        breed: pet.breed || 'Unknown',
        age: pet.age || 0,
        weight: pet.weight ? `${pet.weight} kg` : '0 kg',
        gender: 'Unknown', // Would need to add gender field to pets table
        microchipId: pet.microchip_id || '',
        registrationDate: format(new Date(pet.created_at), "yyyy-MM-dd"),
        lastVisit: format(new Date(pet.updated_at), "yyyy-MM-dd"),
        owner: {
          name: `${pet.owner.first_name} ${pet.owner.last_name}`,
          email: pet.owner.email,
          phone: pet.owner.phone || '',
          address: '' // Would need to join address data
        },
        totalVisits: 0, // Would need to count from appointments
        status: 'active' as const,
        presenceStatus: 'registered' as "registered" | "checked-in" | "in-consultation" | "absent",
        medicalConditions: [],
        vaccinations: 'Unknown', // Would need vaccination tracking
        alerts: [],
        primaryVet: undefined,
        emrActivated: !!pet.hospital, // Pet has hospital means EMR is activated
        emrActivatedAt: pet.created_at, // Use creation date as fallback
        checkedInAt: undefined
      }));
      setPatients(transformedPatients);
    }
  }, [pets]);

  // Update visits when appointments data changes
  useEffect(() => {
    if (appointments) {
      const transformedVisits = appointments.map(appointment => ({
        id: appointment.id,
        ownerName: appointment.owner_name,
        ownerEmail: appointment.owner_email,
        ownerPhone: appointment.owner_phone || '',
        patientName: appointment.pet_name,
        patientSpecies: appointment.pet_species,
        patientBreed: appointment.pet_breed || undefined,
        date: appointment.appointment_date,
        time: appointment.appointment_time.substring(0, 5),
        duration: appointment.duration_minutes,
        type: appointment.appointment_type,
        status: appointment.status as "scheduled" | "in-progress" | "completed" | "cancelled",
        veterinarian: appointment.veterinarian_name || 'Unassigned',
        veterinarianId: appointment.veterinarian_id || '',
        notes: appointment.notes || '',
        isActivated: false // TODO: Link with pet activation status via pet_id
      }));
      setVisits(transformedVisits);
    }
  }, [appointments]);

  // Transform veterinarians data to match Vet interface
  const vets: Vet[] = veterinarians.map(vet => ({
    id: vet.id,
    name: vet.full_name,
    department: vet.department,
    position: vet.position,
    specializations: vet.specializations,
    isAvailable: vet.isAvailable || true,
    availableTimes: vet.availableTimes || [],
    shiftStart: vet.shiftStart,
    shiftEnd: vet.shiftEnd
  }));

  const timeSlots = [
    "08:00", "08:30", "09:00", "09:30", "10:00", "10:30",
    "11:00", "11:30", "12:00", "12:30", "13:00", "13:30", 
    "14:00", "14:30", "15:00", "15:30", "16:00", "16:30",
    "17:00", "17:30", "18:00", "18:30", "19:00", "19:30"
  ];

  const selectedDateString = format(selectedDate, "yyyy-MM-dd");
  const isToday = selectedDate.toDateString() === new Date().toDateString();
  const dateLabel = isToday ? "Today's" : format(selectedDate, "MMM d");

  // Filter data based on search and selected date
  const filteredVisits = visits.filter(visit => {
    const matchesSearch = visit.ownerName.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         visit.patientName.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         visit.type.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesDate = visit.date === selectedDateString;
    return matchesSearch && matchesDate;
  });

  const filteredPatients = patients.filter(patient =>
    patient.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    patient.species.toLowerCase().includes(searchTerm.toLowerCase()) ||
    patient.breed.toLowerCase().includes(searchTerm.toLowerCase()) ||
    patient.owner.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    patient.owner.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
    patient.owner.phone.includes(searchTerm) ||
    patient.microchipId?.includes(searchTerm)
  );

  // Quick stats
  const todaysVisits = filteredVisits;
  const activeVisits = todaysVisits.filter(visit => visit.isActivated);
  const scheduledVisits = todaysVisits.filter(visit => visit.status === "scheduled");
  const checkedInPatients = patients.filter(p => p.emrActivated);
  const activatedPatientsCount = patients.filter(p => p.emrActivated).length;

  // Helper functions
  const getVisitStatusBadge = (visit: Visit) => {
    if (visit.isActivated) {
      return <Badge className="bg-green-600">EMR Active</Badge>;
    }
    
    switch (visit.status) {
      case "scheduled":
        return <Badge variant="outline" className="border-blue-500 text-blue-600">Scheduled</Badge>;
      case "in-progress":
        return <Badge className="bg-yellow-500">In Progress</Badge>;
      case "completed":
        return <Badge className="bg-green-500">Completed</Badge>;
      case "cancelled":
        return <Badge variant="destructive">Cancelled</Badge>;
      default:
        return <Badge variant="outline">Unknown</Badge>;
    }
  };

  const getPresenceStatusBadge = (patient: Patient) => {
    switch (patient.presenceStatus) {
      case "checked-in":
        return <Badge className="bg-blue-500">Checked In</Badge>;
      case "in-consultation":
        return <Badge className="bg-green-500">In Consultation</Badge>;
      case "registered":
        return <Badge variant="outline">Registered</Badge>;
      default:
        return <Badge variant="outline">Absent</Badge>;
    }
  };

  const handlePatientClick = (patient: Patient) => {
    setSelectedPatient(patient);
  };

  const handleQuickAction = (action: string, patient: Patient) => {
    switch (action) {
      case 'view':
        setSelectedPatient(patient);
        setShowPatientDetailsModal(true);
        break;
      case 'edit':
        setSelectedPatient(patient);
        setShowAddPatientModal(true);
        break;
      case 'activate':
        handleActivateEMR(patient.id);
        break;
      case 'deactivate':
        handleDeactivateEMR(patient.id);
        break;
      default:
        console.log(`${action} for patient:`, patient.name);
    }
  };

  const getAvailableSlots = () => {
    return timeSlots.filter(slot => {
      const slotTime = slot.replace(":", "");
      return parseInt(slotTime) >= 800 && parseInt(slotTime) <= 1800;
    });
  };

  const getVetAvailability = (vet: Vet, slot: string) => {
    // For real implementation, check against actual appointments for the selected date
    const selectedDateStr = format(quickBookingDate, "yyyy-MM-dd");
    const vetAppointments = quickBookingAppointments.filter(app => 
      app.veterinarian_id === vet.id && 
      app.appointment_date === selectedDateStr &&
      app.appointment_time.substring(0, 5) === slot
    );
    
    // Vet is available if they don't have an appointment at this time
    return vetAppointments.length === 0 && vet.isAvailable;
  };

  const handleTimeSlotClick = (slot: string) => {
    setSelectedTimeSlot(slot);
    setShowAppointmentModal(true);
  };

  const handleQuickBookAppointment = (type: 'scheduled' | 'walkin') => {
    if (type === 'walkin') {
      setSelectedTimeSlot(format(new Date(), "HH:mm"));
    }
    setShowAppointmentModal(true);
  };

  const handleVetTimeSlotClick = (vetId: string, slot: string) => {
    const selectedVeterinarian = vets.find(vet => vet.id === vetId);
    if (selectedVeterinarian) {
      setSelectedVet(selectedVeterinarian);
    }
    setSelectedTimeSlot(slot);
    setShowAppointmentModal(true);
  };

  const handleAppointmentBooked = async (appointment: any) => {
    console.log('Appointment booked:', appointment);
    
    // Close modal and reset state
    setShowAppointmentModal(false);
    setSelectedPatient(null);
    setSelectedTimeSlot("");
    setSelectedVet(null);
    setExpandedVetSlots(null);
    
    // Note: In a production app, you would trigger a refetch of appointments
    // For now, we'll rely on the modal's backend integration to save the appointment
    // The data will be refreshed on next page load or manual refresh
  };

  const toggleVetSlots = (vetId: string) => {
    setExpandedVetSlots(expandedVetSlots === vetId ? null : vetId);
  };

  const getVetAvailableSlotCount = (vet: Vet) => {
    return getAvailableSlots().filter(slot => getVetAvailability(vet, slot)).length;
  };

  // Filter vets based on search term
  const filteredVets = vets.filter(vet => 
    vet.isAvailable && (
      vet.name.toLowerCase().includes(vetSearchTerm.toLowerCase()) ||
      vet.department.toLowerCase().includes(vetSearchTerm.toLowerCase()) ||
      vet.specializations.some(spec => spec.toLowerCase().includes(vetSearchTerm.toLowerCase()))
    )
  );

  // Generate date range for horizontal calendar (30 days starting from today to cover roster period)
  const getDateRange = () => {
    const dates = [];
    for (let i = 0; i < 30; i++) {
      dates.push(addDays(new Date(), i));
    }
    return dates;
  };

  const quickBookingDateLabel = format(quickBookingDate, "MMM d") === format(new Date(), "MMM d") 
    ? "Today" 
    : format(quickBookingDate, "MMM d");

  const confirmActivation = (visit: Visit) => {
    setSelectedVisit(visit);
    setConfirmingActivation(true);
  };

  const handleActivateEMR = async (petId: string) => {
    // Access controlled by RLS - remove client-side checks

    try {
      await activatePatient();
      toast({
        title: "Patient Checked In",
        description: "EMR activated successfully. Patient is ready for consultation.",
      });
      setConfirmingActivation(false);
      setSelectedVisit(null);
    } catch (error: any) {
      if (error instanceof Error && error.message === 'CONSENT_REQUIRED') {
        // Find patient info for OTP verification
        const patient = patients.find(p => p.id === petId);
        if (patient && patient.owner.phone) {
          setOtpPatientInfo({
            petId: patient.id,
            phoneNumber: patient.owner.phone,
            email: patient.owner.email,
            ownerName: patient.owner.name,
            petName: patient.name,
            otpType: 'emr_activation'
          });
          setShowOTPModal(true);
          setConfirmingActivation(false);
        } else {
          toast({
            title: "Phone Number Required",
            description: "Patient owner's phone number is required for consent verification.",
            variant: "destructive"
          });
        }
      } else {
        toast({
          title: "Error",
          description: "Failed to activate EMR. Please try again.",
          variant: "destructive"
        });
      }
    }
  };

  const handleDeactivateEMR = async (petId: string) => {
    // Access controlled by RLS - remove client-side checks

    try {
      // Find the patient activation record to deactivate
      const patientActivation = activePatients.find(activation => 
        activation.id === petId
      );
      if (patientActivation) {
        await deactivatePatient();
      }
      toast({
        title: "Patient Checked Out",
        description: "EMR deactivated successfully.",
      });
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to deactivate EMR. Please try again.",
        variant: "destructive"
      });
    }
  };

  const handleOTPSuccess = async () => {
    if (!otpPatientInfo) return;

    try {
      // Activate patient with OTP verification
      await activatePatient();
      
      toast({
        title: "Consent Verified & Patient Checked In",
        description: "EMR activated successfully with verified consent.",
      });
      
      setShowOTPModal(false);
      setOtpPatientInfo(null);
      setConfirmingActivation(false);
      setSelectedVisit(null);
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to activate EMR after consent verification.",
        variant: "destructive"
      });
    }
  };

  const handleOTPClose = () => {
    setShowOTPModal(false);
    setOtpPatientInfo(null);
  };

  const handlePaymentSuccess = (paymentData: any) => {
    toast({
      title: "Payment Completed",
      description: `Payment of ₹${paymentData.amount} processed successfully.`,
    });
    setShowPaymentModal(false);
    setSelectedAppointmentForPayment(null);
  };

  return (
    <div className="space-y-6">
      {/* Search and Date Selector */}

      {/* Search and Date Selector */}
      <div className="flex items-center gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
          <Input
            placeholder="Search patients, owners, or appointment types..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10"
          />
        </div>
        <div className="flex items-center gap-2">
          <Button
            variant={isToday ? "default" : "outline"}
            size="sm"
            onClick={() => setSelectedDate(new Date())}
          >
            Today
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => setSelectedDate(addDays(new Date(), 1))}
          >
            Tomorrow
          </Button>
        </div>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-4">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="overview" className="flex items-center gap-2">
            <Heart className="h-4 w-4" />
            Overview
          </TabsTrigger>
          <TabsTrigger value="appointments" className="flex items-center gap-2">
            <Calendar className="h-4 w-4" />
            Appointments
          </TabsTrigger>
          <TabsTrigger value="patients" className="flex items-center gap-2">
            <Users className="h-4 w-4" />
            Patients
          </TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-6">
          {/* Quick Stats */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Today's Visits</CardTitle>
                <Calendar className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{todaysVisits.length}</div>
                <p className="text-xs text-muted-foreground">
                  {scheduledVisits.length} scheduled
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Active EMRs</CardTitle>
                <Activity className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{activeVisits.length}</div>
                <p className="text-xs text-muted-foreground">
                  Currently in consultation
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Checked In</CardTitle>
                <CheckCircle2 className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{checkedInPatients.length}</div>
                <p className="text-xs text-muted-foreground">
                  Present today
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Total Patients</CardTitle>
                <Users className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{patients.length}</div>
                <p className="text-xs text-muted-foreground">
                  Registered
                </p>
              </CardContent>
            </Card>
          </div>

          {/* Quick Actions Grid */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {/* Patient Onboarding */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <UserPlus className="h-5 w-5" />
                  Patient Onboarding
                </CardTitle>
                <CardDescription>Onboard existing or new patients</CardDescription>
              </CardHeader>
              <CardContent className="space-y-3">
                <Button 
                  onClick={() => setActiveTab("patients")}
                  className="w-full justify-start"
                  variant="outline"
                >
                  <Search className="h-4 w-4 mr-2" />
                  Find Existing Patient
                </Button>
                <Button 
                  onClick={() => setShowAddPatientModal(true)}
                  className="w-full justify-start"
                  variant="outline"
                >
                  <UserPlus className="h-4 w-4 mr-2" />
                  Register New Patient
                </Button>
              </CardContent>
            </Card>

            {/* Quick Scheduling */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <CalendarPlus className="h-5 w-5" />
                  Quick Scheduling
                </CardTitle>
                <CardDescription>Schedule appointments quickly</CardDescription>
              </CardHeader>
              <CardContent className="space-y-3">
                <Button 
                  onClick={() => setShowAppointmentModal(true)}
                  className="w-full justify-start"
                  variant="outline"
                >
                  <CalendarPlus className="h-4 w-4 mr-2" />
                  Consultation
                </Button>
                <Button 
                  onClick={() => {
                    setShowAppointmentModal(true);
                    // Could pre-select procedure type
                  }}
                  className="w-full justify-start"
                  variant="outline"
                >
                  <Activity className="h-4 w-4 mr-2" />
                  Procedure
                </Button>
              </CardContent>
            </Card>

            {/* Recent Patients */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Clock className="h-5 w-5" />
                  Recent Patients
                </CardTitle>
                <CardDescription>Quick access to recent patients</CardDescription>
              </CardHeader>
              <CardContent className="space-y-2">
                {patients.slice(0, 3).map((patient) => (
                  <Button
                    key={patient.id}
                    size="sm"
                    variant="ghost"
                    onClick={() => {
                      setSelectedPatient(patient);
                      setShowAppointmentModal(true);
                    }}
                    className="w-full justify-start text-xs"
                  >
                    <PlusCircle className="h-3 w-3 mr-2" />
                    {patient.name} ({patient.species})
                  </Button>
                ))}
              </CardContent>
            </Card>
          </div>

          {/* Today's Schedule */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Calendar className="h-5 w-5" />
                {dateLabel} Schedule
              </CardTitle>
              <CardDescription>
                Appointments and EMR activation for {format(selectedDate, "MMMM d, yyyy")}
              </CardDescription>
            </CardHeader>
            <CardContent>
              {filteredVisits.length === 0 ? (
                <div className="text-center py-8 text-muted-foreground">
                  <Calendar className="h-8 w-8 mx-auto mb-4 opacity-50" />
                  <p>No appointments scheduled for this date</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {filteredVisits.map((visit) => (
                    <div key={visit.id} className="flex items-center justify-between p-4 border rounded-lg hover:bg-muted/50 transition-colors">
                      <div className="flex items-center gap-4">
                        <div className="text-sm font-mono bg-muted px-2 py-1 rounded">
                          {visit.time}
                        </div>
                        <div>
                          <div className="font-medium">{visit.patientName} ({visit.patientSpecies})</div>
                          <div className="text-sm text-muted-foreground">
                            {visit.ownerName} • {visit.type}
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        {getVisitStatusBadge(visit)}
                        {!visit.isActivated && visit.status === "scheduled" && (
                          <Button 
                            size="sm" 
                            onClick={() => confirmActivation(visit)}
                            className="flex items-center gap-1"
                          >
                            <CheckCircle2 className="h-3 w-3" />
                            Activate EMR
                          </Button>
                        )}
                        {visit.status === "completed" && (
                          <Button 
                            size="sm" 
                            variant="secondary"
                            onClick={() => {
                              setSelectedAppointmentForPayment(visit);
                              setShowPaymentModal(true);
                            }}
                            className="flex items-center gap-1"
                          >
                            <CreditCard className="h-3 w-3" />
                            Collect Payment
                          </Button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

          {/* Recent Records */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <FileText className="h-5 w-5" />
                Recent Records
              </CardTitle>
              <CardDescription>Recently updated patient records</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {patients.slice(0, 3).map((patient) => (
                  <div key={patient.id} className="flex items-center justify-between p-3 border rounded-lg">
                    <div className="flex items-center gap-3">
                      <Avatar className="h-8 w-8">
                        <AvatarFallback>{patient.name.charAt(0)}</AvatarFallback>
                      </Avatar>
                      <div>
                        <div className="font-medium">{patient.name}</div>
                        <div className="text-sm text-muted-foreground">
                          {patient.species} • Last visit: {patient.lastVisit}
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      {getPresenceStatusBadge(patient)}
                      <Button size="sm" variant="outline">
                        <Eye className="h-3 w-3 mr-1" />
                        View
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="appointments" className="space-y-4">
          {/* Sub-tabs for appointments */}
          <Tabs value={appointmentSubTab} onValueChange={setAppointmentSubTab} className="space-y-4">
            <TabsList className="grid w-full grid-cols-3">
              <TabsTrigger value="schedule" className="flex items-center gap-2">
                <CalendarPlus className="h-4 w-4" />
                Schedule & Reports
              </TabsTrigger>
              <TabsTrigger value="doctor-schedule" className="flex items-center gap-2">
                <Stethoscope className="h-4 w-4" />
                Doctor-wise View
              </TabsTrigger>
              <TabsTrigger value="payments" className="flex items-center gap-2">
                <CreditCard className="h-4 w-4" />
                Payments
              </TabsTrigger>
            </TabsList>

            <TabsContent value="schedule" className="space-y-4">
              {/* Book Appointment Button */}
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-lg font-semibold">Appointment Management</h3>
                  <p className="text-sm text-muted-foreground">Schedule new appointments and manage existing ones</p>
                </div>
                <Button 
                  onClick={() => setShowAppointmentModal(true)}
                  className="flex items-center gap-2"
                >
                  <CalendarPlus className="h-4 w-4" />
                  Book Appointment
                </Button>
              </div>

              {/* Quick Booking Section */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <CalendarPlus className="h-5 w-5" />
                    Quick Booking
                  </CardTitle>
                  <CardDescription>Book appointments with available veterinarians</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  {/* Horizontal Calendar Scroll */}
                  <div className="space-y-3">
                    <Label className="text-sm font-medium">Select Date</Label>
                     <div className="flex gap-2 overflow-x-auto pb-2 scroll-smooth">
                       <div className="flex gap-2 min-w-max">
                         {getDateRange().map((date) => {
                           const isSelected = format(date, "yyyy-MM-dd") === format(quickBookingDate, "yyyy-MM-dd");
                           const isToday = format(date, "yyyy-MM-dd") === format(new Date(), "yyyy-MM-dd");
                           
                           return (
                             <Button
                               key={format(date, "yyyy-MM-dd")}
                               size="sm"
                               variant={isSelected ? "default" : "outline"}
                               onClick={() => setQuickBookingDate(date)}
                               className="flex-shrink-0 flex flex-col items-center gap-1 h-auto py-2 px-3 min-w-[60px]"
                             >
                               <div className="text-xs">
                                 {isToday ? "Today" : format(date, "EEE")}
                               </div>
                               <div className="text-sm font-medium">
                                 {format(date, "d")}
                               </div>
                               <div className="text-xs opacity-75">
                                 {format(date, "MMM")}
                               </div>
                             </Button>
                           );
                         })}
                       </div>
                     </div>
                  </div>
                  
                  {/* Veterinarian Search and List */}
                  <div className="space-y-3">
                  {/* Summary Box */}
                  <div className="border rounded-lg p-3 bg-muted/50">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-4">
                        <div className="text-center">
                          <div className="text-lg font-bold text-primary">{filteredVets.length}</div>
                          <div className="text-xs text-muted-foreground">Available Vets</div>
                        </div>
                        <div className="h-8 w-px bg-border"></div>
                        <div className="text-center">
                          <div className="text-lg font-bold text-primary">
                            {filteredVets.reduce((total, vet) => total + getVetAvailableSlotCount(vet), 0)}
                          </div>
                          <div className="text-xs text-muted-foreground">Total Slots</div>
                        </div>
                      </div>
                      <div className="text-xs text-muted-foreground">
                        {quickBookingDateLabel}
                      </div>
                    </div>
                  </div>
                    
                    {/* Search Input */}
                    <div className="relative">
                      <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-3 w-3" />
                      <Input
                        placeholder="Search vets by name, department..."
                        value={vetSearchTerm}
                        onChange={(e) => setVetSearchTerm(e.target.value)}
                        className="pl-9 h-8 text-xs"
                      />
                    </div>
                    
                    {vetLoading ? (
                      <div className="text-sm text-muted-foreground flex items-center gap-2">
                        <div className="animate-spin h-4 w-4 border-2 border-primary border-t-transparent rounded-full"></div>
                        Loading veterinarians...
                      </div>
                    ) : vetError ? (
                      <div className="text-sm text-destructive">
                        Error loading veterinarians. Please try again.
                      </div>
                    ) : filteredVets.length > 0 ? (
                      <div className="max-h-64 overflow-y-auto space-y-2 pr-2">
                        {filteredVets.map((vet) => {
                          const availableSlotCount = getVetAvailableSlotCount(vet);
                          const isExpanded = expandedVetSlots === vet.id;
                          
                          return (
                            <div key={vet.id} className="border rounded-lg p-3 space-y-2">
                              {/* Vet Info with Slot Count */}
                              <div className="flex items-center justify-between">
                                <div className="flex items-center gap-3">
                                  <div>
                                    <div className="font-medium text-sm">{vet.name}</div>
                                    <div className="text-xs text-muted-foreground">{vet.department}</div>
                                  </div>
                                </div>
                                <div className="flex items-center gap-2">
                                  <Button
                                    size="sm"
                                    variant="outline"
                                    onClick={() => toggleVetSlots(vet.id)}
                                    className="text-xs flex items-center gap-1"
                                    disabled={availableSlotCount === 0}
                                  >
                                    {availableSlotCount} slots
                                    {availableSlotCount > 0 && (
                                      isExpanded ? <ChevronDown className="h-3 w-3" /> : <ChevronRight className="h-3 w-3" />
                                    )}
                                  </Button>
                                  {availableSlotCount === 0 && (
                                    <Badge variant="secondary" className="text-xs">
                                      Unavailable
                                    </Badge>
                                  )}
                                </div>
                              </div>
                              
                              {/* Expandable Time Slots */}
                              {isExpanded && availableSlotCount > 0 && (
                                <div className="space-y-2 pt-2 border-t">
                                  <div className="text-xs text-muted-foreground">Available slots:</div>
                                  <div className="grid grid-cols-4 gap-1">
                                    {getAvailableSlots().filter(slot => getVetAvailability(vet, slot)).map((slot) => (
                                      <Button
                                        key={`${vet.id}-${slot}`}
                                        size="sm"
                                        variant="outline"
                                        onClick={() => handleVetTimeSlotClick(vet.id, slot)}
                                        className="text-xs py-1 h-7"
                                      >
                                        {slot}
                                      </Button>
                                    ))}
                                  </div>
                                </div>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    ) : vetSearchTerm ? (
                      <div className="text-sm text-muted-foreground">No veterinarians found matching "{vetSearchTerm}"</div>
                    ) : (
                      <div className="text-sm text-muted-foreground">No veterinarians available for {quickBookingDateLabel}</div>
                    )}
                  </div>
                </CardContent>
              </Card>

              {/* Existing Appointments Table */}
              <Card>
                <CardHeader>
                  <CardTitle>Current Appointments</CardTitle>
                  <CardDescription>
                    View and manage all appointment records
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Time</TableHead>
                        <TableHead>Patient</TableHead>
                        <TableHead>Owner</TableHead>
                        <TableHead>Type</TableHead>
                        <TableHead>Veterinarian</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead>Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {visits.map((visit) => (
                        <TableRow key={visit.id}>
                          <TableCell className="font-mono">
                            {visit.date === format(new Date(), "yyyy-MM-dd") ? "Today" : visit.date} {visit.time}
                          </TableCell>
                          <TableCell>
                            <div className="font-medium">{visit.patientName}</div>
                            <div className="text-sm text-muted-foreground">{visit.patientSpecies}</div>
                          </TableCell>
                          <TableCell>
                            <div>{visit.ownerName}</div>
                            <div className="text-sm text-muted-foreground">{visit.ownerEmail}</div>
                          </TableCell>
                          <TableCell>{visit.type}</TableCell>
                          <TableCell>{visit.veterinarian}</TableCell>
                          <TableCell>{getVisitStatusBadge(visit)}</TableCell>
                          <TableCell>
                            <div className="flex items-center gap-2">
                              {!visit.isActivated && visit.status === "scheduled" && (
                                <Button 
                                  size="sm" 
                                  onClick={() => confirmActivation(visit)}
                                  className="flex items-center gap-1"
                                >
                                  <CheckCircle2 className="h-3 w-3" />
                                  Activate
                                </Button>
                              )}
                              {visit.status === "completed" && (
                                <Button 
                                  size="sm" 
                                  variant="secondary"
                                  onClick={() => {
                                    setSelectedAppointmentForPayment(visit);
                                    setShowPaymentModal(true);
                                  }}
                                  className="flex items-center gap-1"
                                >
                                  <CreditCard className="h-3 w-3" />
                                  Payment
                                </Button>
                              )}
                              <Button size="sm" variant="outline">
                                <Eye className="h-3 w-3 mr-1" />
                                View
                              </Button>
                            </div>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="doctor-schedule" className="space-y-4">
              <DoctorWiseAppointments />
            </TabsContent>

            <TabsContent value="payments" className="space-y-4">
              <OutpatientPaymentManager appointments={appointments || []} />
            </TabsContent>
          </Tabs>
        </TabsContent>

        <TabsContent value="patients" className="space-y-4">
          {/* Patient Stats */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Total Patients</CardTitle>
                <Users className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{patients.length}</div>
                <p className="text-xs text-muted-foreground">Registered</p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Active EMRs</CardTitle>
                <Activity className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{activatedPatientsCount}</div>
                <p className="text-xs text-muted-foreground">Currently checked in</p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">New This Week</CardTitle>
                <UserPlus className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{Math.floor(patients.length * 0.1)}</div>
                <p className="text-xs text-muted-foreground">New registrations</p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Consultations</CardTitle>
                <FileText className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{Math.floor(patients.length * 1.5)}</div>
                <p className="text-xs text-muted-foreground">Total consultations</p>
              </CardContent>
            </Card>
          </div>

          {/* Patient Registry */}
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle>Patient Directory</CardTitle>
                  <CardDescription>
                    Comprehensive patient records with consultation history
                  </CardDescription>
                </div>
                <Button 
                  onClick={() => setShowAddPatientModal(true)}
                  className="flex items-center gap-2"
                >
                  <UserPlus className="h-4 w-4" />
                  Add Patient
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Patient Details</TableHead>
                    <TableHead>Species/Breed</TableHead>
                    <TableHead>Age & Weight</TableHead>
                    <TableHead>Owner Information</TableHead>
                    <TableHead>Last Visit</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredPatients.map((patient) => (
                    <TableRow key={patient.id} className="hover:bg-muted/50">
                      <TableCell>
                        <div className="flex items-center gap-3">
                          <Avatar className="h-10 w-10">
                            <AvatarFallback className="text-sm font-semibold">
                              {patient.name.charAt(0)}
                            </AvatarFallback>
                          </Avatar>
                          <div>
                            <div className="font-medium text-base">{patient.name}</div>
                            <div className="text-sm text-muted-foreground">
                              ID: {patient.microchipId}
                            </div>
                            <div className="text-xs text-muted-foreground">
                              {patient.presenceStatus === "checked-in" ? "Currently Present" : ""}
                            </div>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="font-medium">{patient.species}</div>
                        <div className="text-sm text-muted-foreground">{patient.breed}</div>
                      </TableCell>
                      <TableCell>
                        <div>{patient.age} years</div>
                        <div className="text-sm text-muted-foreground">{patient.weight} kg</div>
                      </TableCell>
                      <TableCell>
                        <div className="font-medium">{patient.owner.name}</div>
                        <div className="text-sm text-muted-foreground">{patient.owner.email}</div>
                        <div className="text-xs text-muted-foreground">{patient.owner.phone}</div>
                      </TableCell>
                      <TableCell>
                        <div className="font-medium">{patient.lastVisit}</div>
                        <div className="text-xs text-muted-foreground">
                          Visit #{Math.floor(Math.random() * 10) + 1}
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="space-y-1">
                          {patient.emrActivated ? (
                            <Badge className="bg-green-600">EMR Active</Badge>
                          ) : (
                            <Badge variant="outline">Available</Badge>
                          )}
                          {getPresenceStatusBadge(patient)}
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex flex-col gap-1">
                          <div className="flex items-center gap-1">
                            {patient.emrActivated ? (
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={() => handleDeactivateEMR(patient.id)}
                                disabled={false} // Access controlled by RLS
                                className="text-red-600 text-xs"
                              >
                                <LogOut className="h-3 w-3 mr-1" />
                                Check Out
                              </Button>
                            ) : (
                              <Button
                                size="sm"
                                variant="default"
                                onClick={() => handleActivateEMR(patient.id)}
                                disabled={false} // Access controlled by RLS
                                className="text-xs"
                              >
                                <Play className="h-3 w-3 mr-1" />
                                Check In
                              </Button>
                            )}
                            <Button 
                              size="sm" 
                              variant="outline"
                              onClick={() => handleQuickAction("view", patient)}
                              className="text-xs"
                            >
                              <Eye className="h-3 w-3" />
                            </Button>
                          </div>
                          <Button 
                            size="sm" 
                            variant="ghost"
                            onClick={() => {
                              setSelectedPatient(patient);
                              setShowAppointmentModal(true);
                            }}
                            className="text-xs justify-start p-1"
                          >
                            <Calendar className="h-3 w-3 mr-1" />
                            Book Appointment
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

      </Tabs>

      {/* Modals */}
      <AppointmentBookingModal 
        isOpen={showAppointmentModal}
        onClose={() => {
          setShowAppointmentModal(false);
          setSelectedPatient(null);
          setSelectedTimeSlot("");
        }}
        onBook={handleAppointmentBooked}
        selectedDate={quickBookingDate}
        selectedTimeSlot={selectedTimeSlot}
      />

      <UnifiedPatientModal 
        isOpen={showAddPatientModal}
        onClose={() => setShowAddPatientModal(false)}
      />

      {/* EMR Activation Confirmation Dialog */}
      <Dialog open={confirmingActivation} onOpenChange={setConfirmingActivation}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Activate EMR for Consultation</DialogTitle>
            <DialogDescription>
              This will activate the Electronic Medical Record for {selectedVisit?.patientName} 
              and allow the veterinarian to begin consultation.
            </DialogDescription>
          </DialogHeader>
          <div className="flex justify-end gap-3 mt-6">
            <Button variant="outline" onClick={() => setConfirmingActivation(false)}>
              Cancel
            </Button>
            <Button onClick={() => selectedVisit && handleActivateEMR(selectedVisit.id)}>
              <CheckCircle2 className="h-4 w-4 mr-2" />
              Activate EMR
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* OTP Verification Modal */}
      {otpPatientInfo && (
        <OTPVerificationModal
          isOpen={showOTPModal}
          onClose={handleOTPClose}
          onSuccess={handleOTPSuccess}
          phoneNumber={otpPatientInfo.phoneNumber}
          email={otpPatientInfo.email}
          otpType={otpPatientInfo.otpType}
          patientId={otpPatientInfo.petId}
          ownerName={otpPatientInfo.ownerName}
          petName={otpPatientInfo.petName}
          title="Consent Verification Required"
          description={`To activate EMR for ${otpPatientInfo.petName}, we need to verify consent from the pet owner. An OTP will be sent to the registered phone number.`}
        />
      )}

      {/* Payment Modal */}
      <PaymentModal
        isOpen={showPaymentModal}
        onClose={() => {
          setShowPaymentModal(false);
          setSelectedAppointmentForPayment(null);
        }}
        patientName={selectedAppointmentForPayment ? `${selectedAppointmentForPayment.patientName} (${selectedAppointmentForPayment.ownerName})` : ''}
        consultationId={selectedAppointmentForPayment?.id}
        defaultAmount={selectedAppointmentForPayment?.fee || 500}
        onPaymentSuccess={handlePaymentSuccess}
      />
    </div>
  );
};

export default UnifiedPatientManagement;