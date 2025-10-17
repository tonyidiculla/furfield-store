import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/shared/components/ui/card";
import { Button } from "@/shared/components/ui/button";
import { Input } from "@/shared/components/ui/input";
import { Label } from "@/shared/components/ui/label";
import { Badge } from "@/shared/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/shared/components/ui/select";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/shared/components/ui/dialog";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/shared/components/ui/alert-dialog";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/shared/components/ui/collapsible";
import { format } from "date-fns";
import { DEFAULT_CURRENCY_CONFIG } from "@/lib/constants";
import { useCurrencies, useLanguages } from '@/shared/hooks/useLocationCurrency';
import { Hospital, Store, Edit, Plus, Mail, BarChart3, Crown, ChevronDown, ChevronRight, ArrowRight, Trash2 } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/shared/hooks/use-toast";
import { useAuth } from "@/contexts/AuthContext";
import { useNavigate } from "@/lib/navigation";
import { useSubscription } from "@/contexts/SubscriptionContext";
import { useEntity } from "@/contexts/EntityContext";
import EntityPerformanceMetrics from "./EntityPerformanceMetrics";
// import OrganizationEntityEditModal from "./modals/OrganizationEntityEditModal";


interface EntityItem {
  id: string;
  display_id: string;
  name: string;
  manager_email?: string | null;
  is_active: boolean;
  created_at: string;
  subscription_status?: string | null;
  store_type?: string; // For stores
  entityType: string;
}

interface EntityManagementProps {
  entityType: 'hospitals' | 'stores' | 'organizations' | 'channel_partners' | 'platform_management';
  entities: EntityItem[];
  organizationId: string;
  onRefresh: () => void;
}

const EntityManagement = ({ entityType, entities, organizationId, onRefresh }: EntityManagementProps) => {
  const { toast } = useToast();
  const { user } = useAuth();
  const navigate = useNavigate();
  const { selectedEntityId, selectedEntityType } = useEntity();
  
  // Fetch currencies and languages from database
  const { data: currencies, isLoading: currenciesLoading } = useCurrencies();
  const { data: languages, isLoading: languagesLoading } = useLanguages();
  
  const [isLoading, setIsLoading] = useState(false);
  const [showAddEntity, setShowAddEntity] = useState(false);
  const [showMetrics, setShowMetrics] = useState<string | null>(null);
  const [editingEntity, setEditingEntity] = useState<EntityItem | null>(null);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [deletingEntity, setDeletingEntity] = useState<EntityItem | null>(null);
  
  // Reference data is now fetched via hooks from global_location_currency_master_l01
  // Removed: const [countries, setCountries] = useState<Array<{code: string, name: string}>>([]);
  
  // Form states with sensible defaults
  const [newEntityName, setNewEntityName] = useState("");
  const [newEntityManagerEmail, setNewEntityManagerEmail] = useState("");
  const [newEntityAddress, setNewEntityAddress] = useState("");
  const [newEntityPincode, setNewEntityPincode] = useState("");
  const [newEntityCountry, setNewEntityCountry] = useState("");
  const [newEntityCurrency, setNewEntityCurrency] = useState("");
  const [newEntityLanguage, setNewEntityLanguage] = useState("");
  
  // Get subscription functions
  const { entitySubscription, loading: subscriptionContextLoading } = useSubscription();

  const entityConfig = {
    hospitals: {
      icon: Hospital,
      title: "Hospitals",
      description: "Manage hospitals under your organization",
      addButtonText: "Add Hospital",
      createButtonText: "Create Hospital",
      entityName: "hospital",
      tableName: "global_org_entity_master",
      entityType: "hospital"
    },
    stores: {
      icon: Store,
      title: "Physical Stores",
      description: "Manage all retail operations under your organization",
      addButtonText: "Add Store", 
      createButtonText: "Create Store",
      entityName: "store",
    }
  };

  const config = entityConfig[entityType];
  const IconComponent = config.icon;

  // Data is now fetched via useLocationCurrency hooks, no need for manual fetch
  // useEffect(() => {
  //   fetchCountries();
  // }, []);

  // Countries now come from global_location_currency_master_l01 via useCurrencies hook
  // const fetchCountries = async () => {
  //   try {
  //     const { data: countriesData, error } = await supabase
  //       .from('countries')
  //       .select('code, name')
  //       .eq('is_active', true)
  //       .order('display_order');
  //
  //     if (error) throw error;
  //     setCountries(countriesData || []);
  //     
  //     // Set default country to first one if available
  //     if (countriesData && countriesData.length > 0 && !newEntityCountry) {
  //       setNewEntityCountry(countriesData[0].name);
  //     }
  //   } catch (error: any) {
  //     console.error('Error fetching countries:', error);
  //   }
  // };

  const handleAddEntity = async () => {
    if (!newEntityName.trim()) return;

    setIsLoading(true);
    try {
      const entityData = {
        name: newEntityName,
        organization_id: organizationId,
        manager_email: newEntityManagerEmail || null,
        address: newEntityAddress || null,
        pincode: newEntityPincode || null,
        country: newEntityCountry || null,
        currency: newEntityCurrency || null,
        language: newEntityLanguage || null,
        is_active: true,
        ...(config.storeType && { store_type: config.storeType })
      };

      const { data: entity, error } = await (supabase as any)
        .from(config.tableName)
        .insert(entityData)
        .select()
        .single();

      if (error) throw error;

      // Send invitation if manager email provided
      if (newEntityManagerEmail && user && entity) {
        const { error: inviteError } = await supabase.rpc('invite_hospital_manager', {
          org_id: organizationId,
          hospital_id: (entity as any).id, // This function works for both hospitals and stores
          manager_email: newEntityManagerEmail,
          invited_by: user.id
        });

        if (inviteError) {
          console.warn("Warning: Failed to send manager invitation:", inviteError);
        }
      }

      setShowAddEntity(false);
      setNewEntityName("");
      setNewEntityManagerEmail("");
      setNewEntityAddress("");
      setNewEntityPincode("");
      setNewEntityCountry(currencies?.[0]?.country || currencies?.[0]?.name || "");
      setNewEntityCurrency(currencies?.[0]?.code || DEFAULT_CURRENCY_CONFIG.currency);
      setNewEntityLanguage(languages?.[0]?.code || DEFAULT_CURRENCY_CONFIG.language);
      onRefresh();

      toast({
        title: "Success",
        description: `${config.entityName} added successfully.`,
      });

    } catch (error: any) {
      console.error(`Error adding ${config.entityName}:`, error);
      toast({
        title: "Error",
        description: error.message || `Failed to add ${config.entityName}.`,
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleEditEntity = async (entity: EntityItem) => {
    setEditingEntity(entity);
    setIsEditModalOpen(true);
  };

  const handlePackageSelect = async (packageName: string, vetCount: number) => {
    if (!editingEntity) return;
    
    try {
      setIsLoading(true);
      
      toast({
        title: "Success", 
        description: `Subscription activated for ${packageName} package.`,
      });
      
      // Refresh data after successful subscription
      onRefresh();
      
      // Close editing mode after successful subscription
      setEditingEntity(null);
      setIsEditModalOpen(false);
      
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message || "Failed to complete subscription",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleCloseEditModal = () => {
    setEditingEntity(null);
    setIsEditModalOpen(false);
  };

  const handleDeleteEntity = async (entity: EntityItem) => {
    setIsLoading(true);
    try {
      const { error } = await (supabase as any)
        .from(config.tableName)
        .delete()
        .eq('id', entity.id);

      if (error) throw error;

      toast({
        title: "Success",
        description: `${config.entityName} deleted successfully.`,
      });

      onRefresh();
      setDeletingEntity(null);
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message || `Failed to delete ${config.entityName}.`,
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleNavigateToEntity = (entity: EntityItem) => {
    // Navigate to appropriate page based on entity type
    if (entityType === 'hospitals') {
      navigate('/hms-home', { 
        state: { 
          selectedEntityId: entity.id, 
          selectedEntityType: 'hospital' 
        } 
      });
    } else if (entity.entityType === 'estore') {
      // E-stores go to estore management
      navigate('/estore', { 
        state: { 
          selectedEntityId: entity.id, 
          selectedEntityType: 'estore' 
        } 
      });
    } else {
      // Physical stores go to physical store management
      navigate('/physical-store', { 
        state: { 
          selectedEntityId: entity.id, 
          selectedEntityType: 'physical_store' 
        } 
      });
    }
  };

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="flex items-center gap-2">
              <IconComponent className="h-5 w-5" />
              {config.title}
            </CardTitle>
            <CardDescription>
              {config.description}
            </CardDescription>
          </div>
          <Dialog open={showAddEntity} onOpenChange={setShowAddEntity}>
            <DialogTrigger asChild>
              <Button>
                <Plus className="h-4 w-4 mr-2" />
                {config.addButtonText}
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Add New {config.entityName}</DialogTitle>
                <DialogDescription>
                  Create a new {config.entityName} under your organization
                </DialogDescription>
              </DialogHeader>
              <div className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor={`new${config.entityName}Name`}>{config.entityName} Name</Label>
                  <Input
                    id={`new${config.entityName}Name`}
                    value={newEntityName}
                    onChange={(e) => setNewEntityName(e.target.value)}
                    placeholder={`Enter ${config.entityName} name`}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor={`new${config.entityName}ManagerEmail`}>Manager Email (Optional)</Label>
                  <div className="flex gap-2">
                    <Input
                      id={`new${config.entityName}ManagerEmail`}
                      type="email"
                      value={newEntityManagerEmail}
                      onChange={(e) => setNewEntityManagerEmail(e.target.value)}
                      placeholder={`manager@${config.entityName}.com`}
                      className="flex-1"
                    />
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => setNewEntityManagerEmail(user?.email || "")}
                      disabled={!user?.email}
                      className="whitespace-nowrap px-3"
                    >
                      Assign Me
                    </Button>
                  </div>
                </div>
                
                <div className="space-y-4">
                  <h4 className="text-sm font-medium">Address Information</h4>
                  <div className="space-y-2">
                    <Label htmlFor={`new${config.entityName}Address`}>Address</Label>
                    <Input
                      id={`new${config.entityName}Address`}
                      value={newEntityAddress}
                      onChange={(e) => setNewEntityAddress(e.target.value)}
                      placeholder="Enter full address"
                    />
                  </div>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor={`new${config.entityName}Pincode`}>Pincode/Postal Code</Label>
                      <Input
                        id={`new${config.entityName}Pincode`}
                        value={newEntityPincode}
                        onChange={(e) => setNewEntityPincode(e.target.value)}
                        placeholder="Enter pincode"
                      />
                    </div>
                    
                    <div className="space-y-2">
                      <Label htmlFor={`new${config.entityName}Country`}>Country</Label>
                      <Select value={newEntityCountry} onValueChange={setNewEntityCountry}>
                        <SelectTrigger>
                          <SelectValue placeholder="Select country" />
                        </SelectTrigger>
                        <SelectContent>
                          {/* Now using currencies from global_location_currency_master_l01 for country data */}
                          {currencies?.map((currency) => (
                            <SelectItem key={currency.code} value={currency.country || currency.name}>
                              {currency.country || currency.name}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    
                    <div className="space-y-2">
                      <Label htmlFor={`new${config.entityName}Currency`}>Currency</Label>
                      <Select value={newEntityCurrency} onValueChange={setNewEntityCurrency}>
                        <SelectTrigger>
                          <SelectValue placeholder="Select currency" />
                        </SelectTrigger>
                          <SelectContent>
                            {currencies?.map((currency) => (
                              <SelectItem key={currency.code} value={currency.code}>
                                {currency.code} - {currency.name}
                              </SelectItem>
                            ))}
                          </SelectContent>
                      </Select>
                    </div>
                    
                    <div className="space-y-2">
                      <Label htmlFor={`new${config.entityName}Language`}>Language</Label>
                      <Select value={newEntityLanguage} onValueChange={setNewEntityLanguage}>
                        <SelectTrigger>
                          <SelectValue placeholder="Select language" />
                        </SelectTrigger>
                          <SelectContent>
                            {languages?.map((language) => (
                              <SelectItem key={language.code} value={language.code}>
                                {language.name}
                              </SelectItem>
                            ))}
                          </SelectContent>
                      </Select>
                    </div>
                  </div>
                </div>
                <div className="flex gap-2">
                  <Button 
                    onClick={handleAddEntity} 
                    disabled={isLoading || !newEntityName.trim()}
                  >
                    {isLoading ? "Creating..." : config.createButtonText}
                  </Button>
                  <Button variant="outline" onClick={() => setShowAddEntity(false)}>
                    Cancel
                  </Button>
                </div>
              </div>
            </DialogContent>
          </Dialog>
        </div>
      </CardHeader>
      <CardContent>
        {showMetrics && (
          <div className="mb-6">
            <EntityPerformanceMetrics
              entityType={entityType === 'stores' ? 'store' : entityType === 'hospitals' ? 'hospital' : 'hospital'}
              entityId={showMetrics}
              entityName={entities.find(e => e.id === showMetrics)?.name || ""}
            />
          </div>
        )}
        
        <div className="space-y-4">
          {entities.map((entity) => (
            <div key={entity.id} className="flex items-center justify-between py-4 px-2 border-b border-border/50 hover:bg-muted/50 transition-colors">
              <div className="space-y-1">
                 <h4 className="font-semibold flex items-center gap-2">
                   <IconComponent className="h-4 w-4" />
                   {entity.name}
                   <Badge variant="outline" className="font-mono text-xs ml-2">
                     {entity.display_id}
                   </Badge>
                 </h4>
                <div className="flex items-center gap-4 text-sm text-muted-foreground">
                  {entity.manager_email && (
                    <span className="flex items-center gap-1">
                      <Mail className="h-3 w-3" />
                      {entity.manager_email}
                    </span>
                  )}
                  <span>Created: {format(new Date(entity.created_at), "MMM dd, yyyy")}</span>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <Badge variant={entity.is_active ? "default" : "secondary"}>
                  {entity.is_active ? "Active" : "Inactive"}
                </Badge>
                <Button 
                  variant="outline" 
                  size="sm"
                  onClick={() => handleNavigateToEntity(entity)}
                  title={`Go to ${config.entityName}`}
                >
                  <ArrowRight className="h-4 w-4" />
                </Button>
                <Button 
                  variant="outline" 
                  size="sm"
                  onClick={() => setShowMetrics(showMetrics === entity.id ? null : entity.id)}
                >
                  <BarChart3 className="h-4 w-4" />
                </Button>
                <Button 
                  variant="outline" 
                  size="sm"
                  onClick={() => handleEditEntity(entity)}
                  title="Edit entity"
                >
                  <Edit className="h-4 w-4" />
                </Button>
                <AlertDialog>
                  <AlertDialogTrigger asChild>
                    <Button 
                      variant="outline" 
                      size="sm"
                      title="Delete entity"
                      className="text-destructive hover:text-destructive"
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </AlertDialogTrigger>
                  <AlertDialogContent>
                    <AlertDialogHeader>
                      <AlertDialogTitle>Delete {config.entityName}?</AlertDialogTitle>
                      <AlertDialogDescription>
                        Are you sure you want to delete "{entity.name}"? This action cannot be undone and will permanently remove all associated data.
                      </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                      <AlertDialogCancel>Cancel</AlertDialogCancel>
                      <AlertDialogAction
                        onClick={() => handleDeleteEntity(entity)}
                        className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                        disabled={isLoading}
                      >
                        {isLoading ? "Deleting..." : "Delete"}
                      </AlertDialogAction>
                    </AlertDialogFooter>
                  </AlertDialogContent>
                </AlertDialog>
              </div>
            </div>
          ))}
          
          {entities.length === 0 && (
            <div className="text-center py-8 text-muted-foreground">
              No {config.title.toLowerCase()} found. Add your first {config.entityName} to get started.
            </div>
          )}
        </div>
      </CardContent>

        {/* Entity Edit Modal */}
        <OrganizationEntityEditModal
          isOpen={isEditModalOpen}
          onClose={handleCloseEditModal}
          entity={editingEntity}
          onEntityUpdated={() => {
            onRefresh();
            handleCloseEditModal();
          }}
        />
    </Card>
  );
};

export default EntityManagement;