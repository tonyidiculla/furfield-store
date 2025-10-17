import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/shared/components/ui/card";
import { Badge } from "@/shared/components/ui/badge";
import { Button } from "@/shared/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/shared/components/ui/select";
import { 
  Clock, 
  User, 
  Phone, 
  Mail, 
  PawPrint,
  Stethoscope,
  Calendar,
  Play,
  AlertCircle,
  CheckCircle,
  Activity
} from "lucide-react";
import { format } from "date-fns";
import { useAppointments } from "@/shared/hooks/useAppointments";
import { useVeterinarians } from "@/shared/hooks/useVeterinarians";
import { Appointment } from "@/types/appointment";

interface ActiveAppointmentsContainerProps {
  onSelectAppointment?: (appointment: Appointment) => void;
}

const ActiveAppointmentsContainer = ({ onSelectAppointment }: ActiveAppointmentsContainerProps) => {
  const [selectedVeterinarian, setSelectedVeterinarian] = useState<string>("all");
  
  const todayDate = format(new Date(), "yyyy-MM-dd");
  const { appointments, loading } = useAppointments(todayDate);
  const { veterinarians } = useVeterinarians();

  // Filter appointments for today with active statuses
  const activeAppointments = appointments.filter(appointment => 
    ['scheduled', 'checked-in', 'in-progress'].includes(appointment.status)
  );

  // Filter by selected veterinarian
  const filteredAppointments = selectedVeterinarian === "all" 
    ? activeAppointments 
    : activeAppointments.filter(appointment => 
        appointment.veterinarian_id === selectedVeterinarian
      );

  const getPriorityColor = (priority: string) => {
    switch (priority.toLowerCase()) {
      case 'emergency':
        return 'destructive';
      case 'urgent':
        return 'secondary';
      case 'routine':
      default:
        return 'outline';
    }
  };

  const getStatusColor = (status: string) => {
    switch (status.toLowerCase()) {
      case 'scheduled':
        return 'outline';
      case 'checked-in':
        return 'secondary';
      case 'in-progress':
        return 'default';
      default:
        return 'outline';
    }
  };

  const getAppointmentIcon = (type: string) => {
    switch (type.toLowerCase()) {
      case 'surgery':
        return Stethoscope;
      case 'consultation':
      case 'general_checkup':
        return User;
      case 'vaccination':
        return Activity;
      default:
        return Calendar;
    }
  };

  if (loading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Activity className="h-5 w-5" />
            Active Appointments
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-center py-8">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center gap-2">
            <Activity className="h-5 w-5" />
            Active Appointments ({filteredAppointments.length})
          </CardTitle>
          <Select value={selectedVeterinarian} onValueChange={setSelectedVeterinarian}>
            <SelectTrigger className="w-48">
              <SelectValue placeholder="Filter by veterinarian" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Veterinarians</SelectItem>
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
        {filteredAppointments.length === 0 ? (
          <div className="text-center py-8 text-muted-foreground">
            <AlertCircle className="h-8 w-8 mx-auto mb-2 opacity-50" />
            <p className="text-sm">No active appointments found</p>
            <p className="text-xs">Appointments will appear here when patients check in</p>
          </div>
        ) : (
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {filteredAppointments.map((appointment) => {
              const IconComponent = getAppointmentIcon(appointment.appointment_type);
              
              return (
                <Card key={appointment.id} className="hover:shadow-md transition-shadow">
                  <CardContent className="p-4">
                    <div className="space-y-3">
                      {/* Header with time and priority */}
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <Clock className="h-4 w-4 text-muted-foreground" />
                          <span className="font-medium text-sm">
                            {appointment.appointment_time}
                          </span>
                        </div>
                        <div className="flex gap-1">
                          <Badge variant={getPriorityColor(appointment.priority)} className="text-xs">
                            {appointment.priority}
                          </Badge>
                          <Badge variant={getStatusColor(appointment.status)} className="text-xs">
                            {appointment.status}
                          </Badge>
                        </div>
                      </div>

                      {/* Pet and Owner Info */}
                      <div className="space-y-2">
                        <div className="flex items-center gap-2">
                          <PawPrint className="h-4 w-4 text-primary" />
                          <div>
                            <p className="font-medium text-sm">{appointment.pet_name}</p>
                            <p className="text-xs text-muted-foreground">
                              {appointment.pet_species} • {appointment.pet_breed || 'Mixed'}
                            </p>
                          </div>
                        </div>
                        
                        <div className="flex items-center gap-2">
                          <User className="h-4 w-4 text-muted-foreground" />
                          <div>
                            <p className="text-sm">{appointment.owner_name}</p>
                            <div className="flex items-center gap-3 text-xs text-muted-foreground">
                              <span className="flex items-center gap-1">
                                <Phone className="h-3 w-3" />
                                {appointment.owner_phone}
                              </span>
                              <span className="flex items-center gap-1">
                                <Mail className="h-3 w-3" />
                                {appointment.owner_email}
                              </span>
                            </div>
                          </div>
                        </div>
                      </div>

                      {/* Appointment Details */}
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <IconComponent className="h-4 w-4 text-muted-foreground" />
                          <span className="text-sm font-medium">{appointment.appointment_type}</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <Stethoscope className="h-4 w-4 text-muted-foreground" />
                          <span className="text-sm">{appointment.veterinarian_name}</span>
                        </div>
                        {appointment.chief_complaint && (
                          <p className="text-xs text-muted-foreground mt-1">
                            <strong>Chief Complaint:</strong> {appointment.chief_complaint}
                          </p>
                        )}
                      </div>

                      {/* Action Button */}
                      <div className="pt-2 border-t">
                        <Button 
                          size="sm" 
                          className="w-full"
                          onClick={() => onSelectAppointment?.(appointment)}
                        >
                          <Play className="h-3 w-3 mr-2" />
                          Start Consultation
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default ActiveAppointmentsContainer;