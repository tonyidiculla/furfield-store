import { useState } from "react";
import { Plus, CalendarIcon } from "lucide-react";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/shared/components/ui/dialog";
import { Button } from "@/shared/components/ui/button";
import { Label } from "@/shared/components/ui/label";
import { Input } from "@/shared/components/ui/input";
import { Popover, PopoverContent, PopoverTrigger } from "@/shared/components/ui/popover";
import { Calendar as CalendarComponent } from "@/shared/components/ui/calendar";
import { format } from "date-fns";
import { cn } from "@/shared/lib/utils";

interface Department {
  id: string;
  name: string;
  code: string;
}

interface ShiftConfiguration {
  id: string;
  shift_name: string;
  start_time: string;
  end_time: string;
  icon: string;
  color_class: string;
  display_order: number;
  hospital_id: string;
  is_active: boolean;
}

interface AutoRosterSettings {
  startDate: Date;
  endDate: Date;
  includeDepartments: string[];
  shiftRequirements: Record<string, number>; // Dynamic shift requirements
  maxConsecutiveDays: number;
  considerPreferences: boolean;
}

interface RosterGenerationDialogProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  autoRosterSettings: AutoRosterSettings;
  onSettingsChange: (settings: AutoRosterSettings) => void;
  departments: Department[];
  shiftConfigurations: ShiftConfiguration[];
  onGenerateRoster: (mode: string) => void;
  isGeneratingRoster: boolean;
}

export const RosterGenerationDialog = ({
  isOpen,
  onOpenChange,
  autoRosterSettings,
  onSettingsChange,
  departments,
  shiftConfigurations,
  onGenerateRoster,
  isGeneratingRoster
}: RosterGenerationDialogProps) => {
  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogTrigger asChild>
        <Button variant="outline" className="flex items-center gap-2">
          <Plus className="h-4 w-4" />
          Generate Roster
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>Auto Generate Roster</DialogTitle>
          <DialogDescription>
            Configure automatic roster generation settings
          </DialogDescription>
        </DialogHeader>
        
        <div className="grid gap-4 py-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="grid gap-2">
              <Label>Start Date</Label>
              <Popover>
                <PopoverTrigger asChild>
                  <Button
                    variant={"outline"}
                    className={cn(
                      "w-full justify-start text-left font-normal",
                      !autoRosterSettings.startDate && "text-muted-foreground"
                    )}
                  >
                    <CalendarIcon className="mr-2 h-4 w-4" />
                    {autoRosterSettings.startDate ? format(autoRosterSettings.startDate, "PPP") : <span>Pick a date</span>}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0">
                  <CalendarComponent
                    mode="single"
                    selected={autoRosterSettings.startDate}
                    onSelect={(date) => date && onSettingsChange({ ...autoRosterSettings, startDate: date })}
                    initialFocus
                  />
                </PopoverContent>
              </Popover>
            </div>
            <div className="grid gap-2">
              <Label>End Date</Label>
              <Popover>
                <PopoverTrigger asChild>
                  <Button
                    variant={"outline"}
                    className={cn(
                      "w-full justify-start text-left font-normal",
                      !autoRosterSettings.endDate && "text-muted-foreground"
                    )}
                  >
                    <CalendarIcon className="mr-2 h-4 w-4" />
                    {autoRosterSettings.endDate ? format(autoRosterSettings.endDate, "PPP") : <span>Pick a date</span>}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0">
                  <CalendarComponent
                    mode="single"
                    selected={autoRosterSettings.endDate}
                    onSelect={(date) => date && onSettingsChange({ ...autoRosterSettings, endDate: date })}
                    initialFocus
                  />
                </PopoverContent>
              </Popover>
            </div>
          </div>
          
          <div>
            <Label>Departments to Include</Label>
            
            {/* Select All checkbox */}
            <div className="flex items-center space-x-2 mt-2 mb-3 pb-2 border-b">
              <input
                type="checkbox"
                id="select-all-departments"
                checked={autoRosterSettings.includeDepartments.length === departments.length && departments.length > 0}
                onChange={(e) => {
                  onSettingsChange({
                    ...autoRosterSettings,
                    includeDepartments: e.target.checked 
                      ? departments.map(dept => dept.name)
                      : []
                  });
                }}
              />
              <Label htmlFor="select-all-departments" className="text-sm font-medium">Select All Departments</Label>
            </div>
            
            <div className="grid grid-cols-2 gap-2">
              {departments.map(dept => (
                <div key={dept.id} className="flex items-center space-x-2">
                  <input
                    type="checkbox"
                    id={dept.code}
                    checked={autoRosterSettings.includeDepartments.includes(dept.name)}
                    onChange={(e) => {
                      onSettingsChange({
                        ...autoRosterSettings,
                        includeDepartments: e.target.checked
                          ? [...autoRosterSettings.includeDepartments, dept.name]
                          : autoRosterSettings.includeDepartments.filter(d => d !== dept.name)
                      });
                    }}
                  />
                  <Label htmlFor={dept.code} className="text-sm">{dept.name}</Label>
                </div>
              ))}
            </div>
          </div>
          
          <div className="grid grid-cols-1 gap-4">
            <Label>Minimum Staff Requirements by Shift</Label>
            <div className="grid gap-3">
              {shiftConfigurations.map(shift => (
                <div key={shift.id} className="flex items-center justify-between p-3 border rounded-lg">
                  <div className="flex items-center gap-3">
                    <span className="text-lg">{shift.icon}</span>
                    <div>
                      <span className="font-medium">{shift.shift_name}</span>
                      <p className="text-sm text-muted-foreground">
                        {shift.start_time} - {shift.end_time}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Label htmlFor={`shift-${shift.id}`} className="text-sm">Min Staff:</Label>
                    <Input
                      id={`shift-${shift.id}`}
                      type="number"
                      min="1"
                      className="w-20"
                      value={autoRosterSettings.shiftRequirements[shift.id] || 1}
                      onChange={(e) => onSettingsChange({ 
                        ...autoRosterSettings, 
                        shiftRequirements: {
                          ...autoRosterSettings.shiftRequirements,
                          [shift.id]: parseInt(e.target.value) || 1
                        }
                      })}
                    />
                  </div>
                </div>
              ))}
            </div>
            <div>
              <Label>Max Consecutive Days</Label>
              <Input
                type="number"
                min="1"
                max="7"
                value={autoRosterSettings.maxConsecutiveDays}
                onChange={(e) => onSettingsChange({ 
                  ...autoRosterSettings, 
                  maxConsecutiveDays: parseInt(e.target.value) || 5 
                })}
              />
            </div>
          </div>
        </div>
        <div className="flex justify-end gap-2 mt-6">
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button 
            onClick={() => onGenerateRoster("PREVIEW")}
            disabled={isGeneratingRoster}
            className="flex items-center gap-2"
          >
            {isGeneratingRoster ? (
              <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
            ) : (
              <Plus className="h-4 w-4" />
            )}
            {isGeneratingRoster ? 'Generating...' : 'Generate Roster'}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
};