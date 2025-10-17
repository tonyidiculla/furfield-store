import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/shared/components/ui/card";
import { Badge } from "@/shared/components/ui/badge";
import { Input } from "@/shared/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/shared/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/shared/components/ui/table";
import { Search, Users, Filter, Phone, Mail } from "lucide-react";
import { useStaffRoster } from "@/shared/hooks/useStaffRoster";
import { EmptyState } from "@/shared/components/ui/empty-state";
import { format } from "date-fns";

interface StaffRosterListProps {
  hospitalId?: string;
}

export default function StaffRosterList({ hospitalId }: StaffRosterListProps) {
  const { staffMembers, departmentStaffing, loading, error } = useStaffRoster(hospitalId);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedDepartment, setSelectedDepartment] = useState<string>("all");
  const [selectedRole, setSelectedRole] = useState<string>("all");

  // Get unique departments and roles for filters
  const departments = departmentStaffing.map(d => d.department);
  const roles = Array.from(new Set(staffMembers.map(s => s.role_name)));

  // Filter staff members
  const filteredStaff = staffMembers.filter(staff => {
    const matchesSearch = 
      staff.full_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      staff.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
      staff.role_display_name.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesDepartment = selectedDepartment === "all" || staff.department === selectedDepartment;
    const matchesRole = selectedRole === "all" || staff.role_name === selectedRole;

    return matchesSearch && matchesDepartment && matchesRole;
  });

  const getCategoryColor = (category: string) => {
    switch (category) {
      case 'medical':
        return 'bg-green-100 text-green-800 border-green-200';
      case 'management':
        return 'bg-purple-100 text-purple-800 border-purple-200';
      case 'technical':
        return 'bg-blue-100 text-blue-800 border-blue-200';
      case 'system_admin':
        return 'bg-red-100 text-red-800 border-red-200';
      default:
        return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  if (loading) {
    return (
      <Card>
        <CardContent className="p-6">
          <div className="flex items-center justify-center py-8">
            <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-primary"></div>
            <span className="ml-3 text-muted-foreground">Loading staff roster...</span>
          </div>
        </CardContent>
      </Card>
    );
  }

  if (error) {
    return (
      <Card>
        <CardContent className="p-6">
          <EmptyState 
            icon={Users} 
            title="Failed to load staff roster" 
            description={error}
            className="py-8" 
          />
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Users className="h-5 w-5" />
          Staff Roster ({filteredStaff.length} members)
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Filters */}
        <div className="flex flex-col sm:flex-row gap-4">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search staff by name, email, or role..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10"
            />
          </div>
          <div className="flex gap-2">
            <Select value={selectedDepartment} onValueChange={setSelectedDepartment}>
              <SelectTrigger className="w-40">
                <Filter className="h-4 w-4 mr-2" />
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Departments</SelectItem>
                {departments.map(dept => (
                  <SelectItem key={dept} value={dept}>{dept}</SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Select value={selectedRole} onValueChange={setSelectedRole}>
              <SelectTrigger className="w-32">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Roles</SelectItem>
                {roles.map(role => (
                  <SelectItem key={role} value={role}>{role}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>

        {/* Staff Table */}
        <div className="border rounded-lg">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Name</TableHead>
                <TableHead>Role</TableHead>
                <TableHead>Department</TableHead>
                <TableHead>Contact</TableHead>
                <TableHead>Assigned Date</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredStaff.length > 0 ? (
                filteredStaff.map((staff) => (
                  <TableRow key={staff.id}>
                    <TableCell className="font-medium">
                      <div>
                        <p className="font-medium">{staff.full_name}</p>
                        <p className="text-xs text-muted-foreground">{staff.email}</p>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="space-y-1">
                        <p className="text-sm font-medium">{staff.role_display_name}</p>
                        <Badge 
                          variant="outline" 
                          className={`text-xs ${getCategoryColor(staff.category)}`}
                        >
                          {staff.category}
                        </Badge>
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge variant="secondary" className="text-xs">
                        {staff.department}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <div className="space-y-1">
                        <div className="flex items-center gap-1 text-xs text-muted-foreground">
                          <Mail className="h-3 w-3" />
                          {staff.email}
                        </div>
                        {staff.phone && (
                          <div className="flex items-center gap-1 text-xs text-muted-foreground">
                            <Phone className="h-3 w-3" />
                            {staff.phone}
                          </div>
                        )}
                      </div>
                    </TableCell>
                    <TableCell className="text-xs text-muted-foreground">
                      {format(new Date(staff.assigned_at), 'MMM dd, yyyy')}
                    </TableCell>
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell colSpan={5} className="text-center py-8">
                    <EmptyState 
                      icon={Users} 
                      title="No staff members found" 
                      description={searchTerm || selectedDepartment !== "all" || selectedRole !== "all" 
                        ? "Try adjusting your search or filter criteria" 
                        : "No staff members have been assigned roles yet"
                      }
                      className="py-4" 
                    />
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </div>

        {/* Summary */}
        {filteredStaff.length > 0 && (
          <div className="text-sm text-muted-foreground">
            Showing {filteredStaff.length} of {staffMembers.length} staff members
            {(searchTerm || selectedDepartment !== "all" || selectedRole !== "all") && " (filtered)"}
          </div>
        )}
      </CardContent>
    </Card>
  );
}