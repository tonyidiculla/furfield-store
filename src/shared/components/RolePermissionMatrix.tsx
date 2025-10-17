import React, { useEffect, useState } from 'react';
import { supabase } from "@/integrations/supabase/client";
import { toast } from '@/hooks/use-toast';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Checkbox } from '@/components/ui/checkbox';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { Loader2, Save, Shield, Users, Settings as SettingsIcon, Building2, RotateCcw } from 'lucide-react';
import { HMS_MODULE_PERMISSIONS, getModuleDisplayName, getModulePermissions, getModulesByCategory } from '@/config/hmsModulePermissions';
import { GranularPermissionsSelector } from '@/components/modals/GranularPermissionsSelector';

interface SystemRole {
  id: string;
  role_name: string;
  display_name: string;
  department: string;
  category: string;
  level: number;
  description?: string;
  hms_modules: string[];
  is_active: boolean;
}

interface ModuleRolePermission {
  id: string;
  system_role_id: string;
  module_name: string;
  permissions: string[];
  is_active: boolean;
}

interface ModulePermissionMatrix {
  [roleName: string]: {
    [moduleName: string]: {
      hasAccess: boolean;
      permissions: string[];
    };
  };
}

const RolePermissionMatrix = () => {
  console.log('🔥 HMS RolePermissionMatrix: Component function called! Timestamp:', new Date().toISOString());
  const [roles, setRoles] = useState<SystemRole[]>([]);
  const [modulePermissions, setModulePermissions] = useState<ModuleRolePermission[]>([]);
  const [matrix, setMatrix] = useState<ModulePermissionMatrix>({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [permissionModal, setPermissionModal] = useState<{
    isOpen: boolean;
    roleId: string;
    roleName: string;
    moduleKey: string;
    currentPermissions: string[];
  }>({
    isOpen: false,
    roleId: '',
    roleName: '',
    moduleKey: '',
    currentPermissions: []
  });

  useEffect(() => {
    console.log('🔥 HMS RolePermissionMatrix: Component mounted, starting data load...');
    try {
      loadData();
    } catch (error) {
      console.error('🔥 HMS RolePermissionMatrix: Error in useEffect:', error);
    }
  }, []);

  const loadData = async () => {
    console.log('🔥 HMS RolePermissionMatrix: loadData() called');
    try {
      setLoading(true);
      console.log('🔧 Loading roles and module permissions data...');
      
      // Load roles enabled for this specific hospital
      console.log('🔍 Querying hospital_role_selection for enabled roles...');
      const { data: rolesData, error: rolesError } = await supabase
        .from('hospital_role_selection')
        .select(`
          system_role_id,
          is_enabled,
          customized_permissions,
          system_roles!inner(
            id, role_name, display_name, department, category, level, description, hms_modules, is_active
          )
        `)
        .eq('hospital_id', '81e7241c-1440-4ae5-8761-68bff56f8bc4')
        .eq('is_enabled', true)
        .eq('system_roles.is_active', true)
        .order('system_roles(level)', { ascending: true });

      console.log('🔍 Hospital roles query completed. Error:', rolesError, 'Data count:', rolesData?.length);
      if (rolesError) {
        console.error('❌ Error loading hospital roles:', rolesError);
        throw rolesError;
      }
      console.log('✅ Loaded enabled hospital roles:', rolesData?.length || 0);

      // Load hospital role assignments instead
      console.log('🔍 Querying hospital_role_selection table...');
      const { data: modulePermissionsData, error: modulePermissionsError } = await supabase
        .from('hospital_role_selection')
        .select('id, system_role_id, hospital_id, is_enabled, customized_permissions')
        .eq('hospital_id', '81e7241c-1440-4ae5-8761-68bff56f8bc4');

      console.log('🔍 Module permissions query completed. Error:', modulePermissionsError, 'Data count:', modulePermissionsData?.length);
      if (modulePermissionsError) {
        console.error('❌ Error loading module permissions:', modulePermissionsError);
        throw modulePermissionsError;
      }
      console.log('✅ Loaded module permissions:', modulePermissionsData?.length || 0);

      // Transform data to expected format - extract role data from the joined query
      const transformedRoles = (rolesData || []).map(assignment => {
        const role = assignment.system_roles;
        // Check if role is an array and take the first element, or use it directly
        const roleData = Array.isArray(role) ? role[0] : role;
        return {
          id: roleData?.id,
          role_name: roleData?.role_name,
          display_name: roleData?.display_name,
          department: roleData?.department,
          category: roleData?.category,
          level: roleData?.level,
          description: roleData?.description,
          hms_modules: Array.isArray(roleData?.hms_modules) ? roleData.hms_modules : [],
          is_active: roleData?.is_active,
        };
      }).filter(role => role.id) as SystemRole[];

      // Note: Hospital role assignments don't have module-specific permissions like the old table
      // We'll return empty array for now since this component needs refactoring
      const transformedModulePermissions: ModuleRolePermission[] = [];

      setRoles(transformedRoles);
      setModulePermissions(transformedModulePermissions);
      
      // Build initial matrix
      buildPermissionMatrix(transformedRoles, transformedModulePermissions);
    } catch (error) {
      console.error('❌ Error loading data:', error);
      toast({
        title: "Error",
        description: "Failed to load role permission data",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const buildPermissionMatrix = (roles: SystemRole[], modulePermissions: ModuleRolePermission[]) => {
    console.log('🔧 Building HMS module permission matrix with:', { rolesCount: roles.length, modulePermissionsCount: modulePermissions.length });
    const newMatrix: ModulePermissionMatrix = {};

    roles.forEach(role => {
      newMatrix[role.role_name] = {};
      
      // Get available HMS modules
      const availableModules = Object.keys(HMS_MODULE_PERMISSIONS);
      
      availableModules.forEach(moduleName => {
        // Find existing permissions for this role-module combination
        const existingPermission = modulePermissions.find(
          mp => mp.system_role_id === role.id && mp.module_name === moduleName
        );
        
        newMatrix[role.role_name][moduleName] = {
          hasAccess: role.hms_modules.includes(moduleName),
          permissions: existingPermission ? existingPermission.permissions : []
        };
      });
    });

    console.log('✅ HMS Module permission matrix built:', newMatrix);
    setMatrix(newMatrix);
  };

  const handleModuleAccessToggle = (role: SystemRole, moduleName: string) => {
    const currentAccess = matrix[role.role_name]?.[moduleName]?.hasAccess || false;
    
    if (!currentAccess) {
      // Opening access - show permissions popup
      setPermissionModal({
        isOpen: true,
        roleId: role.id,
        roleName: role.display_name,
        moduleKey: moduleName,
        currentPermissions: matrix[role.role_name]?.[moduleName]?.permissions || []
      });
    } else {
      // Removing access - just toggle off
      setMatrix(prev => ({
        ...prev,
        [role.role_name]: {
          ...prev[role.role_name],
          [moduleName]: {
            hasAccess: false,
            permissions: []
          }
        }
      }));
    }
  };

  const handleRoleActiveToggle = async (role: SystemRole) => {
    const newActiveStatus = !role.is_active;
    
    // Update local state immediately for responsive UI
    setRoles(prev => prev.map(r => 
      r.id === role.id ? { ...r, is_active: newActiveStatus } : r
    ));
    
    try {
      const { error } = await supabase
        .from('system_roles')
        .update({ 
          is_active: newActiveStatus,
          updated_at: new Date().toISOString()
        })
        .eq('id', role.id);
        
      if (error) throw error;
      
      toast({
        title: "Success",
        description: `Role ${role.display_name} ${newActiveStatus ? 'activated' : 'deactivated'}`,
      });
    } catch (error) {
      // Revert local state on error
      setRoles(prev => prev.map(r => 
        r.id === role.id ? { ...r, is_active: role.is_active } : r
      ));
      
      console.error('Error updating role status:', error);
      toast({
        title: "Error",
        description: "Failed to update role status",
        variant: "destructive",
      });
    }
  };

  const handlePermissionsSave = async (permissions: Record<string, string[]>) => {
    const moduleKey = permissionModal.moduleKey;
    const roleName = roles.find(r => r.id === permissionModal.roleId)?.role_name;
    
    if (!roleName) return;
    
    const newPermissions = permissions[moduleKey] || [];
    
    setMatrix(prev => ({
      ...prev,
      [roleName]: {
        ...prev[roleName],
        [moduleKey]: {
          hasAccess: true,
          permissions: newPermissions
        }
      }
    }));
    
    setPermissionModal({ isOpen: false, roleId: '', roleName: '', moduleKey: '', currentPermissions: [] });
  };

  const handleShowActivePermissions = (role: SystemRole, moduleName: string) => {
    const currentPermissions = matrix[role.role_name]?.[moduleName]?.permissions || [];
    
    setPermissionModal({
      isOpen: true,
      roleId: role.id,
      roleName: role.display_name,
      moduleKey: moduleName,
      currentPermissions: currentPermissions
    });
  };

  const toggleModulePermission = (roleName: string, moduleName: string, permission: string) => {
    setMatrix(prev => {
      const currentPermissions = prev[roleName][moduleName].permissions;
      const hasPermission = currentPermissions.includes(permission);
      
      return {
        ...prev,
        [roleName]: {
          ...prev[roleName],
          [moduleName]: {
            ...prev[roleName][moduleName],
            permissions: hasPermission 
              ? currentPermissions.filter(p => p !== permission)
              : [...currentPermissions, permission]
          }
        }
      };
    });
  };

  const saveMatrix = async () => {
    try {
      setSaving(true);
      
      // Get the current hospital ID (this should be passed as a prop or from context)
      // For now, let's get it from the first available hospital context
      const { data: userProfile } = await supabase
        .schema('master_data').from('profiles')
        .select('organization_id')
        .eq('user_id', (await supabase.auth.getUser()).data.user?.id)
        .single();
      
      // Get the user's primary hospital from user role assignments
      const { data: userRoleAssignment } = await supabase
        .from('global_user_role_assignments')
        .select('hospital_id')
        .eq('user_id', (await supabase.auth.getUser()).data.user?.id)
        .eq('is_active', true)
        .order('assigned_at', { ascending: true })
        .limit(1)
        .single();
      
      const hospitalId = userRoleAssignment?.hospital_id || '81e7241c-1440-4ae5-8761-68bff56f8bc4';
      
      if (!hospitalId) {
        throw new Error('No hospital context found for current user');
      }
      
      console.log('🏥 Saving HMS module permissions for hospital:', hospitalId);
      
      // Prepare hospital role assignment updates
      const hospitalRoleUpdates = [];
      
      for (const role of roles) {
        const roleMatrix = matrix[role.role_name];
        const modulePermissions: Record<string, string[]> = {};
        
        // Build module permissions object from the matrix
        Object.entries(roleMatrix).forEach(([moduleName, moduleData]) => {
          if (moduleData.hasAccess && moduleData.permissions.length > 0) {
            modulePermissions[moduleName] = moduleData.permissions;
          }
        });
        
        // Prepare hospital role assignment update
        hospitalRoleUpdates.push({
          hospital_id: hospitalId,
          system_role_id: role.id,
          customized_permissions: modulePermissions,
          is_enabled: role.is_active,
          updated_at: new Date().toISOString(),
          assigned_by: (await supabase.auth.getUser()).data.user?.id
        });
      }
      
      // Update hospital role assignments (upsert to handle both insert and update)
      if (hospitalRoleUpdates.length > 0) {
        const { error: upsertError } = await supabase
          .from('hospital_role_selection')
          .upsert(hospitalRoleUpdates, {
            onConflict: 'hospital_id, system_role_id'
          });
        
        if (upsertError) {
          console.error('Error updating hospital role assignments:', upsertError);
          throw upsertError;
        }
      }
      
      console.log(`✅ Successfully updated HMS module permissions for hospital ${hospitalId}`);
      
      toast({
        title: "Success",
        description: "HMS module permissions updated for this hospital successfully",
      });
      
    } catch (error) {
      console.error('Error saving HMS module permissions:', error);
      toast({
        title: "Error",
        description: "Failed to save HMS module permissions",
        variant: "destructive",
      });
    } finally {
      setSaving(false);
    }
  };


  const getModuleAccessSummary = (roleName: string, moduleName: string) => {
    const roleMatrix = matrix[roleName];
    if (!roleMatrix || !roleMatrix[moduleName] || !roleMatrix[moduleName].hasAccess) return 'No Access';
    
    const permissions = roleMatrix[moduleName].permissions;
    return permissions.length > 0 ? `${permissions.length} permissions` : 'Access only';
  };

  console.log('🔥 HMS RolePermissionMatrix: Rendering component, loading state:', loading);
  
  if (loading) {
    console.log('🔥 HMS RolePermissionMatrix: Showing loading state');
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-center">
          <Loader2 className="h-8 w-8 animate-spin mx-auto mb-4" />
          <p className="text-muted-foreground">Loading HMS module permissions...</p>
        </div>
      </div>
    );
  }

  const availableModules = Object.keys(HMS_MODULE_PERMISSIONS);

  // Group roles by department/function
  const groupedRoles = roles.reduce((groups, role) => {
    const department = role.department || 'Other';
    if (!groups[department]) {
      groups[department] = [];
    }
    groups[department].push(role);
    return groups;
  }, {} as Record<string, SystemRole[]>);

  // Sort departments for consistent display
  const sortedDepartments = Object.keys(groupedRoles).sort((a, b) => {
    const priority = ['Veterinary', 'Medical', 'Administration', 'Human Resources', 'Finance', 'Operations', 'Support', 'Other'];
    const aIndex = priority.indexOf(a);
    const bIndex = priority.indexOf(b);
    if (aIndex === -1 && bIndex === -1) return a.localeCompare(b);
    if (aIndex === -1) return 1;
    if (bIndex === -1) return -1;
    return aIndex - bIndex;
  });

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">HMS Module Permission Matrix</h2>
          <p className="text-muted-foreground">
            Manage role access to HMS modules with granular permissions
          </p>
        </div>
        <div className="flex gap-2">
          <Button
            onClick={loadData}
            variant="outline"
            size="sm"
            disabled={loading}
            className="gap-2"
          >
            {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <RotateCcw className="h-4 w-4" />}
            Refresh
          </Button>
          <Button onClick={saveMatrix} disabled={saving}>
            {saving ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : <Save className="h-4 w-4 mr-2" />}
            Save Changes
          </Button>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Roles</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{roles.length}</div>
            <p className="text-xs text-muted-foreground">
              {roles.filter(r => r.is_active).length} active
            </p>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Departments</CardTitle>
            <Building2 className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{sortedDepartments.length}</div>
            <p className="text-xs text-muted-foreground">
              Organized by function
            </p>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">HMS Modules</CardTitle>
            <SettingsIcon className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{availableModules.length}</div>
            <p className="text-xs text-muted-foreground">
              Available for assignment
            </p>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active Access</CardTitle>
            <Shield className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {Object.values(matrix).reduce((total, roleMatrix) => {
                return total + Object.values(roleMatrix).filter(moduleData => moduleData.hasAccess).length;
              }, 0)}
            </div>
            <p className="text-xs text-muted-foreground">
              Role-module assignments
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Permission Matrix */}
      <Card>
        <CardHeader>
          <CardTitle>HMS Module Access Matrix</CardTitle>
          <CardDescription>
            Grant module access and configure specific permissions within each module
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="overflow-auto max-h-[700px] relative border rounded-md">
            <table className="w-full caption-bottom text-sm table-fixed">
              <thead className="[&_tr]:border-b" style={{ position: 'sticky', top: 0, zIndex: 10, backgroundColor: 'hsl(var(--background))' }}>
                <tr className="border-b transition-colors hover:bg-muted/50 data-[state=selected]:bg-muted">
                  <th 
                    className="h-12 px-4 text-left align-middle font-medium text-muted-foreground w-[200px] border-r"
                    style={{ position: 'sticky', left: 0, zIndex: 20, backgroundColor: 'hsl(var(--background))' }}
                  >
                    <div className="break-words">Role</div>
                  </th>
                  <th 
                    className="h-12 px-4 text-center align-middle font-medium text-muted-foreground w-[120px] border-r"
                    style={{ position: 'sticky', left: 200, zIndex: 19, backgroundColor: 'hsl(var(--background))' }}
                  >
                    <div className="break-words">Active</div>
                  </th>
                  {availableModules.map(moduleName => (
                    <th 
                      key={moduleName} 
                      className="h-12 px-4 text-center align-middle font-medium text-muted-foreground w-[150px] border-r"
                      style={{ backgroundColor: 'hsl(var(--background))' }}
                    >
                      <div className="font-medium break-words text-xs leading-tight">{getModuleDisplayName(moduleName)}</div>
                      <div className="text-xs text-muted-foreground break-words">
                        {HMS_MODULE_PERMISSIONS[moduleName].category}
                      </div>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="[&_tr:last-child]:border-0">
                {sortedDepartments.map(department => (
                  <tr key={department} className="bg-muted/30 border-b">
                    <td 
                      colSpan={2 + availableModules.length}
                      className="p-0"
                      style={{ position: 'sticky', left: 0, backgroundColor: 'hsl(var(--muted))' }}
                    >
                      <Accordion type="single" collapsible className="w-full" defaultValue={department}>
                        <AccordionItem value={department} className="border-0">
                          <AccordionTrigger className="px-3 py-2 hover:no-underline">
                            <div className="flex items-center gap-2 font-semibold text-sm">
                              <Building2 className="h-4 w-4" />
                              {department} Department ({groupedRoles[department].length} roles)
                            </div>
                          </AccordionTrigger>
                          <AccordionContent className="p-0">
                            {/* Roles in this department */}
                            {groupedRoles[department].map(role => (
                              <div key={role.role_name} className="flex border-b transition-colors hover:bg-muted/50">
                                <div 
                                  className="p-4 align-middle w-[200px] border-r flex items-center"
                                  style={{ position: 'sticky', left: 0, backgroundColor: 'hsl(var(--background))' }}
                                >
                                  <div className="break-words w-full">
                                    <div className="font-medium leading-tight">{role.display_name}</div>
                                    <div className="text-sm text-muted-foreground break-all">
                                      Level {role.level} • {role.category}
                                    </div>
                                  </div>
                                </div>
                                <div 
                                  className="p-4 align-middle text-center w-[120px] border-r flex items-center justify-center"
                                  style={{ position: 'sticky', left: 200, backgroundColor: 'hsl(var(--background))' }}
                                >
                                  <Checkbox
                                    checked={role.is_active}
                                    onCheckedChange={() => handleRoleActiveToggle(role)}
                                    className="h-4 w-4"
                                  />
                                </div>
                                <div className="flex flex-1">
                                  {availableModules.map(moduleName => (
                                    <div key={`${role.role_name}-${moduleName}`} className="p-4 align-middle text-center border-r w-[150px] flex items-center justify-center">
                                      <div className="space-y-2 w-full">
                                        {/* Module Access Toggle - Only enabled for active roles */}
                                        <div className="flex items-center justify-center gap-2">
                                          <Checkbox
                                            checked={role.is_active && (matrix[role.role_name]?.[moduleName]?.hasAccess || false)}
                                            onCheckedChange={() => role.is_active && handleModuleAccessToggle(role, moduleName)}
                                            disabled={!role.is_active}
                                            className="h-4 w-4"
                                          />
                                          <span className={`text-xs ${!role.is_active ? 'text-muted-foreground' : ''} break-words`}>
                                            Access
                                          </span>
                                        </div>
                                        
                                        {/* Permission Count Summary - Clickable */}
                                        <div className={`text-xs font-mono ${!role.is_active ? 'text-muted-foreground' : 'text-muted-foreground'} break-words`}>
                                          {role.is_active && matrix[role.role_name]?.[moduleName]?.hasAccess ? (
                                            <button
                                              onClick={() => handleShowActivePermissions(role, moduleName)}
                                              className="text-primary hover:text-primary/80 underline cursor-pointer break-words"
                                            >
                                              {`${matrix[role.role_name]?.[moduleName]?.permissions?.length || 0} permissions`}
                                            </button>
                                          ) : role.is_active ? (
                                            'No Access'
                                          ) : (
                                            'Role Inactive'
                                          )}
                                        </div>
                                      </div>
                                    </div>
                                  ))}
                                </div>
                              </div>
                            ))}
                          </AccordionContent>
                        </AccordionItem>
                      </Accordion>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      {/* Module Overview */}
      <Card>
        <CardHeader>
          <CardTitle className="text-sm flex items-center gap-2">
            <Building2 className="h-4 w-4" />
            HMS Modules Overview
          </CardTitle>
          <CardDescription>
            Detailed view of all available HMS modules organized by category
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Accordion type="multiple" className="w-full">
            {Object.entries(getModulesByCategory()).map(([category, moduleKeys]) => (
              <AccordionItem key={category} value={category}>
                <AccordionTrigger className="text-sm font-medium">
                  <div className="flex items-center gap-2">
                    <Badge variant="secondary" className="text-xs">
                      {category}
                    </Badge>
                    <span className="text-muted-foreground">({moduleKeys.length} modules)</span>
                  </div>
                </AccordionTrigger>
                <AccordionContent>
                  <div className="space-y-4 pt-2">
                    {moduleKeys.map(moduleKey => {
                      const moduleConfig = HMS_MODULE_PERMISSIONS[moduleKey];
                      const permissions = Object.entries(moduleConfig.permissions);
                      
                      return (
                        <div key={moduleKey} className="border-l-2 border-muted pl-4 space-y-2">
                          <div className="flex items-start justify-between">
                            <div className="space-y-1">
                              <h4 className="text-sm font-medium">{moduleConfig.displayName}</h4>
                              <p className="text-xs text-muted-foreground">
                                {permissions.length} available permissions
                              </p>
                            </div>
                            <Badge variant="outline" className="text-xs">
                              {moduleConfig.category}
                            </Badge>
                          </div>
                          
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-xs">
                            {permissions.map(([permKey, permConfig]) => (
                              <div key={permKey} className="flex items-start gap-2 p-2 rounded border bg-muted/20">
                                <div className="w-2 h-2 rounded-full bg-primary/60 mt-1 flex-shrink-0" />
                                <div className="space-y-1">
                                  <div className="font-medium text-foreground">
                                    {permConfig.name}
                                    {permConfig.requiresHigherRole && (
                                      <Badge variant="destructive" className="ml-1 text-xs px-1 py-0">
                                        Restricted
                                      </Badge>
                                    )}
                                  </div>
                                  <div className="text-muted-foreground">
                                    {permConfig.description}
                                  </div>
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </CardContent>
      </Card>

      {/* Granular Permissions Modal */}
      <GranularPermissionsSelector
        isOpen={permissionModal.isOpen}
        onClose={() => setPermissionModal(prev => ({ ...prev, isOpen: false }))}
        onSave={handlePermissionsSave}
        moduleKey={permissionModal.moduleKey}
        initialPermissions={permissionModal.currentPermissions}
        roleName={permissionModal.roleName}
        title={`Configure ${getModuleDisplayName(permissionModal.moduleKey)} Permissions`}
      />
    </div>
  );
};

export default RolePermissionMatrix;