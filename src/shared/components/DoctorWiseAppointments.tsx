import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/shared/components/ui/card";
import { Button } from "@/shared/components/ui/button";
import { Badge } from "@/shared/components/ui/badge";
import { Calendar } from "@/shared/components/ui/calendar";
import { Input } from "@/shared/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/shared/components/ui/tabs";
import { 
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/shared/components/ui/dropdown-menu";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/shared/components/ui/popover";
import { 
  Calendar as CalendarIcon, 
  Clock, 
  User, 
  Phone, 
  Mail, 
  Plus,
  Search,
  AlertCircle,
  Play,
  CheckCircle,
  Edit,
  Stethoscope,
  UserPlus,
  Calendar as CalIcon,
  ChevronDown
} from "lucide-react";
import { cn } from "@/shared/lib/utils";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/shared/components/ui/table";
import { format } from "date-fns";
import { toast } from "sonner";
import { useAppointments } from "@/shared/hooks/useAppointments";
import { useVeterinarians } from "@/shared/hooks/useVeterinarians";
import { useVeterinarianSchedules } from "@/shared/hooks/useVeterinarianSchedules";

interface Veterinarian {
  id: string;
  name: string;
  department: string;
  position: string;
  specializations: string[];
  isAvailable: boolean;
  availableTimes: string[];
  shiftStart: string;
  shiftEnd: string;
  avatar?: string;
}

interface Appointment {
  id: string;
  ownerName: string;
  ownerEmail: string;
  ownerPhone: string;
  petName: string;
  patientSpecies: string;
  patientBreed?: string;
  date: string;
  time: string;
  duration: number;
  type: string;
  status: "scheduled" | "in-progress" | "completed" | "cancelled";
  veterinarianId: string;
  veterinarianName: string;
  notes?: string;
  chiefComplaint?: string;
  priority: "routine" | "urgent" | "emergency";
}

interface DoctorWiseAppointmentsProps {
  onAppointmentBook?: (veterinarianId: string, timeSlot: string) => void;
  onAppointmentEdit?: (appointment: Appointment) => void;
  onAppointmentActivate?: (appointment: Appointment) => void;
}

const DoctorWiseAppointments = ({ 
  onAppointmentBook,
  onAppointmentEdit,
  onAppointmentActivate 
}: DoctorWiseAppointmentsProps) => {
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedVet, setSelectedVet] = useState<string>("all");
  const [selectedDate, setSelectedDate] = useState<Date>(new Date());

  // Fetch real data from hooks
  const selectedDateString = format(selectedDate, "yyyy-MM-dd");
  const { appointments: rawAppointments, loading: appointmentsLoading } = useAppointments(selectedDateString);
  const { veterinarians: rawVeterinarians, loading: vetsLoading } = useVeterinarians();
  const { 
    getAvailableTimeSlots, 
    isVeterinarianAvailable, 
    getVeterinarianShiftTimes, 
    loading: schedulesLoading 
  } = useVeterinarianSchedules(selectedDateString);

  // Transform real data to match component interface
  const veterinarians: Veterinarian[] = rawVeterinarians.map(vet => {
    const shiftTimes = getVeterinarianShiftTimes(vet.id, selectedDateString);
    const availableTimes = getAvailableTimeSlots(vet.id, selectedDateString);
    
    return {
      id: vet.id,
      name: `Dr. ${vet.full_name}`,
      department: vet.department,
      position: vet.position,
      specializations: vet.specializations || [],
      isAvailable: shiftTimes.isAvailable,
      availableTimes: availableTimes,
      shiftStart: shiftTimes.shiftStart || "09:00",
      shiftEnd: shiftTimes.shiftEnd || "17:00"
    };
  });

  const appointments: Appointment[] = rawAppointments.map(apt => ({
    id: apt.id,
    ownerName: apt.owner_name,
    ownerEmail: apt.owner_email,
    ownerPhone: apt.owner_phone || "",
    petName: apt.pet_name,
    patientSpecies: apt.pet_species,
    patientBreed: apt.pet_breed || "",
    date: apt.appointment_date,
    time: apt.appointment_time.substring(0, 5), // Remove seconds from HH:MM:SS format
    duration: apt.duration_minutes,
    type: apt.appointment_type,
    status: apt.status as "scheduled" | "in-progress" | "completed" | "cancelled",
    veterinarianId: apt.veterinarian_id || "",
    veterinarianName: apt.veterinarian_name || "",
    chiefComplaint: apt.chief_complaint || "",
    priority: apt.priority as "routine" | "urgent" | "emergency",
    notes: apt.notes || ""
  }));

  const dateLabel = selectedDate.toDateString() === new Date().toDateString() ? "Today" : format(selectedDate, "MMM d");

  // Show loading state
  if (appointmentsLoading || vetsLoading || schedulesLoading) {
    return (
      <div className="flex items-center justify-center py-8">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }

  // Filter appointments by search term and vet (date already filtered by useAppointments hook)
  const filteredAppointments = appointments.filter(apt => {
    const matchesSearch = searchTerm === "" || 
      apt.ownerName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      apt.petName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      apt.type.toLowerCase().includes(searchTerm.toLowerCase()) ||
      apt.veterinarianName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      apt.patientSpecies.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (apt.patientBreed && apt.patientBreed.toLowerCase().includes(searchTerm.toLowerCase())) ||
      (apt.ownerPhone && apt.ownerPhone.toLowerCase().includes(searchTerm.toLowerCase())) ||
      (apt.ownerEmail && apt.ownerEmail.toLowerCase().includes(searchTerm.toLowerCase()));
    const matchesVet = selectedVet === "all" || apt.veterinarianId === selectedVet;
    
    return matchesSearch && matchesVet;
  });

  // Group appointments by veterinarian
  const appointmentsByVet = veterinarians.reduce((acc, vet) => {
    acc[vet.id] = filteredAppointments.filter(apt => apt.veterinarianId === vet.id);
    return acc;
  }, {} as Record<string, Appointment[]>);

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "scheduled":
        return <Badge variant="default">Scheduled</Badge>;
      case "in-progress":
        return <Badge variant="secondary">In Progress</Badge>;
      case "completed":
        return <Badge className="bg-green-600">Completed</Badge>;
      case "cancelled":
        return <Badge variant="destructive">Cancelled</Badge>;
      default:
        return <Badge variant="outline">{status}</Badge>;
    }
  };

  const getPriorityBadge = (priority: string) => {
    switch (priority) {
      case "routine":
        return <Badge variant="outline" className="text-xs">Routine</Badge>;
      case "urgent":
        return <Badge variant="default" className="bg-orange-600 text-xs">Urgent</Badge>;
      case "emergency":
        return <Badge variant="destructive" className="text-xs">Emergency</Badge>;
      default:
        return <Badge variant="outline" className="text-xs">{priority}</Badge>;
    }
  };

  const getAvailableSlots = (vet: Veterinarian) => {
    // Filter out booked times from the available times (which come from roster)
    const bookedTimes = appointmentsByVet[vet.id]?.map(apt => apt.time) || [];
    return vet.availableTimes.filter(time => !bookedTimes.includes(time));
  };

  return (
    <div className="space-y-6">
      {/* Header with search and filters */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">Doctor-wise Appointments</h2>
          <p className="text-muted-foreground">{format(selectedDate, "MMMM d, yyyy")}</p>
        </div>
        <div className="flex items-center gap-4">
          <Popover>
            <PopoverTrigger asChild>
              <Button
                variant={"outline"}
                className={cn(
                  "w-[240px] justify-start text-left font-normal",
                  "text-muted-foreground"
                )}
              >
                <CalendarIcon className="mr-2 h-4 w-4" />
                {format(selectedDate, "PPP")}
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-auto p-0" align="start">
              <Calendar
                mode="single"
                selected={selectedDate}
                onSelect={(date) => date && setSelectedDate(date)}
                initialFocus
                className={cn("p-3 pointer-events-auto")}
              />
            </PopoverContent>
          </Popover>
          <div className="relative">
            <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search appointments..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-8 w-64"
            />
          </div>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" className="min-w-[200px] justify-between bg-background">
                {selectedVet === "all" 
                  ? "All Doctors" 
                  : `Dr. ${veterinarians.find(v => v.id === selectedVet)?.name.replace('Dr. ', '')}`
                }
                <ChevronDown className="ml-2 h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent className="min-w-[200px] bg-background z-50 border shadow-lg">
              <DropdownMenuItem 
                onClick={() => setSelectedVet("all")}
                className="cursor-pointer hover:bg-muted"
              >
                All Doctors
              </DropdownMenuItem>
              {veterinarians.map((vet) => (
                <DropdownMenuItem
                  key={vet.id}
                  onClick={() => setSelectedVet(vet.id)}
                  className="cursor-pointer hover:bg-muted"
                >
                  {vet.name}
                </DropdownMenuItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>

      {/* Doctor Cards */}
      <div className="grid gap-6">
        {veterinarians
          .filter(vet => selectedVet === "all" || vet.id === selectedVet)
          .map((vet) => (
          <Card key={vet.id} className="w-full">
            <CardHeader>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <div className="h-12 w-12 bg-primary/10 rounded-full flex items-center justify-center">
                    <Stethoscope className="h-6 w-6 text-primary" />
                  </div>
                  <div>
                    <CardTitle className="flex items-center gap-2">
                      {vet.name}
                      {vet.isAvailable ? (
                        <Badge variant="default" className="bg-green-600">Available</Badge>
                      ) : (
                        <Badge variant="secondary">Unavailable</Badge>
                      )}
                    </CardTitle>
                    <CardDescription>
                      {vet.position} • {vet.department}
                    </CardDescription>
                    <div className="flex gap-1 mt-1">
                      {vet.specializations.slice(0, 2).map((spec) => (
                        <Badge key={spec} variant="outline" className="text-xs">{spec}</Badge>
                      ))}
                      {vet.specializations.length > 2 && (
                        <Badge variant="outline" className="text-xs">
                          +{vet.specializations.length - 2} more
                        </Badge>
                      )}
                    </div>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-sm text-muted-foreground">
                    Shift: {vet.shiftStart} - {vet.shiftEnd}
                  </p>
                  <p className="text-sm font-medium">
                    {appointmentsByVet[vet.id]?.length || 0} appointments
                  </p>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <div className="grid lg:grid-cols-3 gap-6">
                {/* Schedule Timeline */}
                <div className="lg:col-span-2">
                  <h4 className="font-semibold mb-4 flex items-center gap-2">
                    <Clock className="h-4 w-4" />
                    {dateLabel} Schedule
                  </h4>
                  {appointmentsByVet[vet.id]?.length === 0 ? (
                    <div className="text-center py-8 text-muted-foreground border rounded-lg">
                      <CalendarIcon className="h-8 w-8 mx-auto mb-2 opacity-50" />
                      <p className="text-sm">No appointments scheduled</p>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {appointmentsByVet[vet.id]?.map((apt) => (
                        <div key={apt.id} className="flex items-center justify-between p-4 border rounded-lg hover:bg-muted/50">
                          <div className="flex items-center gap-4">
                            <div className="text-center min-w-[60px]">
                              <div className="font-bold text-lg">{apt.time}</div>
                              <div className="text-xs text-muted-foreground">{apt.duration}min</div>
                            </div>
                            <div className="flex-1">
                              <div className="flex items-center gap-2 mb-1">
                                <p className="font-medium">{apt.ownerName}</p>
                                {getPriorityBadge(apt.priority)}
                              </div>
                              <p className="text-sm text-muted-foreground">{apt.petName}</p>
                              <p className="text-xs text-muted-foreground">{apt.type}</p>
                              {apt.chiefComplaint && (
                                <p className="text-xs text-blue-600 mt-1">"{apt.chiefComplaint}"</p>
                              )}
                            </div>
                          </div>
                          <div className="flex items-center gap-2">
                            {getStatusBadge(apt.status)}
                            <div className="flex gap-1">
                              <Button 
                                variant="ghost" 
                                size="sm"
                                onClick={() => onAppointmentEdit?.(apt)}
                              >
                                <Edit className="h-4 w-4" />
                              </Button>
                              {apt.status === "scheduled" && (
                                <Button 
                                  variant="ghost" 
                                  size="sm"
                                  onClick={() => onAppointmentActivate?.(apt)}
                                >
                                  <Play className="h-4 w-4" />
                                </Button>
                              )}
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Available Time Slots */}
                <div>
                  <h4 className="font-semibold mb-4 flex items-center gap-2">
                    <Plus className="h-4 w-4" />
                    Available Slots
                  </h4>
                  {vet.isAvailable ? (
                    <div className="grid grid-cols-2 gap-2">
                      {getAvailableSlots(vet).slice(0, 8).map((slot) => (
                        <Button
                          key={slot}
                          variant="outline"
                          size="sm"
                          className="text-xs"
                          onClick={() => onAppointmentBook?.(vet.id, slot)}
                        >
                          {slot}
                        </Button>
                      ))}
                      {getAvailableSlots(vet).length === 0 && (
                        <div className="col-span-2 text-center text-xs text-muted-foreground py-4">
                          <AlertCircle className="h-4 w-4 mx-auto mb-2" />
                          No available slots
                        </div>
                      )}
                    </div>
                  ) : (
                    <div className="text-center text-xs text-muted-foreground py-4 border rounded-lg">
                      <AlertCircle className="h-4 w-4 mx-auto mb-2" />
                      Doctor unavailable today
                    </div>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
};

export default DoctorWiseAppointments;