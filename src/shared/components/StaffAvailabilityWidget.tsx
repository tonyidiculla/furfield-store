import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/shared/components/ui/card";
import { Badge } from "@/shared/components/ui/badge";
import { Input } from "@/shared/components/ui/input";
import { Search, UserX } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/shared/hooks/use-toast";
import { useStaffRoster, StaffMember } from "@/shared/hooks/useStaffRoster";

interface StaffAvailabilityWidgetProps {
  selectedDate: Date;
}

export default function StaffAvailabilityWidget({ selectedDate }: StaffAvailabilityWidgetProps) {
  const [searchTerm, setSearchTerm] = useState("");
  const [staffOnLeave, setStaffOnLeave] = useState<Set<string>>(new Set());
  const { toast } = useToast();
  
  // Get hospital ID (simplified - could be passed as prop)
  const [hospitalId, setHospitalId] = useState<string>("");
  
  // Use the staff roster hook
  const { staffMembers, loading } = useStaffRoster(hospitalId);

  useEffect(() => {
    // Fetch hospital ID
    const getHospitalId = async () => {
      const { data } = await supabase.from('global.organization_master_l01').select('id').eq('entity_type', 'hospital').limit(1);
      if (data && data.length > 0) {
        setHospitalId(data[0].id);
      }
    };
    getHospitalId();
  }, []);

  useEffect(() => {
    fetchLeaveData();
  }, [selectedDate]);

  const fetchLeaveData = async () => {
    try {
      // Fetch leave requests for the selected date
      const { data: leaveRequests, error: leaveError } = await (supabase as any)
        .from('employee_leave_requests')
        .select('employee_id')
        .eq('status', 'approved')
        .lte('start_date', selectedDate.toISOString().split('T')[0])
        .gte('end_date', selectedDate.toISOString().split('T')[0]);

      if (leaveError) throw leaveError;

      // Create set of user IDs who are on leave
      const usersOnLeave = new Set<string>(leaveRequests?.map((lr: any) => lr.employee_id) || []);
      setStaffOnLeave(usersOnLeave);
    } catch (error) {
      console.error('Error fetching leave data:', error);
      toast({
        title: "Error",
        description: "Failed to load leave data",
        variant: "destructive"
      });
    }
  };

  const filteredStaff = staffMembers.filter(staff => {
    const isOnLeave = staffOnLeave.has(staff.user_id);
    return isOnLeave && (
      staff.full_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      staff.department.toLowerCase().includes(searchTerm.toLowerCase()) ||
      staff.role_display_name.toLowerCase().includes(searchTerm.toLowerCase())
    );
  });


  if (loading) {
    return (
      <Card>
        <CardContent className="p-4">
          <div className="flex items-center justify-center py-8">
            <div className="flex items-center gap-2">
              <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-primary"></div>
              Loading staff availability...
            </div>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader className="pb-3">
        <CardTitle className="text-sm flex items-center gap-2">
          <UserX className="h-4 w-4" />
          Unavailable Staff ({selectedDate.toLocaleDateString()})
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Search */}
        <div className="relative">
          <Search className="absolute left-2 top-1/2 transform -translate-y-1/2 h-3 w-3 text-muted-foreground" />
          <Input
            placeholder="Search staff..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-8 h-8 text-sm"
          />
        </div>

        {/* Summary */}
        <div className="text-xs text-muted-foreground">
          {filteredStaff.length === 0 ? (
            <span>No staff on leave</span>
          ) : (
            <span>{filteredStaff.length} staff member{filteredStaff.length !== 1 ? 's' : ''} on leave</span>
          )}
        </div>

        {/* Unavailable Staff */}
        <div className="space-y-2">
          <h5 className="text-xs font-medium text-red-600 flex items-center gap-1">
            <UserX className="h-3 w-3" />
            Staff On Leave
          </h5>
          <div className="space-y-1 max-h-64 overflow-y-auto">
            {filteredStaff.length > 0 ? (
              filteredStaff.map((staff) => (
                <div key={staff.id} className="flex items-center justify-between p-2 bg-red-50 rounded border">
                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-medium truncate">{staff.full_name}</p>
                    <p className="text-xs text-muted-foreground">{staff.department} • {staff.role_display_name}</p>
                  </div>
                  <Badge variant="outline" className="text-xs bg-red-100 text-red-700 border-red-200">
                    On Leave
                  </Badge>
                </div>
              ))
            ) : (
              <p className="text-xs text-muted-foreground text-center py-4">
                {searchTerm ? 'No staff matching search criteria' : 'All staff are available for rostering'}
              </p>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}