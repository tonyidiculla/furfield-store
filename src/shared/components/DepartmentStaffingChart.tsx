import React from 'react';
import { EmptyState } from '@/shared/components/ui/empty-state';
import { Card, CardContent, CardHeader, CardTitle } from "@/shared/components/ui/card";
import { Badge } from "@/shared/components/ui/badge";
import { Progress } from "@/shared/components/ui/progress";
import { Users, UserCheck, AlertTriangle } from "lucide-react";
import { cn } from "@/shared/lib/utils";
import { useStaffRoster } from "@/shared/hooks/useStaffRoster";

interface Department {
  id: string;
  name: string;
  code: string;
  hospital_id: string;
}

import { Employee } from "@/types/employee";

interface EmployeeSchedule {
  id: string;
  employee_id: string;
  schedule_date: string;
  shift_start: string;
  shift_end: string;
  status: string;
  notes?: string;
  employee?: Employee;
}

interface DepartmentStaffingData {
  department: string;
  current: number;
  minimum: number;
  status: 'adequate' | 'shortfall' | 'surplus';
}

interface DepartmentStaffingChartProps {
  hospitalId?: string;
  selectedDate: Date;
  selectedShift: string;
}

const DepartmentStaffingChart = ({
  hospitalId,
  selectedDate,
  selectedShift
}: DepartmentStaffingChartProps) => {
  const { departmentStaffing, loading } = useStaffRoster(hospitalId);

  // Calculate staffing data based on user role assignments
  const getDepartmentStaffingData = (): DepartmentStaffingData[] => {
    return departmentStaffing.map(dept => {
      const current = dept.total_staff;
      // Get minimum requirement (simplified - using a base of 2 per department)
      const minimum = Math.max(2, Math.floor(current * 0.8)); // 80% of current as minimum

      // Determine status
      let status: 'adequate' | 'shortfall' | 'surplus' = 'adequate';
      if (current < minimum) {
        status = 'shortfall';
      } else if (current > minimum * 1.2) { // 20% above minimum = surplus
        status = 'surplus';
      }

      return {
        department: dept.department,
        current,
        minimum,
        status
      };
    });
  };

  const staffingData = getDepartmentStaffingData();

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'shortfall':
        return 'text-red-600 bg-red-50 border-red-200';
      case 'surplus':
        return 'text-green-600 bg-green-50 border-green-200';
      default:
        return 'text-blue-600 bg-blue-50 border-blue-200';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'shortfall':
        return <AlertTriangle className="h-3 w-3" />;
      case 'surplus':
        return <UserCheck className="h-3 w-3" />;
      default:
        return <Users className="h-3 w-3" />;
    }
  };

  if (loading) {
    return (
      <div className="space-y-3">
        <div className="flex items-center gap-2 mb-4">
          <Users className="h-4 w-4 text-foreground" />
          <h4 className="text-sm font-semibold text-foreground">Department-wise staffing</h4>
        </div>
        <div className="flex items-center justify-center py-8">
          <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-primary"></div>
          <span className="ml-2 text-sm text-muted-foreground">Loading staff data...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      <div className="sticky top-0 bg-background z-10 pb-3">
        <div className="flex items-center gap-2 mb-4">
          <Users className="h-4 w-4 text-foreground" />
          <h4 className="text-sm font-semibold text-foreground">Department-wise staffing</h4>
        </div>
      </div>
      
      {staffingData.map((data) => (
        <div key={data.department} className="space-y-2">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="text-sm font-medium text-foreground truncate">
                {data.department}
              </span>
              <Badge 
                variant="outline" 
                className={cn("text-xs px-1.5 py-0.5", getStatusColor(data.status))}
              >
                <div className="flex items-center gap-1">
                  {getStatusIcon(data.status)}
                  <span className="capitalize">{data.status}</span>
                </div>
              </Badge>
            </div>
            <div className="text-xs text-muted-foreground">
              {data.current}/{data.minimum}
            </div>
          </div>
          
          <div className="relative">
            <Progress 
              value={Math.min((data.current / Math.max(data.minimum, 1)) * 100, 100)} 
              className="h-2"
            />
            <div className="flex justify-between text-xs text-muted-foreground mt-1">
              <span>Current: {data.current}</span>
              <span>Min: {data.minimum}</span>
            </div>
          </div>
        </div>
      ))}
      
      {staffingData.length === 0 && (
        <EmptyState 
          icon={Users} 
          title="No department data available" 
          className="py-4" 
        />
      )}
    </div>
  );
};

export default DepartmentStaffingChart;