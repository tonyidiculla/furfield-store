import { Button } from "@/shared/components/ui/button";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/shared/components/ui/command";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/shared/components/ui/popover";
import { Building, ChevronDown, Check } from "lucide-react";
import { usePlatformData } from "@/shared/hooks/usePlatformData";
import { useAuth } from "@/contexts/AuthContext";
import { useState } from "react";
import { useNavigate } from "react-router-dom";

interface OptimizedOrganizationDropdownProps {
  onOrganizationSelect?: (organizationId: string) => void;
}

const OptimizedOrganizationDropdown = ({ onOrganizationSelect }: OptimizedOrganizationDropdownProps) => {
  const { 
    organizations, 
    selectedOrganization, 
    selectOrganization, 
    loading, 
    isPlatformAdmin 
  } = usePlatformData();
  
  const { privilegeLevel } = useAuth();
  
  const navigate = useNavigate();
  
  console.log('🔍 OptimizedOrganizationDropdown render:', {
    organizationsCount: organizations.length,
    isPlatformAdmin,
    loading,
    privilegeLevel,
    organizations: organizations.map(o => ({ id: o.id, name: o.name }))
  });
  
  const [open, setOpen] = useState(false);

  const handleOrganizationSelect = async (organizationId: string) => {
    console.log('🔥🔥🔥 OptimizedOrganizationDropdown: CLICK DETECTED! Selecting org:', organizationId);
    try {
      await selectOrganization(organizationId);
      console.log('✅ OptimizedOrganizationDropdown: selectOrganization completed successfully');
      
      onOrganizationSelect?.(organizationId);
      console.log('✅ OptimizedOrganizationDropdown: onOrganizationSelect called successfully');
      setOpen(false);
    } catch (error) {
      console.error('❌ OptimizedOrganizationDropdown: Error in handleOrganizationSelect:', error);
    }
  };

  // Don't render if not platform admin
  if (!isPlatformAdmin) {
    return (
      <Button variant="outline" className="flex items-center gap-2 h-8 px-3 text-sm" disabled>
        <Building className="h-4 w-4 flex-shrink-0" />
        <span className="truncate">Access Denied</span>
      </Button>
    );
  }

  // Show loading state
  if (loading) {
    return (
      <Button variant="outline" className="flex items-center gap-2 h-8 px-3 text-sm" disabled>
        <Building className="h-4 w-4 flex-shrink-0" />
        <span className="truncate">Loading organizations...</span>
      </Button>
    );
  }

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button variant="outline" className="flex items-center gap-2 h-8 px-3 text-sm">
          <Building className="h-4 w-4 flex-shrink-0" />
          <span className="truncate font-medium">
            {selectedOrganization?.name || 'Select Organization'}
          </span>
          <ChevronDown className="h-4 w-4 flex-shrink-0" />
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-72 p-0 bg-background border shadow-lg z-[9999]" align="start">
        <Command>
          <CommandInput placeholder="Search organizations..." />
          <CommandList>
            <CommandEmpty>No organizations found.</CommandEmpty>
            <CommandGroup heading="Organizations">
              {organizations.map((org) => (
                <CommandItem
                  key={org.id}
                  value={`${org.name} ${org.currency} ${org.language}`}
                  onSelect={() => {
                    console.log('🎯 COMMAND ITEM SELECTED for org:', org.id, org.name);
                    handleOrganizationSelect(org.id);
                  }}
                  className="flex items-center justify-between py-2 cursor-pointer"
                >
                  <div className="flex items-center gap-2 min-w-0">
                    <span className="font-medium truncate">{org.name}</span>
                    {org.currency && (
                      <span className="text-xs text-muted-foreground">({org.currency})</span>
                    )}
                    {org.language && (
                      <span className="text-xs text-muted-foreground">{org.language?.toUpperCase()}</span>
                    )}
                  </div>
                  {selectedOrganization?.id === org.id && (
                    <Check className="h-4 w-4 text-primary flex-shrink-0" />
                  )}
                </CommandItem>
              ))}
            </CommandGroup>
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  );
};

export default OptimizedOrganizationDropdown;