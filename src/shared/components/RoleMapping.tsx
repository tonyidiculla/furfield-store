import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/shared/components/ui/card";
import { Badge } from "@/shared/components/ui/badge";
import { Button } from "@/shared/components/ui/button";
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from "@/shared/components/ui/command";
import { Popover, PopoverContent, PopoverTrigger } from "@/shared/components/ui/popover";
import { toast } from "@/shared/hooks/use-toast";
import { GitBranch, Save, RefreshCw, Users, CheckCircle, AlertCircle, Check, ChevronsUpDown, Plus } from "lucide-react";
import { cn } from "@/shared/lib/utils";
import { useEntity } from "@/contexts/EntityContext";

interface DatabaseRole {
  role_value: string;
  role_label: string;
  department: string;
  role_category: string;
  is_active: boolean;
}

interface SystemRole {
  value: string;
  label: string;
  description: string;
  color: string;
}

interface RoleMapping {
  database_role: string;
  system_roles: string[]; // Changed to support multiple system roles
  auto_assign: boolean;
}

import { Employee } from "@/types/employee";

const RoleMapping = () => {
  const { selectedEntityId, selectedEntityType, entityName } = useEntity();
  const [databaseRoles, setDatabaseRoles] = useState<DatabaseRole[]>([]);
  const [systemRoles, setSystemRoles] = useState<SystemRole[]>([]);
  const [roleMappings, setRoleMappings] = useState<RoleMapping[]>([]);
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [loading, setLoading] = useState(true);
  const [applying, setApplying] = useState(false);
  const [openComboboxes, setOpenComboboxes] = useState<Record<string, boolean>>({});

  // System roles will be fetched from backend instead of hardcoded

  useEffect(() => {
    fetchDatabaseRoles();
  }, []);

  useEffect(() => {
    if (selectedEntityId) {
      fetchEmployees();
    }
  }, [selectedEntityId, selectedEntityType]);

  const fetchDatabaseRoles = async () => {
    try {
      console.log('RoleMapping: Fetching database roles...');
      const { data, error } = await supabase
        .rpc('get_available_system_roles');

      if (error) {
        console.error('RoleMapping: Database roles fetch error:', error);
        throw error;
      }
      
      console.log('RoleMapping: Database roles fetched:', data?.length || 0, 'roles');
      setDatabaseRoles(data || []);
      
      // Trigger system roles fetch and mapping initialization after database roles are loaded
      if (data && data.length > 0) {
        console.log('RoleMapping: Initializing system roles and mappings...');
        await fetchSystemRoles(data);
      } else {
        console.log('RoleMapping: No database roles found');
      }
    } catch (error) {
      console.error('RoleMapping: Error fetching database roles:', error);
      toast({
        title: "Error",
        description: "Failed to fetch database roles",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const fetchSystemRoles = async (databaseRolesList: DatabaseRole[]) => {
    try {
      console.log('RoleMapping: Processing system roles from database roles:', databaseRolesList.length);
      
      // Use the passed database roles list to create system roles
      const mappedSystemRoles: SystemRole[] = databaseRolesList.map(role => ({
        value: role.role_value,
        label: role.role_label,
        description: `${role.department} - ${role.role_category}`,
        color: getColorForCategory(role.role_category)
      }));

      console.log('RoleMapping: Generated system roles:', mappedSystemRoles.map(r => `${r.value} (${r.label})`));
      setSystemRoles(mappedSystemRoles);
      
      // Initialize mappings with the mapped system roles directly
      initializeDefaultMappings(mappedSystemRoles, databaseRolesList);
    } catch (error) {
      console.error('RoleMapping: Error processing system roles:', error);
    }
  };

  const getColorForCategory = (category: string): string => {
    const colorMap: Record<string, string> = {
      'management': 'bg-blue-100 text-blue-800',
      'medical': 'bg-green-100 text-green-800',
      'support': 'bg-gray-100 text-gray-800',
      'technical': 'bg-orange-100 text-orange-800',
      'finance': 'bg-emerald-100 text-emerald-800',
      'external': 'bg-red-100 text-red-800'
    };
    return colorMap[category] || 'bg-gray-100 text-gray-800';
  };

  const fetchEmployees = async () => {
    if (!selectedEntityId || selectedEntityType !== 'hospital') {
      setEmployees([]);
      return;
    }

    try {
      const { data, error } = await supabase
        .from('hospital_employees' as any)
        .select('id, employee_id, first_name, last_name, position, department, hospital_id')
        .eq('hospital_id', selectedEntityId)
        .eq('is_active', true)
        .order('department', { ascending: true });

      if (error) {
        console.error('Error fetching employees:', error);
        toast({
          title: "Error",
          description: "Failed to fetch employees",
          variant: "destructive",
        });
        setEmployees([]);
        return;
      }
      
      const typedData = data as any[];
      setEmployees(typedData || []);
    } catch (error) {
      console.error('Error fetching employees:', error);
      toast({
        title: "Error",
        description: "Failed to fetch employees",
        variant: "destructive",
      });
    }
  };

  const initializeDefaultMappings = (systemRolesList?: SystemRole[], databaseRolesList?: DatabaseRole[]) => {
    // Use provided lists or fallback to state
    const rolesToUse = systemRolesList || systemRoles;
    const dbRolesToUse = databaseRolesList || databaseRoles;
    
    // Initialize mappings after both database and system roles are loaded
    if (dbRolesToUse.length > 0 && rolesToUse.length > 0) {
      const defaultMappings: RoleMapping[] = dbRolesToUse.map(dbRole => ({
        database_role: dbRole.role_value,
        system_roles: [dbRole.role_value], // Map to corresponding system role
        auto_assign: true
      }));

      setRoleMappings(defaultMappings);
    }
  };

  const updateMapping = (databaseRole: string, systemRoles: string[]) => {
    setRoleMappings(prev => 
      prev.map(mapping => 
        mapping.database_role === databaseRole 
          ? { ...mapping, system_roles: systemRoles }
          : mapping
      )
    );
  };

  const addSystemRoleToMapping = (databaseRole: string, systemRole: string) => {
    setRoleMappings(prev => 
      prev.map(mapping => {
        if (mapping.database_role === databaseRole) {
          const existingRoles = mapping.system_roles || [];
          if (!existingRoles.includes(systemRole)) {
            return { ...mapping, system_roles: [...existingRoles, systemRole] };
          }
        }
        return mapping;
      })
    );
  };

  const removeSystemRoleFromMapping = (databaseRole: string, systemRole: string) => {
    setRoleMappings(prev => 
      prev.map(mapping => {
        if (mapping.database_role === databaseRole) {
          return { 
            ...mapping, 
            system_roles: mapping.system_roles.filter(role => role !== systemRole) 
          };
        }
        return mapping;
      })
    );
  };

  const toggleAutoAssign = (databaseRole: string) => {
    setRoleMappings(prev => 
      prev.map(mapping => 
        mapping.database_role === databaseRole 
          ? { ...mapping, auto_assign: !mapping.auto_assign }
          : mapping
      )
    );
  };

  const getCurrentMapping = (databaseRole: string): RoleMapping | undefined => {
    return roleMappings.find(mapping => mapping.database_role === databaseRole);
  };

  const getSystemRoleInfo = (systemRoleValue: string): SystemRole | undefined => {
    return systemRoles.find(role => role.value === systemRoleValue);
  };

  const groupedDatabaseRoles = databaseRoles.reduce((groups, role) => {
    const department = role.department || 'other';
    if (!groups[department]) {
      groups[department] = [];
    }
    groups[department].push(role);
    return groups;
  }, {} as Record<string, DatabaseRole[]>);

  const saveRoleMappings = async () => {
    toast({
      title: "Success",
      description: "System role mappings have been saved locally",
    });
  };

  const applyRoleMappings = async () => {
    if (!selectedEntityId || selectedEntityType !== 'hospital') {
      toast({
        title: "Error",
        description: "Please select a hospital to apply system role mappings",
        variant: "destructive",
      });
      return;
    }

    setApplying(true);
    try {
      let updatedCount = 0;
      let errorCount = 0;

      for (const employee of employees) {
        // Find matching database role based on employee position
        const dbRole = databaseRoles.find(role => 
          role.role_value.toLowerCase() === employee.position?.toLowerCase() ||
          role.role_label.toLowerCase() === employee.position?.toLowerCase()
        );

        if (!dbRole) continue;

        // Find the mapping for this database role
        const mapping = roleMappings.find(m => 
          m.database_role === dbRole.role_value && m.auto_assign
        );

        if (!mapping || !mapping.system_roles || mapping.system_roles.length === 0) continue;

        // Use the primary (first) system role for employee assignment
        const primarySystemRole = mapping.system_roles[0];

        // Skip if employee already has the correct system role
        if (employee.system_role === primarySystemRole) continue;

        // Update employee with primary system role
        const { error } = await supabase
          .from('hospital_employees' as any)
          .update({ 
            system_role: primarySystemRole,
            updated_at: new Date().toISOString()
          })
          .eq('id', employee.id);

        if (error) {
          console.error(`Error updating employee ${employee.employee_id}:`, error);
          errorCount++;
        } else {
          updatedCount++;
        }
      }

      // Refresh employees data
      await fetchEmployees();

      toast({
        title: "System Role Assignment Complete",
        description: `Updated ${updatedCount} employees in ${entityName}. ${errorCount > 0 ? `${errorCount} errors occurred.` : ''}`,
        variant: errorCount > 0 ? "destructive" : "default",
      });

    } catch (error) {
      console.error('Error applying role mappings:', error);
      toast({
        title: "Error",
        description: "Failed to apply system role mappings",
        variant: "destructive",
      });
    } finally {
      setApplying(false);
    }
  };

  const getEmployeesForRole = (databaseRoleValue: string) => {
    return employees.filter(emp => 
      databaseRoles.some(dbRole => 
        (dbRole.role_value.toLowerCase() === emp.position?.toLowerCase() ||
         dbRole.role_label.toLowerCase() === emp.position?.toLowerCase()) &&
        dbRole.role_value === databaseRoleValue
      )
    );
  };

  const getAssignmentPreview = () => {
    let willUpdate = 0;
    let alreadyAssigned = 0;
    let noMapping = 0;

    employees.forEach(employee => {
      const dbRole = databaseRoles.find(role => 
        role.role_value.toLowerCase() === employee.position?.toLowerCase() ||
        role.role_label.toLowerCase() === employee.position?.toLowerCase()
      );

      if (!dbRole) {
        noMapping++;
        return;
      }

      const mapping = roleMappings.find(m => 
        m.database_role === dbRole.role_value && m.auto_assign
      );

      if (!mapping || !mapping.system_roles || mapping.system_roles.length === 0) {
        noMapping++;
        return;
      }

      const primarySystemRole = mapping.system_roles[0];
      if (employee.system_role === primarySystemRole) {
        alreadyAssigned++;
      } else {
        willUpdate++;
      }
    });

    return { willUpdate, alreadyAssigned, noMapping };
  };

  const preview = getAssignmentPreview();

  if (!selectedEntityId || selectedEntityType !== 'hospital') {
    return (
      <div className="text-center py-12">
        <AlertCircle className="h-12 w-12 text-orange-500 mx-auto mb-4" />
        <h3 className="text-lg font-semibold text-gray-900 mb-2">Hospital Required</h3>
        <p className="text-gray-600">
          Please select a hospital from the entity switcher to manage system role mappings.
        </p>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <RefreshCw className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background to-background/80 animate-fade-in">
      <div className="container mx-auto px-6 py-8 space-y-8">
        {/* Header Section */}
        <div className="bg-card/60 backdrop-blur-sm rounded-2xl border p-8 shadow-lg">
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
            <div className="space-y-3">
              <div className="flex items-center gap-3">
                <div className="h-12 w-12 rounded-xl bg-primary/10 flex items-center justify-center">
                  <GitBranch className="h-6 w-6 text-primary" />
                </div>
                <div>
                  <h1 className="text-3xl font-bold bg-gradient-to-r from-foreground to-foreground/70 bg-clip-text">
                    Role Mapping Hub
                  </h1>
                  <p className="text-muted-foreground">
                    Connect job roles to system permissions for <span className="font-medium text-primary">{entityName}</span>
                  </p>
                </div>
              </div>
            </div>
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
              <Button 
                onClick={saveRoleMappings} 
                variant="outline" 
                className="flex items-center gap-2 hover-scale"
              >
                <Save className="h-4 w-4" />
                Save Mappings
              </Button>
              <Button 
                onClick={applyRoleMappings} 
                disabled={applying || preview.willUpdate === 0}
                className="flex items-center gap-2 bg-gradient-to-r from-primary to-primary/90 hover:from-primary/90 hover:to-primary shadow-lg disabled:opacity-50"
              >
                {applying ? (
                  <RefreshCw className="h-4 w-4 animate-spin" />
                ) : (
                  <Users className="h-4 w-4" />
                )}
                Apply to {preview.willUpdate} Employees
              </Button>
            </div>
          </div>
        </div>

        {/* Stats Overview */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Card className="border-0 bg-gradient-to-br from-green-50 to-green-100/50 dark:from-green-950/30 dark:to-green-900/20 hover-scale">
            <CardContent className="p-6">
              <div className="flex items-center gap-4">
                <div className="h-12 w-12 rounded-xl bg-green-500/10 flex items-center justify-center">
                  <CheckCircle className="h-6 w-6 text-green-600" />
                </div>
                <div>
                  <p className="text-2xl font-bold text-green-600">{preview.willUpdate}</p>
                  <p className="text-sm text-muted-foreground">Ready to Update</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="border-0 bg-gradient-to-br from-blue-50 to-blue-100/50 dark:from-blue-950/30 dark:to-blue-900/20 hover-scale">
            <CardContent className="p-6">
              <div className="flex items-center gap-4">
                <div className="h-12 w-12 rounded-xl bg-blue-500/10 flex items-center justify-center">
                  <CheckCircle className="h-6 w-6 text-blue-600" />
                </div>
                <div>
                  <p className="text-2xl font-bold text-blue-600">{preview.alreadyAssigned}</p>
                  <p className="text-sm text-muted-foreground">Already Assigned</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="border-0 bg-gradient-to-br from-orange-50 to-orange-100/50 dark:from-orange-950/30 dark:to-orange-900/20 hover-scale">
            <CardContent className="p-6">
              <div className="flex items-center gap-4">
                <div className="h-12 w-12 rounded-xl bg-orange-500/10 flex items-center justify-center">
                  <AlertCircle className="h-6 w-6 text-orange-600" />
                </div>
                <div>
                  <p className="text-2xl font-bold text-orange-600">{preview.noMapping}</p>
                  <p className="text-sm text-muted-foreground">No Mapping</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Department Groups */}
        <div className="space-y-6">
          {Object.entries(groupedDatabaseRoles).map(([department, roles], index) => (
            <Card key={department} className="border-0 shadow-xl bg-card/80 backdrop-blur-sm hover:shadow-2xl transition-all duration-300" style={{ animationDelay: `${index * 100}ms` }}>
              <CardHeader className="bg-gradient-to-r from-primary/5 to-primary/10 rounded-t-lg border-b">
                <div className="flex items-center gap-3">
                  <div className="h-10 w-10 rounded-lg bg-primary/10 flex items-center justify-center">
                    <GitBranch className="h-5 w-5 text-primary" />
                  </div>
                  <div>
                    <CardTitle className="text-xl capitalize">
                      {department.replace(/_/g, ' ')} Department
                    </CardTitle>
                    <CardDescription>
                      Configure {roles.length} job role{roles.length !== 1 ? 's' : ''} • {roles.reduce((sum, role) => sum + getEmployeesForRole(role.role_value).length, 0)} employee{roles.reduce((sum, role) => sum + getEmployeesForRole(role.role_value).length, 0) !== 1 ? 's' : ''}
                    </CardDescription>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="p-6 space-y-4">
                {roles.map((dbRole, roleIndex) => {
                  const currentMapping = getCurrentMapping(dbRole.role_value);
                  const roleEmployees = getEmployeesForRole(dbRole.role_value);
                  
                  return (
                    <div key={dbRole.role_value} className="group relative p-6 border rounded-xl bg-gradient-to-r from-background to-background/50 hover:shadow-lg transition-all duration-300 hover:border-primary/20" style={{ animationDelay: `${(index * 100) + (roleIndex * 50)}ms` }}>
                      {/* Role Header */}
                      <div className="flex flex-col lg:flex-row lg:items-center gap-4 mb-6">
                        <div className="flex-1">
                          <div className="flex items-center gap-3 mb-2">
                            <h4 className="text-lg font-semibold">{dbRole.role_label}</h4>
                            <Badge variant="outline" className="text-xs bg-primary/5 border-primary/20">
                              {dbRole.role_category}
                            </Badge>
                            {roleEmployees.length > 0 && (
                              <Badge variant="secondary" className="text-xs bg-blue-50 text-blue-700 dark:bg-blue-950/30 dark:text-blue-300">
                                {roleEmployees.length} employee{roleEmployees.length !== 1 ? 's' : ''}
                              </Badge>
                            )}
                          </div>
                          <p className="text-sm text-muted-foreground">
                            Database Role: <code className="bg-muted px-2 py-1 rounded text-xs">{dbRole.role_value}</code>
                          </p>
                        </div>
                      </div>
                      
                      {/* System Roles Mapping */}
                      <div className="space-y-4">
                        <div className="flex items-center gap-2">
                          <span className="text-sm font-medium flex items-center gap-2">
                            <div className="h-2 w-2 rounded-full bg-primary"></div>
                            Mapped System Roles:
                          </span>
                        </div>
                        
                        <div className="flex flex-wrap gap-2 min-h-[2rem] items-center">
                          {currentMapping?.system_roles?.map((systemRoleValue) => {
                            const systemRoleInfo = getSystemRoleInfo(systemRoleValue);
                            return systemRoleInfo ? (
                              <Badge 
                                key={systemRoleValue} 
                                className="cursor-pointer transition-all hover:scale-105 bg-gradient-to-r from-primary/10 to-primary/20 border-primary/20 text-primary hover:from-primary/20 hover:to-primary/30"
                                onClick={() => removeSystemRoleFromMapping(dbRole.role_value, systemRoleValue)}
                              >
                                {systemRoleInfo.label} ×
                              </Badge>
                            ) : null;
                          })}
                          {(!currentMapping?.system_roles || currentMapping.system_roles.length === 0) && (
                            <div className="text-sm text-muted-foreground bg-muted/50 px-3 py-2 rounded-lg border-2 border-dashed">
                              No system roles mapped yet
                            </div>
                          )}
                        </div>

                        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 pt-4 border-t">
                          <Popover 
                            open={openComboboxes[dbRole.role_value] || false} 
                            onOpenChange={(open) => setOpenComboboxes(prev => ({ ...prev, [dbRole.role_value]: open }))}
                          >
                            <PopoverTrigger asChild>
                              <Button
                                variant="outline"
                                role="combobox"
                                aria-expanded={openComboboxes[dbRole.role_value] || false}
                                className="flex-1 justify-between bg-background/50 border-primary/20 hover:border-primary/40 transition-colors"
                              >
                                <div className="flex items-center gap-2">
                                  <Plus className="h-4 w-4" />
                                  Add system role
                                </div>
                                <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                              </Button>
                            </PopoverTrigger>
                            <PopoverContent className="w-[300px] p-0 bg-background border shadow-xl z-50">
                              <Command>
                                <CommandInput placeholder="Search system roles..." />
                                <CommandList>
                                  <CommandEmpty>No system role found.</CommandEmpty>
                                  <CommandGroup>
                                    {(() => {
                                      const availableRoles = systemRoles.filter(systemRole => 
                                        !currentMapping?.system_roles?.includes(systemRole.value)
                                      );
                                      console.log(`Available roles for ${dbRole.role_value}:`, availableRoles.map(r => r.value));
                                      console.log(`Current mapping for ${dbRole.role_value}:`, currentMapping?.system_roles);
                                      
                                      return availableRoles.length > 0 ? availableRoles.map((systemRole) => (
                                        <CommandItem
                                          key={systemRole.value}
                                          value={`${systemRole.value} ${systemRole.label} ${systemRole.description}`}
                                          keywords={[systemRole.value, systemRole.label, systemRole.description]}
                                          onSelect={() => {
                                            addSystemRoleToMapping(dbRole.role_value, systemRole.value);
                                            setOpenComboboxes(prev => ({ ...prev, [dbRole.role_value]: false }));
                                          }}
                                          className="hover:bg-accent hover:text-accent-foreground"
                                        >
                                          <Check
                                            className={cn(
                                              "mr-2 h-4 w-4",
                                              currentMapping?.system_roles?.includes(systemRole.value) ? "opacity-100" : "opacity-0"
                                            )}
                                          />
                                          <div className="flex items-center gap-2">
                                            <div className="h-2 w-2 rounded-full bg-primary/60"></div>
                                            <div>
                                              <div className="font-medium">{systemRole.label}</div>
                                              <div className="text-xs text-muted-foreground">{systemRole.description}</div>
                                            </div>
                                          </div>
                                        </CommandItem>
                                      )) : (
                                        <div className="p-3 text-sm text-muted-foreground text-center">
                                          All system roles already mapped to this database role
                                        </div>
                                      );
                                    })()}
                                  </CommandGroup>
                                </CommandList>
                              </Command>
                            </PopoverContent>
                          </Popover>
                          
                          <Button
                            variant={currentMapping?.auto_assign ? "default" : "outline"}
                            size="sm"
                            onClick={() => toggleAutoAssign(dbRole.role_value)}
                            className={`min-w-[100px] ${currentMapping?.auto_assign ? 'bg-gradient-to-r from-green-500 to-green-600 hover:from-green-600 hover:to-green-700' : ''}`}
                          >
                            {currentMapping?.auto_assign ? "Auto ✓" : "Manual"}
                          </Button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Summary Card */}
        <Card className="border-0 bg-gradient-to-br from-background to-background/50 shadow-xl">
          <CardHeader className="text-center">
            <CardTitle className="text-xl flex items-center justify-center gap-2">
              <div className="h-8 w-8 rounded-lg bg-primary/10 flex items-center justify-center">
                <Users className="h-4 w-4 text-primary" />
              </div>
              Configuration Summary
            </CardTitle>
            <CardDescription>
              Overview of your role mapping configuration
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 md:grid-cols-5 gap-6">
              <div className="text-center space-y-2">
                <div className="text-2xl font-bold text-primary">{databaseRoles.length}</div>
                <div className="text-xs text-muted-foreground">Database Roles</div>
              </div>
              <div className="text-center space-y-2">
                <div className="text-2xl font-bold text-blue-600">{employees.length}</div>
                <div className="text-xs text-muted-foreground">Total Employees</div>
              </div>
              <div className="text-center space-y-2">
                <div className="text-2xl font-bold text-green-600">
                  {roleMappings.filter(m => m.system_roles && m.system_roles.length > 0).length}
                </div>
                <div className="text-xs text-muted-foreground">Mapped Roles</div>
              </div>
              <div className="text-center space-y-2">
                <div className="text-2xl font-bold text-orange-600">
                  {roleMappings.filter(m => m.auto_assign).length}
                </div>
                <div className="text-xs text-muted-foreground">Auto-Assigned</div>
              </div>
              <div className="text-center space-y-2">
                <div className="text-2xl font-bold text-purple-600">
                  {employees.filter(emp => emp.system_role).length}
                </div>
                <div className="text-xs text-muted-foreground">Roles Active</div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default RoleMapping;