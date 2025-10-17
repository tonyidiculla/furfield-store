import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/shared/components/ui/card';
import { Alert, AlertDescription } from '@/shared/components/ui/alert';
import { Building, AlertTriangle } from 'lucide-react';

interface DepartmentSelectionProps {
  hospitalId?: string;
}

const DepartmentSelection = ({ hospitalId }: DepartmentSelectionProps) => {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Building className="h-5 w-5" />
          Department Selection
        </CardTitle>
      </CardHeader>
      <CardContent>
        <Alert>
          <AlertTriangle className="h-4 w-4" />
          <AlertDescription>
            Department functionality is not yet available. Database tables need to be created first.
          </AlertDescription>
        </Alert>
        <p className="text-muted-foreground mt-4">
          This component will allow users to select and manage departments 
          once the department system is implemented.
        </p>
      </CardContent>
    </Card>
  );
};

export default DepartmentSelection;