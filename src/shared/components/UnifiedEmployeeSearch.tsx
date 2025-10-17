import React, { useState } from 'react';
import { Input } from '@/shared/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/shared/components/ui/select';
import { Button } from '@/shared/components/ui/button';
import { Checkbox } from '@/shared/components/ui/checkbox';
import { Badge } from '@/shared/components/ui/badge';
import { Card, CardContent } from '@/shared/components/ui/card';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/shared/components/ui/collapsible';
import { 
  Search, 
  Filter, 
  X, 
  ChevronDown, 
  Users, 
  Building2, 
  UserCheck,
  Clock,
  DollarSign
} from 'lucide-react';

interface FilterOption {
  value: string;
  label: string;
  count?: number;
}

interface UnifiedEmployeeSearchProps {
  // Search functionality
  searchTerm: string;
  setSearchTerm: (value: string) => void;
  
  // Basic filters
  departmentFilter: string;
  setDepartmentFilter: (value: string) => void;
  
  // Advanced filters (optional)
  positionFilter?: string;
  setPositionFilter?: (value: string) => void;
  employmentTypeFilter?: string;
  setEmploymentTypeFilter?: (value: string) => void;
  roleFilter?: string;
  setRoleFilter?: (value: string) => void;
  hospitalFilter?: string;
  setHospitalFilter?: (value: string) => void;
  statusFilter?: string;
  setStatusFilter?: (value: string) => void;
  
  // Include inactive toggle
  includeInactive?: boolean;
  setIncludeInactive?: (value: boolean) => void;
  
  // Data for filters
  departments: FilterOption[];
  positions?: FilterOption[];
  employmentTypes?: FilterOption[];
  roles?: FilterOption[];
  hospitals?: FilterOption[];
  
  // Configuration
  placeholder?: string;
  showAdvancedFilters?: boolean;
  showQuickStats?: boolean;
  
  // Actions
  onClearFilters: () => void;
  
  // Quick stats (optional)
  totalEmployees?: number;
  activeEmployees?: number;
  inactiveEmployees?: number;
  
  // Context for HMS-wide usage
  context?: 'hr' | 'payroll' | 'scheduling' | 'general';
}

const UnifiedEmployeeSearch: React.FC<UnifiedEmployeeSearchProps> = ({
  searchTerm,
  setSearchTerm,
  departmentFilter,
  setDepartmentFilter,
  positionFilter,
  setPositionFilter,
  employmentTypeFilter,
  setEmploymentTypeFilter,
  roleFilter,
  setRoleFilter,
  hospitalFilter,
  setHospitalFilter,
  statusFilter,
  setStatusFilter,
  includeInactive = false,
  setIncludeInactive,
  departments,
  positions = [],
  employmentTypes = [],
  roles = [],
  hospitals = [],
  placeholder = "Search employees by name, email, department, or role...",
  showAdvancedFilters = false,
  showQuickStats = false,
  onClearFilters,
  totalEmployees = 0,
  activeEmployees = 0,
  inactiveEmployees = 0,
  context = 'general'
}) => {
  const [isAdvancedOpen, setIsAdvancedOpen] = useState(false);

  // Check for active filters
  const hasActiveFilters = searchTerm || 
    departmentFilter !== 'all' || 
    (positionFilter && positionFilter !== 'all') || 
    (employmentTypeFilter && employmentTypeFilter !== 'all') ||
    (roleFilter && roleFilter !== 'all') ||
    (hospitalFilter && hospitalFilter !== 'all') ||
    (statusFilter && statusFilter !== 'all') ||
    includeInactive;

  const activeFilterCount = [
    searchTerm,
    departmentFilter !== 'all' ? departmentFilter : null,
    positionFilter && positionFilter !== 'all' ? positionFilter : null,
    employmentTypeFilter && employmentTypeFilter !== 'all' ? employmentTypeFilter : null,
    roleFilter && roleFilter !== 'all' ? roleFilter : null,
    hospitalFilter && hospitalFilter !== 'all' ? hospitalFilter : null,
    statusFilter && statusFilter !== 'all' ? statusFilter : null,
    includeInactive ? 'inactive' : null
  ].filter(Boolean).length;

  // Context-specific placeholders
  const getContextPlaceholder = () => {
    switch (context) {
      case 'hr':
        return "Search employees by name, email, department, or role...";
      case 'payroll':
        return "Search employees for compensation management...";
      case 'scheduling':
        return "Search staff for scheduling and shift management...";
      default:
        return placeholder;
    }
  };

  return (
    <Card className="border-0 shadow-none bg-muted/30">
      <CardContent className="p-4 space-y-4">
        {/* Quick Stats Row */}
        {showQuickStats && (
          <div className="grid grid-cols-3 gap-4 mb-4">
            <div className="flex items-center gap-2 text-sm">
              <Users className="h-4 w-4 text-muted-foreground" />
              <span className="font-medium">{totalEmployees}</span>
              <span className="text-muted-foreground">Total</span>
            </div>
            <div className="flex items-center gap-2 text-sm">
              <UserCheck className="h-4 w-4 text-green-600" />
              <span className="font-medium text-green-600">{activeEmployees}</span>
              <span className="text-muted-foreground">Active</span>
            </div>
            <div className="flex items-center gap-2 text-sm">
              <X className="h-4 w-4 text-orange-600" />
              <span className="font-medium text-orange-600">{inactiveEmployees}</span>
              <span className="text-muted-foreground">Inactive</span>
            </div>
          </div>
        )}

        {/* Main Search Row */}
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder={getContextPlaceholder()}
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10 bg-background"
            />
          </div>
          
          <Select value={departmentFilter} onValueChange={setDepartmentFilter}>
            <SelectTrigger className="w-full sm:w-48 bg-background">
              <SelectValue placeholder="Department" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Departments</SelectItem>
              {departments.map((dept) => (
                <SelectItem key={dept.value} value={dept.value}>
                  <div className="flex items-center justify-between w-full">
                    <span>{dept.label}</span>
                    {dept.count && <Badge variant="secondary" className="ml-2">{dept.count}</Badge>}
                  </div>
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          {/* Advanced Filters Toggle */}
          {showAdvancedFilters && (
            <Collapsible open={isAdvancedOpen} onOpenChange={setIsAdvancedOpen}>
              <CollapsibleTrigger asChild>
                <Button variant="outline" className="flex items-center gap-2">
                  <Filter className="h-4 w-4" />
                  Filters
                  {activeFilterCount > 0 && (
                    <Badge variant="default" className="ml-1">{activeFilterCount}</Badge>
                  )}
                  <ChevronDown className="h-4 w-4" />
                </Button>
              </CollapsibleTrigger>
            </Collapsible>
          )}

          {hasActiveFilters && (
            <Button
              variant="outline"
              onClick={onClearFilters}
              className="flex items-center gap-2 whitespace-nowrap"
            >
              <X className="h-4 w-4" />
              Clear
            </Button>
          )}
        </div>

        {/* Include Inactive Records */}
        {setIncludeInactive && (
          <div className="flex items-center space-x-2">
            <Checkbox
              id="include-inactive"
              checked={includeInactive}
              onCheckedChange={setIncludeInactive}
            />
            <label
              htmlFor="include-inactive"
              className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
            >
              Include inactive records
            </label>
          </div>
        )}

        {/* Advanced Filters Collapsible Content */}
        {showAdvancedFilters && (
          <Collapsible open={isAdvancedOpen} onOpenChange={setIsAdvancedOpen}>
            <CollapsibleContent className="space-y-3">
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {/* Position Filter */}
                {setPositionFilter && positions.length > 0 && (
                  <Select value={positionFilter} onValueChange={setPositionFilter}>
                    <SelectTrigger className="bg-background">
                      <SelectValue placeholder="Position" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Positions</SelectItem>
                      {positions.map((position) => (
                        <SelectItem key={position.value} value={position.value}>
                          <div className="flex items-center justify-between w-full">
                            <span>{position.label}</span>
                            {position.count && <Badge variant="secondary" className="ml-2">{position.count}</Badge>}
                          </div>
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                )}

                {/* Employment Type Filter */}
                {setEmploymentTypeFilter && employmentTypes.length > 0 && (
                  <Select value={employmentTypeFilter} onValueChange={setEmploymentTypeFilter}>
                    <SelectTrigger className="bg-background">
                      <SelectValue placeholder="Employment Type" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Types</SelectItem>
                      {employmentTypes.map((type) => (
                        <SelectItem key={type.value} value={type.value}>
                          <div className="flex items-center justify-between w-full">
                            <span>{type.label}</span>
                            {type.count && <Badge variant="secondary" className="ml-2">{type.count}</Badge>}
                          </div>
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                )}

                {/* Role Filter */}
                {setRoleFilter && roles.length > 0 && (
                  <Select value={roleFilter} onValueChange={setRoleFilter}>
                    <SelectTrigger className="bg-background">
                      <SelectValue placeholder="Role" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Roles</SelectItem>
                      {roles.map((role) => (
                        <SelectItem key={role.value} value={role.value}>
                          <div className="flex items-center justify-between w-full">
                            <span>{role.label}</span>
                            {role.count && <Badge variant="secondary" className="ml-2">{role.count}</Badge>}
                          </div>
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                )}

                {/* Hospital Filter (for platform-wide usage) */}
                {setHospitalFilter && hospitals.length > 0 && (
                  <Select value={hospitalFilter} onValueChange={setHospitalFilter}>
                    <SelectTrigger className="bg-background">
                      <SelectValue placeholder="Hospital" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Hospitals</SelectItem>
                      {hospitals.map((hospital) => (
                        <SelectItem key={hospital.value} value={hospital.value}>
                          <div className="flex items-center justify-between w-full">
                            <Building2 className="h-4 w-4 mr-2" />
                            <span>{hospital.label}</span>
                            {hospital.count && <Badge variant="secondary" className="ml-2">{hospital.count}</Badge>}
                          </div>
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                )}

                {/* Status Filter */}
                {setStatusFilter && (
                  <Select value={statusFilter} onValueChange={setStatusFilter}>
                    <SelectTrigger className="bg-background">
                      <SelectValue placeholder="Status" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Status</SelectItem>
                      <SelectItem value="active">Active</SelectItem>
                      <SelectItem value="inactive">Inactive</SelectItem>
                      <SelectItem value="on_leave">On Leave</SelectItem>
                      <SelectItem value="probation">Probation</SelectItem>
                    </SelectContent>
                  </Select>
                )}
              </div>
            </CollapsibleContent>
          </Collapsible>
        )}

        {/* Active Filters Display */}
        {hasActiveFilters && (
          <div className="flex flex-wrap gap-2">
            {searchTerm && (
              <Badge variant="secondary" className="flex items-center gap-1">
                <Search className="h-3 w-3" />
                {searchTerm}
                <button onClick={() => setSearchTerm('')} className="ml-1 hover:bg-muted rounded-full">
                  <X className="h-3 w-3" />
                </button>
              </Badge>
            )}
            {departmentFilter !== 'all' && (
              <Badge variant="secondary" className="flex items-center gap-1">
                Dept: {departments.find(d => d.value === departmentFilter)?.label}
                <button onClick={() => setDepartmentFilter('all')} className="ml-1 hover:bg-muted rounded-full">
                  <X className="h-3 w-3" />
                </button>
              </Badge>
            )}
            {includeInactive && (
              <Badge variant="secondary" className="flex items-center gap-1">
                Including Inactive
                <button onClick={() => setIncludeInactive?.(false)} className="ml-1 hover:bg-muted rounded-full">
                  <X className="h-3 w-3" />
                </button>
              </Badge>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default UnifiedEmployeeSearch;