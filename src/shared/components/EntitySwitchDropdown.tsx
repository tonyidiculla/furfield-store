import React from 'react';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from '@/shared/components/ui/dropdown-menu';
import { Button } from '@/shared/components/ui/button';
import { Building2, Store, ChevronDown } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { usePlatformData } from '@/shared/hooks/usePlatformData';

const EntitySwitchDropdown = () => {
  const { profile } = useAuth();
  const { organizations, entities, selectedEntity, selectEntity, isPlatformAdmin } = usePlatformData();

  const handleEntitySwitch = async (entityId: string, entityType: 'hospital' | 'store' | 'estore' | 'physical_store' | 'organization' | 'channel_partner' | 'platform_management') => {
    await selectEntity(entityId, entityType);
  };

  // Combine organizations and entities that user has access to
  const allAccessibleItems = [
    ...organizations.map(org => ({ ...org, type: 'organization' as const })),
    ...entities
  ];

  if (allAccessibleItems.length === 0) {
    return null;
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="outline" className="flex items-center gap-2">
          {selectedEntity ? (
            <>
              {selectedEntity.type === 'hospital' ? (
                <Building2 className="h-4 w-4" />
              ) : (
                <Store className="h-4 w-4" />
              )}
              <span className="max-w-32 truncate">{selectedEntity.name}</span>
            </>
          ) : (
            <>
              <Building2 className="h-4 w-4" />
              <span className="max-w-32 truncate">Select Entity</span>
            </>
          )}
          <ChevronDown className="h-4 w-4" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-72 bg-background border shadow-lg z-[9999]">
        <DropdownMenuLabel>Switch Context</DropdownMenuLabel>
        <DropdownMenuSeparator />
        {allAccessibleItems.map((item) => (
          <DropdownMenuItem
            key={item.id}
            onClick={() => handleEntitySwitch(item.id, item.type)}
            className="flex items-center gap-2"
          >
            {item.type === 'hospital' ? (
              <Building2 className="h-4 w-4" />
            ) : item.type === 'organization' ? (
              <Building2 className="h-4 w-4" />
            ) : (
              <Store className="h-4 w-4" />
            )}
            <div className="flex flex-col">
              <span>{item.name}</span>
              <span className="text-xs text-muted-foreground capitalize">
                {item.type}
              </span>
            </div>
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
};

export default EntitySwitchDropdown;