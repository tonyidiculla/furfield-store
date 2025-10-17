import React from 'react';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { 
  Mail, 
  Phone, 
  User, 
  Stethoscope, 
  Edit, 
  Calendar,
  Shield,
  MoreHorizontal
} from 'lucide-react';
import { Employee } from '@/hooks/useEmployeeData';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';

interface EmployeeTableProps {
  employees: Employee[];
  onEdit?: (employee: Employee) => void;
  onSchedule?: (employee: Employee) => void;
  onAssignRole?: (employee: Employee) => void;
  showActions?: boolean;
  columns?: ('avatar' | 'name' | 'contact' | 'department' | 'position' | 'designation' | 'employment_type' | 'system_role' | 'role' | 'specializations' | 'actions')[];
}

const EmployeeTable: React.FC<EmployeeTableProps> = ({
  employees,
  onEdit,
  onSchedule,
  onAssignRole,
  showActions = true,
  columns = ['avatar', 'name', 'contact', 'department', 'position', 'employment_type', 'system_role', 'specializations', 'actions'],
}) => {
  const getDepartmentIcon = (department: string) => {
    switch (department.toLowerCase()) {
      case 'veterinary':
      case 'medical':
        return <Stethoscope className="h-4 w-4" />;
      default:
        return <User className="h-4 w-4" />;
    }
  };

  const getEmploymentTypeColor = (type: string) => {
    switch (type?.toLowerCase()) {
      case 'full_time': return 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200';
      case 'part_time': return 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200';
      case 'contract': return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200';
      case 'intern': return 'bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-200';
      default: return 'bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-200';
    }
  };

  const hasActions = showActions && (onEdit || onSchedule || onAssignRole);

  return (
    <div className="border rounded-lg overflow-hidden">
      <Table>
        <TableHeader>
          <TableRow>
            {columns.includes('name') && <TableHead>Employee</TableHead>}
            {columns.includes('contact') && <TableHead>Contact</TableHead>}
            {columns.includes('department') && <TableHead>Department</TableHead>}
            {(columns.includes('position') || columns.includes('designation')) && <TableHead>Designation</TableHead>}
            {columns.includes('employment_type') && <TableHead>Type</TableHead>}
            {(columns.includes('system_role') || columns.includes('role')) && <TableHead>Role</TableHead>}
            {columns.includes('specializations') && <TableHead>Specializations</TableHead>}
            {hasActions && columns.includes('actions') && <TableHead>Actions</TableHead>}
          </TableRow>
        </TableHeader>
        <TableBody>
          {employees.map((employee) => (
            <TableRow key={employee.id} className="hover:bg-muted/50">
              {columns.includes('name') && (
                <TableCell>
                  <div className="flex items-center space-x-3">
                    {columns.includes('avatar') && (
                      <Avatar className="h-8 w-8">
                        <AvatarImage src={employee.avatar_url} />
                        <AvatarFallback className="text-xs">
                          {employee.first_name[0]}{employee.last_name[0]}
                        </AvatarFallback>
                      </Avatar>
                    )}
                    <div>
                      <div className="font-medium">
                        {employee.first_name} {employee.last_name}
                      </div>
                      <div className="text-sm text-muted-foreground">
                        ID: {employee.platform_id || employee.employee_id}
                      </div>
                    </div>
                  </div>
                </TableCell>
              )}

              {columns.includes('contact') && (
                <TableCell>
                  <div className="space-y-1">
                    <div className="flex items-center gap-1 text-sm">
                      <Mail className="h-3 w-3 text-muted-foreground" />
                      <span className="text-muted-foreground">{employee.email}</span>
                    </div>
                    {employee.phone && (
                      <div className="flex items-center gap-1 text-sm">
                        <Phone className="h-3 w-3 text-muted-foreground" />
                        <span className="text-muted-foreground">{employee.phone}</span>
                      </div>
                    )}
                  </div>
                </TableCell>
              )}

              {columns.includes('department') && (
                <TableCell>
                  <div className="flex items-center gap-2">
                    {getDepartmentIcon(employee.department)}
                    <span>{employee.department}</span>
                  </div>
                </TableCell>
              )}

              {(columns.includes('position') || columns.includes('designation')) && (
                <TableCell>{employee.position}</TableCell>
              )}

              {columns.includes('employment_type') && (
                <TableCell>
                  <Badge className={getEmploymentTypeColor(employee.employment_type)}>
                    {employee.employment_type.replace('_', ' ')}
                  </Badge>
                </TableCell>
              )}

              {(columns.includes('system_role') || columns.includes('role')) && (
                <TableCell>
                  {employee.system_role ? (
                    <span className="text-sm font-medium">
                      {employee.system_role}
                    </span>
                  ) : (
                    <span className="text-sm text-muted-foreground">No role</span>
                  )}
                </TableCell>
              )}

              {columns.includes('specializations') && (
                <TableCell>
                  {employee.specializations && employee.specializations.length > 0 ? (
                    <div className="flex flex-wrap gap-1">
                      {employee.specializations.slice(0, 2).map((spec, index) => (
                        <Badge key={index} variant="secondary" className="text-xs">
                          {spec}
                        </Badge>
                      ))}
                      {employee.specializations.length > 2 && (
                        <Badge variant="outline" className="text-xs">
                          +{employee.specializations.length - 2}
                        </Badge>
                      )}
                    </div>
                  ) : (
                    <span className="text-sm text-muted-foreground">—</span>
                  )}
                </TableCell>
              )}

              {hasActions && columns.includes('actions') && (
                <TableCell>
                  <div className="flex items-center gap-2">
                    {onEdit && (
                      <Button 
                        variant="ghost" 
                        size="sm" 
                        onClick={() => onEdit(employee)}
                        className="h-8 w-8 p-0"
                      >
                        <Edit className="h-4 w-4" />
                      </Button>
                    )}
                  </div>
                </TableCell>
              )}
            </TableRow>
          ))}
        </TableBody>
      </Table>

      {employees.length === 0 && (
        <div className="text-center py-12">
          <User className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
          <h3 className="text-lg font-medium mb-2">No employees found</h3>
          <p className="text-muted-foreground">
            Try adjusting your search or filter criteria
          </p>
        </div>
      )}
    </div>
  );
};

export default EmployeeTable;