import React from 'react';
import { Button } from '@/shared/components/ui/button';
import { Shield, Lock, Eye } from 'lucide-react';
import { useHMSPermissions } from '@/shared/hooks/useHMSPermissions';
import { useGrantPermissionsModal } from '@/shared/hooks/useGrantPermissionsModal';
import { GrantPermissionsModal } from '@/shared/components/modals/GrantPermissionsModal';

interface PermissionAccessButtonProps {
  moduleKey: string;
  permission?: string;
  children: React.ReactNode;
  fallbackComponent?: React.ReactNode;
  showDetailsButton?: boolean;
  className?: string;
  userId?: string;
  userName?: string;
  roleName?: string;
}

export const PermissionAccessButton: React.FC<PermissionAccessButtonProps> = ({
  moduleKey,
  permission,
  children,
  fallbackComponent,
  showDetailsButton = true,
  className,
  userId,
  userName,
  roleName,
}) => {
  const { hasModuleAccess, hasModulePermission, getModulePermissions, loading } = useHMSPermissions(userId);
  const { modalState, openModal, closeModal } = useGrantPermissionsModal();

  if (loading) {
    return (
      <div className={`flex items-center gap-2 ${className}`}>
        <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-primary"></div>
        <span className="text-sm text-muted-foreground">Checking permissions...</span>
      </div>
    );
  }

  const hasAccess = permission 
    ? hasModulePermission(moduleKey, permission)
    : hasModuleAccess(moduleKey);

  const handleShowPermissions = () => {
    const userPermissions = getModulePermissions(moduleKey);
    openModal(moduleKey, userPermissions, { userName, roleName });
  };

  if (hasAccess) {
    return (
      <>
        <div className={`flex items-center gap-2 ${className}`}>
          {children}
          {showDetailsButton && (
            <Button
              variant="ghost"
              size="sm"
              onClick={handleShowPermissions}
              className="h-8 w-8 p-0"
            >
              <Eye className="h-4 w-4" />
            </Button>
          )}
        </div>
        <GrantPermissionsModal
          isOpen={modalState.isOpen}
          onClose={closeModal}
          moduleKey={modalState.moduleKey}
          userPermissions={modalState.userPermissions}
          roleName={modalState.roleName}
          userName={modalState.userName}
        />
      </>
    );
  }

  if (fallbackComponent) {
    return (
      <>
        <div className={`flex items-center gap-2 ${className}`}>
          {fallbackComponent}
          {showDetailsButton && (
            <Button
              variant="ghost"
              size="sm"
              onClick={handleShowPermissions}
              className="h-8 w-8 p-0"
            >
              <Shield className="h-4 w-4 text-amber-500" />
            </Button>
          )}
        </div>
        <GrantPermissionsModal
          isOpen={modalState.isOpen}
          onClose={closeModal}
          moduleKey={modalState.moduleKey}
          userPermissions={modalState.userPermissions}
          roleName={modalState.roleName}
          userName={modalState.userName}
        />
      </>
    );
  }

  return (
    <>
      <div className={`flex items-center gap-2 p-3 bg-red-50 border border-red-200 rounded-lg ${className}`}>
        <Lock className="h-4 w-4 text-red-500" />
        <span className="text-sm text-red-700">Access Denied</span>
        {showDetailsButton && (
          <Button
            variant="ghost"
            size="sm"
            onClick={handleShowPermissions}
            className="h-8 w-8 p-0 ml-auto"
          >
            <Shield className="h-4 w-4 text-red-500" />
          </Button>
        )}
      </div>
      <GrantPermissionsModal
        isOpen={modalState.isOpen}
        onClose={closeModal}
        moduleKey={modalState.moduleKey}
        userPermissions={modalState.userPermissions}
        roleName={modalState.roleName}
        userName={modalState.userName}
      />
    </>
  );
};