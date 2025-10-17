import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/shared/components/ui/card";
import { Button } from "@/shared/components/ui/button";
import { Badge } from "@/shared/components/ui/badge";
import { Calendar } from "@/shared/components/ui/calendar";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/shared/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/shared/components/ui/select";
import { Label } from "@/shared/components/ui/label";
import { Input } from "@/shared/components/ui/input";
import { Textarea } from "@/shared/components/ui/textarea";
import { Plus, Calendar as CalendarIcon, Clock, Users, AlertCircle } from "lucide-react";

const StaffScheduling = () => {
  const [selectedDate, setSelectedDate] = useState<Date | undefined>(new Date());
  const [isDialogOpen, setIsDialogOpen] = useState(false);

  // Mock data for demonstration
  const todaySchedule = [
    {
      id: 1,
      staff: "Dr. Sarah Johnson",
      department: "Veterinary",
      shiftStart: "08:00",
      shiftEnd: "18:00",
      status: "scheduled",
      breakDuration: 60,
      location: "Room 1-3"
    },
    {
      id: 2,
      staff: "Mike Thompson",
      department: "Pharmacy",
      shiftStart: "09:00",
      shiftEnd: "17:00",
      status: "in_progress",
      breakDuration: 30,
      location: "Pharmacy"
    },
    {
      id: 3,
      staff: "Emily Rodriguez",
      department: "Reception",
      shiftStart: "07:00",
      shiftEnd: "15:00",
      status: "completed",
      breakDuration: 30,
      location: "Front Desk"
    },
    {
      id: 4,
      staff: "James Wilson",
      department: "Nursing",
      shiftStart: "10:00",
      shiftEnd: "18:00",
      status: "absent",
      breakDuration: 30,
      location: "Surgery Ward"
    },
    {
      id: 5,
      staff: "Lisa Chen",
      department: "Administration",
      shiftStart: "08:30",
      shiftEnd: "16:30",
      status: "sick_leave",
      breakDuration: 30,
      location: "Admin Office"
    }
  ];

  const upcomingShifts = [
    {
      date: "2024-08-05",
      day: "Monday",
      totalShifts: 12,
      coverage: 95,
      alerts: 1
    },
    {
      date: "2024-08-06",
      day: "Tuesday", 
      totalShifts: 14,
      coverage: 100,
      alerts: 0
    },
    {
      date: "2024-08-07",
      day: "Wednesday",
      totalShifts: 13,
      coverage: 85,
      alerts: 2
    },
    {
      date: "2024-08-08",
      day: "Thursday",
      totalShifts: 15,
      coverage: 90,
      alerts: 1
    }
  ];

  const staff = [
    "Dr. Sarah Johnson",
    "Mike Thompson", 
    "Emily Rodriguez",
    "James Wilson",
    "Lisa Chen",
    "Dr. Amanda Miller",
    "Tom Anderson",
    "Jennifer Lee"
  ];

  const getStatusColor = (status: string) => {
    switch (status) {
      case "scheduled": return "default";
      case "in_progress": return "default";
      case "completed": return "default";
      case "absent": return "destructive";
      case "sick_leave": return "secondary";
      case "vacation": return "secondary";
      default: return "outline";
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case "in_progress": return "In Progress";
      case "sick_leave": return "Sick Leave";
      default: return status.charAt(0).toUpperCase() + status.slice(1);
    }
  };

  const getCoverageColor = (coverage: number) => {
    if (coverage >= 95) return "text-green-600";
    if (coverage >= 85) return "text-yellow-600";
    return "text-red-600";
  };

  return (
    <div className="space-y-6">
      <div className="grid gap-6 md:grid-cols-3">
        {/* Calendar */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <CalendarIcon className="h-5 w-5" />
              Schedule Calendar
            </CardTitle>
            <CardDescription>Select a date to view schedules</CardDescription>
          </CardHeader>
          <CardContent>
            <Calendar
              mode="single"
              selected={selectedDate}
              onSelect={setSelectedDate}
              className="rounded-md border"
            />
          </CardContent>
        </Card>

        {/* Today's Schedule */}
        <Card className="md:col-span-2">
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="flex items-center gap-2">
                  <Clock className="h-5 w-5" />
                  Today's Schedule
                </CardTitle>
                <CardDescription>
                  {selectedDate?.toLocaleDateString()} - Staff work schedules
                </CardDescription>
              </div>
              <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
                <DialogTrigger asChild>
                  <Button className="flex items-center gap-2">
                    <Plus className="h-4 w-4" />
                    Add Shift
                  </Button>
                </DialogTrigger>
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle>Schedule New Shift</DialogTitle>
                    <DialogDescription>
                      Create a new shift assignment for a staff member
                    </DialogDescription>
                  </DialogHeader>
                  <div className="grid gap-4 py-4">
                    <div className="space-y-2">
                      <Label htmlFor="staff">Staff Member</Label>
                      <Select>
                        <SelectTrigger>
                          <SelectValue placeholder="Select staff member" />
                        </SelectTrigger>
                        <SelectContent>
                          {staff.map((staffMember) => (
                            <SelectItem key={staffMember} value={staffMember.toLowerCase().replace(' ', '_')}>
                              {staffMember}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="date">Date</Label>
                      <Input id="date" type="date" />
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label htmlFor="shiftStart">Shift Start</Label>
                        <Input id="shiftStart" type="time" />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="shiftEnd">Shift End</Label>
                        <Input id="shiftEnd" type="time" />
                      </div>
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="breakDuration">Break Duration (minutes)</Label>
                      <Input id="breakDuration" type="number" placeholder="30" />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="notes">Notes</Label>
                      <Textarea 
                        id="notes" 
                        placeholder="Any additional notes for this shift"
                        rows={3}
                      />
                    </div>
                    <div className="flex justify-end gap-3">
                      <Button variant="outline" onClick={() => setIsDialogOpen(false)}>
                        Cancel
                      </Button>
                      <Button>Schedule Shift</Button>
                    </div>
                  </div>
                </DialogContent>
              </Dialog>
            </div>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {todaySchedule.map((shift) => (
                <div key={shift.id} className="flex items-center justify-between p-3 border rounded-lg">
                  <div className="flex items-center gap-3">
                    <div className="h-10 w-10 bg-muted rounded-full flex items-center justify-center">
                      <Users className="h-5 w-5 text-muted-foreground" />
                    </div>
                    <div>
                      <p className="font-medium">{shift.staff}</p>
                      <p className="text-sm text-muted-foreground">
                        {shift.department} • {shift.location}
                      </p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="font-medium">
                      {shift.shiftStart} - {shift.shiftEnd}
                    </p>
                    <p className="text-sm text-muted-foreground">
                      Break: {shift.breakDuration}min
                    </p>
                    <Badge variant={getStatusColor(shift.status)} className="mt-1">
                      {getStatusText(shift.status)}
                    </Badge>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Upcoming Schedule Overview */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <CalendarIcon className="h-5 w-5" />
            Weekly Schedule Overview
          </CardTitle>
          <CardDescription>Coverage and alerts for upcoming days</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 md:grid-cols-4">
            {upcomingShifts.map((day) => (
              <div key={day.date} className="p-4 border rounded-lg">
                <div className="flex items-center justify-between mb-2">
                  <h4 className="font-medium">{day.day}</h4>
                  {day.alerts > 0 && (
                    <Badge variant="destructive" className="flex items-center gap-1">
                      <AlertCircle className="h-3 w-3" />
                      {day.alerts}
                    </Badge>
                  )}
                </div>
                <p className="text-sm text-muted-foreground mb-1">
                  {day.date}
                </p>
                <p className="text-sm mb-2">
                  {day.totalShifts} shifts scheduled
                </p>
                <div className="flex items-center gap-2">
                  <span className="text-sm text-muted-foreground">Coverage:</span>
                  <span className={`text-sm font-medium ${getCoverageColor(day.coverage)}`}>
                    {day.coverage}%
                  </span>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default StaffScheduling;