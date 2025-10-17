import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/shared/components/ui/card";
import { Button } from "@/shared/components/ui/button";
import { Badge } from "@/shared/components/ui/badge";
import { Input } from "@/shared/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/shared/components/ui/select";
import { 
  Calendar as CalendarIcon, 
  Clock, 
  User, 
  Plus,
  Search,
  UserCheck,
  AlertCircle,
  Play,
  CheckCircle,
  Activity
} from "lucide-react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/shared/components/ui/table";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/shared/components/ui/dialog";
import { format } from "date-fns";
import { useAppointments } from "@/shared/hooks/useAppointments";
import { useVeterinarians } from "@/shared/hooks/useVeterinarians";
import { useAsyncOperation } from "@/shared/hooks/useAsyncOperation";
// import EnhancedAppointmentBookingModal from "./modals/EnhancedAppointmentBookingModal";
import VetAvailabilityWidget from "./VetAvailabilityWidget";
import { Appointment } from "@/types/appointment";

const IntegratedAppointmentCalendar = () => {
  const [selectedDate, setSelectedDate] = useState<Date>(new Date());
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [staffFilter, setStaffFilter] = useState("all");
  const [showBookingModal, setShowBookingModal] = useState(false);
  const [selectedTimeSlot, setSelectedTimeSlot] = useState<string>("");
  const [selectedAppointment, setSelectedAppointment] = useState<Appointment | null>(null);
  const [showActivationModal, setShowActivationModal] = useState(false);

  const selectedDateString = format(selectedDate, "yyyy-MM-dd");
  const { appointments, loading, updateAppointment } = useAppointments(selectedDateString);
  const { veterinarians } = useVeterinarians();

  const activationOperation = useAsyncOperation({
    successMessage: "EMR activated successfully",
    errorMessage: "Failed to activate EMR"
  });

  const timeSlots = [
    "08:00", "08:30", "09:00", "09:30", "10:00", "10:30",
    "11:00", "11:30", "12:00", "12:30", "13:00", "13:30", 
    "14:00", "14:30", "15:00", "15:30", "16:00", "16:30",
    "17:00", "17:30", "18:00", "18:30", "19:00", "19:30"
  ];

  const filteredAppointments = appointments.filter(appointment => {
    const matchesSearch = appointment.owner_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         appointment.pet_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         appointment.appointment_type.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === "all" || appointment.status === statusFilter;
    const matchesStaff = staffFilter === "all" || appointment.veterinarian_id === staffFilter;
    return matchesSearch && matchesStatus && matchesStaff;
  });

  const getStatusBadge = (appointment: Appointment) => {
    switch (appointment.status) {
      case "scheduled":
        return <Badge variant="outline">Scheduled</Badge>;
      case "checked-in":
        return <Badge variant="secondary">Checked In</Badge>;
      case "in-progress":
        return <Badge variant="default">In Progress</Badge>;
      case "completed":
        return <Badge className="bg-green-600">Completed</Badge>;
      case "cancelled":
        return <Badge variant="destructive">Cancelled</Badge>;
      default:
        return <Badge variant="outline">{appointment.status}</Badge>;
    }
  };

  const getAvailableVetsForTimeSlot = (timeSlot: string) => {
    return veterinarians.filter(vet => {
      // In a real implementation, check vet availability schedule
      return true; // Simplified for now
    });
  };

  const getAvailableSlots = () => {
    const bookedTimes = appointments.map(apt => apt.appointment_time);
    return timeSlots.filter(slot => {
      const hasBooking = bookedTimes.includes(slot);
      const hasAvailableVets = getAvailableVetsForTimeSlot(slot).length > 0;
      return !hasBooking && hasAvailableVets;
    });
  };

  const handleTimeSlotClick = (timeSlot: string) => {
    setSelectedTimeSlot(timeSlot);
    setShowBookingModal(true);
  };

  const handleAppointmentBooked = async (newAppointmentData: any) => {
    setShowBookingModal(false);
    setSelectedTimeSlot("");
  };

  const handleActivateAppointment = (appointment: Appointment) => {
    setSelectedAppointment(appointment);
    setShowActivationModal(true);
  };

  const confirmActivation = async () => {
    if (!selectedAppointment) return;

    const result = await activationOperation.execute(async () => {
      return updateAppointment(selectedAppointment.id, {
        status: 'checked-in'
      });
    });

    if (result) {
      setShowActivationModal(false);
      setSelectedAppointment(null);
    }
  };

  const todaysAppointments = filteredAppointments;
  const activeAppointments = todaysAppointments.filter(apt => apt.status === 'checked-in' || apt.status === 'in-progress');
  const pendingActivation = todaysAppointments.filter(apt => apt.status === 'scheduled');
  
  // Check if selected date is today
  const isToday = selectedDate.toDateString() === new Date().toDateString();
  const dateLabel = isToday ? "Today's" : format(selectedDate, "MMM d");
  const scheduledLabel = isToday ? "Scheduled for today" : `Scheduled for ${format(selectedDate, "MMM d")}`;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">Appointment Management</h2>
          <p className="text-muted-foreground">Schedule appointments and activate EMR access</p>
        </div>
        <Button onClick={() => setShowBookingModal(true)}>
          <Plus className="h-4 w-4 mr-2" />
          New Appointment
        </Button>
      </div>

      {/* Quick Stats */}
      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">{dateLabel} Appointments</CardTitle>
            <Clock className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{todaysAppointments.length}</div>
            <p className="text-xs text-muted-foreground">{scheduledLabel}</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">EMR Active</CardTitle>
            <Activity className="h-4 w-4 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">{activeAppointments.length}</div>
            <p className="text-xs text-muted-foreground">Ready for consultation</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Pending Check-in</CardTitle>
            <UserCheck className="h-4 w-4 text-orange-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-orange-600">{pendingActivation.length}</div>
            <p className="text-xs text-muted-foreground">Awaiting activation</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Available Slots</CardTitle>
            <CalendarIcon className="h-4 w-4 text-blue-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-blue-600">{getAvailableSlots().length}</div>
            <p className="text-xs text-muted-foreground">Open time slots</p>
          </CardContent>
        </Card>
      </div>

      {/* Date Bar */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <CalendarIcon className="h-5 w-5" />
            Select Date
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex gap-2 overflow-x-auto pb-2">
            {Array.from({ length: 14 }, (_, i) => {
              const date = new Date();
              date.setDate(date.getDate() + i);
              const isSelected = selectedDate.toDateString() === date.toDateString();
              const isToday = new Date().toDateString() === date.toDateString();
              
              return (
                <Button
                  key={i}
                  variant={isSelected ? "default" : "outline"}
                  className={`min-w-[80px] flex-col h-20 ${isToday ? 'ring-2 ring-primary' : ''}`}
                  onClick={() => setSelectedDate(date)}
                >
                  <span className="text-xs">{format(date, "EEE")}</span>
                  <span className="text-lg font-bold">{format(date, "d")}</span>
                  <span className="text-xs">{format(date, "MMM")}</span>
                </Button>
              );
            })}
          </div>
        </CardContent>
      </Card>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Vet Availability */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <UserCheck className="h-5 w-5" />
              Vet Availability - {format(selectedDate, "MMM d, yyyy")}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <VetAvailabilityWidget 
              vetMembers={veterinarians.map(vet => ({
                id: vet.id,
                name: `${vet.first_name} ${vet.last_name}`,
                department: vet.department || 'Veterinary',
                position: vet.position || 'Veterinarian',
                specializations: Array.isArray(vet.specializations) ? vet.specializations : (vet.specializations ? [vet.specializations] : []),
                isAvailable: true,
                availableTimes: timeSlots,
                shiftStart: "08:00",
                shiftEnd: "18:00"
              }))}
              selectedDate={selectedDate}
            />
          </CardContent>
        </Card>

        {/* Available Time Slots */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Clock className="h-5 w-5" />
              Available Times
            </CardTitle>
            <CardDescription>Click to book appointment</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 gap-2">
              {getAvailableSlots().map((slot) => (
                <Button
                  key={slot}
                  variant="outline"
                  size="sm"
                  className="text-xs"
                  onClick={() => handleTimeSlotClick(slot)}
                >
                  {slot}
                </Button>
              ))}
              {getAvailableSlots().length === 0 && (
                <div className="col-span-2 text-center text-sm text-muted-foreground py-4">
                  <AlertCircle className="h-4 w-4 mx-auto mb-2" />
                  No available time slots
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Appointments Table */}
      <Card>
        <CardHeader>
          <CardTitle>{dateLabel} Appointments</CardTitle>
          <CardDescription>
            {format(selectedDate, "MMMM d, yyyy")}
          </CardDescription>
          <div className="flex gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search appointments..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-8"
              />
            </div>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-40">
                <SelectValue placeholder="Filter by status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Status</SelectItem>
                <SelectItem value="scheduled">Scheduled</SelectItem>
                <SelectItem value="checked-in">Checked In</SelectItem>
                <SelectItem value="in-progress">In Progress</SelectItem>
                <SelectItem value="completed">Completed</SelectItem>
                <SelectItem value="cancelled">Cancelled</SelectItem>
              </SelectContent>
            </Select>
            <Select value={staffFilter} onValueChange={setStaffFilter}>
              <SelectTrigger className="w-48">
                <SelectValue placeholder="Filter by staff" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Staff</SelectItem>
                {veterinarians.map((vet) => (
                  <SelectItem key={vet.id} value={vet.id}>
                    {vet.first_name} {vet.last_name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="flex items-center justify-center py-8">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
            </div>
          ) : filteredAppointments.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              <CalendarIcon className="h-8 w-8 mx-auto mb-2 opacity-50" />
              <p className="text-sm">No appointments found</p>
            </div>
          ) : (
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
                {filteredAppointments.map((appointment) => (
                  <TableRow key={appointment.id}>
                    <TableCell className="font-medium">
                      {appointment.appointment_time}
                    </TableCell>
                    <TableCell>
                      <div>
                        <p className="font-medium">{appointment.pet_name}</p>
                        <p className="text-sm text-muted-foreground">
                          {appointment.pet_species} • {appointment.pet_breed || 'Mixed'}
                        </p>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div>
                        <p className="font-medium">{appointment.owner_name}</p>
                        <p className="text-sm text-muted-foreground">
                          {appointment.owner_phone}
                        </p>
                      </div>
                    </TableCell>
                    <TableCell>{appointment.appointment_type}</TableCell>
                    <TableCell>{appointment.veterinarian_name}</TableCell>
                    <TableCell>{getStatusBadge(appointment)}</TableCell>
                    <TableCell>
                      <div className="flex gap-2">
                        {appointment.status === 'scheduled' ? (
                          <Button 
                            size="sm"
                            variant="outline"
                            onClick={() => handleActivateAppointment(appointment)}
                          >
                            <UserCheck className="h-3 w-3 mr-1" />
                            Check In
                          </Button>
                        ) : appointment.status === 'checked-in' ? (
                          <Button 
                            size="sm"
                            onClick={() => handleActivateAppointment(appointment)}
                          >
                            <Play className="h-3 w-3 mr-1" />
                            Start
                          </Button>
                        ) : null}
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      {/* Modals */}
      <EnhancedAppointmentBookingModal
        isOpen={showBookingModal}
        onClose={() => setShowBookingModal(false)}
        onBook={handleAppointmentBooked}
        selectedDate={selectedDate}
        selectedTimeSlot={selectedTimeSlot}
      />

      <Dialog open={showActivationModal} onOpenChange={setShowActivationModal}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Activate EMR for {selectedAppointment?.pet_name}</DialogTitle>
            <DialogDescription>
              This will check in the patient and activate EMR access for the veterinarian.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowActivationModal(false)}>
              Cancel
            </Button>
            <Button 
              onClick={confirmActivation}
              disabled={activationOperation.loading}
            >
              {activationOperation.loading ? "Activating..." : "Activate EMR"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default IntegratedAppointmentCalendar;