import { useState } from "react";
import { Button } from "@/shared/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/shared/components/ui/card";
import { Badge } from "@/shared/components/ui/badge";
import { Label } from "@/shared/components/ui/label";
import { Textarea } from "@/shared/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/shared/components/ui/select";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/shared/components/ui/dialog";
import { toast } from "@/shared/components/ui/use-toast";
import { Plus, Users, Shield, Calendar, X } from "lucide-react";
import { useEmployeeData, Employee } from "@/shared/hooks/useEmployeeData";
import { useEmployeeFilters } from '@/shared/hooks/useEmployeeFilters';
import EmployeeSearchFilters from '@/shared/components/shared/EmployeeSearchFilters';
import EmployeeTable from '@/shared/components/shared/EmployeeTable';
import { supabase } from "@/integrations/supabase/client";

interface Profile {
  id: string;
  user_id: string;
  email: string;
  full_name: string;
  role: string; // Now uses system role names
  is_approved: boolean;
}

const EmployeeRoleAssignment = () => {
  const [isAssignRoleDialogOpen, setIsAssignRoleDialogOpen] = useState(false);
  const [selectedEmployee, setSelectedEmployee] = useState<Employee | null>(null);
  
  const { employees, loading, updateEmployee } = useEmployeeData();
  const {
    searchTerm,
    setSearchTerm,
    departmentFilter,
    setDepartmentFilter,
    departments,
    filteredEmployees,
    clearFilters,
  } = useEmployeeFilters(employees);

  // Available roles with their descriptions and permissions
  const roleDefinitions = [
    {
      value: 'admin',
      label: 'Administrator',
      description: 'Full system access and management capabilities',
      color: 'bg-red-100 text-red-800',
      permissions: ['system.admin', 'staff.manage', 'financial.full', 'emr.full', 'appointments.full']
    },
    {
      value: 'manager',
      label: 'Practice Manager',
      description: 'Administrative oversight and staff management',
      color: 'bg-blue-100 text-blue-800',
      permissions: ['staff.view', 'financial.view', 'appointments.full', 'emr.view', 'reports.view']
    },
    {
      value: 'veterinarian',
      label: 'Veterinarian',
      description: 'Full patient care and medical record access',
      color: 'bg-green-100 text-green-800',
      permissions: ['emr.full', 'appointments.full', 'patients.full', 'prescriptions.create']
    },
    {
      value: 'nurse',
      label: 'Veterinary Nurse',
      description: 'Patient care support and medical assistance',
      color: 'bg-purple-100 text-purple-800',
      permissions: ['emr.create', 'appointments.edit', 'patients.edit', 'vitals.record']
    },
    {
      value: 'technician',
      label: 'Veterinary Technician',
      description: 'Technical support and diagnostic assistance',
      color: 'bg-orange-100 text-orange-800',
      permissions: ['emr.view', 'diagnostics.create', 'lab.manage', 'appointments.view']
    },
    {
      value: 'cashier',
      label: 'Cashier',
      description: 'Payment processing and invoice management',
      color: 'bg-yellow-100 text-yellow-800',
      permissions: ['financial.process', 'invoices.create', 'payments.process', 'appointments.view']
    }
  ];

  const handleAssignRole = (employee: Employee) => {
    setSelectedEmployee(employee);
    setIsAssignRoleDialogOpen(true);
  };

  const assignRoleToEmployee = async (employeeId: string, roleValue: string, notes?: string) => {
    try {
      const success = await updateEmployee(employeeId, { 
        system_role: roleValue 
      });

      if (success) {
        const employee = employees.find(e => e.id === employeeId);
        const roleLabel = roleDefinitions.find(r => r.value === roleValue)?.label;
        
        toast({
          title: "Success",
          description: `System role "${roleLabel}" assigned to ${employee?.first_name} ${employee?.last_name}`,
        });

        setIsAssignRoleDialogOpen(false);
        setSelectedEmployee(null);
      }
    } catch (error) {
      console.error('Error assigning role:', error);
    }
  };

  const getRoleBadge = (role: string) => {
    const roleConfig = roleDefinitions.find(r => r.value === role);
    return (
      <Badge className={roleConfig?.color || 'bg-gray-100 text-gray-800'}>
        {roleConfig?.label || role}
      </Badge>
    );
  };

  const getStatusBadge = (employee: Employee) => {
    if (employee.system_role) {
      return <Badge variant="default">Active Role</Badge>;
    }
    return <Badge variant="outline">No Role</Badge>;
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <div className="container mx-auto py-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Employee System Role Assignment</h1>
          <p className="text-muted-foreground">
            Assign system roles and permissions to employees
          </p>
        </div>
        <Button onClick={() => setIsAssignRoleDialogOpen(true)}>
          <Plus className="h-4 w-4 mr-2" />
          Assign Role
        </Button>
      </div>

      {/* Quick Stats */}
      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-2xl font-bold">{employees.length}</div>
                <p className="text-sm text-muted-foreground">Total Employees</p>
              </div>
              <Users className="h-8 w-8 text-blue-600" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-2xl font-bold">
                  {employees.filter(emp => emp.system_role).length}
                </div>
                <p className="text-sm text-muted-foreground">With System Roles</p>
              </div>
              <Shield className="h-8 w-8 text-green-600" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-2xl font-bold">
                  {employees.filter(emp => !emp.system_role).length}
                </div>
                <p className="text-sm text-muted-foreground">No Role Assigned</p>
              </div>
              <Calendar className="h-8 w-8 text-orange-600" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Employee System Role Assignments */}
      <Card>
        <CardHeader>
          <CardTitle>Employee System Role Assignments</CardTitle>
          <CardDescription>
            Assign system roles and permissions to employees
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <EmployeeSearchFilters
              searchTerm={searchTerm}
              setSearchTerm={setSearchTerm}
              departmentFilter={departmentFilter}
              setDepartmentFilter={setDepartmentFilter}
              departments={departments}
              onClearFilters={clearFilters}
              placeholder="Search employees to assign roles..."
            />
            
            <EmployeeTable
              employees={filteredEmployees}
              onAssignRole={handleAssignRole}
              columns={['name', 'department', 'position', 'system_role', 'actions']}
            />
          </div>
        </CardContent>
      </Card>

      {/* Assign Role Dialog */}
      <Dialog open={isAssignRoleDialogOpen} onOpenChange={setIsAssignRoleDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              {selectedEmployee ? `Assign Role to ${selectedEmployee.first_name} ${selectedEmployee.last_name}` : 'Assign Role to Employee'}
            </DialogTitle>
            <DialogDescription>
              Select a system role to assign to this employee. This will determine their access permissions.
            </DialogDescription>
          </DialogHeader>
          <AssignRoleForm 
            employee={selectedEmployee}
            roleDefinitions={roleDefinitions}
            onAssign={assignRoleToEmployee}
            onCancel={() => {
              setIsAssignRoleDialogOpen(false);
              setSelectedEmployee(null);
            }}
          />
        </DialogContent>
      </Dialog>
    </div>
  );
};

// Assign Role Form Component
const AssignRoleForm = ({ 
  employee,
  roleDefinitions,
  onAssign, 
  onCancel 
}: {
  employee: Employee | null;
  roleDefinitions: any[];
  onAssign: (employeeId: string, roleValue: string, notes?: string) => void;
  onCancel: () => void;
}) => {
  const [selectedRole, setSelectedRole] = useState("");
  const [notes, setNotes] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!employee || !selectedRole) return;
    
    onAssign(employee.id, selectedRole, notes);
  };

  const selectedRoleDefinition = roleDefinitions.find(r => r.value === selectedRole);

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="space-y-2">
        <Label htmlFor="role">System Role</Label>
        <Select value={selectedRole} onValueChange={setSelectedRole}>
          <SelectTrigger>
            <SelectValue placeholder="Select a role" />
          </SelectTrigger>
          <SelectContent>
            {roleDefinitions.map((role) => (
              <SelectItem key={role.value} value={role.value}>
                <div className="flex items-center justify-between w-full">
                  <span>{role.label}</span>
                  <Badge className={role.color} variant="outline">
                    {role.value}
                  </Badge>
                </div>
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        {selectedRoleDefinition && (
          <div className="p-3 bg-muted rounded-lg">
            <p className="text-sm font-medium">{selectedRoleDefinition.description}</p>
            <div className="mt-2">
              <p className="text-xs text-muted-foreground mb-1">Permissions:</p>
              <div className="flex flex-wrap gap-1">
                {selectedRoleDefinition.permissions.map((permission: string) => (
                  <Badge key={permission} variant="outline" className="text-xs">
                    {permission}
                  </Badge>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>

      <div className="space-y-2">
        <Label htmlFor="notes">Notes (Optional)</Label>
        <Textarea
          id="notes"
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          placeholder="Add any notes about this system role assignment..."
        />
      </div>

      <DialogFooter>
        <Button type="button" variant="outline" onClick={onCancel}>
          <X className="h-4 w-4 mr-2" />
          Cancel
        </Button>
        <Button 
          type="submit" 
          disabled={!selectedRole}
        >
          <Shield className="h-4 w-4 mr-2" />
          Assign Role
        </Button>
      </DialogFooter>
    </form>
  );
};

export default EmployeeRoleAssignment;