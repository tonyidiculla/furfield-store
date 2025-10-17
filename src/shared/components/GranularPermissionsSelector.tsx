import React, { useState, useEffect } from 'react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Separator } from '@/components/ui/separator';
import { Search } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { HMS_MODULE_PERMISSIONS } from '@/config/hmsModulePermissions';

interface GranularPermissionsSelectorProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (selectedPermissions: Record<string, string[]>) => void;
  moduleKey: string;
  initialPermissions?: string[];
  roleName?: string;
  userName?: string;
  title?: string;
}

export const GranularPermissionsSelector: React.FC<GranularPermissionsSelectorProps> = ({
  isOpen,
  onClose,
  onSave,
  moduleKey,
  initialPermissions = [],
  roleName,
  userName,
  title,
}) => {
  const [selectedPermissions, setSelectedPermissions] = useState<string[]>(initialPermissions);
  const [searchTerm, setSearchTerm] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const moduleConfig = HMS_MODULE_PERMISSIONS[moduleKey];

  useEffect(() => {
    setSelectedPermissions(initialPermissions);
  }, [initialPermissions, isOpen]);

  if (!moduleConfig) {
    return null;
  }

  const permissions = Object.entries(moduleConfig.permissions);
  
  const filteredPermissions = permissions.filter(([key, permission]) =>
    permission.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    permission.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
    key.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handlePermissionToggle = (permissionKey: string) => {
    setSelectedPermissions(prev => {
      if (prev.includes(permissionKey)) {
        return prev.filter(p => p !== permissionKey);
      } else {
        return [...prev, permissionKey];
      }
    });
  };

  const handleSelectAll = () => {
    const allPermissionKeys = permissions.map(([key]) => key);
    setSelectedPermissions(allPermissionKeys);
  };

  const handleDeselectAll = () => {
    setSelectedPermissions([]);
  };

  const handleSave = async () => {
    setIsSubmitting(true);
    try {
      await onSave({ [moduleKey]: selectedPermissions });
      onClose();
    } catch (error) {
      console.error('Error saving permissions:', error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const selectedCount = selectedPermissions.length;
  const totalCount = permissions.length;

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl h-[80vh] flex flex-col">
        <DialogHeader className="flex-shrink-0">
          <DialogTitle>
            {title || `Configure ${moduleConfig.displayName} Permissions`}
          </DialogTitle>
          <DialogDescription>
            {userName ? `Setting permissions for ${userName}` : 'Configure granular permissions'} 
            {roleName && ` (${roleName})`} in the {moduleConfig.displayName} module
          </DialogDescription>
        </DialogHeader>

        <div className="flex-1 flex flex-col min-h-0 space-y-4">
          {/* Module Info */}
          <div className="flex items-center gap-2 flex-shrink-0">
            <Badge variant="outline" className="bg-blue-50 text-blue-700">
              {moduleConfig.category}
            </Badge>
            <Badge variant="outline">
              {selectedCount} of {totalCount} selected
            </Badge>
          </div>

          {/* Search */}
          <div className="relative flex-shrink-0">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              placeholder="Search permissions..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-9"
            />
          </div>

          {/* Quick Actions */}
          <div className="flex gap-2 flex-shrink-0">
            <Button
              variant="outline"
              size="sm"
              onClick={handleSelectAll}
              disabled={selectedCount === totalCount}
            >
              Select All
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={handleDeselectAll}
              disabled={selectedCount === 0}
            >
              Deselect All
            </Button>
          </div>

          <Separator className="flex-shrink-0" />

          {/* Permissions List - Properly contained with visible scrollbar */}
          <div className="flex-1 min-h-0">
            <ScrollArea className="h-full border rounded-md">
              <div className="p-4 space-y-3">
                {filteredPermissions.map(([key, permission]) => {
                  const isSelected = selectedPermissions.includes(key);
                  const isRestricted = permission.requiresHigherRole;

                  return (
                    <div
                      key={key}
                      className={`flex items-start gap-3 p-3 rounded-lg border transition-colors ${
                        isSelected 
                          ? 'bg-blue-50 border-blue-200' 
                          : 'bg-background hover:bg-muted/50'
                      }`}
                    >
                      <Checkbox
                        id={key}
                        checked={isSelected}
                        onCheckedChange={() => handlePermissionToggle(key)}
                        className="mt-0.5 flex-shrink-0"
                      />
                      <div className="flex-1 space-y-1 min-w-0">
                        <label
                          htmlFor={key}
                          className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70 cursor-pointer block"
                        >
                          {permission.name}
                          {isRestricted && (
                            <Badge variant="outline" className="ml-2 text-xs bg-amber-100 text-amber-800">
                              Higher Role Required
                            </Badge>
                          )}
                        </label>
                        <p className="text-xs text-muted-foreground break-words">
                          {permission.description}
                        </p>
                      </div>
                    </div>
                  );
                })}

                {filteredPermissions.length === 0 && (
                  <div className="text-center py-8 text-muted-foreground">
                    No permissions found matching "{searchTerm}"
                  </div>
                )}
              </div>
            </ScrollArea>
          </div>
        </div>

        <DialogFooter className="flex-shrink-0">
          <Button variant="outline" onClick={onClose} disabled={isSubmitting}>
            Cancel
          </Button>
          <Button onClick={handleSave} disabled={isSubmitting}>
            {isSubmitting ? 'Saving...' : 'Save Permissions'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};