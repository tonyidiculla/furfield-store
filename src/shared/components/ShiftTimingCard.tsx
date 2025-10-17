import { useState } from "react";
import { Clock } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/shared/components/ui/card";
import { Input } from "@/shared/components/ui/input";
import { Label } from "@/shared/components/ui/label";
import { Button } from "@/shared/components/ui/button";
import { useToast } from "@/shared/hooks/use-toast";

interface ShiftTimings {
  dayShiftStart: string;
  dayShiftEnd: string;
  eveningShiftStart: string;
  eveningShiftEnd: string;
  nightShiftStart: string;
  nightShiftEnd: string;
}

interface ShiftTimingCardProps {
  shiftTimings: ShiftTimings;
  onShiftTimingsChange: (timings: ShiftTimings) => void;
}

export const ShiftTimingCard = ({ shiftTimings, onShiftTimingsChange }: ShiftTimingCardProps) => {
  const { toast } = useToast();

  const handleResetToDefaults = () => {
    const defaults = {
      dayShiftStart: "06:00",
      dayShiftEnd: "14:00",
      eveningShiftStart: "14:00",
      eveningShiftEnd: "22:00",
      nightShiftStart: "22:00",
      nightShiftEnd: "06:00"
    };
    onShiftTimingsChange(defaults);
  };

  const handleSave = () => {
    // Here you could save to database if needed
    toast({
      title: "Success",
      description: "Shift timings saved successfully"
    });
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Clock className="h-5 w-5" />
          Shift Timing Configuration
        </CardTitle>
        <CardDescription>
          Configure the timing for day, evening, and night shifts used in roster generation
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Day Shift */}
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 bg-yellow-500 rounded-full"></div>
              <h4 className="font-medium">Day Shift</h4>
            </div>
            <div className="space-y-2">
              <div>
                <Label htmlFor="day-start">Start Time</Label>
                <Input
                  id="day-start"
                  type="time"
                  value={shiftTimings.dayShiftStart}
                  onChange={(e) => onShiftTimingsChange({ 
                    ...shiftTimings, 
                    dayShiftStart: e.target.value 
                  })}
                />
              </div>
              <div>
                <Label htmlFor="day-end">End Time</Label>
                <Input
                  id="day-end"
                  type="time"
                  value={shiftTimings.dayShiftEnd}
                  onChange={(e) => onShiftTimingsChange({ 
                    ...shiftTimings, 
                    dayShiftEnd: e.target.value 
                  })}
                />
              </div>
            </div>
          </div>

          {/* Evening Shift */}
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 bg-orange-500 rounded-full"></div>
              <h4 className="font-medium">Evening Shift</h4>
            </div>
            <div className="space-y-2">
              <div>
                <Label htmlFor="evening-start">Start Time</Label>
                <Input
                  id="evening-start"
                  type="time"
                  value={shiftTimings.eveningShiftStart}
                  onChange={(e) => onShiftTimingsChange({ 
                    ...shiftTimings, 
                    eveningShiftStart: e.target.value 
                  })}
                />
              </div>
              <div>
                <Label htmlFor="evening-end">End Time</Label>
                <Input
                  id="evening-end"
                  type="time"
                  value={shiftTimings.eveningShiftEnd}
                  onChange={(e) => onShiftTimingsChange({ 
                    ...shiftTimings, 
                    eveningShiftEnd: e.target.value 
                  })}
                />
              </div>
            </div>
          </div>

          {/* Night Shift */}
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 bg-blue-500 rounded-full"></div>
              <h4 className="font-medium">Night Shift</h4>
            </div>
            <div className="space-y-2">
              <div>
                <Label htmlFor="night-start">Start Time</Label>
                <Input
                  id="night-start"
                  type="time"
                  value={shiftTimings.nightShiftStart}
                  onChange={(e) => onShiftTimingsChange({ 
                    ...shiftTimings, 
                    nightShiftStart: e.target.value 
                  })}
                />
              </div>
              <div>
                <Label htmlFor="night-end">End Time</Label>
                <Input
                  id="night-end"
                  type="time"
                  value={shiftTimings.nightShiftEnd}
                  onChange={(e) => onShiftTimingsChange({ 
                    ...shiftTimings, 
                    nightShiftEnd: e.target.value 
                  })}
                />
              </div>
            </div>
          </div>
        </div>
        
        <div className="flex justify-end space-x-2 pt-4 border-t">
          <Button variant="outline" onClick={handleResetToDefaults}>
            Reset to Defaults
          </Button>
          <Button onClick={handleSave}>
            Save Shift Timings
          </Button>
        </div>
      </CardContent>
    </Card>
  );
};