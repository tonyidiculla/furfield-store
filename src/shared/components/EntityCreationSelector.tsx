import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/shared/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/shared/components/ui/select';
import { Button } from '@/shared/components/ui/button';
import { Building2, Store, ShoppingCart, Handshake, Settings, Plus } from 'lucide-react';
import { useToast } from '@/shared/hooks/use-toast';
import EntityCreateForm from '@/shared/components/forms/EntityCreateForm';

interface EntityCreationSelectorProps {
  onEntityCreate?: (entityType: string) => void;
  organizationId: string;
}

const entityOptions = [
  {
    value: 'hospital',
    label: 'Hospital',
    icon: Building2,
    description: 'Medical facility'
  },
  {
    value: 'physical_store',
    label: 'Physical Store',
    icon: Store,
    description: 'Physical retail store with POS'
  },
  {
    value: 'estore',
    label: 'E-Store',
    icon: ShoppingCart,
    description: 'Online store for digital commerce'
  },
  {
    value: 'channel_partner',
    label: 'Channel Partner',
    icon: Handshake,
    description: 'Business partner'
  },
  {
    value: 'system_management',
    label: 'System Management',
    icon: Settings,
    description: 'System administration'
  }
];

export const EntityCreationSelector: React.FC<EntityCreationSelectorProps> = ({
  onEntityCreate,
  organizationId
}) => {
  const [selectedEntityType, setSelectedEntityType] = useState<string>('');
  const [showCreateForm, setShowCreateForm] = useState(false);
  const { toast } = useToast();

  const handleGo = () => {
    if (!selectedEntityType) {
      toast({
        title: "Please select an entity type",
        description: "You must choose an entity type before proceeding.",
        variant: "destructive"
      });
      return;
    }

    setShowCreateForm(true);
  };

  const selectedOption = entityOptions.find(option => option.value === selectedEntityType);

  return (
    <>
      <Card className="w-full">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Plus className="h-5 w-5" />
            Create New Entity
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center gap-3">
            <div className="flex-1">
              <Select value={selectedEntityType} onValueChange={setSelectedEntityType}>
                <SelectTrigger className="w-full">
                  <SelectValue placeholder="Select entity type to create" />
                </SelectTrigger>
                <SelectContent className="bg-background border shadow-lg z-[9999]">
                  {entityOptions.map((option) => {
                    const IconComponent = option.icon;
                    return (
                      <SelectItem key={option.value} value={option.value}>
                        <div className="flex items-center gap-2">
                          <IconComponent className="h-4 w-4" />
                          <div>
                            <div className="font-medium">{option.label}</div>
                            <div className="text-xs text-muted-foreground">{option.description}</div>
                          </div>
                        </div>
                      </SelectItem>
                    );
                  })}
                </SelectContent>
              </Select>
            </div>
            <Button 
              onClick={handleGo}
              disabled={!selectedEntityType}
              className="shrink-0"
            >
              Go
            </Button>
          </div>
          
          {selectedOption && (
            <div className="mt-3 p-3 bg-muted/50 rounded-md">
              <div className="flex items-center gap-2 text-sm">
                <selectedOption.icon className="h-4 w-4 text-primary" />
                <span className="font-medium">Selected: {selectedOption.label}</span>
                <span className="text-muted-foreground">- {selectedOption.description}</span>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      <EntityCreateForm
        isOpen={showCreateForm}
        onClose={() => {
          setShowCreateForm(false);
          setSelectedEntityType('');
        }}
        entityType={selectedEntityType}
        organizationId={organizationId}
      />
    </>
  );
};

export default EntityCreationSelector;