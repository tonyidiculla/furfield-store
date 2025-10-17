import StandardizedHeader from '../StandardizedHeader';

interface OrganizationHeaderProps {
  title?: string;
  subtitle?: string;
}

const OrganizationHeader = ({ title, subtitle }: OrganizationHeaderProps) => {
  return (
    <StandardizedHeader 
      type="organization" 
      title={title} 
      subtitle={subtitle}
      homeRoute="/org-home"
    />
  );
};

export default OrganizationHeader;