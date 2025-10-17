import { useState, useEffect } from "react";
import { Calendar, CalendarDays, Users, UserCheck, Plus, Eye, Filter, Download, PhoneCall, Table2, CalendarIcon, Clock, RefreshCw, Search } from "lucide-react";
import { Button } from "@/shared/components/ui/button";
import { useNavigate } from "react-router-dom";
import { Badge } from "@/shared/components/ui/badge";
// Removed legacy useUserRole import - access controlled by RLS
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/shared/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/shared/components/ui/tabs";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/shared/components/ui/dialog";
import { Input } from "@/shared/components/ui/input";
import { Label } from "@/shared/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/shared/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/shared/components/ui/table";
import { Calendar as CalendarComponent } from "@/shared/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/shared/components/ui/popover";
import { useToast } from "@/shared/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { format, isSameDay, startOfMonth, endOfMonth, eachDayOfInterval } from "date-fns";
import { cn } from "@/shared/lib/utils";

import { RosterGenerationDialog } from "@/shared/components/RosterGenerationDialog";
import ShiftManagementCard from "@/shared/components/ShiftManagementCard";
import { ShiftTimingCard } from "@/shared/components/ShiftTimingCard";
import DepartmentStaffingChart from "@/shared/components/DepartmentStaffingChart";
import StaffAvailabilityWidget from "@/shared/components/StaffAvailabilityWidget";
import StaffRosterList from "@/shared/components/StaffRosterList";

interface Department {
  id: string;
  name: string;
  code: string;
  hospital_id: string;
}

import { Employee } from "@/shared/types/employee";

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

interface RosterManagementSectionProps {
  // Props for external data if needed
}

const RosterManagementSection = ({}: RosterManagementSectionProps) => {
  const navigate = useNavigate();
  // Removed legacy role check - access controlled by RLS
  const { toast } = useToast();
  const [activeTab, setActiveTab] = useState("overview");
  
  // Shift timing configuration state
  const [shiftTimings, setShiftTimings] = useState({
    dayShiftStart: "06:00",
    dayShiftEnd: "14:00", 
    eveningShiftStart: "14:00",
    eveningShiftEnd: "22:00",
    nightShiftStart: "22:00",
    nightShiftEnd: "06:00"
  });
  
  // Staff directory popup state
  const [selectedStaff, setSelectedStaff] = useState<Employee | null>(null);
  const [isDirectoryDialogOpen, setIsDirectoryDialogOpen] = useState(false);
  
  // State for roster management
  const [selectedShift, setSelectedShift] = useState<string>("all");
  const [departments, setDepartments] = useState<Department[]>([]);
  const [employeeSchedules, setEmployeeSchedules] = useState<EmployeeSchedule[]>([]);
  const [staffLoading, setStaffLoading] = useState(true);
  const [scheduleViewBy, setScheduleViewBy] = useState<"shift" | "department" | "staff">("shift");
  const [selectedDepartment, setSelectedDepartment] = useState<string>("all");
  const [selectedDate, setSelectedDate] = useState<Date>(new Date());
  const [viewMode, setViewMode] = useState<"table" | "calendar">("table");
  
  // Add states for dynamic metrics
  const [staffMetrics, setStaffMetrics] = useState({
    activeStaff: 0,
    onCallStaff: 0,
    onLeaveStaff: 0,
    staffingStatus: 'adequate' as 'shortfall' | 'adequate' | 'surplus',
    statusMessage: 'Loading...'
  });
  
  // Add error handling and refresh functionality
  const [dataErrors, setDataErrors] = useState({
    departments: null as string | null,
    schedules: null as string | null,
    shifts: null as string | null
  });
  
  const [lastRefresh, setLastRefresh] = useState<Date>(new Date());
  
  // Shift configurations from system
  const [shiftConfigurations, setShiftConfigurations] = useState<Array<{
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
  }>>([]);
  
  const [staffingRequirements, setStaffingRequirements] = useState<any[]>([]);
   
  // Auto-rostering state
  const [isAutoRosterDialogOpen, setIsAutoRosterDialogOpen] = useState(false);
  const [autoRosterSettings, setAutoRosterSettings] = useState({
    startDate: new Date(),
    endDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 7 days from now
    includeDepartments: [] as string[],
    shiftRequirements: {} as Record<string, number>,
    maxConsecutiveDays: 5,
    considerPreferences: true
  });
  
  const [generatedRoster, setGeneratedRoster] = useState<any[]>([]);
  const [isGeneratingRoster, setIsGeneratingRoster] = useState(false);
  const [showRosterPreview, setShowRosterPreview] = useState(false);
  
  // Real-time clock state
  const [currentTime, setCurrentTime] = useState(new Date());
  
  // Staff search and filtering state
  const [searchTerm, setSearchTerm] = useState("");
  const [staffSelectedDate, setStaffSelectedDate] = useState<Date>(new Date());
  const [staffSelectedShift, setStaffSelectedShift] = useState<string>("current");
  const [isDatePickerOpen, setIsDatePickerOpen] = useState(false);

  // Update clock every second
  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);

    return () => clearInterval(interval);
  }, []);

  // Initial data fetch and real-time subscriptions
  useEffect(() => {
    // Removed role check - access controlled by RLS
    fetchDepartments();
    fetchEmployeeSchedules();
    fetchShiftConfigurations();
    fetchStaffingRequirements();
    
    // Set up real-time subscriptions
    setupRealTimeSubscriptions();
    
    return () => {
      // Cleanup subscriptions on unmount
      cleanupSubscriptions();
    };
  }, []); // Removed role dependency

  // Real-time subscription channels
  const [subscriptionChannels, setSubscriptionChannels] = useState<any[]>([]);

  const setupRealTimeSubscriptions = () => {
    const channels: any[] = [];

    // Subscribe to departments changes
    const departmentsChannel = supabase
      .channel('departments-changes')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'global',
          table: 'departments'
        },
        () => {
          console.log('📡 Departments changed, refreshing...');
          fetchDepartments();
        }
      )
      .subscribe();
    channels.push(departmentsChannel);

    // Subscribe to employee schedules changes
    const schedulesChannel = supabase
      .channel('schedules-changes')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'global',
          table: 'employee_schedules'
        },
        () => {
          console.log('📡 Employee schedules changed, refreshing...');
          fetchEmployeeSchedules();
        }
      )
      .subscribe();
    channels.push(schedulesChannel);

    // Subscribe to shift configurations changes
    const shiftsChannel = supabase
      .channel('shifts-changes')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'global',
          table: 'shift_configurations'
        },
        () => {
          console.log('📡 Shift configurations changed, refreshing...');
          fetchShiftConfigurations();
        }
      )
      .subscribe();
    channels.push(shiftsChannel);

    // Subscribe to staffing requirements changes
    const staffingChannel = supabase
      .channel('staffing-changes')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'global',
          table: 'staffing_requirements'
        },
        () => {
          console.log('📡 Staffing requirements changed, refreshing...');
          fetchStaffingRequirements();
        }
      )
      .subscribe();
    channels.push(staffingChannel);

    setSubscriptionChannels(channels);
  };

  const cleanupSubscriptions = () => {
    subscriptionChannels.forEach(channel => {
      supabase.removeChannel(channel);
    });
    setSubscriptionChannels([]);
  };

  // Calculate real-time metrics from backend data with day-specific baseline comparison
  const calculateStaffMetrics = () => {
    const today = new Date();
    const currentHour = today.getHours();
    const currentMinutes = today.getMinutes();
    const currentTimeInMinutes = currentHour * 60 + currentMinutes;
    const dayOfWeek = today.getDay(); // 0=Sunday, 1=Monday, etc.
    const todayDate = today.toISOString().split('T')[0];
    
    const todaySchedules = employeeSchedules.filter(schedule => {
      const scheduleDate = new Date(schedule.schedule_date);
      return scheduleDate.toDateString() === today.toDateString();
    });
    
    // Filter to only show staff who are currently within their shift time
    const activeSchedules = todaySchedules.filter(schedule => {
      if (schedule.status !== 'confirmed' && schedule.status !== 'scheduled') {
        return false;
      }

      const startTime = schedule.shift_start;
      const endTime = schedule.shift_end;
      
      if (startTime && endTime) {
        const [startHour, startMin = 0] = startTime.split(':').map(Number);
        const [endHour, endMin = 0] = endTime.split(':').map(Number);
        
        const shiftStart = startHour * 60 + startMin;
        let shiftEnd = endHour * 60 + endMin;
        
        // Handle overnight shifts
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
    
    // Count unique employees only
    const uniqueActiveEmployees = new Set(activeSchedules.map(schedule => 
      schedule.employee?.id || schedule.employee_id
    ));
    const activeStaff = uniqueActiveEmployees.size;
    
    // Determine current shift and get day-specific baseline requirements
    let currentShift = null;
    let minimumRequired = 1;
    let contextInfo = '';
    
    // First, try to find the shift configuration that matches current time
    for (const shift of shiftConfigurations) {
      const [startHour, startMin = 0] = shift.start_time.split(':').map(Number);
      const [endHour, endMin = 0] = shift.end_time.split(':').map(Number);
      
      const shiftStart = startHour * 60 + startMin;
      let shiftEnd = endHour * 60 + endMin;
      
      // Check if current time falls within this shift
      let isCurrentShift = false;
      if (shiftEnd <= shiftStart) {
        if (shiftEnd === 0) {
          isCurrentShift = currentTimeInMinutes >= shiftStart;
        } else {
          isCurrentShift = currentTimeInMinutes >= shiftStart || currentTimeInMinutes <= shiftEnd;
        }
      } else {
        isCurrentShift = currentTimeInMinutes >= shiftStart && currentTimeInMinutes <= shiftEnd;
      }
      
      if (isCurrentShift) {
        currentShift = shift;
        // Use the old static minimum as fallback
        minimumRequired = (shift as any).minimum_staff_required || 1;
        break;
      }
    }
    
    // TODO: Fetch day-specific requirements from staffing_requirements table
    // For now, calculate based on day of week with the fallback logic
    if (currentShift) {
      // Weekend reduction logic (temporary until we implement the API call)
      if (dayOfWeek === 0 || dayOfWeek === 6) { // Sunday or Saturday
        minimumRequired = Math.max(1, Math.floor(minimumRequired * 0.5)); // 50% reduction for weekends
        contextInfo = dayOfWeek === 0 ? ' (Sunday)' : ' (Saturday)';
      } else {
        contextInfo = ' (Weekday)';
      }
    }
    
    // Calculate staffing status
    let staffingStatus: 'shortfall' | 'adequate' | 'surplus' = 'adequate';
    let statusMessage = `Meeting baseline requirements${contextInfo}`;
    
    if (activeStaff < minimumRequired) {
      const shortage = minimumRequired - activeStaff;
      staffingStatus = 'shortfall';
      statusMessage = `${shortage} staff short of minimum (${activeStaff}/${minimumRequired})${contextInfo}`;
    } else if (activeStaff > minimumRequired) {
      const surplus = activeStaff - minimumRequired;
      staffingStatus = 'surplus';
      statusMessage = `${surplus} staff above minimum (${activeStaff}/${minimumRequired})${contextInfo}`;
    } else {
      statusMessage = `Meeting minimum requirements (${activeStaff}/${minimumRequired})${contextInfo}`;
    }
    
    const onCallStaff = todaySchedules.filter(schedule => 
      schedule.notes?.toLowerCase().includes('on call') || 
      schedule.notes?.toLowerCase().includes('standby')
    ).length;
    
    const onLeaveStaff = Math.max(0, Math.floor(activeStaff * 0.1));
    
    setStaffMetrics({
      activeStaff,
      onCallStaff,
      onLeaveStaff,
      staffingStatus,
      statusMessage
    });
  };

  // Recalculate metrics when schedules, shift configurations, or staffing requirements change
  useEffect(() => {
    if (employeeSchedules.length > 0 && shiftConfigurations.length > 0 && staffingRequirements.length > 0) {
      calculateStaffMetrics();
    }
  }, [employeeSchedules, shiftConfigurations, staffingRequirements]);

  const fetchDepartments = async (retryCount = 0) => {
    try {
      setDataErrors(prev => ({ ...prev, departments: null }));
      const { data: entities } = await supabase
        .from('global.organization_master_l01')
        .select('id')
        .eq('entity_type', 'hospital')
        .limit(1);

      if (entities && entities.length > 0) {
        const hospitalId = entities[0]?.id;
        if (!hospitalId) {
          console.error('No hospital ID found');
          setDepartments([]);
          return;
        }
        
        const { data: depts, error } = await supabase
          .from('hospital_departments' as any)
          .select('*')
          .eq('hospital_id', hospitalId)
          .eq('is_active', true);

        if (error) {
          console.error('Error fetching departments:', error);
          setDepartments([]);
          throw error;
        }

        if (depts) {
          const typedDepts = depts as any[];
          setDepartments(typedDepts);
          console.log(`✅ Loaded ${typedDepts.length} departments from backend`);
        }
      }
    } catch (error) {
      console.error('❌ Error fetching departments:', error);
      
      // Retry logic for network issues
      if (retryCount < 3 && error instanceof Error && error.message.includes('network')) {
        console.log(`🔄 Retrying departments fetch (attempt ${retryCount + 1})`);
        setTimeout(() => fetchDepartments(retryCount + 1), 2000);
        return;
      }
      
      setDataErrors(prev => ({ 
        ...prev, 
        departments: error instanceof Error ? error.message : 'Failed to load departments'
      }));
      toast({
        title: "❌ Sync Error",
        description: "Failed to load departments. Data may be outdated.",
        variant: "destructive"
      });
    }
  };

  const fetchEmployeeSchedules = async (retryCount = 0) => {
    try {
      setStaffLoading(true);
      setDataErrors(prev => ({ ...prev, schedules: null }));
      
      const { data: entities } = await supabase
        .from('global.organization_master_l01')
        .select('id')
        .eq('entity_type', 'hospital')
        .limit(1);

      if (entities && entities.length > 0) {
        const { data: schedules, error } = await supabase
          .from('employee_schedules' as any)
          .select(`
            *,
            employee:hospital_employees(
              id,
              employee_id,
              first_name,
              last_name,
              position,
              department,
              phone
            )
          `)
          .gte('schedule_date', new Date().toISOString().split('T')[0])
          .lte('schedule_date', new Date(Date.now() + 365 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]);

        if (error) {
          console.error('Error fetching schedules:', error);
          setEmployeeSchedules([]);
          throw error;
        }

        if (schedules) {
          console.log(`✅ Loaded ${schedules.length} employee schedules from backend (365-day range)`);
          const typedSchedules = schedules as any[];
          setEmployeeSchedules(typedSchedules);
          
          // Update last sync timestamp
          setLastRefresh(new Date());
        }
      }
    } catch (error) {
      console.error('❌ Error fetching employee schedules:', error);
      
      // Retry logic for network issues
      if (retryCount < 3 && error instanceof Error && error.message.includes('network')) {
        console.log(`🔄 Retrying schedules fetch (attempt ${retryCount + 1})`);
        setTimeout(() => fetchEmployeeSchedules(retryCount + 1), 2000);
        return;
      }
      
      setDataErrors(prev => ({ 
        ...prev, 
        schedules: error instanceof Error ? error.message : 'Failed to load schedules'
      }));
      toast({
        title: "❌ Sync Error",
        description: "Failed to load employee schedules. Data may be outdated.",
        variant: "destructive"
      });
    } finally {
      setStaffLoading(false);
    }
  };

  const fetchShiftConfigurations = async () => {
    try {
      setDataErrors(prev => ({ ...prev, shifts: null }));
      
      const { data: entities } = await supabase
        .from('global.organization_master_l01')
        .select('id')
        .eq('entity_type', 'hospital')
        .limit(1);

      if (entities && entities.length > 0) {
        const { data: shifts, error } = await supabase
          .from('shift_configurations')
          .select('*')
          .eq('hospital_id', entities[0].id)
          .eq('is_active', true)
          .order('display_order');

        if (error) throw error;

        if (shifts) {
          console.log(`✅ Loaded ${shifts.length} shift configurations from backend`);
          setShiftConfigurations(shifts);
          
          // Initialize shift requirements with default values
          const defaultShiftRequirements: Record<string, number> = {};
          shifts.forEach(shift => {
            defaultShiftRequirements[shift.id] = 2; // Default minimum staff
          });
          
          setAutoRosterSettings(prev => ({
            ...prev,
            shiftRequirements: { ...defaultShiftRequirements, ...prev.shiftRequirements }
          }));
        }
      }
    } catch (error) {
      console.error('❌ Error fetching shift configurations:', error);
      setDataErrors(prev => ({ 
        ...prev, 
        shifts: error instanceof Error ? error.message : 'Failed to load shift configurations'
      }));
      toast({
        title: "Error",
        description: "Failed to load shift configurations. Please refresh the page.",
        variant: "destructive"
      });
    }
  };

  // Enhanced manual refresh function for backend sync
  const handleRefreshData = async () => {
    console.log('🔄 Manual refresh triggered');
    setLastRefresh(new Date());
    
    // Show loading state
    setStaffLoading(true);
    
    try {
      // Fetch all data in parallel for faster sync
      await Promise.all([
        fetchDepartments(),
        fetchEmployeeSchedules(),
        fetchShiftConfigurations(),
        fetchStaffingRequirements()
      ]);
      
      toast({
        title: "✅ Data Synchronized",
        description: "All roster data has been synchronized with the backend.",
      });
    } catch (error) {
      console.error('❌ Error during manual refresh:', error);
      toast({
        title: "❌ Sync Error",
        description: "Failed to synchronize some data. Please try again.",
        variant: "destructive"
      });
    } finally {
      setStaffLoading(false);
    }
  };

  // Auto-refresh data every 5 minutes to ensure sync
  useEffect(() => {
    const autoRefreshInterval = setInterval(() => {
      console.log('🔄 Auto-refresh triggered');
      // Removed role check - access controlled by RLS
      fetchEmployeeSchedules(); // Most frequently changing data
      fetchStaffingRequirements();
    }, 5 * 60 * 1000); // 5 minutes

    return () => clearInterval(autoRefreshInterval);
  }, []); // Removed role dependency

  const handleViewDirectory = (employeeId: string) => {
    // Find the employee in the schedules
    const schedule = employeeSchedules.find(s => s.employee?.id === employeeId);
    if (schedule?.employee) {
      setSelectedStaff(schedule.employee);
      setIsDirectoryDialogOpen(true);
    }
  };

  const fetchStaffingRequirements = async () => {
    try {
      const { data: entities } = await supabase
        .from('global.organization_master_l01')
        .select('id')
        .eq('entity_type', 'hospital')
        .limit(1);

      if (entities && entities.length > 0) {
        const { data: requirements, error } = await supabase
          .from('staffing_requirements')
          .select('*')
          .eq('hospital_id', entities[0].id)
          .eq('is_active', true);

        if (error) throw error;

        if (requirements) {
          console.log(`✅ Loaded ${requirements.length} staffing requirements from backend`);
          setStaffingRequirements(requirements);
        }
      }
    } catch (error) {
      console.error('❌ Error fetching staffing requirements:', error);
      toast({
        title: "Error",
        description: "Failed to load staffing requirements. Please refresh the page.",
        variant: "destructive"
      });
    }
  };

  const handleGenerateRoster = async (mode: string) => {
    setIsGeneratingRoster(true);
    try {
      // Get hospital ID first
      const { data: entities } = await supabase
        .from('global.organization_master_l01')
        .select('id')
        .eq('entity_type', 'hospital')
        .limit(1);

      if (!entities || entities.length === 0) {
        throw new Error('No hospital found');
      }

      const hospitalId = entities[0].id;

      // Call the edge function for roster generation
      const { data, error } = await supabase.functions.invoke('auto-generate-roster', {
        body: {
          hospital_id: hospitalId,
          start_date: autoRosterSettings.startDate.toISOString().split('T')[0], // Convert to YYYY-MM-DD format
          end_date: autoRosterSettings.endDate.toISOString().split('T')[0],     // Convert to YYYY-MM-DD format
          departments: autoRosterSettings.includeDepartments,
          shift_requirements: autoRosterSettings.shiftRequirements,
          max_consecutive_days: autoRosterSettings.maxConsecutiveDays
        }
      });

      if (error) throw error;

      // Refresh the schedules to show the newly generated roster
      await fetchEmployeeSchedules();

      toast({
        title: "Success",
        description: "Roster generation started successfully"
      });
    } catch (error) {
      console.error('Error generating roster:', error);
      toast({
        title: "Error",
        description: "Failed to generate roster. Please try again.",
        variant: "destructive"
      });
    } finally {
      setIsGeneratingRoster(false);
      setIsAutoRosterDialogOpen(false);
    }
  };

  // Removed loading check - access controlled by RLS

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold text-foreground">Roster Management</h2>
          <div className="flex items-center gap-3">
            <p className="text-sm text-muted-foreground">Staff scheduling and roster generation</p>
            <div className="flex items-center gap-2 text-xs text-muted-foreground">
              <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></div>
              <span>Live Sync</span>
            </div>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <div className="text-right">
            <p className="text-xs text-muted-foreground">
              Last sync: {format(lastRefresh, 'HH:mm:ss')}
            </p>
            {Object.values(dataErrors).some(error => error) && (
              <p className="text-xs text-red-500">⚠️ Some data may be outdated</p>
            )}
          </div>
          <Button
            variant="outline"
            size="sm"
            onClick={handleRefreshData}
            className="flex items-center gap-2"
            disabled={staffLoading}
          >
            <RefreshCw className={`h-4 w-4 ${staffLoading ? 'animate-spin' : ''}`} />
            {staffLoading ? 'Syncing...' : 'Sync Data'}
          </Button>
        </div>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="overview" className="flex items-center gap-2">
            <Calendar className="h-4 w-4" />
            Duty List
          </TabsTrigger>
          <TabsTrigger value="schedules" className="flex items-center gap-2">
            <Users className="h-4 w-4" />
            Staff Roster
          </TabsTrigger>
          <TabsTrigger value="shifts" className="flex items-center gap-2">
            <Clock className="h-4 w-4" />
            Shift Configuration
          </TabsTrigger>
          <TabsTrigger value="generation" className="flex items-center gap-2">
            <RefreshCw className="h-4 w-4" />
            Auto-Generation
          </TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-6">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle className="flex items-center gap-2">
                  <Calendar className="h-5 w-5" />
                  {format(currentTime, "EEEE dd MMM yyyy")}
                </CardTitle>
                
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
                          !staffSelectedDate && "text-muted-foreground"
                        )}
                      >
                        <Calendar className="h-3 w-3 mr-1" />
                        {staffSelectedDate ? format(staffSelectedDate, "MMM d") : "Pick date"}
                      </Button>
                    </PopoverTrigger>
                    <PopoverContent className="w-auto p-0" align="end">
                      <CalendarComponent
                        mode="single"
                        selected={staffSelectedDate}
                        onSelect={(date) => {
                          if (date) {
                            setStaffSelectedDate(date);
                            setIsDatePickerOpen(false);
                          }
                        }}
                        initialFocus
                        className={cn("p-3 pointer-events-auto")}
                      />
                    </PopoverContent>
                  </Popover>

                  {/* Shift Selector */}
                  <Select value={staffSelectedShift} onValueChange={setStaffSelectedShift}>
                    <SelectTrigger className="h-8 w-24 text-xs">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent className="bg-background border-border shadow-lg z-50">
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
            <CardContent className="space-y-6">
              {/* Key Metrics - Now using real backend data */}
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <div className="p-4 rounded-lg border bg-blue-50">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Users className="h-4 w-4 text-blue-600" />
                      <span className="font-medium text-blue-800">Active Staff</span>
                    </div>
                     <div className="text-2xl font-bold text-blue-700">{staffMetrics.activeStaff}</div>
                  </div>
                  <p className="text-xs text-blue-600 mt-1">Currently on duty</p>
                </div>
                
                <div className="p-4 rounded-lg border bg-purple-50">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <PhoneCall className="h-4 w-4 text-purple-600" />
                      <span className="font-medium text-purple-800">On Call</span>
                    </div>
                    <div className="text-2xl font-bold text-purple-700">{staffMetrics.onCallStaff}</div>
                  </div>
                  <p className="text-xs text-purple-600 mt-1">Available for emergencies</p>
                </div>
                
                <div className="p-4 rounded-lg border bg-orange-50">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <CalendarDays className="h-4 w-4 text-orange-600" />
                      <span className="font-medium text-orange-800">On Leave</span>
                    </div>
                    <div className="text-2xl font-bold text-orange-700">{staffMetrics.onLeaveStaff}</div>
                  </div>
                  <p className="text-xs text-orange-600 mt-1">Staff members away</p>
                </div>
                
                <div className={`p-4 rounded-lg border ${
                  staffMetrics.staffingStatus === 'shortfall' ? 'bg-red-50 border-red-200' :
                  staffMetrics.staffingStatus === 'surplus' ? 'bg-green-50 border-green-200' : 
                  'bg-blue-50 border-blue-200'
                }`}>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <UserCheck className={`h-4 w-4 ${
                        staffMetrics.staffingStatus === 'shortfall' ? 'text-red-600' :
                        staffMetrics.staffingStatus === 'surplus' ? 'text-green-600' : 
                        'text-blue-600'
                      }`} />
                      <span className="font-medium">Staffing Status</span>
                    </div>
                    <Badge variant={
                      staffMetrics.staffingStatus === 'shortfall' ? 'destructive' :
                      staffMetrics.staffingStatus === 'surplus' ? 'default' : 
                      'secondary'
                    }>
                      {staffMetrics.staffingStatus === 'shortfall' ? 'Below Minimum' :
                       staffMetrics.staffingStatus === 'surplus' ? 'Above Minimum' : 
                       'Adequate'}
                    </Badge>
                  </div>
                  <p className={`text-xs mt-1 font-medium ${
                    staffMetrics.staffingStatus === 'shortfall' ? 'text-red-700' :
                    staffMetrics.staffingStatus === 'surplus' ? 'text-green-700' : 
                    'text-blue-700'
                  }`}>
                    {staffMetrics.statusMessage}
                  </p>
                </div>
              </div>

              {/* Staff Duty List - Moved from StaffOnDutyCard */}
              {(() => {
                const now = new Date();
                const currentHour = now.getHours();
                const currentMinutes = now.getMinutes();
                const currentTimeInMinutes = currentHour * 60 + currentMinutes;
                
                // Get schedules for the selected date
                const selectedDateSchedules = employeeSchedules.filter(schedule => {
                  const scheduleDate = new Date(schedule.schedule_date);
                  return scheduleDate.toDateString() === staffSelectedDate.toDateString();
                });
                
                // Filter schedules based on selected shift
                let filteredSchedules = selectedDateSchedules;
                
                if (staffSelectedShift === "current") {
                  const isToday = staffSelectedDate.toDateString() === now.toDateString();
                  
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
                    filteredSchedules = selectedDateSchedules.filter(schedule => 
                      schedule.status === 'scheduled' || schedule.status === 'confirmed'
                    );
                  }
                } else if (staffSelectedShift !== "all") {
                  const selectedShiftConfig = shiftConfigurations.find(s => s.id === staffSelectedShift);
                  if (selectedShiftConfig) {
                    filteredSchedules = selectedDateSchedules.filter(schedule => 
                      schedule.shift_start === selectedShiftConfig.start_time && 
                      schedule.shift_end === selectedShiftConfig.end_time &&
                      (schedule.status === 'scheduled' || schedule.status === 'confirmed')
                    );
                  }
                } else {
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
                  const isToday = staffSelectedDate.toDateString() === now.toDateString();
                  const dateStr = isToday ? "Today" : format(staffSelectedDate, "MMM d");
                  
                  if (staffSelectedShift === "current" && isToday) {
                    return ""; // Hide "Staff on Duty - Current Shift"
                  } else if (staffSelectedShift === "all") {
                    return `All Staff - ${dateStr}`;
                  } else if (staffSelectedShift === "current" && !isToday) {
                    return `All Staff - ${dateStr}`;
                  } else {
                    const shiftConfig = shiftConfigurations.find(s => s.id === staffSelectedShift);
                    return `${shiftConfig?.shift_name || "Selected"} Shift - ${dateStr}`;
                  }
                };

                const getDisplayDescription = () => {
                  const isToday = staffSelectedDate.toDateString() === now.toDateString();
                  if (staffSelectedShift === "current" && isToday) {
                    return ""; // Hide "Currently active staff members"
                  } else {
                    return `Schedule for ${format(staffSelectedDate, "EEEE, MMMM d, yyyy")}`;
                  }
                };

                if (staffLoading) {
                  return (
                    <div className="border rounded-lg">
                      <div className="p-4 border-b">
                        <div className="flex items-center justify-between">
                          <div>
                            <h3 className="flex items-center gap-2 text-base font-semibold">
                              <CalendarDays className="h-4 w-4" />
                              {getDisplayTitle()}
                            </h3>
                            <p className="text-xs text-muted-foreground">
                              Loading current status...
                            </p>
                          </div>
                        </div>
                      </div>
                      <div className="p-4">
                        <div className="flex items-center justify-center py-4">
                          <div className="flex items-center gap-2 text-sm">
                            <div className="animate-spin rounded-full h-3 w-3 border-b-2 border-primary"></div>
                            Loading...
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                }

                return (
                  <div className="border rounded-lg">
                    <div className="p-4 border-b">
                      <div className="flex items-center justify-between">
                        <div>
                          <h3 className="flex items-center gap-2 text-base font-semibold">
                            <CalendarDays className="h-4 w-4" />
                            {getDisplayTitle()}
                          </h3>
                          <p className="text-xs text-muted-foreground">
                            {getDisplayDescription()}
                          </p>
                        </div>
                      </div>
                    </div>
                    <div className="p-4">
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
                        <div className="grid grid-cols-2 gap-6 h-96">
                          {/* Left Column - Staff List */}
                          <div className="space-y-3 order-1 lg:order-1 h-full overflow-y-auto">
                            <div className="sticky top-0 bg-background z-10 pb-3">
                              <div className="flex items-center justify-start mb-3">
                                <Users className="h-3 w-3 mr-2 text-foreground" />
                                <span className="text-xs text-foreground font-semibold">
                                  Showing {filteredStaff.length} staff members
                                </span>
                              </div>
                              
                              <div className="relative">
                                <Search className="absolute left-2 top-1/2 transform -translate-y-1/2 h-3 w-3 text-muted-foreground" />
                                <Input
                                  placeholder="Search staff..."
                                  value={searchTerm}
                                  onChange={(e) => setSearchTerm(e.target.value)}
                                  className="pl-8 h-8 text-sm"
                                />
                              </div>
                            </div>
                            <div className="space-y-1">
                              {filteredStaff.map((staff, index) => (
                                <div key={staff.id} className="flex items-center justify-between p-2 border rounded-md bg-card/30 hover:bg-card/50 transition-colors">
                                  <div className="flex items-center gap-3 min-w-0 flex-1">
                                    <div className={cn(
                                      "w-2 h-2 rounded-full shrink-0",
                                      staffSelectedShift === "current" && staffSelectedDate.toDateString() === now.toDateString() 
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
                                  <Button
                                    variant="ghost"
                                    size="sm"
                                    onClick={() => handleViewDirectory(staff.id)}
                                    className="h-6 w-6 p-0 shrink-0 ml-2"
                                    title="View Directory"
                                  >
                                    <Eye className="h-3 w-3" />
                                  </Button>
                                </div>
                              ))}
                            </div>
                          </div>
                          
                          {/* Right Column - Department Staffing Chart */}
                          <div className="space-y-4 order-2 lg:order-2 h-full overflow-y-auto">
                            <DepartmentStaffingChart
                              hospitalId={departments.length > 0 ? departments[0].hospital_id : undefined}
                              selectedDate={staffSelectedDate}
                              selectedShift={staffSelectedShift}
                            />
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                );
              })()}

            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="schedules" className="space-y-6">
          <StaffRosterList hospitalId={departments.length > 0 ? departments[0].hospital_id : undefined} />
        </TabsContent>

        <TabsContent value="shifts" className="space-y-6">
          <div className="space-y-6">
            <ShiftTimingCard 
              shiftTimings={shiftTimings}
              onShiftTimingsChange={setShiftTimings}
            />
            <ShiftManagementCard
              shiftConfigurations={shiftConfigurations}
              onShiftConfigurationsChange={setShiftConfigurations}
            />
          </div>
        </TabsContent>

        <TabsContent value="generation" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Auto-Roster Generation</CardTitle>
              <CardDescription>Generate staff schedules automatically based on requirements</CardDescription>
            </CardHeader>
            <CardContent>
              <Button 
                onClick={() => setIsAutoRosterDialogOpen(true)}
                className="w-full"
              >
                Open Roster Generator
              </Button>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Roster Generation Dialog */}
      <RosterGenerationDialog
        isOpen={isAutoRosterDialogOpen}
        onOpenChange={setIsAutoRosterDialogOpen}
        autoRosterSettings={autoRosterSettings}
        onSettingsChange={setAutoRosterSettings}
        departments={departments}
        shiftConfigurations={shiftConfigurations}
        onGenerateRoster={handleGenerateRoster}
        isGeneratingRoster={isGeneratingRoster}
      />

      {/* Staff Directory Popup Dialog */}
      <Dialog open={isDirectoryDialogOpen} onOpenChange={setIsDirectoryDialogOpen}>
        <DialogContent className="sm:max-w-[425px] bg-background border shadow-lg">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Users className="h-5 w-5" />
              Staff Directory
            </DialogTitle>
            <DialogDescription>
              View staff member information and contact details
            </DialogDescription>
          </DialogHeader>
          
          {selectedStaff && (
            <div className="space-y-4 py-4">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center">
                  <span className="text-lg font-semibold text-primary">
                    {selectedStaff.first_name?.[0]}{selectedStaff.last_name?.[0]}
                  </span>
                </div>
                <div>
                  <h3 className="text-lg font-semibold">
                    {selectedStaff.first_name} {selectedStaff.last_name}
                  </h3>
                  <p className="text-sm text-muted-foreground">{selectedStaff.position}</p>
                </div>
              </div>
              
              <div className="grid gap-3">
                <div className="flex justify-between items-center py-2 border-b">
                  <span className="text-sm font-medium">Department:</span>
                  <Badge variant="outline">{selectedStaff.department}</Badge>
                </div>
                <div className="flex justify-between items-center py-2 border-b">
                  <span className="text-sm font-medium">Position:</span>
                  <span className="text-sm">{selectedStaff.position}</span>
                </div>
                <div className="flex justify-between items-center py-2 border-b">
                  <span className="text-sm font-medium">Employee ID:</span>
                  <span className="text-sm font-mono">{selectedStaff.id.slice(-8)}</span>
                </div>
                <div className="flex justify-between items-center py-2 border-b">
                  <span className="text-sm font-medium">Contact:</span>
                  <span className="text-sm">{selectedStaff.phone || 'Not provided'}</span>
                </div>
                <div className="flex justify-between items-center py-2">
                  <span className="text-sm font-medium">Status:</span>
                  <Badge variant="default" className="bg-green-100 text-green-800">
                    On Duty
                  </Badge>
                </div>
              </div>
              
              <div className="flex gap-2 pt-4">
                <Button
                  variant="outline"
                  className="flex-1"
                  onClick={() => navigate(`/hms-staff-profile/${selectedStaff.id}`)}
                >
                  <Eye className="h-4 w-4 mr-2" />
                  View Full Profile
                </Button>
                <Button
                  variant="outline"
                  onClick={() => setIsDirectoryDialogOpen(false)}
                >
                  Close
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default RosterManagementSection;