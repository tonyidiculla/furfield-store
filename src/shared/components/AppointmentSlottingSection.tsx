import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/shared/components/ui/card";
import { Button } from "@/shared/components/ui/button";
import { CalendarDays, Clock, Plus, Search, Filter } from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/shared/components/ui/tabs";
import IntegratedAppointmentCalendar from "@/shared/components/IntegratedAppointmentCalendar";
import AppointmentScheduling from "@/shared/components/AppointmentScheduling";

interface AppointmentSlottingSectionProps {
  // Props for external data if needed
}

const AppointmentSlottingSection = ({}: AppointmentSlottingSectionProps) => {
  const [activeTab, setActiveTab] = useState("calendar");

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold text-foreground">Appointment Slotting</h2>
          <p className="text-sm text-muted-foreground">Manage appointment scheduling and availability</p>
        </div>
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            className="flex items-center gap-2"
          >
            <Search className="h-4 w-4" />
            Search Appointments
          </Button>
          <Button
            className="flex items-center gap-2"
          >
            <Plus className="h-4 w-4" />
            New Appointment
          </Button>
        </div>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="calendar" className="flex items-center gap-2">
            <CalendarDays className="h-4 w-4" />
            Appointment Calendar
          </TabsTrigger>
          <TabsTrigger value="scheduling" className="flex items-center gap-2">
            <Clock className="h-4 w-4" />
            Appointment Scheduling
          </TabsTrigger>
        </TabsList>

        <TabsContent value="calendar" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <CalendarDays className="h-5 w-5" />
                Integrated Appointment Calendar
              </CardTitle>
              <CardDescription>
                View and manage all appointments with veterinarian availability
              </CardDescription>
            </CardHeader>
            <CardContent>
              <IntegratedAppointmentCalendar />
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="scheduling" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Clock className="h-5 w-5" />
                Doctor-wise Appointment Scheduling
              </CardTitle>
              <CardDescription>
                Schedule appointments organized by veterinarian availability
              </CardDescription>
            </CardHeader>
            <CardContent>
              <AppointmentScheduling />
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default AppointmentSlottingSection;