import React, { useState } from 'react';
import { User } from 'lucide-react';
import { useEmployeeData } from '@/shared/hooks/useEmployeeData';
import { useEmployeeFilters } from '@/shared/hooks/useEmployeeFilters';
import EmployeeSearchFilters from '@/shared/components/EmployeeSearchFilters';
import EmployeeTable from '@/shared/components/EmployeeTable';

const StaffDirectory = () => {
  const { employees, loading } = useEmployeeData();
  const {
    searchTerm,
    setSearchTerm,
    departmentFilter,
    setDepartmentFilter,
    departments,
    filteredEmployees,
    clearFilters,
  } = useEmployeeFilters(employees);


  if (loading) {
    return (
      <div className="space-y-4">
        <div className="h-8 bg-muted animate-pulse rounded" />
        <div className="border rounded-lg">
          <div className="h-12 bg-muted animate-pulse rounded-t-lg" />
          {[...Array(6)].map((_, i) => (
            <div key={i} className="h-16 bg-muted/50 animate-pulse border-t" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">

      <EmployeeSearchFilters
        searchTerm={searchTerm}
        setSearchTerm={setSearchTerm}
        departmentFilter={departmentFilter}
        setDepartmentFilter={setDepartmentFilter}
        departments={departments}
        onClearFilters={clearFilters}
        placeholder="Search staff by name, email, Platform ID, or department..."
      />

      <EmployeeTable
        employees={filteredEmployees}
        columns={['name', 'contact', 'department', 'position', 'employment_type', 'specializations']}
      />

      {filteredEmployees.length === 0 && !loading && (
        <div className="text-center py-12">
          <User className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
          <h3 className="text-lg font-medium mb-2">No staff members found</h3>
          <p className="text-muted-foreground">
            {searchTerm || departmentFilter !== 'all' 
              ? 'Try adjusting your search or filter criteria' 
              : 'Start by adding your first staff member'}
          </p>
        </div>
      )}
    </div>
  );
};

export default StaffDirectory;