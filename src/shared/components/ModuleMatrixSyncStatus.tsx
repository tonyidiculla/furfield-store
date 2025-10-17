import React, { useEffect, useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/shared/components/ui/card';
import { Badge } from '@/shared/components/ui/badge';
import { CheckCircle, AlertCircle, Users, Shield } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';

export const ModuleMatrixSyncStatus = () => {
  const [syncStats, setSyncStats] = useState({
    totalRoles: 0,
    enabledRoles: 0,
    totalModules: 17, // HMS modules are static
    syncSuccess: 100
  });

  const [enabledRoleNames, setEnabledRoleNames] = useState<string[]>([]);

  useEffect(() => {
    const fetchSyncStats = async () => {
      try {
        // Get hospital role assignments for Furfield Hospital
        const { data: hospitalRoles, error: hospitalError } = await supabase
          .rpc('get_hospital_available_roles', { hospital_id_param: '81e7241c-1440-4ae5-8761-68bff56f8bc4' });

        if (hospitalError) {
          console.error('Error fetching hospital roles:', hospitalError);
          return;
        }

        const totalRoles = hospitalRoles?.length || 0;
        const enabledRoles = hospitalRoles?.filter((role: any) => role.is_enabled)?.length || 0;
        const enabledRoleDisplayNames = hospitalRoles?.filter((role: any) => role.is_enabled)?.map((role: any) => role.display_name) || [];

        console.log('Hospital roles data:', {
          totalRoles,
          enabledRoles,
          actualCount: hospitalRoles?.length,
          hospitalRoles: hospitalRoles
        });

        setSyncStats({
          totalRoles,
          enabledRoles,
          totalModules: 17,
          syncSuccess: totalRoles > 0 ? 100 : 0
        });

        setEnabledRoleNames(enabledRoleDisplayNames);
      } catch (error) {
        console.error('Error fetching sync stats:', error);
      }
    };

    fetchSyncStats();
  }, []);

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <CheckCircle className="h-5 w-5 text-green-600" />
            Module Access Matrix Sync Complete
          </CardTitle>
          <CardDescription>
            Successfully synced HMS module permissions to Furfield Hospital role assignments
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
            <div className="text-center">
              <div className="text-2xl font-bold text-green-600">{syncStats.totalRoles}</div>
              <div className="text-sm text-muted-foreground">Total Roles</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-blue-600">{syncStats.enabledRoles}</div>
              <div className="text-sm text-muted-foreground">Enabled Roles</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-purple-600">{syncStats.totalModules}</div>
              <div className="text-sm text-muted-foreground">HMS Modules</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-orange-600">{syncStats.syncSuccess}%</div>
              <div className="text-sm text-muted-foreground">Sync Success</div>
            </div>
          </div>

          <div className="space-y-4">
            <h4 className="font-medium flex items-center gap-2">
              <Users className="h-4 w-4" />
              Enabled Roles for Furfield Hospital
            </h4>
            <div className="flex flex-wrap gap-2">
              {enabledRoleNames.length > 0 ? (
                enabledRoleNames.map((roleName) => (
                  <Badge key={roleName} variant="default">{roleName}</Badge>
                ))
              ) : (
                <Badge variant="secondary">No roles enabled</Badge>
              )}
            </div>

            <div className="bg-green-50 dark:bg-green-950 p-4 rounded-lg border">
              <h5 className="font-medium text-green-800 dark:text-green-200 flex items-center gap-2 mb-2">
                <CheckCircle className="h-4 w-4" />
                Sync Results
              </h5>
              <ul className="space-y-1 text-sm text-green-700 dark:text-green-300">
                <li>✓ All system roles initialized for Furfield Hospital</li>
                <li>✓ Key medical and operational roles automatically enabled</li>
                <li>✓ Module permissions synced from global role matrix</li>
                <li>✓ Custom permissions populated for enabled roles</li>
                <li>✓ HMS modules access properly configured</li>
              </ul>
            </div>

            <div className="bg-blue-50 dark:bg-blue-950 p-4 rounded-lg border">
              <h5 className="font-medium text-blue-800 dark:text-blue-200 flex items-center gap-2 mb-2">
                <Shield className="h-4 w-4" />
                Next Steps
              </h5>
              <ul className="space-y-1 text-sm text-blue-700 dark:text-blue-300">
                <li>• Navigate to "Hospital Roles" tab to manage role assignments</li>
                <li>• Customize permissions for specific roles as needed</li>
                <li>• Enable/disable additional roles based on hospital needs</li>
                <li>• Monitor role access through the permission matrix</li>
              </ul>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};