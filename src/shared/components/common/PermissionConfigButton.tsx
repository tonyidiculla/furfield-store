import React from 'react';
import { Button } from '@/shared/components/ui/button';
import { Settings, Shield } from 'lucide-react';
import { useGranularPermissionsSelector } from '@/shared/hooks/useGranularPermissionsSelector';
import { GranularPermissionsSelector } from '@/shared/components/modals/GranularPermissionsSelector';

interface PermissionConfigButtonProps {
  moduleKey: string;
  currentPermissions?: string[];
  onPermissionsChange?: (permissions: Record<string, string[]>) => void;
  roleName?: string;
  userName?: string;
  title?: string;
  variant?: 'default' | 'outline' | 'ghost';
  size?: 'default' | 'sm' | 'lg';
  icon?: boolean;
  children?: React.ReactNode;
}

export const PermissionConfigButton: React.FC<PermissionConfigButtonProps> = ({
  moduleKey,
  currentPermissions = [],
  onPermissionsChange,
  roleName,
  userName,
  title,
  variant = 'outline',
  size = 'sm',
  icon = true,
  children,
}) => {
  const { modalState, openSelector, closeSelector } = useGranularPermissionsSelector();

  const handleOpenSelector = () => {
    openSelector(moduleKey, currentPermissions, {
      roleName,
      userName,
      title,
    });
  };

  const handleSave = async (permissions: Record<string, string[]>) => {
    if (onPermissionsChange) {
      await onPermissionsChange(permissions);
    }
  };

  return (
    <>
      <Button
        variant={variant}
        size={size}
        onClick={handleOpenSelector}
        className="gap-2"
      >
        {icon && <Settings className="h-4 w-4" />}
        {children || 'Configure Permissions'}
      </Button>

      <GranularPermissionsSelector
        isOpen={modalState.isOpen}
        onClose={closeSelector}
        onSave={handleSave}
        moduleKey={modalState.moduleKey}
        initialPermissions={modalState.initialPermissions}
        roleName={modalState.roleName}
        userName={modalState.userName}
        title={modalState.title}
      />
    </>
  );
};