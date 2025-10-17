import React from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/shared/components/ui/card';
import { Building2 } from 'lucide-react';
import OptimizedOrganizationDropdown from '../OptimizedOrganizationDropdown';

interface OrganizationSelectorProps {
  onOrganizationSelect: (organizationId: string) => void;
  title?: string;
  description?: string;
  className?: string;
}

const OrganizationSelector: React.FC<OrganizationSelectorProps> = ({
  onOrganizationSelect,
  title = "Select Organization",
  description = "Choose an organization to manage",
  className = ""
}) => {
  return (
    <Card className={`w-full ${className}`}>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Building2 className="h-5 w-5 text-primary" />
          {title}
        </CardTitle>
        <CardDescription>
          {description}
        </CardDescription>
      </CardHeader>
      <CardContent>
        <OptimizedOrganizationDropdown 
          onOrganizationSelect={onOrganizationSelect}
        />
      </CardContent>
    </Card>
  );
};

export default OrganizationSelector;