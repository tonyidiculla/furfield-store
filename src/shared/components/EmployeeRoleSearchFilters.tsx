import React from 'react';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Search, Filter, X, Loader2 } from 'lucide-react';

interface RoleOption {
  value: string;
  label: string;
}

interface EmployeeRoleSearchFiltersProps {
  searchTerm: string;
  setSearchTerm: (value: string) => void;
  roleFilter: string;
  setRoleFilter: (value: string) => void;
  positionFilter?: string;
  setPositionFilter?: (value: string) => void;
  employmentTypeFilter?: string;
  setEmploymentTypeFilter?: (value: string) => void;
  includeInactive?: boolean;
  setIncludeInactive?: (value: boolean) => void;
  roles: RoleOption[];
  positions?: string[];
  employmentTypes?: string[];
  onClearFilters: () => void;
  placeholder?: string;
  showAdvancedFilters?: boolean;
  loading?: boolean;
}

const EmployeeRoleSearchFilters: React.FC<EmployeeRoleSearchFiltersProps> = ({
  searchTerm,
  setSearchTerm,
  roleFilter,
  setRoleFilter,
  positionFilter,
  setPositionFilter,
  employmentTypeFilter,
  setEmploymentTypeFilter,
  includeInactive = false,
  setIncludeInactive,
  roles,
  positions = [],
  employmentTypes = [],
  onClearFilters,
  placeholder = "Search employees by name, email, ID, department, or role...",
  showAdvancedFilters = false,
  loading = false,
}) => {
  const hasActiveFilters = searchTerm || roleFilter !== 'all' || 
    (positionFilter && positionFilter !== 'all') || 
    (employmentTypeFilter && employmentTypeFilter !== 'all') ||
    includeInactive;

  return (
    <div className="space-y-4">
      {/* Search and primary filters */}
      <div className="flex flex-col sm:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder={placeholder}
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10"
          />
        </div>
        
        <Select value={roleFilter} onValueChange={setRoleFilter} disabled={loading}>
          <SelectTrigger className="w-full sm:w-48">
            {loading ? (
              <div className="flex items-center gap-2">
                <Loader2 className="h-4 w-4 animate-spin" />
                <span>Loading roles...</span>
              </div>
            ) : (
              <SelectValue placeholder="Filter by hospital role" />
            )}
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Hospital Roles</SelectItem>
            {roles.map((role) => (
              <SelectItem key={role.value} value={role.value}>
                {role.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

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

      {/* Include Inactive Records Checkbox */}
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

      {/* Advanced filters */}
      {showAdvancedFilters && (setPositionFilter || setEmploymentTypeFilter) && (
        <div className="flex flex-col sm:flex-row gap-4">
          {setPositionFilter && (
            <Select value={positionFilter} onValueChange={setPositionFilter}>
              <SelectTrigger className="w-full sm:w-48">
                <SelectValue placeholder="Filter by position" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Positions</SelectItem>
                {positions.map((position) => (
                  <SelectItem key={position} value={position}>
                    {position}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          )}

          {setEmploymentTypeFilter && (
            <Select value={employmentTypeFilter} onValueChange={setEmploymentTypeFilter}>
              <SelectTrigger className="w-full sm:w-48">
                <SelectValue placeholder="Filter by employment type" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Types</SelectItem>
                {employmentTypes.map((type) => (
                  <SelectItem key={type} value={type}>
                    {type.replace('_', ' ').replace(/\b\w/g, l => l.toUpperCase())}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          )}
        </div>
      )}
    </div>
  );
};

export default EmployeeRoleSearchFilters;