import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/shared/components/ui/card';
import { Button } from '@/shared/components/ui/button';
import { Input } from '@/shared/components/ui/input';
import { Label } from '@/shared/components/ui/label';
import { Badge } from '@/shared/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/shared/components/ui/tabs';
import { Alert, AlertDescription } from '@/shared/components/ui/alert';
import { toast } from 'sonner';
import { Info, Calendar, Users, Clock, Settings } from 'lucide-react';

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
  minimum_staff_required?: number;
  optimal_staff_count?: number;
  maximum_staff_limit?: number;
}

interface StaffingEntry {
  minStaff: number;
  optimalStaff: number;
  roleRequirements: Array<{
    role_value: string;
    role_label: string;
    min_staff: number;
    optimal_staff: number;
  }>;
}

interface ShiftManagementCardProps {
  shiftConfigurations: ShiftConfiguration[];
  onShiftConfigurationsChange?: (shifts: ShiftConfiguration[]) => void;
  hospitalId?: string;
  hospitalRoles?: Array<{
    role_value: string;
    role_label: string;
    department: string;
  }>;
  onShiftUpdate?: () => void;
}

const ShiftManagementCard: React.FC<ShiftManagementCardProps> = ({
  shiftConfigurations = [],
  onShiftConfigurationsChange,
  hospitalId,
  hospitalRoles = [],
  onShiftUpdate
}) => {
  const [activeTab, setActiveTab] = useState('overview');
  const [staffingData, setStaffingData] = useState<{ [key: string]: { [key: string]: StaffingEntry } }>({});

  const daysOfWeek = [
    { key: 'monday', label: 'Monday' },
    { key: 'tuesday', label: 'Tuesday' },
    { key: 'wednesday', label: 'Wednesday' },
    { key: 'thursday', label: 'Thursday' },
    { key: 'friday', label: 'Friday' },
    { key: 'saturday', label: 'Saturday' },
    { key: 'sunday', label: 'Sunday' }
  ];

  useEffect(() => {
    initializeStaffingData();
  }, [shiftConfigurations, hospitalRoles]);

  const initializeStaffingData = () => {
    const newStaffingData: { [key: string]: { [key: string]: StaffingEntry } } = {};
    
    shiftConfigurations.forEach(config => {
      const key = `${config.id}`;
      newStaffingData[key] = {};
      
      daysOfWeek.forEach(day => {
        newStaffingData[key][day.key] = {
          minStaff: 1,
          optimalStaff: 2,
          roleRequirements: hospitalRoles.map(role => ({
            role_value: role.role_value,
            role_label: role.role_label,
            min_staff: 0,
            optimal_staff: 1
          }))
        };
      });
    });

    setStaffingData(newStaffingData);
  };

  const handleStaffingUpdate = (shiftId: string, day: string, field: 'minStaff' | 'optimalStaff', value: number) => {
    setStaffingData(prev => ({
      ...prev,
      [shiftId]: {
        ...prev[shiftId],
        [day]: {
          ...prev[shiftId]?.[day],
          [field]: value
        }
      }
    }));

    toast.success(`Updated ${field} for ${day}`);
  };

  const handleRoleStaffingUpdate = (
    shiftId: string, 
    day: string, 
    roleValue: string, 
    field: 'min_staff' | 'optimal_staff', 
    value: number
  ) => {
    setStaffingData(prev => {
      const updated = { ...prev };
      if (updated[shiftId]?.[day]) {
        updated[shiftId][day] = {
          ...updated[shiftId][day],
          roleRequirements: updated[shiftId][day].roleRequirements.map(role =>
            role.role_value === roleValue
              ? { ...role, [field]: value }
              : role
          )
        };
      }
      return updated;
    });

    toast.success(`Updated role staffing for ${roleValue}`);
  };

  if (shiftConfigurations.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Calendar className="h-5 w-5" />
            Shift Management
          </CardTitle>
          <CardDescription>Manage staffing requirements for different shifts</CardDescription>
        </CardHeader>
        <CardContent>
          <Alert>
            <Info className="h-4 w-4" />
            <AlertDescription>
              No shift configurations found. Please create shift configurations first to manage staffing requirements.
            </AlertDescription>
          </Alert>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Calendar className="h-5 w-5" />
          Shift Management
        </CardTitle>
        <CardDescription>
          Manage staffing requirements for {shiftConfigurations.length} shift configurations
        </CardDescription>
        <Alert>
          <Info className="h-4 w-4" />
          <AlertDescription>
            <strong>Note:</strong> This is a simplified version. The detailed shift staffing database was optimized and some tables were removed. 
            Data is now managed locally and changes are not persisted to the database.
          </AlertDescription>
        </Alert>
      </CardHeader>
      <CardContent>
        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="staffing">Daily Staffing</TabsTrigger>
            <TabsTrigger value="roles">Role Requirements</TabsTrigger>
          </TabsList>

          <TabsContent value="overview" className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {shiftConfigurations.map(shift => (
                <Card key={shift.id}>
                  <CardHeader className="pb-3">
                    <div className="flex items-center justify-between">
                      <CardTitle className="text-lg">{shift.shift_name}</CardTitle>
                      <Badge variant={shift.is_active ? "default" : "secondary"}>
                        {shift.is_active ? "Active" : "Inactive"}
                      </Badge>
                    </div>
                    <CardDescription>
                      <div className="flex items-center gap-2">
                        <Clock className="h-4 w-4" />
                        {shift.start_time} - {shift.end_time}
                      </div>
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-2">
                      <div className="flex items-center justify-between text-sm">
                        <span>Color:</span>
                        <Badge variant="outline" className={shift.color_class}>{shift.icon}</Badge>
                      </div>
                      
                      {staffingData[shift.id] && (
                        <div className="text-sm">
                          <div className="flex items-center justify-between">
                            <span>Avg Min Staff:</span>
                            <span>
                              {Math.round(
                                Object.values(staffingData[shift.id]).reduce(
                                  (sum, day) => sum + day.minStaff, 0
                                ) / 7
                              )}
                            </span>
                          </div>
                          <div className="flex items-center justify-between">
                            <span>Avg Optimal Staff:</span>
                            <span>
                              {Math.round(
                                Object.values(staffingData[shift.id]).reduce(
                                  (sum, day) => sum + day.optimalStaff, 0
                                ) / 7
                              )}
                            </span>
                          </div>
                        </div>
                      )}
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </TabsContent>

          <TabsContent value="staffing" className="space-y-4">
            {shiftConfigurations.map(shift => (
              <Card key={shift.id}>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Users className="h-5 w-5" />
                    {shift.shift_name} - Daily Staffing
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="overflow-x-auto">
                    <table className="w-full border-collapse">
                      <thead>
                        <tr className="border-b">
                          <th className="text-left p-2">Day</th>
                          <th className="text-left p-2">Min Staff</th>
                          <th className="text-left p-2">Optimal Staff</th>
                        </tr>
                      </thead>
                      <tbody>
                        {daysOfWeek.map(day => (
                          <tr key={day.key} className="border-b">
                            <td className="p-2 font-medium">{day.label}</td>
                            <td className="p-2">
                              <Input
                                type="number"
                                min="1"
                                value={staffingData[shift.id]?.[day.key]?.minStaff || 1}
                                onChange={(e) => 
                                  handleStaffingUpdate(
                                    shift.id, 
                                    day.key, 
                                    'minStaff', 
                                    parseInt(e.target.value) || 1
                                  )
                                }
                                className="w-20"
                              />
                            </td>
                            <td className="p-2">
                              <Input
                                type="number"
                                min="1"
                                value={staffingData[shift.id]?.[day.key]?.optimalStaff || 2}
                                onChange={(e) => 
                                  handleStaffingUpdate(
                                    shift.id, 
                                    day.key, 
                                    'optimalStaff', 
                                    parseInt(e.target.value) || 2
                                  )
                                }
                                className="w-20"
                              />
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </CardContent>
              </Card>
            ))}
          </TabsContent>

          <TabsContent value="roles" className="space-y-4">
            {shiftConfigurations.map(shift => (
              <Card key={shift.id}>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Settings className="h-5 w-5" />
                    {shift.shift_name} - Role Requirements
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {daysOfWeek.map(day => (
                      <div key={day.key} className="border rounded p-4">
                        <h4 className="font-medium mb-2">{day.label}</h4>
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                          {hospitalRoles.map(role => {
                            const roleData = staffingData[shift.id]?.[day.key]?.roleRequirements.find(
                              r => r.role_value === role.role_value
                            );
                            
                            return (
                              <div key={role.role_value} className="border rounded p-3">
                                <Label className="text-sm font-medium">{role.role_label}</Label>
                                <div className="flex gap-2 mt-1">
                                  <div className="flex-1">
                                    <Label className="text-xs text-muted-foreground">Min</Label>
                                    <Input
                                      type="number"
                                      min="0"
                                      value={roleData?.min_staff || 0}
                                      onChange={(e) =>
                                        handleRoleStaffingUpdate(
                                          shift.id,
                                          day.key,
                                          role.role_value,
                                          'min_staff',
                                          parseInt(e.target.value) || 0
                                        )
                                      }
                                      className="h-8 text-xs"
                                    />
                                  </div>
                                  <div className="flex-1">
                                    <Label className="text-xs text-muted-foreground">Optimal</Label>
                                    <Input
                                      type="number"
                                      min="0"
                                      value={roleData?.optimal_staff || 0}
                                      onChange={(e) =>
                                        handleRoleStaffingUpdate(
                                          shift.id,
                                          day.key,
                                          role.role_value,
                                          'optimal_staff',
                                          parseInt(e.target.value) || 0
                                        )
                                      }
                                      className="h-8 text-xs"
                                    />
                                  </div>
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            ))}
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
};

export default ShiftManagementCard;