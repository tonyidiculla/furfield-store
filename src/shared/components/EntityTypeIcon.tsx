import React from 'react';
import { Building2, Store, Building, Users, Settings } from 'lucide-react';

interface EntityTypeIconProps {
  entityType: 'hospital' | 'store' | 'estore' | 'physical_store' | 'organization' | 'channel_partner' | 'platform_management';
  className?: string;
}

export const EntityTypeIcon: React.FC<EntityTypeIconProps> = ({ entityType, className = "h-4 w-4" }) => {
  switch (entityType) {
    case 'hospital':
      return <Building2 className={className} />;
    case 'store':
      return <Store className={className} />;
    case 'estore':
      return <Store className={className} />;
    case 'physical_store':
      return <Store className={className} />;
    case 'organization':
      return <Building className={className} />;
    case 'channel_partner':
      return <Users className={className} />;
    case 'platform_management':
      return <Settings className={className} />;
    default:
      return <Building2 className={className} />;
  }
};

export const getEntityTypeLabel = (entityType: string): string => {
  switch (entityType) {
    case 'hospital':
      return 'Hospital';
    case 'store':
      return 'Store';
    case 'estore':
      return 'E-Store';
    case 'physical_store':
      return 'Physical Store';
    case 'organization':
      return 'Organization';
    case 'channel_partner':
      return 'Channel Partner';
    case 'platform_management':
      return 'Platform Management';
    default:
      return 'Entity';
  }
};

export default EntityTypeIcon;