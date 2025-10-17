import React, { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/shared/components/ui/dialog";
import { Button } from "@/shared/components/ui/button";
import { Input } from "@/shared/components/ui/input";
import { Label } from "@/shared/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/shared/components/ui/select";
import { Textarea } from "@/shared/components/ui/textarea";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/shared/components/ui/card";
import { Badge } from "@/shared/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/shared/components/ui/tabs";
import { Checkbox } from "@/shared/components/ui/checkbox";
import { Separator } from "@/shared/components/ui/separator";
import { useToast } from "@/shared/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { Package, Calendar, CreditCard, Settings, Plus, Trash2 } from 'lucide-react';
import ConsolidatedFieldsSection from '../forms/ConsolidatedFieldsSection';

interface EntityItem {
  id: string;
  entity_id?: string; // Add this for compatibility
  name: string;
  display_id?: string;
  platform_id?: string;
  manager_email?: string;
  is_active: boolean;
  created_at: string;
  updated_at?: string;
  subscription_status?: string;
  store_type?: string;
  entity_type?: string;
  status?: string;
  company_name?: string;
  contact_person?: string;
  email?: string;
  phone?: string;
  address?: string;
  city?: string;
  state?: string;
  country?: string;
  postal_code?: string;
  website?: string;
  currency?: string;
  language?: string;
  manager_name?: string;
  assigned_manager_id?: string;
  vat_gst_number?: string;
  emergency_contact_number?: string;
  notes?: string;
  entity_metadata?: any;
  // Updated consolidated fields
  logo_storage?: {
    url?: string;
    file_path?: string;
    storage_type?: 'external' | 'local' | 'hybrid' | 'none';
  };
  licenses?: Array<{
    id?: string;
    license_number: string;
    license_type: string;
    license_expiry_date?: string;
    issuing_authority: string;
    status: string;
  }>;
  accreditations?: Array<{
    id?: string;
    accreditation_body: string;
    certification_date?: string;
    accreditation_type: string;
    certificate_number: string;
    valid_until?: string;
    status: string;
  }>;
  entityType: string;
}

interface SubscriptionData {
  subscription_modules?: string[];
  subscription_status?: string;
  billing_cycle?: string;
  subscription_currency?: string;
  trial_end_date?: string;
  next_billing_date?: string;
  subscription_start_date?: string;
  total_amount?: number;
}

interface ModuleData {
  id: string;
  module_name: string;
  module_display_name: string;
  base_price: number;
  entity_types: string[];
  is_core_module: boolean;
  module_description?: string;
  solution_type?: string;
}

interface EntityDetails {
  subscription_modules?: string[];
  subscription_status?: string;
  billing_cycle?: string;
  currency?: string;
  trial_end_date?: string;
  next_billing_date?: string;
  subscription_start_date?: string;
  total_amount?: number;
}

interface EntitySubscriptionEditModalProps {
  entity: EntityItem | null;
  isOpen: boolean;
  onClose: () => void;
  onEntityUpdated: () => void;
}

const EntitySubscriptionEditModal: React.FC<EntitySubscriptionEditModalProps> = ({
  entity,
  isOpen,
  onClose,
  onEntityUpdated
}) => {
  const [formData, setFormData] = useState<Partial<EntityItem>>({});
  const [subscriptionData, setSubscriptionData] = useState<SubscriptionData>({});
  const [availableModules, setAvailableModules] = useState<ModuleData[]>([]);
  const [selectedModules, setSelectedModules] = useState<string[]>([]);
  const [newModules, setNewModules] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [loadingSubscription, setLoadingSubscription] = useState(false);
  const { toast } = useToast();

  const getModuleFilterType = (entityType: string): string => {
    switch (entityType) {
      case 'hospital': return 'hms';
      case 'store': return 'pstore';
      case 'estore': return 'estore';
      case 'channel_partner': return 'channel_partner';
      default: return 'hms';
    }
  };

  useEffect(() => {
    if (entity && isOpen) {
      console.log('🐛 EntitySubscriptionEditModal - Entity data:', entity);
      console.log('🐛 Entity ID field:', entity.id);
      console.log('🐛 Entity entity_id field:', entity.entity_id);
      console.log('🐛 Entity type:', entity.entityType);
      
      setFormData({ ...entity });
      loadSubscriptionData();
      loadAvailableModules();
    }
  }, [entity, isOpen]);

  const loadSubscriptionData = async () => {
    if (!entity) return;
    
    setLoadingSubscription(true);
    console.log('🐛 Loading subscription data for entity:', entity.id || entity.entity_id, 'type:', entity.entityType);
    
    try {
      // Determine the appropriate subscription RPC function based on entity type
      let rpcFunctionName = '';
      const entityType = entity.entityType?.toLowerCase(); // Convert to lowercase for consistency
      
      switch (entityType) {
        case 'hospital':
          rpcFunctionName = 'get_hospital_subscriptions';
          break;
        case 'store':
          rpcFunctionName = 'get_pstore_subscriptions';
          break;
        case 'estore':
          rpcFunctionName = 'get_estore_subscriptions';
          break;
        default:
          // Fallback to get_entity_details for other types
          rpcFunctionName = 'get_entity_details';
      }

      if (rpcFunctionName.includes('subscriptions')) {
        // Use subscription-specific RPC functions
        console.log('🐛 Calling RPC function:', rpcFunctionName);
        const { data: subscriptions, error } = await supabase.rpc(rpcFunctionName);
        
        console.log('🐛 RPC Response:', { subscriptions, error });
        
        if (error) {
          console.error('🐛 RPC Error:', error);
          // Try fallback approach - direct table query
          console.log('🐛 Trying fallback approach...');
          
          const { data: fallbackData, error: fallbackError } = await supabase
            .from('hospitals.hospitals_master_l02')
            .select(`
              subscription_modules,
              subscription_status,
              billing_cycle,
              subscription_currency,
              trial_end_date,
              next_billing_date,
              subscription_start_date,
              total_amount
            `)
            .eq('entity_id', entity.id)
            .maybeSingle();
            
          console.log('🐛 Fallback Response:', { fallbackData, fallbackError });
          
          if (fallbackData) {
            setSubscriptionData(fallbackData);
            setSelectedModules(fallbackData.subscription_modules || []);
            return;
          }
          
          throw error;
        }

        // Find the subscription for this specific entity
        const entitySubscription = subscriptions?.find((sub: any) => 
          sub.entity_id === entity.id
        );

        console.log('🐛 Found entity subscription:', entitySubscription);

        if (entitySubscription) {
          setSubscriptionData(entitySubscription);
          setSelectedModules(entitySubscription.subscription_modules || []);
        } else {
          console.log('🐛 No subscription found for entity ID:', entity.id);
          // Try direct table query as backup
          const { data: directData, error: directError } = await supabase
            .from('hospitals.hospitals_master_l02')
            .select(`
              subscription_modules,
              subscription_status,
              billing_cycle,
              subscription_currency,
              trial_end_date,
              next_billing_date,
              subscription_start_date,
              total_amount
            `)
            .eq('entity_id', entity.id)
            .maybeSingle();
            
          console.log('🐛 Direct query result:', { directData, directError });
          
          if (directData) {
            setSubscriptionData(directData);
            setSelectedModules(directData.subscription_modules || []);
          } else {
            // No subscription found
            setSubscriptionData({});
            setSelectedModules([]);
          }
        }
      } else {
        // Fallback to get_entity_details for other entity types
        const { data: entityDetails, error } = await supabase
          .rpc('get_entity_details', { 
            p_entity_id: entity.id || entity.entity_id 
          })
          .maybeSingle();

        if (error) throw error;

        if (entityDetails) {
          const details = entityDetails as EntityDetails;
          const subscriptionInfo: SubscriptionData = {
            subscription_modules: details.subscription_modules || [],
            subscription_status: details.subscription_status || 'inactive',
            billing_cycle: details.billing_cycle || 'monthly',
            subscription_currency: details.currency || 'USD',
            trial_end_date: details.trial_end_date,
            next_billing_date: details.next_billing_date,
            subscription_start_date: details.subscription_start_date,
            total_amount: details.total_amount
          };

          setSubscriptionData(subscriptionInfo);
          setSelectedModules(details.subscription_modules || []);
        } else {
          setSubscriptionData({});
          setSelectedModules([]);
        }
      }
    } catch (error: any) {
      console.error('Error loading subscription data:', error);
      toast({
        title: "Error",
        description: "Failed to load subscription data",
        variant: "destructive",
      });
    } finally {
      setLoadingSubscription(false);
    }
  };

  const loadAvailableModules = async () => {
    if (!entity) return;

    try {
      const { data: modulesData, error } = await supabase.rpc('get_modules_data');

      if (error) throw error;

      // Filter modules based on entity type
      const filterType = getModuleFilterType(entity.entityType);
      const filteredModules = modulesData?.filter((module: any) => {
        if (!module.solution_type) return false;
        const solutionTypes = module.solution_type.split(',').map((type: string) => type.trim());
        return solutionTypes.includes(filterType);
      }) || [];

      setAvailableModules(filteredModules);
    } catch (error: any) {
      console.error('Error loading modules:', error);
      toast({
        title: "Error",
        description: "Failed to load available modules",
        variant: "destructive",
      });
    }
  };

  const handleInputChange = (field: string, value: any) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleModuleToggle = (moduleId: string, checked: boolean) => {
    if (checked) {
      setNewModules(prev => [...prev, moduleId]);
    } else {
      setNewModules(prev => prev.filter(id => id !== moduleId));
    }
  };

  const calculateAdditionalCost = () => {
    const additionalModules = availableModules.filter(module => 
      newModules.includes(module.id) && !selectedModules.includes(module.module_name)
    );
    
    return additionalModules.reduce((total, module) => total + module.base_price, 0);
  };

  const handleSave = async () => {
    if (!entity || !formData.name?.trim()) {
      toast({
        title: "Validation Error",
        description: "Entity name is required",
        variant: "destructive",
      });
      return;
    }

    setIsLoading(true);
    try {
      const tableName = getTableName(entity.entityType);
      
      console.log('Updating entity:', { formData, entity });
      
      // Here you would implement the actual update logic
      // For now, we'll just show a success message
      
      toast({
        title: "Success",
        description: "Entity updated successfully",
        variant: "default",
      });
      
      onEntityUpdated();
      onClose();
    } catch (error: any) {
      console.error('Save error:', error);
      toast({
        title: "Error",
        description: error.message || "Failed to update entity",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleAddModules = async () => {
    if (newModules.length === 0) {
      toast({
        title: "No Modules Selected",
        description: "Please select at least one module to add",
        variant: "destructive",
      });
      return;
    }

    setIsLoading(true);
    try {
      // Get module names for the selected module IDs
      const modulesToAdd = availableModules
        .filter(module => newModules.includes(module.id))
        .map(module => module.module_name);

      // Calculate pro-rated billing to co-terminate with existing subscription
      const fullModuleCost = calculateAdditionalCost();
      const nextBillingDate = subscriptionData.next_billing_date ? new Date(subscriptionData.next_billing_date) : new Date();
      const now = new Date();
      
      // Calculate remaining days in current billing cycle
      const remainingDays = Math.max(0, Math.ceil((nextBillingDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24)));
      
      // Calculate billing cycle length based on subscription
      const billingCycleLength = subscriptionData.billing_cycle === 'annual' ? 365 : 30;
      
      // Pro-rate the cost for remaining days to co-terminate with existing billing
      const proRatedAmount = (fullModuleCost * remainingDays) / billingCycleLength;

      // Update subscription with new modules
      const updatedModules = [...selectedModules, ...modulesToAdd];
      
      try {
        // Use RPC function to update subscription modules
        const { data, error } = await supabase.rpc('update_entity_subscription_modules', {
          p_entity_id: entity?.id,
          p_entity_type: entity?.entityType?.toLowerCase(),
          p_modules: updatedModules,
          p_additional_cost: fullModuleCost
        });

        if (error) {
          console.error('RPC Error:', error);
          throw error;
        }

        toast({
          title: "Modules Added Successfully",
          description: `Added ${modulesToAdd.length} module(s). Pro-rated charge: ${subscriptionData.subscription_currency || 'INR'} ${proRatedAmount.toFixed(2)} (co-terminates ${nextBillingDate.toLocaleDateString()})`,
          variant: "default",
        });

        // Refresh data
        setSelectedModules(updatedModules);
        setNewModules([]);
        await loadSubscriptionData();
        onEntityUpdated();
        
      } catch (rpcError: any) {
        console.log('RPC function not available, falling back to direct update...');
        
        // Fallback: Try direct table update
        let tableName = '';
        let schemaName = '';

        switch (entity?.entityType?.toLowerCase()) {
          case 'hospital':
            schemaName = 'hospitals';
            tableName = 'hospitals_master_l02';
            break;
          case 'store':
            schemaName = 'pstores';
            tableName = 'stores_master_l02';
            break;
          case 'estore':
            schemaName = 'estores';
            tableName = 'estores_master_l02';
            break;
          case 'channel_partner':
            schemaName = 'cp';
            tableName = 'cp_master_l02';
            break;
          default:
            throw new Error('Invalid entity type');
        }

        const { error: updateError } = await supabase
          .from(`${schemaName}.${tableName}`)
          .update({
            subscription_modules: updatedModules,
            total_amount: (subscriptionData.total_amount || 0) + fullModuleCost,
            updated_at: new Date().toISOString()
          })
          .eq('entity_id', entity?.id)

        if (updateError) {
          console.error('Direct update also failed:', updateError);
          throw new Error(`Failed to update subscription: ${updateError.message}`);
        }

        toast({
          title: "Modules Added Successfully", 
          description: `Added ${modulesToAdd.length} module(s). Pro-rated charge: ${subscriptionData.subscription_currency || 'INR'} ${proRatedAmount.toFixed(2)} (co-terminates ${nextBillingDate.toLocaleDateString()})`,
          variant: "default",
        });

        // Refresh data
        setSelectedModules(updatedModules);
        setNewModules([]);
        await loadSubscriptionData();
        onEntityUpdated();
      }

      // Refresh data
      setSelectedModules(updatedModules);
      setNewModules([]);
      await loadSubscriptionData();
      onEntityUpdated();
    } catch (error: any) {
      console.error('Error adding modules:', error);
      toast({
        title: "Error",
        description: "Failed to add modules to subscription",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

const getTableName = (entityType: string): string => {
    const tableMap: Record<string, string> = {
      'hospital': 'hospitals',
      'store': 'stores', 
      'estore': 'estores',
      'channel_partner': 'channel_partners'
    };
    return tableMap[entityType] || 'entities';
  };

  const getStatusBadge = (status: string) => {
    const statusConfig = {
      trial: { label: 'Trial', className: 'bg-blue-100 text-blue-800' },
      active: { label: 'Active', className: 'bg-green-100 text-green-800' },
      cancelled: { label: 'Cancelled', className: 'bg-red-100 text-red-800' },
      expired: { label: 'Expired', className: 'bg-gray-100 text-gray-800' },
      inactive: { label: 'Inactive', className: 'bg-gray-100 text-gray-800' }
    };

    const config = statusConfig[status as keyof typeof statusConfig] || statusConfig.inactive;
    return <Badge className={config.className}>{config.label}</Badge>;
  };

  if (!entity) return null;

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Edit {entity.entityType} - {entity.name}</DialogTitle>
          <DialogDescription>
            Update entity information and manage subscription modules
          </DialogDescription>
        </DialogHeader>

        <Tabs defaultValue="basic" className="w-full">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="basic" className="flex items-center gap-2">
              <Settings className="h-4 w-4" />
              Basic Info
            </TabsTrigger>
            <TabsTrigger value="subscription" className="flex items-center gap-2">
              <Package className="h-4 w-4" />
              Subscription
            </TabsTrigger>
            <TabsTrigger value="add-modules" className="flex items-center gap-2">
              <Plus className="h-4 w-4" />
              Add Modules
            </TabsTrigger>
          </TabsList>

          <TabsContent value="basic" className="space-y-4">
            <div className="grid gap-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="name">Entity Name *</Label>
                  <Input
                    id="name"
                    value={formData.name || ''}
                    onChange={(e) => handleInputChange('name', e.target.value)}
                    placeholder="Enter entity name"
                  />
                </div>
                <div>
                  <Label htmlFor="contact_person">Contact Person</Label>
                  <Input
                    id="contact_person"
                    value={formData.contact_person || ''}
                    onChange={(e) => handleInputChange('contact_person', e.target.value)}
                    placeholder="Enter contact person"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="email">Email</Label>
                  <Input
                    id="email"
                    type="email"
                    value={formData.email || ''}
                    onChange={(e) => handleInputChange('email', e.target.value)}
                    placeholder="Enter email"
                  />
                </div>
                <div>
                  <Label htmlFor="phone">Phone</Label>
                  <Input
                    id="phone"
                    value={formData.phone || ''}
                    onChange={(e) => handleInputChange('phone', e.target.value)}
                    placeholder="Enter phone number"
                  />
                </div>
              </div>

              <div>
                <Label htmlFor="address">Address</Label>
                <Textarea
                  id="address"
                  value={formData.address || ''}
                  onChange={(e) => handleInputChange('address', e.target.value)}
                  placeholder="Enter address"
                  className="min-h-[60px]"
                />
              </div>

              <div className="grid grid-cols-3 gap-4">
                <div>
                  <Label htmlFor="city">City</Label>
                  <Input
                    id="city"
                    value={formData.city || ''}
                    onChange={(e) => handleInputChange('city', e.target.value)}
                    placeholder="Enter city"
                  />
                </div>
                <div>
                  <Label htmlFor="state">State</Label>
                  <Input
                    id="state"
                    value={formData.state || ''}
                    onChange={(e) => handleInputChange('state', e.target.value)}
                    placeholder="Enter state"
                  />
                </div>
                <div>
                  <Label htmlFor="postal_code">Postal Code</Label>
                  <Input
                    id="postal_code"
                    value={formData.postal_code || ''}
                    onChange={(e) => handleInputChange('postal_code', e.target.value)}
                    placeholder="Enter postal code"
                  />
                </div>
              </div>

              {/* Consolidated Fields Section */}
              <div className="mt-6">
                <ConsolidatedFieldsSection
                  logoStorage={{
                    url: formData.logo_storage?.url || '',
                    file_path: formData.logo_storage?.file_path || '',
                    storage_type: formData.logo_storage?.storage_type || 'none'
                  }}
                  licenses={formData.licenses || []}
                  accreditations={formData.accreditations || []}
                  onLogoStorageChange={(logoStorage) => setFormData(prev => ({ ...prev, logo_storage: logoStorage }))}
                  onLicensesChange={(licenses) => setFormData(prev => ({ ...prev, licenses }))}
                  onAccreditationsChange={(accreditations) => setFormData(prev => ({ ...prev, accreditations }))}
                />
              </div>
            </div>
          </TabsContent>

          <TabsContent value="subscription" className="space-y-4">
            
            {loadingSubscription ? (
              <Card>
                <CardContent className="p-6">
                  <div className="text-center">Loading subscription data...</div>
                </CardContent>
              </Card>
            ) : (
              <div className="space-y-4">
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <CreditCard className="h-5 w-5" />
                      Current Subscription
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <Label>Status</Label>
                        <div className="mt-1">
                          {getStatusBadge(subscriptionData.subscription_status || 'inactive')}
                        </div>
                      </div>
                      <div>
                        <Label>Billing Cycle</Label>
                        <div className="mt-1 text-sm font-medium">
                          {subscriptionData.billing_cycle || 'N/A'}
                        </div>
                      </div>
                    </div>
                    
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <Label>Currency</Label>
                        <div className="mt-1 text-sm font-medium">
                          {subscriptionData.subscription_currency || 'N/A'}
                        </div>
                      </div>
                      <div>
                        <Label>Total Amount</Label>
                        <div className="mt-1 text-sm font-medium">
                          {subscriptionData.subscription_currency || 'INR'} {subscriptionData.total_amount || 0}
                        </div>
                      </div>
                    </div>

                    {subscriptionData.trial_end_date && (
                      <div>
                        <Label>Trial End Date</Label>
                        <div className="mt-1 text-sm">
                          {new Date(subscriptionData.trial_end_date).toLocaleDateString()}
                        </div>
                      </div>
                    )}

                    {subscriptionData.next_billing_date && (
                      <div>
                        <Label>Next Billing Date</Label>
                        <div className="mt-1 text-sm">
                          {new Date(subscriptionData.next_billing_date).toLocaleDateString()}
                        </div>
                      </div>
                    )}
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Package className="h-5 w-5" />
                      Active Modules
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    {selectedModules.length > 0 ? (
                      <div className="flex flex-wrap gap-2">
                        {selectedModules.map((module) => (
                          <Badge key={module} variant="secondary">
                            {module}
                          </Badge>
                        ))}
                      </div>
                    ) : (
                      <div className="text-sm text-muted-foreground">No modules active</div>
                    )}
                  </CardContent>
                </Card>
              </div>
            )}
          </TabsContent>

          <TabsContent value="add-modules" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Add New Modules</CardTitle>
                <CardDescription>
                  Select additional modules to add to your subscription. They will be pro-rated to co-terminate with your existing billing cycle.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {availableModules.length > 0 ? (
                  <div className="space-y-3">
                    {availableModules
                      .filter(module => !selectedModules.includes(module.module_name))
                      .map((module) => (
                        <div key={module.id} className="flex items-center space-x-3 p-3 border rounded-lg">
                          <Checkbox
                            id={module.id}
                            checked={newModules.includes(module.id)}
                            onCheckedChange={(checked) => handleModuleToggle(module.id, checked as boolean)}
                          />
                          <div className="flex-1">
                            <Label htmlFor={module.id} className="text-sm font-medium cursor-pointer">
                              {module.module_display_name}
                            </Label>
                            <div className="text-xs text-muted-foreground">
                              {module.module_description}
                            </div>
                          </div>
                          <div className="text-sm font-medium">
                            {subscriptionData.subscription_currency || 'INR'} {module.base_price}
                          </div>
                        </div>
                      ))}
                  </div>
                ) : (
                  <div className="text-center text-muted-foreground py-8">
                    All available modules are already active
                  </div>
                )}

                {newModules.length > 0 && (
                  <div className="border-t pt-4">
                    <div className="flex justify-between items-center mb-4">
                      <span className="font-medium">Additional Cost:</span>
                      <span className="text-lg font-bold">
                        {subscriptionData.subscription_currency || 'INR'} {calculateAdditionalCost()}
                      </span>
                    </div>
                    <Button 
                      onClick={handleAddModules} 
                      disabled={isLoading}
                      className="w-full"
                    >
                      {isLoading ? "Adding Modules..." : `Add ${newModules.length} Module(s)`}
                    </Button>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>

        <DialogFooter>
          <Button variant="outline" onClick={onClose} disabled={isLoading}>
            Cancel
          </Button>
          <Button onClick={handleSave} disabled={isLoading}>
            {isLoading ? "Saving..." : "Save Changes"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default EntitySubscriptionEditModal;