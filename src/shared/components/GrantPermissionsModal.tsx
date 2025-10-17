import React from 'react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/shared/components/ui/dialog';
import { Badge } from '@/shared/components/ui/badge';
import { Button } from '@/shared/components/ui/button';
import { ScrollArea } from '@/shared/components/ui/scroll-area';
import { Separator } from '@/shared/components/ui/separator';
import { Shield, CheckCircle, XCircle, AlertTriangle } from 'lucide-react';
import { HMS_MODULE_PERMISSIONS } from '@/config/hmsModulePermissions';

interface GrantPermissionsModalProps {
  isOpen: boolean;
  onClose: () => void;
  moduleKey: string;
  userPermissions: string[];
  roleName?: string;
  userName?: string;
}

export const GrantPermissionsModal: React.FC<GrantPermissionsModalProps> = ({
  isOpen,
  onClose,
  moduleKey,
  userPermissions,
  roleName,
  userName,
}) => {
  const moduleConfig = HMS_MODULE_PERMISSIONS[moduleKey];

  if (!moduleConfig) {
    return null;
  }

  const getPermissionStatus = (permissionKey: string) => {
    return userPermissions.includes(permissionKey);
  };

  const getPermissionIcon = (permissionKey: string, requiresHigherRole?: boolean) => {
    const hasPermission = getPermissionStatus(permissionKey);
    
    if (hasPermission) {
      return <CheckCircle className="h-4 w-4 text-green-500" />;
    }
    
    if (requiresHigherRole) {
      return <AlertTriangle className="h-4 w-4 text-amber-500" />;
    }
    
    return <XCircle className="h-4 w-4 text-red-500" />;
  };

  const categorizedPermissions = {
    granted: Object.entries(moduleConfig.permissions).filter(([key]) => 
      getPermissionStatus(key)
    ),
    denied: Object.entries(moduleConfig.permissions).filter(([key]) => 
      !getPermissionStatus(key) && !moduleConfig.permissions[key].requiresHigherRole
    ),
    restricted: Object.entries(moduleConfig.permissions).filter(([key]) => 
      !getPermissionStatus(key) && moduleConfig.permissions[key].requiresHigherRole
    ),
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Shield className="h-5 w-5 text-primary" />
            {moduleConfig.displayName} Permissions
          </DialogTitle>
          <DialogDescription>
            Detailed permission breakdown for {userName ? `${userName}` : 'user'} 
            {roleName && ` (${roleName})`} in the {moduleConfig.displayName} module
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          <div className="flex items-center gap-2">
            <Badge variant="outline" className="bg-blue-50 text-blue-700">
              {moduleConfig.category}
            </Badge>
            <Badge variant="outline">
              {Object.keys(moduleConfig.permissions).length} Total Permissions
            </Badge>
          </div>

          <ScrollArea className="max-h-96">
            <div className="space-y-6">
              {/* Granted Permissions */}
              {categorizedPermissions.granted.length > 0 && (
                <div>
                  <h4 className="flex items-center gap-2 text-sm font-medium text-green-700 mb-3">
                    <CheckCircle className="h-4 w-4" />
                    Granted Permissions ({categorizedPermissions.granted.length})
                  </h4>
                  <div className="space-y-2">
                    {categorizedPermissions.granted.map(([key, permission]) => (
                      <div key={key} className="flex items-start gap-3 p-3 bg-green-50 rounded-lg border">
                        {getPermissionIcon(key, permission.requiresHigherRole)}
                        <div className="flex-1">
                          <div className="font-medium text-sm">{permission.name}</div>
                          <div className="text-xs text-muted-foreground">{permission.description}</div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Denied Permissions */}
              {categorizedPermissions.denied.length > 0 && (
                <div>
                  <Separator />
                  <h4 className="flex items-center gap-2 text-sm font-medium text-red-700 mb-3">
                    <XCircle className="h-4 w-4" />
                    Denied Permissions ({categorizedPermissions.denied.length})
                  </h4>
                  <div className="space-y-2">
                    {categorizedPermissions.denied.map(([key, permission]) => (
                      <div key={key} className="flex items-start gap-3 p-3 bg-red-50 rounded-lg border">
                        {getPermissionIcon(key, permission.requiresHigherRole)}
                        <div className="flex-1">
                          <div className="font-medium text-sm">{permission.name}</div>
                          <div className="text-xs text-muted-foreground">{permission.description}</div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Restricted Permissions */}
              {categorizedPermissions.restricted.length > 0 && (
                <div>
                  <Separator />
                  <h4 className="flex items-center gap-2 text-sm font-medium text-amber-700 mb-3">
                    <AlertTriangle className="h-4 w-4" />
                    Restricted Permissions ({categorizedPermissions.restricted.length})
                  </h4>
                  <div className="space-y-2">
                    {categorizedPermissions.restricted.map(([key, permission]) => (
                      <div key={key} className="flex items-start gap-3 p-3 bg-amber-50 rounded-lg border">
                        {getPermissionIcon(key, permission.requiresHigherRole)}
                        <div className="flex-1">
                          <div className="font-medium text-sm">{permission.name}</div>
                          <div className="text-xs text-muted-foreground">{permission.description}</div>
                          <Badge variant="outline" className="mt-1 text-xs bg-amber-100 text-amber-800">
                            Requires Higher Role
                          </Badge>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </ScrollArea>

          <div className="flex justify-end">
            <Button onClick={onClose} variant="outline">
              Close
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};