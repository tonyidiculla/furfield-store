import { Badge } from "@/shared/components/ui/badge";
import { Avatar, AvatarFallback } from "@/shared/components/ui/avatar";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/shared/components/ui/select";
import { Label } from "@/shared/components/ui/label";
import { Button } from "@/shared/components/ui/button";
import { useState } from "react";
import { 
  Clock, 
  User, 
  CheckCircle, 
  XCircle,
  AlertTriangle,
  Stethoscope
} from "lucide-react";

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

interface VetAvailabilityWidgetProps {
  vetMembers: Vet[];
  selectedDate: Date;
}

const VetAvailabilityWidget = ({ vetMembers, selectedDate }: VetAvailabilityWidgetProps) => {
  const [selectedTimeSlot, setSelectedTimeSlot] = useState<{vetId: string, time: string} | null>(null);

  const availableVets = vetMembers.filter(vet => vet.isAvailable);

  const getInitials = (name: string) => {
    return name
      .split(' ')
      .map(n => n[0])
      .join('')
      .toUpperCase();
  };

  const handleTimeSlotSelect = (vetId: string, time: string, vetName: string) => {
    setSelectedTimeSlot({ vetId, time });
  };

  if (availableVets.length === 0) {
    return (
      <div className="text-center py-8 text-muted-foreground">
        <User className="h-8 w-8 mx-auto mb-2 opacity-50" />
        <p className="text-sm">No veterinarians available for this date</p>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {availableVets.map((vet) => (
        <div key={vet.id} className="border rounded-lg p-3 bg-background hover:bg-muted/30 transition-colors">
          {/* Vet Info */}
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <Avatar className="h-8 w-8">
                <AvatarFallback className="text-xs bg-primary text-primary-foreground">
                  {getInitials(vet.name)}
                </AvatarFallback>
              </Avatar>
              <div>
                <h4 className="font-medium text-sm">{vet.name}</h4>
                <p className="text-xs text-muted-foreground">{vet.department}</p>
              </div>
            </div>
            <Badge variant="default" className="bg-green-100 text-green-800 border-green-300 text-xs">
              Available
            </Badge>
          </div>

          {/* Specializations - Compact */}
          {vet.specializations && vet.specializations.length > 0 && (
            <div className="mb-3">
              <div className="flex flex-wrap gap-1">
                {vet.specializations.slice(0, 2).map((spec, index) => (
                  <Badge 
                    key={index} 
                    variant="outline" 
                    className="text-xs px-1.5 py-0.5"
                  >
                    {spec}
                  </Badge>
                ))}
                {vet.specializations.length > 2 && (
                  <Badge variant="outline" className="text-xs px-1.5 py-0.5">
                    +{vet.specializations.length - 2}
                  </Badge>
                )}
              </div>
            </div>
          )}

          {/* Available Times - Horizontal Layout */}
          <div>
            <p className="text-xs font-medium text-muted-foreground mb-2 flex items-center gap-1">
              <Clock className="h-3 w-3" />
              Available Times
            </p>
            {vet.availableTimes.length > 0 ? (
              <div className="flex flex-wrap gap-1">
                {vet.availableTimes.map((time, index) => (
                  <Button
                    key={index}
                    variant={selectedTimeSlot?.vetId === vet.id && selectedTimeSlot?.time === time ? "default" : "outline"}
                    size="sm"
                    className="text-xs h-7 px-2"
                    onClick={() => handleTimeSlotSelect(vet.id, time, vet.name)}
                  >
                    {time}
                  </Button>
                ))}
              </div>
            ) : (
              <p className="text-xs text-muted-foreground">No available times</p>
            )}
          </div>
        </div>
      ))}

      {/* Selected Time Confirmation */}
      {selectedTimeSlot && (
        <div className="p-3 bg-blue-50 border border-blue-200 rounded-lg">
          <div className="flex items-center gap-2 text-blue-800">
            <CheckCircle className="h-4 w-4" />
            <span className="text-sm font-medium">
              {selectedTimeSlot.time} with {availableVets.find(v => v.id === selectedTimeSlot.vetId)?.name}
            </span>
          </div>
        </div>
      )}

      {/* Staffing Alert */}
      {availableVets.length > 0 && vetMembers.filter(v => !v.isAvailable).length > 0 && (
        <div className="p-3 bg-amber-50 border border-amber-200 rounded-lg">
          <div className="flex items-center gap-2 text-amber-800 mb-1">
            <AlertTriangle className="h-4 w-4" />
            <span className="text-sm font-medium">Staffing Alert</span>
          </div>
          <p className="text-xs text-amber-700">
            {vetMembers.filter(v => !v.isAvailable).length} veterinarian(s) unavailable today. 
            Consider scheduling appointments with available staff.
          </p>
        </div>
      )}
    </div>
  );
};

export default VetAvailabilityWidget;