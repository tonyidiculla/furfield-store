import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/shared/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/shared/components/ui/avatar';
import { Badge } from '@/shared/components/ui/badge';
import { Button } from '@/shared/components/ui/button';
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
import { Employee } from '@/shared/hooks/useEmployeeData';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/shared/components/ui/dropdown-menu';

interface EmployeeCardProps {
  employee: Employee;
  onEdit?: (employee: Employee) => void;
  onSchedule?: (employee: Employee) => void;
  onAssignRole?: (employee: Employee) => void;
  showActions?: boolean;
  variant?: 'default' | 'compact';
}

const EmployeeCard: React.FC<EmployeeCardProps> = ({
  employee,
  onEdit,
  onSchedule,
  onAssignRole,
  showActions = true,
  variant = 'default',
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

  if (variant === 'compact') {
    return (
      <div className="flex items-center justify-between p-3 border rounded-lg hover:bg-muted/50">
        <div className="flex items-center space-x-3 flex-1">
          <Avatar className="h-8 w-8">
            <AvatarImage src={employee.avatar_url} />
            <AvatarFallback className="text-xs">
              {employee.first_name[0]}{employee.last_name[0]}
            </AvatarFallback>
          </Avatar>
          <div className="flex-1 min-w-0">
            <div className="font-medium truncate">
              {employee.first_name} {employee.last_name}
            </div>
            <div className="text-sm text-muted-foreground truncate">
              {employee.position} • {employee.department}
            </div>
          </div>
          <Badge className={getEmploymentTypeColor(employee.employment_type)}>
            {employee.employment_type.replace('_', ' ')}
          </Badge>
        </div>
        
        {showActions && (
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" className="h-8 w-8 p-0">
                <MoreHorizontal className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              {onEdit && (
                <DropdownMenuItem onClick={() => onEdit(employee)}>
                  <Edit className="h-4 w-4 mr-2" />
                  Edit
                </DropdownMenuItem>
              )}
              {onSchedule && (
                <DropdownMenuItem onClick={() => onSchedule(employee)}>
                  <Calendar className="h-4 w-4 mr-2" />
                  Schedule
                </DropdownMenuItem>
              )}
              {onAssignRole && (
                <>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem onClick={() => onAssignRole(employee)}>
                    <Shield className="h-4 w-4 mr-2" />
                    Assign Role
                  </DropdownMenuItem>
                </>
              )}
            </DropdownMenuContent>
          </DropdownMenu>
        )}
      </div>
    );
  }

  return (
    <Card className="hover:shadow-md transition-shadow">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <Avatar className="h-10 w-10">
              <AvatarImage src={employee.avatar_url} />
              <AvatarFallback>
                {employee.first_name[0]}{employee.last_name[0]}
              </AvatarFallback>
            </Avatar>
            <div>
              <CardTitle className="text-lg">
                {employee.first_name} {employee.last_name}
              </CardTitle>
              <div className="text-sm text-muted-foreground">
                ID: {employee.platform_id || employee.employee_id}
              </div>
            </div>
          </div>
          {employee.system_role && (
            <span className="text-sm text-muted-foreground">
              {employee.system_role}
            </span>
          )}
        </div>
      </CardHeader>
      
      <CardContent className="space-y-4">
        <div className="grid grid-cols-2 gap-4">
          <div>
            <div className="flex items-center gap-2 mb-2">
              {getDepartmentIcon(employee.department)}
              <span className="font-medium">{employee.department}</span>
            </div>
            <p className="text-sm text-muted-foreground">{employee.position}</p>
          </div>
          <div>
            <Badge className={getEmploymentTypeColor(employee.employment_type)}>
              {employee.employment_type.replace('_', ' ')}
            </Badge>
          </div>
        </div>

        <div className="space-y-2">
          <div className="flex items-center gap-2 text-sm">
            <Mail className="h-3 w-3 text-muted-foreground" />
            <span className="text-muted-foreground truncate">{employee.email}</span>
          </div>
          {employee.phone && (
            <div className="flex items-center gap-2 text-sm">
              <Phone className="h-3 w-3 text-muted-foreground" />
              <span className="text-muted-foreground">{employee.phone}</span>
            </div>
          )}
        </div>

        {employee.specializations && employee.specializations.length > 0 && (
          <div>
            <p className="text-sm font-medium mb-2">Specializations:</p>
            <div className="flex flex-wrap gap-1">
              {employee.specializations.slice(0, 3).map((spec, index) => (
                <Badge key={index} variant="secondary" className="text-xs">
                  {spec}
                </Badge>
              ))}
              {employee.specializations.length > 3 && (
                <Badge variant="outline" className="text-xs">
                  +{employee.specializations.length - 3}
                </Badge>
              )}
            </div>
          </div>
        )}

        {showActions && (
          <div className="flex gap-2 pt-2">
            {onEdit && (
              <Button
                variant="outline"
                size="sm"
                onClick={() => onEdit(employee)}
                className="flex-1"
              >
                <Edit className="h-4 w-4 mr-2" />
                Edit
              </Button>
            )}
            {onSchedule && (
              <Button
                variant="outline"
                size="sm"
                onClick={() => onSchedule(employee)}
                className="flex-1"
              >
                <Calendar className="h-4 w-4 mr-2" />
                Schedule
              </Button>
            )}
            {onAssignRole && (
              <Button
                variant="outline"
                size="sm"
                onClick={() => onAssignRole(employee)}
                className="flex-1"
              >
                <Shield className="h-4 w-4 mr-2" />
                Role
              </Button>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default EmployeeCard;