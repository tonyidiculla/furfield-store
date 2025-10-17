import React from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/shared/components/ui/card';
import { EntityTypeIcon } from '../EntityTypeIcon';
import BaseEntitySelector from '../EntitySelector';
import { usePlatformData } from '@/shared/hooks/usePlatformData';

interface EntitySelectorProps {
  onEntitySelect: (entityId: string, entityType: 'hospital' | 'store' | 'estore' | 'physical_store' | 'organization' | 'channel_partner' | 'platform_management') => void;
  title?: string;
  description?: string;
  className?: string;
}

const EntitySelector: React.FC<EntitySelectorProps> = ({
  onEntitySelect,
  title = "Select Entity",
  description = "Choose a hospital or store to manage",
  className = ""
}) => {
  const { selectedEntity } = usePlatformData();
  
  const getIcon = () => {
    if (selectedEntity?.type) {
      return <EntityTypeIcon entityType={selectedEntity.type} className="h-5 w-5 text-primary" />;
    }
    return <EntityTypeIcon entityType="hospital" className="h-5 w-5 text-primary" />;
  };

  return (
    <Card className={`w-full ${className}`}>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          {getIcon()}
          {title}
        </CardTitle>
        <CardDescription>
          {description}
        </CardDescription>
      </CardHeader>
      <CardContent>
        <BaseEntitySelector 
          onEntitySelect={onEntitySelect}
        />
      </CardContent>
    </Card>
  );
};

export default EntitySelector;