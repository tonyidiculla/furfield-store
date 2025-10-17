import React from 'react';
import { Card, CardContent } from '@/shared/components/ui/card';
import { Button } from '@/shared/components/ui/button';
import { Separator } from '@/shared/components/ui/separator';
import { Building2, Store, ArrowRight, Settings } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import OptimizedOrganizationDropdown from './OptimizedOrganizationDropdown';
import EntitySelector from './EntitySelector';
import { usePlatformData } from '@/shared/hooks/usePlatformData';

interface NavigationSelectorProps {
  showEntitySelector?: boolean;
  showOrganizationSelector?: boolean;
  className?: string;
}

const NavigationSelector: React.FC<NavigationSelectorProps> = ({ 
  showEntitySelector = true,
  showOrganizationSelector = true,
  className = "" 
}) => {
  const navigate = useNavigate();
  const { selectedOrganization, selectedEntity, isPlatformAdmin, selectOrganization } = usePlatformData();

  const handleOrganizationSelect = async (organizationId: string) => {
    if (selectOrganization) {
      await selectOrganization(organizationId);
    }
    navigate(`/organization/${organizationId}/dashboard`);
  };

  const handleEntitySelect = (entityId: string, entityType: 'hospital' | 'store') => {
    if (selectedOrganization) {
      navigate(`/organization/${selectedOrganization.id}/${entityType}/${entityId}/dashboard`);
    }
  };

  const handleOrganizationSettings = () => {
    navigate('/org-home');
  };

  const handleEntitySettings = () => {
    if (selectedOrganization && selectedEntity) {
      navigate(`/organization/${selectedOrganization.id}/${selectedEntity.type}/${selectedEntity.id}/settings`);
    }
  };

  return (
    <Card className={`w-full ${className}`}>
      <CardContent className="p-4">
        <div className="flex flex-col gap-4">
          
          {/* Organization Level Navigation */}
          {showOrganizationSelector && (
            <div className="flex items-center gap-3">
              <div className="flex items-center gap-2 min-w-0 flex-1">
                <Building2 className="h-5 w-5 text-primary flex-shrink-0" />
                <span className="text-sm font-medium text-muted-foreground flex-shrink-0">Organization:</span>
                <div className="flex-1 min-w-0">
                  <OptimizedOrganizationDropdown 
                    onOrganizationSelect={handleOrganizationSelect}
                  />
                </div>
              </div>
              
              {selectedOrganization && (
                <div className="flex items-center gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={handleOrganizationSettings}
                    className="flex items-center gap-1"
                  >
                    <Settings className="h-3 w-3" />
                    Org Settings
                  </Button>
                </div>
              )}
            </div>
          )}

          {showEntitySelector && (selectedOrganization || isPlatformAdmin) && (
            <>
              {showOrganizationSelector && <Separator />}
              
              {/* Entity Level Navigation */}
              <div className="flex items-center gap-3">
                <div className="flex items-center gap-2 min-w-0 flex-1">
                  {selectedEntity?.type === 'hospital' ? (
                    <Building2 className="h-5 w-5 text-secondary flex-shrink-0" />
                  ) : (
                    <Store className="h-5 w-5 text-secondary flex-shrink-0" />
                  )}
                  <span className="text-sm font-medium text-muted-foreground flex-shrink-0">
                    {selectedEntity?.type === 'hospital' ? 'Hospital:' : 'Entity:'}
                  </span>
                  <div className="flex-1 min-w-0">
            <EntitySelector 
              onEntitySelect={handleEntitySelect}
            />
                  </div>
                </div>
                
                {selectedEntity && (
                  <div className="flex items-center gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={handleEntitySettings}
                      className="flex items-center gap-1"
                    >
                      <Settings className="h-3 w-3" />
                      {selectedEntity.type === 'hospital' ? 'Hospital' : 'Store'} Settings
                    </Button>
                  </div>
                )}
              </div>
            </>
          )}

          {/* Navigation Breadcrumb */}
          {selectedOrganization && (
            <div className="flex items-center gap-2 text-xs text-muted-foreground bg-muted/30 p-2 rounded-md">
              <span className="font-medium">{selectedOrganization.name}</span>
              {selectedEntity && (
                <>
                  <ArrowRight className="h-3 w-3" />
                  <span className="font-medium">{selectedEntity.name}</span>
                  <span className="text-xs bg-primary/10 text-primary px-1.5 py-0.5 rounded-full">
                    {selectedEntity.type}
                  </span>
                </>
              )}
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
};

export default NavigationSelector;