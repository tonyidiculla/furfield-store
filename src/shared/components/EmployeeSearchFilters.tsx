import React from 'react';
import { Input } from '@/shared/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/shared/components/ui/select';
import { Button } from '@/shared/components/ui/button';
import { Checkbox } from '@/shared/components/ui/checkbox';
import { Search, Filter, X } from 'lucide-react';

interface EmployeeSearchFiltersProps {
  searchTerm: string;
  setSearchTerm: (value: string) => void;
  departmentFilter: string;
  setDepartmentFilter: (value: string) => void;
  positionFilter?: string;
  setPositionFilter?: (value: string) => void;
  employmentTypeFilter?: string;
  setEmploymentTypeFilter?: (value: string) => void;
  includeInactive?: boolean;
  setIncludeInactive?: (value: boolean) => void;
  departments: string[];
  positions?: string[];
  employmentTypes?: string[];
  onClearFilters: () => void;
  placeholder?: string;
  showAdvancedFilters?: boolean;
}

const EmployeeSearchFilters: React.FC<EmployeeSearchFiltersProps> = ({
  searchTerm,
  setSearchTerm,
  departmentFilter,
  setDepartmentFilter,
  positionFilter,
  setPositionFilter,
  employmentTypeFilter,
  setEmploymentTypeFilter,
  includeInactive = false,
  setIncludeInactive,
  departments,
  positions = [],
  employmentTypes = [],
  onClearFilters,
  placeholder = "Search employees by name, email, ID, or department...",
  showAdvancedFilters = false,
}) => {
  const hasActiveFilters = searchTerm || departmentFilter !== 'all' || 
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
        
        <Select value={departmentFilter} onValueChange={setDepartmentFilter}>
          <SelectTrigger className="w-full sm:w-48">
            <SelectValue placeholder="Filter by department" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Departments</SelectItem>
            {departments.map((dept) => (
              <SelectItem key={dept} value={dept}>
                {dept}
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

export default EmployeeSearchFilters;