import { CalendarDays, Clock, Eye, Search, Calendar } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/shared/components/ui/card";
import { Badge } from "@/shared/components/ui/badge";
import { Button } from "@/shared/components/ui/button";
import { Input } from "@/shared/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/shared/components/ui/select";
import { Popover, PopoverContent, PopoverTrigger } from "@/shared/components/ui/popover";
import { Calendar as CalendarComponent } from "@/shared/components/ui/calendar";
import { useState } from "react";
import { format } from "date-fns";
import { cn } from "@/shared/lib/utils";
import { Employee } from "@/types/employee";

interface EmployeeSchedule {
  id: string;
  employee_id: string;
  schedule_date: string;
  shift_start: string;
  shift_end: string;
  status: string;
  notes?: string;
  employee?: Employee;
}

interface StaffOnDutyCardProps {
  employeeSchedules: EmployeeSchedule[];
  staffLoading: boolean;
  onViewDirectory?: (employeeId: string) => void;
  shiftConfigurations?: Array<{
    id: string;
    shift_name: string;
    start_time: string;
    end_time: string;
    color_class: string;
  }>;
}

export const StaffOnDutyCard = ({ employeeSchedules, staffLoading, onViewDirectory, shiftConfigurations = [] }: StaffOnDutyCardProps) => {
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedDate, setSelectedDate] = useState<Date>(new Date());
  const [selectedShift, setSelectedShift] = useState<string>("current");
  const [isDatePickerOpen, setIsDatePickerOpen] = useState(false);
  
  const now = new Date();
  const currentHour = now.getHours();
  const currentMinutes = now.getMinutes();
  const currentTimeInMinutes = currentHour * 60 + currentMinutes;
  
  // Get schedules for the selected date
  const selectedDateSchedules = employeeSchedules.filter(schedule => {
    const scheduleDate = new Date(schedule.schedule_date);
    return scheduleDate.toDateString() === selectedDate.toDateString();
  });
  
  // Filter schedules based on selected shift
  let filteredSchedules = selectedDateSchedules;
  
  if (selectedShift === "current") {
    // Show only staff currently on duty (existing logic)
    const currentTimeInMinutes = currentHour * 60 + currentMinutes;
    const isToday = selectedDate.toDateString() === now.toDateString();
    
    if (isToday) {
      filteredSchedules = selectedDateSchedules.filter(schedule => {
        if (schedule.status !== 'scheduled' && schedule.status !== 'confirmed') {
          return false;
        }

        const startTime = schedule.shift_start;
        const endTime = schedule.shift_end;
        
        if (startTime && endTime) {
          const [startHour, startMin = 0] = startTime.split(':').map(Number);
          const [endHour, endMin = 0] = endTime.split(':').map(Number);
          
          const shiftStart = startHour * 60 + startMin;
          let shiftEnd = endHour * 60 + endMin;
          
          if (shiftEnd <= shiftStart) {
            if (shiftEnd === 0) {
              return currentTimeInMinutes >= shiftStart;
            } else {
              return currentTimeInMinutes >= shiftStart || currentTimeInMinutes <= shiftEnd;
            }
          } else {
            return currentTimeInMinutes >= shiftStart && currentTimeInMinutes <= shiftEnd;
          }
        }
        
        return false;
      });
    } else {
      // For non-today dates, show all scheduled staff
      filteredSchedules = selectedDateSchedules.filter(schedule => 
        schedule.status === 'scheduled' || schedule.status === 'confirmed'
      );
    }
  } else if (selectedShift !== "all") {
    // Filter by specific shift
    const selectedShiftConfig = shiftConfigurations.find(s => s.id === selectedShift);
    if (selectedShiftConfig) {
      filteredSchedules = selectedDateSchedules.filter(schedule => 
        schedule.shift_start === selectedShiftConfig.start_time && 
        schedule.shift_end === selectedShiftConfig.end_time &&
        (schedule.status === 'scheduled' || schedule.status === 'confirmed')
      );
    }
  } else {
    // Show all scheduled staff for the day
    filteredSchedules = selectedDateSchedules.filter(schedule => 
      schedule.status === 'scheduled' || schedule.status === 'confirmed'
    );
  }

  // Remove duplicate employees and create unique staff list
  const uniqueEmployeeMap = new Map();
  filteredSchedules.forEach(schedule => {
    const employeeId = schedule.employee?.id || schedule.employee_id;
    if (!uniqueEmployeeMap.has(employeeId)) {
      uniqueEmployeeMap.set(employeeId, {
        id: employeeId,
        name: schedule.employee ? `${schedule.employee.first_name} ${schedule.employee.last_name}` : 'Unknown Employee',
        role: schedule.employee?.position || 'Unknown',
        department: schedule.employee?.department || 'Unknown',
        shift: `${schedule.shift_start} - ${schedule.shift_end}`,
        workingHours: `${schedule.shift_start} - ${schedule.shift_end}`,
        status: schedule.status,
        scheduleNotes: schedule.notes
      });
    }
  });
  
  const staffList = Array.from(uniqueEmployeeMap.values());

  // Filter staff based on search term
  const filteredStaff = staffList.filter(staff => 
    staff.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    staff.department.toLowerCase().includes(searchTerm.toLowerCase()) ||
    staff.role.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // Get display title based on selected view
  const getDisplayTitle = () => {
    const isToday = selectedDate.toDateString() === now.toDateString();
    const dateStr = isToday ? "Today" : format(selectedDate, "MMM d");
    
    if (selectedShift === "current" && isToday) {
      return "Staff on Duty - Current Shift";
    } else if (selectedShift === "all") {
      return `All Staff - ${dateStr}`;
    } else if (selectedShift === "current" && !isToday) {
      return `All Staff - ${dateStr}`;
    } else {
      const shiftConfig = shiftConfigurations.find(s => s.id === selectedShift);
      return `${shiftConfig?.shift_name || "Selected"} Shift - ${dateStr}`;
    }
  };

  const getDisplayDescription = () => {
    const isToday = selectedDate.toDateString() === now.toDateString();
    if (selectedShift === "current" && isToday) {
      return "Currently active staff members";
    } else {
      return `Schedule for ${format(selectedDate, "EEEE, MMMM d, yyyy")}`;
    }
  };

  if (staffLoading) {
    return (
      <Card className="h-fit">
        <CardHeader className="pb-3">
          <CardTitle className="flex items-center gap-2 text-base">
            <CalendarDays className="h-4 w-4" />
            {getDisplayTitle()}
          </CardTitle>
          <CardDescription className="text-xs">
            Loading current status...
          </CardDescription>
        </CardHeader>
        <CardContent className="pt-0">
          <div className="flex items-center justify-center py-4">
            <div className="flex items-center gap-2 text-sm">
              <div className="animate-spin rounded-full h-3 w-3 border-b-2 border-primary"></div>
              Loading...
            </div>
          </div>
        </CardContent>
      </Card>
    );
  }
  
  return (
    <Card className="h-fit">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="flex items-center gap-2 text-base">
              <CalendarDays className="h-4 w-4" />
              {getDisplayTitle()}
            </CardTitle>
            <CardDescription className="text-xs">
              {getDisplayDescription()}
            </CardDescription>
          </div>
          
          {/* Date and Shift Selectors */}
          <div className="flex items-center gap-2">
            {/* Date Picker */}
            <Popover open={isDatePickerOpen} onOpenChange={setIsDatePickerOpen}>
              <PopoverTrigger asChild>
                <Button
                  variant="outline"
                  size="sm"
                  className={cn(
                    "h-8 px-2 text-xs justify-start text-left font-normal",
                    !selectedDate && "text-muted-foreground"
                  )}
                >
                  <Calendar className="h-3 w-3 mr-1" />
                  {selectedDate ? format(selectedDate, "MMM d") : "Pick date"}
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-auto p-0" align="end">
                <CalendarComponent
                  mode="single"
                  selected={selectedDate}
                  onSelect={(date) => {
                    if (date) {
                      setSelectedDate(date);
                      setIsDatePickerOpen(false);
                    }
                  }}
                  initialFocus
                  className={cn("p-3 pointer-events-auto")}
                />
              </PopoverContent>
            </Popover>

            {/* Shift Selector */}
            <Select value={selectedShift} onValueChange={setSelectedShift}>
              <SelectTrigger className="h-8 w-24 text-xs">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="current">
                  <div className="flex items-center gap-1">
                    <Clock className="h-3 w-3" />
                    Current
                  </div>
                </SelectItem>
                <SelectItem value="all">All</SelectItem>
                {shiftConfigurations.map((shift) => (
                  <SelectItem key={shift.id} value={shift.id}>
                    {shift.shift_name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>
      </CardHeader>
      <CardContent className="pt-0">
        {filteredStaff.length === 0 ? (
          <>
            <div className="relative mb-3">
              <Search className="absolute left-2 top-1/2 transform -translate-y-1/2 h-3 w-3 text-muted-foreground" />
              <Input
                placeholder="Search staff..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-8 h-8 text-sm"
              />
            </div>
            <div className="text-center py-4 text-muted-foreground">
              <Clock className="h-6 w-6 mx-auto mb-1 opacity-50" />
              <p className="text-sm">No staff found</p>
            </div>
          </>
        ) : (
          <>
            {/* Active Staff Counter */}
            <div className="flex items-center justify-start mb-3">
              <span className="text-xs text-foreground font-semibold">
                {filteredStaff.length} {selectedShift === "current" && selectedDate.toDateString() === now.toDateString() ? "On Duty" : "Scheduled"}
              </span>
            </div>
            
            <div className="relative mb-3">
              <Search className="absolute left-2 top-1/2 transform -translate-y-1/2 h-3 w-3 text-muted-foreground" />
              <Input
                placeholder="Search staff..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-8 h-8 text-sm"
                readOnly={false}
              />
            </div>
            <div className="space-y-1 max-h-64 overflow-y-auto">
              {filteredStaff.map((staff, index) => (
                <div key={staff.id} className="flex items-center justify-between p-2 border rounded-md bg-card/30 hover:bg-card/50 transition-colors">
                  <div className="flex items-center gap-3 min-w-0 flex-1">
                    <div className={cn(
                      "w-2 h-2 rounded-full shrink-0",
                      selectedShift === "current" && selectedDate.toDateString() === now.toDateString() 
                        ? "bg-green-500" 
                        : "bg-blue-500"
                    )}></div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2">
                        <h4 className="font-medium text-sm truncate">{staff.name}</h4>
                        <Badge variant="outline" className="text-xs px-1 py-0">
                          {staff.department}
                        </Badge>
                      </div>
                      <div className="flex items-center gap-2 mt-0.5">
                        <p className="text-xs text-muted-foreground truncate">{staff.role}</p>
                        <span className="text-xs text-muted-foreground">•</span>
                        <p className="text-xs text-muted-foreground">{staff.shift}</p>
                      </div>
                    </div>
                  </div>
                  {onViewDirectory && (
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => onViewDirectory(staff.id)}
                      className="h-6 w-6 p-0 shrink-0 ml-2"
                      title="View Directory"
                    >
                      <Eye className="h-3 w-3" />
                    </Button>
                  )}
                </div>
              ))}
            </div>
            
            {filteredStaff.length > 6 && (
              <div className="text-center pt-2 border-t mt-2">
                <p className="text-xs text-muted-foreground">
                  Showing {filteredStaff.length} staff members
                </p>
              </div>
            )}
          </>
        )}
      </CardContent>
    </Card>
  );
};