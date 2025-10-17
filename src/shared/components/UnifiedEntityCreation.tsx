import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/shared/components/ui/card';
import { Button } from '@/shared/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/shared/components/ui/select';
import FormFactory, { FormFactoryConfig, FormFieldConfig } from '@/shared/components/forms/FormFactory';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/shared/components/ui/dialog';
import { Building2, Store, ShoppingCart, Users, Settings } from 'lucide-react';
import { useToast } from '@/shared/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';
import { usePlatformData } from '@/shared/hooks/usePlatformData';

interface UnifiedEntityCreationProps {
  organizationId: string;
  onEntityCreated?: () => void;
  preSelectedEntityType?: string;
}

const entityTypeOptions = [
  {
    value: 'hospital',
    label: 'Hospital',
    icon: Building2,
    description: 'Veterinary hospital or clinic'
  },
  {
    value: 'store',
    label: 'Store',
    icon: Store,
    description: 'Physical store'
  },
  {
    value: 'estore',
    label: 'E-Store',
    icon: ShoppingCart,
    description: 'Online e-commerce store'
  },
  {
    value: 'channel_partner',
    label: 'Channel Partner',
    icon: Users,
    description: 'Business partner or distributor'
  }
];

export const UnifiedEntityCreation: React.FC<UnifiedEntityCreationProps> = ({
  organizationId,
  onEntityCreated,
  preSelectedEntityType
}) => {
  const [selectedEntityType, setSelectedEntityType] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();
  const { refreshData, selectOrganization } = usePlatformData();

  // Effect to handle preSelectedEntityType
  React.useEffect(() => {
    if (preSelectedEntityType) {
      setSelectedEntityType(preSelectedEntityType);
      setIsModalOpen(true);
    }
  }, [preSelectedEntityType]);

  const handleEntityTypeChange = (entityType: string) => {
    setSelectedEntityType(entityType);
    setIsModalOpen(true);
  };

  const getFormConfig = (entityType: string): FormFactoryConfig => {
    const baseFields: FormFieldConfig[] = [
      {
        name: 'name',
        label: 'Name',
        type: 'text',
        required: true,
        placeholder: `Enter ${entityType} name`
      },
      {
        name: 'display_id',
        label: 'Display ID',
        type: 'text',
        required: true,
        placeholder: 'Unique identifier'
      },
      {
        name: 'manager_email',
        label: 'Manager Email',
        type: 'email',
        required: true,
        placeholder: 'manager@example.com'
      },
      {
        name: 'address',
        label: 'Address',
        type: 'textarea',
        placeholder: 'Full address'
      },
      {
        name: 'pincode',
        label: 'PIN Code',
        type: 'text',
        placeholder: '123456'
      },
      {
        name: 'currency',
        label: 'Currency',
        type: 'select',
        options: [
          { value: 'INR', label: 'Indian Rupee (INR)' },
          { value: 'USD', label: 'US Dollar (USD)' },
          { value: 'EUR', label: 'Euro (EUR)' },
          { value: 'GBP', label: 'British Pound (GBP)' }
        ],
        required: true,
        defaultValue: 'INR'
      },
      {
        name: 'language',
        label: 'Language',
        type: 'select',
        options: [
          { value: 'en', label: 'English' },
          { value: 'hi', label: 'Hindi' },
          { value: 'es', label: 'Spanish' },
          { value: 'fr', label: 'French' }
        ],
        required: true,
        defaultValue: 'en'
      },
      {
        name: 'country',
        label: 'Country',
        type: 'select',
        options: [
          { value: 'IN', label: 'India' },
          { value: 'US', label: 'United States' },
          { value: 'GB', label: 'United Kingdom' },
          { value: 'CA', label: 'Canada' }
        ],
        required: true,
        defaultValue: 'IN'
      }
    ];

    // Add entity-specific fields
    if (entityType === 'store' || entityType === 'estore') {
      baseFields.push({
        name: 'store_type',
        label: 'Store Type',
        type: 'select',
        options: [
          { value: 'retail', label: 'Retail' },
          { value: 'wholesale', label: 'Wholesale' },
          { value: 'pharmacy', label: 'Pharmacy' },
          { value: 'specialty', label: 'Specialty' }
        ],
        required: true,
        defaultValue: 'retail'
      });
    }

    if (entityType === 'channel_partner') {
      baseFields.push({
        name: 'partner_tier',
        label: 'Partner Tier',
        type: 'select',
        options: [
          { value: 'bronze', label: 'Bronze' },
          { value: 'silver', label: 'Silver' },
          { value: 'gold', label: 'Gold' },
          { value: 'platinum', label: 'Platinum' }
        ],
        required: true,
        defaultValue: 'bronze'
      });
    }

    return {
      title: `Create ${entityTypeOptions.find(opt => opt.value === entityType)?.label}`,
      description: `Add a new ${entityType} to your organization`,
      sections: [
        {
          title: 'Basic Information',
          fields: baseFields
        }
      ],
      submitLabel: 'Create Entity',
      showCancel: true
    };
  };

  const handleSubmit = async (data: any) => {
    // Prevent duplicate submissions
    if (loading) return;
    
    setLoading(true);
    try {
      // Generate a unique entity ID
      const entityId = crypto.randomUUID();
      
      // Prepare the entity data for global.organization_master_l01
      const entityData = {
        entity_id: entityId,
        organization_id: organizationId,
        entity_name: data.name,
        entity_type: selectedEntityType,
        entity_platform_id: data.display_id,
        email: data.manager_email,
        address: data.address || '',
        postal_code: data.pincode || '',
        entity_currency: data.currency || 'INR',
        entity_language: data.language || 'en',
        country: data.country || 'IN',
        is_active: true
      };

      // Insert into the master table
      const { error } = await supabase
        .schema('global')
        .from('organization_master_l01')
        .insert(entityData);

      if (error) throw error;

      toast({
        title: "Success",
        description: `${entityTypeOptions.find(opt => opt.value === selectedEntityType)?.label} created successfully!`,
      });

      // Refresh the platform data to show the new entity in selectors
      await refreshData();
      
      // If this is a hospital being created, refresh the current organization's entities
      if (organizationId) {
        await selectOrganization(organizationId);
      }

      setIsModalOpen(false);
      setSelectedEntityType('');
      onEntityCreated?.();
    } catch (error: any) {
      console.error('Error creating entity:', error);
      
      // Handle duplicate entity error
      if (error.code === '23505' && error.message?.includes('unique_entity_name_per_organization')) {
        toast({
          title: "Duplicate Entity",
          description: "An entity with this name already exists in your organization. Please choose a different name.",
          variant: "destructive",
        });
      } else {
        toast({
          title: "Error",
          description: "Failed to create entity. Please try again.",
          variant: "destructive",
        });
      }
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = () => {
    setIsModalOpen(false);
    setSelectedEntityType('');
  };

  const selectedOption = entityTypeOptions.find(opt => opt.value === selectedEntityType);

  return (
    <>
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Building2 className="h-5 w-5" />
            Create New Entity
          </CardTitle>
          <CardDescription>
            Select the type of entity you want to create and add it to your organization
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <label className="text-sm font-medium">Entity Type</label>
            <Select value={selectedEntityType} onValueChange={handleEntityTypeChange}>
              <SelectTrigger>
                <SelectValue placeholder="Select entity type to create" />
              </SelectTrigger>
              <SelectContent>
                {entityTypeOptions.map((option) => {
                  const Icon = option.icon;
                  return (
                    <SelectItem key={option.value} value={option.value}>
                      <div className="flex items-center gap-2">
                        <Icon className="h-4 w-4" />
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
        </CardContent>
      </Card>

      <Dialog open={isModalOpen} onOpenChange={setIsModalOpen}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Create {selectedOption?.label}</DialogTitle>
            <DialogDescription>
              Fill in the details below to create a new {selectedEntityType}
            </DialogDescription>
          </DialogHeader>
          {selectedEntityType && (
            <FormFactory
              config={getFormConfig(selectedEntityType)}
              onSubmit={handleSubmit}
              onCancel={handleCancel}
              loading={loading}
            />
          )}
        </DialogContent>
      </Dialog>
    </>
  );
};

export default UnifiedEntityCreation;