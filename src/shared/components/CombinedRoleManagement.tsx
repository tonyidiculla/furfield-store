import React, { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { toast } from '@/hooks/use-toast';
import { Users, Shield, Calendar, X, Loader2, RotateCcw } from 'lucide-react';
import { useEmployeeData, Employee } from '@/hooks/useEmployeeData';
import { useEmployeeRoleFilters } from '@/hooks/useEmployeeRoleFilters';
import EmployeeRoleSearchFilters from '@/components/shared/EmployeeRoleSearchFilters';
import EmployeeTable from '@/components/shared/EmployeeTable';


const CombinedRoleManagement = () => {
  // Employee Role Assignment State
  const [isAssignEmployeeRoleDialogOpen, setIsAssignEmployeeRoleDialogOpen] = useState(false);
  const [selectedEmployee, setSelectedEmployee] = useState<Employee | null>(null);
  
  const { employees, loading: employeeLoading, updateEmployee } = useEmployeeData();
  const {
    searchTerm: empSearchTerm,
    setSearchTerm: setEmpSearchTerm,
    roleFilter,
    setRoleFilter,
    roles,
    filteredEmployees,
    clearFilters,
    loading: filterRolesLoading,
  } = useEmployeeRoleFilters(employees);

  // System roles state
  const [systemRoles, setSystemRoles] = useState<any[]>([]);
  const [systemRolesLoading, setSystemRolesLoading] = useState(true);

  // Fetch system roles from database
  useEffect(() => {
    const fetchSystemRoles = async () => {
      try {
        const { data, error } = await (supabase as any)
          .from('system_roles')
          .select('*')
          .eq('is_active', true)
          .order('display_name');

        if (error) {
          console.error('Error fetching system roles:', error);
          return;
        }

        // Transform system roles to match the expected format
        const roleDefinitions = (data || []).map(role => ({
          value: role.role_name,
          label: role.display_name,
          description: role.description || `${role.display_name} role`,
          color: getRoleColor(role.category),
          permissions: role.permissions || [],
          category: role.category,
          level: role.level
        }));

        setSystemRoles(roleDefinitions);
      } catch (error) {
        console.error('Error fetching system roles:', error);
      } finally {
        setSystemRolesLoading(false);
      }
    };

    fetchSystemRoles();
  }, []);

  // Helper function to get role colors based on category
  const getRoleColor = (category: string) => {
    switch (category) {
      case 'management':
        return 'bg-red-100 text-red-800';
      case 'medical':
        return 'bg-green-100 text-green-800';
      case 'technical':
        return 'bg-orange-100 text-orange-800';
      case 'staff':
        return 'bg-blue-100 text-blue-800';
      case 'administrative':
        return 'bg-purple-100 text-purple-800';
      case 'support':
        return 'bg-yellow-100 text-yellow-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const handleAssignEmployeeRole = (employee: Employee) => {
    setSelectedEmployee(employee);
    setIsAssignEmployeeRoleDialogOpen(true);
  };

  const handleEditEmployee = (employee: Employee) => {
    // For now, just open the role assignment dialog as edit functionality
    setSelectedEmployee(employee);
    setIsAssignEmployeeRoleDialogOpen(true);
  };

  const assignRoleToEmployee = async (employeeId: string, roleValue: string, designation?: string, notes?: string) => {
    try {
      console.log('🔧 Starting role assignment:', { employeeId, roleValue, designation });
      
      const updateData: any = {};
      
      // Find the role definition to get both the ID and display name
      const roleDefinition = systemRoles.find(r => r.value === roleValue);
      console.log('🔍 Role definition found:', roleDefinition);
      
      if (roleDefinition) {
        // Get the actual system role ID from the database
        console.log('🔍 Fetching system role ID for:', roleValue);
        const { data: systemRole, error: roleError } = await (supabase as any)
          .from('system_roles')
          .select('id')
          .eq('role_name', roleValue)
          .maybeSingle();
        
        console.log('🔍 System role query result:', { systemRole, roleError });
        
        if (systemRole) {
          updateData.system_role_id = systemRole.id;
          updateData.system_role = roleDefinition.label; // Also update the text field for display
        } else {
          console.error('❌ System role not found for:', roleValue);
        }
      }
      
      // Add designation if provided
      if (designation) {
        updateData.position = designation;
      }
      
      console.log('📝 Update data prepared:', updateData);
      
      const success = await updateEmployee(employeeId, updateData);
      console.log('✅ Update employee result:', success);

      if (success) {
        const employee = employees.find(e => e.id === employeeId);
        const roleLabel = systemRoles.find(r => r.value === roleValue)?.label;
        
        toast({
          title: "Success",
          description: `Role "${roleLabel}" assigned to ${employee?.first_name} ${employee?.last_name}`,
        });

        setIsAssignEmployeeRoleDialogOpen(false);
        setSelectedEmployee(null);
      } else {
        console.error('❌ Update failed');
        toast({
          title: "Error",
          description: "Failed to update employee record",
          variant: "destructive",
        });
      }
    } catch (error) {
      console.error('❌ Error in assignRoleToEmployee:', error);
      toast({
        title: "Error",
        description: `Failed to assign role: ${error.message}`,
        variant: "destructive",
      });
    }
  };

  if (employeeLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="h-8 w-8 animate-spin" />
        <span className="ml-2">Loading roles...</span>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">Role Management</h2>
          <p className="text-muted-foreground">
            Manage roles and employee assignments
          </p>
        </div>
        <Button
          onClick={() => {
            // Refresh both employee data and system roles
            window.location.reload();
          }}
          variant="outline"
          size="sm"
          className="gap-2"
        >
          <RotateCcw className="h-4 w-4" />
          Refresh
        </Button>
      </div>

      <div className="space-y-6">
          {/* Employee Role Assignment */}
          <div className="grid gap-4 md:grid-cols-4">
            <Card>
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <div className="text-2xl font-bold">{employees.length}</div>
                    <p className="text-sm text-muted-foreground">Employee Records</p>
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
                    <p className="text-sm text-muted-foreground">With Roles</p>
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
            <Card>
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <div className="text-2xl font-bold">
                      {roles.length}
                    </div>
                    <p className="text-sm text-muted-foreground">Active Roles</p>
                  </div>
                  <Shield className="h-8 w-8 text-purple-600" />
                </div>
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader>
              <CardTitle>Employee Role Assignments</CardTitle>
              <CardDescription>
                Assign roles to employees
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <EmployeeRoleSearchFilters
                  searchTerm={empSearchTerm}
                  setSearchTerm={setEmpSearchTerm}
                  roleFilter={roleFilter}
                  setRoleFilter={setRoleFilter}
                  roles={roles}
                  onClearFilters={clearFilters}
                  placeholder="Search employees to assign roles..."
                  loading={filterRolesLoading}
                />
                
                <EmployeeTable
                  employees={filteredEmployees}
                  onEdit={handleEditEmployee}
                  onAssignRole={handleAssignEmployeeRole}
                  columns={['name', 'department', 'designation', 'role', 'actions']}
                />
              </div>
            </CardContent>
          </Card>
        </div>

      {/* Employee Role Assignment Dialog */}
      <Dialog open={isAssignEmployeeRoleDialogOpen} onOpenChange={setIsAssignEmployeeRoleDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              {selectedEmployee ? `Assign Role to ${selectedEmployee.first_name} ${selectedEmployee.last_name}` : 'Assign Role to Employee'}
            </DialogTitle>
            <DialogDescription>
              Select a role to assign to this employee. This will determine their access permissions.
            </DialogDescription>
          </DialogHeader>
          <AssignRoleForm 
            employee={selectedEmployee}
            roleDefinitions={systemRoles}
            systemRoles={systemRoles}
            onAssign={assignRoleToEmployee}
            onCancel={() => {
              setIsAssignEmployeeRoleDialogOpen(false);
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
  systemRoles,
  onAssign, 
  onCancel 
}: {
  employee: Employee | null;
  roleDefinitions: any[];
  systemRoles: any[];
  onAssign: (employeeId: string, roleValue: string, designation?: string, notes?: string) => void;
  onCancel: () => void;
}) => {
  const [selectedRole, setSelectedRole] = useState("");
  const [designation, setDesignation] = useState("");
  const [notes, setNotes] = useState("");

  // Initialize form with current employee data
  React.useEffect(() => {
    if (employee) {
      // Use system_role_name if available, otherwise try to match system_role to a role definition
      const currentRoleValue = roleDefinitions.find(role => role.label === employee.system_role)?.value || "";
      setSelectedRole(currentRoleValue);
      setDesignation(employee.position || "");
    }
  }, [employee, roleDefinitions]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!employee || !selectedRole) return;
    
    onAssign(employee.id, selectedRole, designation, notes);
  };

  const selectedRoleDefinition = roleDefinitions.find(r => r.value === selectedRole);

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="space-y-2">
        <Label htmlFor="role">Role</Label>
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
        <Label htmlFor="designation">Designation</Label>
        <Input
          id="designation"
          value={designation}
          onChange={(e) => setDesignation(e.target.value)}
          placeholder="Enter employee designation..."
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="notes">Notes (Optional)</Label>
        <Textarea
          id="notes"
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          placeholder="Add any notes about this role assignment..."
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
          Update Employee Record
        </Button>
      </DialogFooter>
    </form>
  );
};

export default CombinedRoleManagement;