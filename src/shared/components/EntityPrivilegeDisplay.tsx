import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/shared/components/ui/card';
import { Badge } from '@/shared/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/shared/components/ui/tabs';
import { supabase } from '@/integrations/supabase/client';
import { Shield, Users, Building } from 'lucide-react';

interface UserRole {
  id: string;
  role_value: string;
  role_label: string;
  department: string;
  role_category: string;
  entity_privilege_level: string;
  description: string;
  is_active: boolean;
}

export const EntityPrivilegeDisplay = () => {
  const [roles, setRoles] = useState<UserRole[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchRoles();
  }, []);

  const fetchRoles = async () => {
    try {
      // Use mock data until user_roles_master table types are available
      const mockRoles = [
        { 
          id: '1', 
          role_value: 'admin', 
          role_label: 'Administrator', 
          department: 'Management', 
          role_category: 'admin',
          entity_privilege_level: 'high',
          description: 'System administrator',
          is_active: true
        },
        { 
          id: '2',
          role_value: 'admin', 
          role_label: 'Hospital Administrator', 
          department: 'Management', 
          role_category: 'management',
          entity_privilege_level: 'entity_admin',
          description: 'Hospital administrator with full management privileges',
          is_active: true
        },
        { 
          id: '3',
          role_value: 'veterinarian', 
          role_label: 'Veterinarian', 
          department: 'Clinical', 
          role_category: 'clinical',
          entity_privilege_level: 'high',
          description: 'Licensed veterinarian',
          is_active: true
        }
      ];
      setRoles(mockRoles as any);
    } catch (error) {
      console.error('Error fetching roles:', error);
    } finally {
      setLoading(false);
    }
  };

  const getPrivilegeColor = (privilege: string) => {
    switch (privilege) {
      case 'organization_admin': return 'bg-red-100 text-red-800 border-red-200';
      case 'department_manager': return 'bg-purple-100 text-purple-800 border-purple-200';
      case 'medical_practitioner': return 'bg-green-100 text-green-800 border-green-200';
      case 'licensed_professional': return 'bg-blue-100 text-blue-800 border-blue-200';
      case 'clinical_staff': return 'bg-teal-100 text-teal-800 border-teal-200';
      case 'technical_specialist': return 'bg-orange-100 text-orange-800 border-orange-200';
      case 'support_staff': return 'bg-gray-100 text-gray-800 border-gray-200';
      case 'operational_staff': return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'external_access': return 'bg-red-50 text-red-600 border-red-200';
      default: return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const getCategoryColor = (category: string) => {
    switch (category) {
      case 'executive': return 'bg-purple-100 text-purple-800';
      case 'management': return 'bg-blue-100 text-blue-800';
      case 'medical': return 'bg-green-100 text-green-800';
      case 'technical': return 'bg-orange-100 text-orange-800';
      case 'support': return 'bg-gray-100 text-gray-800';
      case 'external': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const groupedRoles = roles.reduce((acc, role) => {
    const privilege = role.entity_privilege_level || 'hospital_admin';
    if (!acc[privilege]) acc[privilege] = [];
    acc[privilege].push(role);
    return acc;
  }, {} as Record<string, UserRole[]>);

  const privilegeStats = {
    organization_admin: roles.filter(r => r.entity_privilege_level === 'organization_admin').length,
    department_manager: roles.filter(r => r.entity_privilege_level === 'department_manager').length,
    medical_practitioner: roles.filter(r => r.entity_privilege_level === 'medical_practitioner').length,
    licensed_professional: roles.filter(r => r.entity_privilege_level === 'licensed_professional').length,
    clinical_staff: roles.filter(r => r.entity_privilege_level === 'clinical_staff').length,
    technical_specialist: roles.filter(r => r.entity_privilege_level === 'technical_specialist').length,
    support_staff: roles.filter(r => r.entity_privilege_level === 'support_staff').length,
    operational_staff: roles.filter(r => r.entity_privilege_level === 'operational_staff').length,
    external_access: roles.filter(r => r.entity_privilege_level === 'external_access').length,
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold flex items-center gap-2">
          <Shield className="h-6 w-6" />
          Entity Privilege Mapping
        </h2>
        <p className="text-muted-foreground">
          Privilege levels defined for each role when assigned to entities
        </p>
      </div>

      {/* Statistics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Roles</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{roles.length}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Medical Roles</CardTitle>
            <Shield className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">
              {privilegeStats.medical_practitioner + privilegeStats.licensed_professional + privilegeStats.clinical_staff}
            </div>
            <p className="text-xs text-muted-foreground">
              Practitioners, Professionals & Clinical Staff
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Technical & Support</CardTitle>
            <Building className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-blue-600">
              {privilegeStats.technical_specialist + privilegeStats.support_staff}
            </div>
            <p className="text-xs text-muted-foreground">
              Specialists & Support Staff
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Management</CardTitle>
            <Building className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-600">
              {privilegeStats.organization_admin + privilegeStats.department_manager}
            </div>
            <p className="text-xs text-muted-foreground">
              Organization & Department Managers
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Tabbed View by Privilege Level */}
      <Tabs defaultValue="medical_practitioner" className="w-full">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="medical_practitioner" className="text-xs">
            Medical ({privilegeStats.medical_practitioner + privilegeStats.licensed_professional + privilegeStats.clinical_staff})
          </TabsTrigger>
          <TabsTrigger value="technical_support" className="text-xs">
            Technical/Support ({privilegeStats.technical_specialist + privilegeStats.support_staff})
          </TabsTrigger>
          <TabsTrigger value="management" className="text-xs">
            Management ({privilegeStats.organization_admin + privilegeStats.department_manager})
          </TabsTrigger>
          <TabsTrigger value="operational" className="text-xs">
            Operations ({privilegeStats.operational_staff + privilegeStats.external_access})
          </TabsTrigger>
        </TabsList>

        {/* Medical Roles Tab */}
        <TabsContent value="medical_practitioner" className="space-y-4">
          {['medical_practitioner', 'licensed_professional', 'clinical_staff'].map(privilege => {
            const privilegeRoles = groupedRoles[privilege] || [];
            if (privilegeRoles.length === 0) return null;
            
            return (
              <Card key={privilege}>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Badge className={getPrivilegeColor(privilege)}>
                      {privilege.replace(/_/g, ' ').toUpperCase()}
                    </Badge>
                    <span>({privilegeRoles.length} roles)</span>
                  </CardTitle>
                  <CardDescription>
                    {privilege === 'medical_practitioner' && 'Licensed veterinarians with clinical decision-making authority'}
                    {privilege === 'licensed_professional' && 'Specialized healthcare professionals with specific licensing'}
                    {privilege === 'clinical_staff' && 'Direct patient care and clinical support staff'}
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="grid gap-3">
                    {privilegeRoles.map(role => (
                      <div
                        key={role.id}
                        className="flex items-center justify-between p-3 bg-muted/50 rounded-lg"
                      >
                        <div className="flex items-center gap-3">
                          <div>
                            <h4 className="font-medium">{role.role_label}</h4>
                            <p className="text-sm text-muted-foreground">
                              {role.description || 'No description available'}
                            </p>
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <Badge variant="outline">
                            {role.department?.replace(/_/g, ' ')}
                          </Badge>
                          <Badge className={getCategoryColor(role.role_category)}>
                            {role.role_category}
                          </Badge>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </TabsContent>

        {/* Technical & Support Tab */}
        <TabsContent value="technical_support" className="space-y-4">
          {['technical_specialist', 'support_staff'].map(privilege => {
            const privilegeRoles = groupedRoles[privilege] || [];
            if (privilegeRoles.length === 0) return null;
            
            return (
              <Card key={privilege}>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Badge className={getPrivilegeColor(privilege)}>
                      {privilege.replace(/_/g, ' ').toUpperCase()}
                    </Badge>
                    <span>({privilegeRoles.length} roles)</span>
                  </CardTitle>
                  <CardDescription>
                    {privilege === 'technical_specialist' && 'Equipment operation and specialized technical responsibilities'}
                    {privilege === 'support_staff' && 'Administrative and operational support functions'}
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="grid gap-3">
                    {privilegeRoles.map(role => (
                      <div
                        key={role.id}
                        className="flex items-center justify-between p-3 bg-muted/50 rounded-lg"
                      >
                        <div className="flex items-center gap-3">
                          <div>
                            <h4 className="font-medium">{role.role_label}</h4>
                            <p className="text-sm text-muted-foreground">
                              {role.description || 'No description available'}
                            </p>
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <Badge variant="outline">
                            {role.department?.replace(/_/g, ' ')}
                          </Badge>
                          <Badge className={getCategoryColor(role.role_category)}>
                            {role.role_category}
                          </Badge>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </TabsContent>

        {/* Management Tab */}
        <TabsContent value="management" className="space-y-4">
          {['organization_admin', 'department_manager'].map(privilege => {
            const privilegeRoles = groupedRoles[privilege] || [];
            if (privilegeRoles.length === 0) return null;
            
            return (
              <Card key={privilege}>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Badge className={getPrivilegeColor(privilege)}>
                      {privilege.replace(/_/g, ' ').toUpperCase()}
                    </Badge>
                    <span>({privilegeRoles.length} roles)</span>
                  </CardTitle>
                  <CardDescription>
                    {privilege === 'organization_admin' && 'Multi-entity oversight and strategic management'}
                    {privilege === 'department_manager' && 'Department-wide oversight and coordination'}
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="grid gap-3">
                    {privilegeRoles.map(role => (
                      <div
                        key={role.id}
                        className="flex items-center justify-between p-3 bg-muted/50 rounded-lg"
                      >
                        <div className="flex items-center gap-3">
                          <div>
                            <h4 className="font-medium">{role.role_label}</h4>
                            <p className="text-sm text-muted-foreground">
                              {role.description || 'No description available'}
                            </p>
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <Badge variant="outline">
                            {role.department?.replace(/_/g, ' ')}
                          </Badge>
                          <Badge className={getCategoryColor(role.role_category)}>
                            {role.role_category}
                          </Badge>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </TabsContent>

        {/* Operational Tab */}
        <TabsContent value="operational" className="space-y-4">
          {['operational_staff', 'external_access'].map(privilege => {
            const privilegeRoles = groupedRoles[privilege] || [];
            if (privilegeRoles.length === 0) return null;
            
            return (
              <Card key={privilege}>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Badge className={getPrivilegeColor(privilege)}>
                      {privilege.replace(/_/g, ' ').toUpperCase()}
                    </Badge>
                    <span>({privilegeRoles.length} roles)</span>
                  </CardTitle>
                  <CardDescription>
                    {privilege === 'operational_staff' && 'Basic operational and maintenance responsibilities'}
                    {privilege === 'external_access' && 'Limited access for external parties and vendors'}
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="grid gap-3">
                    {privilegeRoles.map(role => (
                      <div
                        key={role.id}
                        className="flex items-center justify-between p-3 bg-muted/50 rounded-lg"
                      >
                        <div className="flex items-center gap-3">
                          <div>
                            <h4 className="font-medium">{role.role_label}</h4>
                            <p className="text-sm text-muted-foreground">
                              {role.description || 'No description available'}
                            </p>
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <Badge variant="outline">
                            {role.department?.replace(/_/g, ' ')}
                          </Badge>
                          <Badge className={getCategoryColor(role.role_category)}>
                            {role.role_category}
                          </Badge>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </TabsContent>
      </Tabs>
    </div>
  );
};